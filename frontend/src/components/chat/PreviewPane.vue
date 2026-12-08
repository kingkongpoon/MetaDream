<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import ProfileIcon from '../profile/ProfileIcon.vue'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdown from 'highlight.js/lib/languages/markdown'
import python from 'highlight.js/lib/languages/python'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import {
  checkProjectPreview,
  fetchProjectFiles,
  projectFileUrl,
  projectPreviewUrl,
  type ProjectFile,
} from '../../api/chat'
import type { PreviewView } from './previewViews'

hljs.registerLanguage('bash', bash)
hljs.registerLanguage('css', css)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('json', json)
hljs.registerLanguage('markdown', markdown)
hljs.registerLanguage('python', python)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('yaml', yaml)

const props = defineProps<{
  projectId: string
  projectName: string
  revision: number
  view: PreviewView
}>()
const emit = defineEmits<{ refresh: [] }>()

type PreviewStatus = 'checking' | 'ready' | 'empty' | 'error'

const status = ref<PreviewStatus>('checking')
const error = ref('')
const html = ref('')
const htmlLoading = ref(false)
const htmlError = ref('')
const copied = ref(false)
const files = ref<ProjectFile[]>([])
const filesLoading = ref(false)
const filesError = ref('')
const collapsed = ref<Set<string>>(new Set())
const focusedPath = ref('')
const tabs = ref<OpenFileTab[]>([])
const activePath = ref('')
let checkVersion = 0
let htmlVersion = 0
let htmlKey = ''
let filesVersion = 0
let filesKey = ''
let fileVersion = 0
let tabsProjectId = ''
let copiedTimer: ReturnType<typeof setTimeout> | undefined

const MAX_TEXT_PREVIEW = 512 * 1024
const IMAGE_EXTENSIONS = /\.(png|jpe?g|gif|webp|ico|bmp|avif)$/i
const TEXT_EXTENSIONS =
  /\.(html?|css|js|mjs|cjs|ts|tsx|jsx|json|md|txt|svg|xml|ya?ml|toml|ini|conf|sh|py|vue|java|go|rs|c|cpp|h|sql)$/i

type AssetKind = 'image' | 'audio' | 'video' | 'doc'
type AssetFilter = 'all' | AssetKind

const ASSET_FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'image', label: '图片' },
  { key: 'audio', label: '音频' },
  { key: 'video', label: '视频' },
  { key: 'doc', label: '文档' },
] as const

const ASSET_EXTENSIONS: Record<AssetKind, RegExp> = {
  image: /\.(png|jpe?g|gif|webp|ico|bmp|avif|svg)$/i,
  audio: /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i,
  video: /\.(mp4|webm|mov|m4v|ogv)$/i,
  doc: /\.(pdf|txt|md|docx?|pptx?|xlsx?|csv)$/i,
}

const assetFilter = ref<AssetFilter>('all')
const assetQuery = ref('')
const device = ref<'desktop' | 'mobile'>('desktop')
const deviceLabel = computed(() =>
  device.value === 'desktop' ? '显示移动预览' : '显示桌面预览',
)

interface AssetItem {
  path: string
  name: string
  kind: AssetKind
}

function assetKind(path: string): AssetKind | null {
  for (const kind of ['image', 'audio', 'video', 'doc'] as AssetKind[]) {
    if (ASSET_EXTENSIONS[kind].test(path)) return kind
  }
  return null
}

const assetItems = computed<AssetItem[]>(() => {
  const items: AssetItem[] = []
  for (const file of files.value) {
    const kind = assetKind(file.path)
    if (!kind) continue
    const segments = file.path.split('/')
    items.push({
      path: file.path,
      name: segments[segments.length - 1],
      kind,
    })
  }
  items.sort((a, b) => a.path.localeCompare(b.path))
  return items
})

const filteredAssets = computed(() => {
  const query = assetQuery.value.trim().toLowerCase()
  return assetItems.value.filter((asset) => {
    if (assetFilter.value !== 'all' && asset.kind !== assetFilter.value) {
      return false
    }
    return !query || asset.path.toLowerCase().includes(query)
  })
})

interface TreeRow {
  type: 'dir' | 'file'
  name: string
  path: string
  depth: number
  size: number
}

interface OpenFileTab {
  path: string
  content: string
  error: string
  loading: boolean
  version: number
  preview: boolean
}

interface FileEntry {
  name: string
  path: string
  size: number
}

interface DirNode {
  name: string
  path: string
  dirs: Map<string, DirNode>
  files: FileEntry[]
}

const previewUrl = computed(() => projectPreviewUrl(props.projectId, props.revision))

