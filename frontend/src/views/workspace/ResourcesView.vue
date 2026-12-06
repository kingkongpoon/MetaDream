<script setup lang="ts">
import { computed, inject, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import GalleryAction from '../../components/profile/GalleryAction.vue'
import GalleryCard from '../../components/profile/GalleryCard.vue'
import GalleryCover from '../../components/profile/GalleryCover.vue'
import GalleryLayout from '../../components/profile/GalleryLayout.vue'
import GallerySelect from '../../components/profile/GallerySelect.vue'
import ProfileIcon from '../../components/profile/ProfileIcon.vue'
import { resourceCategories, resourceItems, type ResourceItem } from '../../data/resources'
import { workspaceQueryKey } from '../../composables/workspaceQuery'

const query = inject(workspaceQueryKey, ref(''))
const router = useRouter()

const segments = [
  { label: '发现', value: 'discover' },
  { label: '模板', value: 'template' },
]
const segment = ref('discover')

const tab = ref('all')

const sortOptions = [
  { label: '推荐排序', value: 'recommended' },
  { label: '最新发布', value: 'latest' },
  { label: '最多使用', value: 'popular' },
]
const sort = ref('recommended')

const savedOnly = ref(false)
const saved = ref<Set<string>>(new Set())
const STORAGE_KEY = 'MetaDream:saved-resources'

onMounted(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) saved.value = new Set(JSON.parse(raw) as string[])
  } catch {
    // 忽略本地存储读取失败
  }
})

function persistSaved() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved.value]))
  } catch {
    // 忽略本地存储写入失败
  }
}

function toggleSave(id: string) {
  const next = new Set(saved.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  saved.value = next
  persistSaved()
}

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  let list = resourceItems

  if (segment.value === 'template') {
    list = list.filter((item) => item.kind === 'template')
  }

  if (tab.value !== 'all') {
    list = list.filter((item) => item.categoryValue === tab.value)
  }

  if (savedOnly.value) {
    list = list.filter((item) => saved.value.has(item.id))
  }

  if (keyword) {
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword),
    )
  }

  const sorted = [...list]

  if (sort.value === 'latest') {
    sorted.sort((a, b) => a.addedDays - b.addedDays)
  } else if (sort.value === 'popular') {
    sorted.sort((a, b) => b.uses - a.uses)
  }

  return sorted
})

function openResource(item: ResourceItem) {
  router.push({ name: 'dashboard', query: { idea: item.prompt } })
}

function resetFilters() {
  savedOnly.value = false
  query.value = ''
}
</script>

<template>
  <GalleryLayout
    title="资源"
    link-text="我的个人主页"
    link-to="/dashboard"
    :segments="segments"
    v-model:active-segment="segment"
    :tabs="resourceCategories"
    v-model:active-tab="tab"
  >
    <template #actions>
      <GalleryAction
        icon="bookmark"
        :active="savedOnly"
        title="只看已收藏"
        @click="savedOnly = !savedOnly"
      >
        已保存
      </GalleryAction>
      <GallerySelect v-model="sort" :options="sortOptions" aria-label="排序方式" />
    </template>

    <GalleryCard
      v-for="item in filtered"
      :key="item.id"
      :title="item.title"
      :meta="`${item.author} · ${item.uses} 次使用`"
      :avatar-icon="item.icon"
      :avatar-tone="item.tone"
      :saved="saved.has(item.id)"
      show-save
      @open="openResource(item)"
      @toggle-save="toggleSave(item.id)"
    >
      <template #cover>
        <GalleryCover
          :variant="item.variant"
          :monogram="item.monogram"
          :show-chrome="false"
        />
      </template>
    </GalleryCard>

    <div v-if="!filtered.length" class="resources-empty">
      <span class="resources-empty__icon"><ProfileIcon name="bookmark" :size="20" /></span>
      <p class="resources-empty__title">
        {{ savedOnly ? '还没有收藏资源' : '没有找到相关资源' }}
      </p>
      <p class="resources-empty__text">
        {{ savedOnly ? '点击卡片右上角的书签即可收藏。' : '换个分类或关键词试试。' }}
      </p>
      <button
        v-if="savedOnly || query"
        class="resources-empty__btn"
        type="button"
        @click="resetFilters"
      >
        查看全部
      </button>
    </div>
  </GalleryLayout>
</template>

<style scoped>
.resources-empty {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 56px 20px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  text-align: center;
}

.resources-empty__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
}

.resources-empty__title {
  margin-top: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.resources-empty__text {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

.resources-empty__btn {
  margin-top: 14px;
  padding: 7px 15px;
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.16);
  font-size: 12px;
  color: #a9b8ff;
  transition: background 0.18s ease, color 0.18s ease;
}

.resources-empty__btn:hover {
  background: rgba(66, 103, 255, 0.28);
  color: #fff;
}
</style>
