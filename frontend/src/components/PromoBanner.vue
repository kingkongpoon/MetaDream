<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import FloatingPreviews from './FloatingPreviews.vue'

const ASSET_BASE = '/assets/black-friday'

/** 计数 = 当前日期 YYYYMMDD + 当日 00:00:00 起经过的秒数。 */
function currentCount() {
  const now = new Date()
  const dateKey = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate()
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return dateKey + Math.floor((now.getTime() - midnight) / 1000)
}

const creators = ref(currentCount())
let timer: number | undefined

const mascots = [
  `${ASSET_BASE}/black-friday-countdown-days-sprite.webp`,
  `${ASSET_BASE}/black-friday-countdown-hours-sprite.webp`,
  `${ASSET_BASE}/black-friday-countdown-minutes-sprite.webp`,
  `${ASSET_BASE}/black-friday-countdown-seconds-sprite.webp`,
]

/** 8 位数字拆成 4 组，每组 2 位，对应四个公仔格子。 */
const digitPairs = computed(() => {
  const text = String(creators.value).padStart(8, '0')
  return Array.from({ length: 4 }, (_, i) => text.slice(i * 2, i * 2 + 2).split(''))
})

const ariaLabel = computed(() => `全球共同：${creators.value}`)

onMounted(() => {
  creators.value = currentCount()
  timer = window.setInterval(() => {
    creators.value = currentCount()
  }, 1000)
})

onUnmounted(() => {
  if (timer) window.clearInterval(timer)
})
</script>

<template>
  <section class="promo" aria-label="全球共同创">
    <div class="promo__art" aria-hidden="true">
      <span class="promo__ambient"></span>
    </div>

    <FloatingPreviews />

    <div class="promo__inner container">
      <div class="promo__title" aria-hidden="true">
        <span class="promo__title-line">现在出发,构建未来</span>
        <span class="promo__title-line">全球共创伙伴</span>
        <i class="promo__sparkle promo__sparkle--one"></i>
        <i class="promo__sparkle promo__sparkle--two"></i>
        <i class="promo__sparkle promo__sparkle--three"></i>
        <i class="promo__sparkle promo__sparkle--four"></i>
      </div>

      <div class="promo__countdown" role="timer" :aria-label="ariaLabel">
        <div
          v-for="(src, index) in mascots"
          :key="src"
          class="promo__unit"
          aria-hidden="true"
          :style="{ '--hop-delay': `${index * 0.12}s` }"
        >
          <div class="promo__character">
            <div class="promo__character-frame">
              <img
                :src="src"
                width="96"
                height="192"
                alt=""
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
          <span class="promo__number">
            <span v-for="(digit, i) in digitPairs[index]" :key="i" class="promo__digit">
              <span :key="digit">{{ digit }}</span>
            </span>
          </span>
        </div>
      </div>

      <RouterLink class="promo__cta" to="/profile">
        <span class="promo__cta-visual">
          立即加入
          <span class="promo__arrow" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <path
                d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </span>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
@font-face {
  font-family: "Black Friday Display";
  font-style: normal;
  font-weight: 900;
  font-display: swap;
  src: url("/assets/black-friday/unbounded-display.woff2") format("woff2");
}

.promo {
  --title-size: 54px;
  --countdown-size: calc(var(--title-size) * 0.5);
  position: sticky;
  top: 0;
  z-index: 0;
  isolation: isolate;
  overflow: hidden;
  padding: 92px 0 28px;
  border-radius: 0 0 20px 20px;
  background:
    radial-gradient(58% 90% at 50% 22%, rgba(255, 60, 170, 0.34), transparent 72%),
    radial-gradient(80% 120% at 50% 68%, rgba(154, 34, 137, 0.4), transparent 74%),
    linear-gradient(180deg, #3a1737 0%, #2b172d 54%, #21131f 100%);
  text-align: center;
}

.promo__art {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  border-radius: inherit;
}

.promo__art::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle, rgba(255, 160, 226, 0.52) 1px, transparent 1.5px);
  background-size: 22px 22px;
  mask-image: radial-gradient(ellipse 54% 74% at 50% 34%, #000 0%, rgba(0, 0, 0, 0.55) 46%, transparent 76%);
  -webkit-mask-image: radial-gradient(ellipse 54% 74% at 50% 34%, #000 0%, rgba(0, 0, 0, 0.55) 46%, transparent 76%);
}

.promo__art::after {
  content: "";
  position: absolute;
  top: -32%;
  left: 50%;
  width: 680px;
  height: 520px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 64, 179, 0.24), transparent 68%);
  filter: blur(30px);
  transform: translateX(-50%);
  animation: promo-ambient 7s ease-in-out infinite;
}