const overviewCards = [
  { title: '线上应用版本', description: '选择要上线的版本', icon: 'rocket' },
  { title: '已连接的域名', description: '设置主 URL 和自定义域名', icon: 'globe' },
  { title: 'SEO 与社媒', description: '改善你的应用在搜索和社媒中的展示', icon: 'search' },
  { title: 'Google Ads', description: '为活动启用转化跟踪', icon: 'trend' },
  { title: '生产资源', description: '连接数据库、存储和密钥', icon: 'layers' },
  { title: '推广素材', description: '为营销活动和渠道生成资源', icon: 'image' },
] as const

const projectDescription = computed(() => {
  if (html.value) {
    const page = new DOMParser().parseFromString(html.value, 'text/html')
    const meta = page
      .querySelector('meta[name="description"]')
      ?.getAttribute('content')
      ?.trim()
    if (meta) return meta
  }
  return '由 MetaDream 生成的项目，可随时在预览中查看当前效果。'
})

async function ensureHtml() {
  if (status.value !== 'ready') return
  const key = `${props.projectId}:${props.revision}`
  if (htmlKey === key && html.value) return

  const version = ++htmlVersion
  htmlLoading.value = true
  htmlError.value = ''
  try {
    const response = await fetch(previewUrl.value, { cache: 'no-store' })
    if (!response.ok) throw new Error(`读取页面源码失败（${response.status}）`)
    const text = await response.text()
    if (version === htmlVersion) {
      html.value = text
      htmlKey = key
    }
  } catch (err) {
    if (version === htmlVersion) {
      htmlError.value = err instanceof Error ? err.message : '读取页面源码失败。'
    }
  } finally {
    if (version === htmlVersion) htmlLoading.value = false
  }
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    copied.value = false
  }
}

const treeRows = computed<TreeRow[]>(() => {
  const root: DirNode = { name: '', path: '', dirs: new Map(), files: [] }

  for (const file of files.value) {
    const parts = file.path.split('/')
    let node = root
    parts.slice(0, -1).forEach((part, index) => {
      const path = parts.slice(0, index + 1).join('/')
      let child = node.dirs.get(part)
      if (!child) {
        child = { name: part, path, dirs: new Map(), files: [] }
        node.dirs.set(part, child)
      }
      node = child
    })
    node.files.push({
      name: parts[parts.length - 1],
      path: file.path,
      size: file.size,
    })
  }

  const rows: TreeRow[] = []
  const walk = (node: DirNode, depth: number) => {
    const dirs = Array.from(node.dirs.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    )
    for (const dir of dirs) {
      rows.push({ type: 'dir', name: dir.name, path: dir.path, depth, size: 0 })
      if (!collapsed.value.has(dir.path)) walk(dir, depth + 1)
    }
    const entries = [...node.files].sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      rows.push({
        type: 'file',
        name: entry.name,
        path: entry.path,
        depth,
        size: entry.size,
      })
    }
  }
  walk(root, 0)
  return rows
})

const activeTab = computed(
  () => tabs.value.find((tab) => tab.path === activePath.value) ?? null,
)
const activeTabIsImage = computed(
  () => !!activeTab.value && IMAGE_EXTENSIONS.test(activeTab.value.path),
)
const activeTabIsVideo = computed(
  () => !!activeTab.value && ASSET_EXTENSIONS.video.test(activeTab.value.path),
)
const activeTabIsAudio = computed(
  () => !!activeTab.value && ASSET_EXTENSIONS.audio.test(activeTab.value.path),
)

// 记录浏览器无法解码的媒体文件，给出可操作的提示（例如 HEVC / H.265）。
const mediaErrorPath = ref('')

function onMediaError(path: string) {
  mediaErrorPath.value = path
}

const LANGUAGE_PATTERNS: Array<[RegExp, string]> = [
  [/\.(html?|vue)$/i, 'xml'],
  [/\.css$/i, 'css'],
  [/\.(js|mjs|cjs|jsx)$/i, 'javascript'],
  [/\.(ts|tsx)$/i, 'typescript'],
  [/\.json$/i, 'json'],
  [/\.md$/i, 'markdown'],
  [/\.(sh|bash)$/i, 'bash'],
  [/\.py$/i, 'python'],
  [/\.ya?ml$/i, 'yaml'],
]

const highlightedCode = computed(() => {
  const tab = activeTab.value
  if (!tab || !tab.content) return ''
  const language = LANGUAGE_PATTERNS.find(([pattern]) => pattern.test(tab.path))?.[1]
  if (!language) return escapeHtml(tab.content)
  try {
    return hljs.highlight(tab.content, { language }).value
  } catch {
    return escapeHtml(tab.content)
  }
})

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function tabName(path: string): string {
  const segments = path.split('/')
  return segments[segments.length - 1]
}

function fileUrl(path: string): string {
  return projectFileUrl(props.projectId, path, props.revision)
}

