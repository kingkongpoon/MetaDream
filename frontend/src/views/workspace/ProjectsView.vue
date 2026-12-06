<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import GalleryAction from '../../components/profile/GalleryAction.vue'
import GalleryLayout from '../../components/profile/GalleryLayout.vue'
import ProjectGrid from '../../components/profile/ProjectGrid.vue'
import { useProjects } from '../../composables/useProjects'
import { workspaceQueryKey } from '../../composables/workspaceQuery'

const query = inject(workspaceQueryKey, ref(''))
const { projects, refreshProjects } = useProjects()

const segments = [
  { label: '全部项目', value: 'all' },
  { label: '最近更新', value: 'recent' },
]
const segment = ref('all')

const tabs = [
  { label: '全部', value: 'all' },
  { label: '已生成', value: 'generated' },
  { label: '待生成', value: 'pending' },
]
const tab = ref('all')

const sortBy = computed(() => (segment.value === 'recent' ? 'updated' : 'created'))
const count = computed(() => projects.value.length)
</script>

<template>
  <GalleryLayout
    title="项目"
    link-text="我的个人主页"
    link-to="/dashboard"
    :segments="segments"
    v-model:active-segment="segment"
    :tabs="tabs"
    v-model:active-tab="tab"
  >
    <template #actions>
      <span class="projects__count">{{ count }} 个项目</span>
      <GalleryAction icon="refresh" title="刷新项目" @click="refreshProjects" />
    </template>

    <ProjectGrid
      gallery
      :query="query"
      :status-filter="tab"
      :sort-by="sortBy"
      @clear="query = ''"
    />
  </GalleryLayout>
</template>

<style scoped>
.projects__count {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  white-space: nowrap;
}
</style>
