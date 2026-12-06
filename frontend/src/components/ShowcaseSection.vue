<script setup lang="ts">
const items = [
  { key: 'saas', title: 'SaaS 落地页', tag: 'SaaS', url: 'northstar.app' },
  { key: 'brand', title: '独立品牌与批发', tag: '电商', url: 'faire.com' },
  { key: 'film', title: '电影工作室网站', tag: '影视', url: 'lumen.studio' },
  { key: 'rec', title: '热门推荐平台', tag: '社区', url: 'keeper.app' },
  { key: 'video', title: '创意视频', tag: '视频', url: 'motion.ai' },
  { key: 'game', title: '射击游戏', tag: '游戏', url: 'laststand.gg' },
]
</script>

<template>
  <section id="showcase" class="section showcase">
    <div class="container">
      <div class="showcase__head reveal">
        <div>
          <span class="eyebrow">Showcase</span>
          <h2>MetaDream 能构建什么？</h2>
        </div>
        <a class="showcase__link" href="#features">
          浏览全部模板
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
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

      <div class="showcase__grid">
        <article
          v-for="(item, i) in items"
          :key="item.key"
          class="case reveal"
          :style="{ transitionDelay: `${(i % 3) * 70}ms` }"
        >
          <div class="case__shot" :class="`shot--${item.key}`">
            <div class="case__bar">
              <i></i><i></i><i></i>
              <span>{{ item.url }}</span>
            </div>
            <div class="case__body">
              <div v-if="item.key === 'saas'" class="m m-saas">
                <div class="m-saas__nav">
                  <span class="m-logo"><i></i>Northstar</span>
                  <span class="m-saas__links"><i></i><i></i><i></i></span>
                  <span class="m-saas__btn">Get started</span>
                </div>
                <div class="m-saas__hero">
                  <p class="m-kicker">GROWTH · ANALYTICS</p>
                  <h4>The Future of<br />Borderless Growth</h4>
                  <p class="m-sub">One workspace to understand every customer.</p>
                  <span class="m-pill">Start free</span>
                </div>
                <div class="m-saas__dash">
                  <div class="m-dash__row"><i></i><i></i><i></i></div>
                  <svg viewBox="0 0 180 54" preserveAspectRatio="none" aria-hidden="true">
                    <polyline
                      points="0,44 22,38 44,40 66,27 88,31 110,17 132,21 154,9 180,13"
                      fill="none"
                      stroke="#7da2ff"
                      stroke-width="2"
                    />
                    <polyline
                      points="0,50 22,47 44,48 66,41 88,44 110,36 132,39 154,31 180,34"
                      fill="none"
                      stroke="rgba(255,255,255,.18)"
                      stroke-width="1.5"
                    />
                  </svg>
                  <div class="m-dash__stats">
                    <span><b>+128%</b>MRR</span>
                    <span><b>4.9k</b>Users</span>
                  </div>
                </div>
              </div>

              <div v-else-if="item.key === 'brand'" class="m m-brand">
                <div class="m-brand__nav">
                  <strong>FAIRE</strong>
                  <span>Shop</span>
                  <span>Brands</span>
                  <span class="m-brand__cart"></span>
                </div>
                <div class="m-brand__body">
                  <div class="m-brand__copy">
                    <p class="m-kicker">WHOLESALE MARKETPLACE</p>
                    <h4>Discover independent<br />brands, wholesale</h4>
                    <span class="m-pill m-pill--ink">Explore</span>
                  </div>
                  <div class="m-brand__imgs">
                    <span class="m-brand__img m-brand__img--one"></span>
                    <span class="m-brand__img m-brand__img--two"></span>
                  </div>
                </div>
              </div>

              <div v-else-if="item.key === 'film'" class="m m-film">
                <div class="m-film__sun"></div>
                <div class="m-film__ridge"></div>
                <div class="m-film__nav">
                  <strong>LUMEN</strong>
                  <span>WORK&nbsp;&nbsp;&nbsp;STUDIO&nbsp;&nbsp;&nbsp;CONTACT</span>
                </div>
                <h4 class="m-film__title">Lumen</h4>
                <div class="m-film__foot">
                  <span>Film studio · 2026</span>
                  <span class="m-film__play">▶</span>
                </div>
              </div>

              <div v-else-if="item.key === 'rec'" class="m m-rec">
                <div class="m-rec__grid" aria-hidden="true">
                  <span v-for="n in 14" :key="n" :class="`tile tile--${n}`"></span>
                </div>
                <div class="m-rec__nav">
                  <strong>Keeper</strong>
                  <span>For you</span>
                  <span>Library</span>
                </div>
                <div class="m-rec__center">
                  <h4>Recommendations<br />worth keeping</h4>
                  <p>Chosen by real people</p>
                </div>
              </div>

              <div v-else-if="item.key === 'video'" class="m m-video">
                <div class="m-video__orb"></div>
                <span class="m-video__badge">AI VIDEO</span>
                <h4>一秒生成<br />电影级短片</h4>
                <span class="m-video__play">▶</span>
                <div class="m-video__timeline"><i></i></div>
                <span class="m-video__time">00:12 / 00:30</span>
              </div>

              <div v-else class="m m-game">
                <div class="m-game__vignette"></div>
                <div class="m-game__hud">
                  <span class="m-game__hp"><i></i></span>
                  <span class="m-game__wave">WAVE 04</span>
                </div>
                <div class="m-game__cross"></div>
                <div class="m-game__center">
                  <p class="m-kicker">MISSION</p>
                  <h4>LAST STAND</h4>
                  <span class="m-pill m-pill--ghost">Play now</span>
                </div>
                <div class="m-game__ammo"><b>91</b><span>/ 15</span></div>
              </div>
            </div>
          </div>
          <div class="case__meta">
            <h3>{{ item.title }}</h3>
            <span class="case__tag">{{ item.tag }}</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.showcase__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 44px;
}

