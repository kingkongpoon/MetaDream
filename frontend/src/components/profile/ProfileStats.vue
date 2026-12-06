<script setup lang="ts">
import { computed } from 'vue'
import ProfileIcon from './ProfileIcon.vue'
import { profileStats } from '../../data/profile'
import { useProjects } from '../../composables/useProjects'

const { projects } = useProjects()

const stats = computed(() =>
  profileStats.map((stat) =>
    stat.label === '本月生成项目'
      ? {
          ...stat,
          value: String(projects.value.length),
          delta: '实时',
          hint: '来自对话创建',
        }
      : stat,
  ),
)
</script>

<template>
  <section class="stats" aria-label="数据概览">
    <article
      v-for="stat in stats"
      :key="stat.label"
      class="stat"
      :class="`stat--${stat.tone}`"
    >
      <div class="stat__top">
        <span class="stat__icon">
          <ProfileIcon :name="stat.icon" :size="16" />
        </span>
        <span class="stat__delta">{{ stat.delta }}</span>
      </div>
      <b class="stat__value">{{ stat.value }}</b>
      <span class="stat__label">
        {{ stat.label }}
        <small>{{ stat.hint }}</small>
      </span>
    </article>
  </section>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 26px;
}

.stat {
  --tone: #6b86ff;
  --tone-soft: rgba(66, 103, 255, 0.14);
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 15px;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 14px;
  background:
    linear-gradient(160deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.015)),
    rgba(20, 20, 22, 0.55);
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.stat:hover {
  border-color: rgba(255, 255, 255, 0.14);
  transform: translateY(-2px);
}

.stat--violet {
  --tone: #a78bfa;
  --tone-soft: rgba(167, 139, 250, 0.14);
}

.stat--green {
  --tone: #34d399;
  --tone-soft: rgba(52, 211, 153, 0.13);
}

.stat--pink {
  --tone: #f0abfc;
  --tone-soft: rgba(240, 171, 252, 0.13);
}

.stat--amber {
  --tone: #fbbf24;
  --tone-soft: rgba(251, 191, 36, 0.13);
}

.stat__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.stat__icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--tone-soft);
  color: var(--tone);
}

.stat__delta {
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  font-size: 10px;
  font-weight: 500;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
}

.stat__value {
  margin-top: 13px;
  font-size: 23px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #fff;
}

.stat__label {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 5px;
  overflow: hidden;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.55);
  white-space: nowrap;
}

.stat__label small {
  overflow: hidden;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.3);
  text-overflow: ellipsis;
}

@media (max-width: 1180px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .stats {
    gap: 10px;
    margin-top: 20px;
  }

  .stat {
    padding: 12px;
  }

  .stat__value {
    margin-top: 11px;
    font-size: 20px;
  }

  .stat__label {
    font-size: 11px;
  }

  .stat__label small {
    display: none;
  }
}
</style>
