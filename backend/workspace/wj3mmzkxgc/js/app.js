// ==================== 应用逻辑 ====================

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const state = {
  activeCategory: "all",
  activeSort: "default",
  keyword: "",
  bannerIndex: 0,
  bannerTimer: null,
  currentShopId: null,
  cart: {},          // { shopId: { dishId: qty } }
  address: { name: "李明", phone: "138****6688", detail: "橙意大厦 · 科技园店 A 座 12 层" },
  orders: [],
  pendingOrder: null,
  deliveryTime: DELIVERY_TIMES[0],
};

/* ---------- 工具 ---------- */
function money(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

function showToast(msg) {
  const toast = $("#toast");
  toast.textContent = msg;
  toast.classList.add("on");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("on"), 1800);
}

function getShop(id) {
  return SHOPS.find((s) => s.id === id);
}

function getDish(shopId, dishId) {
  const shop = getShop(shopId);
  if (!shop) return null;
  for (const g of shop.menu) {
    const hit = g.items.find((i) => i.id === dishId);
    if (hit) return hit;
  }
  return null;
}

function cartCount(shopId) {
  const c = state.cart[shopId];
  if (!c) return 0;
  return Object.values(c).reduce((a, b) => a + b, 0);
}

function cartTotal(shopId) {
  const c = state.cart[shopId];
  if (!c) return 0;
  let sum = 0;
  for (const [dishId, qty] of Object.entries(c)) {
    const dish = getDish(shopId, dishId);
    if (dish) sum += dish.price * qty;
  }
  return Math.round(sum * 100) / 100;
}

function totalCartCount() {
  return Object.keys(state.cart).reduce((sum, sid) => sum + cartCount(sid), 0);
}

/* ---------- 页面切换 ---------- */
function showPage(id) {
  $$(".page").forEach((p) => p.classList.toggle("active", p.id === id));
  const body = $(".page.active .home-body, .page.active .menu-list, .page.active .checkout-body, .page.active .orders-body");
  if (body) body.scrollTop = 0;
}

/* ---------- 首页：轮播 ---------- */
function renderBanners() {
  const track = $("#bannerTrack");
  track.innerHTML = BANNERS.map(
    (b) => `
    <div class="banner-slide" style="background:${b.bg}">
      <h3>${b.title}</h3>
      <p>${b.desc}</p>
      <span class="banner-emoji">${b.emoji}</span>
    </div>`
  ).join("");
  $("#bannerDots").innerHTML = BANNERS.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("");
  startBanner();
}

function startBanner() {
  clearInterval(state.bannerTimer);
  state.bannerTimer = setInterval(() => {
    state.bannerIndex = (state.bannerIndex + 1) % BANNERS.length;
    updateBanner();
  }, 3800);
}

function updateBanner() {
  $("#bannerTrack").style.transform = `translateX(-${state.bannerIndex * 100}%)`;
  $$("#bannerDots i").forEach((d, i) => d.classList.toggle("on", i === state.bannerIndex));
}

/* ---------- 首页：分类 ---------- */
function renderCategories() {
  const grid = $("#categoryGrid");
  grid.innerHTML = CATEGORIES.map(
    (c) => `
    <button class="cat-item ${c.id === state.activeCategory ? "on" : ""}" data-cat="${c.id}">
      <span class="cat-emoji">${c.emoji}</span>
      <span>${c.name}</span>
    </button>`
  ).join("");
}

/* ---------- 首页：筛选 ---------- */
function renderFilters() {
  $("#filterBar").innerHTML = SORTS.map(
    (s) =>
      `<button class="filter-chip ${s.id === state.activeSort ? "on" : ""}" data-sort="${s.id}">${s.name}</button>`
  ).join("");
}

