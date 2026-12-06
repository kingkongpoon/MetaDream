<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import type { SiteAnalytics } from '../../../api/analytics'
import TraceCard from '../../../components/analytics/TraceCard.vue'
import ProfileIcon from '../../../components/profile/ProfileIcon.vue'
import { workspaceQueryKey } from '../../../composables/workspaceQuery'

const props = defineProps<{ data: SiteAnalytics }>()

const query = inject(workspaceQueryKey, ref(''))
const sort = ref<'time' | 'duration'>('time')
const openTraceId = ref<string | null>(props.data.traces[0]?.trace_id ?? null)

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (!keyword) return props.data.traces
  return props.data.traces.filter(
    (trace) =>
      trace.route.toLowerCase().includes(keyword) ||
      trace.path.toLowerCase().includes(keyword) ||
      trace.method.toLowerCase().includes(keyword) ||
      trace.trace_id.toLowerCase().includes(keyword),
  )
})

const sorted = computed(() => {
  const list = [...filtered.value]
  if (sort.value === 'duration') {
    list.sort((a, b) => b.duration_ms - a.duration_ms)
  } else {
    list.sort((a, b) => Date.parse(b.start) - Date.parse(a.start))
  }
  return list
})

function toggle(traceId: string) {
  openTraceId.value = openTraceId.value === traceId ? null : traceId
}
</script>

<template>
  <div class="traces">
    <div class="traces__toolbar">
      <div class="traces__sort" role="tablist" aria-label="排序方式">
        <button
          class="traces__sort-btn"
          :class="{ 'is-active': sort === 'time' }"
          type="button"
          role="tab"
          :aria-selected="sort === 'time'"
          @click="sort = 'time'"
        >
          按时间
        </button>
        <button
          class="traces__sort-btn"
          :class="{ 'is-active': sort === 'duration' }"
          type="button"
          role="tab"
          :aria-selected="sort === 'duration'"
          @click="sort = 'duration'"
        >
          按耗时
        </button>
      </div>
      <span class="traces__count">{{ sorted.length }} 条调用链 · 点击展开瀑布图</span>
    </div>

    <div v-if="sorted.length" class="traces__list">
      <TraceCard
        v-for="trace in sorted"
        :key="trace.trace_id"
        :trace="trace"
        :open="openTraceId === trace.trace_id"
        @toggle="toggle(trace.trace_id)"
      />
    </div>

    <div v-else class="traces__empty">
      <span class="traces__empty-icon"><ProfileIcon name="search" :size="20" /></span>
      <p class="traces__empty-title">没有匹配的调用链</p>
      <p class="traces__empty-text">换一个关键词试试，或清空顶部搜索框。</p>
    </div>
  </div>
</template>

<style scoped>
.traces {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.traces__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.traces__sort {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.traces__sort-btn {
  min-width: 66px;
  padding: 5px 13px;
  border-radius: 999px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.5);
  transition: background 0.18s ease, color 0.18s ease;
}

.traces__sort-btn:hover {
  color: rgba(255, 255, 255, 0.82);
}

.traces__sort-btn.is-active {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
}

.traces__count {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.36);
}

.traces__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.traces__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 54px 20px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  text-align: center;
}

.traces__empty-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
}

.traces__empty-title {
  margin-top: 12px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.82);
}

.traces__empty-text {
  margin-top: 4px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.38);
}
</style>
