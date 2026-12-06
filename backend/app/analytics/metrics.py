"""OpenTelemetry 指标分析：聚合 metrics.json 中的请求耗时直方图与活跃请求。"""

import json
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.analytics.common import (
    attributes_of,
    count_items,
    first_resource_attributes,
    read_batches,
    round_metric,
    sdk_from,
    to_datetime,
)
from app.analytics.schemas import (
    ActiveRequestItem,
    AnalyticsMeta,
    LatencyBucket,
    MetricRouteStat,
    MetricsSummary,
    SiteMetrics,
)

METRICS_PATH = Path(__file__).resolve().parents[2] / "otel" / "data" / "metrics.json"
SOURCE_LABEL = "otel/data/metrics.json"

DURATION_METRIC = "http.server.request.duration"
ACTIVE_METRIC = "http.server.active_requests"


@dataclass
class HistogramPoint:
    attributes: dict[str, Any]
    start_ns: int
    time_ns: int
    count: int
    sum_s: float
    min_s: float
    max_s: float
    bounds: list[float]
    bucket_counts: list[int]


def _attribute_key(attributes: dict[str, Any]) -> str:
    return json.dumps(attributes, sort_keys=True, ensure_ascii=False, default=str)


def _parse_histogram(data_point: dict[str, Any]) -> HistogramPoint | None:
    count = int(data_point.get("count") or 0)
    if count <= 0:
        return None

    bounds = [float(value) for value in data_point.get("explicitBounds") or []]
    raw_counts = [int(value) for value in data_point.get("bucketCounts") or []]
    bucket_counts = raw_counts[: len(bounds) + 1]
    if len(bucket_counts) < len(bounds) + 1:
        bucket_counts.extend([0] * (len(bounds) + 1 - len(bucket_counts)))

    return HistogramPoint(
        attributes=attributes_of(data_point.get("attributes")),
        start_ns=int(data_point.get("startTimeUnixNano") or 0),
        time_ns=int(data_point.get("timeUnixNano") or 0),
        count=count,
        sum_s=float(data_point.get("sum") or 0.0),
        min_s=float(data_point.get("min") or 0.0),
        max_s=float(data_point.get("max") or 0.0),
        bounds=bounds,
        bucket_counts=bucket_counts,
    )


def _accumulate(target: HistogramPoint, point: HistogramPoint) -> None:
    first = target.count == 0
    target.count += point.count
    target.sum_s += point.sum_s
    target.min_s = point.min_s if first else min(target.min_s, point.min_s)
    target.max_s = point.max_s if first else max(target.max_s, point.max_s)
    target.time_ns = max(target.time_ns, point.time_ns)
    for index, value in enumerate(point.bucket_counts):
        if index < len(target.bucket_counts):
            target.bucket_counts[index] += value


def _collect_duration_points(batches: list[dict[str, Any]]) -> list[HistogramPoint]:
    cumulative: dict[str, HistogramPoint] = {}
    delta: dict[str, HistogramPoint] = {}

    for payload in batches:
        for resource_metric in payload.get("resourceMetrics") or []:
            for scope_metric in resource_metric.get("scopeMetrics") or []:
                for metric in scope_metric.get("metrics") or []:
                    if metric.get("name") != DURATION_METRIC:
                        continue
                    histogram = metric.get("histogram") or {}
                    temporality = histogram.get("aggregationTemporality")
                    for data_point in histogram.get("dataPoints") or []:
                        point = _parse_histogram(data_point)
                        if point is None:
                            continue
                        key = _attribute_key(point.attributes)
                        if temporality == 1:
                            existing = delta.get(key)
                            if existing is None:
                                delta[key] = point
                            else:
                                _accumulate(existing, point)
                        else:
                            current = cumulative.get(key)
                            if current is None or point.time_ns >= current.time_ns:
                                cumulative[key] = point

    for key, point in delta.items():
        current = cumulative.get(key)
        if current is None:
            cumulative[key] = point
        else:
            _accumulate(current, point)
    return list(cumulative.values())


def _int_value(data_point: dict[str, Any]) -> int:
    if "asInt" in data_point:
        return int(data_point["asInt"])
    if "asDouble" in data_point:
        return int(float(data_point["asDouble"]))
    return 0


def _collect_active(batches: list[dict[str, Any]]) -> list[ActiveRequestItem]:
    latest: dict[str, tuple[int, int]] = {}
    for payload in batches:
        for resource_metric in payload.get("resourceMetrics") or []:
            for scope_metric in resource_metric.get("scopeMetrics") or []:
                for metric in scope_metric.get("metrics") or []:
                    if metric.get("name") != ACTIVE_METRIC:
                        continue
                    for data_point in (metric.get("sum") or {}).get("dataPoints") or []:
                        attrs = attributes_of(data_point.get("attributes"))
                        method = str(attrs.get("http.request.method") or "unknown")
                        timestamp = int(data_point.get("timeUnixNano") or 0)
                        current = latest.get(method)
                        if current is None or timestamp >= current[0]:
                            latest[method] = (timestamp, _int_value(data_point))

    return [
        ActiveRequestItem(method=method, count=value)
        for method, (_, value) in sorted(latest.items())
    ]


