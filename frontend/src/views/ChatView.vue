<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProfileIcon from '../components/profile/ProfileIcon.vue'
import ChatPanel from '../components/chat/ChatPanel.vue'
import PreviewPane from '../components/chat/PreviewPane.vue'
import PreviewViewTabs from '../components/chat/PreviewViewTabs.vue'
import type { PreviewView } from '../components/chat/previewViews'
import {
  fetchProjectDetail,
  resumeChatStream,
  sendChatMessage,
  uploadProjectImage,
  deleteProjectImage,
  type ProjectDetail,
  type UploadResult,
} from '../api/chat'

const route = useRoute()
const router = useRouter()
const detail = ref<ProjectDetail | null>(null)
const draft = ref('')
const loading = ref(false)
const sending = ref(false)
const loadError = ref('')
const sendError = ref('')
const streamReasoning = ref('')
const streamContent = ref('')
const streamUser = ref('')
const pendingImages = ref<UploadResult[]>([])
const uploadingImages = ref(0)
const sendingImages = ref<string[]>([])
const previewView = ref<PreviewView>('preview')
const previewRevision = ref(0)
let loadVersion = 0

const workspaceRef = ref<HTMLElement | null>(null)
const chatWidth = ref(320)
const chatWidthLimit = ref(720)
const resizing = ref(false)
const MIN_CHAT_WIDTH = 260
const MAX_CHAT_WIDTH = 720
const MIN_PREVIEW_WIDTH = 360
const RESIZER_WIDTH = 8
const WORKSPACE_PADDING = 16
let dragStartX = 0
let dragStartWidth = 320
let dragPointerId: number | null = null

function updateChatWidthLimit() {
  const workspaceWidth = workspaceRef.value?.clientWidth ?? window.innerWidth
  chatWidthLimit.value = Math.max(
    MIN_CHAT_WIDTH,
    Math.min(
      MAX_CHAT_WIDTH,
      workspaceWidth - WORKSPACE_PADDING - RESIZER_WIDTH - MIN_PREVIEW_WIDTH,
    ),
  )
  chatWidth.value = Math.min(chatWidth.value, chatWidthLimit.value)
}

function startResize(event: PointerEvent) {
  if (event.button !== 0) return
  event.preventDefault()
  updateChatWidthLimit()
  resizing.value = true
  dragStartX = event.clientX
  dragStartWidth = chatWidth.value
  dragPointerId = event.pointerId
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'
}

function resizeChat(event: PointerEvent) {
  if (!resizing.value || event.pointerId !== dragPointerId) return
  const nextWidth = dragStartWidth + event.clientX - dragStartX
  chatWidth.value = Math.round(
    Math.max(MIN_CHAT_WIDTH, Math.min(chatWidthLimit.value, nextWidth)),
  )
}

function stopResize(event?: PointerEvent) {
  if (event && dragPointerId !== null && event.pointerId !== dragPointerId) return
  resizing.value = false
  dragPointerId = null
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
}

function onResizerKeydown(event: KeyboardEvent) {
  updateChatWidthLimit()
  if (event.key === 'Home') {
    chatWidth.value = MIN_CHAT_WIDTH
  } else if (event.key === 'End') {
    chatWidth.value = chatWidthLimit.value
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const delta = event.key === 'ArrowLeft' ? -16 : 16
    chatWidth.value = Math.max(
      MIN_CHAT_WIDTH,
      Math.min(chatWidthLimit.value, chatWidth.value + delta),
    )
  } else {
    return
  }
  event.preventDefault()
}

onMounted(() => {
  updateChatWidthLimit()
  window.addEventListener('resize', updateChatWidthLimit)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateChatWidthLimit)
  stopResize()
})

const projectId = computed(() => {
  const value = route.params.project_id
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '')
})

async function loadProject(id: string): Promise<boolean> {
  const version = ++loadVersion
  loading.value = true
  loadError.value = ''
  let shouldResume = false

  try {
    const result = await fetchProjectDetail(id)
    if (version === loadVersion) {
      detail.value = result
      shouldResume = Boolean(result.generating)
    }
  } catch (error) {
    if (version === loadVersion) {
      loadError.value = error instanceof Error ? error.message : '项目加载失败，请稍后重试。'
    }
  } finally {
    if (version === loadVersion) loading.value = false
  }

  // 刷新后若后端仍在生成，重新订阅输出，避免刷新导致任务中断
  if (shouldResume && version === loadVersion && id === projectId.value) {
    await resumeGeneration(id)
    return true
  }
  return false
}

