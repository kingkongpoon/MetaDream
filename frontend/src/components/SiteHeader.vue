<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import AtomMark from './AtomMark.vue'

const scrolled = ref(false)
const menuOpen = ref(false)

const nav = [
  { label: '模板', href: '#showcase' },
  { label: '产品', href: '#features' },
  { label: '用例', href: '#team' },
  { label: '提示词', href: '#showcase' },
  { label: '资源', href: '#faq' },
  { label: '定价', href: '#pricing', badge: '50%' },
]

function handleScroll() {
  scrolled.value = window.scrollY > 16
}

function closeMenu() {
  menuOpen.value = false
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <header class="header" :class="{ 'header--scrolled': scrolled }">
    <div class="header__inner container">
      <a class="brand" href="#top" aria-label="MetaDream 首页" @click="closeMenu">
        <span class="brand__mark"><AtomMark /></span>
        <span class="brand__name">MetaDream</span>
      </a>

      <nav class="nav" aria-label="主导航">
        <a v-for="item in nav" :key="item.label" class="nav__link" :href="item.href">
          {{ item.label }}
          <span v-if="item.badge" class="nav__badge">{{ item.badge }}</span>
          <svg v-else viewBox="0 0 12 12" class="nav__chev" aria-hidden="true">
            <path
              d="M2.5 4.5 6 8l3.5-3.5"
              fill="none"
              stroke="currentColor"
              stroke-width="1.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </a>
      </nav>

      <div class="header__actions">
        <RouterLink class="btn btn--primary btn--sm profile-btn" to="/profile">
          <span class="profile-btn__avatar" aria-hidden="true">A</span>
          我的个人主页
        </RouterLink>
      </div>

      <button
        class="menu-btn"
        :class="{ 'menu-btn--open': menuOpen }"
        :aria-expanded="menuOpen"
        aria-label="打开菜单"
        @click="menuOpen = !menuOpen"
      >
        <span></span>
        <span></span>
      </button>
    </div>

    <div class="mobile" :class="{ 'mobile--open': menuOpen }">
      <div class="mobile__inner container">
        <a
          v-for="item in nav"
          :key="item.label"
          class="mobile__link"
          :href="item.href"
          @click="closeMenu"
        >
          {{ item.label }}
          <span v-if="item.badge" class="nav__badge">{{ item.badge }}</span>
        </a>
        <div class="mobile__actions">
          <RouterLink class="btn btn--primary profile-btn" to="/profile" @click="closeMenu">
            <span class="profile-btn__avatar" aria-hidden="true">A</span>
            我的个人主页
          </RouterLink>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 60;
  transition: background 0.3s ease, border-color 0.3s ease, backdrop-filter 0.3s ease;
  border-bottom: 1px solid transparent;
}

.header--scrolled {
  background: rgba(18, 18, 19, 0.78);
  border-bottom-color: rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(18px) saturate(140%);
}

.header__inner {
  display: flex;
  align-items: center;
  gap: 34px;
  width: 100%;
  max-width: none;
  height: 64px;
  margin-inline: 0;
  padding-inline: 32px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.brand__mark {
  width: 24px;
  height: 24px;
  color: #fff;
}

.nav {
  display: flex;
  align-items: center;
  gap: 26px;
  flex: 1;
}

.nav__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 0;
  font-size: 14.5px;
  color: rgba(255, 255, 255, 0.68);
  transition: color 0.2s ease;
}

.nav__link:hover {
  color: #fff;
}

.nav__chev {
  width: 11px;
  height: 11px;
  opacity: 0.55;
  transition: transform 0.2s ease;
}

.nav__link:hover .nav__chev {
  transform: translateY(1px);
}

.nav__badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 999px;
  background: linear-gradient(120deg, #8b5cf6, #ec4899);
  font-size: 9px;
  font-weight: 600;
  line-height: 1.2;
  color: #fff;
}

.header__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.profile-btn {
  gap: 8px;
  white-space: nowrap;
}

.profile-btn__avatar {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(12, 12, 12, 0.28);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0;
  color: #fff;
}

.menu-btn {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  margin-left: auto;
  border-radius: 10px;
  border: 1px solid var(--border);
  padding: 0 10px;
}

.menu-btn span {
  display: block;
  height: 1.5px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 2px;
  transition: transform 0.25s ease;
}

.menu-btn--open span:first-child {
  transform: translateY(3.25px) rotate(45deg);
}

.menu-btn--open span:last-child {
  transform: translateY(-3.25px) rotate(-45deg);
}

.mobile {
  display: none;
  overflow: hidden;
  max-height: 0;
  background: rgba(17, 17, 18, 0.97);
  border-bottom: 1px solid transparent;
  backdrop-filter: blur(18px);
  transition: max-height 0.35s ease, border-color 0.35s ease;
}

.mobile--open {
  max-height: 520px;
  border-bottom-color: var(--border);
}

.mobile__inner {
  display: flex;
  flex-direction: column;
  padding-top: 10px;
  padding-bottom: 22px;
}

.mobile__link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 4px;
  font-size: 15.5px;
  color: rgba(255, 255, 255, 0.78);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.mobile__link .nav__badge {
  position: static;
}

.mobile__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 18px;
}

@media (max-width: 980px) {
  .header__inner {
    gap: 18px;
  }

  .nav {
    display: none;
  }

  .header__actions {
    display: none;
  }

  .menu-btn {
    display: flex;
  }

  .mobile {
    display: block;
  }
}

@media (max-width: 640px) {
  .header__inner {
    padding-inline: 20px;
  }

  .brand {
    font-size: 17.5px;
  }

  .brand__mark {
    width: 22px;
    height: 22px;
  }
}
</style>
