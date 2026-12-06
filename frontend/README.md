# MetaDream Frontend

基于 **Vue 3 + TypeScript + Vite** 的 MetaDream 前端，包含中文营销官网、工作台、项目对话页和站点分析页面。

## 开发

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

默认地址：`http://127.0.0.1:5173`

页面路由：

- `/` — MetaDream 营销首页
- `/dashboard` — 工作台首页 /「我的个人主页」，可直接访问，无需登录
- `/projects` — 我的项目列表
- `/resources` — 资源与模板库
- `/tasks` — 定时任务模板（即将上线）
- `/analytics/overview` — 站点分析：概览
- `/analytics/endpoints` — 站点分析：接口明细
- `/analytics/traces` — 站点分析：调用追踪
- `/analytics/metrics` — 站点分析：指标（请求耗时直方图）
- `/analytics/logs` — 站点分析：日志
- `/chat/:project_id` — 项目对话与页面预览
- `/profile` — 兼容旧链接，重定向到 `/dashboard`

## 构建

```bash
npm run build
npm run preview
```

`npm run build` 会先执行 `vue-tsc -b` 类型检查，再执行 Vite 构建；未使用的变量或参数会导致构建失败。

## 目录

```text
src/
├── App.vue                        # 仅渲染 RouterView
├── main.ts                        # 挂载应用并注册路由
├── style.css                      # 设计变量、重置与全局工具类
├── router/index.ts                # 官网 / 工作台 / 对话 / 站点分析路由
├── api/
│   ├── chat.ts                    # 对话、项目、上传与预览接口
│   └── analytics.ts               # 站点分析（site / metrics / logs）类型与请求
├── composables/
│   ├── useProjects.ts             # 项目列表共享状态
│   ├── useSiteAnalytics.ts        # 站点分析数据加载与刷新
│   ├── useReveal.ts               # 滚动进入视口动画
│   └── workspaceQuery.ts          # 工作台全局搜索关键词
├── layouts/
│   └── WorkspaceLayout.vue        # 工作台侧栏 + 顶栏 + 内容区
├── views/
│   ├── HomeView.vue               # 官网首页区块组装
│   ├── ChatView.vue               # 项目对话页
│   └── workspace/
│       ├── DashboardHome.vue      # 工作台首页
│       ├── ProjectsView.vue       # 项目画廊
│       ├── ResourcesView.vue      # 资源库
│       ├── TasksView.vue          # 定时任务模板
│       ├── AnalyticsView.vue      # 站点分析外壳、标签与加载状态
│       └── analytics/
│           ├── AnalyticsOverview.vue   # 概览
│           ├── AnalyticsEndpoints.vue  # 接口明细
│           ├── AnalyticsTraces.vue     # 调用追踪
│           ├── AnalyticsMetrics.vue    # 指标直方图
│           └── AnalyticsLogs.vue       # 日志列表
└── components/
    ├── SiteHeader.vue             # 官网固定导航
    ├── PromoBanner.vue            # 促销横幅与倒计时
    ├── HeroSection.vue            # 首屏、Prompt 输入与浮动预览
    ├── ShowcaseSection.vue        # 案例展示
    ├── TrustSection.vue           # 数据、背书与 Logo 跑马灯
    ├── TeamSection.vue            # 8 位 AI Agent
    ├── FeatureSection.vue         # 功能演示窗口
    ├── BenefitsSection.vue        # 核心价值卡片
    ├── TestimonialSection.vue     # 用户故事
    ├── PricingSection.vue         # 月付 / 年付切换
    ├── FaqSection.vue             # 常见问题
    ├── CtaSection.vue             # 底部行动号召
    ├── SiteFooter.vue             # 页脚
    ├── analytics/                 # 站点分析组件
    │   ├── AnalyticsStat.vue      # 指标统计卡
    │   ├── AnalyticsPanel.vue     # 分析卡片容器
    │   ├── AnalyticsBarList.vue   # 条形占比列表
    │   ├── AnalyticsTimeChart.vue # 请求时间线
    │   ├── TraceCard.vue          # 调用链与 span 瀑布图
    │   ├── LogRecord.vue          # 单条日志与属性展开
    │   └── format.ts              # 数字、毫秒、时间、状态码与日志级别格式化
    ├── chat/                      # 对话区、预览区与视图标签
    └── profile/                   # 工作台侧栏、项目网格与通用图标
```

## 站点分析

- 数据来源：后端三个接口分别读取 `backend/otel/data/` 下的 `traces.json`、`metrics.json`、`logs.json`。
  - `GET /api/analytics/site` — 调用链（概览 / 接口 / 调用追踪）
  - `GET /api/analytics/metrics` — 指标（请求耗时直方图、接口指标、活跃请求）
  - `GET /api/analytics/logs` — 日志（级别、正文、属性、trace / span 关联）
- 概览页：请求总数、平均 / P50 / P95 / 最大延迟、成功率、接口数、每秒请求、时间线、方法与状态码分布、span 耗时构成、接口排行和最近请求。
- 接口页：按 HTTP 方法筛选，展示路由的请求数、平均 / P50 / P95 / 最大延迟和状态码分布。
- 调用追踪页：按时间或耗时排序，展开查看 span 瀑布图、层级、类型与 OTLP 属性。
- 指标页：请求总数、平均 / P50 / P95 / 最小 / 最大耗时、活跃请求、耗时直方图、接口指标与状态码分布。
- 日志页：按级别筛选，展示日志总数、错误 / 警告 / 信息 / 调试数量、级别分布；展开单条日志查看属性与 trace / span。
- 顶栏搜索框会过滤接口、调用链和日志；数据有更新时点击页面右上角「刷新」重新拉取三份数据。
- 指标为快照数据，不做实时推送；后端未启动或遥测文件缺失时页面会显示错误与重试入口。

## 说明

- 所有预览图与图标均使用 CSS / 内联 SVG 绘制，无外部图片依赖。
- 促销横幅的吉祥物与展示字体已下载到 `public/assets/black-friday/`，页面运行时不请求外部资源。
- 支持响应式布局与 `prefers-reduced-motion`。
- 首页在 `?no-anim` 参数下会跳过进入视口动画，方便截图与视觉测试。
- 站点不包含登录 / 注册流程，也没有路由守卫或登录限制。
- 工作台通过后端 `/api/projects` 读取项目，并检查对应 `workspace/<project_id>/` 是否存在 `index.html`：存在时卡片缩略图直接渲染真实页面，不存在时回退到渐变占位图。
- 部署为静态站点时需配置 SPA fallback，让 `/dashboard`、`/analytics/*` 等路径回退到 `index.html`。
- 本项目为演示页面，与任何第三方官网无关。