async function resumeGeneration(id: string) {
  if (sending.value || loading.value) return

  sending.value = true
  sendError.value = ''
  streamReasoning.value = ''
  streamContent.value = ''
  streamUser.value = ''
  sendingImages.value = []

  try {
    await resumeChatStream(id, 0, {
      onReasoning: (chunk) => {
        if (id === projectId.value) streamReasoning.value += chunk
      },
      onContent: (chunk) => {
        if (id === projectId.value) streamContent.value += chunk
      },
    })
    if (id !== projectId.value) return

    previewRevision.value++

    try {
      const updated = await fetchProjectDetail(id)
      if (id === projectId.value) detail.value = updated
    } catch {
      if (id === projectId.value) {
        sendError.value = '生成已完成，但最新对话加载失败，请刷新对话。'
      }
    }
  } catch (error) {
    if (id === projectId.value) {
      sendError.value =
        error instanceof Error ? error.message : '继续获取生成结果失败，请刷新重试。'
    }
  } finally {
    if (id === projectId.value) {
      sending.value = false
      streamReasoning.value = ''
      streamContent.value = ''
      streamUser.value = ''
    }
  }
}

async function startInitialMessage(id: string) {
  if (
    id !== projectId.value ||
    loading.value ||
    loadError.value ||
    sending.value ||
    route.query.autostart !== '1' ||
    typeof route.query.prompt !== 'string'
  ) {
    return
  }

  const message = route.query.prompt.trim()
  const query = { ...route.query }
  delete query.prompt
  delete query.autostart
  void router.replace({ query })
  if (!message) return

  draft.value = message
  await submitMessage()
}

watch(
  projectId,
  async (id) => {
    detail.value = null
    draft.value = ''
    sending.value = false
    sendError.value = ''
    streamReasoning.value = ''
    streamContent.value = ''
    streamUser.value = ''
    pendingImages.value = []
    uploadingImages.value = 0
    sendingImages.value = []
    previewView.value = 'preview'
    previewRevision.value = 0

    if (id) {
      const resumed = await loadProject(id)
      if (!resumed) await startInitialMessage(id)
    } else {
      loadVersion++
      loading.value = false
      loadError.value = '无效的项目 ID。'
    }
  },
  { immediate: true },
)

async function retryLoad() {
  sendError.value = ''
  const id = projectId.value
  if (id) {
    const resumed = await loadProject(id)
    if (!resumed) await startInitialMessage(id)
  }
}

async function onPasteImages(files: File[]) {
  const id = projectId.value
  if (!id || !files.length) return
  if (pendingImages.value.length + files.length > 6) {
    sendError.value = '最多添加 6 张图片'
    return
  }

  uploadingImages.value += files.length
  try {
    const uploaded = await Promise.all(
      files.map((file) => uploadProjectImage(id, file)),
    )
    if (id === projectId.value) {
      pendingImages.value = [...pendingImages.value, ...uploaded]
    }
  } catch (error) {
    if (id === projectId.value) {
      sendError.value = error instanceof Error ? error.message : '图片上传失败，请重试。'
    }
  } finally {
    uploadingImages.value = Math.max(0, uploadingImages.value - files.length)
  }
}

function removePendingImage(path: string) {
  if (sending.value || uploadingImages.value > 0) return
  pendingImages.value = pendingImages.value.filter((image) => image.path !== path)
  void deleteProjectImage(projectId.value, path).catch(() => {})
}

async function chooseOption(option: string) {
  if (sending.value || loading.value || loadError.value) return
  await submitMessage(option)
}

async function submitMessage(messageOverride?: string) {
  const id = projectId.value
  const isOption = typeof messageOverride === 'string'
  const message = (messageOverride ?? draft.value).trim()
  if (
    !id ||
    !message ||
    sending.value ||
    loading.value ||
    loadError.value ||
    uploadingImages.value > 0
  ) {
    return
  }

  const images = isOption ? [] : pendingImages.value.map((image) => image.path)

  sending.value = true
  sendError.value = ''
  streamReasoning.value = ''
  streamContent.value = ''
  streamUser.value = message
  sendingImages.value = images

  try {
    await sendChatMessage(
      message,
      id,
      {
        onReasoning: (chunk) => {
          if (id === projectId.value) streamReasoning.value += chunk
        },
        onContent: (chunk) => {
          if (id === projectId.value) streamContent.value += chunk
        },
      },
      images,
    )
    if (id !== projectId.value) return

    if (!isOption) {
      draft.value = ''
      pendingImages.value = []
    }
    previewRevision.value++

    try {
      const updated = await fetchProjectDetail(id)
      if (id === projectId.value) detail.value = updated
    } catch {
      if (id === projectId.value) {
        sendError.value = '消息已发送，但最新对话加载失败，请刷新对话。'
      }
    }
  } catch (error) {
    if (id === projectId.value) {
      sendError.value = error instanceof Error ? error.message : '发送失败，请稍后重试。'
    }
  } finally {
    if (id === projectId.value) {
      sending.value = false
      streamReasoning.value = ''
      streamContent.value = ''
      streamUser.value = ''
      sendingImages.value = []
    }
  }
}
</script>

