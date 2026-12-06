<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import ProfileIcon from './ProfileIcon.vue'
import GalleryCard from './GalleryCard.vue'
import ProjectPreview from './ProjectPreview.vue'
import type { ProjectVariant, Tone } from '../../data/profile'
import { useProjects } from '../../composables/useProjects'
import {
  checkProjectPreview,
  cloneProject,
  deleteProject,
  projectPreviewUrl,
  renameProject,
} from '../../api/chat'

const props = withDefaults(
  defineProps<{
    query: string
    refreshKey?: number
    threeColumns?: boolean
    gallery?: boolean
    statusFilter?: string
    sortBy?: string
  }>(),
  {
    refreshKey: undefined,
    threeColumns: false,
    gallery: false,
    statusFilter: 'all',
    sortBy: 'default',
  },
)
const emit = defineEmits<{ clear: [] }>()

const { projects: remoteProjects, refreshProjects } = useProjects()
const router = useRouter()

interface GridProject {
  id: string
  title: string
  monogram: string
  variant: ProjectVariant
  tone: Tone | 'neutral'
  hasPreview?: boolean
  messageCount: number
  createdAt: string
  updatedAt: string
  createdDay: string
  createdAgo: string
  updatedAgo: string
}

onMounted(() => {
  refreshProjects()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', closeOnInterrupt)
  window.addEventListener('scroll', closeOnInterrupt, true)
  document.addEventListener('pointerdown', onPointerDown)
})
watch(() => props.refreshKey, refreshProjects)
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', closeOnInterrupt)
  window.removeEventListener('scroll', closeOnInterrupt, true)
  document.removeEventListener('pointerdown', onPointerDown)
  if (noticeTimer) clearTimeout(noticeTimer)
})

function openProject(project: GridProject) {
  router.push({ name: 'project-chat', params: { project_id: project.id } })
}

const variants = ['saas', 'shop', 'portfolio', 'ai', 'event', 'film'] as const
const tones: Array<Tone | 'neutral'> = ['blue', 'pink', 'violet', 'green', 'amber', 'neutral']

function formatDay(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '刚刚'
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}/${month}/${day}`
}

function formatAgo(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '刚刚'

  const diff = Date.now() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}时前`
  const days = Math.floor(hours / 24)
  if (days === 1) return '昨天'
  if (days < 30) return `${days}天前`
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

const allProjects = computed<GridProject[]>(() =>
  remoteProjects.value.map((project, index) => ({
    id: project.id,
    title: project.name,
    monogram: project.name.slice(0, 6).toUpperCase(),
    variant: variants[index % variants.length],
    tone: tones[index % tones.length],
    hasPreview: project.has_preview,
    messageCount: project.message_count ?? 0,
    createdAt: project.created_at,
    updatedAt: project.updated_at,
    createdDay: formatDay(project.created_at),
    createdAgo: formatAgo(project.created_at),
    updatedAgo: formatAgo(project.updated_at),
  })),
)

const normalized = computed(() => props.query.trim().toLowerCase())

const projects = computed(() => {
  let list = allProjects.value

  if (normalized.value) {
    list = list.filter((project) => project.title.toLowerCase().includes(normalized.value))
  }

  if (props.statusFilter === 'generated') {
    list = list.filter((project) => previewAvailable(project))
  } else if (props.statusFilter === 'pending') {
    list = list.filter((project) => !previewAvailable(project))
  }

  if (props.sortBy === 'updated') {
    return [...list].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  }

  if (props.sortBy === 'created') {
    return [...list].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  }

  return list
})

/**
 * 每个项目对应 workspace 中的一个文件夹。
 * 如果文件夹里存在 index.html，就直接用 iframe 展示真实页面，
 * 没有预览文件时继续使用下面的渐变占位缩略图。
 */
const previewReady = reactive<Record<string, boolean>>({})
const checkedIds = new Set<string>()

function ensurePreview(projectId: string) {
  if (checkedIds.has(projectId)) return
  checkedIds.add(projectId)
  checkProjectPreview(projectId)
    .then((available) => {
      previewReady[projectId] = available
    })
    .catch(() => {
      previewReady[projectId] = false
    })
}

function previewAvailable(project: GridProject): boolean {
  if (typeof project.hasPreview === 'boolean') return project.hasPreview
  return previewReady[project.id] === true
}

