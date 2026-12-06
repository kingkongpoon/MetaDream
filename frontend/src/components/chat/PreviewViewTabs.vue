<script setup lang="ts">
import ProfileIcon from '../profile/ProfileIcon.vue'
import { PREVIEW_VIEWS, type PreviewView } from './previewViews'

defineProps<{ modelValue: PreviewView }>()
const emit = defineEmits<{ 'update:modelValue': [value: PreviewView] }>()
</script>

<template>
  <div class="preview-tabs" role="tablist" aria-label="预览视图切换">
    <button
      v-for="item in PREVIEW_VIEWS"
      :key="item.key"
      class="preview-tabs__button"
      :class="{ 'is-active': modelValue === item.key }"
      type="button"
      role="tab"
      :aria-selected="modelValue === item.key ? 'true' : 'false'"
      :title="item.label"
      @click="emit('update:modelValue', item.key)"
    >
      <ProfileIcon :name="item.icon" :size="18" />
      <span v-if="modelValue === item.key">{{ item.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.preview-tabs {
  display: flex;
  flex: none;
  align-items: center;
  gap: 3px;
  padding: 3px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
}

.preview-tabs__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 31px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 13px;
  color: var(--faint);
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.preview-tabs__button:hover {
  background: var(--surface-2);
  color: var(--text);
}

.preview-tabs__button.is-active {
  padding: 0 12px;
  border-color: rgba(107, 134, 255, 0.55);
  background: rgba(66, 103, 255, 0.22);
  color: #dfe5ff;
}
</style>
