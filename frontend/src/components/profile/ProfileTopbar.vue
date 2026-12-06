<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import ProfileIcon from './ProfileIcon.vue'

defineProps<{ query: string }>()
const emit = defineEmits<{ 'update:query': [value: string] }>()

const searchRef = ref<HTMLInputElement | null>(null)

function onInput(event: Event) {
  emit('update:query', (event.target as HTMLInputElement).value)
}

function onKeydown(event: KeyboardEvent) {
  const tag = (event.target as HTMLElement | null)?.tagName
  if (event.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
    event.preventDefault()
    searchRef.value?.focus()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header class="topbar">
    <div class="topbar__inner">
      <div class="topbar__actions">
        <label class="search">
          <ProfileIcon name="search" :size="16" />
          <input
            ref="searchRef"
            type="search"
            :value="query"
            placeholder="搜索项目、模板…"
            aria-label="搜索项目"
            @input="onInput"
          />
          <kbd>/</kbd>
        </label>

        <RouterLink class="back" to="/">
          <ProfileIcon name="arrow-left" :size="15" />
          <span>返回官网</span>
        </RouterLink>

        <button class="icon-btn" type="button" aria-label="通知">
          <ProfileIcon name="bell" :size="17" />
          <i class="icon-btn__dot"></i>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  background: rgba(28, 28, 30, 0.72);
  backdrop-filter: blur(18px) saturate(150%);
}

.topbar__inner {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 18px;
  min-height: 62px;
  padding: 0 28px;
}

.topbar__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 252px;
  height: 36px;
  padding: 0 10px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.4);
  transition: border-color 0.18s ease, background 0.18s ease;
}

.search:focus-within {
  border-color: rgba(107, 134, 255, 0.55);
  background: rgba(255, 255, 255, 0.06);
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.9);
}

.search input::placeholder {
  color: rgba(255, 255, 255, 0.34);
}

.search input::-webkit-search-cancel-button {
  display: none;
}

.search kbd {
  display: grid;
  flex: none;
  place-items: center;
  width: 18px;
  height: 18px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 5px;
  font-family: inherit;
  font-size: 10px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.36);
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 13px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.72);
  white-space: nowrap;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.back:hover {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.icon-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.65);
  transition: background 0.18s ease, color 0.18s ease;
}

.icon-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.icon-btn__dot {
  position: absolute;
  top: 8px;
  right: 9px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #ff6b9d;
  box-shadow: 0 0 0 2px rgba(28, 28, 30, 0.9);
}

@media (max-width: 900px) {
  .search {
    width: 190px;
  }
}

@media (max-width: 760px) {
  .topbar__inner {
    padding: 0 18px;
  }

  .search {
    display: none;
  }
}

@media (max-width: 520px) {
  .topbar__inner {
    min-height: 56px;
    padding: 0 16px;
  }

  .back {
    height: 32px;
    padding: 0 10px;
    font-size: 12px;
  }

  .icon-btn {
    width: 32px;
    height: 32px;
  }
}
</style>
