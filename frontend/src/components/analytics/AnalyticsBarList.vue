<script setup lang="ts">
import { computed } from 'vue'
import { formatNumber } from './format'

export interface BarItem {
  label: string
  value: number
  hint?: string
  tone?: 'blue' | 'green' | 'violet' | 'amber' | 'red'
}

const props = withDefaults(
  defineProps<{
    items: BarItem[]
    max?: number
    emptyText?: string
  }>(),
  { max: 0, emptyText: '暂无数据' },
)

const peak = computed(() => {
  if (props.max > 0) return props.max
  return Math.max(1, ...props.items.map((item) => item.value))
})

function width(value: number): string {
  return `${Math.max(2, (value / peak.value) * 100)}%`
}
</script>

<template>
  <div v-if="items.length" class="bars">
    <div v-for="item in items" :key="`${item.label}-${item.value}`" class="bars__row">
      <div class="bars__top">
        <span class="bars__label">{{ item.label }}</span>
        <span class="bars__value">{{ item.hint ?? formatNumber(item.value) }}</span>
      </div>
      <div class="bars__track">
        <span
          class="bars__fill"
          :class="`bars__fill--${item.tone ?? 'blue'}`"
          :style="{ width: width(item.value) }"
        ></span>
      </div>
    </div>
  </div>
  <p v-else class="bars__empty">{{ emptyText }}</p>
</template>

<style scoped>
.bars {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.bars__row {
  min-width: 0;
}

.bars__top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 5px;
}

.bars__label {
  overflow: hidden;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.68);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bars__value {
  flex: none;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.45);
}

.bars__track {
  height: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.bars__fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(66, 103, 255, 0.55), #6b86ff);
}

.bars__fill--green {
  background: linear-gradient(90deg, rgba(52, 211, 153, 0.5), #34d399);
}

.bars__fill--violet {
  background: linear-gradient(90deg, rgba(167, 139, 250, 0.5), #a78bfa);
}

.bars__fill--amber {
  background: linear-gradient(90deg, rgba(251, 191, 36, 0.5), #fbbf24);
}

.bars__fill--red {
  background: linear-gradient(90deg, rgba(248, 113, 113, 0.5), #f87171);
}

.bars__empty {
  padding: 18px 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.34);
  text-align: center;
}
</style>
