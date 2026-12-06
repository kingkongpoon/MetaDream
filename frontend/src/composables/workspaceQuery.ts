import type { InjectionKey, Ref } from 'vue'

export const workspaceQueryKey: InjectionKey<Ref<string>> = Symbol('workspaceQuery')