/* ---------- 首页：商家列表 ---------- */
function filteredShops() {
  let list = SHOPS.slice();
  if (state.activeCategory !== "all") {
    list = list.filter((s) => s.category === state.activeCategory);
  }
  if (state.keyword.trim()) {
    const kw = state.keyword.trim().toLowerCase();
    list = list.filter(
      (s) =>
        s.name.toLowerCase().includes(kw) ||
        s.menu.some((g) => g.items.some((i) => i.name.toLowerCase().includes(kw)))
    );
  }
  if (state.activeSort === "sales") list.sort((a, b) => b.sales - a.sales);
  if (state.activeSort === "rating") list.sort((a, b) => b.rating - a.rating);
  if (state.activeSort === "distance") list.sort((a, b) => a.deliveryTime - b.deliveryTime);
  return list;
}

function starText(rating) {
  return "★★★★★".slice(0, Math.round(rating)) + "☆☆☆☆☆".slice(0, 5 - Math.round(rating));
}

function renderShops() {
  const list = filteredShops();
  const wrap = $("#shopList");
  const empty = $("#shopEmpty");

  if (!list.length) {
    wrap.innerHTML = "";
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  wrap.innerHTML = list
    .map((s) => {
      const cartNum = cartCount(s.id);
      return `
      <article class="shop-card" data-shop="${s.id}">
        <div class="shop-cover" style="background:${s.bg}">
          <span>${s.cover}</span>
          ${s.deliveryFee === 0 ? '<span class="badge">免配送</span>' : ""}
        </div>
        <div class="shop-info">
          <div class="shop-name">${s.name}</div>
          <div class="shop-meta">
            <span class="rating">${s.rating}</span>
            <span class="stars">${starText(s.rating)}</span>
            <span>月售 ${s.sales}</span>
          </div>
          <div class="shop-tags">
            ${s.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
            <span class="tag plain">起送 ¥${s.minOrder}</span>
          </div>
          <div class="shop-promo">🎁 ${s.promo}</div>
          <div class="shop-bottom">
            <span class="price-line">配送 <b>¥${s.deliveryFee}</b></span>
            <span class="time-line"><b>${s.deliveryTime}</b> 分钟送达</span>
          </div>
          ${cartNum ? `<div class="shop-cart-hint">🛒 购物车已选 ${cartNum} 件</div>` : ""}
        </div>
      </article>`;
    })
    .join("");
}

/* ---------- 店铺页 ---------- */
function openShop(shopId) {
  const shop = getShop(shopId);
  if (!shop) return;
  state.currentShopId = shopId;

  $("#shopHeaderName").textContent = shop.name;
  $("#shopHero").innerHTML = `
    <div class="hero-cover" style="background:${shop.bg}">${shop.cover}</div>
    <div>
      <h2>${shop.name}</h2>
      <div class="hero-meta">
        <span class="rating">${shop.rating}</span>
        <span class="stars">${starText(shop.rating)}</span>
        <span>月售 ${shop.sales}</span>
        <span>${shop.deliveryTime} 分钟</span>
      </div>
      <span class="hero-notice">📢 ${shop.notice}</span>
    </div>`;

  renderMenuNav(shop);
  renderMenuList(shop);
  renderCartBar();
  showPage("page-shop");
}

function renderMenuNav(shop) {
  $("#menuNav").innerHTML = shop.menu
    .map((g, i) => `<div class="nav-item ${i === 0 ? "on" : ""}" data-group="${i}">${g.group}</div>`)
    .join("");
}

function renderMenuList(shop) {
  $("#menuList").innerHTML = shop.menu
    .map(
      (g, gi) => `
    <div class="menu-group" id="group-${gi}">
      <div class="menu-group-title">${g.group}</div>
      ${g.items
        .map((d) => {
          const qty = state.cart[shop.id]?.[d.id] || 0;
          return `
          <div class="dish-row">
            <div class="dish-emoji">${d.emoji}</div>
            <div class="dish-info">
              <div class="dish-name">${d.name}</div>
              <div class="dish-desc">${d.desc}</div>
              <div class="dish-sales">月售 ${d.sales}</div>
              <div class="dish-bottom">
                <span class="dish-price"><small>¥</small>${money(d.price)}</span>
                ${
                  qty > 0
                    ? `<div class="qty-ctrl">
                        <button class="qty-btn" data-action="minus" data-dish="${d.id}">−</button>
                        <span class="qty-num">${qty}</span>
                        <button class="qty-btn" data-action="plus" data-dish="${d.id}">＋</button>
                      </div>`
                    : `<button class="add-btn" data-action="add" data-dish="${d.id}">＋</button>`
                }
              </div>
            </div>
          </div>`;
        })
        .join("")}
    </div>`
    )
    .join("");
}

function renderCartBar() {
  const shopId = state.currentShopId;
  const shop = getShop(shopId);
  const bar = $("#cartBar");
  if (!shop) return;

  const count = cartCount(shopId);
  const total = cartTotal(shopId);
  const deliveryFree = shop.deliveryFee === 0;

  if (count === 0) {
    bar.innerHTML = `
      <div class="cart-icon-wrap">🛒<span class="cart-badge" style="display:none"></span></div>
      <div class="cart-summary">
        <div class="cart-total" style="color:#8b8f9a;font-size:14px">未选购商品</div>
        <div class="cart-delivery">配送费 ¥${shop.deliveryFee}${deliveryFree ? "（已免配送费）" : ""}</div>
      </div>
      <button class="cart-go" disabled>去结算 ¥${shop.minOrder} 起送</button>`;
    return;
  }

  const gap = shop.minOrder - total;
  bar.innerHTML = `
    <div class="cart-icon-wrap" data-action="open-cart">🛒
      <span class="cart-badge">${count}</span>
    </div>
    <div class="cart-summary" data-action="open-cart">
      <div class="cart-total"><small>¥</small>${money(total)}</div>
      <div class="cart-delivery">${gap > 0 ? `还差 ¥${money(gap)} 起送` : "已满足起送价"}</div>
    </div>
    <button class="cart-go" data-action="go-checkout" ${gap > 0 ? "disabled" : ""}>
      ${gap > 0 ? `还差 ¥${money(gap)}` : "去结算"}
    </button>`;
}

/* ---------- 购物车操作 ---------- */
function changeQty(dishId, delta, btn) {
  const shopId = state.currentShopId;
  if (!state.cart[shopId]) state.cart[shopId] = {};
  const c = state.cart[shopId];
  c[dishId] = (c[dishId] || 0) + delta;
  if (c[dishId] <= 0) delete c[dishId];
  if (!Object.keys(c).length) delete state.cart[shopId];

  renderMenuList(getShop(shopId));
  renderCartBar();
  if (delta > 0 && btn) flyToCart(btn);
}

function flyToCart(btn) {
  const shell = $(".phone-shell");
  const from = btn.getBoundingClientRect();
  const to = $(".cart-icon-wrap").getBoundingClientRect();
  const dot = document.createElement("div");
  dot.className = "fly-dot";
  const shellRect = shell.getBoundingClientRect();
  dot.style.left = from.left - shellRect.left + from.width / 2 - 8 + "px";
  dot.style.top = from.top - shellRect.top + from.height / 2 - 8 + "px";
  shell.appendChild(dot);

  const dx = to.left - from.left;
  const dy = to.top - from.top;
  dot.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 40}px) scale(1.15)`, opacity: 0.95, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0.2 },
    ],
    { duration: 520, easing: "cubic-bezier(.3,.7,.4,1)" }
  ).onfinish = () => {
    dot.remove();
    const badge = $(".cart-icon-wrap .cart-badge");
    if (badge) {
      badge.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 260 });
    }
  };
}

/* ---------- 购物车弹层 ---------- */
function openCartPanel() {
  const shopId = state.currentShopId;
  const shop = getShop(shopId);
  const cart = state.cart[shopId] || {};
  const panel = $("#cartPanel");

  const entries = Object.entries(cart);
  if (!entries.length) {
    showToast("购物车还是空的～");
    return;
  }

  panel.innerHTML = `
    <div class="cart-panel-head">
      <b>购物车（${cartCount(shopId)} 件）</b>
      <button class="clear-cart" data-action="clear-cart">🗑 清空</button>
    </div>
    <div class="cart-items">
      ${entries
        .map(([dishId, qty]) => {
          const d = getDish(shopId, dishId);
          return `
          <div class="cart-item">
            <span class="cart-item-name">${d.emoji} ${d.name}</span>
            <div class="qty-ctrl">
              <button class="qty-btn" data-action="minus" data-dish="${dishId}">−</button>
              <span class="qty-num">${qty}</span>
              <button class="qty-btn" data-action="plus" data-dish="${dishId}">＋</button>
            </div>
            <span class="cart-item-price">¥${money(d.price * qty)}</span>
          </div>`;
        })
        .join("")}
    </div>`;

  $("#cartMask").classList.add("on");
  panel.classList.add("on");
}

function closeCartPanel() {
  $("#cartMask").classList.remove("on");
  $("#cartPanel").classList.remove("on");
}

function clearCart() {
  delete state.cart[state.currentShopId];
  closeCartPanel();
  renderMenuList(getShop(state.currentShopId));
  renderCartBar();
  showToast("已清空购物车");
}

/* ---------- 结算页 ---------- */
function goCheckout() {
  const shopId = state.currentShopId;
  const shop = getShop(shopId);
  const cart = state.cart[shopId] || {};
  const entries = Object.entries(cart);
  if (!entries.length) {
    showToast("请先选购商品");
    return;
  }

  const subtotal = cartTotal(shopId);
  const discount = subtotal >= 50 ? 15 : subtotal >= 30 ? 8 : 0;
  const deliveryFee = shop.deliveryFee;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  state.pendingOrder = { shopId, subtotal, discount, deliveryFee, total };

  $("#checkoutBody").innerHTML = `
    <div class="card">
      <div class="addr-row" data-action="edit-address">
        <span class="addr-icon">📍</span>
        <div class="addr-main">
          <div class="addr-line1">${state.address.detail}<span>${state.address.name} ${state.address.phone}</span></div>
          <div class="addr-line2">点击修改收货地址</div>
        </div>
        <span style="color:#c3c8d0">›</span>
      </div>
    </div>

    <div class="card">
      <div class="shop-line">${shop.cover} ${shop.name}</div>
      ${entries
        .map(([dishId, qty]) => {
          const d = getDish(shopId, dishId);
          return `
          <div class="co-item">
            <span class="co-emoji">${d.emoji}</span>
            <span class="co-name">${d.name}</span>
            <span class="co-qty">x${qty}</span>
            <span class="co-price">¥${money(d.price * qty)}</span>
          </div>`;
        })
        .join("")}
    </div>

    <div class="card">
      <div class="fee-row"><span>商品小计</span><span>¥${money(subtotal)}</span></div>
      <div class="fee-row"><span>配送费</span><span>¥${money(deliveryFee)}</span></div>
      ${discount ? `<div class="fee-row discount"><span>满减优惠</span><span>-¥${money(discount)}</span></div>` : ""}
      <div class="fee-row total"><span>合计</span><span>¥${money(total)}</span></div>
    </div>

    <div class="card">
      <div class="opt-row" data-action="pick-time">
        <span>送达时间</span>
        <span class="opt-val">${state.deliveryTime} ›</span>
      </div>
      <div class="opt-row" data-action="pick-pay">
        <span>支付方式</span>
        <span class="opt-val">模拟支付（在线）›</span>
      </div>
      <div class="opt-row" data-action="add-note">
        <span>订单备注</span>
        <span class="opt-val">口味偏好、放门口等 ›</span>
      </div>
    </div>`;

  $("#checkoutFooter").innerHTML = `
    <div class="co-total">合计<b>¥${money(total)}</b></div>
    <button class="pay-btn" data-action="open-pay">提交订单</button>`;

  showPage("page-checkout");
}

function openPayDialog() {
  if (!state.pendingOrder) return;
  $("#payAmount").textContent = money(state.pendingOrder.total);
  $("#payMask").classList.add("on");
  $("#payDialog").classList.add("on");
}

function closePayDialog() {
  $("#payMask").classList.remove("on");
  $("#payDialog").classList.remove("on");
}

function confirmPay() {
  const o = state.pendingOrder;
  if (!o) return;
  const shop = getShop(o.shopId);
  const cart = state.cart[o.shopId] || {};

  state.orders.unshift({
    id: "MD" + Date.now().toString().slice(-8),
    shopId: o.shopId,
    shopName: shop.name,
    shopCover: shop.cover,
    items: Object.entries(cart).map(([dishId, qty]) => {
      const d = getDish(o.shopId, dishId);
      return { name: d.name, emoji: d.emoji, qty, price: d.price };
    }),
    total: o.total,
    status: 0, // 0 待接单 1 配送中 2 已完成
    time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
    deliveryTime: state.deliveryTime,
  });

  delete state.cart[o.shopId];
  state.pendingOrder = null;
  closePayDialog();
  renderShops();
  renderCartBar();
  renderOrders();
  showPage("page-orders");
  showToast("下单成功，等待商家接单 🎉");
}

/* ---------- 订单页 ---------- */
const STATUS_TEXT = ["待商家接单", "骑手配送中", "订单已完成"];

function renderOrders() {
  const body = $("#ordersBody");
  if (!state.orders.length) {
    body.innerHTML = `
      <div class="empty-box">
        <div class="empty-emoji">🧾</div>
        <div class="empty-text">还没有订单，去逛逛吧～</div>
      </div>`;
    return;
  }

  body.innerHTML = state.orders
    .map((o) => {
      const steps = ["已下单", "商家接单", "配送中", "已送达"];
      const current = o.status === 2 ? 3 : o.status === 1 ? 2 : 0;
      return `
      <div class="order-card">
        <div class="order-head">
          <span class="order-shop">${o.shopCover} ${o.shopName}</span>
          <span class="order-status ${o.status === 2 ? "done" : ""}">${STATUS_TEXT[o.status]}</span>
        </div>
        <div class="order-items">
          ${o.items.map((i) => `<span class="order-chip">${i.emoji} ${i.name} x${i.qty}</span>`).join("")}
        </div>
        <div class="order-progress">
          ${steps
            .map((s, i) => `<div class="op-step ${i <= current ? "done" : ""}"><div class="op-dot"></div>${s}</div>`)
            .join("")}
        </div>
        <div class="order-foot">
          <span>${o.id} · ${o.time} · 预计 ${o.deliveryTime} 送达</span>
          <b>¥${money(o.total)}</b>
        </div>
      </div>`;
    })
    .join("");
}

/* ---------- 地址弹窗 ---------- */
function openAddressDialog() {
  $("#addrName").value = state.address.name;
  $("#addrPhone").value = state.address.phone;
  $("#addrDetail").value = state.address.detail;
  $("#addrMask").classList.add("on");
  $("#addrDialog").classList.add("on");
}

function closeAddressDialog() {
  $("#addrMask").classList.remove("on");
  $("#addrDialog").classList.remove("on");
}

function saveAddress() {
  const name = $("#addrName").value.trim();
  const phone = $("#addrPhone").value.trim();
  const detail = $("#addrDetail").value.trim();
  if (!name || !phone || !detail) {
    showToast("请填写完整的地址信息");
    return;
  }
  state.address = { name, phone, detail };
  $("#homeAddress").textContent = detail;
  closeAddressDialog();
  showToast("地址已保存");
}

/* ---------- 事件绑定 ---------- */
function bindEvents() {
  // 轮播手势
  const bannerWrap = $(".banner-wrap");
  let touchStartX = 0;
  bannerWrap.addEventListener("touchstart", (e) => (touchStartX = e.touches[0].clientX), { passive: true });
  bannerWrap.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      state.bannerIndex = (state.bannerIndex + (dx < 0 ? 1 : BANNERS.length - 1)) % BANNERS.length;
      updateBanner();
      startBanner();
    }
  });

  // 搜索
  $("#searchInput").addEventListener("input", (e) => {
    state.keyword = e.target.value;
    renderShops();
  });
  $("#searchInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") renderShops();
  });

  // 分类
  $("#categoryGrid").addEventListener("click", (e) => {
    const btn = e.target.closest(".cat-item");
    if (!btn) return;
    state.activeCategory = btn.dataset.cat;
    renderCategories();
    renderShops();
  });

  // 排序
  $("#filterBar").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    state.activeSort = btn.dataset.sort;
    renderFilters();
    renderShops();
  });

  // 商家卡片
  $("#shopList").addEventListener("click", (e) => {
    const card = e.target.closest(".shop-card");
    if (card) openShop(card.dataset.shop);
  });

  // 店铺菜单导航
  $("#menuNav").addEventListener("click", (e) => {
    const item = e.target.closest(".nav-item");
    if (!item) return;
    $$("#menuNav .nav-item").forEach((n) => n.classList.toggle("on", n === item));
    const target = $("#group-" + item.dataset.group);
    if (target) $("#menuList").scrollTo({ top: target.offsetTop - 6, behavior: "smooth" });
  });

  // 菜品加减
  $("#menuList").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const dishId = btn.dataset.dish;
    if (btn.dataset.action === "add" || btn.dataset.action === "plus") changeQty(dishId, 1, btn);
    if (btn.dataset.action === "minus") changeQty(dishId, -1, btn);
  });

  // 购物车面板加减
  $("#cartPanel").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    if (btn.dataset.action === "clear-cart") {
      clearCart();
      return;
    }
    const dishId = btn.dataset.dish;
    if (btn.dataset.action === "plus") changeQty(dishId, 1, null);
    if (btn.dataset.action === "minus") changeQty(dishId, -1, null);
    openCartPanel();
  });

  // 全局 data-action
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const action = el.dataset.action;

    switch (action) {
      case "back-home":
        showPage("page-home");
        break;
      case "go-orders":
        renderOrders();
        showPage("page-orders");
        break;
      case "open-cart":
        openCartPanel();
        break;
      case "close-cart":
        closeCartPanel();
        break;
      case "go-checkout":
        goCheckout();
        break;
      case "back-shop":
        showPage("page-shop");
        break;
      case "edit-address":
        openAddressDialog();
        break;
      case "close-address":
        closeAddressDialog();
        break;
      case "save-address":
        saveAddress();
        break;
      case "open-pay":
        openPayDialog();
        break;
      case "close-pay":
        closePayDialog();
        break;
      case "confirm-pay":
        confirmPay();
        break;
      case "do-search":
        state.keyword = $("#searchInput").value;
        renderShops();
        break;
      case "pick-time":
        showToast("已选择「" + state.deliveryTime + "」送达");
        break;
      case "pick-pay":
        showToast("演示版仅支持模拟支付");
        break;
      case "add-note":
        showToast("备注功能演示中暂未开放");
        break;
    }
  });

  // 蒙层点击关闭
  $("#cartMask").addEventListener("click", closeCartPanel);
  $("#addrMask").addEventListener("click", closeAddressDialog);
  $("#payMask").addEventListener("click", closePayDialog);
}

/* ---------- 初始化 ---------- */
function init() {
  $("#homeAddress").textContent = state.address.detail;
  renderBanners();
  renderCategories();
  renderFilters();
  renderShops();
  renderOrders();
  bindEvents();

  // 模拟订单状态推进
  setInterval(() => {
    let changed = false;
    state.orders.forEach((o) => {
      if (o.status < 2 && Math.random() < 0.25) {
        o.status += 1;
        changed = true;
      }
    });
    if (changed) renderOrders();
  }, 6000);
}

document.addEventListener("DOMContentLoaded", init);
