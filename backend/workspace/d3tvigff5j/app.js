/* ============================================================
   Pulse — Landing Page 交互脚本
   零依赖，原生 JS
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 1. 导航滚动状态 ---------------- */
  var nav = document.getElementById('nav');
  var lastState = null;

  function onScroll() {
    var scrolled = window.scrollY > 12;
    if (scrolled !== lastState) {
      nav.classList.toggle('is-scrolled', scrolled);
      lastState = scrolled;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- 2. 移动端菜单 ---------------- */
  var burger = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');

  function closeMenu() {
    navLinks.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', '打开菜单');
  }

  burger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  });

  navLinks.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', function (e) {
    if (!navLinks.classList.contains('is-open')) return;
    if (!e.target.closest('.nav__inner')) closeMenu();
  });

  /* ---------------- 3. 滚动进场动画 ---------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  // 给同一容器内的兄弟元素加递增延迟
  revealEls.forEach(function (el) {
    var siblings = el.parentElement
      ? Array.prototype.filter.call(el.parentElement.children, function (c) {
          return c.classList && c.classList.contains('reveal');
        })
      : [];
    var idx = siblings.indexOf(el);
    if (idx > 0) el.style.setProperty('--d', Math.min(idx * 80, 400) + 'ms');
  });

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- 4. 数字滚动计数 ---------------- */
  function formatNumber(value, decimals) {
    if (decimals > 0) return value.toFixed(decimals);
    return Math.round(value).toLocaleString('en-US');
  }

  function runCounter(el) {
    var target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;
    var suffix = el.dataset.suffix || '';
    var raw = String(el.dataset.count);
    var decimals = raw.indexOf('.') > -1 ? 1 : 0;

    if (reduceMotion) {
      el.textContent = formatNumber(target, decimals) + suffix;
      return;
    }

    var duration = 1300;
    var start = null;

    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = formatNumber(target * eased, decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = formatNumber(target, decimals) + suffix;
    }
    requestAnimationFrame(tick);
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));

  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            co.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------------- 5. 价格月付 / 年付切换 ---------------- */
  var toggleBtns = Array.prototype.slice.call(document.querySelectorAll('.toggle__btn'));
  var amounts = Array.prototype.slice.call(document.querySelectorAll('.amount[data-month]'));

  toggleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cycle = btn.dataset.cycle;

      toggleBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      amounts.forEach(function (el) {
        var next = cycle === 'year' ? el.dataset.year : el.dataset.month;
        // 免费档位不算「/月」折扣，直接显示 0
        el.textContent = Number(next).toLocaleString('en-US');
        el.animate(
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'none' }
          ],
          { duration: reduceMotion ? 1 : 280, easing: 'cubic-bezier(.22,.61,.36,1)' }
        );
      });
    });
  });

  /* ---------------- 6. 试用表单校验 ---------------- */
  var form = document.getElementById('signupForm');
  var input = document.getElementById('email');
  var msg = document.getElementById('formMsg');

  function showMsg(text, isError) {
    msg.textContent = text;
    msg.classList.toggle('is-error', !!isError);
    msg.classList.add('is-visible');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = (input.value || '').trim();

      if (!value) {
        showMsg('请填写工作邮箱，我们会把试用链接发给你。', true);
        input.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        showMsg('邮箱格式好像不对，请检查一下。', true);
        input.focus();
        return;
      }

      var btn = form.querySelector('button');
      var original = btn.textContent;
      btn.disabled = true;
      btn.textContent = '提交中…';

      // 演示用：模拟请求
      setTimeout(function () {
        btn.disabled = false;
        btn.textContent = original;
        form.reset();
        showMsg('已发送！请查收 ' + value + ' 的试用开通邮件（14 天全功能）。', false);
      }, 700);
    });

    input.addEventListener('input', function () {
      if (msg.classList.contains('is-error')) msg.classList.remove('is-visible');
    });
  }

  /* ---------------- 7. 平滑滚动兜底（老浏览器） ---------------- */
  if (!('scrollBehavior' in document.documentElement.style)) {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id === '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 90);
      });
    });
  }
})();