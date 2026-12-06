import { ref } from 'vue'
import {
  fetchSiteAnalytics,
  fetchSiteLogs,
  fetchSiteMetrics,
  type SiteAnalytics,
  type SiteLogs,
  type SiteMetrics,
} from '../api/analytics'

// 三份遥测数据共享同一套加载与刷新状态。
const analytics = ref<SiteAnalytics | null>(null)
const metrics = ref<SiteMetrics | null>(null)
const logs = ref<SiteLogs | null>(null)
const loading = ref(false)
const error = ref('')
const metricsError = ref('')
const logsError = ref('')
let pending: Promise<void> | null = null
let loaded = false

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback
}

/** 同时加载调用链、指标与日志三份遥测数据，各自独立记录错误。 */
export function loadSiteAnalytics(force = false): Promise<void> {
  if (pending) return pending
  if (loaded && !force) return Promise.resolve()

  loading.value = true
  error.value = ''
  metricsError.value = ''
  logsError.value = ''

  pending = (async () => {
    const [tracesResult, metricsResult, logsResult] = await Promise.allSettled([
      fetchSiteAnalytics(),
      fetchSiteMetrics(),
      fetchSiteLogs(),
    ])

    if (tracesResult.status === 'fulfilled') {
      analytics.value = tracesResult.value
    } else {
      error.value = messageOf(tracesResult.reason, '调用链数据加载失败，请稍后重试')
    }

    if (metricsResult.status === 'fulfilled') {
      metrics.value = metricsResult.value
    } else {
      metricsError.value = messageOf(metricsResult.reason, '指标数据加载失败，请稍后重试')
    }

    if (logsResult.status === 'fulfilled') {
      logs.value = logsResult.value
    } else {
      logsError.value = messageOf(logsResult.reason, '日志数据加载失败，请稍后重试')
    }

    loaded = true
    loading.value = false
    pending = null
  })()

  return pending
}

export function useSiteAnalytics() {
  return {
    data: analytics,
    metrics,
    logs,
    loading,
    error,
    metricsError,
    logsError,
    reload: () => loadSiteAnalytics(true),
  }
}
