<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ProfileIcon from '../../components/profile/ProfileIcon.vue'
import { formatDateTime, formatMs, shortId } from '../../components/analytics/format'
import { loadSiteAnalytics, useSiteAnalytics } from '../../composables/useSiteAnalytics'

const { data, metrics, logs, loading, error, metricsError, logsError, reload } =
  useSiteAnalytics()
const route = useRoute()

const tabs = [
  { label: '概览', to: '/analytics/overview' },
  { label: '接口', to: '/analytics/endpoints' },
  { label: '调用追踪', to: '/analytics/traces' },
  { label: '指标', to: '/analytics/metrics' },
  { label: '日志', to: '/analytics/logs' },
]

const activeMeta = computed(() => {
  if (route.name === 'analytics-metrics') return metrics.value?.meta ?? null
  if (route.name === 'analytics-logs') return logs.value?.meta ?? null
  return data.value?.meta ?? null
})

const activeError = computed(() => {
  if (route.name === 'analytics-metrics') return metricsError.value
  if (route.name === 'analytics-logs') return logsError.value
  return error.value
})

const activeLabel = computed(() => {
  if (route.name === 'analytics-metrics') return '指标'
  if (route.name === 'analytics-logs') return '日志'
  return '调用链'
})

// 不同子页面使用不同的数据结构，由 RouterView 传给对应的视图组件。
const activeData = computed<any>(() => {
  if (route.name === 'analytics-metrics') return metrics.value
  if (route.name === 'analytics-logs') return logs.value
  return data.value
})

onMounted(() => {
  loadSiteAnalytics()
})
</script>

<template>
  <section class="analytics">
    <header class="analytics__head">
      <div class="analytics__title">
        <h1>站点分析</h1>
        <p>基于 OpenTelemetry 遥测的接口性能、调用链、指标与日志分析</p>
      </div>
      <div class="analytics__actions">
        <span v-if="activeMeta" class="analytics__updated">
          数据更新 {{ formatDateTime(activeMeta.updated_at) }}
        </span>
        <button
          class="analytics__refresh"
          type="button"
          :disabled="loading"
          @click="reload"
        >
          <ProfileIcon name="refresh" :size="14" />
          {{ loading ? '刷新中…' : '刷新' }}
        </button>
      </div>
    </header>

    <div v-if="activeMeta" class="analytics__meta">
      <span class="analytics__chip">服务 {{ activeMeta.service_name }}</span>
      <span>
        SDK {{ activeMeta.sdk.name }} {{ activeMeta.sdk.version }}
        <template v-if="activeMeta.sdk.auto_version">/ auto {{ activeMeta.sdk.auto_version }}</template>
      </span>
      <span>实例 {{ shortId(activeMeta.instance_id, 8) }}</span>
      <span v-if="activeMeta.window_start">
        采集窗口 {{ formatMs(activeMeta.window_ms) }} ms
      </span>
      <span class="analytics__source">{{ activeMeta.source }}</span>
    </div>

    <nav class="analytics__tabs" aria-label="站点分析视图">
      <RouterLink
        v-for="tab in tabs"
        :key="tab.to"
        class="analytics__tab"
        :to="tab.to"
        active-class="is-active"
      >
        {{ tab.label }}
      </RouterLink>
    </nav>

    <p v-if="activeError" class="analytics__error">{{ activeError }}</p>

    <div v-if="loading && !activeData" class="analytics__state">
      <span class="analytics__state-icon is-spinning">
        <ProfileIcon name="refresh" :size="20" />
      </span>
      <p class="analytics__state-title">正在读取{{ activeLabel }}数据…</p>
      <p class="analytics__state-text">从后端聚合 OpenTelemetry 导出的遥测文件。</p>
    </div>

    <div v-else-if="activeError && !activeData" class="analytics__state">
      <span class="analytics__state-icon is-error"><ProfileIcon name="cloud-off" :size="20" /></span>
      <p class="analytics__state-title">暂时无法加载{{ activeLabel }}数据</p>
      <p class="analytics__state-text">{{ activeError }}</p>
      <button class="analytics__retry" type="button" @click="reload">重新加载</button>
    </div>

    <RouterView v-else-if="activeData" v-slot="{ Component }">
      <component :is="Component" :data="activeData" />
    </RouterView>
  </section>
</template>

<style scoped>
.analytics {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.analytics__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.analytics__title h1 {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: rgba(255, 255, 255, 0.96);
}

.analytics__title p {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

.analytics__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.analytics__updated {
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.34);
  white-space: nowrap;
}

.analytics__refresh {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.62);
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.analytics__refresh:hover:not(:disabled) {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.analytics__refresh:disabled {
  opacity: 0.6;
  cursor: progress;
}

.analytics__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding: 9px 0 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.36);
}

.analytics__chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.14);
  color: #a9b8ff;
}

.analytics__source {
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.28);
}

.analytics__tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 14px 0 16px;
  padding-bottom: 2px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.analytics__tab {
  position: relative;
  padding: 7px 12px 10px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.48);
  white-space: nowrap;
  transition: color 0.18s ease;
}

.analytics__tab:hover {
  color: rgba(255, 255, 255, 0.82);
}

.analytics__tab.is-active {
  color: #fff;
}

.analytics__tab.is-active::after {
  content: "";
  position: absolute;
  right: 10px;
  bottom: -1px;
  left: 10px;
  height: 2px;
  border-radius: 2px;
  background: #6b86ff;
  box-shadow: 0 0 10px rgba(107, 134, 255, 0.5);
}

.analytics__error {
  margin-bottom: 12px;
  padding: 8px 12px;
  border: 1px solid rgba(248, 113, 113, 0.28);
  border-radius: 9px;
  background: rgba(248, 113, 113, 0.08);
  font-size: 11.5px;
  color: #fca5a5;
}

.analytics__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 66px 20px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  text-align: center;
}

.analytics__state-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
}

.analytics__state-icon.is-spinning svg {
  animation: analytics-spin 1.1s linear infinite;
}

.analytics__state-icon.is-error {
  background: rgba(248, 113, 113, 0.1);
  color: #fca5a5;
}

.analytics__state-title {
  margin-top: 12px;
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.85);
}

.analytics__state-text {
  max-width: 420px;
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.4);
}

.analytics__retry {
  margin-top: 14px;
  padding: 7px 16px;
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.18);
  font-size: 11.5px;
  color: #a9b8ff;
  transition: background 0.18s ease, color 0.18s ease;
}

.analytics__retry:hover {
  background: rgba(66, 103, 255, 0.3);
  color: #fff;
}

@keyframes analytics-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 640px) {
  .analytics__title h1 {
    font-size: 19px;
  }

  .analytics__updated {
    display: none;
  }
}
</style>
