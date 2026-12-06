<script setup lang="ts">
import AtomMark from './AtomMark.vue'

const year = new Date().getFullYear()

const columns = [
  {
    title: '产品',
    links: [
      { label: '定价', href: '#pricing' },
      { label: 'AI Agents', href: '#team' },
      { label: '模型', href: '#features' },
      { label: '工具', href: '#features' },
      { label: '模板', href: '#showcase' },
    ],
  },
  {
    title: '资源',
    links: [
      { label: '帮助中心', href: '#faq' },
      { label: 'MetaDream Router', href: 'https://router.MetaDream.dev/', external: true },
      { label: '发现', href: '#showcase' },
      { label: '用例', href: '#team' },
      { label: '博客', href: '#top' },
    ],
  },
  {
    title: '公司',
    links: [
      { label: '关于我们', href: '#top' },
      { label: '加入我们', href: '#top' },
      { label: 'MetaGPT', href: 'https://github.com/FoundationAgents/MetaGPT', external: true },
      { label: 'OpenManus', href: 'https://github.com/FoundationAgents/OpenManus', external: true },
      { label: '隐私政策', href: '#top' },
    ],
  },
  {
    title: '社区',
    links: [
      { label: '探索者计划', href: '#top' },
      { label: 'X / Twitter', href: 'https://x.com/MetaDream_dev', external: true },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/showcase/MetaDream-dev', external: true },
      { label: 'Discord', href: 'https://discord.gg/NMrp44aahe', external: true },
      { label: 'GitHub', href: 'https://github.com/FoundationAgents', external: true },
    ],
  },
]
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer__top">
        <div class="footer__brand">
          <a class="footer__logo" href="#top" aria-label="MetaDream 首页">
            <span class="footer__mark"><AtomMark /></span>
            <span>MetaDream</span>
          </a>
          <p>把想法变成可销售的产品。</p>

          <button class="lang" type="button">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.1" />
              <path d="M1.8 8h12.4M8 1.8c1.7 1.8 2.5 3.9 2.5 6.2S9.7 12.4 8 14.2C6.3 12.4 5.5 10.3 5.5 8S6.3 3.6 8 1.8Z" stroke="currentColor" stroke-width="1.1" />
            </svg>
            中文
            <svg class="lang__chev" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>

          <div class="social" aria-label="社交媒体">
            <a href="https://x.com/MetaDream_dev" target="_blank" rel="noreferrer" aria-label="X / Twitter">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </a>
            <a href="https://github.com/FoundationAgents" target="_blank" rel="noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.1c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
              </svg>
            </a>
            <a href="https://discord.gg/NMrp44aahe" target="_blank" rel="noreferrer" aria-label="Discord">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 5.5h12v8H9l-3.5 3v-3H4v-8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
                <circle cx="7.72" cy="9.5" r=".9" fill="currentColor" />
                <circle cx="12.28" cy="9.5" r=".9" fill="currentColor" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/showcase/MetaDream-dev" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M5 8.2V15M5 5v.01M9.2 15v-4a2.4 2.4 0 0 1 4.8 0v4M9.2 8.2V15" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
              </svg>
            </a>
          </div>
        </div>

        <div class="footer__cols">
          <div v-for="col in columns" :key="col.title" class="footer__col">
            <h4>{{ col.title }}</h4>
            <a
              v-for="link in col.links"
              :key="link.label"
              :href="link.href"
              :target="link.external ? '_blank' : undefined"
              :rel="link.external ? 'noreferrer' : undefined"
            >
              {{ link.label }}
            </a>
          </div>
        </div>
      </div>

      <div class="footer__bottom">
        <span>© {{ year }} MetaMetaDream · 保留所有权利</span>
        <span class="footer__disclaimer">演示项目，参考 MetaDream.dev 的视觉与内容，与 MetaDream 官方无关。</span>
        <div class="footer__legal">
          <a href="#top">隐私政策</a>
          <a href="#top">服务条款</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding: 72px 0 28px;
  background: #0c0c0d;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.footer__top {
  display: grid;
  grid-template-columns: 1.5fr 2.8fr;
  gap: 64px;
}

.footer__logo {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.footer__mark {
  width: 24px;
  height: 24px;
  color: #fff;
}

.footer__brand p {
  margin-top: 14px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.42);
}

.lang {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 22px;
  padding: 7px 11px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.03);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  transition: background 0.2s ease, color 0.2s ease;
}

.lang:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
}

.lang svg {
  width: 14px;
  height: 14px;
}

.lang__chev {
  width: 11px !important;
  height: 11px !important;
  opacity: 0.5;
}

.social {
  display: flex;
  gap: 8px;
  margin-top: 24px;
}

.social a {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.03);
  color: rgba(255, 255, 255, 0.5);
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.social a:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.social svg {
  width: 14px;
  height: 14px;
}

.footer__cols {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
}

.footer__col {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.footer__col h4 {
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.85);
}

.footer__col a {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.42);
  transition: color 0.2s ease;
}

.footer__col a:hover {
  color: rgba(255, 255, 255, 0.85);
}

.footer__bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  margin-top: 56px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.32);
}

.footer__disclaimer {
  flex: 1;
  min-width: 240px;
  color: rgba(255, 255, 255, 0.24);
}

.footer__legal {
  display: flex;
  gap: 18px;
}

.footer__legal a:hover {
  color: rgba(255, 255, 255, 0.7);
}

@media (max-width: 960px) {
  .footer__top {
    grid-template-columns: 1fr;
    gap: 42px;
  }
}

@media (max-width: 640px) {
  .footer {
    padding-top: 54px;
  }

  .footer__cols {
    grid-template-columns: repeat(2, 1fr);
    gap: 30px 20px;
  }

  .footer__bottom {
    margin-top: 40px;
  }

  .footer__disclaimer {
    order: 3;
    flex-basis: 100%;
  }
}
</style>
