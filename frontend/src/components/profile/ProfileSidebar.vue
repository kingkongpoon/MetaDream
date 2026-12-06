<script setup lang="ts">
import { computed, onMounted } from 'vue'
import AtomMark from '../AtomMark.vue'
import ProfileIcon from './ProfileIcon.vue'
import { profileUser } from '../../data/profile'
import { useProjects } from '../../composables/useProjects'

const { projects, loaded, refreshProjects } = useProjects()
const projectCount = computed(() => projects.value.length)

onMounted(() => {
  if (!loaded.value) refreshProjects()
})

const navItems = [
  { label: '首页', icon: 'home', to: '/dashboard' },
  { label: '资源', icon: 'layers', to: '/resources' },
  { label: '项目', icon: 'folder', to: '/projects' },
  { label: '站点分析', icon: 'trend', to: '/analytics' },
  { label: '定时任务', icon: 'clock', to: '/tasks' },
] as const
</script>

<template>
  <aside class="sidebar">
    <div class="brand">
      <RouterLink class="brand__home" to="/" aria-label="返回 MetaDream 官网">
        <span class="brand__mark"><AtomMark /></span>
        <span class="brand__name">MetaDream</span>
      </RouterLink>
      <button class="brand__collapse" type="button" aria-label="收起侧栏">
        <ProfileIcon name="arrow-left" :size="15" />
      </button>
    </div>

    <button class="workspace" type="button">
      <span class="workspace__avatar">{{ profileUser.initials.slice(0, 1) }}</span>
      <span class="workspace__name">{{ profileUser.name }} 的 MetaDream</span>
      <ProfileIcon name="chevron-right" :size="13" />
    </button>

    <nav class="sidebar__nav" aria-label="个人主页导航">
      <RouterLink
        v-for="item in navItems"
        :key="item.label"
        :to="item.to"
        class="nav-item"
        active-class="nav-item--active"
      >
        <ProfileIcon :name="item.icon" :size="17" />
        <span class="nav-item__label">{{ item.label }}</span>
        <span v-if="item.label === '项目' && projectCount > 0" class="nav-item__badge">
          {{ projectCount }}
        </span>
      </RouterLink>
    </nav>

    <div class="sidebar__section">
      <p class="section__label">文件夹</p>
      <button class="section__action" type="button">
        <ProfileIcon name="plus" :size="14" />
        创建文件夹
      </button>
    </div>

    <div class="sidebar__bottom">
      <button class="credits-card" type="button">
        <span class="credits-card__icon"><ProfileIcon name="coins" :size="17" /></span>
        <span class="credits-card__text">
          <b>获取免费积分</b>
          <small>邀请好友，获得 10 积分</small>
        </span>
        <ProfileIcon name="chevron-right" :size="14" />
      </button>

      <div class="sidebar__account">
        <span class="account__avatar">
          {{ profileUser.initials.slice(0, 1) }}
          <i class="account__dot"></i>
        </span>
        <span class="account__spacer"></span>
        <button class="account__icon" type="button" aria-label="账户设置">
          <ProfileIcon name="settings" :size="17" />
        </button>
        <button class="account__icon" type="button" aria-label="通知">
          <ProfileIcon name="bell" :size="17" />
        </button>
      </div>
    </div>

  </aside>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex: 0 0 248px;
  flex-direction: column;
  gap: 18px;
  width: 248px;
  height: 100vh;
  padding: 18px 12px 14px;
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  background: #141415;
}

/* 顶部品牌行 */
.brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 0 6px;
}

.brand__home {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.brand__mark {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
}

.brand__mark :deep(svg) {
  width: 24px;
  height: 24px;
}

.brand__name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: rgba(255, 255, 255, 0.95);
}

.brand__collapse {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  color: rgba(255, 255, 255, 0.45);
  transition: background 0.18s ease, color 0.18s ease;
}

.brand__collapse:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

/* 工作空间选择器 */
.workspace {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 9px 10px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  color: rgba(255, 255, 255, 0.6);
  transition: background 0.18s ease, border-color 0.18s ease;
}

.workspace:hover {
  border-color: rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
}

.workspace__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: linear-gradient(135deg, #6d8bff, #a78bfa);
  font-size: 11px;
  font-weight: 600;
  color: #fff;
}

.workspace__name {
  flex: 1;
  overflow: hidden;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.85);
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 主导航 */
.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  min-height: 38px;
  padding: 0 11px;
  border-radius: 9px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  text-align: left;
  transition: background 0.18s ease, color 0.18s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.9);
}

.nav-item--active {
  background: rgba(255, 255, 255, 0.09);
  color: #fff;
}

.nav-item__label {
  flex: 1;
}

.nav-item__badge {
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.55);
}

/* 文件夹分区 */
.sidebar__section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section__label {
  padding: 0 11px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.38);
}

.section__action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 11px;
  border-radius: 8px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.6);
  text-align: left;
  transition: background 0.18s ease, color 0.18s ease;
}

.section__action:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
}

/* 底部 */
.sidebar__bottom {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: auto;
}

.credits-card {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.5);
  text-align: left;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.credits-card:hover {
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
}

.credits-card__icon {
  display: grid;
  flex: none;
  place-items: center;
  color: rgba(255, 255, 255, 0.8);
}

.credits-card__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.credits-card__text b {
  font-size: 12.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.92);
}

.credits-card__text small {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.42);
}

.sidebar__account {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 6px;
}

.account__avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6d8bff, #a78bfa);
  font-size: 13px;
  font-weight: 600;
  color: #fff;
}

.account__dot {
  position: absolute;
  top: -1px;
  right: -1px;
  width: 8px;
  height: 8px;
  border: 2px solid #141415;
  border-radius: 50%;
  background: #f87171;
}

.account__spacer {
  flex: 1;
}

.account__icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.5);
  transition: background 0.18s ease, color 0.18s ease;
}

.account__icon:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

@media (max-width: 980px) {
  .sidebar {
    position: static;
    flex: none;
    gap: 12px;
    width: 100%;
    height: auto;
    padding: 14px 18px;
    border-right: 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }

  .workspace {
    display: none;
  }

  .sidebar__nav {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .nav-item {
    width: auto;
    min-height: 32px;
    padding: 0 12px;
  }

  .nav-item__label {
    flex: none;
  }

  .sidebar__section,
  .sidebar__bottom {
    display: none;
  }
}
</style>
