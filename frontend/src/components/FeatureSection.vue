<script setup lang="ts">
import { computed, ref } from 'vue'

interface Feature {
  id: string
  label: string
  icon: string
  desc: string
}

const features: Feature[] = [
  {
    id: 'editor',
    label: '可视化编辑器',
    icon: 'M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20ZM13.8 6.6l3 3',
    desc: '精准实现你的设计。一个可视化编辑器，可快速调整布局与组件，所见即所得。',
  },
  {
    id: 'cloud',
    label: 'MetaDream 云',
    icon: 'M7 18.5a4.2 4.2 0 0 1-.5-8.4 5.6 5.6 0 0 1 10.8-.4A3.6 3.6 0 0 1 17 18.5H7Z',
    desc: 'MetaDream Cloud 提供用户登录、数据库、集成与可扩展托管，让应用从第一天就能真实运行。',
  },
  {
    id: 'arena',
    label: '竞赛模式',
    icon: 'M8 4h8v4.5a4 4 0 0 1-8 0V4ZM8 6H4.5v1A3.5 3.5 0 0 0 8 10.5M16 6h3.5v1A3.5 3.5 0 0 1 16 10.5M12 12.5V16M8.5 20h7M10 16h4v4h-4Z',
    desc: '在多个模型上同时运行你的 prompt，对比结果，即刻拿到最佳版本。',
  },
  {
    id: 'ai',
    label: '即时 AI 集成',
    icon: 'm12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z',
    desc: '用 Gemini、GPT 等模型为产品加入 AI 能力，无需 API Key，无需额外配置。',
  },
  {
    id: 'seo',
    label: 'SEO 智能体',
    icon: 'M4 19h16M6 15.5l3.5-3.5 2.5 2 5-6M17 8h3v3',
    desc: '自动让网站被搜索引擎看见，持续优化页面结构，带来真实客户。',
  },
  {
    id: 'ads',
    label: '广告专家',
    icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
    desc: '自动创建、跟踪并优化广告系列，用更少的人力实现增长。',
  },
]

const active = ref('editor')
const current = computed(() => features.find((f) => f.id === active.value) ?? features[0])

const services = [
  { glyph: 'A', name: '用户认证', desc: '邮箱 · OAuth', tone: 'blue', usage: 34, foot: '3.2k 月活' },
  { glyph: 'DB', name: 'Postgres 数据库', desc: '实时 · 已备份', tone: 'violet', usage: 41, foot: '2.4 GB 已用' },
  { glyph: 'S', name: '文件存储', desc: '2.4 GB / 10 GB', tone: 'green', usage: 24, foot: '1,024 个文件' },
  { glyph: 'CDN', name: '边缘托管', desc: '全球 28 个节点', tone: 'orange', usage: 64, foot: '99.99% 在线' },
  { glyph: 'CR', name: '定时任务', desc: '每日备份 · 邮件', tone: 'blue', usage: 8, foot: '12 个任务' },
  { glyph: 'Q', name: '消息队列', desc: '异步事件处理', tone: 'violet', usage: 18, foot: '8.6k 消息/日' },
]

const models = [
  { name: 'GPT-5.2', score: 94, note: '结构最完整', winner: true },
  { name: 'Claude 4.6', score: 91, note: '文案更自然', winner: false },
  { name: 'Gemini 3', score: 88, note: '视觉更出色', winner: false },
]

const campaigns = [
  { name: '品牌搜索 · 美国', spend: '$1,240', roas: '4.8×' },
  { name: '落地页再营销', spend: '$860', roas: '3.6×' },
  { name: '竞品关键词', spend: '$2,100', roas: '5.2×' },
]
</script>

