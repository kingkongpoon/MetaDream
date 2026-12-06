<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import ProfileIcon from '../profile/ProfileIcon.vue'
import { projectUploadUrl, type ChatMessage, type UploadResult } from '../../api/chat'

const props = withDefaults(
  defineProps<{
    modelValue: string
    messages: ChatMessage[]
    projectId: string
    loading: boolean
    sending: boolean
    error: string
    sendError?: string
    streamReasoning?: string
    streamContent?: string
    streamUser?: string
    streamUserImages?: string[]
    pendingImages?: UploadResult[]
    uploadingImages?: boolean
  }>(),
  {
    sendError: '',
    streamReasoning: '',
    streamContent: '',
    streamUser: '',
    streamUserImages: () => [],
    pendingImages: () => [],
    uploadingImages: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: []
  retry: []
  choose: [value: string]
  'paste-images': [files: File[]]
  'remove-image': [path: string]
}>()

const threadRef = ref<HTMLElement | null>(null)

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}

function onPaste(event: ClipboardEvent) {
  const items = event.clipboardData?.items
  if (!items) return

  const files = Array.from(items)
    .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
    .map((item) => item.getAsFile())
    .filter((file): file is File => Boolean(file))

  if (!files.length) return
  event.preventDefault()
  emit('paste-images', files)
}

function imageUrl(path: string): string {
  return projectUploadUrl(props.projectId, path)
}

function formatTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function renderMarkdown(content: string): string {
  const html = marked.parse(content, { gfm: true, breaks: true, async: false })
  return DOMPurify.sanitize(html)
}

function parseOptionList(raw: string): string[] {
  const trimmed = raw.trim()
  if (!trimmed) return []

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const data = JSON.parse(trimmed) as unknown
      const items = Array.isArray(data)
        ? data
        : typeof data === 'object' &&
            data !== null &&
            Array.isArray((data as { options?: unknown }).options)
          ? (data as { options: unknown[] }).options
          : []
      return items
        .map((item) => {
          if (typeof item === 'string') return item.trim()
          if (typeof item === 'object' && item !== null) {
            const record = item as { label?: unknown; value?: unknown; text?: unknown }
            const value = record.label ?? record.value ?? record.text
            return typeof value === 'string' ? value.trim() : ''
          }
          return ''
        })
        .filter(Boolean)
    } catch {
      return []
    }
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)、])\s*/, '').trim())
    .filter(Boolean)
}

