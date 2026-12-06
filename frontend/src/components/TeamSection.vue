<script setup lang="ts">
const agents = [
  {
    name: 'Mike',
    roleEn: 'Team Leader',
    role: 'AI 团队领导',
    emoji: '👑',
    from: '#4267ff',
    to: '#8b5cf6',
    lead: true,
    desc: '端到端运行计划，协调各个 agent，并在关键节点请求你的批准，让你保持知情的同时快速推进。',
  },
  {
    name: 'Iris',
    roleEn: 'Deep Researcher',
    role: 'AI 深度研究员',
    emoji: '🔭',
    from: '#0ea5e9',
    to: '#6366f1',
    desc: '通过深度研究找到真实需求与细分市场，再把信号转化为聚焦、可执行的机会。',
  },
  {
    name: 'Emma',
    roleEn: 'Product Manager',
    role: 'AI 产品经理',
    emoji: '📝',
    from: '#f59e0b',
    to: '#ef4444',
    desc: '把你的想法转为明确的需求与范围，让构建过程保持简单、聚焦且真正可用。',
  },
  {
    name: 'Bob',
    roleEn: 'Architect',
    role: 'AI 架构师',
    emoji: '🏗️',
    from: '#10b981',
    to: '#0ea5e9',
    desc: '设计系统蓝图，选择合适的结构，让你的应用在增长时依然可扩展、可靠。',
  },
  {
    name: 'Alex',
    roleEn: 'Engineer',
    role: 'AI 工程师',
    emoji: '💻',
    from: '#6366f1',
    to: '#d946ef',
    desc: '连接前端、后端、集成与部署，交付一个可投入生产的全栈应用。',
  },
  {
    name: 'Sarah',
    roleEn: 'SEO Specialist',
    role: 'AI SEO 专家',
    emoji: '🔍',
    from: '#22c55e',
    to: '#14b8a6',
    desc: '快速上线 SEO 页面并自动优化，以更低的成本持续带来自然流量。',
  },
  {
    name: 'Adrian',
    roleEn: 'Ads Specialist',
    role: 'AI 广告专家',
    emoji: '📣',
    from: '#f97316',
    to: '#ec4899',
    desc: '自动运行 Google Ads，管理广告系列创建、跟踪与优化，让增长更省力。',
  },
  {
    name: 'David',
    roleEn: 'Data Analyst',
    role: 'AI 数据分析师',
    emoji: '📊',
    from: '#ec4899',
    to: '#8b5cf6',
    desc: '分析海量数据发现增长机会，并呈现清晰洞察，帮你做出更明智的决策。',
  },
]
</script>

<template>
  <section id="team" class="section team">
    <div class="container">
      <div class="team__head">
        <div class="reveal">
          <span class="eyebrow">AI 团队</span>
          <h2>你的 AI 团队，<br />帮你更快构建并赢得客户</h2>
        </div>
        <p class="team__lead reveal">
          一个完整的 AI 团队，帮你以更低成本、更快速度发布产品。你做决策，
          agents 负责研究、规划、构建、测试和增长。
        </p>
      </div>

      <div class="agents">
        <article
          v-for="(agent, i) in agents"
          :key="agent.name"
          class="agent reveal"
          :class="{ 'agent--lead': agent.lead }"
          :style="{
            '--from': agent.from,
            '--to': agent.to,
            transitionDelay: `${(i % 4) * 60}ms`,
          }"
        >
          <div class="agent__top">
            <span class="agent__avatar">{{ agent.emoji }}</span>
            <span v-if="agent.lead" class="agent__lead-tag">协调者</span>
            <span v-else class="agent__status"><i></i>在线</span>
          </div>
          <h3 class="agent__name">{{ agent.name }}</h3>
          <p class="agent__role">{{ agent.role }}<span>{{ agent.roleEn }}</span></p>
          <p class="agent__desc">{{ agent.desc }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.team__head {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.75fr);
  gap: 60px;
  align-items: end;
  margin-bottom: 52px;
}

.team__head h2 {
  font-size: clamp(30px, 4.2vw, 46px);
  line-height: 1.14;
}

.team__lead {
  padding-bottom: 6px;
  color: var(--muted);
  font-size: 15.5px;
  line-height: 1.75;
}

.agents {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.agent {
  position: relative;
  overflow: hidden;
  padding: 22px 22px 24px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: linear-gradient(165deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.015));
  transition: transform 0.32s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.32s ease,
    background 0.32s ease, box-shadow 0.32s ease;
}

.agent::before {
  content: "";
  position: absolute;
  top: -60px;
  left: -30px;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--from), transparent 68%);
  opacity: 0;
  filter: blur(26px);
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.agent:hover {
  transform: translateY(-5px);
  border-color: rgba(255, 255, 255, 0.2);
  background: linear-gradient(165deg, rgba(255, 255, 255, 0.07), rgba(255, 255, 255, 0.02));
  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.32);
}

.agent:hover::before {
  opacity: 0.24;
}

.agent--lead {
  border-color: rgba(107, 134, 255, 0.36);
  background:
    radial-gradient(100% 90% at 0% 0%, rgba(66, 103, 255, 0.16), transparent 62%),
    linear-gradient(165deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.02));
}

.agent--lead::before {
  opacity: 0.18;
}

.agent__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 18px;
}

.agent__avatar {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background:
    linear-gradient(150deg, var(--from), var(--to));
  font-size: 25px;
  box-shadow:
    0 8px 22px rgba(0, 0, 0, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.agent__status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  font-size: 9.5px;
  letter-spacing: 0.05em;
  color: rgba(255, 255, 255, 0.45);
}

.agent__status i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 6px rgba(52, 211, 153, 0.8);
}

.agent__lead-tag {
  padding: 3px 8px;
  border: 1px solid rgba(139, 163, 255, 0.35);
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.14);
  font-size: 9.5px;
  letter-spacing: 0.05em;
  color: #b7c5ff;
}

.agent__name {
  font-size: 19px;
  font-weight: 500;
  letter-spacing: -0.01em;
}

.agent__role {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 7px;
  margin-top: 3px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.72);
}

.agent__role span {
  font-size: 9.5px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.32);
}

.agent__desc {
  margin-top: 14px;
  font-size: 12.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.48);
}

@media (max-width: 1080px) {
  .agents {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .team__head {
    grid-template-columns: 1fr;
    gap: 20px;
    margin-bottom: 40px;
  }

  .team__lead {
    max-width: 620px;
    padding-bottom: 0;
  }
}

@media (max-width: 760px) {
  .agents {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .agents {
    grid-template-columns: 1fr;
  }
}
</style>