<template>
  <section id="features" class="section section--deep feature">
    <div class="container">
      <div class="section-head section-head--center reveal">
        <span class="eyebrow">一切所需</span>
        <h2>构建、发布与变现，<br /><span class="gradient-text">集中在一处</span></h2>
        <p>从可视化编辑到云端后端，从 SEO 到广告投放，所有工具都在同一个工作流里。</p>
      </div>

      <div class="feature__layout">
        <div class="feature__side reveal">
          <div class="tabs" role="tablist" aria-label="功能列表">
            <button
              v-for="tab in features"
              :key="tab.id"
              class="tab"
              :class="{ 'tab--active': active === tab.id }"
              role="tab"
              :aria-selected="active === tab.id"
              @click="active = tab.id"
            >
              <span class="tab__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path :d="tab.icon" />
                </svg>
              </span>
              <span>{{ tab.label }}</span>
              <svg class="tab__arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>

          <div class="feature__note">
            <p>{{ current.desc }}</p>
            <a href="#pricing" class="feature__cta">
              立即尝试
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>
          </div>
        </div>

        <div class="feature__stage reveal">
          <div class="stage__glow" aria-hidden="true"></div>
          <div class="browser">
            <div class="browser__bar">
              <i></i><i></i><i></i>
              <span>MetaDream.app / {{ current.label }}</span>
            </div>
            <div class="browser__body">
              <aside class="sidebar" aria-hidden="true">
                <span class="sidebar__logo"></span>
                <span v-for="n in 4" :key="n" class="sidebar__item" :class="{ 'sidebar__item--active': n === 1 }"></span>
                <span class="sidebar__foot"></span>
              </aside>

              <div class="canvas">
                <!-- Visual editor -->
                <div v-if="active === 'editor'" class="ed">
                  <div class="ed__toolbar">
                    <span v-for="n in 5" :key="n" class="ed__tool"></span>
                    <span class="ed__tool ed__tool--wide"></span>
                  </div>
                  <div class="ed__main">
                    <div class="ed__canvas">
                      <div class="ed__select">
                        <span class="ed__kicker"></span>
                        <strong>把想法变成<br />可销售的产品</strong>
                        <span class="ed__ghost-btn"></span>
                        <i class="handle handle--tl"></i>
                        <i class="handle handle--tr"></i>
                        <i class="handle handle--bl"></i>
                        <i class="handle handle--br"></i>
                        <span class="ed__label">Hero section</span>
                      </div>
                    </div>
                    <div class="ed__panel">
                      <span class="ed__panel-title">样式</span>
                      <div class="ed__field"><span>背景</span><i class="ed__swatch"></i></div>
                      <div class="ed__field"><span>圆角</span><b>16</b></div>
                      <div class="ed__slider"><i></i></div>
                      <div class="ed__field"><span>阴影</span><b>柔和</b></div>
                      <div class="ed__field"><span>字重</span><b>500</b></div>
                    </div>
                  </div>
                </div>

                <!-- Cloud -->
                <div v-else-if="active === 'cloud'" class="cloud">
                  <div class="cloud__head">
                    <b>MetaDream Cloud</b>
                    <span class="cloud__live"><i></i>全部系统正常</span>
                  </div>
                  <div class="cloud__grid">
                    <div v-for="s in services" :key="s.name" class="cloud__card">
                      <div class="cloud__card-top">
                        <span class="cloud__icon" :class="`cloud__icon--${s.tone}`">{{ s.glyph }}</span>
                        <div class="cloud__meta">
                          <b>{{ s.name }}</b>
                          <small>{{ s.desc }}</small>
                        </div>
                        <i class="cloud__ok"></i>
                      </div>
                      <div class="cloud__card-bar"><i :style="{ width: `${s.usage}%` }"></i></div>
                      <span class="cloud__card-foot">{{ s.foot }}</span>
                    </div>
                  </div>
                  <div class="cloud__usage">
                    <div class="cloud__usage-head"><span>本月用量</span><b>64%</b></div>
                    <div class="cloud__usage-bar"><i></i></div>
                    <span class="cloud__region">区域：us-east · eu-west · ap-southeast</span>
                  </div>
                </div>

                <!-- Arena -->
                <div v-else-if="active === 'arena'" class="arena">
                  <div class="arena__head">
                    <b>竞赛模式</b>
                    <span>3 个模型同时运行</span>
                  </div>
                  <div class="arena__cols">
                    <div
                      v-for="m in models"
                      :key="m.name"
                      class="arena__col"
                      :class="{ 'arena__col--winner': m.winner }"
                    >
                      <div class="arena__model">
                        <span>{{ m.name }}</span>
                        <span v-if="m.winner" class="arena__crown">🏆</span>
                      </div>
                      <div class="arena__bar"><i :style="{ width: `${m.score}%` }"></i></div>
                      <strong>{{ m.score }}</strong>
                      <small>{{ m.note }}</small>
                      <div class="arena__preview" aria-hidden="true">
                        <i></i><i></i><i></i><i></i>
                      </div>
                    </div>
                  </div>
                  <div class="arena__result">
                    <div class="arena__result-head">
                      <span>最佳版本预览</span>
                      <i>GPT-5.2 · 94 分</i>
                    </div>
                    <div class="arena__result-body">
                      <p class="m-kicker">SAAS · LANDING PAGE</p>
                      <b>让每一个想法<br />都值得被卖出去</b>
                      <div class="arena__result-chips" aria-hidden="true">
                        <span></span><span></span><span></span>
                      </div>
                    </div>
                  </div>
                  <div class="arena__foot">
                    <span>已为你选中最佳版本</span>
                    <b>使用此版本 →</b>
                  </div>
                </div>

                <!-- AI -->
                <div v-else-if="active === 'ai'" class="ai">
                  <div class="ai__head">
                    <span class="ai__spark">✦</span>
                    <div class="ai__head-meta">
                      <b>内置 AI 助手</b>
                      <small>由 MetaDream 托管 · 无需 API Key</small>
                    </div>
                    <span class="ai__pill">已启用</span>
                  </div>
                  <div class="ai__chat">
                    <div class="ai__msg ai__msg--user">帮我为这个页面写一句更有力量的标题。</div>
                    <div class="ai__msg ai__msg--bot">
                      <span class="ai__avatar">✦</span>
                      <div>
                        试试：「让每一个想法，都值得被卖出去。」<br />
                        <span class="ai__meta">已生成 3 个版本</span>
                      </div>
                    </div>
                    <div class="ai__msg ai__msg--bot">
                      <span class="ai__avatar">✦</span>
                      <div>
                        更短的版本：「想法，即刻变现。」<br />
                        <span class="ai__meta">点击即可插入可视化编辑器</span>
                      </div>
                    </div>
                    <div class="ai__quick">
                      <span>更口语化</span>
                      <span>增加数据</span>
                      <span>换个标题</span>
                    </div>
                  </div>
                  <div class="ai__input">
                    <span>继续和 AI 对话…</span>
                    <i>↑</i>
                  </div>
                </div>

                <!-- SEO -->
                <div v-else-if="active === 'seo'" class="seo">
                  <div class="seo__head">
                    <b>SEO 智能体</b>
                    <span class="seo__pill"><i></i>运行中</span>
                  </div>
                  <div class="seo__result">
                    <small>MetaDream.dev › templates › saas</small>
                    <strong>为你的 SaaS 产品打造高转化落地页</strong>
                    <p>从页面结构到内容优化，自动生成能被搜索到的页面……</p>
                  </div>
                  <div class="seo__chart" aria-hidden="true">
                    <span v-for="(h, i) in [24, 32, 28, 44, 40, 58, 66, 78]" :key="i" :style="{ height: `${h}%` }"></span>
                  </div>
                  <div class="seo__stats">
                    <span><b>#1</b>目标关键词</span>
                    <span><b>+214%</b>自然流量</span>
                    <span><b>38</b>已索引页面</span>
                  </div>
                </div>

                <!-- Ads -->
                <div v-else class="ads">
                  <div class="ads__head">
                    <b>广告专家</b>
                    <span class="ads__pill">自动优化中</span>
                  </div>
                  <div class="ads__table">
                    <div class="ads__row ads__row--head">
                      <span>广告系列</span><span>花费</span><span>ROAS</span>
                    </div>
                    <div v-for="c in campaigns" :key="c.name" class="ads__row">
                      <span>{{ c.name }}</span><span>{{ c.spend }}</span><b>{{ c.roas }}</b>
                    </div>
                  </div>
                  <div class="ads__foot">
                    <div class="ads__foot-copy"><span>本周增长</span><b>+32.8%</b></div>
                    <div class="ads__bars" aria-hidden="true">
                      <i v-for="(h, i) in [30, 42, 36, 54, 48, 66, 78]" :key="i" :style="{ height: `${h}%` }"></i>
                    </div>
                  </div>
                  <div class="ads__insight">
                    <div class="ads__insight-head">
                      <span class="ads__spark">✦</span>
                      <b>智能建议</b>
                      <span class="ads__apply">一键应用</span>
                    </div>
                    <div class="ads__insight-row"><i></i>将 15% 预算向「竞品关键词」倾斜</div>
                    <div class="ads__insight-row"><i></i>暂停 ROAS 低于 3 的 2 个广告组</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <span class="stage__chip"><i></i>部署成功 · 2 分钟</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.feature {
  overflow-x: clip;
}

