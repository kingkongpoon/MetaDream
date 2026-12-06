<script setup lang="ts">
import ProfileIcon from './ProfileIcon.vue'
import type { IconName } from '../../data/profile'

withDefaults(
  defineProps<{
    variant?: string
    monogram?: string
    label?: string
    icon?: IconName
    showChrome?: boolean
  }>(),
  {
    variant: 'saas',
    monogram: '',
    label: 'MetaDream',
    icon: undefined,
    showChrome: true,
  },
)
</script>

<template>
  <div class="gcover" :class="`gcover--${variant}`">
    <span class="gcover__glow"></span>

    <div v-if="showChrome" class="gcover__chrome">
      <span class="gcover__dots"><i></i><i></i><i></i></span>
      <span class="gcover__url">{{ label }}</span>
    </div>

    <div class="gcover__stage" :class="{ 'gcover__stage--full': !showChrome }">
      <span class="gcover__grid"></span>

      <template v-if="icon">
        <span class="gcover__icon"><ProfileIcon :name="icon" :size="28" /></span>
        <span v-if="monogram" class="gcover__tag">{{ monogram }}</span>
      </template>

      <template v-else>
        <span class="gcover__word">{{ monogram }}</span>
        <span class="gcover__line gcover__line--a"></span>
        <span class="gcover__line gcover__line--b"></span>
        <span class="gcover__pill"></span>
      </template>
    </div>

    <span class="gcover__sheen"></span>
  </div>
</template>

<style scoped>
.gcover {
  --a: #2f6bff;
  --b: #22d3ee;
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(135deg, var(--a), var(--b));
}

.gcover--shop {
  --a: #f43f8e;
  --b: #fb923c;
}

.gcover--portfolio {
  --a: #6d4aff;
  --b: #38bdf8;
}

.gcover--ai {
  --a: #0f9d76;
  --b: #84cc16;
}

.gcover--event {
  --a: #f59e0b;
  --b: #ef4444;
}

.gcover--film {
  --a: #4338ca;
  --b: #db2777;
}

.gcover--game {
  --a: #7c3aed;
  --b: #ec4899;
}

.gcover--data {
  --a: #0891b2;
  --b: #2563eb;
}

.gcover--blog {
  --a: #475569;
  --b: #d97706;
}

.gcover--tool {
  --a: #059669;
  --b: #06b6d4;
}

.gcover--course {
  --a: #be123c;
  --b: #8b5cf6;
}

.gcover--plan {
  --a: #1d4ed8;
  --b: #7c3aed;
}

.gcover__glow {
  position: absolute;
  top: -40%;
  left: -10%;
  width: 80%;
  height: 130%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.32), transparent 66%);
  filter: blur(8px);
}

.gcover__chrome {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 24px;
  padding: 0 10px;
  background: rgba(10, 10, 12, 0.26);
  backdrop-filter: blur(6px);
}

.gcover__dots {
  display: flex;
  gap: 3px;
}

.gcover__dots i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.72);
}

.gcover__url {
  overflow: hidden;
  font-size: 8.5px;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.72);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gcover__stage {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100% - 24px);
  padding: 10px 12px;
}

.gcover__stage--full {
  height: 100%;
}

.gcover__grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.34) 1px, transparent 1px);
  background-size: 14px 14px;
  opacity: 0.2;
  mask-image: radial-gradient(62% 74% at 50% 50%, #000, transparent 78%);
  -webkit-mask-image: radial-gradient(62% 74% at 50% 50%, #000, transparent 78%);
}

.gcover__word {
  position: relative;
  font-size: clamp(18px, 2.4vw, 27px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.96);
  text-shadow: 0 2px 20px rgba(0, 0, 0, 0.28);
}

.gcover__line {
  position: relative;
  height: 3px;
  margin-top: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.58);
}

.gcover__line--a {
  width: 42%;
}

.gcover__line--b {
  width: 27%;
  margin-top: 4px;
  opacity: 0.66;
}

.gcover__pill {
  position: relative;
  width: 36px;
  height: 10px;
  margin-top: 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.18);
}

.gcover__icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 16px;
  background: rgba(12, 12, 14, 0.24);
  color: #fff;
  backdrop-filter: blur(6px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22);
}

.gcover__tag {
  position: relative;
  margin-top: 11px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.8);
}

.gcover__sheen {
  position: absolute;
  inset: 0;
  z-index: 3;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), transparent 42%, rgba(0, 0, 0, 0.12));
  pointer-events: none;
}
</style>
