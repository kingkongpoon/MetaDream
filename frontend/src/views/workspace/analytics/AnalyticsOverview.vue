<script setup lang="ts">
import { computed } from 'vue'
import type { SiteAnalytics } from '../../../api/analytics'
import AnalyticsBarList, { type BarItem } from '../../../components/analytics/AnalyticsBarList.vue'
import AnalyticsPanel from '../../../components/analytics/AnalyticsPanel.vue'
import AnalyticsStat from '../../../components/analytics/AnalyticsStat.vue'
import AnalyticsTimeChart from '../../../components/analytics/AnalyticsTimeChart.vue'
import ProfileIcon from '../../../components/profile/ProfileIcon.vue'
import {
  formatMs,
  formatNumber,
  formatPercent,
  shortId,
} from '../../../components/analytics/format'

const props = defineProps<{ data: SiteAnalytics }>()

const summary = computed(() => props.data.summary)
const routes = computed(() => props.data.routes)
const recentTraces = computed(() => props.data.traces.slice(0, 5))
const maxRouteCount = computed(() => Math.max(1, ...routes.value.map((item) => item.count)))

const methodItems = computed<BarItem[]>(() =>
  props.data.methods.map((item) => ({
    label: item.label,
    value: item.count,
    hint: `${formatNumber(item.count)} 次`,
  })),
)

const statusItems = computed<BarItem[]>(() =>
  props.data.statuses.map((item) => {
    const code = Number(item.label)
    const tone =
      code >= 500 ? 'red' : code >= 400 ? 'amber' : code >= 300 ? 'violet' : 'green'
    return {
      label: `HTTP ${item.label}`,
      value: item.count,
      hint: `${formatNumber(item.count)} 次`,
      tone,
    }
  }),
)

const spanItems = computed<BarItem[]>(() =>
  props.data.span_breakdown.map((item) => ({
    label: item.name,
    value: item.share,
    hint: `${formatPercent(item.share)} · 平均 ${formatMs(item.avg_ms)}ms`,
    tone: 'violet',
  })),
)

function routeWidth(count: number): string {
  return `${Math.max(4, (count / maxRouteCount.value) * 100)}%`
}
</script>