function formatSize(size: number): string {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

function fileIcon(name: string): 'image' | 'code' | 'template' {
  if (/\.(png|jpe?g|gif|webp|ico|bmp|avif|svg)$/i.test(name)) return 'image'
  if (TEXT_EXTENSIONS.test(name)) return 'code'
  return 'template'
}

async function loadTab(tab: OpenFileTab) {
  const version = ++fileVersion
  tab.version = version
  tab.content = ''
  tab.error = ''

  if (
    IMAGE_EXTENSIONS.test(tab.path) ||
    ASSET_EXTENSIONS.video.test(tab.path) ||
    ASSET_EXTENSIONS.audio.test(tab.path)
  ) {
    return
  }

  const record = files.value.find((file) => file.path === tab.path)
  if (record && record.size > MAX_TEXT_PREVIEW) {
    tab.error = '文件超过 512KB，暂不支持在页面内预览。'
    return
  }

  tab.loading = true
  try {
    const response = await fetch(fileUrl(tab.path), { cache: 'no-store' })
    if (!response.ok) throw new Error(`读取文件失败（${response.status}）`)
    const contentType = response.headers.get('content-type') ?? ''
    if (
      !TEXT_EXTENSIONS.test(tab.path) &&
      !/text\/|json|javascript|xml/i.test(contentType)
    ) {
      if (tab.version === version) {
        tab.error = '该文件不是文本文件，暂不支持预览。'
      }
      return
    }
    const text = await response.text()
    if (tab.version === version) tab.content = text
  } catch (err) {
    if (tab.version === version) {
      tab.error = err instanceof Error ? err.message : '读取文件失败。'
    }
  } finally {
    if (tab.version === version) tab.loading = false
  }
}

function openFile(path: string, mode: 'preview' | 'pin' = 'pin') {
  focusedPath.value = path
  const existing = tabs.value.find((tab) => tab.path === path)
  if (existing) {
    activePath.value = path
    if (mode === 'pin') existing.preview = false
    if (!existing.content && !existing.error && !existing.loading) {
      void loadTab(existing)
    }
    return
  }

  if (mode === 'preview') {
    const previewTab = tabs.value.find((tab) => tab.preview)
    if (previewTab) {
      previewTab.path = path
      previewTab.content = ''
      previewTab.error = ''
      previewTab.loading = false
      activePath.value = path
      void loadTab(previewTab)
      return
    }
  }

  const tab: OpenFileTab = {
    path,
    content: '',
    error: '',
    loading: false,
    version: 0,
    preview: mode === 'preview',
  }
  tabs.value = [...tabs.value, tab]
  activePath.value = path
  const stored = tabs.value.find((item) => item.path === path)
  if (stored) void loadTab(stored)
}

function activateTab(path: string) {
  activePath.value = path
  focusedPath.value = path
  const tab = tabs.value.find((item) => item.path === path)
  if (tab && !tab.content && !tab.error && !tab.loading) void loadTab(tab)
}

function closeTab(path: string) {
  const index = tabs.value.findIndex((tab) => tab.path === path)
  if (index < 0) return
  tabs.value = tabs.value.filter((tab) => tab.path !== path)
  if (activePath.value !== path) return
  const next = tabs.value[index] ?? tabs.value[index - 1] ?? null
  activePath.value = next?.path ?? ''
  focusedPath.value = activePath.value
}

async function loadFiles() {
  const version = ++filesVersion
  filesLoading.value = true
  filesError.value = ''
  try {
    const list = await fetchProjectFiles(props.projectId)
    if (version !== filesVersion) return

    files.value = list
    filesKey = `${props.projectId}:${props.revision}`
    if (focusedPath.value && !list.some((file) => file.path === focusedPath.value)) {
      focusedPath.value = ''
    }
  } catch (err) {
    if (version === filesVersion) {
      filesError.value = err instanceof Error ? err.message : '文件列表加载失败。'
    }
  } finally {
    if (version === filesVersion) filesLoading.value = false
  }
}

function ensureFiles() {
  const key = `${props.projectId}:${props.revision}`
  if (filesKey === key && files.value.length) return
  void loadFiles()
}

function onRowClick(row: TreeRow) {
  if (row.type === 'dir') {
    const next = new Set(collapsed.value)
    if (next.has(row.path)) next.delete(row.path)
    else next.add(row.path)
    collapsed.value = next
    return
  }
  openFile(row.path, 'preview')
}

function onRowDblclick(row: TreeRow) {
  if (row.type === 'file') openFile(row.path, 'pin')
}

async function copyActive() {
  const tab = activeTab.value
  if (tab?.content) await copyText(tab.content)
}

watch(
  () => [props.projectId, props.revision] as const,
  async ([projectId]) => {
    const version = ++checkVersion
    error.value = ''
    html.value = ''
    htmlKey = ''
    htmlError.value = ''
    files.value = []
    filesKey = ''
    filesError.value = ''
    collapsed.value = new Set()
    focusedPath.value = ''
    filesVersion += 1
    fileVersion += 1

    if (tabsProjectId !== projectId) {
      tabsProjectId = projectId
      tabs.value = []
      activePath.value = ''
    } else {
      tabs.value.forEach((tab) => {
        tab.content = ''
        tab.error = ''
        tab.loading = false
      })
      const active = tabs.value.find((tab) => tab.path === activePath.value)
      if (active) void loadTab(active)
    }

    if (props.view === 'code' || props.view === 'assets') void ensureFiles()

    if (!projectId) {
      status.value = 'empty'
      return
    }

    status.value = 'checking'
    try {
      const available = await checkProjectPreview(projectId)
      if (version === checkVersion) {
        status.value = available ? 'ready' : 'empty'
        if (available && props.view !== 'preview') void ensureHtml()      }
    } catch (err) {
      if (version === checkVersion) {
        error.value = err instanceof Error ? err.message : '预览加载失败，请稍后重试。'
        status.value = 'error'
      }
    }
  },
  { immediate: true },
)

watch(
  () => props.view,
  (value) => {
    if (value === 'overview') void ensureHtml()
    if (value === 'code' || value === 'assets') ensureFiles()
  },
)

watch(activePath, () => {
  mediaErrorPath.value = ''
})

onBeforeUnmount(() => {
  if (copiedTimer) clearTimeout(copiedTimer)
})
</script>

<template>
  <section class="preview-pane" aria-label="HTML 页面预览">
    <header class="preview-pane__toolbar">
      <div v-if="view === 'preview'" class="preview-tools">
        <button
          class="preview-tools__item preview-tools__item--icon"
          type="button"
          :title="deviceLabel"
          :aria-label="deviceLabel"
          :aria-pressed="device === 'mobile'"
          @click="device = device === 'desktop' ? 'mobile' : 'desktop'"
        >
          <ProfileIcon
            :name="device === 'desktop' ? 'monitor' : 'smartphone'"
            :size="16"
          />
        </button>
        <a
          v-if="status === 'ready'"
          class="preview-tools__item preview-tools__item--icon"
          :href="previewUrl"
          target="_blank"
          rel="noopener noreferrer"
          title="在新窗口打开"
          aria-label="在新窗口打开预览"
        >
          <ProfileIcon name="external-link" :size="16" />
        </a>
        <button
          class="preview-tools__item preview-tools__item--icon"
          type="button"
          :disabled="status === 'checking'"
          title="刷新"
          aria-label="刷新预览"
          @click="emit('refresh')"
        >
          <ProfileIcon name="refresh" :size="16" />
        </button>
      </div>

      <div v-else class="preview-pane__label">
        <ProfileIcon name="code" :size="20" />
        <span>页面预览</span>
        <i></i>
        <small>index.html</small>
      </div>
      <div v-if="view !== 'preview'" class="preview-pane__actions">
        <button
          type="button"
          :disabled="status === 'checking'"
          @click="emit('refresh')"
        >
          刷新
        </button>
        <a
          v-if="status === 'ready'"
          :href="previewUrl"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="在新窗口打开预览"
        >
          <ProfileIcon name="arrow-up-right" :size="18" />
          新窗口
        </a>
      </div>
    </header>

    <div
      class="preview-pane__body"
      :class="{
        'preview-pane__body--panel': view !== 'preview',
        'preview-pane__body--mobile': view === 'preview' && device === 'mobile',
      }"
      :aria-busy="status === 'checking' || htmlLoading"
    >
      <template v-if="view === 'preview'">
        <div
          v-if="status === 'ready'"
          class="preview-stage"
          :class="{ 'preview-stage--mobile': device === 'mobile' }"
        >
          <div class="preview-stage__device">
            <iframe
              :key="previewUrl"
              :src="previewUrl"
              title="项目 HTML 预览"
              class="preview-pane__frame"
              sandbox="allow-scripts allow-forms"
            ></iframe>
            <span v-if="device === 'mobile'" class="preview-stage__notch"></span>
          </div>
        </div>

        <div v-else class="preview-pane__state">
          <template v-if="status === 'checking'">
            <span class="preview-pane__loader"></span>
            <h2>正在检查页面</h2>
            <p>读取项目 workspace 中的 HTML 文件…</p>
          </template>
          <template v-else-if="status === 'empty'">
            <span class="preview-pane__icon"><ProfileIcon name="code" :size="26" /></span>
            <h2>还没有可预览的页面</h2>
            <p>在左侧描述你的需求，生成 index.html 后会显示在这里。</p>
            <button type="button" @click="emit('refresh')">重新检查</button>
          </template>
          <template v-else>
            <span class="preview-pane__icon preview-pane__icon--error">
              <ProfileIcon name="code" :size="26" />
            </span>
            <h2>预览暂时不可用</h2>
            <p>{{ error }}</p>
            <button type="button" @click="emit('refresh')">重试</button>
          </template>
        </div>
      </template>

      <template v-else-if="view === 'overview'">
        <div class="overview">
          <header class="overview__head">
            <span class="overview__logo">
              <ProfileIcon name="grid" :size="26" />
            </span>
            <div class="overview__identity">
              <h2>{{ projectName }}</h2>
              <p>{{ projectDescription }}</p>
            </div>
          </header>

          <div class="overview__body">
            <section class="overview__publish">
              <h3>发布你的应用</h3>
              <p>
                发布会使你的项目上线并解锁分享工具。上线后你仍然可以继续编辑，当前可先在新窗口中查看最终效果。
              </p>
              <a
                class="overview__publish-button"
                :href="previewUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                发布应用
              </a>
            </section>

            <div class="overview__grid">
              <article
                v-for="card in overviewCards"
                :key="card.title"
                class="overview__card"
              >
                <span class="overview__card-icon">
                  <ProfileIcon :name="card.icon" :size="23" />
                </span>
                <h4>{{ card.title }}</h4>
                <p>{{ card.description }}</p>
              </article>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="view === 'code'">
        <div class="code-view">
          <aside class="code-view__files">
            <div class="code-view__files-head">
              <span>项目文件</span>
              <button type="button" @click="loadFiles">刷新</button>
            </div>
            <div v-if="filesLoading" class="code-view__files-state">正在加载文件…</div>
            <div
              v-else-if="filesError"
              class="code-view__files-state code-view__files-state--error"
            >
              {{ filesError }}
            </div>
            <div v-else-if="!treeRows.length" class="code-view__files-state">
              暂无文件
            </div>
            <div v-else class="code-view__tree">
              <button
                v-for="row in treeRows"
                :key="row.path"
                class="code-view__row"
                :class="{
                  'is-active': row.type === 'file' && row.path === focusedPath,
                  'is-dir': row.type === 'dir',
                }"
                type="button"
                :style="{ paddingLeft: `${10 + row.depth * 14}px` }"
                @click="onRowClick(row)"
                @dblclick="onRowDblclick(row)"
              >
                <ProfileIcon
                  :name="
                    row.type === 'dir'
                      ? collapsed.has(row.path)
                        ? 'chevron-right'
                        : 'chevron-down'
                      : fileIcon(row.name)
                  "
                  :size="16"
                />
                <span>{{ row.name }}</span>
                <small v-if="row.type === 'file'">{{ formatSize(row.size) }}</small>
              </button>
            </div>
          </aside>

          <div class="code-view__editor">
            <div class="code-view__tabs" role="tablist" aria-label="已打开的文件">
              <button
                v-for="tab in tabs"
                :key="tab.path"
                class="code-view__tab"
                :class="{
                  'is-active': tab.path === activePath,
                  'is-preview': tab.preview,
                }"
                type="button"
                role="tab"
                :aria-selected="tab.path === activePath ? 'true' : 'false'"
                :title="tab.path"
                @click="activateTab(tab.path)"
              >
                <ProfileIcon :name="fileIcon(tabName(tab.path))" :size="15" />
                <span class="code-view__tab-name">{{ tabName(tab.path) }}</span>
                <span
                  v-if="tab.path === activePath"
                  class="code-view__tab-close"
                  role="button"
                  aria-label="关闭文件"
                  @click.stop="closeTab(tab.path)"
                >
                  ×
                </span>
              </button>
              <button
                v-if="activeTab?.content"
                class="code-view__copy"
                type="button"
                @click="copyActive"
              >
                {{ copied ? '已复制' : '复制代码' }}
              </button>
            </div>

            <div v-if="activeTab" class="code-view__editor-body">
              <div v-if="activeTab.loading" class="code-view__hint">正在读取文件…</div>
              <div v-else-if="activeTab.error" class="code-view__hint">
                {{ activeTab.error }}
              </div>
              <img
                v-else-if="activeTabIsImage"
                class="code-view__image"
                :src="fileUrl(activeTab.path)"
                :alt="activeTab.path"
              />
              <template v-else-if="activeTabIsVideo || activeTabIsAudio">
                <video
                  v-if="activeTabIsVideo"
                  class="code-view__media"
                  :src="fileUrl(activeTab.path)"
                  controls
                  playsinline
                  preload="metadata"
                  @error="onMediaError(activeTab.path)"
                ></video>
                <audio
                  v-else
                  class="code-view__audio"
                  :src="fileUrl(activeTab.path)"
                  controls
                  preload="metadata"
                  @error="onMediaError(activeTab.path)"
                ></audio>
                <p v-if="mediaErrorPath === activeTab.path" class="code-view__media-hint">
                  当前浏览器无法解码该媒体文件，可能使用了 HEVC / H.265 等不支持的编码。
                  转换为 H.264（视频）或 AAC（音频）后即可预览。
                </p>
              </template>
              <pre
                v-else-if="activeTab.content"
                class="code-view__pre"
              ><code v-html="highlightedCode"></code></pre>
              <div v-else class="code-view__hint">该文件为空。</div>
            </div>
            <div v-else class="code-view__hint code-view__hint--empty">
              单击左侧文件即可预览，双击可固定为标签页。
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="assets-view">
          <div class="assets-view__toolbar">
            <div class="assets-view__filters">
              <button
                v-for="filter in ASSET_FILTERS"
                :key="filter.key"
                type="button"
                class="assets-view__filter"
                :class="{ 'is-active': assetFilter === filter.key }"
                @click="assetFilter = filter.key"
              >
                {{ filter.label }}
              </button>
            </div>
            <label class="assets-view__search">
              <ProfileIcon name="search" :size="15" />
              <input v-model="assetQuery" type="search" placeholder="搜索素材" />
            </label>
          </div>

          <div v-if="filesLoading && !files.length" class="assets-view__state">
            正在读取素材…
          </div>
          <div v-else-if="filesError" class="assets-view__state">{{ filesError }}</div>
          <div v-else-if="!filteredAssets.length" class="assets-view__state">
            {{ assetQuery ? '没有匹配的素材。' : '该项目还没有图片、音频或视频资源。' }}
          </div>
          <div v-else class="assets-view__grid">
            <a
              v-for="asset in filteredAssets"
              :key="asset.path"
              class="assets-card"
              :href="fileUrl(asset.path)"
              target="_blank"
              rel="noopener noreferrer"
              :title="asset.path"
            >
              <div class="assets-card__preview">
                <img
                  v-if="asset.kind === 'image'"
                  :src="fileUrl(asset.path)"
                  :alt="asset.name"
                  loading="lazy"
                />
                <video
                  v-else-if="asset.kind === 'video'"
                  :src="fileUrl(asset.path)"
                  preload="metadata"
                  muted
                  playsinline
                  controls
                  @click.stop
                ></video>
                <span v-else class="assets-card__badge">
                  <ProfileIcon
                    :name="asset.kind === 'audio' ? 'music' : 'template'"
                    :size="26"
                  />
                </span>
              </div>
              <div class="assets-card__meta">
                <strong>{{ asset.name }}</strong>
                <small>来自此项目</small>
              </div>
            </a>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.preview-pane {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #1b1b1d;
}

