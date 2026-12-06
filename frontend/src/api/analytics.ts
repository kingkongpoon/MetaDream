// 站点分析数据来自后端读取的 OpenTelemetry 导出文件。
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

export async function fetchSiteAnalytics(): Promise<SiteAnalytics> {
  const response = await fetch(`${API_BASE}/api/analytics/site`, { cache: 'no-store' })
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
  return response.json()
}
