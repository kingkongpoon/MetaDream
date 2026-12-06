<script setup lang="ts">
import ProfileIcon from './ProfileIcon.vue'
import type { IconName } from '../../data/profile'

withDefaults(
  defineProps<{
    icon?: IconName
    active?: boolean
    disabled?: boolean
    title?: string
  }>(),
  {
    active: false,
    disabled: false,
    title: '',
  },
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    class="gaction"
    :class="{ 'is-active': active }"
    type="button"
    :disabled="disabled"
    :title="title || undefined"
    :aria-pressed="active"
    @click="emit('click', $event)"
  >
    <ProfileIcon v-if="icon" :name="icon" :size="15" />
    <span v-if="$slots.default" class="gaction__label"><slot /></span>
  </button>
</template>

<style scoped>
.gaction {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.56);
  white-space: nowrap;
  transition: background 0.18s ease, color 0.18s ease;
}

.gaction:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

.gaction.is-active {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.gaction:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.gaction__label {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