<template>
  <div class="chat-view">
    <header class="chat-view__header" :style="{ '--chat-width': `${chatWidth}px` }">
      <div class="chat-view__identity">
        <RouterLink class="chat-view__back" to="/projects" aria-label="返回项目列表">
          <ProfileIcon name="arrow-left" :size="17" />
        </RouterLink>
        <span class="chat-view__divider"></span>
        <div class="chat-view__title">
          <h1>{{ detail?.name ?? '项目对话' }}</h1>
          <p>{{ loading ? '正在加载项目…' : 'MetaDream 创作工作区' }}</p>
        </div>
      </div>
      <PreviewViewTabs v-model="previewView" class="chat-view__tabs" />
      <RouterLink class="chat-view__projects" to="/projects">全部项目</RouterLink>
    </header>

    <div
      ref="workspaceRef"
      class="chat-view__workspace"
      :style="{ '--chat-width': `${chatWidth}px` }"
    >
      <ChatPanel
        v-model="draft"
        :messages="detail?.messages ?? []"
        :project-id="projectId"
        :loading="loading"
        :sending="sending"
        :error="loadError"
        :send-error="sendError"
        :stream-reasoning="streamReasoning"
        :stream-content="streamContent"
        :stream-user="streamUser"
        :stream-user-images="sendingImages"
        :pending-images="pendingImages"
        :uploading-images="uploadingImages > 0"
        @submit="submitMessage"
        @retry="retryLoad"
        @choose="chooseOption"
        @paste-images="onPasteImages"
        @remove-image="removePendingImage"
      />
      <div
        class="chat-view__resizer"
        :class="{ 'is-resizing': resizing }"
        role="separator"
        aria-label="调整对话区与预览区宽度"
        aria-orientation="vertical"
        :aria-valuenow="chatWidth"
        :aria-valuemin="MIN_CHAT_WIDTH"
        :aria-valuemax="chatWidthLimit"
        tabindex="0"
        title="拖动调整对话区宽度，也可使用左右方向键"
        @pointerdown="startResize"
        @pointermove="resizeChat"
        @pointerup="stopResize"
        @pointercancel="stopResize"
        @lostpointercapture="stopResize"
        @keydown="onResizerKeydown"
      ></div>
      <PreviewPane
        :project-id="projectId"
        :project-name="detail?.name ?? '未命名项目'"
        :revision="previewRevision"
        :view="previewView"
        @refresh="previewRevision++"
      />
    </div>
  </div>
</template>

<style scoped>
.chat-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background: var(--bg-dark);
}

.chat-view__header {
  display: grid;
  flex: none;
  grid-template-columns: var(--chat-width, 320px) 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 0;
  min-height: 54px;
  padding: 0 8px;
  border-bottom: 1px solid var(--border);
  background: #141415;
}

.chat-view__identity {
  display: flex;
  grid-column: 1;
  align-items: center;
  gap: 11px;
  min-width: 0;
  padding-left: 8px;
}

.chat-view__tabs {
  grid-column: 3;
  justify-self: start;
}

.chat-view__back {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  color: var(--muted);
  transition: background 0.18s ease, color 0.18s ease;
}

.chat-view__back:hover {
  background: var(--surface-2);
  color: var(--text);
}

.chat-view__divider {
  width: 1px;
  height: 22px;
  background: var(--border);
}

.chat-view__title {
  min-width: 0;
}

.chat-view__title h1 {
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-view__title p {
  margin-top: 2px;
  font-size: 10px;
  color: var(--faint);
}

.chat-view__projects {
  flex: none;
  grid-column: 4;
  justify-self: end;
  margin-left: 16px;
  padding: 8px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 14px;
  color: var(--muted);
  transition: background 0.18s ease, color 0.18s ease;
}

.chat-view__projects:hover {
  background: var(--surface-2);
  color: var(--text);
}

.chat-view__workspace {
  display: grid;
  flex: 1;
  grid-template-columns: var(--chat-width, 320px) 8px minmax(0, 1fr);
  min-height: 0;
  padding: 8px;
}

.chat-view__resizer {
  position: relative;
  width: 8px;
  cursor: col-resize;
  outline: none;
  touch-action: none;
}

.chat-view__resizer::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 2px;
  width: 4px;
  height: 38px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  transform: translateY(-50%);
  transition: height 0.18s ease, background 0.18s ease;
}

.chat-view__resizer:hover::before,
.chat-view__resizer:focus-visible::before,
.chat-view__resizer.is-resizing::before {
  height: 64px;
  background: var(--accent-bright);
}

@media (max-width: 720px) {
  .chat-view {
    height: auto;
    min-height: 100vh;
    min-height: 100dvh;
    overflow: visible;
  }

  .chat-view__header {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    gap: 16px;
    padding: 0 16px;
  }

  .chat-view__identity {
    padding-left: 0;
  }

  .chat-view__projects {
    margin-left: auto;
  }

  .chat-view__workspace {
    flex: none;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(460px, 62vh) minmax(520px, 78vh);
    row-gap: 8px;
  }

  .chat-view__resizer {
    display: none;
  }
}

@media (max-width: 420px) {
  .chat-view__header {
    padding: 0 10px;
  }

  .chat-view__projects {
    display: none;
  }

  .chat-view__workspace {
    padding: 6px;
  }
}
</style>
