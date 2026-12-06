<script setup lang="ts">
import { ref } from 'vue'

const yearly = ref(true)

interface Plan {
  name: string
  tagline: string
  monthly: number
  yearly: number
  cta: string
  featured?: boolean
  features: string[]
}

const plans: Plan[] = [
  {
    name: '免费',
    tagline: '体验 AI 团队，验证第一个想法',
    monthly: 0,
    yearly: 0,
    cta: '免费开始',
    features: ['每日 20 积分', '基础 AI 团队', '预览并导出代码', 'MetaDream 子域名'],
  },
  {
    name: '专业',
    tagline: '适合独立构建者，把想法变成收入',
    monthly: 29,
    yearly: 23,
    cta: '开始 14 天试用',
    featured: true,
    features: [
      '每月 2,000 积分',
      '全部 AI Agents',
      '自定义域名与一键部署',
      'Stripe 支付集成',
      'SEO 智能体与广告专家',
      '优先模型访问',
    ],
  },
  {
    name: '团队',
    tagline: '适合快速增长的业务与协作团队',
    monthly: 99,
    yearly: 79,
    cta: '联系销售',
    features: [
      '每月 8,000 积分',
      '5 个协作席位',
      '团队知识库与权限',
      '高级分析与日志',
      '优先支持',
      '更高额度与 SLA 保障',
    ],
  },
]
</script>

<template>
  <section id="pricing" class="section section--deep pricing">
    <div class="container">
      <div class="section-head section-head--center reveal">
        <span class="eyebrow">定价</span>
        <h2>从免费开始，<span class="gradient-text">随业务一起成长</span></h2>
        <p>透明的积分体系，没有隐藏费用。随时升级、降级或导出代码。</p>
      </div>

      <div class="pricing__toggle reveal" role="group" aria-label="计费周期">
        <button :class="{ 'is-active': !yearly }" @click="yearly = false">按月</button>
        <button :class="{ 'is-active': yearly }" @click="yearly = true">
          按年
          <span>省 20%</span>
        </button>
      </div>

      <div class="pricing__grid">
        <article
          v-for="(plan, i) in plans"
          :key="plan.name"
          class="plan reveal"
          :class="{ 'plan--featured': plan.featured }"
          :style="{ transitionDelay: `${i * 80}ms` }"
        >
          <span v-if="plan.featured" class="plan__badge">最受欢迎</span>

          <div class="plan__head">
            <h3>{{ plan.name }}</h3>
            <p>{{ plan.tagline }}</p>
          </div>

          <div class="plan__price">
            <span class="plan__currency">$</span>
            <span class="plan__amount">{{ yearly ? plan.yearly : plan.monthly }}</span>
            <span class="plan__period">/ 月</span>
          </div>
          <p class="plan__billing">
            <template v-if="plan.monthly === 0">永久免费，无需信用卡</template>
            <template v-else-if="yearly">按年计费，每年 ${{ plan.yearly * 12 }}</template>
            <template v-else>按月计费，可随时取消</template>
          </p>

          <a class="btn plan__cta" :class="plan.featured ? 'btn--primary' : 'btn--ghost'" href="#top">
            {{ plan.cta }}
          </a>

          <ul class="plan__features">
            <li v-for="feature in plan.features" :key="feature">
              <span class="plan__check">
                <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="m2.5 6.2 2.3 2.3 4.7-4.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              {{ feature }}
            </li>
          </ul>
        </article>
      </div>

      <p class="pricing__note reveal">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 1.8 14 4v4.2c0 3.4-2.4 5.4-6 6-3.6-.6-6-2.6-6-6V4l6-2.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />
          <path d="m5.8 8 1.5 1.5 3-3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        所有方案均可随时导出代码，没有锁定
      </p>
    </div>
  </section>
</template>

<style scoped>
.pricing__toggle {
  display: flex;
  align-items: center;
  width: fit-content;
  margin: 0 auto 46px;
  padding: 4px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.03);
}

.pricing__toggle button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 18px;
  border-radius: 999px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  transition: background 0.25s ease, color 0.25s ease;
}

.pricing__toggle button:hover {
  color: rgba(255, 255, 255, 0.8);
}

.pricing__toggle button.is-active {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.08) inset;
}

.pricing__toggle span {
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(52, 211, 153, 0.14);
  font-size: 9.5px;
  color: #86efac;
}

.pricing__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: stretch;
}

.plan {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 32px 30px;
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  background: linear-gradient(165deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.012));
  transition: border-color 0.3s ease, transform 0.3s ease;
}

.plan:hover {
  border-color: rgba(255, 255, 255, 0.18);
}

.plan--featured {
  border-color: rgba(107, 134, 255, 0.55);
  background:
    radial-gradient(100% 70% at 50% 0%, rgba(66, 103, 255, 0.2), transparent 60%),
    linear-gradient(165deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.02));
  box-shadow:
    0 0 0 1px rgba(107, 134, 255, 0.18),
    0 30px 70px rgba(20, 30, 80, 0.5);
}

.plan__badge {
  position: absolute;
  top: -12px;
  left: 50%;
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(100deg, #4267ff, #8b5cf6);
  font-size: 10.5px;
  font-weight: 500;
  color: #fff;
  transform: translateX(-50%);
  box-shadow: 0 8px 20px rgba(66, 103, 255, 0.4);
  white-space: nowrap;
}

.plan__head h3 {
  font-size: 20px;
  font-weight: 500;
}

.plan__head p {
  margin-top: 7px;
  min-height: 40px;
  font-size: 12.5px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.44);
}

.plan__price {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin-top: 22px;
}

.plan__currency {
  align-self: flex-start;
  margin-top: 8px;
  font-size: 18px;
  color: rgba(255, 255, 255, 0.65);
}

.plan__amount {
  font-size: clamp(42px, 4.4vw, 54px);
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.045em;
}

.plan__period {
  margin-left: 4px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.4);
}

.plan__billing {
  min-height: 18px;
  margin-top: 8px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.32);
}

.plan__cta {
  width: 100%;
  margin-top: 22px;
}

.plan__features {
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.plan__features li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 12.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.62);
}

.plan__check {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  height: 16px;
  margin-top: 1px;
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.12);
  color: #6ee7b7;
}

.plan--featured .plan__check {
  background: rgba(107, 134, 255, 0.18);
  color: #b7c5ff;
}

.plan__check svg {
  width: 10px;
  height: 10px;
}

.pricing__note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 36px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.34);
}

.pricing__note svg {
  width: 15px;
  height: 15px;
}

@media (max-width: 980px) {
  .pricing__grid {
    grid-template-columns: 1fr;
    max-width: 520px;
    margin-inline: auto;
  }

  .plan__head p {
    min-height: 0;
  }

  .plan--featured {
    order: -1;
  }
}

@media (max-width: 560px) {
  .plan {
    padding: 26px 22px;
  }

  .pricing__toggle {
    margin-bottom: 36px;
  }
}
</style>
