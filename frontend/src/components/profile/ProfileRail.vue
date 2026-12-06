<script setup lang="ts">
import { profileUser, quotaItems } from '../../data/profile'

const creditPercent = Math.round((profileUser.credits / profileUser.creditsTotal) * 100)
const creditUsed = profileUser.creditsTotal - profileUser.credits
</script>

<template>
  <aside class="rail" aria-label="账户概览">
    <section class="panel profile-card">
      <div class="profile-card__head">
        <span class="profile-card__avatar">{{ profileUser.initials }}</span>
        <div class="profile-card__id">
          <b>{{ profileUser.name }}</b>
          <span class="profile-card__plan">{{ profileUser.plan }}</span>
        </div>
      </div>

      <p class="profile-card__email">{{ profileUser.email }}</p>

      <div class="profile-card__credits">
        <div class="profile-card__row">
          <span>可用积分</span>
          <b>{{ profileUser.credits.toLocaleString() }}</b>
        </div>
        <div
          class="profile-card__bar"
          role="progressbar"
          :aria-valuenow="creditPercent"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="积分余额"
        >
          <i :style="{ width: `${creditPercent}%` }"></i>
        </div>
        <small>本月已用 {{ creditUsed.toLocaleString() }} / {{ profileUser.creditsTotal.toLocaleString() }}</small>
      </div>

      <div class="profile-card__actions">
        <RouterLink class="mini-btn mini-btn--primary" to="/#pricing">管理套餐</RouterLink>
        <button class="mini-btn" type="button">邀请好友</button>
      </div>
    </section>

    <section class="panel usage">
      <div class="panel__head">
        <h2 class="panel__title">本月用量</h2>
        <span class="panel__hint">Pro</span>
      </div>

      <ul class="usage__list">
        <li v-for="item in quotaItems" :key="item.label" class="usage__item">
          <div class="usage__row">
            <span>{{ item.label }}</span>
            <b>{{ item.used }}</b>
          </div>
          <div class="usage__bar">
            <i :class="`usage__bar--${item.tone}`" :style="{ width: `${item.percent}%` }"></i>
          </div>
        </li>
      </ul>
    </section>

  </aside>
</template>

<style scoped>
.rail {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.panel {
  padding: 15px;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 14px;
  background:
    linear-gradient(160deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.012)),
    rgba(20, 20, 22, 0.55);
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 13px;
}

.panel__title {
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
}

.panel__hint {
  padding: 1px 6px;
  border: 1px solid rgba(167, 139, 250, 0.3);
  border-radius: 999px;
  background: rgba(167, 139, 250, 0.1);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #c9b8ff;
}

.profile-card__head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.profile-card__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: linear-gradient(140deg, #4267ff, #a855f7);
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 6px 18px rgba(66, 103, 255, 0.26);
}

.profile-card__id {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.profile-card__id b {
  overflow: hidden;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-card__plan {
  align-self: flex-start;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(66, 103, 255, 0.16);
  font-size: 9.5px;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: #a9b8ff;
}

.profile-card__email {
  margin-top: 9px;
  overflow: hidden;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.36);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-card__credits {
  margin-top: 13px;
  padding-top: 13px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.profile-card__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.5);
}

.profile-card__row b {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
}

.profile-card__bar {
  height: 5px;
  margin: 8px 0 6px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
}

.profile-card__bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #5577ff, #a78bfa);
}

.profile-card__credits small {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.3);
}

.profile-card__actions {
  display: flex;
  gap: 8px;
  margin-top: 13px;
}

.mini-btn {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.72);
  white-space: nowrap;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.mini-btn:hover {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.mini-btn--primary {
  border-color: transparent;
  background: rgba(66, 103, 255, 0.22);
  color: #cfd8ff;
}

.mini-btn--primary:hover {
  border-color: transparent;
  background: #4267ff;
  color: #fff;
}

.usage__list {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.usage__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.48);
}

.usage__row b {
  font-size: 10.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.66);
  white-space: nowrap;
}

.usage__bar {
  height: 4px;
  margin-top: 5px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
}

.usage__bar i {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.usage__bar--blue {
  background: linear-gradient(90deg, #4267ff, #6b86ff);
}

.usage__bar--violet {
  background: linear-gradient(90deg, #8b5cf6, #c4b5fd);
}

.usage__bar--green {
  background: linear-gradient(90deg, #10b981, #6ee7b7);
}

@media (max-width: 1180px) {
  .rail {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
}

@media (max-width: 820px) {
  .rail {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
