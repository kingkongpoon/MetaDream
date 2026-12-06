# Pulse — SaaS 产品落地页

一个零依赖、可直接双击打开的单页落地页（产品设定：用户行为分析 + 增长实验平台）。

## 文件结构

```
index.html    页面结构（含全部文案）
styles.css    设计系统 / 布局 / 响应式 / 动效
app.js        交互：导航、滚动动画、数字计数、价格切换、表单校验
README.md     说明
```

## 本地预览

直接双击 `index.html` 即可。如需本地服务器：

```bash
npx serve .          # 或
python -m http.server 8080
```

## 页面结构

1. **导航** — 固定顶栏，滚动后毛玻璃 + 收缩；移动端汉堡菜单
2. **Hero** — 主标题、双 CTA、产品截图（纯 CSS/SVG 绘制的看板，含折线动画与数字计数）
3. **Metrics** — 4 个关键数据（滚动到视口时计数动画）
4. **Features** — 6 张功能卡（1 大 + 5 小，hover 渐变描边）
5. **How it works** — 3 步接入流程，带代码块
6. **Testimonials** — 3 条客户评价
7. **Pricing** — 3 档价格，月付/年付切换（金额与动画同步）
8. **FAQ** — 原生 `<details>` 折叠
9. **Final CTA** — 邮箱表单 + 前端校验 + 提交反馈
10. **Footer** — 4 列链接与合规标识

## 已处理的细节

- **响应式**：980 / 760 / 420px 三个断点，卡片与价格表自动降列
- **可访问性**：语义标签、`aria-expanded` / `aria-live`、键盘 Esc 关闭菜单、`focus-visible` 描边、`sr-only` 标签
- **动效**：IntersectionObserver 进场、`prefers-reduced-motion` 全局降级、折线绘制动画
- **性能**：无外部请求、无字体加载、无框架；单文件 CSS/JS
- **SEO**：title / description / og 标签 / theme-color / SVG favicon

## 想改成你自己的产品

| 要改什么 | 去哪改 |
| --- | --- |
| 品牌名、Logo | `index.html` 中 `.brand__name` 与 `brand__mark` 的 SVG；`.brand__mark` 里也可换成自己的图形 |
| 主色 | `styles.css` 顶部 `:root` 的 `--brand` / `--brand-2` / `--accent` / `--grad-brand` / `--grad-text` |
| 文案 | 直接改 `index.html` 文本，每段都有注释分节 |
| 价格 | `index.html` 中 `.amount` 的 `data-month` / `data-year` 属性 |
| 表单提交 | `app.js` 第 6 节，把 `setTimeout` 换成 `fetch('/api/leads', ...)` |

配色示例：换成暖橙科技感，只改两行即可——

```css
--grad-brand: linear-gradient(135deg, #f97316, #ef4444 60%, #f59e0b);
--grad-text: linear-gradient(100deg, #fdba74, #fca5a5 50%, #fcd34d);
```

## 下一步可加

- 接入真实后端表单（`fetch` + 错误态）
- 加一段产品操作视频 / 动图替换静态截图
- 接 GTM / 埋点做转化漏斗
- 用 `next-themes` 之类的思路做浅色主题切换