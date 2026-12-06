"""OpenTelemetry 日志分析：解析 logs.json 中的 OTLP 日志记录。"""

import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.analytics.common import (
    attribute_value,
    attributes_of,
    count_items,
    first_resource_attributes,
    read_batches,
    round_metric,
    sdk_from,
    to_datetime,
)
from app.analytics.schemas import (
    AnalyticsMeta,
    LogEntry,
    LogsSummary,
    SiteLogs,
)

LOGS_PATH = Path(__file__).resolve().parents[2] / "otel" / "data" / "logs.json"
SOURCE_LABEL = "otel/data/logs.json"

# 日志量大时只返回最近的若干条，统计仍覆盖全部记录。
MAX_LOGS = 500

_SEVERITY_NAMES = {
    0: "UNSPECIFIED",
    1: "TRACE",
    2: "TRACE",
    3: "TRACE",
    4: "TRACE",
    5: "DEBUG",
    6: "DEBUG",
    7: "DEBUG",
    8: "DEBUG",
    9: "INFO",
    10: "INFO",
    11: "INFO",
    12: "INFO",
    13: "WARN",
    14: "WARN",
    15: "WARN",
    16: "WARN",
    17: "ERROR",
    18: "ERROR",
    19: "ERROR",
    20: "ERROR",
    21: "FATAL",
    22: "FATAL",
    23: "FATAL",
    24: "FATAL",
}


def _severity_label(severity_text: str | None, severity_number: int) -> str:
    if severity_text:
        return severity_text.upper()
    return _SEVERITY_NAMES.get(severity_number, "UNSPECIFIED")


def _severity_bucket(label: str, severity_number: int) -> str:
    if label in ("ERROR", "FATAL"):
        return "error"
    if label in ("WARN", "WARNING"):
        return "warn"
    if label in ("INFO", "NOTICE"):
        return "info"
    if label in ("DEBUG", "TRACE"):
        return "debug"

    if severity_number >= 17:
        return "error"
    if severity_number >= 13:
        return "warn"
    if severity_number >= 9:
        return "info"
    if severity_number >= 1:
        return "debug"
    return "other"


def _record_body(record: dict[str, Any]) -> str:
    value = attribute_value(record.get("body") or {})
    if value is None:
        return ""
    if isinstance(value, str):
        return value
    return json.dumps(value, ensure_ascii=False, default=str)


def get_site_logs(path: Path = LOGS_PATH) -> SiteLogs:
    batches = read_batches(path)
    updated_at = datetime.fromtimestamp(path.stat().st_mtime, timezone.utc)

    entries: list[LogEntry] = []
    severities: Counter[str] = Counter()
    buckets = Counter()
    timestamps: list[int] = []

    for payload in batches:
        for resource_log in payload.get("resourceLogs") or []:
            resource_attributes = attributes_of(
                (resource_log.get("resource") or {}).get("attributes")
            )
            service = str(resource_attributes.get("service.name") or "")
            for scope_log in resource_log.get("scopeLogs") or []:
                for record in scope_log.get("logRecords") or []:
                    severity_number = int(record.get("severityNumber") or 0)
                    severity = _severity_label(record.get("severityText"), severity_number)
                    time_ns = int(
                        record.get("timeUnixNano")
                        or record.get("observedTimeUnixNano")
                        or 0
                    )
                    observed_ns = int(record.get("observedTimeUnixNano") or 0)

                    entries.append(
                        LogEntry(
                            time=to_datetime(time_ns) if time_ns else None,
                            observed_time=to_datetime(observed_ns) if observed_ns else None,
                            severity=severity,
                            severity_number=severity_number,
                            service=service,
                            body=_record_body(record),
                            attributes=attributes_of(record.get("attributes")),
                            trace_id=record.get("traceId") or None,
                            span_id=record.get("spanId") or None,
                        )
                    )
                    severities[severity] += 1
                    buckets[_severity_bucket(severity, severity_number)] += 1
                    if time_ns:
                        timestamps.append(time_ns)

    entries.sort(key=lambda item: item.time or datetime.min.replace(tzinfo=timezone.utc), reverse=True)

    window_start_ns = min(timestamps) if timestamps else None
    window_end_ns = max(timestamps) if timestamps else None
    window_ms = (
        max(0.0, (window_end_ns - window_start_ns) / 1_000_000)
        if window_start_ns is not None and window_end_ns is not None
        else 0.0
    )

    resource_attributes = first_resource_attributes(batches)

    return SiteLogs(
        meta=AnalyticsMeta(
            service_name=str(resource_attributes.get("service.name") or "unknown"),
            instance_id=str(resource_attributes.get("service.instance.id") or ""),
            sdk=sdk_from(resource_attributes),
            source=SOURCE_LABEL,
            updated_at=updated_at,
            window_start=to_datetime(window_start_ns) if window_start_ns else None,
            window_end=to_datetime(window_end_ns) if window_end_ns else None,
            window_ms=round_metric(window_ms),
        ),
        summary=LogsSummary(
            total=len(entries),
            returned=min(len(entries), MAX_LOGS),
            errors=buckets["error"],
            warnings=buckets["warn"],
            info=buckets["info"],
            debug=buckets["debug"],
        ),
        severities=count_items(severities),
        logs=entries[:MAX_LOGS],
    )
