const numberFormatter = new Intl.NumberFormat('zh-CN')

export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

/** 毫秒读数：小数值保留两位，较大时切换到秒，避免表格里出现过长小数。 */
export function formatMs(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0'
  if (value >= 1000) return `${(value / 1000).toFixed(2)}s`
  if (value >= 100) return value.toFixed(0)
  if (value >= 10) return value.toFixed(1)
  return value.toFixed(2)
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0%'
  return `${value.toFixed(value >= 100 ? 0 : 1)}%`
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)
}

export function formatClock(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  const time = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)
  return `${time}.${String(date.getMilliseconds()).padStart(3, '0')}`
}

export function shortId(value: string, length = 8): string {
  if (!value) return '—'
  return value.length > length ? value.slice(0, length) : value
}

export function statusTone(status: number): 'ok' | 'warn' | 'error' | 'muted' {
  if (status >= 500) return 'error'
  if (status >= 400) return 'warn'
  if (status >= 200 && status < 400) return 'ok'
  return 'muted'
}

export type SeverityTone = 'error' | 'warn' | 'info' | 'debug' | 'muted'

export function severityTone(severity: string): SeverityTone {
  const label = severity.toUpperCase()
  if (label === 'ERROR' || label === 'FATAL') return 'error'
  if (label === 'WARN' || label === 'WARNING') return 'warn'
  if (label === 'INFO' || label === 'NOTICE') return 'info'
  if (label === 'DEBUG' || label === 'TRACE') return 'debug'
  return 'muted'
}
