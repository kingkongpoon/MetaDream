<script setup lang="ts">
import { onMounted } from 'vue'
import ProfileIcon from '../../components/profile/ProfileIcon.vue'
import { formatDateTime, formatMs, shortId } from '../../components/analytics/format'
import { loadSiteAnalytics, useSiteAnalytics } from '../../composables/useSiteAnalytics'

const { data, loading, error, reload } = useSiteAnalytics()

const tabs = [
  { label: '概览', to: '/analytics/overview' },
  { label: '接口', to: '/analytics/endpoints' },
  { label: '调用追踪', to: '/analytics/traces' },
]

onMounted(() => {
  loadSiteAnalytics()
})
</script>

<template>
  <section class="analytics">
    <header class="analytics__head">
      <div class="analytics__title">
        <h1>站点分析</h1>
        <p>基于 OpenTelemetry 遥测的接口性能与调用链分析</p>
      </div>
      <div class="analytics__actions">
        <span v-if="data" class="analytics__updated">
          数据更新 {{ formatDateTime(data.meta.updated_at) }}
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

    <div v-if="data" class="analytics__meta">
      <span class="analytics__chip">服务 {{ data.meta.service_name }}</span>
      <span>
        SDK {{ data.meta.sdk.name }} {{ data.meta.sdk.version }}
        <template v-if="data.meta.sdk.auto_version">/ auto {{ data.meta.sdk.auto_version }}</template>
      </span>
      <span>实例 {{ shortId(data.meta.instance_id, 8) }}</span>
      <span v-if="data.meta.window_start">
        采集窗口 {{ formatMs(data.meta.window_ms) }} ms
      </span>
      <span class="analytics__source">{{ data.meta.source }}</span>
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

    <p v-if="error" class="analytics__error">{{ error }}</p>

    <div v-if="loading && !data" class="analytics__state">
      <span class="analytics__state-icon is-spinning">
        <ProfileIcon name="refresh" :size="20" />
      </span>
      <p class="analytics__state-title">正在读取遥测数据…</p>
      <p class="analytics__state-text">从后端聚合 telemetry.json 中的 spans。</p>
    </div>

    <div v-else-if="error && !data" class="analytics__state">
      <span class="analytics__state-icon is-error"><ProfileIcon name="cloud-off" :size="20" /></span>
      <p class="analytics__state-title">暂时无法加载站点分析</p>
      <p class="analytics__state-text">{{ error }}</p>
      <button class="analytics__retry" type="button" @click="reload">重新加载</button>
    </div>

    <RouterView v-else-if="data" v-slot="{ Component }">
      <component :is="Component" :data="data" />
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
