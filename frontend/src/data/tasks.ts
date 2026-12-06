import type { IconName, Tone } from './profile'

export interface TaskTemplate {
  id: string
  title: string
  category: string
  categoryValue: string
  variant: string
  monogram: string
  cadence: string
  description: string
  icon: IconName
  tone: Tone
}

export const taskCategories = [
  { label: '全部', value: 'all' },
  { label: '站点检查', value: 'check' },
  { label: '内容更新', value: 'content' },
  { label: '数据同步', value: 'data' },
  { label: '社媒运营', value: 'social' },
]

export const taskTemplates: TaskTemplate[] = [
  {
    id: 'daily-site-check',
    title: '每日站点健康检查',
    category: '站点检查',
    categoryValue: 'check',
    variant: 'data',
    monogram: 'CHECK',
    cadence: '每天 09:00',
    description: '检查页面可访问性、加载速度与关键链接，异常时发送提醒。',
    icon: 'check',
    tone: 'green',
  },
  {
    id: 'weekly-content',
    title: '每周内容更新',
    category: '内容更新',
    categoryValue: 'content',
    variant: 'blog',
    monogram: 'WEEKLY',
    cadence: '每周一 10:00',
    description: '根据主题生成新内容并更新到站点，保持页面持续活跃。',
    icon: 'sparkles',
    tone: 'amber',
  },
  {
    id: 'daily-report',
    title: '每日数据报表',
    category: '数据同步',
    categoryValue: 'data',
    variant: 'data',
    monogram: 'REPORT',
    cadence: '每天 20:00',
    description: '汇总访问量、转化与对话数据，生成可读的日报摘要。',
    icon: 'trend',
    tone: 'blue',
  },
  {
    id: 'scheduled-notice',
    title: '定时发布公告',
    category: '内容更新',
    categoryValue: 'content',
    variant: 'event',
    monogram: 'NOTICE',
    cadence: '每周五 18:00',
    description: '在指定时间发布活动、版本或维护公告，并同步更新页面。',
    icon: 'globe',
    tone: 'violet',
  },
  {
    id: 'social-sync',
    title: '社媒内容同步',
    category: '社媒运营',
    categoryValue: 'social',
    variant: 'shop',
    monogram: 'SOCIAL',
    cadence: '每天 12:00',
    description: '把站点更新整理成社媒文案，按计划同步到多个渠道。',
    icon: 'link',
    tone: 'pink',
  },
  {
    id: 'weekly-backup',
    title: '每周项目备份',
    category: '数据同步',
    categoryValue: 'data',
    variant: 'film',
    monogram: 'BACKUP',
    cadence: '每周日 02:00',
    description: '自动备份项目文件与对话记录，保留最近多个版本。',
    icon: 'layers',
    tone: 'violet',
  },
  {
    id: 'monthly-billing',
    title: '月度账单汇总',
    category: '数据同步',
    categoryValue: 'data',
    variant: 'course',
    monogram: 'BILL',
    cadence: '每月 1 日 09:00',
    description: '整理当月用量与费用明细，生成月度账单摘要。',
    icon: 'coins',
    tone: 'amber',
  },
  {
    id: 'competitor-watch',
    title: '竞品动态追踪',
    category: '数据同步',
    categoryValue: 'data',
    variant: 'tool',
    monogram: 'TRACK',
    cadence: '每天 08:30',
    description: '监控竞品页面变化，整理关键更新并推送到项目。',
    icon: 'search',
    tone: 'blue',
  },
]