watch(
  projects,
  (list) => {
    for (const project of list) {
      if (typeof project.hasPreview === 'boolean') {
        previewReady[project.id] = project.hasPreview
      } else {
        ensurePreview(project.id)
      }
    }
  },
  { immediate: true },
)

/* ----------------------------- 卡片操作菜单 ----------------------------- */

interface MenuState {
  project: GridProject
  x: number
  y: number
}

const MENU_WIDTH = 184
const MENU_HEIGHT = 244
const menu = ref<MenuState | null>(null)
const menuPanel = ref<HTMLElement | null>(null)
let menuTrigger: HTMLElement | null = null

function toggleMenu(project: GridProject, event: MouseEvent) {
  if (menu.value?.project.id === project.id) {
    closeMenu()
    return
  }

  const trigger = event.currentTarget as HTMLElement
  const rect = trigger.getBoundingClientRect()
  const left = Math.min(
    Math.max(8, rect.right - MENU_WIDTH),
    window.innerWidth - MENU_WIDTH - 8,
  )
  const below = rect.bottom + 6
  const openAbove = below + MENU_HEIGHT > window.innerHeight - 8
  const top = openAbove
    ? Math.max(8, rect.top - MENU_HEIGHT - 6)
    : below

  menuTrigger = trigger
  menu.value = { project, x: left, y: top }

  nextTick(() => {
    menuPanel.value?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({
      preventScroll: true,
    })
  })
}

function closeMenu(restoreFocus = true) {
  if (!menu.value) return
  const trigger = menuTrigger
  menu.value = null
  menuTrigger = null
  if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true })
}

function closeOnInterrupt() {
  closeMenu(false)
}

function onPointerDown(event: PointerEvent) {
  if (!menu.value) return
  const target = event.target
  if (!(target instanceof Element)) return
  if (target.closest('[data-project-menu]') || target.closest('[data-project-menu-panel]')) return
  closeMenu(false)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (pendingRename.value) {
    cancelRename()
    return
  }
  if (pendingDelete.value) {
    cancelDelete()
    return
  }
  closeMenu()
}

function cancelDelete() {
  if (!deleting.value) pendingDelete.value = null
}

function openInBrowser(project: GridProject) {
  closeMenu(false)
  if (!previewAvailable(project)) return
  window.open(projectPreviewUrl(project.id), '_blank', 'noopener')
}

async function copyLink(project: GridProject) {
  closeMenu(false)
  const href = router.resolve({ name: 'project-chat', params: { project_id: project.id } }).href
  const url = new URL(href, window.location.origin).toString()
  try {
    await navigator.clipboard.writeText(url)
    showNotice('项目链接已复制')
  } catch {
    showNotice(`复制失败：${url}`)
  }
}

async function cloneProjectAction(project: GridProject) {
  closeMenu(false)
  if (cloning.value) return
  cloning.value = true
  try {
    const copy = await cloneProject(project.id)
    await refreshProjects()
    showNotice(`已克隆为「${copy.name}」`)
  } catch (error) {
    showNotice(error instanceof Error ? error.message : '克隆失败，请稍后重试')
  } finally {
    cloning.value = false
  }
}

const cloning = ref(false)
const pendingDelete = ref<GridProject | null>(null)
const deleting = ref(false)
const pendingRename = ref<GridProject | null>(null)
const renameName = ref('')
const renaming = ref(false)
const renameInput = ref<HTMLInputElement | null>(null)

function askRename(project: GridProject) {
  closeMenu(false)
  pendingRename.value = project
  renameName.value = project.title
  nextTick(() => {
    renameInput.value?.focus()
    renameInput.value?.select()
  })
}

function cancelRename() {
  if (!renaming.value) pendingRename.value = null
}

async function confirmRename() {
  const project = pendingRename.value
  const name = renameName.value.trim()
  if (!project || !name || renaming.value) return
  if (name === project.title) {
    pendingRename.value = null
    return
  }

  renaming.value = true
  try {
    await renameProject(project.id, name)
    pendingRename.value = null
    await refreshProjects()
    showNotice('项目已重命名')
  } catch (error) {
    showNotice(error instanceof Error ? error.message : '重命名失败，请稍后重试')
  } finally {
    renaming.value = false
  }
}

function askDelete(project: GridProject) {
  closeMenu(false)
  pendingDelete.value = project
}