function splitChoiceBlock(content: string): { text: string; options: string[] } {
  const complete = content.match(/```options[ \t]*\r?\n?([\s\S]*?)```/i)
  if (complete) {
    return {
      text: content.replace(complete[0], '').trim(),
      options: parseOptionList(complete[1] ?? ''),
    }
  }
  // 流式输出中 options 块尚未闭合时，先隐藏原始 JSON，避免闪烁
  const partial = content.search(/```options/i)
  if (partial >= 0) {
    return { text: content.slice(0, partial).trim(), options: [] }
  }
  return { text: content, options: [] }
}

const lastAssistantIndex = computed(() => {
  if (props.loading || props.sending) return -1
  const index = props.messages.length - 1
  return props.messages[index]?.role === 'assistant' ? index : -1
})

const renderedMessages = computed(() =>
  props.messages.map((message, index) => {
    const parsed =
      message.role === 'assistant'
        ? splitChoiceBlock(message.content)
        : { text: message.content, options: [] }
    return {
      ...message,
      html: renderMarkdown(parsed.text),
      options: index === lastAssistantIndex.value ? parsed.options : [],
    }
  }),
)

const renderedStreamUser = computed(() => renderMarkdown(props.streamUser))
const renderedStreamContent = computed(() =>
  renderMarkdown(splitChoiceBlock(props.streamContent).text),
)

async function scrollToBottom() {
  await nextTick()
  if (threadRef.value) threadRef.value.scrollTop = threadRef.value.scrollHeight
}

watch(
  () => [
    props.messages.length,
    props.sending,
    props.streamReasoning.length,
    props.streamContent.length,
  ],
  scrollToBottom,
  { flush: 'post' },
)
onMounted(scrollToBottom)
</script>

<template>
  <aside class="chat-panel" aria-label="项目对话">
    <div class="chat-panel__head">
      <div>
        <h2>对话</h2>
        <p>描述你的想法，继续完善当前页面</p>
      </div>
      <span class="chat-panel__status"><i></i>在线</span>
    </div>

    <div ref="threadRef" class="chat-panel__thread" aria-live="polite">
      <div v-if="loading" class="chat-panel__state">
        <span class="chat-panel__loader"></span>
        <p>正在加载对话记录…</p>
      </div>

      <div v-else-if="error" class="chat-panel__state chat-panel__state--error">
        <p>{{ error }}</p>
        <button type="button" @click="emit('retry')">重新加载</button>
      </div>

      <div v-else-if="!messages.length && !sending" class="chat-panel__state">
        <ProfileIcon name="sparkles" :size="24" />
        <p>还没有对话记录</p>
        <small>从下方输入你的第一个页面需求。</small>
      </div>

      <div v-else class="messages">
        <article
          v-for="(message, index) in renderedMessages"
          :key="`${message.created_at}-${index}`"
          class="message"
          :class="`message--${message.role}`"
        >
          <span class="message__avatar">
            <ProfileIcon :name="message.role === 'user' ? 'user' : 'sparkles'" :size="14" />
          </span>
          <div class="message__content">
            <div class="message__meta">
              <b>{{ message.role === 'user' ? '你' : 'MetaDream' }}</b>
              <time>{{ formatTime(message.created_at) }}</time>
            </div>
            <div class="message__markdown" v-html="message.html"></div>
            <div
              v-if="message.role === 'user' && message.images?.length"
              class="message__images"
            >
              <img
                v-for="path in message.images"
                :key="path"
                :src="imageUrl(path)"
                alt="用户上传图片"
              />
            </div>
            <div v-if="message.options.length" class="message__options">
              <button
                v-for="option in message.options"
                :key="option"
                type="button"
                class="message__option"
                @click="emit('choose', option)"
              >
                {{ option }}
              </button>
            </div>
          </div>
        </article>

        <article
          v-if="sending && streamUser"
          class="message message--user"
        >
          <span class="message__avatar"><ProfileIcon name="user" :size="14" /></span>
          <div class="message__content">
            <div class="message__meta"><b>你</b></div>
            <div class="message__markdown" v-html="renderedStreamUser"></div>
            <div v-if="streamUserImages.length" class="message__images">
              <img
                v-for="path in streamUserImages"
                :key="path"
                :src="imageUrl(path)"
                alt="待发送图片"
              />
            </div>
          </div>
        </article>

        <article
          v-if="sending && (streamReasoning || streamContent)"
          class="message message--assistant message--streaming"
        >
          <span class="message__avatar"><ProfileIcon name="sparkles" :size="14" /></span>
          <div class="message__content">
            <div class="message__meta">
              <b>MetaDream</b>
              <span class="message__streaming-label">正在生成</span>
            </div>
            <details v-if="streamReasoning" class="reasoning" open>
              <summary>思考过程</summary>
              <p>{{ streamReasoning }}</p>
            </details>
            <div
              v-if="streamContent"
              class="message__markdown"
              v-html="renderedStreamContent"
            ></div>
          </div>
        </article>
      </div>

      <div
        v-if="sending && !loading && !error && !streamContent"
        class="thinking"
      >
        <span></span><span></span><span></span>
        {{ streamReasoning ? 'MetaDream 正在输出思考过程…' : 'MetaDream 正在思考并更新页面…' }}
      </div>
    </div>

    <form class="chat-composer" @submit.prevent="emit('submit')">
      <p v-if="sendError" class="chat-composer__error" role="alert">
        <span>{{ sendError }}</span>
        <button type="button" @click="emit('retry')">刷新对话</button>
      </p>
      <div v-if="pendingImages.length" class="chat-composer__attachments">
        <div
          v-for="image in pendingImages"
          :key="image.path"
          class="chat-composer__attachment"
        >
          <img :src="imageUrl(image.path)" alt="待发送图片" />
          <button
            type="button"
            aria-label="移除图片"
            :disabled="sending || uploadingImages"
            @click="emit('remove-image', image.path)"
          >
            ×
          </button>
        </div>
      </div>
      <textarea
        :value="modelValue"
        rows="4"
        placeholder="描述你想创建或修改的页面…（支持粘贴图片）"
        aria-label="发送项目消息"
        :disabled="loading || sending || !!error"
        @input="onInput"
        @paste="onPaste"
        @keydown.enter.exact.prevent="emit('submit')"
      ></textarea>
      <div class="chat-composer__bottom">
        <span>
          {{
            uploadingImages
              ? '图片上传中…'
              : 'Enter 发送 · Shift + Enter 换行 · 可粘贴图片'
          }}
        </span>
        <button
          class="chat-composer__send"
          type="submit"
          :disabled="
            !modelValue.trim() || loading || sending || uploadingImages || !!error
          "
        >
          {{ sending ? '生成中…' : uploadingImages ? '上传中…' : '发送' }}
          <ProfileIcon v-if="!sending && !uploadingImages" name="arrow-up-right" :size="14" />
        </button>
      </div>
    </form>
  </aside>
</template>

<style scoped>
.chat-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #1b1b1d;
}

.chat-panel__head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 15px;
  border-bottom: 1px solid var(--border);
}

.chat-panel__head h2 {
  font-size: 13px;
  font-weight: 600;
}

.chat-panel__head p {
  margin-top: 3px;
  font-size: 10px;
  color: var(--faint);
}

.chat-panel__status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9px;
  color: var(--muted);
}

.chat-panel__status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--green);
}

.chat-panel__thread {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 13px;
  scrollbar-width: thin;
}

.chat-panel__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  color: var(--faint);
  text-align: center;
}

.chat-panel__state p {
  margin-top: 12px;
  font-size: 12px;
}

.chat-panel__state small {
  margin-top: 5px;
  font-size: 10px;
}

.chat-panel__state--error {
  color: #fca5a5;
}

.chat-panel__state button {
  margin-top: 12px;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 11px;
  color: var(--text);
}

.chat-panel__loader {
  width: 22px;
  height: 22px;
  border: 2px solid var(--surface-2);
  border-top-color: var(--accent-bright);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.message {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  width: 100%;
  min-width: 0;
}

.message--user {
  flex-direction: row-reverse;
}

.message__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 27px;
  height: 27px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--accent-bright);
}

.message--user .message__avatar {
  color: var(--muted);
}

.message__content {
  flex: 1;
  min-width: 0;
  padding-top: 2px;
}

.message--user .message__content {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.message--user .message__meta {
  flex-direction: row-reverse;
}

.message__meta {
  display: flex;
  align-items: baseline;
  gap: 7px;
}

.message__meta b {
  font-size: 11px;
  font-weight: 600;
  color: var(--text);
}

.message__meta time {
  font-size: 9px;
  color: var(--faint);
}

.message__markdown {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.72);
  overflow-wrap: anywhere;
}

.message--user .message__markdown {
  width: fit-content;
  max-width: 100%;
  padding: 9px 11px;
  border: 1px solid rgba(66, 103, 255, 0.24);
  border-radius: 11px 4px 11px 11px;
  background: var(--accent-soft);
  color: rgba(255, 255, 255, 0.9);
}

.message__markdown :deep(p) {
  margin: 0 0 10px;
}

.message__markdown :deep(p:last-child),
.message__markdown :deep(ul:last-child),
.message__markdown :deep(ol:last-child),
.message__markdown :deep(pre:last-child),
.message__markdown :deep(table:last-child),
.message__markdown :deep(blockquote:last-child) {
  margin-bottom: 0;
}

.message__markdown :deep(h1),
.message__markdown :deep(h2),
.message__markdown :deep(h3),
.message__markdown :deep(h4) {
  margin: 14px 0 7px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: 0;
  color: var(--text);
}

.message__markdown :deep(h1) {
  font-size: 16px;
}

.message__markdown :deep(h2) {
  font-size: 15px;
}

.message__markdown :deep(ul),
.message__markdown :deep(ol) {
  margin: 6px 0 10px;
  padding-left: 20px;
}

.message__markdown :deep(ul) {
  list-style: disc;
}

.message__markdown :deep(ol) {
  list-style: decimal;
}

.message__markdown :deep(li) {
  margin: 3px 0;
  padding-left: 2px;
}

.message__markdown :deep(li::marker) {
  color: var(--faint);
}

.message__markdown :deep(strong) {
  font-weight: 600;
  color: var(--text);
}

.message__markdown :deep(a) {
  color: var(--accent-bright);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.message__markdown :deep(code) {
  padding: 1px 4px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.24);
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11px;
  color: #d7deff;
}

.message__markdown :deep(pre) {
  max-width: 100%;
  margin: 8px 0 12px;
  padding: 10px;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: #121213;
}

.message__markdown :deep(pre code) {
  padding: 0;
  border: 0;
  background: transparent;
  white-space: pre;
}

.message__markdown :deep(blockquote) {
  margin: 8px 0 10px;
  padding: 3px 0 3px 10px;
  border-left: 2px solid var(--accent-bright);
  color: var(--muted);
}

.message__markdown :deep(table) {
  width: 100%;
  margin: 8px 0 12px;
  border-collapse: collapse;
  font-size: 11px;
}

.message__markdown :deep(th),
.message__markdown :deep(td) {
  padding: 5px 7px;
  border: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}

.message__markdown :deep(th) {
  background: var(--surface);
  font-weight: 600;
  color: var(--text);
}

.message__markdown :deep(hr) {
  margin: 12px 0;
  border: 0;
  border-top: 1px solid var(--border);
}

.message__markdown :deep(img) {
  max-width: 100%;
  border-radius: 8px;
}

.message__images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.message__images img {
  width: 84px;
  height: 84px;
  object-fit: cover;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
}

.chat-composer__attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.chat-composer__attachment {
  position: relative;
}

.chat-composer__attachment img {
  display: block;
  width: 54px;
  height: 54px;
  object-fit: cover;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
}

.chat-composer__attachment button {
  position: absolute;
  top: -6px;
  right: -6px;
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  background: #242426;
  font-size: 12px;
  line-height: 1;
  color: var(--muted);
}

.chat-composer__attachment button:hover {
  color: var(--text);
}

.message__options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.message__option {
  padding: 6px 12px;
  border: 1px solid rgba(66, 103, 255, 0.4);
  border-radius: 999px;
  background: var(--accent-soft);
  font-size: 11px;
  line-height: 1.4;
  color: var(--text);
  transition: border-color 0.18s ease, background 0.18s ease;
}

.message__option:hover {
  border-color: var(--accent-bright);
  background: rgba(66, 103, 255, 0.24);
}

.message__streaming-label {
  font-size: 9px;
  color: var(--accent-bright);
}

.reasoning {
  margin: 8px 0 10px;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.025);
}

.reasoning summary {
  cursor: pointer;
  font-size: 10px;
  color: var(--muted);
}

.reasoning p {
  margin-top: 7px;
  font-size: 11px;
  line-height: 1.65;
  color: var(--faint);
  white-space: pre-wrap;
  word-break: break-word;
}

.thinking {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 18px;
  padding-left: 36px;
  font-size: 10px;
  color: var(--faint);
}

.thinking span {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent-bright);
  animation: thinking 1s ease-in-out infinite;
}

.thinking span:nth-child(2) {
  animation-delay: 0.15s;
}

.thinking span:nth-child(3) {
  margin-right: 4px;
  animation-delay: 0.3s;
}

.chat-composer {
  flex: none;
  margin: 0 10px 10px;
  padding: 11px;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: #242426;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.chat-composer:focus-within {
  border-color: rgba(107, 134, 255, 0.55);
}

.chat-composer textarea {
  display: block;
  width: 100%;
  min-height: 72px;
  max-height: 160px;
  padding: 0;
  border: 0;
  outline: 0;
  resize: vertical;
  background: transparent;
  font-size: 12px;
  line-height: 1.65;
  color: var(--text);
}

.chat-composer textarea::placeholder {
  color: var(--faint);
}

.chat-composer__error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 9px;
  font-size: 10px;
  line-height: 1.5;
  color: #fca5a5;
}

.chat-composer__error button {
  flex: none;
  font-size: 10px;
  color: var(--text);
  text-decoration: underline;
}

.chat-composer__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
}

.chat-composer__bottom > span {
  font-size: 8.5px;
  color: var(--faint);
}

.chat-composer__send {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 29px;
  padding: 0 11px;
  border-radius: 8px;
  background: var(--accent);
  font-size: 10.5px;
  color: #fff;
}

.chat-composer__send:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes thinking {
  0%, 100% { opacity: 0.35; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-2px); }
}

@media (max-width: 720px) {
  .chat-panel__thread {
    min-height: 180px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chat-panel__loader,
  .thinking span {
    animation: none;
  }
}
</style>
