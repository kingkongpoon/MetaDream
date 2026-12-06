/* ===== ATOMU main script ===== */
(function () {
  let lang = localStorage.getItem("atomu_lang") || "en";
  let activeFilter = "all";

  const $ = (s) => document.querySelector(s);
  const t = (key) => I18N[lang][key] || key;

  /* ---------- Product SVG art ---------- */
  function productArt(p) {
    const [c1, c2] = p.hue;
    const gid = "g_" + p.id;
    const grad = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>
    </linearGradient></defs>`;
    const bg = `<circle cx="100" cy="100" r="86" fill="${c2}" opacity=".14"/>
      <ellipse cx="100" cy="100" rx="92" ry="34" fill="none" stroke="${c1}" stroke-width=".8" opacity=".35" transform="rotate(-20 100 100)"/>`;
    const label = `<text x="100" y="0" text-anchor="middle" fill="#171410" font-family="Georgia" font-size="9" letter-spacing="2">ATOMU</text>`;
    let shape = "";
    switch (p.art) {
      case "serum":
        shape = `<rect x="76" y="70" width="48" height="92" rx="9" fill="url(#${gid})"/>
          <rect x="88" y="44" width="24" height="30" rx="4" fill="#121110" stroke="${c1}"/>
          <rect x="97" y="30" width="6" height="16" fill="${c1}"/>
          <g transform="translate(0 122)">${label}</g>`;
        break;
      case "jar":
        shape = `<rect x="62" y="92" width="76" height="62" rx="12" fill="url(#${gid})"/>
          <rect x="58" y="74" width="84" height="22" rx="8" fill="#121110" stroke="${c1}"/>
          <g transform="translate(0 128)">${label}</g>`;
        break;
      case "bottle":
        shape = `<path d="M84 60 h32 v18 c14 10 18 24 18 40 v34 a10 10 0 0 1 -10 10 h-48 a10 10 0 0 1 -10 -10 v-34 c0-16 4-30 18-40 z" fill="url(#${gid})"/>
          <rect x="86" y="42" width="28" height="20" rx="4" fill="#121110" stroke="${c1}"/>
          <g transform="translate(0 130)">${label}</g>`;
        break;
      case "lipstick":
        shape = `<rect x="82" y="112" width="36" height="52" rx="5" fill="#121110" stroke="${c1}"/>
          <rect x="86" y="92" width="28" height="24" fill="${c2}"/>
          <path d="M88 92 v-30 c0-8 6-14 12-16 l12 8 v38 z" fill="url(#${gid})"/>
          <g transform="translate(0 146)"><text x="100" y="0" text-anchor="middle" fill="${c1}" font-family="Georgia" font-size="9" letter-spacing="2">ATOMU</text></g>`;
        break;
      case "compact":
        shape = `<circle cx="100" cy="106" r="46" fill="url(#${gid})"/>
          <circle cx="100" cy="106" r="46" fill="none" stroke="#121110" stroke-width="3"/>
          <circle cx="100" cy="106" r="30" fill="#121110" opacity=".18"/>
          <g transform="translate(0 110)">${label}</g>`;
        break;
      case "perfume":
        shape = `<rect x="66" y="80" width="68" height="84" rx="10" fill="url(#${gid})" opacity=".92"/>
          <rect x="88" y="58" width="24" height="24" fill="${c2}"/>
          <rect x="84" y="40" width="32" height="20" rx="4" fill="#121110" stroke="${c1}"/>
          <g transform="translate(0 128)">${label}</g>`;
        break;
    }
    return `<svg viewBox="0 0 200 200">${grad}${bg}${shape}</svg>`;
  }

  /* ---------- Renderers ---------- */
  function renderStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = lang === "zh" ? "阿童木 ATOMU · 高端美妆" : "ATOMU · Luxury Beauty";
    document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    $("#langLabel").textContent = lang === "zh" ? "EN" : "中文";

    // marquee (duplicated for seamless loop)
    const items = I18N[lang].marquee.map((m) => `<span>${m} ✦</span>`).join("");
    $("#marqueeTrack").innerHTML = items + items;

    // contact links
    const waUrl = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(t("wa_msg"))}`;
    $("#waLink").href = waUrl;
    $("#waFloat").href = waUrl;
    $("#mailText").textContent = CONTACT.email;

    // product select options
    const sel = $("#productSelect");
    sel.innerHTML =
      `<option value="all">${t("f_all")}</option>` +
      PRODUCTS.map((p) => `<option value="${p.id}">${p[lang].name}</option>`).join("");
  }

  function renderFilters() {
    const cats = ["all", "skincare", "makeup", "fragrance"];
    $("#filters").innerHTML = cats
      .map((c) => {
        const label = c === "all" ? t("filter_all") : t("cat_" + c);
        return `<button class="filter-btn ${c === activeFilter ? "active" : ""}" data-cat="${c}">${label}</button>`;
      })
      .join("");
    $("#filters").querySelectorAll(".filter-btn").forEach((btn) =>
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.cat;
        renderFilters();
        renderProducts();
      })
    );
  }

  function renderProducts() {
    const list = PRODUCTS.filter((p) => activeFilter === "all" || p.cat === activeFilter);
    $("#productGrid").innerHTML = list
      .map((p) => {
        const d = p[lang];
        return `<article class="product-card visible">
          <div class="product-visual" style="background:linear-gradient(160deg,${p.hue[1]}22,transparent)">
            <span class="product-tag">${t("tag_" + p.tag)}</span>
            ${productArt(p)}
          </div>
          <div class="product-body">
            <p class="product-cat">${t("cat_" + p.cat)}</p>
            <h3>${d.name}</h3>
            <p class="product-desc">${d.desc}</p>
            <div class="product-foot">
              <span class="product-price">${p.price}</span>
              <button class="product-inquire" data-id="${p.id}">${t("inquire")} →</button>
            </div>
          </div>
        </article>`;
      })
      .join("");
    $("#productGrid").querySelectorAll(".product-inquire").forEach((btn) =>
      btn.addEventListener("click", () => {
        $("#productSelect").value = btn.dataset.id;
        document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
      })
    );
  }

  function renderAll() {
    renderStatic();
    renderFilters();
    renderProducts();
  }

  /* ---------- Language toggle ---------- */
  $("#langToggle").addEventListener("click", () => {
    lang = lang === "en" ? "zh" : "en";
    localStorage.setItem("atomu_lang", lang);
    renderAll();
  });

  /* ---------- Inquiry form → mailto ---------- */
  $("#inquiryForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const pid = f.product.value;
    const prod = pid === "all" ? t("f_all") : PRODUCTS.find((p) => p.id === pid)[lang].name;
    const body = [
      `${t("f_name")}: ${f.name.value}`,
      `${t("f_email")}: ${f.email.value}`,
      `${t("f_product")}: ${prod}`,
      "",
      f.message.value
    ].join("\n");
    window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(t("mail_subject"))}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Newsletter (front-end demo, stores locally) ---------- */
  $("#nlForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = e.target.querySelector("input").value;
    const list = JSON.parse(localStorage.getItem("atomu_subscribers") || "[]");
    if (!list.includes(email)) list.push(email);
    localStorage.setItem("atomu_subscribers", JSON.stringify(list));
    e.target.hidden = true;
    $("#nlDone").hidden = false;
  });

  /* ---------- Nav & scroll effects ---------- */
  const nav = $("#nav");
  window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 30));
  $("#menuBtn").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
  $("#navLinks").querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => $("#navLinks").classList.remove("open"))
  );

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add("visible")),
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  $("#year").textContent = new Date().getFullYear();
  renderAll();
})();
