// 不写死后端域名：默认走相对路径（同源）。
// 开发环境由 vite.config.ts 的 server.proxy 转发 /api、/health 到后端；
// 生产环境如需跨域，在 .env.production 设置 VITE_API_BASE_URL 指向后端地址。
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

export interface ChatProject {
  id: string
  name: string
  created_at: string
  updated_at: string
  has_preview?: boolean
  message_count?: number
}

export interface ChatReply {
  project_id: string
  reply: string
  project: ChatProject | null
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  images?: string[]
  created_at: string
}

export interface UploadResult {
  path: string
  url: string
}

export interface ProjectDetail extends ChatProject {
  messages: ChatMessage[]
  generating?: boolean
}

async function readError(response: Response): Promise<string> {
  try {
    const data = await response.json()
    if (typeof data?.detail === 'string') return data.detail
  } catch {
    // 忽略非 JSON 错误体
  }
  return `请求失败（${response.status}）`
}

export interface ChatStreamHandlers {
  onReasoning?: (chunk: string) => void
  onContent?: (chunk: string) => void
}

type ChatStreamEvent =
  | { type: 'reasoning' | 'content'; content: string }
  | { type: 'done'; project_id: string; reply: string; project: ChatProject | null }
  | { type: 'error'; detail: string }

async function readChatStream(
  response: Response,
  handlers: ChatStreamHandlers,
): Promise<ChatReply> {
  if (!response.ok) throw new Error(await readError(response))
  if (!response.body) throw new Error('当前浏览器不支持流式响应。')

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let result: ChatReply | null = null

  function processLine(line: string) {
    if (!line.trim()) return
    const event = JSON.parse(line) as ChatStreamEvent
    if (event.type === 'reasoning') handlers.onReasoning?.(event.content)
    if (event.type === 'content') handlers.onContent?.(event.content)
    if (event.type === 'error') throw new Error(event.detail)
    if (event.type === 'done') {
      result = { project_id: event.project_id, reply: event.reply, project: event.project }
    }
  }

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop() ?? ''
      for (const line of lines) processLine(line)
    }
    buffer += decoder.decode()
    if (buffer.trim()) processLine(buffer)
  } finally {
    reader.releaseLock()
  }

  if (!result) throw new Error('对话响应中断，请稍后重试。')
  return result
}

export async function sendChatMessage(
  message: string,
  projectId?: string,
  handlers: ChatStreamHandlers = {},
  images: string[] = [],
): Promise<ChatReply> {
  const response = await fetch(`${API_BASE}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, project_id: projectId ?? null, images }),
  })
  return readChatStream(response, handlers)
}

export async function resumeChatStream(
  projectId: string,
  after = 0,
  handlers: ChatStreamHandlers = {},
): Promise<ChatReply> {
  const response = await fetch(
    `${API_BASE}/api/chat/stream/${encodeURIComponent(projectId)}?after=${after}`,
  )
  return readChatStream(response, handlers)
}

export async function createProject(name: string): Promise<ChatProject> {
  const query = new URLSearchParams({ name })
  const response = await fetch(`${API_BASE}/api/projects?${query}`, { method: 'POST' })
  if (!response.ok) throw new Error(await readError(response))
  return response.json()
}

export async function fetchProjects(): Promise<ChatProject[]> {
  const response = await fetch(`${API_BASE}/api/projects`)
  if (!response.ok) throw new Error(await readError(response))
  return response.json()
}

export async function cloneProject(projectId: string): Promise<ChatProject> {
  const response = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(projectId)}/clone`, {
    method: 'POST',
  })
  if (!response.ok) throw new Error(await readError(response))
  return response.json()
}

export async function deleteProject(projectId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(projectId)}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error(await readError(response))
}

export async function renameProject(
  projectId: string,
  name: string,
): Promise<ChatProject> {
  const response = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(projectId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!response.ok) throw new Error(await readError(response))
  return response.json()
}

export async function fetchProjectDetail(projectId: string): Promise<ProjectDetail> {
  const response = await fetch(`${API_BASE}/api/projects/${projectId}`)
  if (!response.ok) throw new Error(await readError(response))
  return response.json()
}

export function projectPreviewUrl(projectId: string, revision = 0): string {
  const query = revision > 0 ? `?v=${revision}` : ''
  return `${API_BASE}/api/projects/${encodeURIComponent(projectId)}/preview/${query}`
}

export function projectFileUrl(projectId: string, path: string, revision = 0): string {
  const encoded = path
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
  const query = revision > 0 ? `?v=${revision}` : ''
  return `${API_BASE}/api/projects/${encodeURIComponent(projectId)}/preview/${encoded}${query}`
}

export interface ProjectFile {
  path: string
  size: number
}

export async function fetchProjectFiles(projectId: string): Promise<ProjectFile[]> {
  const response = await fetch(
    `${API_BASE}/api/projects/${encodeURIComponent(projectId)}/files`,
    { cache: 'no-store' },
  )
  if (!response.ok) throw new Error(await readError(response))
  const data = (await response.json()) as { files?: ProjectFile[] }
  return data.files ?? []
}

export async function uploadProjectImage(
  projectId: string,
  file: File,
): Promise<UploadResult> {
  const form = new FormData()
  form.append('file', file)
  const response = await fetch(
    `${API_BASE}/api/projects/${encodeURIComponent(projectId)}/uploads`,
    { method: 'POST', body: form },
  )
  if (!response.ok) throw new Error(await readError(response))
  return response.json()
}

export function projectUploadUrl(projectId: string, path: string): string {
  const name = path.split('/').pop() ?? ''
  return `${API_BASE}/api/projects/${encodeURIComponent(projectId)}/uploads/${encodeURIComponent(name)}`
}

export async function deleteProjectImage(
  projectId: string,
  path: string,
): Promise<void> {
  const name = path.split('/').pop() ?? ''
  if (!name) return
  const response = await fetch(projectUploadUrl(projectId, path), { method: 'DELETE' })
  if (!response.ok && response.status !== 404) throw new Error(await readError(response))
}

export async function checkProjectPreview(projectId: string): Promise<boolean> {
  const response = await fetch(projectPreviewUrl(projectId), {
    method: 'HEAD',
    cache: 'no-store',
  })
  if (response.status === 404) return false
  if (!response.ok) throw new Error(await readError(response))
  return true
}