.preview-pane__toolbar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 56px;
  padding: 0 16px;
  border-bottom: 1px solid var(--border);
}

.preview-pane__label,
.preview-pane__actions {
  display: flex;
  align-items: center;
}

.preview-pane__label {
  gap: 9px;
  min-width: 0;
  color: var(--muted);
}

.preview-pane__label > span {
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
}

.preview-pane__label i {
  width: 1px;
  height: 17px;
  margin: 0 3px;
  background: var(--border);
}

.preview-pane__label small {
  overflow: hidden;
  font-size: 12px;
  color: var(--faint);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview-pane__actions {
  flex: none;
  gap: 8px;
}

.preview-pane__actions button,
.preview-pane__actions a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 35px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 9px;
  font-size: 12px;
  color: var(--muted);
  transition: background 0.18s ease, color 0.18s ease;
}

.preview-pane__actions button:hover:not(:disabled),
.preview-pane__actions a:hover {
  background: var(--surface-2);
  color: var(--text);
}

.preview-pane__actions button:disabled {
  cursor: wait;
  opacity: 0.45;
}

.preview-tools {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.preview-tools__item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 31px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.preview-tools__item--icon {
  width: 31px;
  padding: 0;
}

.preview-tools__item:hover:not(:disabled) {
  border-color: var(--border-strong);
  background: var(--surface-2);
  color: var(--text);
}

.preview-tools__item:disabled {
  cursor: wait;
  opacity: 0.45;
}

.preview-pane__body {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: #fff;
}

.preview-pane__body--panel {
  overflow: auto;
  background: #161618;
}

.code-view {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr);
  height: 100%;
  min-height: 0;
  background: #131315;
}

