<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TraceSpan, TraceSummary } from '../../api/analytics'
import ProfileIcon from '../profile/ProfileIcon.vue'
import { formatClock, formatDateTime, formatMs, shortId, statusTone } from './format'

const props = defineProps<{ trace: TraceSummary; open: boolean }>()
const emit = defineEmits<{ toggle: [] }>()

const selectedId = ref<string | null>(null)

const total = computed(() => Math.max(props.trace.duration_ms, 0.001))
const selectedSpan = computed<TraceSpan | null>(
  () => props.trace.spans.find((span) => span.span_id === selectedId.value) ?? null,
)
const attributeEntries = computed(() =>
  selectedSpan.value ? Object.entries(selectedSpan.value.attributes) : [],
)

const kindLabels: Record<string, string> = {
  server: 'SERVER',
  internal: 'INTERNAL',
  client: 'CLIENT',
  producer: 'PRODUCER',
  consumer: 'CONSUMER',
}

function kindLabel(kind: string): string {
  return kindLabels[kind] ?? kind.toUpperCase()
}

function offset(span: TraceSpan): number {
  return Math.min(100, Math.max(0, (span.start_offset_ms / total.value) * 100))
}

function width(span: TraceSpan): number {
  return Math.min(100, Math.max(0.6, (span.duration_ms / total.value) * 100))
}

function attrText(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return JSON.stringify(value)
}

function toggleSpan(spanId: string) {
  selectedId.value = selectedId.value === spanId ? null : spanId
}
</script>

<template>
  <article class="trace" :class="{ 'is-open': open, 'is-error': trace.error }">
    <button
      class="trace__head"
      type="button"
      :aria-expanded="open"
      @click="emit('toggle')"
    >
      <span class="trace__chevron"><ProfileIcon name="chevron-right" :size="13" /></span>
      <span class="trace__method">{{ trace.method }}</span>
      <span class="trace__route" :title="trace.route">{{ trace.route }}</span>
      <span class="trace__path" :title="trace.path">{{ trace.path || '—' }}</span>
      <span class="trace__status" :class="`status--${statusTone(trace.status)}`">
        {{ trace.status || '—' }}
      </span>
      <span class="trace__duration">
        {{ formatMs(trace.duration_ms) }}<small>ms</small>
      </span>
      <span class="trace__spans">{{ trace.span_count }} spans</span>
      <span class="trace__time">{{ formatClock(trace.start) }}</span>
    </button>

    <div v-if="open" class="trace__body">
      <div class="trace__meta">
        <span>trace <code>{{ shortId(trace.trace_id, 16) }}</code></span>
        <span>{{ formatDateTime(trace.start) }}</span>
        <span v-if="trace.error" class="trace__error">调用失败</span>
      </div>

      <div class="wf" role="list" aria-label="调用链瀑布图">
        <div
          v-for="span in trace.spans"
          :key="span.span_id"
          class="wf__row"
          :class="{ 'is-active': span.span_id === selectedId }"
        >
          <button
            class="wf__label"
            type="button"
            :style="{ paddingLeft: `${8 + span.depth * 14}px` }"
            :title="span.name"
            @click="toggleSpan(span.span_id)"
          >
            <span class="wf__kind" :class="`wf__kind--${span.kind}`">
              {{ kindLabel(span.kind) }}
            </span>
            <span class="wf__name">{{ span.name }}</span>
          </button>
          <div class="wf__track">
            <span
              class="wf__bar"
              :class="`wf__bar--${span.kind}`"
              :style="{ left: `${offset(span)}%`, width: `${width(span)}%` }"
              :title="`${span.name} · ${formatMs(span.duration_ms)} ms`"
            ></span>
          </div>
          <span class="wf__dur">{{ formatMs(span.duration_ms) }}<small>ms</small></span>
        </div>
      </div>

      <div v-if="selectedSpan" class="attrs">
        <p class="attrs__head">
          span 属性 · <code>{{ selectedSpan.span_id }}</code>
        </p>
        <dl v-if="attributeEntries.length" class="attrs__grid">
          <template v-for="[key, value] in attributeEntries" :key="key">
            <dt>{{ key }}</dt>
            <dd>{{ attrText(value) }}</dd>
          </template>
        </dl>
        <p v-else class="attrs__empty">该 span 没有属性。</p>
      </div>

      <p class="trace__hint">点击 span 名称查看属性；时间轴相对整条调用链起点。</p>
    </div>
  </article>
</template>

<style scoped>
.trace {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  transition: border-color 0.18s ease, background 0.18s ease;
}

.trace:hover {
  border-color: rgba(255, 255, 255, 0.14);
}

