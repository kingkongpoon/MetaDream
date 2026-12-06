"""OpenTelemetry 遥测通用解析工具。"""

import json
import math
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.analytics.schemas import AnalyticsSdk, CountItem

# OTLP span kind 数值到可读名称的映射。
KIND_LABELS = {
    0: "unspecified",
    1: "internal",
    2: "server",
    3: "client",
    4: "producer",
    5: "consumer",
}


def attribute_value(value: dict[str, Any]) -> Any:
    """解析 OTLP JSON 的 AnyValue（intValue 等数值在 JSON 中是字符串）。"""
    if "stringValue" in value:
        return value["stringValue"]
    if "intValue" in value:
        return int(value["intValue"])
    if "doubleValue" in value:
        return float(value["doubleValue"])
    if "boolValue" in value:
        return bool(value["boolValue"])
    if "arrayValue" in value:
        return [attribute_value(item) for item in value["arrayValue"].get("values", [])]
    if "kvlistValue" in value:
        return {
            item["key"]: attribute_value(item["value"])
            for item in value["kvlistValue"].get("values", [])
        }
    if "bytesValue" in value:
        return value["bytesValue"]
    return None


def attributes_of(items: list[dict[str, Any]] | None) -> dict[str, Any]:
    return {item["key"]: attribute_value(item["value"]) for item in items or []}


def to_datetime(timestamp_ns: int) -> datetime:
    seconds, remainder = divmod(timestamp_ns, 1_000_000_000)
    return datetime.fromtimestamp(seconds, tz=timezone.utc).replace(
        microsecond=remainder // 1_000
    )


def is_error_status(status: dict[str, Any]) -> bool:
    code = status.get("code")
    return code in (2, "2", "ERROR", "STATUS_CODE_ERROR")


def read_batches(path: Path) -> list[dict[str, Any]]:
    """读取 OTLP JSON 文件。

    采集器导出的文件可能是 NDJSON（每行一个导出批次），也可能是单个 JSON 对象。
    空文件返回空列表，交由各聚合器决定是否视为有效数据。
    """
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError as exc:
        raise FileNotFoundError(f"遥测数据文件不存在：{path.name}") from exc

    if not text.strip():
        return []

    try:
        payload = json.loads(text)
    except json.JSONDecodeError:
        payload = None
    if isinstance(payload, dict):
        return [payload]

    batches: list[dict[str, Any]] = []
    for index, line in enumerate(text.splitlines(), start=1):
        line = line.strip()
        if not line:
            continue
        try:
            item = json.loads(line)
        except json.JSONDecodeError as exc:
            raise ValueError(f"第 {index} 行 JSON 解析失败：{exc.msg}") from exc
        if isinstance(item, dict):
            batches.append(item)
    return batches


def first_resource_attributes(batches: list[dict[str, Any]]) -> dict[str, Any]:
    """从任意一种 OTLP 数据批次中提取第一组资源属性。"""
    for batch in batches:
        for key in ("resourceSpans", "resourceMetrics", "resourceLogs"):
            for resource_item in batch.get(key) or []:
                attrs = attributes_of((resource_item.get("resource") or {}).get("attributes"))
                if attrs:
                    return attrs
    return {}


def sdk_from(resource_attributes: dict[str, Any]) -> AnalyticsSdk:
    return AnalyticsSdk(
        language=str(resource_attributes.get("telemetry.sdk.language") or ""),
        name=str(resource_attributes.get("telemetry.sdk.name") or ""),
        version=str(resource_attributes.get("telemetry.sdk.version") or ""),
        auto_version=resource_attributes.get("telemetry.auto.version"),
    )


def percentile(values: list[float], percent: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    index = max(0, math.ceil(percent / 100 * len(ordered)) - 1)
    return ordered[index]


def round_metric(value: float, digits: int = 3) -> float:
    rounded = round(value, digits)
    return 0.0 if rounded == 0 else rounded


def count_items(counter: Counter[str]) -> list[CountItem]:
    return [
        CountItem(label=label, count=count)
        for label, count in sorted(counter.items(), key=lambda item: (-item[1], item[0]))
    ]