.code-view__files {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--border);
  background: #161618;
}

.code-view__files-head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
  color: var(--muted);
}

.code-view__files-head button {
  padding: 4px 9px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 12px;
  color: var(--muted);
  transition: background 0.16s ease, color 0.16s ease;
}

.code-view__files-head button:hover {
  background: var(--surface-2);
  color: var(--text);
}

.code-view__files-state {
  padding: 14px 12px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--faint);
}

.code-view__files-state--error {
  color: #f0a6a6;
}

.code-view__tree {
  flex: 1;
  min-height: 0;
  padding: 6px;
  overflow: auto;
}

.code-view__row {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 34px;
  padding-right: 8px;
  border-radius: 6px;
  font-size: 13px;
  color: var(--muted);
  text-align: left;
  transition: background 0.16s ease, color 0.16s ease;
}

.code-view__row span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.code-view__row small {
  flex: none;
  margin-left: auto;
  font-size: 12px;
  color: var(--faint);
}

.code-view__row:hover {
  background: var(--surface-2);
  color: var(--text);
}

.code-view__row.is-dir {
  color: var(--text);
}

.code-view__row.is-active {
  background: rgba(66, 103, 255, 0.2);
  color: #dfe5ff;
}

.code-view__editor {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.code-view__hint {
  padding: 20px 16px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--faint);
}

