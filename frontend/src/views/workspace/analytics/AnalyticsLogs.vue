<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import type { SiteLogs } from '../../../api/analytics'
import AnalyticsBarList, { type BarItem } from '../../../components/analytics/AnalyticsBarList.vue'
import AnalyticsPanel from '../../../components/analytics/AnalyticsPanel.vue'
import AnalyticsStat from '../../../components/analytics/AnalyticsStat.vue'
import LogRecord from '../../../components/analytics/LogRecord.vue'
import ProfileIcon from '../../../components/profile/ProfileIcon.vue'
import { formatNumber, severityTone } from '../../../components/analytics/format'
import { workspaceQueryKey } from '../../../composables/workspaceQuery'

const props = defineProps<{ data: SiteLogs }>()

const query = inject(workspaceQueryKey, ref(''))
const level = ref<'all' | 'error' | 'warn' | 'info' | 'debug'>('all')

const summary = computed(() => props.data.summary)

const levels = [
  { key: 'all', label: '全部' },
  { key: 'error', label: '错误' },
  { key: 'warn', label: '警告' },
  { key: 'info', label: '信息' },
  { key: 'debug', label: '调试' },
] as const

function barTone(label: string): BarItem['tone'] {
  const tone = severityTone(label)
  if (tone === 'error') return 'red'
  if (tone === 'warn') return 'amber'
  if (tone === 'info') return 'blue'
  if (tone === 'debug') return 'violet'
  return 'green'
}

const severityItems = computed<BarItem[]>(() =>
  props.data.severities.map((item) => ({
    label: item.label,
    value: item.count,
    hint: `${formatNumber(item.count)} 条`,
    tone: barTone(item.label),
  })),
)

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return props.data.logs.filter((log) => {
    if (level.value !== 'all' && severityTone(log.severity) !== level.value) return false
    if (!keyword) return true
    if (log.body.toLowerCase().includes(keyword)) return true
    if (log.severity.toLowerCase().includes(keyword)) return true
    if (log.service.toLowerCase().includes(keyword)) return true
    if (log.trace_id?.toLowerCase().includes(keyword)) return true
    return Object.values(log.attributes).some((value) =>
      JSON.stringify(value).toLowerCase().includes(keyword),
    )
  })
})
</script>

<template>
  <div class="logs">
    <div class="logs__stats">
      <AnalyticsStat
        label="日志总数"
        :value="formatNumber(summary.total)"
        icon="template"
        :hint="`显示最近 ${formatNumber(summary.returned)} 条`"
      />
      <AnalyticsStat
        label="错误"
        :value="formatNumber(summary.errors)"
        icon="cloud-off"
        tone="pink"
        :hint="summary.errors ? '包含 FATAL' : '没有错误日志'"
      />
      <AnalyticsStat
        label="警告"
        :value="formatNumber(summary.warnings)"
        icon="bell"
        tone="amber"
        hint="WARN 级别"
      />
      <AnalyticsStat
        label="信息"
        :value="formatNumber(summary.info)"
        icon="check"
        tone="green"
        hint="INFO / NOTICE"
      />
      <AnalyticsStat
        label="调试"
        :value="formatNumber(summary.debug)"
        icon="code"
        tone="violet"
        hint="DEBUG / TRACE"
      />
    </div>

    <AnalyticsPanel title="日志级别" hint="按 severityText 统计全部记录">
      <AnalyticsBarList :items="severityItems" empty-text="暂无日志级别数据" />
    </AnalyticsPanel>

    <AnalyticsPanel
      title="日志记录"
      :hint="`${formatNumber(summary.returned)} / ${formatNumber(summary.total)} 条`"
    >
      <div class="logs__toolbar">
        <div class="logs__filters" role="tablist" aria-label="日志级别筛选">
          <button
            v-for="item in levels"
            :key="item.key"
            class="filter"
            :class="{ 'is-active': level === item.key }"
            type="button"
            role="tab"
            :aria-selected="level === item.key"
            @click="level = item.key"
          >
            {{ item.label }}
          </button>
        </div>
        <span class="logs__count">{{ filtered.length }} 条匹配</span>
      </div>

      <div v-if="!props.data.logs.length" class="logs__empty">
        <span class="logs__empty-icon"><ProfileIcon name="template" :size="20" /></span>
        <p class="logs__empty-title">暂无日志记录</p>
        <p class="logs__empty-text">
          <code>logs.json</code> 当前为空。采集器导出日志后，点击右上角「刷新」即可查看。
        </p>
      </div>

      <div v-else-if="filtered.length" class="logs__list">
        <LogRecord
          v-for="(log, index) in filtered"
          :key="`${log.time}-${log.span_id}-${index}`"
          :log="log"
        />
      </div>

      <div v-else class="logs__empty">
        <span class="logs__empty-icon"><ProfileIcon name="search" :size="20" /></span>
        <p class="logs__empty-title">没有匹配的日志</p>
        <p class="logs__empty-text">换一个级别或关键词试试。</p>
      </div>
    </AnalyticsPanel>
  </div>
</template>

<style scoped>
.logs {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.logs__stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}

.logs__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.logs__filters {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.filter {
  min-width: 50px;
  padding: 5px 12px;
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

.logs__count {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.36);
  white-space: nowrap;
}

.logs__list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.logs__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 46px 20px;
  text-align: center;
}

.logs__empty-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
}

.logs__empty-title {
  margin-top: 12px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.82);
}

.logs__empty-text {
  max-width: 420px;
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.38);
}

@media (max-width: 1180px) {
  .logs__stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .logs__stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
