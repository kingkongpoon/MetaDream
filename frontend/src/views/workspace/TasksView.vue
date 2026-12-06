<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import GalleryAction from '../../components/profile/GalleryAction.vue'
import GalleryCard from '../../components/profile/GalleryCard.vue'
import GalleryCover from '../../components/profile/GalleryCover.vue'
import GalleryLayout from '../../components/profile/GalleryLayout.vue'
import ProfileIcon from '../../components/profile/ProfileIcon.vue'
import { taskCategories, taskTemplates, type TaskTemplate } from '../../data/tasks'
import { workspaceQueryKey } from '../../composables/workspaceQuery'

const query = inject(workspaceQueryKey, ref(''))

const segments = [
  { label: '我的任务', value: 'tasks' },
  { label: '推荐模板', value: 'templates' },
]
const segment = ref('templates')
const tab = ref('all')

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  let list = taskTemplates

  if (tab.value !== 'all') {
    list = list.filter((item) => item.categoryValue === tab.value)
  }

  if (keyword) {
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword),
    )
  }

  return list
})

const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined

function showNotice(message: string) {
  notice.value = message
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    notice.value = ''
  }, 2600)
}

function useTemplate(item: TaskTemplate) {
  showNotice(`「${item.title}」即将上线，敬请期待`)
}

onBeforeUnmount(() => {
  if (noticeTimer) clearTimeout(noticeTimer)
})
</script>

<template>
  <GalleryLayout
    title="定时任务"
    link-text="我的个人主页"
    link-to="/dashboard"
    :segments="segments"
    v-model:active-segment="segment"
    :tabs="taskCategories"
    v-model:active-tab="tab"
  >
    <template #actions>
      <span class="tasks__soon">即将上线</span>
      <GalleryAction icon="plus" title="新建定时任务" @click="showNotice('定时任务功能即将上线，敬请期待')">
        新建任务
      </GalleryAction>
    </template>

    <template v-if="segment === 'tasks'">
      <div class="tasks-empty">
        <span class="tasks-empty__icon"><ProfileIcon name="clock" :size="22" /></span>
        <p class="tasks-empty__title">还没有定时任务</p>
        <p class="tasks-empty__text">
          定时任务功能正在开发中，先从推荐模板了解可以自动化的工作。
        </p>
        <button class="tasks-empty__btn" type="button" @click="segment = 'templates'">
          浏览推荐模板
        </button>
      </div>
    </template>

    <template v-else>
      <GalleryCard
        v-for="item in filtered"
        :key="item.id"
        :title="item.title"
        :meta="`${item.cadence} · 即将上线`"
        :avatar-icon="item.icon"
        :avatar-tone="item.tone"
        @open="useTemplate(item)"
      >
        <template #cover>
          <GalleryCover
            :variant="item.variant"
            :monogram="item.monogram"
            :icon="item.icon"
            :show-chrome="false"
          />
        </template>
      </GalleryCard>

      <div v-if="!filtered.length" class="tasks-empty">
        <span class="tasks-empty__icon"><ProfileIcon name="search" :size="20" /></span>
        <p class="tasks-empty__title">没有找到相关模板</p>
        <p class="tasks-empty__text">换个分类或关键词试试。</p>
      </div>
    </template>
  </GalleryLayout>

  <Teleport to="body">
    <Transition name="toast">
      <p v-if="notice" class="toast" role="status">{{ notice }}</p>
    </Transition>
  </Teleport>
</template>

<style scoped>
.tasks__soon {
  padding: 3px 9px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.46);
  white-space: nowrap;
}

.tasks-empty {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56px 20px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  text-align: center;
}

.tasks-empty__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
}

.tasks-empty__title {
  margin-top: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.tasks-empty__text {
  max-width: 420px;
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.4);
}

.tasks-empty__btn {
  margin-top: 14px;
  padding: 7px 15px;
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.16);
  font-size: 12px;
  color: #a9b8ff;
  transition: background 0.18s ease, color 0.18s ease;
}

.tasks-empty__btn:hover {
  background: rgba(66, 103, 255, 0.28);
  color: #fff;
}

.toast {
  position: fixed;
  bottom: 30px;
  left: 50%;
  z-index: 110;
  max-width: min(90vw, 460px);
  padding: 9px 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  background: rgba(24, 24, 26, 0.95);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.92);
  text-align: center;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);
  transform: translateX(-50%);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}
</style>
