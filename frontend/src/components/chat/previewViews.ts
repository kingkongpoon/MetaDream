export type PreviewView = 'preview' | 'overview' | 'code' | 'assets'

export const PREVIEW_VIEWS = [
  { key: 'preview', label: '预览', icon: 'eye' },
  { key: 'overview', label: '概览', icon: 'grid' },
  { key: 'code', label: '代码', icon: 'code' },
  { key: 'assets', label: '素材', icon: 'image' },
] as const
