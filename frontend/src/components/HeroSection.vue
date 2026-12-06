<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const idea = ref('')

const suggestions = [
  '做一个 SaaS 产品落地页',
  '建一个独立设计师品牌官网',
  '做一个 AI 视频生成工具',
]

const defaultPlaceholder = '描述你的想法，MetaDream 会帮你研究、设计、开发并上线……'
const placeholders = [defaultPlaceholder, ...suggestions]
const placeholder = ref('')
let typeTimer: number | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    placeholder.value = defaultPlaceholder
    return
  }

  let phrase = 0
  let count = 0
  let deleting = false

  const step = () => {
    const text = placeholders[phrase]
    count += deleting ? -1 : 1
    placeholder.value = text.slice(0, Math.max(0, count))

    let delay = deleting ? 35 : 95
    if (!deleting && count >= text.length) {
      deleting = true
      delay = 2400
    } else if (deleting && count <= 0) {
      deleting = false
      phrase = (phrase + 1) % placeholders.length
      delay = 500
    }
    typeTimer = window.setTimeout(step, delay)
  }

  typeTimer = window.setTimeout(step, 700)
})

onUnmounted(() => {
  if (typeTimer) window.clearTimeout(typeTimer)
})

function pick(text: string) {
  idea.value = text
}

function start() {
  const text = idea.value.trim()
  if (!text) return
  void router.push({ name: 'dashboard', query: { idea: text } })
}
</script>

<template>
  <section class="hero">
    <div class="hero__bg" aria-hidden="true">
      <div class="hero__grid"></div>
      <div class="orb orb--one"></div>
      <div class="orb orb--two"></div>
    </div>

    <div class="container hero__inner">
      <div class="hero__badge reveal">
        <span class="dot dot--green"></span>
        AI 团队已就位，帮你从想法走到收入
      </div>

      <h1 class="reveal">把想法变成<br class="hero__break" /><span class="gradient-text">可销售的产品</span></h1>

      <p class="hero__sub reveal">AI 员工可验证创意、构建产品并获取客户。</p>

      <form class="composer reveal" @submit.prevent="start">
        <label class="sr-only" for="idea">描述你想构建的产品</label>
        <textarea
          id="idea"
          v-model="idea"
          rows="2"
          :placeholder="placeholder"
          @keydown.ctrl.enter.prevent="start"
          @keydown.meta.enter.prevent="start"
        ></textarea>
        <div class="composer__bottom">
          <div class="composer__tools">
            <button type="button" class="composer__icon" aria-label="添加参考文件">+</button>
            <span class="composer__hint">Ctrl + Enter 开始</span>
          </div>
          <button type="submit" class="btn btn--primary composer__send" :disabled="!idea.trim()">
            开始
            <svg class="arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </form>

      <div class="chips reveal">
        <span class="chips__label">试试：</span>
        <button v-for="text in suggestions" :key="text" class="chip" @click="pick(text)">
          {{ text }}
        </button>
      </div>

      <div class="proof reveal">
        <div class="proof__avatars" aria-hidden="true">
          <span class="proof__avatar proof__avatar--1">👑</span>
          <span class="proof__avatar proof__avatar--2">🔍</span>
          <span class="proof__avatar proof__avatar--3">📊</span>
          <span class="proof__avatar proof__avatar--4">💻</span>
          <span class="proof__avatar proof__avatar--5">+</span>
        </div>
        <p><strong>1M+</strong> 构建者正在用 MetaDream 把想法变成生意</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 104px 0 56px;
  background:
    radial-gradient(110% 70% at 50% -18%, rgba(88, 54, 160, 0.55) 0%, rgba(35, 35, 36, 0) 58%),
    var(--bg);
}

.hero__bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.hero__grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 28px 28px;
  opacity: 0.35;
  mask-image: radial-gradient(62% 48% at 50% 12%, #000 0%, transparent 72%);
  -webkit-mask-image: radial-gradient(62% 48% at 50% 12%, #000 0%, transparent 72%);
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(24px);
  animation: pulse-glow 11s ease-in-out infinite;
}

.orb--one {
  top: -320px;
  left: 50%;
  width: 760px;
  height: 620px;
  transform: translateX(-50%);
  background: radial-gradient(circle, rgba(139, 92, 246, 0.5) 0%, transparent 66%);
}

.orb--two {
  top: 60px;
  right: -140px;
  width: 420px;
  height: 420px;
  background: radial-gradient(circle, rgba(236, 72, 153, 0.22) 0%, transparent 68%);
  animation-delay: -4s;
}

.hero__inner {
  position: relative;
  z-index: 2;
  text-align: center;
}

.hero__badge {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 7px 15px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.72);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #a1a1aa;
}

