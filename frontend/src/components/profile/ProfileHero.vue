<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProfileIcon from './ProfileIcon.vue'
import { composerSuggestions, profileUser } from '../../data/profile'
import { createProject } from '../../api/chat'

const route = useRoute()
const router = useRouter()

const emit = defineEmits<{ created: [] }>()

const idea = ref('')
const sending = ref(false)

type SubmitStatus = { type: 'ok' | 'error'; text: string }
const status = ref<SubmitStatus | null>(null)

const defaultPlaceholder = '例如：做一个面向独立设计师的品牌官网，包含作品集、定价和联系表单…'
const placeholders = [defaultPlaceholder, ...composerSuggestions]
const placeholder = ref('')
let typeTimer: number | undefined

onMounted(() => {
  const ideaParam = route.query.idea
  if (typeof ideaParam === 'string' && ideaParam.trim()) {
    idea.value = ideaParam
  }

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

const firstName = profileUser.name.split(' ')[0]

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 5) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 13) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

function pick(text: string) {
  idea.value = text
}

async function submit() {
  const value = idea.value.trim()
  if (!value || sending.value) return

  sending.value = true
  status.value = null

  try {
    const name = value.replace(/\s+/g, ' ').slice(0, 10)
    const project = await createProject(name)
    emit('created')
    await router.push({
      name: 'project-chat',
      params: { project_id: project.id },
      query: { prompt: value, autostart: '1' },
    })
  } catch (error) {
    status.value = {
      type: 'error',
      text: error instanceof Error ? error.message : '请求失败，请确认后端服务已启动。',
    }
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section class="hero">
    <p class="hero__eyebrow">
      <ProfileIcon name="sparkles" :size="13" />
      个人工作台
    </p>

    <h1 class="hero__title">
      {{ greeting }}，<span class="gradient-text">{{ firstName }}</span>
    </h1>

    <p class="hero__sub">
      今天想构建什么？描述你的想法，MetaDream 会把它变成可上线的网站或应用。
    </p>

    <form class="composer" @submit.prevent="submit">
      <label class="sr-only" for="profile-idea">描述你想构建的内容</label>
      <textarea
        id="profile-idea"
        v-model="idea"
        class="composer__input"
        rows="3"
        :placeholder="placeholder"
        @keydown.enter.exact.prevent="submit"
      ></textarea>

      <div class="composer__bottom">
        <div class="composer__tools">
          <span class="model">
            <i class="model__dot"></i>
            MetaDream Pro
            <ProfileIcon name="chevron-right" :size="12" />
          </span>
          <span class="composer__hint">Enter 生成 · Shift + Enter 换行</span>
        </div>

        <button class="generate" type="submit" :disabled="!idea.trim() || sending">
          <ProfileIcon name="sparkles" :size="15" />
          {{ sending ? '创建中…' : '生成' }}
          <span class="generate__arrow">
            <ProfileIcon name="arrow-up-right" :size="13" />
          </span>
        </button>
      </div>
    </form>

    <p
      v-if="status"
      class="hero__status"
      :class="{ 'hero__status--error': status.type === 'error' }"
      role="status"
    >
      {{ status.text }}
    </p>

    <div class="suggestions">
      <span class="suggestions__label">试试：</span>
      <button
        v-for="item in composerSuggestions"
        :key="item"
        type="button"
        class="suggestion"
        @click="pick(item)"
      >
        {{ item }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding: 8px 0 0;
}

.hero::before {
  content: "";
  position: absolute;
  top: -140px;
  left: 50%;
  z-index: 0;
  width: 720px;
  max-width: 100%;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(120, 88, 255, 0.16), transparent 68%);
  filter: blur(20px);
  transform: translateX(-50%);
  pointer-events: none;
}

.hero > * {
  position: relative;
  z-index: 1;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 14px;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #a9b8ff;
}

.hero__title {
  font-size: clamp(28px, 3.6vw, 40px);
  line-height: 1.14;
  letter-spacing: -0.03em;
  color: #fff;
}

.hero__sub {
  max-width: 620px;
  margin-top: 12px;
  font-size: 14.5px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.56);
}

.composer {
  margin-top: 26px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: 18px;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.025)),
    rgba(20, 20, 22, 0.86);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.32);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.composer:focus-within {
  border-color: rgba(107, 134, 255, 0.5);
  box-shadow:
    0 0 0 3px rgba(66, 103, 255, 0.12),
    0 18px 50px rgba(0, 0, 0, 0.36);
}

.composer__input {
  display: block;
  width: 100%;
  min-height: 78px;
  padding: 0;
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  font-size: 14.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.94);
}

.composer__input::placeholder {
  color: rgba(255, 255, 255, 0.34);
}

.composer__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 12px;
}

.composer__tools {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.model {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 9px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  font-size: 11.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.72);
  white-space: nowrap;
}

.model__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #7f9bff;
  box-shadow: 0 0 8px rgba(127, 155, 255, 0.8);
}

.composer__hint {
  overflow: hidden;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.32);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.generate {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 7px 0 14px;
  border-radius: 999px;
  background: #fff;
  font-size: 12.5px;
  font-weight: 600;
  color: #101012;
  transition: background 0.2s ease, opacity 0.2s ease, transform 0.15s ease;
}

.generate:hover:not(:disabled) {
  background: #e8ecff;
}

.generate:active:not(:disabled) {
  transform: scale(0.98);
}

.generate:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}

.generate__arrow {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #161618;
  color: #fff;
}

.hero__status {
  margin-top: 12px;
  padding: 9px 12px;
  border: 1px solid rgba(52, 211, 153, 0.24);
  border-radius: 10px;
  background: rgba(52, 211, 153, 0.08);
  font-size: 12px;
  line-height: 1.6;
  color: #86efac;
}

.hero__status--error {
  border-color: rgba(248, 113, 113, 0.28);
  background: rgba(248, 113, 113, 0.08);
  color: #fca5a5;
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
}

.suggestions__label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.36);
}

.suggestion {
  padding: 6px 11px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.028);
  font-size: 11.5px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.58);
  transition: border-color 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.suggestion:hover {
  border-color: rgba(107, 134, 255, 0.45);
  background: rgba(66, 103, 255, 0.1);
  color: #fff;
}

@media (max-width: 640px) {
  .hero__eyebrow {
    margin-bottom: 10px;
  }

  .hero__sub {
    font-size: 13.5px;
  }

  .composer {
    margin-top: 20px;
    padding: 13px;
    border-radius: 15px;
  }

  .composer__bottom {
    gap: 10px;
  }

  .composer__hint {
    display: none;
  }

  .suggestions {
    margin-top: 12px;
  }
}

@media (max-width: 400px) {
  .suggestion {
    font-size: 11px;
  }
}
</style>
