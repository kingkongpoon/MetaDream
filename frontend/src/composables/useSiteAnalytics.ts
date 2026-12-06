import { ref } from 'vue'
import { fetchSiteAnalytics, type SiteAnalytics } from '../api/analytics'

const analytics = ref<SiteAnalytics | null>(null)
const loading = ref(false)
const error = ref('')
let pending: Promise<void> | null = null

export function loadSiteAnalytics(force = false): Promise<void> {
  if (pending) return pending
  if (analytics.value && !force) return Promise.resolve()

  loading.value = true
  error.value = ''
  pending = (async () => {
    try {
      analytics.value = await fetchSiteAnalytics()
    } catch (reason) {
      error.value =
        reason instanceof Error ? reason.message : '站点分析数据加载失败，请稍后重试'
    } finally {
      loading.value = false
      pending = null
    }
  })()
  return pending
}

export function useSiteAnalytics() {
  return {
    data: analytics,
    loading,
    error,
    reload: () => loadSiteAnalytics(true),
  }
}