.promo__ambient {
  position: absolute;
  right: 8%;
  bottom: -160px;
  width: 420px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(120, 58, 205, 0.22), transparent 68%);
  filter: blur(36px);
}

.promo__inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.promo__title {
  position: relative;
  display: grid;
  justify-items: center;
  width: max-content;
  max-width: 100%;
  font-family: "Black Friday Display", "IBM Plex Sans", system-ui, sans-serif;
  font-size: var(--title-size);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.035em;
  color: #ffe9f5;
  text-transform: uppercase;
  text-shadow:
    0 0 1px rgba(255, 255, 255, 0.9),
    0 0 6px rgba(255, 90, 180, 0.55),
    0 0 16px rgba(255, 60, 165, 0.32),
    0 0 34px rgba(255, 60, 165, 0.14);
  transform: scaleX(0.86);
}

.promo__title-line {
  display: block;
  white-space: nowrap;
}

.promo__title-line + .promo__title-line {
  margin-top: 0.07em;
  font-size: 1.1em;
  background: linear-gradient(180deg, #fff 10%, #ffd1ec 56%, #ff8fd8 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 12px rgba(255, 84, 180, 0.55));
}

.promo__sparkle {
  position: absolute;
  width: 16px;
  aspect-ratio: 1;
  color: #efc9ff;
  filter: drop-shadow(0 0 6px rgba(232, 110, 214, 0.8));
  animation: promo-sparkle 3.6s ease-in-out infinite;
  pointer-events: none;
}

.promo__sparkle::before {
  content: "";
  position: absolute;
  inset: 0;
  background: currentColor;
  clip-path: polygon(50% 0, 64% 37%, 100% 50%, 64% 63%, 50% 100%, 37% 63%, 0 50%, 37% 37%);
}

.promo__sparkle--one {
  top: 6px;
  left: -38px;
}

.promo__sparkle--two {
  top: 46%;
  right: -34px;
  width: 12px;
  animation-delay: 1.2s;
}

.promo__sparkle--three {
  bottom: -16px;
  left: 24%;
  width: 10px;
  animation-delay: 2.3s;
}

.promo__sparkle--four {
  top: -12px;
  right: 16%;
  width: 9px;
  animation-delay: 3.1s;
}

.promo__countdown {
  --countdown-cell-width: calc(var(--countdown-size) * 1.8);
  --countdown-gap: max(10px, calc(var(--countdown-size) * 0.5));
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--countdown-gap);
  margin-top: calc(var(--countdown-size) * 1.5);
}

.promo__unit {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 7px;
}

.promo__character {
  position: absolute;
  top: calc(var(--countdown-size) * -1.08);
  left: 50%;
  width: calc(var(--countdown-size) * 1.62);
  aspect-ratio: 1;
  transform: translateX(-50%);
  z-index: 0;
}

.promo__character-frame {
  aspect-ratio: 1;
  overflow: hidden;
  animation: promo-hop 1.5s cubic-bezier(0.45, 0.05, 0.55, 0.95) var(--hop-delay) infinite;
}

.promo__character img {
  display: block;
  width: 100%;
  height: auto;
  animation: promo-sprite 1.5s step-end var(--hop-delay) infinite;
}