.feature__layout {
  display: grid;
  grid-template-columns: 316px minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}

.feature__side {
  min-width: 0;
}

.tabs {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  max-width: 100%;
  width: 100%;
}

.tab {
  position: relative;
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 11px 14px;
  border: 1px solid transparent;
  border-radius: 12px;
  text-align: left;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.58);
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.tab:hover {
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.85);
}

.tab--active {
  background: rgba(255, 255, 255, 0.065);
  border-color: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.tab--active::before {
  content: "";
  position: absolute;
  top: 50%;
  left: -1px;
  width: 2px;
  height: 18px;
  border-radius: 2px;
  background: var(--accent-bright);
  box-shadow: 0 0 12px rgba(107, 134, 255, 0.9);
  transform: translateY(-50%);
}

.tab__icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.55);
}

.tab--active .tab__icon {
  background: rgba(66, 103, 255, 0.18);
  color: #aebcff;
}

.tab__icon svg {
  width: 16px;
  height: 16px;
}

.tab__arrow {
  width: 13px;
  height: 13px;
  margin-left: auto;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.tab--active .tab__arrow {
  opacity: 0.75;
}

.feature__note {
  margin-top: 18px;
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.025);
}

.feature__note p {
  font-size: 13px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.52);
}

.feature__cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 14px;
  font-size: 13px;
  color: #aebcff;
}

