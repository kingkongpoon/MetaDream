<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import type { SiteAnalytics } from '../../../api/analytics'
import AnalyticsPanel from '../../../components/analytics/AnalyticsPanel.vue'
import { formatMs, formatNumber, formatPercent, statusTone } from '../../../components/analytics/format'
import ProfileIcon from '../../../components/profile/ProfileIcon.vue'
import { workspaceQueryKey } from '../../../composables/workspaceQuery'

const props = defineProps<{ data: SiteAnalytics }>()

const query = inject(workspaceQueryKey, ref(''))
const method = ref('all')

const methods = computed(() =>
  [...new Set(props.data.routes.map((route) => route.method))].sort(),
)

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return props.data.routes.filter((route) => {
    if (method.value !== 'all' && route.method !== method.value) return false
    if (!keyword) return true
    return (
      route.route.toLowerCase().includes(keyword) ||
      route.method.toLowerCase().includes(keyword)
    )
  })
})

const totalRequests = computed(() =>
  filtered.value.reduce((sum, route) => sum + route.count, 0),
)
</script>

<template>
  <div class="endpoints">
    <div class="endpoints__toolbar">
      <div class="endpoints__filters" role="tablist" aria-label="请求方法筛选">
        <button
          class="filter"
          :class="{ 'is-active': method === 'all' }"
          type="button"
          role="tab"
          :aria-selected="method === 'all'"
          @click="method = 'all'"
        >
          全部
        </button>
        <button
          v-for="item in methods"
          :key="item"
          class="filter"
          :class="{ 'is-active': method === item }"
          type="button"
          role="tab"
          :aria-selected="method === item"
          @click="method = item"
        >
          {{ item }}
        </button>
      </div>
      <span class="endpoints__count">
        {{ filtered.length }} 个接口 · {{ formatNumber(totalRequests) }} 次请求
      </span>
    </div>

    <AnalyticsPanel title="接口明细" hint="按请求数排序，延迟单位毫秒">
      <div v-if="filtered.length" class="table" role="table" aria-label="接口明细">
        <div class="table__head" role="row">
          <span role="columnheader">方法</span>
          <span role="columnheader">路由</span>
          <span class="table__num" role="columnheader">请求数</span>
          <span class="table__num table__avg" role="columnheader">平均</span>
          <span class="table__num table__optional" role="columnheader">P50</span>
          <span class="table__num table__optional" role="columnheader">P95</span>
          <span class="table__num table__optional" role="columnheader">最大</span>
          <span role="columnheader">状态码</span>
        </div>

        <div
          v-for="route in filtered"
          :key="`${route.method}-${route.route}`"
          class="table__row"
          role="row"
        >
          <span class="table__method" role="cell">{{ route.method }}</span>
          <code class="table__route" role="cell" :title="route.route">{{ route.route }}</code>
          <span class="table__num table__strong" role="cell">
            {{ formatNumber(route.count) }}
          </span>
          <span class="table__num table__avg" role="cell">{{ formatMs(route.avg_ms) }}</span>
          <span class="table__num table__optional" role="cell">{{ formatMs(route.p50_ms) }}</span>
          <span class="table__num table__optional" role="cell">{{ formatMs(route.p95_ms) }}</span>
          <span class="table__num table__optional" role="cell">{{ formatMs(route.max_ms) }}</span>
          <span class="table__statuses" role="cell">
            <span
              v-for="status in route.statuses"
              :key="status.label"
              class="status"
              :class="`status--${statusTone(Number(status.label))}`"
              :title="`${status.count} 次 · ${formatPercent((status.count / route.count) * 100)}`"
            >
              {{ status.label }} · {{ status.count }}
            </span>
            <span v-if="!route.statuses.length" class="table__muted">—</span>
          </span>
        </div>
      </div>

      <div v-else class="endpoints__empty">
        <span class="endpoints__empty-icon"><ProfileIcon name="search" :size="20" /></span>
        <p class="endpoints__empty-title">没有匹配的接口</p>
        <p class="endpoints__empty-text">换一个方法或关键词试试。</p>
      </div>
    </AnalyticsPanel>
  </div>
</template>

<style scoped>
.endpoints {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.endpoints__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.endpoints__filters {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.filter {
  min-width: 54px;
  padding: 5px 13px;
  border-radius: 999px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
  transition: background 0.18s ease, color 0.18s ease;
}

.filter:hover {
  color: rgba(255, 255, 255, 0.82);
}

.filter.is-active {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
}

.endpoints__count {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.36);
  white-space: nowrap;
}

.table {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.table__head,
.table__row {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr) 64px 68px 64px 64px 64px 132px;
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

.endpoints__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 46px 20px;
  text-align: center;
}

.endpoints__empty-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
}

.endpoints__empty-title {
  margin-top: 12px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.82);
}

.endpoints__empty-text {
  margin-top: 4px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.38);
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
</style>