.showcase__head h2 {
  font-size: clamp(30px, 4.2vw, 44px);
  letter-spacing: -0.025em;
}

.showcase__head .eyebrow {
  margin-bottom: 12px;
}

.showcase__link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding-bottom: 6px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.56);
  transition: color 0.2s ease;
}

.showcase__link:hover {
  color: #fff;
}

.showcase__link svg {
  width: 15px;
  height: 15px;
}

.showcase__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 34px 26px;
}

.case {
  min-width: 0;
}

.case__shot {
  display: flex;
  flex-direction: column;
  aspect-ratio: 16 / 10.4;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  background: #0d0d0f;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.32);
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.35s ease,
    box-shadow 0.35s ease;
}

.case:hover .case__shot {
  transform: translateY(-6px);
  border-color: rgba(255, 255, 255, 0.24);
  box-shadow: 0 28px 60px rgba(0, 0, 0, 0.45);
}

.case__bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 9px;
  background: rgba(255, 255, 255, 0.07);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.case__bar i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.26);
}

.case__bar span {
  margin-left: auto;
  font-size: 7px;
  letter-spacing: 0.03em;
  color: rgba(255, 255, 255, 0.34);
}

.case__body {
  position: relative;
  flex: 1;
  overflow: hidden;
}

.case__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
}

.case__meta h3 {
  font-size: 17px;
  font-weight: 500;
  letter-spacing: -0.01em;
}

.case__tag {
  padding: 2px 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 999px;
  font-size: 10px;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.42);
}

/* ------------- shared mock bits ------------- */

.m {
  position: absolute;
  inset: 0;
}

.m-kicker {
  font-size: 6.5px;
  letter-spacing: 0.16em;
  color: rgba(255, 255, 255, 0.6);
}

.m-sub {
  margin-top: 5px;
  font-size: 8px;
  color: rgba(255, 255, 255, 0.5);
}

.m-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 5px 10px;
  border-radius: 999px;
  background: #fff;
  color: #111;
  font-size: 7.5px;
  font-weight: 600;
}

.m-pill--ink {
  background: #211f1b;
  color: #f4efe6;
}

.m-pill--ghost {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;
}

/* SaaS */

