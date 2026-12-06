<template>
  <div class="previews" aria-hidden="true">
    <div class="float float--left">
      <div class="float__chrome"><i></i><i></i><i></i><span>lumen.studio</span></div>
      <div class="float__scene float__scene--film">
        <div class="film__glow"></div>
        <div class="film__nav"><span>LUMEN</span><span>FILM STUDIO</span></div>
        <strong class="film__title">Lumen</strong>
        <span class="film__sub">Stories in light</span>
        <span class="film__play">▶</span>
      </div>
      <span class="float__chip"><i class="dot dot--green"></i>已部署上线</span>
    </div>

    <div class="float float--right">
      <div class="float__chrome"><i></i><i></i><i></i><span>northstar.app</span></div>
      <div class="float__scene float__scene--saas">
        <div class="saas__nav">
          <span class="saas__logo"></span>
          <i></i>
          <i></i>
        </div>
        <p class="saas__kicker">ANALYTICS</p>
        <strong class="saas__title">Borderless<br />Growth</strong>
        <div class="saas__chart">
          <svg viewBox="0 0 200 62" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stop-color="#6b86ff" stop-opacity=".55" />
                <stop offset="1" stop-color="#6b86ff" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 50 C 20 44, 30 30, 50 34 S 80 18, 100 22 S 130 12, 150 16 S 180 6, 200 10 L200 62 L0 62 Z"
              fill="url(#chartFill)"
            />
            <path
              d="M0 50 C 20 44, 30 30, 50 34 S 80 18, 100 22 S 130 12, 150 16 S 180 6, 200 10"
              fill="none"
              stroke="#8ba3ff"
              stroke-width="1.5"
            />
          </svg>
        </div>
      </div>
      <span class="float__chip"><span class="chip-avatars"><i>👑</i><i>💻</i></span>AI 团队在线</span>
    </div>
  </div>
</template>

<style scoped>
.previews {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
}

.float {
  position: absolute;
  width: 292px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 16px;
  background: rgba(16, 16, 18, 0.75);
  box-shadow: 0 30px 70px rgba(0, 0, 0, 0.45);
  overflow: hidden;
  animation: preview-float 9s ease-in-out infinite;
  opacity: 0.6;
  filter: brightness(0.85) saturate(0.9);
  transform: perspective(1200px) rotateY(var(--ry, 0deg)) rotate(var(--rot, 0deg)) scale(1.5);
  transform-origin: center top;
}

.float--left {
  top: 96px;
  left: 96px;
  --rot: -7deg;
  --ry: 15deg;
  animation-delay: -2s;
}

.float--right {
  top: 132px;
  right: 96px;
  --rot: 6deg;
  --ry: -15deg;
}

@keyframes preview-float {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: 0 -14px;
  }
}

.float__chrome {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 9px;
  background: rgba(255, 255, 255, 0.06);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.float__chrome i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.24);
}

.float__chrome span {
  margin-left: auto;
  font-size: 7.5px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.35);
}

.float__scene {
  position: relative;
  height: 168px;
  overflow: hidden;
}

.float__scene--film {
  background:
    radial-gradient(80% 70% at 68% 58%, rgba(255, 183, 122, 0.85) 0%, rgba(255, 120, 90, 0.25) 38%, transparent 62%),
    linear-gradient(180deg, #1c1636 0%, #4a2a4c 46%, #a35a52 72%, #231a20 100%);
}

.film__glow {
  position: absolute;
  right: 44px;
  bottom: 36px;
  width: 92px;
  height: 92px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 214, 168, 0.95) 0%, rgba(255, 149, 98, 0.35) 45%, transparent 70%);
  filter: blur(2px);
}

.film__nav {
  display: flex;
  justify-content: space-between;
  padding: 12px 14px 0;
  font-size: 7px;
  letter-spacing: 0.16em;
  color: rgba(255, 255, 255, 0.65);
}

.film__title {
  position: absolute;
  left: 14px;
  bottom: 28px;
  font-size: 38px;
  font-weight: 500;
  letter-spacing: -0.03em;
  color: #fff;
}

.film__sub {
  position: absolute;
  left: 16px;
  bottom: 18px;
  font-size: 7px;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.55);
}

.film__play {
  position: absolute;
  right: 14px;
  bottom: 16px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 50%;
  font-size: 8px;
  color: #fff;
  background: rgba(255, 255, 255, 0.12);
}

.float__scene--saas {
  padding: 12px 14px;
  background:
    radial-gradient(70% 70% at 80% 0%, rgba(66, 103, 255, 0.35) 0%, transparent 60%),
    linear-gradient(180deg, #151823 0%, #101218 100%);
}

.saas__nav {
  display: flex;
  align-items: center;
  gap: 6px;
}

.saas__logo {
  width: 14px;
  height: 14px;
  margin-right: auto;
  border-radius: 4px;
  background: linear-gradient(135deg, #6b86ff, #a78bfa);
}

.saas__nav i {
  width: 20px;
  height: 3px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.16);
}

.saas__kicker {
  margin-top: 18px;
  font-size: 6.5px;
  letter-spacing: 0.18em;
  color: rgba(139, 163, 255, 0.8);
}

.saas__title {
  display: block;
  margin-top: 5px;
  font-size: 21px;
  font-weight: 500;
  line-height: 1.12;
  letter-spacing: -0.02em;
}

.saas__chart {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 62px;
  opacity: 0.9;
}

.float__chip {
  position: absolute;
  right: 10px;
  bottom: -12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 9px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(20, 20, 22, 0.92);
  font-size: 8.5px;
  color: rgba(255, 255, 255, 0.72);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
  white-space: nowrap;
}

.float--left .float__chip {
  right: auto;
  left: 10px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #a1a1aa;
}

.dot--green {
  background: var(--green);
  box-shadow: 0 0 10px rgba(52, 211, 153, 0.9);
}

.chip-avatars {
  display: flex;
}

.chip-avatars i {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  margin-left: -5px;
  border: 1.5px solid #141416;
  border-radius: 50%;
  background: linear-gradient(135deg, #4267ff, #8b5cf6);
  font-size: 7px;
  font-style: normal;
}

.chip-avatars i:first-child {
  margin-left: 0;
}

@media (max-width: 1280px) {
  .previews {
    display: none;
  }
}
</style>
