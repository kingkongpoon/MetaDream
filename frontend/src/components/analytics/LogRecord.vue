<script setup lang="ts">
import { computed, ref } from 'vue'
import type { LogEntry } from '../../api/analytics'
import ProfileIcon from '../profile/ProfileIcon.vue'
import {
  formatClock,
  formatDateTime,
  severityTone,
  shortId,
} from './format'

const props = defineProps<{ log: LogEntry }>()

const open = ref(false)
const tone = computed(() => severityTone(props.log.severity))
const attributes = computed(() => Object.entries(props.log.attributes))

function attrText(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return JSON.stringify(value)
}
</script>

<template>
  <article class="log" :class="[`log--${tone}`, { 'is-open': open }]">
    <button
      class="log__head"
      type="button"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="log__chevron"><ProfileIcon name="chevron-right" :size="12" /></span>
      <span class="log__time">{{ log.time ? formatClock(log.time) : '—' }}</span>
      <span class="log__severity" :class="`log__severity--${tone}`">{{ log.severity }}</span>
      <span class="log__body">{{ log.body || '（空日志）' }}</span>
      <span class="log__service" :title="log.service">{{ log.service || '—' }}</span>
      <span class="log__trace">{{ log.trace_id ? shortId(log.trace_id, 8) : '—' }}</span>
    </button>

    <div v-if="open" class="log__panel">
      <div class="log__meta">
        <span v-if="log.time">时间 {{ formatDateTime(log.time) }}</span>
        <span v-if="log.observed_time">记录 {{ formatDateTime(log.observed_time) }}</span>
        <span>级别 {{ log.severity }}（{{ log.severity_number }}）</span>
      </div>

      <dl v-if="attributes.length" class="log__attrs">
        <template v-for="[key, value] in attributes" :key="key">
          <dt>{{ key }}</dt>
          <dd>{{ attrText(value) }}</dd>
        </template>
      </dl>
      <p v-else class="log__empty">该日志没有附加属性。</p>

      <p class="log__ids">
        trace <code>{{ log.trace_id || '—' }}</code>
        <span>span <code>{{ log.span_id || '—' }}</code></span>
      </p>
    </div>
  </article>
</template>

<style scoped>
.log {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.03);
  transition: border-color 0.18s ease, background 0.18s ease;
}

.log:hover {
  border-color: rgba(255, 255, 255, 0.14);
}

.log.is-open {
  border-color: rgba(107, 134, 255, 0.32);
  background: rgba(255, 255, 255, 0.04);
}

.log--error {
  border-left: 2px solid rgba(248, 113, 113, 0.7);
}

.log--warn {
  border-left: 2px solid rgba(251, 191, 36, 0.7);
}

.log__head {
  display: grid;
  grid-template-columns: 18px 88px 62px minmax(0, 1fr) 108px 72px;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 13px;
  text-align: left;
}

.log__chevron {
  display: grid;
  place-items: center;
  color: rgba(255, 255, 255, 0.34);
  transition: transform 0.18s ease, color 0.18s ease;
}

.log.is-open .log__chevron {
  color: rgba(255, 255, 255, 0.8);
  transform: rotate(90deg);
}

.log__time {
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.42);
  white-space: nowrap;
}

.log__severity {
  justify-self: start;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.log__severity--error {
  background: rgba(248, 113, 113, 0.16);
  color: #fca5a5;
}

.log__severity--warn {
  background: rgba(251, 191, 36, 0.14);
  color: #fcd34d;
}

.log__severity--info {
  background: rgba(66, 103, 255, 0.16);
  color: #a9b8ff;
}

.log__severity--debug {
  background: rgba(167, 139, 250, 0.14);
  color: #c4b5fd;
}

.log__severity--muted {
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.45);
}

.log__body {
  overflow: hidden;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.78);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.log__service,
.log__trace {
  overflow: hidden;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.34);
  text-align: right;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.log__panel {
  padding: 0 13px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.log__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  padding: 9px 0;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.38);
}

.log__attrs {
  display: grid;
  grid-template-columns: minmax(120px, 0.4fr) minmax(0, 1fr);
  gap: 4px 16px;
  max-height: 240px;
  overflow: auto;
}

.log__attrs dt {
  overflow: hidden;
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.42);
  text-overflow: ellipsis;
}

.log__attrs dd {
  margin: 0;
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.72);
  overflow-wrap: anywhere;
}

.log__empty {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.34);
}

.log__ids {
  margin-top: 9px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.3);
}

.log__ids code {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.56);
}

.log__ids span {
  margin-left: 14px;
}

@media (max-width: 900px) {
  .log__head {
    grid-template-columns: 18px 82px 58px minmax(0, 1fr);
  }

  .log__service,
  .log__trace {
    display: none;
  }
}

@media (max-width: 640px) {
  .log__head {
    grid-template-columns: 16px 58px minmax(0, 1fr);
    padding: 8px 10px;
  }

  .log__time {
    display: none;
  }

  .log__body {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .log__attrs {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