.feature__cta svg {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}

.feature__cta:hover svg {
  transform: translateX(3px);
}

/* ---------------- stage ---------------- */

.feature__stage {
  position: relative;
  min-width: 0;
}

.stage__glow {
  position: absolute;
  top: 6%;
  right: -6%;
  bottom: 2%;
  left: 4%;
  border-radius: 40px;
  background:
    radial-gradient(60% 70% at 70% 20%, rgba(107, 134, 255, 0.28), transparent 70%),
    radial-gradient(50% 60% at 20% 90%, rgba(168, 85, 247, 0.2), transparent 70%);
  filter: blur(46px);
  pointer-events: none;
}

.browser {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 18px;
  background: #0b0c10;
  box-shadow: 0 40px 90px rgba(0, 0, 0, 0.55);
}

.browser__bar {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 12px;
  background: rgba(255, 255, 255, 0.055);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.browser__bar i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
}

.browser__bar span {
  margin-left: auto;
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.28);
  font-size: 9.5px;
  color: rgba(255, 255, 255, 0.4);
}

.browser__body {
  display: flex;
  aspect-ratio: 16 / 10.2;
  min-height: 380px;
}

.sidebar {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: 48px;
  padding: 12px 0;
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.018);
}

.sidebar__logo {
  width: 18px;
  height: 18px;
  margin-bottom: 8px;
  border-radius: 6px;
  background: linear-gradient(135deg, #4267ff, #a78bfa);
}

.sidebar__item {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
}

.sidebar__item--active {
  background: rgba(107, 134, 255, 0.32);
  box-shadow: inset 0 0 0 1px rgba(139, 163, 255, 0.5);
}

.sidebar__foot {
  width: 18px;
  height: 18px;
  margin-top: auto;
  border-radius: 50%;
  background: linear-gradient(135deg, #f59e0b, #ec4899);
}

.canvas {
  position: relative;
  display: flex;
  flex: 1;
  min-width: 0;
  padding: 16px;
}

/* ---------- editor preview ---------- */

.ed {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.ed__toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 9px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.03);
}

.ed__tool {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.ed__tool:first-child {
  background: rgba(107, 134, 255, 0.35);
}

.ed__tool--wide {
  width: 34px;
  margin-left: auto;
}

.ed__main {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) 122px;
  gap: 12px;
  min-height: 0;
}

.ed__canvas {
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 10px;
  background-color: #101116;
  background-image: radial-gradient(rgba(255, 255, 255, 0.09) 1px, transparent 1px);
  background-size: 14px 14px;
}

.ed__select {
  position: relative;
  width: 82%;
  padding: 18px 20px 20px;
  border: 1px solid rgba(107, 134, 255, 0.75);
  border-radius: 6px;
  background:
    radial-gradient(80% 90% at 80% 0%, rgba(139, 92, 246, 0.28), transparent 65%),
    linear-gradient(160deg, #1a1a2c, #12131c);
  box-shadow: 0 0 0 1px rgba(107, 134, 255, 0.14), 0 18px 40px rgba(0, 0, 0, 0.35);
}

.ed__kicker {
  display: block;
  width: 44px;
  height: 4px;
  border-radius: 2px;
  background: rgba(139, 163, 255, 0.55);
}

.ed__select strong {
  display: block;
  margin-top: 10px;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.3;
  color: rgba(255, 255, 255, 0.9);
}

.ed__ghost-btn {
  display: block;
  width: 48px;
  height: 12px;
  margin-top: 12px;
  border-radius: 999px;
  background: #4267ff;
}

.handle {
  position: absolute;
  width: 6px;
  height: 6px;
  border: 1px solid #fff;
  border-radius: 1px;
  background: #4267ff;
}

.handle--tl {
  top: -4px;
  left: -4px;
}
.handle--tr {
  top: -4px;
  right: -4px;
}
.handle--bl {
  bottom: -4px;
  left: -4px;
}
.handle--br {
  bottom: -4px;
  right: -4px;
}

.ed__label {
  position: absolute;
  top: -19px;
  left: -1px;
  padding: 1px 6px;
  border-radius: 3px 3px 0 0;
  background: #4267ff;
  font-size: 7.5px;
  line-height: 1.6;
  color: #fff;
  white-space: nowrap;
}

.ed__panel {
  display: flex;
  flex-direction: column;
  gap: 11px;
  padding: 13px 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
}

.ed__panel-title {
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.4);
}

.ed__field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 8px;
  color: rgba(255, 255, 255, 0.5);
}