async function confirmDelete() {
  const project = pendingDelete.value
  if (!project || deleting.value) return

  deleting.value = true
  try {
    await deleteProject(project.id)
    pendingDelete.value = null
    await refreshProjects()
    showNotice('项目已删除')
  } catch (error) {
    showNotice(error instanceof Error ? error.message : '删除失败，请稍后重试')
  } finally {
    deleting.value = false
  }
}

/* -------------------------------- 操作提示 -------------------------------- */

const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined

function showNotice(message: string) {
  notice.value = message
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    notice.value = ''
  }, 2600)
}
</script>

<template>
  <template v-if="props.gallery">
    <GalleryCard
      v-for="project in projects"
      :key="project.id"
      :title="project.title"
      :meta="`${project.messageCount} 条对话 · ${project.updatedAgo}更新`"
      :avatar-text="project.monogram.slice(0, 2)"
      :avatar-tone="project.tone"
      @open="openProject(project)"
    >
      <template #cover>
        <ProjectPreview
          :project-id="project.id"
          :title="project.title"
          :variant="project.variant"
          :monogram="project.monogram"
          :ready="previewAvailable(project)"
          flush
        />
      </template>
      <template #trailing>
        <button
          class="card__more"
          type="button"
          :class="{ 'is-open': menu?.project.id === project.id }"
          :aria-expanded="menu?.project.id === project.id ? 'true' : 'false'"
          aria-haspopup="menu"
          data-project-menu
          :aria-label="`${project.title} 更多操作`"
          @click.stop="toggleMenu(project, $event)"
          @keydown.stop
        >
          <ProfileIcon name="dots" :size="18" />
        </button>
      </template>
    </GalleryCard>

    <div v-if="!projects.length" class="empty empty--gallery">
      <span class="empty__icon"><ProfileIcon name="search" :size="20" /></span>
      <p class="empty__title">{{ normalized ? '没有找到相关项目' : '还没有创建项目' }}</p>
      <p class="empty__text">
        {{ normalized ? '换个关键词试试，或查看全部项目。' : '回到首页输入你的想法，创建第一个项目。' }}
      </p>
      <button v-if="normalized" class="empty__btn" type="button" @click="emit('clear')">
        查看全部
      </button>
    </div>
  </template>

  <section v-else id="projects" class="projects" aria-label="我的项目">
    <div class="projects__head">
      <div>
        <h2 class="projects__title">我的项目</h2>
        <p class="projects__sub">点击卡片继续对话，或从上方输入开始新的创作。</p>
      </div>
      <span class="projects__count">{{ remoteProjects.length }} 个</span>
    </div>

    <div
      v-if="projects.length"
      class="projects__grid"
      :class="{ 'projects__grid--three': props.threeColumns }"
    >
      <article
        v-for="project in projects"
        :key="project.id"
        class="card card--interactive"
        role="button"
        tabindex="0"
        @click="openProject(project)"
        @keydown.enter.prevent="openProject(project)"
        @keydown.space.prevent="openProject(project)"
      >
        <ProjectPreview
          :project-id="project.id"
          :title="project.title"
          :variant="project.variant"
          :monogram="project.monogram"
          :ready="previewAvailable(project)"
        />

        <div class="card__meta">
          <div class="card__stat">
            <b>{{ previewAvailable(project) ? '已生成' : '待生成' }}</b>
            <span>页面</span>
          </div>
          <div class="card__stat">
            <b>{{ project.messageCount }} 条</b>
            <span>对话</span>
          </div>
          <div class="card__stat">
            <b>{{ project.createdAgo }}</b>
            <span>创建</span>
          </div>
          <div class="card__stat">
            <b>{{ project.updatedAgo }}</b>
            <span>更新</span>
          </div>
        </div>

        <div class="card__footer">
          <div class="card__info">
            <h3 class="card__title">{{ project.title }}</h3>
            <p class="card__date">{{ project.createdDay }}</p>
          </div>
          <button
            class="card__more"
            type="button"
            :class="{ 'is-open': menu?.project.id === project.id }"
            :aria-expanded="menu?.project.id === project.id ? 'true' : 'false'"
            aria-haspopup="menu"
            data-project-menu
            :aria-label="`${project.title} 更多操作`"
            @click.stop="toggleMenu(project, $event)"
            @keydown.stop
          >
            <ProfileIcon name="dots" :size="18" />
          </button>
        </div>
      </article>
    </div>

    <div v-else class="empty">
      <span class="empty__icon"><ProfileIcon name="search" :size="20" /></span>
      <p class="empty__title">{{ normalized ? '没有找到相关项目' : '还没有创建项目' }}</p>
      <p class="empty__text">
        {{ normalized ? '换个关键词试试，或查看全部项目。' : '在上方输入你的想法，点击「生成」创建第一个项目。' }}
      </p>
      <button v-if="normalized" class="empty__btn" type="button" @click="emit('clear')">
        查看全部
      </button>
    </div>
  </section>

  <Teleport to="body">
    <div
      v-if="menu"
        ref="menuPanel"
        class="menu"
        role="menu"
        data-project-menu-panel
        :style="{ left: `${menu.x}px`, top: `${menu.y}px` }"
        @click.stop
      >
        <button
          class="menu__item"
          type="button"
          role="menuitem"
          :disabled="!previewAvailable(menu.project)"
          :title="previewAvailable(menu.project) ? undefined : '该项目还没有生成页面预览'"
          @click="openInBrowser(menu.project)"
        >
          <ProfileIcon name="external-link" :size="16" />
          在浏览器中打开
        </button>
        <button
          class="menu__item"
          type="button"
          role="menuitem"
          @click="askRename(menu.project)"
        >
          <ProfileIcon name="pencil" :size="16" />
          重命名
        </button>
        <button
          class="menu__item"
          type="button"
          role="menuitem"
          :disabled="cloning"
          @click="cloneProjectAction(menu.project)"
        >
          <ProfileIcon name="shuffle" :size="16" />
          克隆
        </button>
        <button class="menu__item" type="button" role="menuitem" @click="copyLink(menu.project)">
          <ProfileIcon name="link" :size="16" />
          复制链接
        </button>
        <button
          class="menu__item"
          type="button"
          role="menuitem"
          disabled
          title="暂未开放"
        >
          <ProfileIcon name="lock" :size="16" />
          隐私设置
        </button>
        <span class="menu__divider"></span>
        <button
          class="menu__item"
          type="button"
          role="menuitem"
          disabled
          title="暂未开放"
        >
          <ProfileIcon name="cloud-off" :size="16" />
          取消发布
        </button>
        <button
          class="menu__item menu__item--danger"
          type="button"
          role="menuitem"
          @click="askDelete(menu.project)"
        >
          <ProfileIcon name="trash" :size="16" />
          删除
        </button>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="pendingDelete"
        class="confirm"
        role="dialog"
        aria-modal="true"
        aria-label="删除项目"
        @click.self="cancelDelete"
      >
        <div class="confirm__panel">
          <h3 class="confirm__title">删除「{{ pendingDelete.title }}」？</h3>
          <p class="confirm__text">项目文件与对话记录会一并删除，且无法恢复。</p>
          <div class="confirm__actions">
            <button
              class="confirm__btn"
              type="button"
              :disabled="deleting"
              @click="cancelDelete"
            >
              取消
            </button>
            <button
              class="confirm__btn confirm__btn--danger"
              type="button"
              :disabled="deleting"
              @click="confirmDelete"
            >
              {{ deleting ? '正在删除…' : '删除' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="pendingRename"
        class="confirm"
        role="dialog"
        aria-modal="true"
        aria-label="重命名项目"
        @click.self="cancelRename"
      >
        <form class="confirm__panel" @submit.prevent="confirmRename">
          <h3 class="confirm__title">重命名项目</h3>
          <p class="confirm__text">输入新的项目名称，最多 100 个字符。</p>
          <input
            ref="renameInput"
            v-model="renameName"
            class="rename__input"
            type="text"
            maxlength="100"
            aria-label="项目名称"
            @keydown.esc.prevent="cancelRename"
          />
          <div class="confirm__actions">
            <button
              class="confirm__btn"
              type="button"
              :disabled="renaming"
              @click="cancelRename"
            >
              取消
            </button>
            <button
              class="confirm__btn confirm__btn--primary"
              type="submit"
              :disabled="renaming || !renameName.trim()"
            >
              {{ renaming ? '保存中…' : '保存' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <Teleport to="body">
      <Transition name="toast">
        <p v-if="notice" class="toast" role="status">{{ notice }}</p>
      </Transition>
    </Teleport>
</template>

<style scoped>
.projects {
  min-width: 0;
  scroll-margin-top: 84px;
}

.projects__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.projects__title {
  font-size: 17px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.95);
}

.projects__sub {
  margin-top: 3px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

.projects__count {
  flex: none;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.36);
  white-space: nowrap;
}

.projects__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.projects__grid--three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.038);
  transition: border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease;
}

.card:hover {
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.26);
  transform: translateY(-3px);
}

