import { ref } from 'vue'
import { fetchProjects, type ChatProject } from '../api/chat'

const projects = ref<ChatProject[]>([])
const loaded = ref(false)
let pending: Promise<void> | null = null

export function refreshProjects(): Promise<void> {
  if (pending) return pending
  pending = (async () => {
    try {
      projects.value = await fetchProjects()
    } catch {
      // 后端未启动时保留现有数据
    } finally {
      loaded.value = true
      pending = null
    }
  })()
  return pending
}

export function useProjects() {
  return { projects, loaded, refreshProjects }
}