.ed__field b {
  font-weight: 500;
  color: rgba(255, 255, 255, 0.78);
}

.ed__swatch {
  width: 24px;
  height: 12px;
  border-radius: 3px;
  background: linear-gradient(120deg, #4267ff, #8b5cf6);
}

.ed__slider {
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
}

.ed__slider i {
  display: block;
  width: 62%;
  height: 100%;
  border-radius: inherit;
  background: #6b86ff;
}

/* ---------- cloud preview ---------- */

.cloud {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.cloud__head,
.arena__head,
.ads__head,
.seo__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.cloud__head b,
.arena__head b,
.ads__head b,
.seo__head b {
  font-size: 13px;
  font-weight: 500;
}

.cloud__live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid rgba(52, 211, 153, 0.25);
  border-radius: 999px;
  background: rgba(52, 211, 153, 0.08);
  font-size: 8px;
  color: #86efac;
}

.cloud__live i,
.seo__pill i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #34d399;
}

.cloud__grid {
  display: grid;
  flex: 1;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(3, minmax(0, 1fr));
  gap: 9px;
  margin-top: 14px;
}

.cloud__card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 7px;
  padding: 10px 11px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
}

.cloud__card-top {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cloud__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 8px;
  font-size: 9px;
  font-weight: 600;
}