.code-view__image {
  max-width: calc(100% - 32px);
  max-height: calc(100% - 48px);
  margin: 20px 16px;
  align-self: flex-start;
  border-radius: 8px;
  object-fit: contain;
  background: rgba(255, 255, 255, 0.04);
}

.code-view__media {
  max-width: calc(100% - 32px);
  max-height: calc(100% - 48px);
  margin: 20px 16px 0;
  align-self: flex-start;
  border-radius: 8px;
  background: #000;
  object-fit: contain;
}

.code-view__audio {
  width: calc(100% - 32px);
  max-width: 560px;
  margin: 20px 16px 0;
  align-self: flex-start;
}

.code-view__media-hint {
  margin: 10px 16px 20px;
  padding: 9px 12px;
  border: 1px solid rgba(251, 191, 36, 0.28);
  border-radius: 8px;
  background: rgba(251, 191, 36, 0.08);
  font-size: 12px;
  line-height: 1.7;
  color: #fcd34d;
}

.code-view__tabs {
  display: flex;
  flex: none;
  align-items: center;
  gap: 2px;
  min-height: 44px;
  padding: 6px 8px 0;
  overflow-x: auto;
  border-bottom: 1px solid var(--border);
  background: #161618;
  scrollbar-width: none;
}

.code-view__tabs::-webkit-scrollbar {
  display: none;
}

