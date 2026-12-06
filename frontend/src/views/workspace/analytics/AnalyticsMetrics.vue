<script setup lang="ts">
import { computed } from 'vue'
import type { SiteMetrics } from '../../../api/analytics'
import AnalyticsBarList, { type BarItem } from '../../../components/analytics/AnalyticsBarList.vue'
import AnalyticsPanel from '../../../components/analytics/AnalyticsPanel.vue'
import AnalyticsStat from '../../../components/analytics/AnalyticsStat.vue'
import {
  formatMs,
  formatNumber,
  formatPercent,
  statusTone,
} from '../../../components/analytics/format'

const props = defineProps<{ data: SiteMetrics }>()

const summary = computed(() => props.data.summary)

function bucketLabel(lower: number, upper: number | null): string {
  if (upper === null) return `≥ ${formatMs(lower)} ms`
  return `${formatMs(lower)}–${formatMs(upper)} ms`
}

const bucketItems = computed<BarItem[]>(() =>
  props.data.buckets
    .filter((bucket) => bucket.count > 0)
    .map((bucket) => ({
      label: bucketLabel(bucket.lower_ms, bucket.upper_ms),
      value: bucket.count,
      hint: `${formatNumber(bucket.count)} 次`,
      tone: 'blue',
    })),
)

const activeItems = computed<BarItem[]>(() =>
  props.data.active.map((item) => ({
    label: item.method,
    value: item.count,
    hint: `${formatNumber(item.count)} 个`,
    tone: item.count > 0 ? 'green' : 'blue',
  })),
)
</script>

<template>
  <div class="metrics">
    <div class="metrics__stats">
      <AnalyticsStat
        label="请求总数"
        :value="formatNumber(summary.total_requests)"
        icon="layers"
        :hint="`${formatNumber(summary.routes)} 个接口`"
      />
      <AnalyticsStat
        label="平均耗时"
        :value="formatMs(summary.avg_ms)"
        unit="ms"
        icon="clock"
        tone="violet"
        :hint="`最短 ${formatMs(summary.min_ms)} ms`"
      />
      <AnalyticsStat
        label="P50 耗时"
        :value="formatMs(summary.p50_ms)"
        unit="ms"
        icon="trend"
        hint="由直方图估算"
      />
      <AnalyticsStat
        label="P95 耗时"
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
        :hint="summary.errors ? `${summary.errors} 个错误请求` : '窗口内无错误请求'"
      />
      <AnalyticsStat
        label="活跃请求"
        :value="formatNumber(summary.active_requests)"
        icon="bolt"
        tone="pink"
        hint="最近一次采样"
      />
    </div>

    <div class="metrics__columns">
      <AnalyticsPanel title="请求耗时分布" hint="来自 http.server.request.duration 直方图">
        <AnalyticsBarList :items="bucketItems" empty-text="没有耗时直方图数据" />
      </AnalyticsPanel>

      <AnalyticsPanel title="活跃请求" hint="按 HTTP 方法统计">
        <AnalyticsBarList :items="activeItems" empty-text="没有活跃请求数据" />
      </AnalyticsPanel>
    </div>

    <AnalyticsPanel title="接口指标" hint="按请求数排序；耗时来自累计直方图">
      <div v-if="props.data.routes.length" class="table" role="table" aria-label="指标接口明细">
        <div class="table__head" role="row">
          <span role="columnheader">方法</span>
          <span role="columnheader">路由</span>
          <span class="table__num" role="columnheader">请求数</span>
          <span class="table__num table__optional" role="columnheader">总计</span>
          <span class="table__num table__avg" role="columnheader">平均</span>
          <span class="table__num table__optional" role="columnheader">最小</span>
          <span class="table__num table__optional" role="columnheader">最大</span>
          <span role="columnheader">状态码</span>
        </div>

        <div
          v-for="route in props.data.routes"
          :key="`${route.method}-${route.route}`"
          class="table__row"
          role="row"
        >
          <span class="table__method" role="cell">{{ route.method }}</span>
          <code class="table__route" role="cell" :title="route.route">{{ route.route }}</code>
          <span class="table__num table__strong" role="cell">
            {{ formatNumber(route.count) }}
          </span>
          <span class="table__num table__optional" role="cell">
            {{ formatMs(route.total_ms) }}
          </span>
          <span class="table__num table__avg" role="cell">{{ formatMs(route.avg_ms) }}</span>
          <span class="table__num table__optional" role="cell">{{ formatMs(route.min_ms) }}</span>
          <span class="table__num table__optional" role="cell">{{ formatMs(route.max_ms) }}</span>
          <span class="table__statuses" role="cell">
            <span
              v-for="status in route.statuses"
              :key="status.label"
              class="status"
              :class="`status--${statusTone(Number(status.label))}`"
              :title="`${status.count} 次`"
            >
              {{ status.label }} · {{ status.count }}
            </span>
            <span v-if="!route.statuses.length" class="table__muted">—</span>
          </span>
        </div>
      </div>

      <p v-else class="metrics__empty">暂无接口指标</p>
    </AnalyticsPanel>
  </div>
</template>

<style scoped>
.metrics {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.metrics__stats {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
}

.metrics__columns {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 16px;
}

.table {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.table__head,
.table__row {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr) 64px 68px 68px 64px 64px 132px;
  align-items: center;
  gap: 10px;
}

.table__head {
  padding: 0 8px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 10px;
  letter-spacing: 0.03em;
  color: rgba(255, 255, 255, 0.32);
}

.table__row {
  padding: 10px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.055);
  transition: background 0.16s ease;
}

.table__row:last-child {
  border-bottom: 0;
}

.table__row:hover {
  background: rgba(255, 255, 255, 0.035);
}

.table__num {
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.58);
  text-align: right;
  white-space: nowrap;
}

.table__num.table__strong {
  color: rgba(255, 255, 255, 0.9);
}

.table__method {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #a9b8ff;
}

.table__route {
  overflow: hidden;
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.78);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table__statuses {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.status {
  padding: 2px 6px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.status--ok {
  background: rgba(52, 211, 153, 0.14);
  color: #6ee7b7;
}

.status--warn {
  background: rgba(251, 191, 36, 0.14);
  color: #fcd34d;
}

.status--error {
  background: rgba(248, 113, 113, 0.16);
  color: #fca5a5;
}

.status--muted {
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.45);
}

.table__muted {
  color: rgba(255, 255, 255, 0.3);
}

.metrics__empty {
  padding: 18px 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.34);
  text-align: center;
}

@media (max-width: 1180px) {
  .metrics__stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1080px) {
  .table__head,
  .table__row {
    grid-template-columns: 54px minmax(0, 1fr) 58px 64px 122px;
  }

  .table__optional {
    display: none;
  }
}

@media (max-width: 900px) {
  .metrics__columns {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 720px) {
  .table__head,
  .table__row {
    grid-template-columns: 46px minmax(0, 1fr) 50px 104px;
    gap: 8px;
  }

  .table__avg {
    display: none;
  }

  .table__route {
    white-space: normal;
    overflow-wrap: anywhere;
  }
}

@media (max-width: 640px) {
  .metrics__stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