.cloud__icon--blue {
  background: rgba(66, 103, 255, 0.2);
  color: #a9b8ff;
}
.cloud__icon--violet {
  background: rgba(139, 92, 246, 0.2);
  color: #c4b5fd;
}
.cloud__icon--green {
  background: rgba(52, 211, 153, 0.16);
  color: #6ee7b7;
}
.cloud__icon--orange {
  background: rgba(249, 115, 22, 0.18);
  color: #fdba74;
}

.cloud__meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.cloud__meta b {
  overflow: hidden;
  font-size: 9.5px;
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.cloud__meta small {
  font-size: 7.5px;
  color: rgba(255, 255, 255, 0.38);
}

.cloud__ok {
  width: 5px;
  height: 5px;
  margin-left: auto;
  border-radius: 50%;
  background: #34d399;
}

.cloud__card-bar {
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
}

.cloud__card-bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, rgba(107, 134, 255, 0.8), rgba(167, 139, 250, 0.8));
}

.cloud__card-foot {
  font-size: 7px;
  color: rgba(255, 255, 255, 0.32);
}

.cloud__usage {
  margin-top: 12px;
  padding: 11px 13px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.02);
}

.cloud__usage-head {
  display: flex;
  justify-content: space-between;
  font-size: 8px;
  color: rgba(255, 255, 255, 0.5);
}

.cloud__usage-head b {
  color: rgba(255, 255, 255, 0.8);
}

.cloud__usage-bar {
  height: 4px;
  margin-top: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
}

.cloud__usage-bar i {
  display: block;
  width: 64%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #4267ff, #a78bfa);
}

.cloud__region {
  display: block;
  margin-top: 8px;
  font-size: 7.5px;
  color: rgba(255, 255, 255, 0.32);
}

/* ---------- arena preview ---------- */

.arena {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.arena__head span {
  font-size: 8.5px;
  color: rgba(255, 255, 255, 0.4);
}

.arena__cols {
  display: grid;
  flex: none;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
  margin-top: 14px;
}

.arena__col {
  display: flex;
  flex-direction: column;
  padding: 11px 11px 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
}

.arena__col--winner {
  border-color: rgba(107, 134, 255, 0.5);
  background:
    radial-gradient(120% 80% at 50% 0%, rgba(66, 103, 255, 0.18), transparent 70%),
    rgba(255, 255, 255, 0.03);
  box-shadow: 0 0 0 1px rgba(107, 134, 255, 0.12);
}

.arena__model {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 8.5px;
  color: rgba(255, 255, 255, 0.7);
}

.arena__crown {
  font-size: 9px;
}

.arena__bar {
  height: 4px;
  margin-top: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
}

.arena__bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #4267ff, #a78bfa);
}

.arena__col strong {
  margin-top: 10px;
  font-size: 20px;
  font-weight: 500;
  letter-spacing: -0.03em;
}

.arena__col small {
  font-size: 7.5px;
  color: rgba(255, 255, 255, 0.38);
}

.arena__preview {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: auto;
  padding-top: 14px;
}

.arena__preview i {
  height: 4px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.07);
}

.arena__preview i:nth-child(2) {
  width: 86%;
}

.arena__preview i:nth-child(3) {
  width: 94%;
}

.arena__preview i:nth-child(4) {
  width: 72%;
}

.arena__preview i:nth-child(5) {
  width: 58%;
}

.arena__result {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  margin-top: 11px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
}

.arena__result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 11px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.03);
  font-size: 7.5px;
  color: rgba(255, 255, 255, 0.42);
}

.arena__result-head i {
  font-style: normal;
  color: rgba(139, 163, 255, 0.75);
}

.arena__result-body {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 14px 16px;
  background:
    radial-gradient(90% 120% at 88% 0%, rgba(139, 92, 246, 0.3), transparent 60%),
    linear-gradient(150deg, #151a2e, #10111a);
}

.arena__result-body .m-kicker {
  color: rgba(139, 163, 255, 0.8);
}

.arena__result-body b {
  display: block;
  margin-top: 5px;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: #fff;
}

.arena__result-chips {
  display: flex;
  gap: 5px;
  margin-top: 10px;
}

.arena__result-chips span {
  width: 36px;
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
}

.arena__result-chips span:first-child {
  background: #4267ff;
}

.arena__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 11px;
  padding: 9px 12px;
  border: 1px solid rgba(107, 134, 255, 0.28);
  border-radius: 9px;
  background: rgba(66, 103, 255, 0.1);
  font-size: 8px;
  color: rgba(255, 255, 255, 0.55);
}