.trace.is-open {
  border-color: rgba(107, 134, 255, 0.32);
  background: rgba(255, 255, 255, 0.04);
}

.trace.is-error {
  border-color: rgba(248, 113, 113, 0.32);
}

.trace__head {
  display: grid;
  grid-template-columns: 22px 48px minmax(0, 1.5fr) minmax(0, 1fr) 54px 78px 64px 92px;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 14px;
  color: rgba(255, 255, 255, 0.6);
  text-align: left;
}

.trace__chevron {
  display: grid;
  place-items: center;
  color: rgba(255, 255, 255, 0.36);
  transition: transform 0.18s ease, color 0.18s ease;
}

.trace.is-open .trace__chevron {
  color: rgba(255, 255, 255, 0.8);
  transform: rotate(90deg);
}

.trace__method {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #a9b8ff;
}

.trace__route,
.trace__path {
  overflow: hidden;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trace__route {
  color: rgba(255, 255, 255, 0.85);
}

.trace__path {
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.38);
}

.trace__status {
  justify-self: start;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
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

.trace__duration {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.82);
  text-align: right;
}

.trace__duration small,
.wf__dur small {
  margin-left: 2px;
  font-size: 9.5px;
  color: rgba(255, 255, 255, 0.34);
}

.trace__spans,
.trace__time {
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.36);
  text-align: right;
  white-space: nowrap;
}

.trace__body {
  padding: 0 14px 13px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.trace__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 9px 0;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.36);
}

.trace__meta code {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

.trace__error {
  color: #fca5a5;
}

.wf {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.wf__row {
  display: grid;
  grid-template-columns: minmax(190px, 40%) minmax(0, 1fr) 66px;
  align-items: center;
  gap: 10px;
  border-radius: 7px;
}

.wf__row.is-active {
  background: rgba(107, 134, 255, 0.09);
}

.wf__label {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  padding-top: 4px;
  padding-right: 6px;
  padding-bottom: 4px;
  text-align: left;
}

.wf__kind {
  flex: none;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.06);
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.42);
}

.wf__kind--server {
  background: rgba(66, 103, 255, 0.16);
  color: #a9b8ff;
}

.wf__kind--internal {
  background: rgba(167, 139, 250, 0.14);
  color: #c4b5fd;
}

.wf__name {
  overflow: hidden;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.72);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wf__row.is-active .wf__name {
  color: #fff;
}

.wf__track {
  position: relative;
  height: 16px;
  border-radius: 4px;
  background-color: rgba(255, 255, 255, 0.035);
  background-image: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.055) 1px,
    transparent 1px
  );
  background-size: 25% 100%;
}

.wf__bar {
  position: absolute;
  top: 3px;
  bottom: 3px;
  min-width: 3px;
  border-radius: 3px;
  background: linear-gradient(90deg, rgba(66, 103, 255, 0.7), #6b86ff);
}

.wf__bar--internal {
  background: linear-gradient(90deg, rgba(167, 139, 250, 0.62), #a78bfa);
}

.wf__bar--client {
  background: linear-gradient(90deg, rgba(52, 211, 153, 0.6), #34d399);
}

.wf__dur {
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.48);
  text-align: right;
  white-space: nowrap;
}

.attrs {
  margin-top: 10px;
  padding: 10px 11px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.16);
}

.attrs__head {
  margin-bottom: 8px;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.42);
}

.attrs__head code {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.66);
}

.attrs__grid {
  display: grid;
  grid-template-columns: minmax(120px, 0.45fr) minmax(0, 1fr);
  gap: 4px 16px;
  max-height: 220px;
  overflow: auto;
}

.attrs__grid dt {
  overflow: hidden;
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.42);
  text-overflow: ellipsis;
}

.attrs__grid dd {
  margin: 0;
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.72);
  overflow-wrap: anywhere;
}

.attrs__empty {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.34);
}

.trace__hint {
  margin-top: 9px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.28);
}

@media (max-width: 980px) {
  .trace__head {
    grid-template-columns: 22px 44px minmax(0, 1fr) 54px 70px;
    row-gap: 4px;
  }

  .trace__path,
  .trace__spans,
  .trace__time {
    display: none;
  }
}

@media (max-width: 640px) {
  .trace__head {
    grid-template-columns: 20px 42px minmax(0, 1fr) auto;
    padding: 10px;
  }

  .trace__status {
    display: none;
  }

  .trace__body {
    padding: 0 10px 12px;
  }

  .wf__row {
    grid-template-columns: minmax(0, 1fr) 54px;
  }

  .wf__track {
    display: none;
  }

  .attrs__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
