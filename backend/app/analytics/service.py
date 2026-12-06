"""OpenTelemetry 遥测文件分析：把导出的 spans 聚合成站点指标。"""

import json
import math
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from app.analytics.schemas import (
    AnalyticsMeta,
    AnalyticsSdk,
    AnalyticsSummary,
    CountItem,
    RouteStat,
    SeriesPoint,
    SiteAnalytics,
    SpanStat,
    TraceSpan,
    TraceSummary,
)

TELEMETRY_PATH = Path(__file__).resolve().parents[2] / "otel" / "data" / "telemetry.json"
SOURCE_LABEL = "otel/data/telemetry.json"

# 时间线最多拆成约 18 个桶，避免小数据量时图表只剩一根柱子。
SERIES_BUCKETS = 18

_KIND_LABELS = {
    0: "unspecified",
    1: "internal",
    2: "server",
    3: "client",
    4: "producer",
    5: "consumer",
}


@dataclass
class ParsedSpan:
    trace_id: str
    span_id: str
    parent_span_id: str | None
    name: str
    kind: int
    start_ns: int
    end_ns: int
    attributes: dict[str, Any]
    status_code: int

    @property
    def duration_ms(self) -> float:
        return (self.end_ns - self.start_ns) / 1_000_000


def _attribute_value(value: dict[str, Any]) -> Any:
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
        return [_attribute_value(item) for item in value["arrayValue"].get("values", [])]
    if "kvlistValue" in value:
        return {
            item["key"]: _attribute_value(item["value"])
            for item in value["kvlistValue"].get("values", [])
        }
    if "bytesValue" in value:
        return value["bytesValue"]
    return None


def _attributes(items: list[dict[str, Any]] | None) -> dict[str, Any]:
    return {item["key"]: _attribute_value(item["value"]) for item in items or []}


def _to_datetime(timestamp_ns: int) -> datetime:
    seconds, remainder = divmod(timestamp_ns, 1_000_000_000)
    return datetime.fromtimestamp(seconds, tz=timezone.utc).replace(
        microsecond=remainder // 1_000
    )


def _is_error_status(status: dict[str, Any]) -> bool:
    code = status.get("code")
    return code in (2, "2", "ERROR", "STATUS_CODE_ERROR")


def _load(path: Path) -> tuple[list[ParsedSpan], dict[str, Any], datetime]:
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise FileNotFoundError(f"遥测数据文件不存在：{path.name}") from exc
    except json.JSONDecodeError as exc:
        raise ValueError(str(exc)) from exc

    resource_spans = payload.get("resourceSpans") if isinstance(payload, dict) else None
    if not resource_spans:
        raise ValueError("文件中没有 resourceSpans 数据")

    spans: list[ParsedSpan] = []
    resource_attributes: dict[str, Any] = {}

    for resource_span in resource_spans:
        current_attributes = _attributes(
            (resource_span.get("resource") or {}).get("attributes")
        )
        if not resource_attributes and current_attributes:
            resource_attributes = current_attributes

        for scope_span in resource_span.get("scopeSpans") or []:
            for span in scope_span.get("spans") or []:
                spans.append(
                    ParsedSpan(
                        trace_id=span["traceId"],
                        span_id=span["spanId"],
                        parent_span_id=span.get("parentSpanId"),
                        name=span.get("name", "unknown"),
                        kind=int(span.get("kind", 0)),
                        start_ns=int(span["startTimeUnixNano"]),
                        end_ns=int(span["endTimeUnixNano"]),
                        attributes=_attributes(span.get("attributes")),
                        status_code=2 if _is_error_status(span.get("status") or {}) else 0,
                    )
                )

    return spans, resource_attributes, datetime.fromtimestamp(path.stat().st_mtime, timezone.utc)