.arena__foot b {
  font-size: 9px;
  font-weight: 500;
  color: #c0cbff;
}

/* ---------- ai preview ---------- */

.ai {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.ai__head {
  display: flex;
  align-items: center;
  gap: 9px;
}

.ai__spark {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: linear-gradient(135deg, #4267ff, #a855f7);
  font-size: 12px;
  color: #fff;
}

.ai__head-meta {
  display: flex;
  flex-direction: column;
}

.ai__head-meta b {
  font-size: 10px;
  font-weight: 500;
}

.ai__head-meta small {
  font-size: 7.5px;
  color: rgba(255, 255, 255, 0.38);
}

.ai__pill {
  margin-left: auto;
  padding: 3px 8px;
  border: 1px solid rgba(52, 211, 153, 0.25);
  border-radius: 999px;
  background: rgba(52, 211, 153, 0.08);
  font-size: 8px;
  color: #86efac;
}

.ai__chat {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 9px;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.02);
}

.ai__msg {
  max-width: 86%;
  padding: 8px 11px;
  border-radius: 9px;
  font-size: 8.5px;
  line-height: 1.6;
}

.ai__msg--user {
  align-self: flex-end;
  background: rgba(66, 103, 255, 0.22);
  color: rgba(255, 255, 255, 0.85);
}

.ai__msg--bot {
  display: flex;
  gap: 7px;
  background: rgba(255, 255, 255, 0.045);
  color: rgba(255, 255, 255, 0.68);
}

.ai__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 5px;
  background: linear-gradient(135deg, #4267ff, #a855f7);
  font-size: 8px;
  color: #fff;
}

.ai__meta {
  display: inline-block;
  margin-top: 4px;
  font-size: 7px;
  color: rgba(255, 255, 255, 0.35);
}

.ai__quick {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
  padding-top: 12px;
}

.ai__quick span {
  padding: 4px 9px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.02);
  font-size: 7.5px;
  color: rgba(255, 255, 255, 0.45);
}

.ai__input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 10px 9px 13px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.025);
  font-size: 8px;
  color: rgba(255, 255, 255, 0.32);
}

.ai__input i {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #4267ff;
  font-style: normal;
  font-size: 9px;
  color: #fff;
}

/* ---------- seo preview ---------- */

.seo {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.seo__pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid rgba(52, 211, 153, 0.25);
  border-radius: 999px;
  background: rgba(52, 211, 153, 0.08);
  font-size: 8px;
  color: #86efac;
}

.seo__result {
  margin-top: 14px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.025);
}

.seo__result small {
  font-size: 7.5px;
  color: #6ee7b7;
}

.seo__result strong {
  display: block;
  margin-top: 3px;
  font-size: 10px;
  font-weight: 500;
  color: #a9b8ff;
}

.seo__result p {
  margin-top: 3px;
  font-size: 7.5px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.38);
}

.seo__chart {
  display: flex;
  flex: 1;
  align-items: flex-end;
  gap: 6px;
  min-height: 74px;
  margin-top: 12px;
  padding: 10px 12px 0;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-bottom: 0;
  border-radius: 10px 10px 0 0;
  background:
    linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px) 0 0 / 100% 24px,
    rgba(255, 255, 255, 0.015);
}

.seo__chart span {
  flex: 1;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(180deg, rgba(107, 134, 255, 0.85), rgba(107, 134, 255, 0.25));
}

.seo__stats {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 2px 0;
  font-size: 7px;
  color: rgba(255, 255, 255, 0.36);
}

.seo__stats span {
  display: flex;
  flex-direction: column;
}

.seo__stats b {
  font-size: 11px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.82);
}

/* ---------- ads preview ---------- */

.ads {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.ads__pill {
  padding: 3px 8px;
  border: 1px solid rgba(107, 134, 255, 0.3);
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.12);
  font-size: 8px;
  color: #b7c5ff;
}