.code-view__tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 36px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 7px 7px 0 0;
  font-size: 13px;
  color: var(--faint);
  white-space: nowrap;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.code-view__tab:hover {
  background: var(--surface-2);
  color: var(--text);
}

.code-view__tab.is-active {
  border-color: rgba(107, 134, 255, 0.6);
  background: #131315;
  color: var(--text);
}

.code-view__tab.is-preview .code-view__tab-name {
  font-style: italic;
}

.code-view__tab-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-right: -4px;
  border-radius: 4px;
  font-size: 16px;
  line-height: 1;
  color: var(--faint);
  cursor: pointer;
}

.code-view__tab-close:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text);
}

.code-view__copy {
  flex: none;
  margin-left: auto;
  padding: 5px 10px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 12px;
  color: var(--muted);
  transition: background 0.16s ease, color 0.16s ease;
}

.code-view__copy:hover {
  background: var(--surface-2);
  color: var(--text);
}

.code-view__editor-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.code-view__hint--empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
}

.code-view__pre {
  flex: 1;
  min-height: 0;
  margin: 0;
  padding: 14px 16px;
  overflow: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 14px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.78);
  tab-size: 2;
  white-space: pre-wrap;
  word-break: break-word;
}

.overview {
  min-height: 100%;
  padding: 29px 31px 36px;
  background: #131315;
}

.overview__head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  max-width: 1274px;
  margin: 0 auto;
}

.overview__logo {
  display: grid;
  flex: none;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--surface-2);
  color: var(--muted);
}

.overview__identity {
  min-width: 0;
}

.overview__identity h2 {
  font-size: 23px;
  font-weight: 600;
  color: var(--text);
}

.overview__identity p {
  margin-top: 5px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--faint);
}

.overview__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  gap: 21px;
  max-width: 1274px;
  margin: 29px auto 0;
}

.overview__publish {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 16px;
  padding: 42px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--surface);
}

.overview__publish h3 {
  font-size: 32px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text);
}

.overview__publish p {
  max-width: 416px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--faint);
}

.overview__publish-button {
  margin-top: 5px;
  padding: 10px 21px;
  border-radius: 10px;
  background: #f4f4f5;
  font-size: 14px;
  font-weight: 600;
  color: #161618;
  transition: background 0.16s ease;
}

.overview__publish-button:hover {
  background: #fff;
}

.overview__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.overview__card {
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
}

.overview__card-icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--muted);
}

.overview__card h4 {
  margin-top: 13px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text);
}

.overview__card p {
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--faint);
}

@media (max-width: 1180px) {
  .overview__body {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 720px) {
  .overview {
    padding: 16px;
  }

  .overview__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.assets-view {
  min-height: 100%;
  padding: 16px;
  background: #131315;
}

.assets-view__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.assets-view__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.assets-view__filter {
  height: 30px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: transparent;
  font-size: 11px;
  color: var(--muted);
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.assets-view__filter:hover {
  border-color: var(--border-strong);
  color: var(--text);
}

.assets-view__filter.is-active {
  border-color: transparent;
  background: #e9e9ec;
  color: #17171a;
  font-weight: 600;
}

.assets-view__search {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 180px;
  height: 30px;
  margin-left: auto;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--faint);
}

.assets-view__search input {
  width: 100%;
  min-width: 0;
  border: 0;
  background: transparent;
  font-size: 11px;
  color: var(--text);
  outline: none;
}

.assets-view__search input::placeholder {
  color: var(--faint);
}

.assets-view__state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  font-size: 12px;
  color: var(--faint);
}

.assets-view__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 14px;
}

