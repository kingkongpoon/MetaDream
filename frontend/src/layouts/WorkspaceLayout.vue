<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useRoute } from 'vue-router'
import ProfileSidebar from '../components/profile/ProfileSidebar.vue'
import ProfileTopbar from '../components/profile/ProfileTopbar.vue'
import { workspaceQueryKey } from '../composables/workspaceQuery'

const route = useRoute()
const query = ref('')
provide(workspaceQueryKey, query)

const galleryRoutes = new Set(['projects', 'resources', 'tasks'])
const isGallery = computed(() => galleryRoutes.has(String(route.name)))
</script>

<template>
  <div class="workspace">
    <ProfileSidebar />

    <div class="workspace__main">
      <div class="workspace__panel">
        <ProfileTopbar v-model:query="query" />

        <main
          class="workspace__content"
          :class="{ 'workspace__content--gallery': isGallery }"
        >
          <RouterView />
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.workspace {
  display: flex;
  min-height: 100vh;
  background: #0e0e10;
}

.workspace__main {
  flex: 1;
  min-width: 0;
  padding: 8px 8px 8px 0;
}

/* 悬浮的深灰色主面板 */
.workspace__panel {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 16px);
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--bg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}

.workspace__content {
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin-inline: auto;
  padding: 26px 28px 40px;
}

/* 资源 / 项目 / 定时任务使用通栏画廊布局 */
.workspace__content--gallery {
  max-width: none;
  margin-inline: 0;
}

@media (max-width: 980px) {
  .workspace {
    flex-direction: column;
  }

  .workspace__main {
    padding: 0 12px 12px;
  }

  .workspace__panel {
    min-height: auto;
  }

  .workspace__content {
    padding: 22px 18px 32px;
  }
}
</style>
