// 站点分析数据来自后端读取的 OpenTelemetry 导出文件（traces / metrics / logs）。
// 开发环境由 vite.config.ts 的 server.proxy 转发 /api 到后端；
// 生产环境可通过 VITE_API_BASE_URL 指向后端地址。
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

export interface AnalyticsSdk {
  language: string
  name: string
  version: string
  auto_version: string | null
}

export interface AnalyticsMeta {
  service_name: string
  instance_id: string
  sdk: AnalyticsSdk
  source: string
  updated_at: string
  window_start: string | null
  window_end: string | null
  window_ms: number
}

export interface AnalyticsSummary {
  requests: number
  traces: number
  spans: number
  internal_spans: number
  routes: number
  errors: number
  success_rate: number
  avg_ms: number
  p50_ms: number
  p95_ms: number
  max_ms: number
  requests_per_second: number
}

export interface CountItem {
  label: string
  count: number
}

export interface RouteStat {
  method: string
  route: string
  count: number
  errors: number
  avg_ms: number
  p50_ms: number
  p95_ms: number
  min_ms: number
  max_ms: number
  statuses: CountItem[]
}

export interface SeriesPoint {
  start: string
  count: number
  errors: number
  avg_ms: number
  max_ms: number
}

export interface SpanStat {
  name: string
  count: number
  avg_ms: number
  max_ms: number
  share: number
}

export interface TraceSpan {
  span_id: string
  parent_span_id: string | null
  name: string
  kind: string
  depth: number
  start_offset_ms: number
  duration_ms: number
  attributes: Record<string, unknown>
}

export interface TraceSummary {
  trace_id: string
  method: string
  route: string
  path: string
  status: number
  error: boolean
  start: string
  duration_ms: number
  span_count: number
  spans: TraceSpan[]
}

export interface SiteAnalytics {
  meta: AnalyticsMeta
  summary: AnalyticsSummary
  methods: CountItem[]
  statuses: CountItem[]
  routes: RouteStat[]
  series: SeriesPoint[]
  span_breakdown: SpanStat[]
  traces: TraceSummary[]
}

export interface LatencyBucket {
  lower_ms: number
  upper_ms: number | null
  count: number
}

export interface MetricRouteStat {
  method: string
  route: string
  count: number
  total_ms: number
  avg_ms: number
  min_ms: number
  max_ms: number
  statuses: CountItem[]
}

export interface ActiveRequestItem {
  method: string
  count: number
}

export interface MetricsSummary {
  total_requests: number
  routes: number
  errors: number
  success_rate: number
  avg_ms: number
  p50_ms: number
  p95_ms: number
  min_ms: number
  max_ms: number
  active_requests: number
}

export interface SiteMetrics {
  meta: AnalyticsMeta
  summary: MetricsSummary
  buckets: LatencyBucket[]
  routes: MetricRouteStat[]
  active: ActiveRequestItem[]
}

export interface LogEntry {
  time: string | null
  observed_time: string | null
  severity: string
  severity_number: number
  service: string
  body: string
  attributes: Record<string, unknown>
  trace_id: string | null
  span_id: string | null
}

export interface LogsSummary {
  total: number
  returned: number
  errors: number
  warnings: number
  info: number
  debug: number
}

export interface SiteLogs {
  meta: AnalyticsMeta
  summary: LogsSummary
  severities: CountItem[]
  logs: LogEntry[]
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { cache: 'no-store' })
  if (!response.ok) {
    let detail = `请求失败（${response.status}）`
    try {
      const body = (await response.json()) as { detail?: unknown }
      if (typeof body?.detail === 'string') detail = body.detail
    } catch {
      // 忽略非 JSON 错误体
    }
    throw new Error(detail)
  }
  return response.json() as Promise<T>
}

export function fetchSiteAnalytics(): Promise<SiteAnalytics> {
  return fetchJson<SiteAnalytics>('/api/analytics/site')
}

export function fetchSiteMetrics(): Promise<SiteMetrics> {
  return fetchJson<SiteMetrics>('/api/analytics/metrics')
}

export function fetchSiteLogs(): Promise<SiteLogs> {
  return fetchJson<SiteLogs>('/api/analytics/logs')
}