.assets-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 11px;
  background: var(--surface);
  transition: border-color 0.16s ease, transform 0.16s ease;
}

.assets-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-1px);
}

.assets-card__preview {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #232326;
  color: var(--faint);
}

.assets-card__preview img,
.assets-card__preview video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.assets-card__badge {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 1px solid var(--border);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.04);
}

.assets-card__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 9px 11px 11px;
}

.assets-card__meta strong {
  overflow: hidden;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.assets-card__meta small {
  font-size: 9.5px;
  color: var(--faint);
}

@media (max-width: 720px) {
  .assets-view__search {
    width: 100%;
    margin-left: 0;
  }
}

.preview-pane__frame {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}

.preview-pane__body--mobile {
  background: #0e0e10;
}

.preview-stage {
  width: 100%;
  height: 100%;
}

.preview-stage__device {
  position: relative;
  width: 100%;
  height: 100%;
}

.preview-stage--mobile {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.preview-stage--mobile .preview-stage__device {
  width: min(390px, 100%);
  height: 100%;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 46px;
  background: #0b0b0d;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.55),
    0 0 0 1px rgba(0, 0, 0, 0.6);
}

/* 手机侧边按键 */
.preview-stage--mobile .preview-stage__device::before,
.preview-stage--mobile .preview-stage__device::after {
  content: '';
  position: absolute;
  width: 3px;
  border-radius: 999px;
  background: #2c2c30;
}

.preview-stage--mobile .preview-stage__device::before {
  top: 24%;
  right: -4px;
  height: 62px;
}

.preview-stage--mobile .preview-stage__device::after {
  top: 20%;
  left: -4px;
  height: 36px;
}

.preview-stage--mobile .preview-pane__frame {
  width: 100%;
  height: 100%;
  border-radius: 36px;
}

/* 灵动岛 */
.preview-stage__notch {
  position: absolute;
  top: 18px;
  left: 50%;
  width: 86px;
  height: 22px;
  border-radius: 999px;
  background: #000;
  transform: translateX(-50%);
  pointer-events: none;
}

.preview-pane__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 300px;
  padding: 30px;
  background:
    radial-gradient(circle at 50% 35%, rgba(66, 103, 255, 0.09), transparent 34%),
    #171719;
  text-align: center;
}

.preview-pane__state h2 {
  margin-top: 15px;
  font-size: 16px;
  font-weight: 500;
  color: var(--text);
}

.preview-pane__state p {
  max-width: 340px;
  margin-top: 8px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--faint);
}

.preview-pane__state button {
  margin-top: 18px;
  padding: 7px 14px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--surface);
  font-size: 10px;
  color: var(--text);
}

.preview-pane__icon {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border: 1px solid var(--border);
  border-radius: 15px;
  background: var(--surface);
  color: var(--accent-bright);
}

.preview-pane__icon--error {
  color: #fca5a5;
}

.preview-pane__loader {
  width: 28px;
  height: 28px;
  border: 2px solid var(--surface-2);
  border-top-color: var(--accent-bright);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .preview-pane__loader {
    animation: none;
  }
}
</style>

<style>
/* highlight.js token colors */
.code-view__pre .hljs-comment,
.code-view__pre .hljs-quote {
  color: #6a9955;
}

.code-view__pre .hljs-keyword,
.code-view__pre .hljs-selector-tag,
.code-view__pre .hljs-literal,
.code-view__pre .hljs-meta {
  color: #c586c0;
}

.code-view__pre .hljs-string,
.code-view__pre .hljs-attr,
.code-view__pre .hljs-template-tag,
.code-view__pre .hljs-template-variable {
  color: #ce9178;
}

.code-view__pre .hljs-number,
.code-view__pre .hljs-symbol {
  color: #b5cea8;
}

.code-view__pre .hljs-title,
.code-view__pre .hljs-title.function_,
.code-view__pre .hljs-section {
  color: #dcdcaa;
}

.code-view__pre .hljs-built_in,
.code-view__pre .hljs-type,
.code-view__pre .hljs-class .hljs-title {
  color: #4ec9b0;
}

.code-view__pre .hljs-name,
.code-view__pre .hljs-variable,
.code-view__pre .hljs-params,
.code-view__pre .hljs-property {
  color: #9cdcfe;
}

.code-view__pre .hljs-tag {
  color: #808080;
}

.code-view__pre .hljs-selector-class,
.code-view__pre .hljs-selector-id,
.code-view__pre .hljs-selector-attr {
  color: #d7ba7d;
}

.code-view__pre .hljs-addition {
  color: #b5cea8;
}

.code-view__pre .hljs-deletion {
  color: #f48771;
}
</style>
