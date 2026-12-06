/* 慕光 MUGUANG · 主逻辑 */
(function () {
  const LS_KEY = "muguang_lang";
  let lang = localStorage.getItem(LS_KEY) || "ko"; // 主打韩国市场，默认韩语
  if (!I18N[lang]) lang = "ko";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ---------- 语言切换 ---------- */
  function applyLang(l) {
    lang = l;
    localStorage.setItem(LS_KEY, l);
    document.documentElement.lang = l === "zh" ? "zh-CN" : l;
    const dict = I18N[l];

    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] != null) el.innerHTML = dict[key];
    });
    $$("[data-i18n-ph]").forEach((el) => {
      const key = el.getAttribute("data-i18n-ph");
      if (dict[key] != null) el.placeholder = dict[key];
    });
    $$(".lang-switch button").forEach((b) =>
      b.classList.toggle("active", b.dataset.lang === l)
    );
    renderProducts();
    // 若弹窗打开，刷新弹窗文案
    if (modal.classList.contains("open") && currentProduct != null) {
      fillModal(currentProduct);
    }
  }

  $$(".lang-switch button").forEach((b) =>
    b.addEventListener("click", () => applyLang(b.dataset.lang))
  );

  /* ---------- 商品渲染 ---------- */
  const grid = $("#productGrid");
  const fmt = (n) => I18N[lang].price_unit + n.toLocaleString("en-US");

  function renderProducts() {
    const dict = I18N[lang];
    grid.innerHTML = PRODUCTS.map((p, i) => `
      <article class="product-card reveal visible" data-index="${i}">
        <div class="product-photo">
          <img src="${p.img}" alt="${p.name[lang]}" loading="lazy">
          ${p.tag ? `<span class="product-tag">${dict[p.tag]}</span>` : ""}
        </div>
        <div class="product-body">
          <p class="product-cat">${p.cat[lang]}</p>
          <h3 class="product-name">${p.name[lang]}</h3>
          <p class="product-price">${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}${fmt(p.price)}</p>
        </div>
      </article>`).join("");

    $$(".product-card").forEach((card) =>
      card.addEventListener("click", () => openModal(+card.dataset.index))
    );
  }

  /* ---------- 商品弹窗 ---------- */
  const modal = $("#productModal");
  let currentProduct = null;

  function fillModal(i) {
    const p = PRODUCTS[i];
    const dict = I18N[lang];
    $("#modalImg").src = p.img;
    $("#modalImg").alt = p.name[lang];
    $("#modalCat").textContent = p.cat[lang];
    $("#modalName").textContent = p.name[lang];
    $("#modalPrice").innerHTML =
      (p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : "") + fmt(p.price);
    $("#modalDesc").textContent = p.desc[lang];
    $("#modalMeta").innerHTML = `
      <li><strong>${dict.meta_fabric}</strong> · ${p.fabric[lang]}</li>
      <li><strong>${dict.meta_size}</strong> · ${dict.size_val}</li>
      <li><strong>${dict.meta_ship}</strong> · ${dict.ship_val}</li>`;
    $("#modalCta").href =
      "mailto:hello@muguang.kr?subject=" +
      encodeURIComponent("[MUGUANG] " + p.name.en + " / " + p.name.ko);
  }

  function openModal(i) {
    currentProduct = i;
    fillModal(i);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    currentProduct = null;
  }
  $("#modalClose").addEventListener("click", closeModal);
  $("#modalBackdrop").addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  /* ---------- 订阅表单 ---------- */
  $("#subscribeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    $("#subscribeMsg").textContent = I18N[lang].ct_ok;
    $("#subscribeEmail").value = "";
  });

  /* ---------- 移动端菜单 ---------- */
  const nav = $("#mainNav");
  $("#navToggle").addEventListener("click", () => nav.classList.toggle("open"));
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") nav.classList.remove("open");
  });

  /* ---------- 滚动效果 ---------- */
  const header = $("#siteHeader");
  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 10);
  }, { passive: true });

  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        io.unobserve(en.target);
      }
    }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- 初始化 ---------- */
  applyLang(lang);
})();