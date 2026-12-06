<script setup lang="ts">
import { projectPreviewUrl } from '../../api/chat'
import type { ProjectVariant } from '../../data/profile'

withDefaults(
  defineProps<{
    projectId: string
    title: string
    variant: ProjectVariant
    monogram: string
    ready: boolean
    flush?: boolean
  }>(),
  { flush: false },
)
</script>

<template>
  <div class="ppreview" :class="[`ppreview--${variant}`, { 'ppreview--flush': flush }]">
    <div class="ppreview__stage">
      <span class="ppreview__grid"></span>
      <span class="ppreview__word">{{ monogram }}</span>
      <span class="ppreview__line ppreview__line--a"></span>
      <span class="ppreview__line ppreview__line--b"></span>
      <span class="ppreview__pill"></span>
    </div>

    <div v-if="ready" class="ppreview__screen">
      <iframe
        :src="projectPreviewUrl(projectId)"
        class="ppreview__frame"
        :title="`${title} 页面预览`"
        loading="lazy"
        sandbox="allow-scripts allow-forms"
        scrolling="no"
        tabindex="-1"
      ></iframe>
    </div>
  </div>
</template>

<style scoped>
.ppreview {
  --a: #7c5cff;
  --b: #ff6bcb;
  position: relative;
  overflow: hidden;
  margin: 6px 6px 0;
  border-radius: 8px;
  aspect-ratio: 16 / 9;
  background: linear-gradient(135deg, var(--a), var(--b));
}

.ppreview--flush {
  height: 100%;
  margin: 0;
  border-radius: 0;
  aspect-ratio: auto;
}

.ppreview--saas {
  --a: #2f6bff;
  --b: #22d3ee;
}

.ppreview--shop {
  --a: #f43f8e;
  --b: #fb923c;
}

.ppreview--portfolio {
  --a: #6d4aff;
  --b: #38bdf8;
}

.ppreview--ai {
  --a: #0f9d76;
  --b: #84cc16;
}

.ppreview--event {
  --a: #f59e0b;
  --b: #ef4444;
}

.ppreview__stage {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 8px;
}

.ppreview__frame {
  width: 200%;
  height: 200%;
  border: 0;
  background: #0e1014;
  transform: scale(0.5);
  transform-origin: top left;
  pointer-events: none;
}

.ppreview__screen {
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  background: #0e1014;
}

.ppreview__grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.32) 1px, transparent 1px);
  background-size: 13px 13px;
  opacity: 0.24;
  mask-image: radial-gradient(60% 70% at 50% 50%, #000, transparent 78%);
  -webkit-mask-image: radial-gradient(60% 70% at 50% 50%, #000, transparent 78%);
}

.ppreview__word {
  position: relative;
  font-size: clamp(17px, 2vw, 25px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
  color: rgba(255, 255, 255, 0.96);
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.25);
}

.ppreview__line {
  position: relative;
  height: 3px;
  margin-top: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.55);
}

.ppreview__line--a {
  width: 40%;
}

.ppreview__line--b {
  width: 26%;
  margin-top: 4px;
  opacity: 0.65;
}

.ppreview__pill {
  position: relative;
  width: 34px;
  height: 10px;
  margin-top: 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
}
</style>
