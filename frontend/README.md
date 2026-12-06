# MetaDream Frontend

基于 **Vue 3 + TypeScript + Vite** 的 MetaDream 风格首页，参考 [xxxxx.dev/zh](https://xxxxx.dev/zh) 的视觉与内容结构。

## 开发

```bash
cd frontend
npm install
npm run dev
```

默认地址：`http://localhost:5173`

页面路由：

- `/` — MetaDream 风格营销首页
- `/dashboard` — 工作台首页 /「我的个人主页」，可直接访问，无需登录
- `/projects` — 我的项目列表
- `/resources`、`/tasks` — 资源与定时任务
- `/chat/:project_id` — 项目对话与页面预览
- `/profile` — 兼容旧链接，重定向到 `/dashboard`

## 构建

```bash
npm run build
npm run preview
```

## 目录

```
src/
├── App.vue                    # 仅渲染 RouterView
├── main.ts                    # 挂载应用并注册路由
├── style.css                  # 设计变量与全局样式
├── router/index.ts            # 首页 / 个人主页路由与滚动行为
├── composables/useReveal.ts   # 滚动进入视口动画
├── data/profile.ts            # 个人主页的演示数据与类型
├── views/
│   ├── HomeView.vue           # 首页各区块组装
│   └── ProfileView.vue        # 个人主页布局组装
└── components/
    ├── SiteHeader.vue         # 固定导航、移动端菜单与「我的个人主页」入口
    ├── PromoBanner.vue        # 黑色星期五促销横幅与倒计时
    ├── HeroSection.vue        # 首屏、Prompt 输入与浮动预览
    ├── ShowcaseSection.vue    # MetaDream 能构建什么（纯 CSS 场景预览）
    ├── TrustSection.vue       # 数据、背书与 Logo 跑马灯
    ├── TeamSection.vue        # 8 位 AI Agent
    ├── FeatureSection.vue     # 可切换的功能演示窗口
    ├── BenefitsSection.vue    # 核心价值卡片
    ├── TestimonialSection.vue # 用户成功故事
    ├── PricingSection.vue     # 月付 / 年付切换
    ├── FaqSection.vue         # 手风琴常见问题
    ├── CtaSection.vue         # 底部行动号召
    ├── SiteFooter.vue         # 页脚
    └── profile/               # 个人主页专用组件
        ├── ProfileIcon.vue    # 内联 SVG 图标集
        ├── ProfileSidebar.vue # 侧边栏：导航、积分与账户
        ├── ProfileTopbar.vue  # 顶栏：面包屑、搜索与返回官网
        ├── ProfileHero.vue    # 问候语与 Prompt 生成器
        ├── ProfileStats.vue   # 数据概览卡片
        ├── ProjectGrid.vue    # 我的项目、搜索筛选与 index.html 真实预览
        └── ProfileRail.vue    # 账户、用量与动态侧栏
```

## 说明

- 所有预览图与图标均使用 CSS / 内联 SVG 绘制，无外部图片依赖。
- 促销横幅的 4 个吉祥物（WebP 精灵图）与展示字体已下载到 `public/assets/black-friday/`，页面运行时不请求任何外部资源。
- 支持响应式布局与 `prefers-reduced-motion`。
- 首页在 `?no-anim` 参数下会跳过进入视口动画，方便截图与视觉测试。
- 站点不包含登录 / 注册流程，也没有路由守卫或登录限制；`/dashboard` 与所有内容均可直接访问。
- 工作台通过后端 `/api/projects` 读取项目，并检查对应 `workspace/<project_id>/` 是否存在 `index.html`：存在时卡片缩略图直接用 iframe 渲染真实页面，不存在时回退到渐变占位图。
- 项目卡片可点击进入 `/chat/:project_id` 查看完整对话与页面预览。
- 部署为静态站点时需配置 SPA fallback，让 `/profile` 回退到 `index.html`。
- 本项目为演示页面，与 xxxxx 官方无关。
