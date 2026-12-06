<script setup lang="ts">
import { ref } from 'vue'

const faqs = [
  {
    q: '什么是 MetaDream？',
    a: 'MetaDream 是一个由 AI 驱动的开发平台，可以把你的想法变成可运行的产品。它运行多智能体工作流，由产品经理、工程师、数据分析师等 AI 团队成员协同工作，从零开始规划、构建、测试并发布你的应用。',
  },
  {
    q: '我可以用 MetaDream 构建什么？',
    a: '如果你能描述它，MetaDream 就能构建它。常见项目包括 SaaS 产品、内部工具与仪表板、个人作品集与博客、电商网站，以及带有用户登录、实时数据库和 Stripe 支付的真实应用。',
  },
  {
    q: '使用 MetaDream 需要编程经验吗？',
    a: '不需要。MetaDream 是面向所有人的 AI 构建工具，你可以通过自然语言描述来完成构建。高级用户也可以使用内置代码编辑器进行更精细的控制，但入门完全不需要编程经验。',
  },
  {
    q: 'MetaDream 应用如何部署？',
    a: '一键即可。MetaDream 会为你处理托管和服务器配置，准备好后就能立即获得在线 URL。你也可以绑定自定义域名，或把代码导出后部署到自己的基础设施。',
  },
  {
    q: '积分体系如何运作？',
    a: 'MetaDream 使用透明的积分体系。积分会根据 AI 执行任务的复杂度消耗，例如生成功能、测试和部署。你可以在仪表板上实时查看余额与使用情况，从而管理预算。',
  },
  {
    q: '我是否拥有用 MetaDream 构建的内容？',
    a: '是的。你可以随时导出代码或将项目同步到 GitHub，在持续开发和扩展时保持完全控制。导出后可以在本地运行，也可以托管在自己的基础设施上。',
  },
  {
    q: 'MetaDream 能和我已经使用的工具集成吗？',
    a: '可以。MetaDream 支持与常用工具集成，因此你可以接入现有的工作流程，构建真正可用于业务的产品，而不只是一个演示。',
  },
  {
    q: 'MetaDream 支持我的母语吗？',
    a: '支持。MetaDream 可以理解自然语言并跨多种语言工作。你可以用自己的母语构思、聊天和构建，获得无缝的开发体验。',
  },
]

const open = ref<number | null>(0)

function toggle(index: number) {
  open.value = open.value === index ? null : index
}
</script>

<template>
  <section id="faq" class="section faq">
    <div class="container faq__layout">
      <div class="faq__side reveal">
        <span class="eyebrow">常见问题</span>
        <h2>还有疑问？</h2>
        <p>这里有关于 MetaDream 你需要知道的一切。没有找到答案？我们的团队随时愿意帮忙。</p>
        <a class="faq__contact" href="#top">
          联系支持团队
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </a>
      </div>

      <div class="faq__list reveal">
        <div
          v-for="(item, i) in faqs"
          :key="item.q"
          class="faq__item"
          :class="{ 'is-open': open === i }"
        >
          <button class="faq__q" :aria-expanded="open === i" @click="toggle(i)">
            <span>{{ item.q }}</span>
            <span class="faq__icon" aria-hidden="true"><i></i><i></i></span>
          </button>
          <div class="faq__a">
            <div class="faq__a-inner">
              <p>{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.faq__layout {
  display: grid;
  grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
  gap: 80px;
  align-items: start;
}

.faq__side {
  position: sticky;
  top: 104px;
}

.faq__side h2 {
  font-size: clamp(30px, 3.8vw, 44px);
  line-height: 1.15;
}

.faq__side p {
  margin-top: 18px;
  max-width: 340px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--muted);
}

.faq__contact {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 24px;
  font-size: 13.5px;
  color: #aebcff;
}

.faq__contact svg {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}

.faq__contact:hover svg {
  transform: translateX(3px);
}

.faq__list {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.faq__item {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.faq__q {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  width: 100%;
  padding: 22px 2px;
  font-size: 15.5px;
  font-weight: 400;
  text-align: left;
  color: rgba(255, 255, 255, 0.8);
  transition: color 0.2s ease;
}

.faq__q:hover {
  color: #fff;
}

.is-open .faq__q {
  color: #fff;
}

.faq__icon {
  position: relative;
  flex: none;
  width: 22px;
  height: 22px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 50%;
  transition: background 0.25s ease, border-color 0.25s ease;
}

.faq__icon i {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 9px;
  height: 1.2px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.7);
  transform: translate(-50%, -50%);
  transition: transform 0.25s ease;
}

.faq__icon i:last-child {
  transform: translate(-50%, -50%) rotate(90deg);
}

.is-open .faq__icon {
  background: rgba(107, 134, 255, 0.18);
  border-color: rgba(107, 134, 255, 0.4);
}

.is-open .faq__icon i:last-child {
  transform: translate(-50%, -50%) rotate(0deg);
}

.faq__a {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.32s ease;
}

.is-open .faq__a {
  grid-template-rows: 1fr;
}

.faq__a-inner {
  overflow: hidden;
}

.faq__a p {
  max-width: 620px;
  padding: 0 42px 24px 2px;
  font-size: 13.5px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 900px) {
  .faq__layout {
    grid-template-columns: 1fr;
    gap: 38px;
  }

  .faq__side {
    position: static;
  }

  .faq__side p {
    max-width: 560px;
  }
}

@media (max-width: 560px) {
  .faq__q {
    padding: 19px 2px;
    font-size: 14.5px;
    gap: 16px;
  }

  .faq__a p {
    padding-right: 10px;
  }
}
</style>
