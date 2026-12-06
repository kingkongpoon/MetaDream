<script setup lang="ts">
import ProfileIcon from './ProfileIcon.vue'
import type { IconName, Tone } from '../../data/profile'

withDefaults(
  defineProps<{
    title: string
    meta: string
    avatarText?: string
    avatarIcon?: IconName
    avatarTone?: Tone | 'neutral'
    badge?: string
    saved?: boolean
    showSave?: boolean
    interactive?: boolean
  }>(),
  {
    avatarText: '',
    avatarIcon: undefined,
    avatarTone: 'blue',
    badge: '',
    saved: false,
    showSave: false,
    interactive: true,
  },
)

const emit = defineEmits<{
  open: []
  'toggle-save': []
}>()
</script>

<template>
  <article
    class="gcard"
    :class="{ 'gcard--static': !interactive }"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    @click="interactive && emit('open')"
    @keydown.enter.prevent="interactive && emit('open')"
    @keydown.space.prevent="interactive && emit('open')"
  >
    <div class="gcard__cover">
      <slot name="cover" />

      <span v-if="badge" class="gcard__badge">{{ badge }}</span>

      <button
        v-if="showSave"
        class="gcard__save"
        :class="{ 'is-saved': saved }"
        type="button"
        :aria-pressed="saved"
        :aria-label="saved ? '取消收藏' : '收藏'"
        :title="saved ? '取消收藏' : '收藏'"
        @click.stop="emit('toggle-save')"
      >
        <ProfileIcon name="bookmark" :size="14" />
      </button>
    </div>

    <div class="gcard__body">
      <span class="gcard__avatar" :class="`gcard__avatar--${avatarTone}`">
        <ProfileIcon v-if="avatarIcon" :name="avatarIcon" :size="16" />
        <template v-else>{{ avatarText }}</template>
      </span>

      <div class="gcard__info">
        <h3 class="gcard__title">{{ title }}</h3>
        <p class="gcard__meta">{{ meta }}</p>
      </div>

      <slot name="trailing" />
    </div>
  </article>
</template>

<style scoped>
.gcard {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.035);
  transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
}

.gcard[role='button'] {
  cursor: pointer;
}

.gcard:hover {
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);
  transform: translateY(-3px);
}

.gcard[role='button']:focus-visible {
  outline: 2px solid rgba(107, 134, 255, 0.7);
  outline-offset: 2px;
}

.gcard__cover {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 10;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.03);
}

.gcard__badge {
  position: absolute;
  top: 9px;
  left: 9px;
  z-index: 4;
  padding: 3px 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(12, 12, 14, 0.42);
  font-size: 10px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(8px);
}

.gcard__save {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 4;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  background: rgba(12, 12, 14, 0.4);
  color: rgba(255, 255, 255, 0.7);
  opacity: 0;
  backdrop-filter: blur(8px);
  transition: opacity 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.gcard:hover .gcard__save,
.gcard__save.is-saved,
.gcard__save:focus-visible {
  opacity: 1;
}

.gcard__save:hover {
  background: rgba(12, 12, 14, 0.68);
  color: #fff;
}

.gcard__save.is-saved {
  background: rgba(66, 103, 255, 0.32);
  color: #fff;
}

.gcard__save.is-saved :deep(svg) {
  fill: currentColor;
}

.gcard__body {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px 12px;
}

.gcard__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #fff;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
}

.gcard__avatar--blue {
  background: linear-gradient(135deg, #2f6bff, #22d3ee);
}

.gcard__avatar--violet {
  background: linear-gradient(135deg, #6d4aff, #a78bfa);
}

.gcard__avatar--green {
  background: linear-gradient(135deg, #0f9d76, #84cc16);
}

.gcard__avatar--pink {
  background: linear-gradient(135deg, #db2777, #f0abfc);
}

.gcard__avatar--amber {
  background: linear-gradient(135deg, #d97706, #fbbf24);
}

.gcard__avatar--neutral {
  background: linear-gradient(135deg, #3f3f46, #71717a);
}

.gcard__info {
  min-width: 0;
  flex: 1;
}

.gcard__title {
  overflow: hidden;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.95);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gcard__meta {
  overflow: hidden;
  margin-top: 2px;
  font-size: 11.5px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.42);
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