def _percentile(values: list[float], percent: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    index = max(0, math.ceil(percent / 100 * len(ordered)) - 1)
    return ordered[index]


def _round(value: float, digits: int = 3) -> float:
    rounded = round(value, digits)
    return 0.0 if rounded == 0 else rounded


def _route_of(span: ParsedSpan) -> str:
    return str(
        span.attributes.get("http.route")
        or span.attributes.get("url.path")
        or span.name
    )


def _method_of(span: ParsedSpan) -> str:
    method = span.attributes.get("http.request.method")
    if method:
        return str(method)
    return span.name.split(" ", 1)[0] if " " in span.name else "GET"


def _span_depth(
    span: ParsedSpan, by_id: dict[str, ParsedSpan], cache: dict[str, int]
) -> int:
    if span.span_id in cache:
        return cache[span.span_id]

    depth = 0
    seen = {span.span_id}
    parent = by_id.get(span.parent_span_id) if span.parent_span_id else None
    while parent is not None and parent.span_id not in seen and depth < 8:
        seen.add(parent.span_id)
        depth += 1
        parent = by_id.get(parent.parent_span_id) if parent.parent_span_id else None

    cache[span.span_id] = depth
    return depth


def _trace_summary(trace_id: str, spans: list[ParsedSpan]) -> TraceSummary:
    ordered = sorted(spans, key=lambda item: item.start_ns)
    server_spans = [item for item in ordered if item.kind == 2]
    root = max(server_spans or ordered, key=lambda item: item.duration_ms)
    by_id = {item.span_id: item for item in ordered}
    depth_cache: dict[str, int] = {}

    trace_spans = [
        TraceSpan(
            span_id=item.span_id,
            parent_span_id=item.parent_span_id,
            name=item.name,
            kind=_KIND_LABELS.get(item.kind, "internal"),
            depth=_span_depth(item, by_id, depth_cache),
            start_offset_ms=_round(max(0.0, (item.start_ns - root.start_ns) / 1_000_000)),
            duration_ms=_round(item.duration_ms),
            attributes=item.attributes,
        )
        for item in ordered
    ]

    status = int(root.attributes.get("http.response.status_code") or 0)
    return TraceSummary(
        trace_id=trace_id,
        method=_method_of(root),
        route=_route_of(root),
        path=str(root.attributes.get("url.path") or _route_of(root)),
        status=status,
        error=status >= 500 or root.status_code == 2,
        start=_to_datetime(root.start_ns),
        duration_ms=_round(root.duration_ms),
        span_count=len(ordered),
        spans=trace_spans,
    )


def _count_items(counter: Counter[str]) -> list[CountItem]:
    return [
        CountItem(label=label, count=count)
        for label, count in sorted(counter.items(), key=lambda item: (-item[1], item[0]))
    ]


def _build_series(
    roots: list[ParsedSpan], window_start_ns: int, window_ms: float
) -> list[SeriesPoint]:
    if not roots or window_ms <= 0:
        return []

    bucket_width = max(window_ms / SERIES_BUCKETS, 0.001)
    buckets: dict[int, list[ParsedSpan]] = defaultdict(list)
    for span in roots:
        offset_ms = (span.start_ns - window_start_ns) / 1_000_000
        buckets[max(0, int(offset_ms // bucket_width))].append(span)

    window_start = _to_datetime(window_start_ns)
    points: list[SeriesPoint] = []
    for index in range(max(buckets) + 1):
        items = buckets.get(index, [])
        durations = [item.duration_ms for item in items]
        points.append(
            SeriesPoint(
                start=window_start + timedelta(milliseconds=index * bucket_width),
                count=len(items),
                errors=sum(
                    1
                    for item in items
                    if int(item.attributes.get("http.response.status_code") or 0) >= 500
                    or item.status_code == 2
                ),
                avg_ms=_round(sum(durations) / len(durations)) if durations else 0.0,
                max_ms=_round(max(durations)) if durations else 0.0,
            )
        )
    return points


def get_site_analytics(path: Path = TELEMETRY_PATH) -> SiteAnalytics:
    spans, resource_attributes, updated_at = _load(path)
    if not spans:
        raise ValueError("遥测文件中没有 span 数据")

    roots = [span for span in spans if span.kind == 2]
    if not roots:
        roots = [span for span in spans if not span.parent_span_id]
    if not roots:
        roots = spans

    window_start_ns = min(span.start_ns for span in spans)
    window_end_ns = max(span.end_ns for span in spans)
    window_ms = max(0.0, (window_end_ns - window_start_ns) / 1_000_000)

    root_durations = [span.duration_ms for span in roots]
    errors = sum(
        1
        for span in roots
        if int(span.attributes.get("http.response.status_code") or 0) >= 500
        or span.status_code == 2
    )
    request_count = len(roots)
    success_rate = (
        (request_count - errors) / request_count * 100 if request_count else 0.0
    )

    methods: Counter[str] = Counter()
    statuses: Counter[str] = Counter()
    route_groups: dict[tuple[str, str], list[ParsedSpan]] = defaultdict(list)

    for span in roots:
        method = _method_of(span)
        route = _route_of(span)
        methods[method] += 1
        status = span.attributes.get("http.response.status_code")
        if status is not None:
            statuses[str(status)] += 1
        route_groups[(method, route)].append(span)

    routes: list[RouteStat] = []
    for (method, route), items in route_groups.items():
        durations = [item.duration_ms for item in items]
        route_statuses = Counter(
            str(item.attributes.get("http.response.status_code"))
            for item in items
            if item.attributes.get("http.response.status_code") is not None
        )
        routes.append(
            RouteStat(
                method=method,
                route=route,
                count=len(items),
                errors=sum(
                    1
                    for item in items
                    if int(item.attributes.get("http.response.status_code") or 0) >= 500
                    or item.status_code == 2
                ),
                avg_ms=_round(sum(durations) / len(durations)),
                p50_ms=_round(_percentile(durations, 50)),
                p95_ms=_round(_percentile(durations, 95)),
                min_ms=_round(min(durations)),
                max_ms=_round(max(durations)),
                statuses=_count_items(route_statuses),
            )
        )
    routes.sort(key=lambda item: (-item.count, -item.avg_ms, item.route))

    internal_spans = [span for span in spans if span.kind != 2]
    breakdown_groups: dict[str, list[float]] = defaultdict(list)
    for span in internal_spans:
        breakdown_groups[span.name].append(span.duration_ms)
    total_internal_ms = sum(span.duration_ms for span in internal_spans)
    span_breakdown = [
        SpanStat(
            name=name,
            count=len(durations),
            avg_ms=_round(sum(durations) / len(durations)),
            max_ms=_round(max(durations)),
            share=_round(sum(durations) / total_internal_ms * 100) if total_internal_ms else 0.0,
        )
        for name, durations in breakdown_groups.items()
    ]
    span_breakdown.sort(key=lambda item: (-item.share, item.name))

    trace_spans: dict[str, list[ParsedSpan]] = defaultdict(list)
    for span in spans:
        trace_spans[span.trace_id].append(span)
    traces = [
        _trace_summary(trace_id, items) for trace_id, items in trace_spans.items()
    ]
    traces.sort(key=lambda item: (item.start, item.duration_ms), reverse=True)

    return SiteAnalytics(
        meta=AnalyticsMeta(
            service_name=str(resource_attributes.get("service.name") or "unknown"),
            instance_id=str(resource_attributes.get("service.instance.id") or ""),
            sdk=AnalyticsSdk(
                language=str(resource_attributes.get("telemetry.sdk.language") or ""),
                name=str(resource_attributes.get("telemetry.sdk.name") or ""),
                version=str(resource_attributes.get("telemetry.sdk.version") or ""),
                auto_version=resource_attributes.get("telemetry.auto.version"),
            ),
            source=SOURCE_LABEL,
            updated_at=updated_at,
            window_start=_to_datetime(window_start_ns),
            window_end=_to_datetime(window_end_ns),
            window_ms=_round(window_ms),
        ),
        summary=AnalyticsSummary(
            requests=request_count,
            traces=len(trace_spans),
            spans=len(spans),
            internal_spans=len(internal_spans),
            routes=len(route_groups),
            errors=errors,
            success_rate=_round(success_rate, 2),
            avg_ms=_round(sum(root_durations) / len(root_durations)),
            p50_ms=_round(_percentile(root_durations, 50)),
            p95_ms=_round(_percentile(root_durations, 95)),
            max_ms=_round(max(root_durations)),
            requests_per_second=_round(
                request_count / (window_ms / 1000) if window_ms > 0 else 0.0, 2
            ),
        ),
        methods=_count_items(methods),
        statuses=_count_items(statuses),
        routes=routes,
        series=_build_series(roots, window_start_ns, window_ms),
        span_breakdown=span_breakdown,
        traces=traces,
    )
