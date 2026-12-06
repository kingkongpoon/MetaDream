<script setup lang="ts">
const stats = [
  { value: '170', suffix: '+', label: '个国家和地区正在使用 MetaDream' },
  { value: '1M', suffix: '+', label: '社区构建者把想法变成产品' },
  { value: '168k', suffix: '+', label: '团队开源项目累计 GitHub Stars' },
  { value: '#1', suffix: '', label: 'Product Hunt 每周精选产品' },
]

const logos = [
  'OpenAI',
  'NVIDIA',
  'Google',
  'Amazon',
  'Microsoft',
  'Stanford',
  'MIT',
  'Tesla',
  'Samsung',
  'Salesforce',
  'Berkeley',
]
</script>

<template>
  <section id="trust" class="section section--deep trust">
    <div class="container">
      <div class="trust__grid">
        <div class="trust__copy reveal">
          <span class="eyebrow">为什么大家信任 MetaDream？</span>
          <h2>从想法到收入，<br /><span class="gradient-text">被全球构建者验证</span></h2>
          <p class="trust__lead">
            MetaDream 把研究、设计、开发、上线与增长放进同一个 AI 团队。你不必再拼凑十几个工具，
            也不必等到“准备好了”才开始。
          </p>
          <ul class="trust__list">
            <li>
              <span class="check">
                <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path
                    d="m2.5 6.2 2.3 2.3 4.7-4.8"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              MetaGPT、AFlow 等 30+ 篇顶会论文支撑
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path
                    d="m2.5 6.2 2.3 2.3 4.7-4.8"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              内置登录、数据库、支付与托管，真实可上线
            </li>
            <li>
              <span class="check">
                <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path
                    d="m2.5 6.2 2.3 2.3 4.7-4.8"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              代码随时导出或同步 GitHub，永久归你所有
            </li>
          </ul>
          <a class="btn btn--ghost" href="#showcase">
            探索 MetaDream
            <svg class="arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
        </div>

        <div class="stats">
          <div
            v-for="(stat, i) in stats"
            :key="stat.label"
            class="stat reveal"
            :style="{ transitionDelay: `${i * 80}ms` }"
          >
            <span class="stat__glow" aria-hidden="true"></span>
            <strong>{{ stat.value }}<sup v-if="stat.suffix">{{ stat.suffix }}</sup></strong>
            <span class="stat__label">{{ stat.label }}</span>
          </div>
        </div>
      </div>

      <div class="logos reveal">
        <p>受到这些公司的创作者信赖：</p>
        <div class="marquee">
          <div class="marquee__track">
            <span v-for="(logo, i) in [...logos, ...logos]" :key="`${logo}-${i}`">{{ logo }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.trust {
  overflow: hidden;
}

.trust__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr);
  gap: 72px;
  align-items: center;
}

.trust__copy h2 {
  font-size: clamp(30px, 3.8vw, 44px);
  line-height: 1.15;
}

.trust__lead {
  margin-top: 22px;
  max-width: 460px;
  color: var(--muted);
  font-size: 15.5px;
  line-height: 1.75;
}

.trust__list {
  display: flex;
  flex-direction: column;
  gap: 13px;
  margin: 28px 0 34px;
}

.trust__list li {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.check {
  display: grid;
  flex: none;
  place-items: center;
  width: 19px;
  height: 19px;
  margin-top: 2px;
  border: 1px solid rgba(107, 134, 255, 0.35);
  border-radius: 50%;
  background: rgba(66, 103, 255, 0.14);
  color: #9db1ff;
}

.check svg {
  width: 11px;
  height: 11px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.stat {
  position: relative;
  overflow: hidden;
  padding: 26px 24px 24px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.02));
}

.stat__glow {
  position: absolute;
  top: -40%;
  left: -20%;
  width: 70%;
  height: 90%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(107, 134, 255, 0.24), transparent 68%);
  filter: blur(14px);
}

.stat strong {
  position: relative;
  display: block;
  font-size: clamp(36px, 3.6vw, 50px);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.04em;
  background: linear-gradient(120deg, #fff 30%, #bec8ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.stat sup {
  font-size: 0.48em;
  vertical-align: super;
  letter-spacing: 0;
}

.stat__label {
  position: relative;
  display: block;
  margin-top: 12px;
  font-size: 12.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.52);
}

.logos {
  margin-top: 78px;
  text-align: center;
}

.logos p {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.42);
}

.marquee {
  position: relative;
  margin-top: 22px;
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}

.marquee__track {
  display: flex;
  width: max-content;
  gap: 58px;
  padding: 8px 0;
  animation: marquee 34s linear infinite;
}

.marquee:hover .marquee__track {
  animation-play-state: paused;
}

.marquee__track span {
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: rgba(255, 255, 255, 0.38);
  transition: color 0.2s ease;
  white-space: nowrap;
}

.marquee__track span:hover {
  color: rgba(255, 255, 255, 0.7);
}

@media (max-width: 1024px) {
  .trust__grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }

  .trust__lead {
    max-width: 620px;
  }
}

@media (max-width: 560px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .stat {
    padding: 22px;
  }

  .logos {
    margin-top: 56px;
  }

  .marquee__track {
    gap: 40px;
  }

  .marquee__track span {
    font-size: 15px;
  }
}
</style>
