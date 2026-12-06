<template>
  <section class="section story">
    <div class="container">
      <div class="story__card reveal">
        <span class="story__ring story__ring--one" aria-hidden="true"></span>
        <span class="story__ring story__ring--two" aria-hidden="true"></span>

        <div class="story__main">
          <span class="eyebrow">成功故事 · 遍及世界</span>
          <span class="story__mark" aria-hidden="true">“</span>
          <blockquote>
            我经营一家窗户清洁业务，过去依赖多个应用完成工作。用 MetaDream 我构建了一个把预约估价、
            日程安排和客户文件集中在一起的应用，现在一切都井井有条。
          </blockquote>
          <div class="story__person">
            <span class="story__avatar">S</span>
            <div class="story__who">
              <strong>Sal</strong>
              <span>美国 · 窗户清洁服务</span>
            </div>
            <span class="story__badge"><i></i>MetaDream 构建者</span>
          </div>
        </div>

        <div class="story__side">
          <div class="story__stat">
            <strong>5 → 1</strong>
            <span>把五个工具合并成一个应用</span>
          </div>
          <div class="story__stat">
            <strong>3×</strong>
            <span>预约转化率提升</span>
          </div>
          <div class="story__stat">
            <strong>2 周</strong>
            <span>从想法到正式上线</span>
          </div>
          <a class="story__link" href="#pricing">
            开启你的成功故事
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.story {
  padding-top: 24px;
}

.story__card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.8fr);
  gap: 54px;
  overflow: hidden;
  padding: 54px 56px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(80% 120% at 0% 0%, rgba(66, 103, 255, 0.18), transparent 55%),
    radial-gradient(70% 90% at 100% 100%, rgba(168, 85, 247, 0.16), transparent 55%),
    linear-gradient(160deg, #1c1c22, #141417);
}

.story__ring {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  pointer-events: none;
}

.story__ring--one {
  top: -120px;
  right: -90px;
  width: 360px;
  height: 360px;
}

.story__ring--two {
  top: -60px;
  right: -30px;
  width: 240px;
  height: 240px;
  border-color: rgba(139, 92, 246, 0.18);
}

.story__main {
  position: relative;
}

.story__main .eyebrow {
  margin-bottom: 18px;
}

.story__mark {
  position: absolute;
  top: 28px;
  left: -6px;
  font-family: Georgia, serif;
  font-size: 96px;
  line-height: 1;
  color: rgba(139, 163, 255, 0.18);
  pointer-events: none;
}

.story__main blockquote {
  position: relative;
  max-width: 640px;
  font-size: clamp(19px, 2.3vw, 26px);
  line-height: 1.6;
  letter-spacing: -0.01em;
  color: rgba(255, 255, 255, 0.86);
}

.story__person {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 30px;
}

.story__avatar {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f59e0b, #ec4899);
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.story__who {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.story__who strong {
  font-size: 14px;
  font-weight: 500;
}

.story__who span {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.42);
}

.story__badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  padding: 4px 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.45);
}

.story__badge i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--green);
}

.story__side {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-left: 44px;
  border-left: 1px solid rgba(255, 255, 255, 0.08);
}

.story__stat {
  padding: 17px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.story__stat:first-child {
  padding-top: 4px;
}

.story__stat strong {
  display: block;
  font-size: clamp(24px, 2.4vw, 30px);
  font-weight: 500;
  letter-spacing: -0.03em;
  background: linear-gradient(120deg, #fff, #b9c5ff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.story__stat span {
  display: block;
  margin-top: 4px;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.42);
}

.story__link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: auto;
  padding-top: 20px;
  font-size: 12.5px;
  color: #aebcff;
}

.story__link svg {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}

.story__link:hover svg {
  transform: translateX(3px);
}

@media (max-width: 900px) {
  .story__card {
    grid-template-columns: 1fr;
    gap: 34px;
    padding: 38px 34px;
  }

  .story__side {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0 28px;
    padding-top: 26px;
    padding-left: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    border-left: 0;
  }

  .story__stat {
    flex: 1;
    min-width: 130px;
  }

  .story__link {
    flex-basis: 100%;
    padding-top: 20px;
  }
}

@media (max-width: 560px) {
  .story {
    padding-top: 8px;
  }

  .story__card {
    padding: 28px 22px;
  }

  .story__person {
    flex-wrap: wrap;
  }

  .story__badge {
    margin-left: 0;
  }

  .story__side {
    gap: 0 18px;
  }
}
</style>
