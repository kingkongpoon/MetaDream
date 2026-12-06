# 蛇蛇 Snake · 可发布的产品落地页

把贪吃蛇从「一个能玩的 Demo」变成「一个能直接上线售卖的产品页」。

## 文件清单

| 文件 | 作用 |
|---|---|
| `index.html` | 完整落地页 + 游戏本体（单文件，35KB，零外部依赖） |
| `icon.svg` | 站点图标 / PWA 图标（矢量，任意尺寸） |
| `og.svg` | 社交分享大图 1200×630 |
| `manifest.webmanifest` | PWA 配置，支持「添加到主屏幕」 |
| `sw.js` | Service Worker，离线可玩 |
| `robots.txt` / `sitemap.xml` | 搜索引擎收录 |
| `check.js` | 自动化验收脚本（44 项断言） |

## 本地预览

```bash
# 方式一：直接双击 index.html（能玩，但 PWA 离线功能不生效）
# 方式二：起本地服务器（推荐，可测 Service Worker）
npx serve .
# 或
python -m http.server 8000
```

## 上线前必改的 3 处

1. **域名**：全站搜索替换 `snake.example.com` →
   - `index.html` 的 `canonical` / `og:url` / `og:image`
   - `robots.txt` 的 `Sitemap`
   - `sitemap.xml` 的 `<loc>`
   - `og.svg` 底部文字
2. **价格**：Pro 版目前写的是 `¥12 一次性买断`，改成你的真实定价。
3. **埋点**：`index.html` 里 `track()` 函数目前只写进 `window.__snakeEvents`（便于本地调试）。接真实分析时替换这一行即可：
   ```js
   navigator.sendBeacon('/api/track', JSON.stringify(evt));
   ```

## 已埋的转化事件

`page_view` · `hero_cta` · `hero_learn` · `nav_cta` · `plan_free` ·
`game_start` · `game_pause` · `level_up` · `game_over` · `game_win` ·
`share` · `copy_link` · `waitlist_submit`

关键漏斗：`page_view → game_start → game_over → share`
三个值得盯的指标：
- **开局率** = `game_start / page_view`（衡量 Hero 文案与首屏速度）
- **人均局数** = `game_start / game_over`（衡量「停不下来」的程度）
- **分享率** = `share / game_over`（衡量产品能不能自己传播）

## 验收

```bash
node check.js
```

覆盖：语法、SEO、结构化数据、PWA、DOM 完整性、离线零依赖、
响应式断点、可访问性，以及游戏核心规则单测（移动 / 吃食物 / 撞墙 /
自咬 / 尾格跟随 / 难度曲线 / 反向保护）。

## 产品定位（一句话）

> 免下载、免注册、打开就玩的网页贪吃蛇——为「碎片 2 分钟想动动手指，
> 又不想被广告和登录拦住」的人做的。

免费版做留存（口碑传播），Pro 版做变现（穿墙模式、关卡、排行榜、皮肤）。