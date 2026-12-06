<script setup lang="ts">
import ProfileIcon from './ProfileIcon.vue'

defineProps<{
  modelValue: string
  options: Array<{ label: string; value: string }>
  ariaLabel?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLSelectElement).value)
}
</script>

<template>
  <label class="gselect">
    <span class="sr-only">{{ ariaLabel || '筛选' }}</span>
    <select :value="modelValue" :aria-label="ariaLabel || '筛选'" @change="onChange">
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <ProfileIcon class="gselect__caret" name="chevron-down" :size="13" />
  </label>
</template>

<style scoped>
.gselect {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.gselect select {
  height: 32px;
  padding: 0 28px 0 11px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: 8px;
  outline: 0;
  appearance: none;
  background: rgba(255, 255, 255, 0.04);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.72);
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.gselect select:hover {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

.gselect select:focus-visible {
  border-color: rgba(107, 134, 255, 0.55);
}

.gselect__caret {
  position: absolute;
  right: 9px;
  pointer-events: none;
  color: rgba(255, 255, 255, 0.42);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