def _aggregate_buckets(points: list[HistogramPoint]) -> tuple[list[float], list[int]]:
    bounds: list[float] = []
    for point in points:
        if len(point.bounds) > len(bounds):
            bounds = point.bounds

    counts = [0] * (len(bounds) + 1)
    for point in points:
        if len(point.bucket_counts) == len(counts) and len(point.bounds) == len(bounds):
            for index, value in enumerate(point.bucket_counts):
                counts[index] += value
        else:
            counts[-1] += point.count
    return bounds, counts


def _latency_buckets(points: list[HistogramPoint]) -> list[LatencyBucket]:
    bounds, counts = _aggregate_buckets(points)
    buckets: list[LatencyBucket] = []
    lower_ms = 0.0
    for index, count in enumerate(counts):
        upper_ms = bounds[index] * 1000 if index < len(bounds) else None
        buckets.append(
            LatencyBucket(
                lower_ms=round_metric(lower_ms),
                upper_ms=round_metric(upper_ms) if upper_ms is not None else None,
                count=count,
            )
        )
        if upper_ms is not None:
            lower_ms = upper_ms
    return buckets


def _estimate_percentile(
    buckets: list[LatencyBucket], total: int, percent: float
) -> float:
    if total <= 0:
        return 0.0

    target = total * percent / 100
    cumulative = 0
    for bucket in buckets:
        cumulative += bucket.count
        if bucket.count > 0 and cumulative >= target:
            if bucket.upper_ms is None:
                return bucket.lower_ms
            previous = cumulative - bucket.count
            ratio = (target - previous) / bucket.count
            return bucket.lower_ms + (bucket.upper_ms - bucket.lower_ms) * ratio
    return buckets[-1].upper_ms if buckets and buckets[-1].upper_ms is not None else 0.0


def get_site_metrics(path: Path = METRICS_PATH) -> SiteMetrics:
    batches = read_batches(path)
    points = _collect_duration_points(batches)
    if not points:
        raise ValueError("指标文件中没有请求耗时数据")

    active = _collect_active(batches)
    updated_at = datetime.fromtimestamp(path.stat().st_mtime, timezone.utc)

    start_values = [point.start_ns for point in points if point.start_ns]
    end_values = [point.time_ns for point in points if point.time_ns]
    window_start_ns = min(start_values) if start_values else 0
    window_end_ns = max(end_values) if end_values else 0
    window_ms = max(0.0, (window_end_ns - window_start_ns) / 1_000_000)

    total_requests = sum(point.count for point in points)
    total_seconds = sum(point.sum_s for point in points)
    errors = sum(
        point.count
        for point in points
        if int(point.attributes.get("http.response.status_code") or 0) >= 500
    )

    route_groups: dict[tuple[str, str], dict[str, Any]] = defaultdict(
        lambda: {"count": 0, "total_s": 0.0, "min_s": 0.0, "max_s": 0.0, "statuses": Counter()}
    )
    for point in points:
        method = str(point.attributes.get("http.request.method") or "unknown")
        route = str(
            point.attributes.get("http.route")
            or point.attributes.get("url.path")
            or "unknown"
        )
        group = route_groups[(method, route)]
        first = group["count"] == 0
        group["count"] += point.count
        group["total_s"] += point.sum_s
        group["min_s"] = point.min_s if first else min(group["min_s"], point.min_s)
        group["max_s"] = point.max_s if first else max(group["max_s"], point.max_s)
        status = point.attributes.get("http.response.status_code")
        if status is not None:
            group["statuses"][str(status)] += point.count

    routes = [
        MetricRouteStat(
            method=method,
            route=route,
            count=group["count"],
            total_ms=round_metric(group["total_s"] * 1000),
            avg_ms=round_metric(group["total_s"] / group["count"] * 1000)
            if group["count"]
            else 0.0,
            min_ms=round_metric(group["min_s"] * 1000),
            max_ms=round_metric(group["max_s"] * 1000),
            statuses=count_items(group["statuses"]),
        )
        for (method, route), group in route_groups.items()
    ]
    routes.sort(key=lambda item: (-item.count, -item.avg_ms, item.route))

    buckets = _latency_buckets(points)
    resource_attributes = first_resource_attributes(batches)

    return SiteMetrics(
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
        summary=MetricsSummary(
            total_requests=total_requests,
            routes=len(route_groups),
            errors=errors,
            success_rate=round_metric(
                (total_requests - errors) / total_requests * 100 if total_requests else 0.0,
                2,
            ),
            avg_ms=round_metric(total_seconds / total_requests * 1000)
            if total_requests
            else 0.0,
            p50_ms=round_metric(_estimate_percentile(buckets, total_requests, 50)),
            p95_ms=round_metric(_estimate_percentile(buckets, total_requests, 95)),
            min_ms=round_metric(min(point.min_s for point in points) * 1000),
            max_ms=round_metric(max(point.max_s for point in points) * 1000),
            active_requests=sum(item.count for item in active),
        ),
        buckets=buckets,
        routes=routes,
        active=active,
    )
