from datetime import datetime
from typing import Any

from pydantic import BaseModel


class AnalyticsSdk(BaseModel):
    language: str
    name: str
    version: str
    auto_version: str | None = None


class AnalyticsMeta(BaseModel):
    """遥测数据来源信息。"""

    service_name: str
    instance_id: str
    sdk: AnalyticsSdk
    source: str
    updated_at: datetime
    window_start: datetime | None
    window_end: datetime | None
    window_ms: float


class AnalyticsSummary(BaseModel):
    requests: int
    traces: int
    spans: int
    internal_spans: int
    routes: int
    errors: int
    success_rate: float
    avg_ms: float
    p50_ms: float
    p95_ms: float
    max_ms: float
    requests_per_second: float


class CountItem(BaseModel):
    label: str
    count: int


class RouteStat(BaseModel):
    method: str
    route: str
    count: int
    errors: int
    avg_ms: float
    p50_ms: float
    p95_ms: float
    min_ms: float
    max_ms: float
    statuses: list[CountItem]


class SeriesPoint(BaseModel):
    start: datetime
    count: int
    errors: int
    avg_ms: float
    max_ms: float


class SpanStat(BaseModel):
    name: str
    count: int
    avg_ms: float
    max_ms: float
    share: float


class TraceSpan(BaseModel):
    span_id: str
    parent_span_id: str | None
    name: str
    kind: str
    depth: int
    start_offset_ms: float
    duration_ms: float
    attributes: dict[str, Any]


class TraceSummary(BaseModel):
    trace_id: str
    method: str
    route: str
    path: str
    status: int
    error: bool
    start: datetime
    duration_ms: float
    span_count: int
    spans: list[TraceSpan]


class SiteAnalytics(BaseModel):
    meta: AnalyticsMeta
    summary: AnalyticsSummary
    methods: list[CountItem]
    statuses: list[CountItem]
    routes: list[RouteStat]
    series: list[SeriesPoint]
    span_breakdown: list[SpanStat]
    traces: list[TraceSummary]
