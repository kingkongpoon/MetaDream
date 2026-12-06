<template>
  <section class="section benefits">
    <div class="container">
      <div class="section-head section-head--center reveal">
        <span class="eyebrow">从想法到上线</span>
        <h2>几分钟即可上线，<span class="gradient-text">不用等几周</span></h2>
        <p>告诉 MetaDream 你的想法，几分钟内就能看到它构建出可用的应用。</p>
      </div>

      <div class="benefits__grid">
        <article class="benefit reveal">
          <span class="benefit__index">01</span>
          <h3>几分钟即可上线</h3>
          <p>通过与 AI 聊天，获取完整的功能页面、流程和特性。从第一句话到可访问的链接，只需要几分钟。</p>
          <div class="benefit__visual">
            <div class="v-steps">
              <span class="v-step v-step--done">需求</span>
              <span class="v-step v-step--done">设计</span>
              <span class="v-step v-step--done">开发</span>
              <span class="v-step v-step--live">上线</span>
            </div>
            <div class="v-progress"><i></i></div>
            <span class="v-caption"><span class="dot"></span>已部署 · 用时 4 分 12 秒</span>
          </div>
        </article>

        <article class="benefit reveal">
          <span class="benefit__index">02</span>
          <h3>真实应用，不只是演示</h3>
          <p>所有刚需功能内置：用户登录、数据存储、Stripe 支付与可扩展后端，构建的每个产品都能真正发布。</p>
          <div class="benefit__visual">
            <div class="v-chips">
              <span><i>✓</i>用户登录</span>
              <span><i>✓</i>数据库</span>
              <span><i>✓</i>Stripe 支付</span>
              <span><i>✓</i>实时同步</span>
              <span><i>✓</i>文件存储</span>
              <span><i>✓</i>邮件通知</span>
            </div>
            <span class="v-caption">全部内置，无需第三方配置</span>
          </div>
        </article>

        <article class="benefit reveal">
          <span class="benefit__index">03</span>
          <h3>商业工具包，尽在一处</h3>
          <p>在一个地方运行整个工作流程：市场调研、全栈开发、部署、SEO、集成与广告跟踪，繁琐工作交给 MetaDream。</p>
          <div class="benefit__visual">
            <div class="v-flow">
              <span>调研</span><i>→</i>
              <span>构建</span><i>→</i>
              <span>部署</span><i>→</i>
              <span>SEO</span><i>→</i>
              <span>广告</span>
            </div>
            <span class="v-caption">从验证到增长，一条工作流完成</span>
          </div>
        </article>

        <article class="benefit reveal">
          <span class="benefit__index">04</span>
          <h3>始终拥有完整所有权</h3>
          <p>随时导出代码并同步到 GitHub。业务增长时，你始终可以本地运行或托管在自己的基础设施上。</p>
          <div class="benefit__visual">
            <div class="v-code">
              <div class="v-code__bar"><i></i><i></i><i></i><span>terminal</span></div>
              <pre><code><b>$</b> MetaDream export
<span class="v-ok">✓</span> 代码已导出到本地
<span class="v-ok">✓</span> 已同步到 GitHub</code></pre>
            </div>
            <span class="v-caption">没有锁定，代码永久归你所有</span>
          </div>
        </article>
      </div>

      <div class="benefits__cta reveal">
        <a class="btn btn--primary btn--lg" href="#pricing">
          免费开始构建
          <svg class="arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>
        <span>无需信用卡 · 随时导出代码</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.benefits__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.benefit {
  display: flex;
  flex-direction: column;
  padding: 30px 30px 26px;
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(90% 70% at 0% 0%, rgba(107, 134, 255, 0.07), transparent 60%),
    linear-gradient(160deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.018));
  transition: border-color 0.3s ease, transform 0.3s ease;
}

.benefit:hover {
  transform: translateY(-3px);
  border-color: rgba(255, 255, 255, 0.18);
}

.benefit__index {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  color: rgba(139, 163, 255, 0.7);
}

.benefit h3 {
  margin-top: 14px;
  font-size: 21px;
  line-height: 1.3;
}

.benefit > p {
  margin-top: 11px;
  max-width: 440px;
  font-size: 14px;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.52);
}

.benefit__visual {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 26px;
  padding-top: 22px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.benefit__visual .v-caption {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.38);
}

.v-caption .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.8);
}

/* steps */

.v-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.v-step {
  padding: 5px 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.03);
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.44);
}

.v-step--done {
  border-color: rgba(52, 211, 153, 0.25);
  background: rgba(52, 211, 153, 0.08);
  color: #a7f3d0;
}

.v-step--live {
  border-color: rgba(107, 134, 255, 0.35);
  background: rgba(66, 103, 255, 0.16);
  color: #c0cbff;
  box-shadow: 0 0 18px rgba(66, 103, 255, 0.25);
}

.v-progress {
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
}

.v-progress i {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, rgba(52, 211, 153, 0.7), #6b86ff);
}

/* chips */

.v-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.v-chips span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.03);
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.6);
}

.v-chips i {
  display: grid;
  place-items: center;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.16);
  font-style: normal;
  font-size: 7px;
  color: #6ee7b7;
}

/* flow */

.v-flow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
}

.v-flow span {
  padding: 6px 11px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.035);
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.62);
}

.v-flow span:last-child {
  border-color: rgba(107, 134, 255, 0.35);
  background: rgba(66, 103, 255, 0.14);
  color: #c0cbff;
}

.v-flow i {
  font-style: normal;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.28);
}

/* code */

.v-code {
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px;
  background: rgba(8, 9, 12, 0.75);
}

.v-code__bar {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 10px;
  background: rgba(255, 255, 255, 0.045);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.v-code__bar i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
}

.v-code__bar span {
  margin-left: auto;
  font-size: 8px;
  color: rgba(255, 255, 255, 0.3);
}

.v-code pre {
  margin: 0;
  padding: 12px 14px;
  font-family: ui-monospace, "SFMono-Regular", Consolas, monospace;
  font-size: 10.5px;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.55);
}

.v-code b {
  color: #8ba3ff;
  font-weight: 400;
}

.v-ok {
  color: #6ee7b7;
}

.benefits__cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-top: 44px;
}

.benefits__cta span {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.38);
}

@media (max-width: 820px) {
  .benefits__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .benefit {
    padding: 24px 22px 22px;
  }

  .benefit h3 {
    font-size: 19px;
  }
}
</style>
