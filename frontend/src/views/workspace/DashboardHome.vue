<script setup lang="ts">
import { inject, ref } from 'vue'
import ProfileHero from '../../components/profile/ProfileHero.vue'
import ProfileStats from '../../components/profile/ProfileStats.vue'
import ProjectGrid from '../../components/profile/ProjectGrid.vue'
import ProfileRail from '../../components/profile/ProfileRail.vue'
import ProfileIcon from '../../components/profile/ProfileIcon.vue'
import { workspaceQueryKey } from '../../composables/workspaceQuery'

const query = inject(workspaceQueryKey, ref(''))
const projectsVersion = ref(0)
</script>

<template>
  <ProfileHero @created="projectsVersion++" />
  <ProfileStats />

  <div class="dashboard__columns">
    <ProjectGrid :query="query" :refresh-key="projectsVersion" @clear="query = ''" />
    <ProfileRail />
  </div>

  <footer class="dashboard__footer">
    <span>MetaDream 工作台 · 个人主页</span>
    <RouterLink class="dashboard__back" to="/">
      返回官网首页
      <ProfileIcon name="arrow-up-right" :size="13" />
    </RouterLink>
  </footer>
</template>

<style scoped>
.dashboard__columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  align-items: start;
  gap: 16px;
  margin-top: 26px;
}

.dashboard__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 30px;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 11px;
  color: rgba(255, 255, 255, 0.3);
}

.dashboard__back {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: rgba(255, 255, 255, 0.5);
  transition: color 0.18s ease;
}

.dashboard__back:hover {
  color: #fff;
}

@media (max-width: 1180px) {
  .dashboard__columns {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 520px) {
  .dashboard__columns {
    margin-top: 20px;
  }

  .dashboard__footer {
    margin-top: 24px;
  }
}
</style>
