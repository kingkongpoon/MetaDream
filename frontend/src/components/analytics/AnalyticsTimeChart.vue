<script setup lang="ts">
import { computed } from 'vue'
import type { SeriesPoint } from '../../api/analytics'
import { formatClock, formatMs } from './format'

const props = defineProps<{ series: SeriesPoint[]; windowMs: number }>()

const peak = computed(() => Math.max(1, ...props.series.map((point) => point.max_ms)))
const totalRequests = computed(() =>
  props.series.reduce((sum, point) => sum + point.count, 0),
)

function height(point: SeriesPoint): string {
  if (!point.count) return '2px'
  return `${Math.max(4, (point.max_ms / peak.value) * 100)}%`
}

function avgOffset(point: SeriesPoint): string {
  const ratio = point.avg_ms / peak.value
  return `${Math.min(100, Math.max(0, ratio * 100))}%`
}

function tip(point: SeriesPoint): string {
  if (!point.count) return `${formatClock(point.start)} · 无请求`
  return [
    `${formatClock(point.start)} 起`,
    `${point.count} 个请求`,
    `平均 ${formatMs(point.avg_ms)} ms · 最慢 ${formatMs(point.max_ms)} ms`,
  ].join(' · ')
}

function windowLabel(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} 秒`
  return `${formatMs(ms)} 毫秒`
}
</script>

<template>
  <div class="chart">
    <div class="chart__plot">
      <div class="chart__grid" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <div
        v-for="(point, index) in series"
        :key="index"
        class="chart__slot"
        :title="tip(point)"
      >
        <div
          class="chart__bar"
          :class="{ 'is-empty': point.count === 0, 'is-error': point.errors > 0 }"
          :style="{ height: height(point) }"
        >
          <span
            v-if="point.count"
            class="chart__avg"
            :style="{ bottom: avgOffset(point) }"
          ></span>
        </div>
      </div>
    </div>
    <div class="chart__axis">
      <span v-if="series.length">{{ formatClock(series[0].start) }}</span>
      <span class="chart__legend">
        共 {{ totalRequests }} 个请求 · 窗口 {{ windowLabel(windowMs) }} · 柱高为最慢请求，横线为平均值
      </span>
      <span v-if="series.length">{{ formatClock(series[series.length - 1].start) }}</span>
    </div>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.chart__plot {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 156px;
  padding: 8px 0 0;
}

.chart__grid {
  position: absolute;
  inset: 8px 0 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.chart__grid span {
  height: 1px;
  background: rgba(255, 255, 255, 0.055);
}

.chart__slot {
  position: relative;
  display: flex;
  flex: 1;
  align-items: flex-end;
  justify-content: center;
  min-width: 2px;
  height: 100%;
}

.chart__bar {
  position: relative;
  width: min(100%, 26px);
  border-radius: 4px 4px 2px 2px;
  background: linear-gradient(180deg, rgba(107, 134, 255, 0.95), rgba(66, 103, 255, 0.4));
  transition: height 0.2s ease, background 0.2s ease;
}

.chart__slot:hover .chart__bar {
  background: linear-gradient(180deg, #8ea2ff, rgba(66, 103, 255, 0.55));
}

.chart__bar.is-empty {
  background: rgba(255, 255, 255, 0.08);
}

.chart__bar.is-error {
  background: linear-gradient(180deg, #f87171, rgba(248, 113, 113, 0.35));
}

.chart__avg {
  position: absolute;
  left: -3px;
  right: -3px;
  height: 1.5px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.35);
}

.chart__axis {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.34);
}

.chart__axis > span {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.chart__legend {
  overflow: hidden;
  font-size: 10px;
  text-align: center;
  text-overflow: ellipsis;
}

@media (max-width: 640px) {
  .chart__legend {
    display: none;
  }
}
</style>
