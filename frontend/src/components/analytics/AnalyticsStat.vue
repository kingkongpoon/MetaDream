<script setup lang="ts">
import type { IconName } from '../../data/profile'
import ProfileIcon from '../profile/ProfileIcon.vue'

withDefaults(
  defineProps<{
    label: string
    value: string
    unit?: string
    hint?: string
    icon: IconName
    tone?: 'blue' | 'violet' | 'green' | 'amber' | 'pink'
  }>(),
  { unit: '', hint: '', tone: 'blue' },
)
</script>

<template>
  <article class="stat" :class="`stat--${tone}`">
    <span class="stat__icon"><ProfileIcon :name="icon" :size="16" /></span>
    <div class="stat__body">
      <p class="stat__label">{{ label }}</p>
      <p class="stat__value">
        {{ value }}<span v-if="unit" class="stat__unit">{{ unit }}</span>
      </p>
      <p v-if="hint" class="stat__hint">{{ hint }}</p>
    </div>
  </article>
</template>

<style scoped>
.stat {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  min-width: 0;
  padding: 14px 15px;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.035);
}

.stat__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: rgba(66, 103, 255, 0.16);
  color: #a9b8ff;
}

.stat--violet .stat__icon {
  background: rgba(167, 139, 250, 0.16);
  color: #c4b5fd;
}

.stat--green .stat__icon {
  background: rgba(52, 211, 153, 0.14);
  color: #6ee7b7;
}

.stat--amber .stat__icon {
  background: rgba(251, 191, 36, 0.14);
  color: #fcd34d;
}

.stat--pink .stat__icon {
  background: rgba(240, 171, 252, 0.14);
  color: #f5d0fe;
}

.stat__body {
  min-width: 0;
}

.stat__label {
  overflow: hidden;
  font-size: 11.5px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.46);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat__value {
  margin-top: 3px;
  font-size: 22px;
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: rgba(255, 255, 255, 0.96);
}

.stat__unit {
  margin-left: 3px;
  font-size: 11.5px;
  font-weight: 400;
  letter-spacing: 0;
  color: rgba(255, 255, 255, 0.4);
}

.stat__hint {
  margin-top: 3px;
  overflow: hidden;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.34);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
