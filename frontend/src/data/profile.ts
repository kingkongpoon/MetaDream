export type IconName =
  | 'home'
  | 'folder'
  | 'template'
  | 'community'
  | 'settings'
  | 'plus'
  | 'search'
  | 'bell'
  | 'sparkles'
  | 'coins'
  | 'rocket'
  | 'flame'
  | 'arrow-up-right'
  | 'chevron-right'
  | 'clock'
  | 'check'
  | 'dots'
  | 'arrow-left'
  | 'trend'
  | 'star'
  | 'user'
  | 'bolt'
  | 'image'
  | 'code'
  | 'globe'
  | 'layers'
  | 'filter'
  | 'link'
  | 'trash'
  | 'external-link'
  | 'shuffle'
  | 'lock'
  | 'cloud-off'
  | 'bookmark'
  | 'chevron-down'
  | 'refresh'
  | 'pencil'
  | 'eye'
  | 'grid'
  | 'toolbox'
  | 'music'
  | 'video'
  | 'monitor'
  | 'smartphone'

export type Tone = 'blue' | 'violet' | 'green' | 'pink' | 'amber'

export type ProjectVariant = 'film' | 'saas' | 'shop' | 'portfolio' | 'ai' | 'event'

export interface NavItem {
  label: string
  icon: IconName
  badge?: string
}

export interface ProfileStat {
  label: string
  value: string
  delta: string
  hint: string
  icon: IconName
  tone: Tone
}

export interface Project {
  id: string
  title: string
  desc: string
  tag: string
  status: '已部署' | '草稿' | '生成中'
  updated: string
  monogram: string
  variant: ProjectVariant
}

export interface ActivityItem {
  id: string
  title: string
  detail: string
  time: string
  icon: IconName
  tone: Tone
}

export interface QuotaItem {
  label: string
  used: string
  percent: number
  tone: Tone
}

export interface ProfileUser {
  name: string
  email: string
  initials: string
  plan: string
  credits: number
  creditsTotal: number
}

export const profileNav: NavItem[] = [
  { label: '首页', icon: 'home' },
  { label: '我的项目', icon: 'folder' },
  { label: '模板库', icon: 'template' },
  { label: '社区', icon: 'community' },
  { label: '设置', icon: 'settings' },
]

export const profileUser: ProfileUser = {
  name: 'Alex Chen',
  email: 'alex@MetaDream.dev',
  initials: 'AC',
  plan: 'Pro 会员',
  credits: 8420,
  creditsTotal: 12000,
}

export const profileStats: ProfileStat[] = [
  {
    label: '本月生成项目',
    value: '12',
    delta: '+3',
    hint: '较上月',
    icon: 'folder',
    tone: 'blue',
  },
  {
    label: '可用积分',
    value: '8,420',
    delta: '+500',
    hint: '本周获得',
    icon: 'coins',
    tone: 'violet',
  },
  {
    label: '累计部署',
    value: '36',
    delta: '+8',
    hint: '较上月',
    icon: 'rocket',
    tone: 'green',
  },
  {
    label: '连续创作',
    value: '9 天',
    delta: '新纪录',
    hint: '保持住',
    icon: 'flame',
    tone: 'pink',
  },
]

export const profileProjects: Project[] = [
  {
    id: 'lumen',
    title: 'Lumen 影视工作室',
    desc: '面向独立电影团队的品牌官网，含作品放映、团队介绍与项目询价。',
    tag: '官网',
    status: '已部署',
    updated: '2 小时前',
    monogram: 'LUMEN',
    variant: 'film',
  },
  {
    id: 'orbit',
    title: 'Orbit 数据看板',
    desc: 'SaaS 增长分析工具，支持实时指标、留存漏斗与团队协作。',
    tag: 'SaaS',
    status: '已部署',
    updated: '昨天',
    monogram: 'ORBIT',
    variant: 'saas',
  },
  {
    id: 'petal',
    title: 'Petal 花艺商店',
    desc: '订阅制花艺电商，包含商品列表、购物车与会员配送计划。',
    tag: '电商',
    status: '草稿',
    updated: '3 天前',
    monogram: 'PETAL',
    variant: 'shop',
  },
  {
    id: 'atlas',
    title: 'Atlas 个人作品集',
    desc: '设计师个人主页，用瀑布流展示案例、客户评价与联系方式。',
    tag: '作品集',
    status: '生成中',
    updated: '刚刚',
    monogram: 'ATLAS',
    variant: 'portfolio',
  },
  {
    id: 'nova',
    title: 'Nova AI 写作助手',
    desc: '多语言内容生成工具，提供编辑器、模板库与用量统计。',
    tag: 'AI 工具',
    status: '已部署',
    updated: '上周',
    monogram: 'NOVA',
    variant: 'ai',
  },
  {
    id: 'summit',
    title: 'Summit 大会落地页',
    desc: '开发者大会活动页，含议程、嘉宾阵容与在线报名表单。',
    tag: '活动页',
    status: '草稿',
    updated: '上周',
    monogram: 'SUMMIT',
    variant: 'event',
  },
]

export const profileActivity: ActivityItem[] = [
  {
    id: 'deploy',
    title: '部署了「Lumen 影视工作室」',
    detail: 'lumen.MetaDream.site',
    time: '12 分钟前',
    icon: 'rocket',
    tone: 'green',
  },
  {
    id: 'credits',
    title: '获得 500 积分奖励',
    detail: '完成「邀请好友」任务',
    time: '1 小时前',
    icon: 'coins',
    tone: 'violet',
  },
  {
    id: 'generate',
    title: '生成了「Atlas 个人作品集」',
    detail: '使用模型 MetaDream Pro',
    time: '3 小时前',
    icon: 'sparkles',
    tone: 'blue',
  },
  {
    id: 'publish',
    title: '发布了「Orbit 数据看板」',
    detail: '绑定自定义域名',
    time: '昨天',
    icon: 'globe',
    tone: 'pink',
  },
]

export const quotaItems: QuotaItem[] = [
  { label: '项目数量', used: '12 / 50', percent: 24, tone: 'blue' },
  { label: '存储空间', used: '8.4 / 20 GB', percent: 42, tone: 'violet' },
  { label: '部署次数', used: '36 / 100', percent: 36, tone: 'green' },
]

export const composerSuggestions = [
  '做一个 SaaS 产品落地页',
  '建一个独立设计师品牌官网',
  '做一个 AI 视频生成工具',
]