.promo__number {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: var(--countdown-cell-width);
  min-height: calc(var(--countdown-size) * 1.5);
  padding-inline: 4px;
  border: 1px solid rgba(255, 110, 200, 0.45);
  border-radius: calc(var(--countdown-size) * 0.36);
  background: linear-gradient(#24121f, #170b14 49%, #120810 50%, #1a0c16);
  box-shadow:
    0 0 0 1px rgba(255, 90, 180, 0.1),
    0 0 14px rgba(255, 70, 170, 0.3),
    inset 0 1px rgba(255, 255, 255, 0.12);
  font-size: var(--countdown-size);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1;
  color: #ffeaf7;
  text-shadow: 0 0 6px rgba(255, 90, 180, 0.45);
}

.promo__number::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  border-top: 1px solid rgba(0, 0, 0, 0.66);
  box-shadow: 0 1px rgba(255, 255, 255, 0.06);
  pointer-events: none;
}

.promo__digit {
  display: block;
  min-width: 0.6em;
  height: 1.1em;
  line-height: 1.1em;
  overflow: hidden;
}

.promo__digit > span {
  display: block;
  animation: promo-tick 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.promo__cta {
  display: inline-flex;
  margin-top: 14px;
  border-radius: 999px;
  text-decoration: none;
}

.promo__cta-visual {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 20px;
  min-height: 42px;
  padding: 4px 4px 4px 20px;
  border-radius: inherit;
  background: #fff;
  box-shadow: 0 8px 26px rgba(232, 110, 214, 0.32);
  color: rgba(12, 12, 12, 0.95);
  font-size: 17px;
  font-weight: 600;
  transition: color 0.3s ease, transform 0.15s ease;
}

.promo__cta:hover .promo__cta-visual {
  color: #fff;
  background: #160d14;
  box-shadow: 0 10px 34px rgba(232, 110, 214, 0.45);
}

.promo__cta:active .promo__cta-visual {
  transform: scale(0.97);
}

.promo__arrow {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #0c0c0c;
  color: #fff;
  transition: background 0.3s ease, color 0.3s ease, transform 0.3s ease;
}

.promo__arrow svg {
  width: 16px;
  height: 16px;
}

.promo__cta:hover .promo__arrow {
  background: #fff;
  color: #0c0c0c;
  transform: translateX(2px);
}

@keyframes promo-hop {
  0%,
  100% {
    transform: translateY(0);
  }
  35% {
    transform: translateY(-14px);
  }
  60% {
    transform: translateY(2px);
  }
  75% {
    transform: translateY(0);
  }
}

@keyframes promo-sprite {
  0%,
  24.9% {
    transform: translateY(-50%);
  }
  25%,
  54.9% {
    transform: translateY(0);
  }
  55%,
  100% {
    transform: translateY(-50%);
  }
}

@keyframes promo-ambient {
  0%,
  100% {
    opacity: 0.7;
    transform: translateX(-50%) scale(0.94);
  }
  50% {
    opacity: 1;
    transform: translateX(-50%) scale(1.06);
  }
}

@keyframes promo-sparkle {
  0%,
  100% {
    opacity: 0;
    transform: scale(0.6);
  }
  45% {
    opacity: 1;
    transform: scale(1) rotate(20deg);
  }
}

@keyframes promo-tick {
  from {
    opacity: 0;
    transform: translateY(55%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 900px) {
  .promo {
    --title-size: 44px;
    padding-top: 86px;
  }
}

@media (max-width: 768px) {
  .promo {
    --title-size: clamp(28px, 9.1vw, 34px);
    --countdown-size: calc(var(--title-size) * 0.7);
    padding: 78px 0 28px;
    border-radius: 0 0 16px 16px;
  }

  .promo__title {
    transform: translateY(-4px) scaleX(0.92);
  }

  .promo__sparkle--one {
    left: -16px;
  }

  .promo__sparkle--two {
    right: -14px;
  }

  .promo__cta {
    margin-top: 12px;
  }

  .promo__cta-visual {
    gap: 14px;
    min-height: 40px;
    padding-left: 18px;
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .promo__art::after,
  .promo__sparkle,
  .promo__character-frame,
  .promo__character img,
  .promo__digit > span {
    animation: none;
  }

  .promo__character img {
    transform: translateY(-50%);
  }

  .promo__sparkle {
    opacity: 0.7;
  }
}
</style>