<template>
  <div class="overview">
    <div class="overview__stats">
      <AnalyticsStat
        label="请求总数"
        :value="formatNumber(summary.requests)"
        icon="layers"
        :hint="`${formatNumber(summary.traces)} 条调用链`"
      />
      <AnalyticsStat
        label="平均延迟"
        :value="formatMs(summary.avg_ms)"
        unit="ms"
        icon="clock"
        tone="violet"
        :hint="`P50 ${formatMs(summary.p50_ms)} ms`"
      />
      <AnalyticsStat
        label="P95 延迟"
        :value="formatMs(summary.p95_ms)"
        unit="ms"
        icon="trend"
        tone="amber"
        :hint="`最慢 ${formatMs(summary.max_ms)} ms`"
      />
      <AnalyticsStat
        label="成功率"
        :value="formatPercent(summary.success_rate)"
        icon="check"
        tone="green"
        :hint="summary.errors ? `${summary.errors} 个错误` : '窗口内无错误请求'"
      />
      <AnalyticsStat
        label="接口"
        :value="formatNumber(summary.routes)"
        icon="grid"
        tone="pink"
        :hint="`${formatNumber(summary.spans)} 个 span`"
      />
      <AnalyticsStat
        label="每秒请求"
        :value="summary.requests_per_second.toFixed(2)"
        unit="req/s"
        icon="bolt"
        tone="blue"
        hint="采样窗口内平均"
      />
    </div>

    <AnalyticsPanel
      title="请求时间线"
      :hint="`每根柱约 ${formatMs(props.data.meta.window_ms / 18)} ms`"
    >
      <AnalyticsTimeChart :series="props.data.series" :window-ms="props.data.meta.window_ms" />
    </AnalyticsPanel>

    <div class="overview__columns">
      <AnalyticsPanel title="请求构成" hint="按 HTTP 方法与状态码统计">
        <div class="overview__breakdown">
          <div>
            <p class="overview__label">请求方法</p>
            <AnalyticsBarList :items="methodItems" empty-text="没有请求方法数据" />
          </div>
          <div>
            <p class="overview__label">状态码</p>
            <AnalyticsBarList :items="statusItems" empty-text="没有状态码数据" />
          </div>
        </div>
      </AnalyticsPanel>

      <AnalyticsPanel title="Span 耗时构成" hint="内部 span 相对耗时占比">
        <AnalyticsBarList :items="spanItems" empty-text="没有内部 span 数据" />
      </AnalyticsPanel>
    </div>

    <div class="overview__columns overview__columns--wide">
      <AnalyticsPanel title="接口排行" hint="按请求数排序">
        <div v-if="routes.length" class="routes">
          <div v-for="route in routes" :key="`${route.method}-${route.route}`" class="route">
            <div class="route__top">
              <span class="route__method">{{ route.method }}</span>
              <code class="route__name" :title="route.route">{{ route.route }}</code>
              <span class="route__count">{{ formatNumber(route.count) }} 次</span>
            </div>
            <div class="route__track">
              <span class="route__fill" :style="{ width: routeWidth(route.count) }"></span>
            </div>
            <p class="route__meta">
              平均 {{ formatMs(route.avg_ms) }} ms · P95 {{ formatMs(route.p95_ms) }} ms · 最大
              {{ formatMs(route.max_ms) }} ms
            </p>
          </div>
        </div>
        <p v-else class="overview__empty">暂无接口数据</p>
      </AnalyticsPanel>

      <AnalyticsPanel title="最近请求" hint="最新 5 条调用链">
        <template #actions>
          <RouterLink class="panel__action overview__more" to="/analytics/traces">
            查看全部
            <ProfileIcon name="arrow-up-right" :size="12" />
          </RouterLink>
        </template>

        <div v-if="recentTraces.length" class="recent">
          <div v-for="trace in recentTraces" :key="trace.trace_id" class="recent__row">
            <span class="recent__method">{{ trace.method }}</span>
            <span class="recent__route" :title="trace.path">{{ trace.route }}</span>
            <span class="recent__time">{{ shortId(trace.trace_id, 6) }}</span>
            <span class="recent__duration">{{ formatMs(trace.duration_ms) }} ms</span>
          </div>
        </div>
        <p v-else class="overview__empty">暂无请求记录</p>
      </AnalyticsPanel>
    </div>
  </div>
</template>

<style scoped>
.overview {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.overview__stats {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
}

.overview__columns {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: 16px;
}

.overview__columns--wide {
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
}

.overview__breakdown {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.overview__label {
  margin-bottom: 10px;
  font-size: 10.5px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.34);
}

.routes {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.route__top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
}

.route__method {
  flex: none;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #a9b8ff;
}

.route__name {
  flex: 1;
  overflow: hidden;
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.78);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.route__count {
  flex: none;
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.42);
}

.route__track {
  height: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.055);
}

.route__fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(66, 103, 255, 0.55), #6b86ff);
}

.route__meta {
  margin-top: 4px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.32);
}

.recent {
  display: flex;
  flex-direction: column;
}

.recent__row {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) 52px 66px;
  align-items: center;
  gap: 8px;
  padding: 7px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.055);
}

.recent__row:first-child {
  border-top: 0;
}

.recent__method {
  font-size: 10px;
  font-weight: 600;
  color: #a9b8ff;
}

.recent__route {
  overflow: hidden;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent__time {
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 9.5px;
  color: rgba(255, 255, 255, 0.3);
}

.recent__duration {
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.55);
  text-align: right;
  white-space: nowrap;
}

.overview__more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.45);
  white-space: nowrap;
  transition: color 0.18s ease;
}

.overview__more:hover {
  color: #fff;
}

.overview__empty {
  padding: 18px 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.34);
  text-align: center;
}

@media (max-width: 1180px) {
  .overview__stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .overview__columns,
  .overview__columns--wide {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 640px) {
  .overview__stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .overview__breakdown {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