.dot--green {
  background: var(--green);
  box-shadow: 0 0 10px rgba(52, 211, 153, 0.9);
}

.hero h1 {
  max-width: 940px;
  margin: 30px auto 0;
  font-size: clamp(44px, 6.2vw, 76px);
  line-height: 1.08;
  letter-spacing: -0.035em;
}

.hero__break {
  display: none;
}

.hero__sub {
  margin-top: 22px;
  font-size: clamp(15px, 1.7vw, 18px);
  color: rgba(255, 255, 255, 0.62);
}

.composer {
  position: relative;
  max-width: 780px;
  margin: 42px auto 0;
  padding: 18px 18px 14px;
  text-align: left;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 24px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.075), rgba(255, 255, 255, 0.035));
  box-shadow:
    0 32px 80px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(18px);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.composer:focus-within {
  border-color: rgba(139, 128, 255, 0.55);
  box-shadow:
    0 36px 90px rgba(0, 0, 0, 0.5),
    0 0 0 4px rgba(107, 134, 255, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.composer textarea {
  display: block;
  width: 100%;
  min-height: 74px;
  padding: 4px 6px;
  border: 0;
  background: transparent;
  color: var(--text);
  font-size: 15.5px;
  line-height: 1.7;
  resize: none;
  outline: none;
}

.composer textarea::placeholder {
  color: rgba(255, 255, 255, 0.36);
}

.composer__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 8px;
}

.composer__tools {
  display: flex;
  align-items: center;
  gap: 12px;
}

.composer__icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 50%;
  color: rgba(255, 255, 255, 0.66);
  font-size: 18px;
  line-height: 1;
  transition: background 0.2s ease, color 0.2s ease;
}

.composer__icon:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.composer__hint {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.32);
}

.composer__send {
  padding: 11px 18px;
}

.composer__send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 9px;
  margin-top: 18px;
}

.chips__label {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.36);
}

.chip {
  padding: 7px 13px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.035);
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.62);
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.chip:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.proof {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 46px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.48);
}

.proof strong {
  color: rgba(255, 255, 255, 0.88);
  font-weight: 600;
}

.proof__avatars {
  display: flex;
}

.proof__avatar {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-left: -8px;
  border: 2px solid var(--bg);
  border-radius: 50%;
  font-size: 12px;
  background: #333;
}

.proof__avatar:first-child {
  margin-left: 0;
}

.proof__avatar--1 {
  background: linear-gradient(135deg, #4267ff, #8b5cf6);
}
.proof__avatar--2 {
  background: linear-gradient(135deg, #0ea5e9, #22d3ee);
}
.proof__avatar--3 {
  background: linear-gradient(135deg, #f59e0b, #ef4444);
}
.proof__avatar--4 {
  background: linear-gradient(135deg, #10b981, #14b8a6);
}
.proof__avatar--5 {
  background: #2f2f31;
  color: rgba(255, 255, 255, 0.62);
  font-size: 13px;
}

@media (max-width: 900px) {
  .hero {
    padding: 82px 0 44px;
  }

  .composer {
    margin-top: 34px;
  }
}

@media (max-width: 640px) {
  .hero {
    padding: 66px 0 36px;
  }

  .hero h1 {
    margin-top: 24px;
    font-size: 50px;
  }

  .hero__break {
    display: inline;
  }

  .hero__sub {
    margin-top: 16px;
  }

  .composer {
    padding: 14px 14px 12px;
    border-radius: 20px;
  }

  .composer__hint {
    display: none;
  }

  .chips {
    justify-content: flex-start;
  }

  .chips__label {
    width: 100%;
    text-align: left;
  }

  .proof {
    flex-direction: column;
    gap: 8px;
    margin-top: 36px;
  }
}
</style>