.card--interactive {
  cursor: pointer;
}

.card--interactive:focus-visible {
  outline: 2px solid rgba(107, 134, 255, 0.7);
  outline-offset: 2px;
}

.card__meta {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.03);
}

.card__stat {
  min-width: 0;
  padding: 9px 5px;
  border-left: 1px solid rgba(255, 255, 255, 0.06);
  text-align: center;
}

.card__stat:first-child {
  border-left: 0;
}

.card__stat b {
  display: block;
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.9);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card__stat span {
  display: block;
  margin-top: 1px;
  font-size: 10px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.42);
}

.card__footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 11px 11px;
}

.card__info {
  flex: 1;
  min-width: 0;
}

.card__title {
  overflow: hidden;
  font-size: 15px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.94);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card__date {
  margin-top: 2px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.38);
}

.card__more {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #FFFFFFF5;
  transition: background 0.18s ease, color 0.18s ease;
}

.card__more :deep(svg) {
  stroke-width: 2.8;
}

.card__more:hover {
  background: rgba(255, 255, 255, 0.09);
  color: #fff;
}

.card__more.is-open {
  background: rgba(66, 103, 255, 0.32);
  color: #fff;
}

/* ------------------------------- 操作菜单 ------------------------------- */

.menu {
  position: fixed;
  z-index: 90;
  width: 184px;
  padding: 6px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  background: #1b1b1b;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.4);
  animation: menu-in 0.14s ease;
}

