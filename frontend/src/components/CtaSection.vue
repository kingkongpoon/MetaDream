<template>
  <section class="cta">
    <div class="container">
      <div class="cta__card reveal">
        <span class="cta__grid" aria-hidden="true"></span>
        <span class="cta__ring cta__ring--one" aria-hidden="true"></span>
        <span class="cta__ring cta__ring--two" aria-hidden="true"></span>
        <span class="cta__glow" aria-hidden="true"></span>

        <span class="cta__badge"><i></i>AI 团队已就绪</span>
        <h2>把想法变成<br /><span class="gradient-text">可销售的产品</span></h2>
        <p>现在就开始，用你的 AI 团队研究、构建、发布并增长产品。</p>

        <div class="cta__actions">
          <a class="btn btn--primary btn--lg" href="#top">
            免费开始构建
            <svg class="arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a class="btn btn--ghost btn--lg" href="#pricing">查看定价</a>
        </div>

        <span class="cta__note">无需信用卡 · 几分钟即可上线 · 代码随时归你所有</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cta {
  padding: 0 0 112px;
}

.cta__card {
  position: relative;
  overflow: hidden;
  padding: 92px 32px 84px;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 40px;
  background:
    radial-gradient(90% 120% at 15% 0%, rgba(66, 103, 255, 0.34), transparent 55%),
    radial-gradient(80% 110% at 88% 100%, rgba(236, 72, 153, 0.24), transparent 55%),
    linear-gradient(140deg, #191a30 0%, #211833 48%, #2a172c 100%);
  text-align: center;
}

.cta__grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.13) 1px, transparent 1px);
  background-size: 26px 26px;
  opacity: 0.3;
  mask-image: radial-gradient(70% 80% at 50% 50%, #000 0%, transparent 78%);
  -webkit-mask-image: radial-gradient(70% 80% at 50% 50%, #000 0%, transparent 78%);
}

.cta__ring {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 50%;
  pointer-events: none;
}

.cta__ring--one {
  top: 50%;
  left: 50%;
  width: 620px;
  height: 620px;
  transform: translate(-50%, -50%);
}

.cta__ring--two {
  top: 50%;
  left: 50%;
  width: 860px;
  height: 860px;
  border-color: rgba(139, 92, 246, 0.12);
  transform: translate(-50%, -50%);
}

.cta__glow {
  position: absolute;
  top: -140px;
  left: 50%;
  width: 560px;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.35), transparent 68%);
  filter: blur(30px);
  transform: translateX(-50%);
  pointer-events: none;
}

.cta__badge {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 13px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.66);
}

.cta__badge i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.9);
}

.cta h2 {
  position: relative;
  margin-top: 24px;
  font-size: clamp(36px, 5.2vw, 62px);
  line-height: 1.1;
  letter-spacing: -0.035em;
}

.cta p {
  position: relative;
  margin-top: 18px;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.58);
}

.cta__actions {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 34px;
}

.cta__note {
  position: relative;
  display: block;
  margin-top: 20px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.34);
}

@media (max-width: 720px) {
  .cta {
    padding-bottom: 76px;
  }

  .cta__card {
    padding: 60px 22px 56px;
    border-radius: 28px;
  }

  .cta__ring--two {
    width: 620px;
    height: 620px;
  }
}
</style>