.m-saas {
  padding: 12px 15px;
  background:
    radial-gradient(75% 75% at 85% 8%, rgba(66, 103, 255, 0.38) 0%, transparent 58%),
    linear-gradient(165deg, #131b2c 0%, #0b0e17 65%, #090b11 100%);
  color: #fff;
}

.m-saas__nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.m-logo {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.m-logo i {
  width: 9px;
  height: 9px;
  border-radius: 3px;
  background: linear-gradient(135deg, #7da2ff, #b497ff);
}

.m-saas__links {
  display: flex;
  gap: 6px;
  margin-left: auto;
}

.m-saas__links i {
  width: 15px;
  height: 3px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.2);
}

.m-saas__btn {
  padding: 3px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  font-size: 6px;
}

.m-saas__hero {
  margin-top: 24px;
  max-width: 57%;
}

.m-saas__hero h4 {
  margin-top: 5px;
  font-size: 19px;
  line-height: 1.13;
  letter-spacing: -0.02em;
}

.m-saas__hero .m-pill {
  margin-top: 9px;
}

.m-saas__dash {
  position: absolute;
  right: 12px;
  bottom: -18px;
  width: 46%;
  padding: 8px 9px 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 9px;
  background: rgba(12, 15, 24, 0.86);
  backdrop-filter: blur(6px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.45);
}

.m-dash__row {
  display: flex;
  gap: 4px;
  margin-bottom: 5px;
}

.m-dash__row i {
  width: 8px;
  height: 3px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.18);
}

.m-dash__row i:first-child {
  width: 18px;
  background: rgba(125, 162, 255, 0.5);
}

.m-saas__dash svg {
  width: 100%;
  height: 38px;
}

.m-dash__stats {
  display: flex;
  gap: 12px;
  margin-top: 4px;
  font-size: 6px;
  color: rgba(255, 255, 255, 0.4);
}

.m-dash__stats span {
  display: flex;
  flex-direction: column;
}

.m-dash__stats b {
  font-size: 8px;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 600;
}

/* Brand */

.m-brand {
  display: flex;
  flex-direction: column;
  padding: 12px 15px;
  background: #ece5d7;
  color: #26231e;
}

.m-brand__nav {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 7px;
  color: rgba(38, 35, 30, 0.62);
}

.m-brand__nav strong {
  margin-right: auto;
  font-size: 11px;
  letter-spacing: 0.18em;
  color: #26231e;
}

.m-brand__cart {
  width: 8px;
  height: 8px;
  border: 1px solid rgba(38, 35, 30, 0.5);
  border-radius: 50%;
}

.m-brand__body {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  margin-top: 4px;
}

.m-brand__copy {
  flex: 1;
}

.m-brand__copy .m-kicker {
  color: rgba(38, 35, 30, 0.5);
  font-size: 6px;
}

.m-brand__copy h4 {
  margin-top: 6px;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.18;
  letter-spacing: -0.01em;
}

.m-brand__copy .m-pill {
  margin-top: 10px;
}

.m-brand__imgs {
  position: relative;
  width: 42%;
  height: 100%;
}

.m-brand__img {
  position: absolute;
  border-radius: 8px;
  box-shadow: 0 10px 20px rgba(60, 45, 30, 0.18);
}

.m-brand__img--one {
  top: 10px;
  right: 0;
  width: 76%;
  height: 64%;
  background:
    radial-gradient(60% 60% at 70% 30%, rgba(255, 220, 180, 0.7), transparent 60%),
    linear-gradient(145deg, #b78a5e, #6f4c34);
}

.m-brand__img--two {
  right: 34%;
  bottom: -12px;
  width: 58%;
  height: 50%;
  background:
    radial-gradient(60% 60% at 40% 30%, rgba(240, 235, 215, 0.8), transparent 60%),
    linear-gradient(145deg, #7d7b53, #43412d);
}

/* Film */

.m-film {
  background:
    radial-gradient(70% 55% at 62% 62%, rgba(255, 173, 112, 0.55) 0%, transparent 65%),
    linear-gradient(180deg, #191532 0%, #3f2949 42%, #a55950 70%, #2a1b1f 100%);
  color: #fff;
}

.m-film__sun {
  position: absolute;
  left: 56%;
  bottom: 26%;
  width: 74px;
  height: 74px;
  border-radius: 50%;
  background: radial-gradient(circle, #ffe1b6 0%, rgba(255, 164, 105, 0.75) 42%, transparent 70%);
  filter: blur(1px);
}

.m-film__ridge {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 30%;
  background:
    linear-gradient(180deg, transparent 0%, rgba(22, 13, 17, 0.5) 45%, #150e12 100%);
}

.m-film__nav {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 15px 0;
  font-size: 6px;
  letter-spacing: 0.16em;
  color: rgba(255, 255, 255, 0.62);
}

.m-film__nav strong {
  font-size: 9px;
  letter-spacing: 0.2em;
  color: #fff;
}

.m-film__title {
  position: absolute;
  left: 15px;
  bottom: 40px;
  font-size: 44px;
  font-weight: 500;
  letter-spacing: -0.035em;
  text-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.m-film__foot {
  position: absolute;
  right: 15px;
  bottom: 14px;
  left: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 7px;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.6);
}

.m-film__play {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  font-size: 7px;
  color: #fff;
}

/* Recommendation */

.m-rec {
  background: #f5f2ea;
  color: #1b1a17;
}

.m-rec__grid {
  position: absolute;
  inset: 34px 10px 10px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  grid-auto-rows: 1fr;
  gap: 6px;
  opacity: 0.9;
}

.tile {
  border-radius: 5px;
  background: linear-gradient(145deg, #d8d3c4, #b9b3a1);
}

.tile--1 {
  background: linear-gradient(145deg, #93b8d8, #4f7799);
}
.tile--2 {
  background: linear-gradient(145deg, #d9b59b, #9a6a51);
}
.tile--3 {
  background: linear-gradient(145deg, #b8c9a4, #799067);
}
.tile--4 {
  background: linear-gradient(145deg, #d8c4e0, #9b7fae);
}
.tile--5 {
  background: linear-gradient(145deg, #e4cfa3, #b29151);
}
.tile--6 {
  background: linear-gradient(145deg, #a9c2c6, #6b8d92);
}
.tile--7 {
  background: linear-gradient(145deg, #d9a9a9, #a86464);
}
.tile--8 {
  background: linear-gradient(145deg, #aab7d9, #6678a4);
}
.tile--9 {
  background: linear-gradient(145deg, #cfd0b4, #94976a);
}
.tile--10 {
  background: linear-gradient(145deg, #d9b9c7, #a17386);
}
.tile--11 {
  background: linear-gradient(145deg, #a8cbb8, #6a987f);
}
.tile--12 {
  background: linear-gradient(145deg, #d8c7a1, #a48e5e);
}
.tile--13 {
  background: linear-gradient(145deg, #b9b0cc, #7b7095);
}
.tile--14 {
  background: linear-gradient(145deg, #d0b4a1, #96705b);
}

.tile:nth-child(2),
.tile:nth-child(8),
.tile:nth-child(13) {
  transform: translateY(6px);
}

.tile:nth-child(3),
.tile:nth-child(10) {
  transform: translateY(-5px);
}

.m-rec__nav {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 14px;
  font-size: 6px;
  color: rgba(27, 26, 23, 0.55);
}

.m-rec__nav strong {
  margin-right: auto;
  font-size: 8.5px;
  letter-spacing: 0.02em;
  color: #1b1a17;
}

.m-rec__center {
  position: absolute;
  top: 50%;
  left: 50%;
  padding: 13px 18px;
  border-radius: 10px;
  background: rgba(250, 248, 242, 0.82);
  backdrop-filter: blur(7px);
  text-align: center;
  transform: translate(-50%, -50%);
  box-shadow: 0 14px 30px rgba(60, 55, 45, 0.14);
}

.m-rec__center h4 {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
}

.m-rec__center p {
  margin-top: 4px;
  font-size: 6.5px;
  color: rgba(27, 26, 23, 0.55);
}

/* Video */

.m-video {
  padding: 14px 16px;
  background:
    radial-gradient(70% 80% at 78% 22%, rgba(255, 209, 128, 0.6) 0%, transparent 60%),
    linear-gradient(150deg, #ff8a3d 0%, #ef4d3f 48%, #b31f4e 100%);
  color: #fff;
  overflow: hidden;
}

.m-video::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(
    0deg,
    rgba(255, 255, 255, 0.05) 0 1px,
    transparent 1px 3px
  );
  opacity: 0.4;
  pointer-events: none;
}

.m-video__orb {
  position: absolute;
  top: 16%;
  right: 8%;
  width: 104px;
  height: 104px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: radial-gradient(circle at 34% 30%, rgba(255, 255, 255, 0.55), transparent 55%);
  filter: blur(0.3px);
}

.m-video__badge {
  display: inline-block;
  padding: 3px 7px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 999px;
  font-size: 6px;
  letter-spacing: 0.16em;
}

.m-video h4 {
  position: relative;
  z-index: 1;
  margin-top: 12px;
  font-size: 20px;
  line-height: 1.22;
  text-shadow: 0 6px 20px rgba(110, 20, 20, 0.3);
}

.m-video__play {
  position: absolute;
  right: 20px;
  bottom: 40px;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(4px);
  font-size: 10px;
}

.m-video__timeline {
  position: absolute;
  right: 16px;
  bottom: 24px;
  left: 16px;
  height: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.25);
}

.m-video__timeline i {
  display: block;
  width: 42%;
  height: 100%;
  border-radius: inherit;
  background: #fff;
}

.m-video__time {
  position: absolute;
  bottom: 10px;
  left: 16px;
  font-size: 6.5px;
  color: rgba(255, 255, 255, 0.75);
}

/* Game */

.m-game {
  background:
    radial-gradient(80% 60% at 50% 62%, rgba(150, 156, 120, 0.28) 0%, transparent 62%),
    linear-gradient(170deg, #343a31 0%, #1b1f1a 52%, #0b0c0a 100%);
  color: #e8e6da;
}

.m-game__vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(90% 80% at 50% 50%, transparent 40%, rgba(0, 0, 0, 0.55) 100%);
}

.m-game__hud {
  position: absolute;
  top: 12px;
  right: 14px;
  left: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.m-game__hp {
  width: 64px;
  height: 4px;
  border: 1px solid rgba(232, 230, 218, 0.35);
  border-radius: 2px;
  padding: 1px;
}

.m-game__hp i {
  display: block;
  width: 72%;
  height: 100%;
  background: #c9d18a;
}

.m-game__wave {
  margin-left: auto;
  font-size: 6.5px;
  letter-spacing: 0.14em;
  color: rgba(232, 230, 218, 0.6);
}

.m-game__cross {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 14px;
  height: 14px;
  transform: translate(-50%, -50%);
  opacity: 0.55;
}

.m-game__cross::before,
.m-game__cross::after {
  content: "";
  position: absolute;
  background: #e8e6da;
}

.m-game__cross::before {
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
}

.m-game__cross::after {
  top: 0;
  left: 50%;
  width: 1px;
  height: 100%;
}

.m-game__center {
  position: absolute;
  top: 50%;
  left: 50%;
  text-align: center;
  transform: translate(-50%, -50%);
}

.m-game__center .m-kicker {
  color: rgba(201, 209, 138, 0.85);
}

.m-game__center h4 {
  margin-top: 4px;
  font-size: 20px;
  letter-spacing: 0.12em;
  text-shadow: 0 4px 18px rgba(0, 0, 0, 0.6);
}

.m-game__center .m-pill {
  margin-top: 9px;
}

.m-game__ammo {
  position: absolute;
  right: 14px;
  bottom: 10px;
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.m-game__ammo b {
  font-size: 16px;
  font-weight: 500;
  letter-spacing: -0.02em;
}

.m-game__ammo span {
  font-size: 6.5px;
  color: rgba(232, 230, 218, 0.5);
}

@media (max-width: 1024px) {
  .showcase__grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 720px) {
  .showcase__grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .showcase__head {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }

  .case__shot {
    aspect-ratio: 16 / 10;
  }
}
</style>