.menu__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 7px 9px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: 0;
  color: rgba(255, 255, 255, 0.86);
  text-align: left;
  transition: background 0.14s ease, color 0.14s ease;
}

.menu__item:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.menu__item:disabled {
  color: rgba(255, 255, 255, 0.34);
  cursor: not-allowed;
}

.menu__item--danger {
  color: #f16a6a;
}

.menu__item--danger:hover:not(:disabled) {
  background: rgba(241, 106, 106, 0.1);
  color: #ff8f8f;
}

.menu__divider {
  display: block;
  height: 1px;
  margin: 5px 2px;
  background: rgba(255, 255, 255, 0.08);
}

@keyframes menu-in {
  from {
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* ------------------------------- 删除确认 ------------------------------- */

.confirm {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(2px);
}

.confirm__panel {
  width: min(100%, 340px);
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 14px;
  background: var(--bg);
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.55);
}

.confirm__title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.95);
}

.confirm__text {
  margin-top: 7px;
  font-size: 12px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.46);
}

.confirm__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
}

.confirm__btn {
  padding: 7px 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.62);
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.confirm__btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

.confirm__btn--danger {
  border-color: rgba(248, 113, 113, 0.4);
  background: rgba(248, 113, 113, 0.14);
  color: #ffb4b8;
}

.confirm__btn--danger:hover:not(:disabled) {
  background: rgba(248, 113, 113, 0.22);
}

.confirm__btn:disabled {
  opacity: 0.5;
}

.rename__input {
  width: 100%;
  margin-top: 14px;
  padding: 9px 11px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  font-size: 13px;
  color: rgba(255, 255, 255, 0.94);
  outline: none;
}

.rename__input:focus {
  border-color: rgba(107, 134, 255, 0.7);
}

.confirm__btn--primary {
  border-color: rgba(107, 134, 255, 0.5);
  background: rgba(66, 103, 255, 0.24);
  color: #dfe5ff;
}

.confirm__btn--primary:hover:not(:disabled) {
  background: rgba(66, 103, 255, 0.36);
  color: #fff;
}

/* ------------------------------- 操作提示 ------------------------------- */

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

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 44px 20px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  text-align: center;
}

.empty--gallery {
  grid-column: 1 / -1;
}

.empty__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
}

.empty__title {
  margin-top: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.empty__text {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
}

.empty__btn {
  margin-top: 14px;
  padding: 7px 15px;
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.16);
  font-size: 12px;
  color: #a9b8ff;
  transition: background 0.18s ease, color 0.18s ease;
}

.empty__btn:hover {
  background: rgba(66, 103, 255, 0.28);
  color: #fff;
}

@media (max-width: 1180px) {
  .projects__grid--three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .projects__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 520px) {
  .projects__head {
    align-items: center;
  }

  .projects__sub {
    display: none;
  }
}
</style>