.ads__table {
  margin-top: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  overflow: hidden;
}

.ads__row {
  display: grid;
  grid-template-columns: 1.4fr 0.7fr 0.55fr;
  gap: 8px;
  padding: 9px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.055);
  font-size: 8.5px;
  color: rgba(255, 255, 255, 0.58);
}

.ads__row--head {
  border-top: 0;
  background: rgba(255, 255, 255, 0.04);
  font-size: 7px;
  letter-spacing: 0.05em;
  color: rgba(255, 255, 255, 0.34);
}

.ads__row b {
  font-weight: 500;
  color: #86efac;
}

.ads__foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-top: 12px;
  padding: 11px 13px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.02);
}

.ads__foot-copy {
  display: flex;
  flex-direction: column;
  font-size: 7px;
  color: rgba(255, 255, 255, 0.4);
}

.ads__foot-copy b {
  margin-top: 2px;
  font-size: 16px;
  font-weight: 500;
  color: #86efac;
}

.ads__bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  width: 45%;
  height: 34px;
}

.ads__bars i {
  flex: 1;
  border-radius: 2px 2px 0 0;
  background: linear-gradient(180deg, rgba(52, 211, 153, 0.85), rgba(52, 211, 153, 0.2));
}

.ads__insight {
  margin-top: 10px;
  padding: 11px 13px;
  border: 1px solid rgba(107, 134, 255, 0.2);
  border-radius: 10px;
  background: rgba(66, 103, 255, 0.06);
}

.ads__insight-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.72);
}

.ads__spark {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 5px;
  background: linear-gradient(135deg, #4267ff, #a855f7);
  font-size: 8px;
  color: #fff;
}

.ads__insight-head b {
  font-weight: 500;
}

.ads__apply {
  margin-left: auto;
  padding: 2px 8px;
  border: 1px solid rgba(107, 134, 255, 0.35);
  border-radius: 999px;
  font-size: 7px;
  color: #b7c5ff;
}

.ads__insight-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
  font-size: 7.5px;
  color: rgba(255, 255, 255, 0.45);
}

.ads__insight-row i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #6b86ff;
}

.stage__chip {
  position: absolute;
  right: 22px;
  bottom: -14px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(20, 20, 22, 0.94);
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.68);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.45);
}

.stage__chip i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.9);
}

@media (max-width: 1024px) {
  .feature__layout {
    grid-template-columns: 1fr;
    gap: 26px;
  }

  .tabs {
    flex-direction: row;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 6px;
    scrollbar-width: thin;
  }

  .tab {
    flex: none;
    width: auto;
    padding: 9px 13px;
    white-space: nowrap;
  }

  .tab--active::before {
    top: auto;
    bottom: -6px;
    left: 50%;
    width: 18px;
    height: 2px;
    transform: translateX(-50%);
  }

  .feature__note {
    display: none;
  }
}

@media (max-width: 720px) {
  .browser__body {
    aspect-ratio: auto;
    min-height: 350px;
  }

  .ed__main {
    grid-template-columns: 1fr;
  }

  .ed__panel {
    display: none;
  }

  .cloud__grid {
    grid-template-rows: repeat(3, minmax(64px, 1fr));
  }

  .cloud__meta b {
    font-size: 8.5px;
  }

  .cloud__meta small,
  .cloud__card-foot {
    font-size: 6.5px;
  }
}

@media (max-width: 560px) {
  .canvas {
    padding: 12px;
  }

  .sidebar {
    width: 38px;
  }

  .arena__cols {
    grid-template-columns: 1fr;
  }

  .arena__col {
    flex-direction: row;
    align-items: center;
    gap: 10px;
    padding: 9px 11px;
  }

  .arena__bar {
    flex: 1;
    margin-top: 0;
  }

  .arena__col strong {
    margin-top: 0;
    font-size: 15px;
  }

  .arena__col small,
  .arena__preview {
    display: none;
  }

  .seo__stats b {
    font-size: 9.5px;
  }

  .stage__chip {
    right: 12px;
  }
}
</style>
