// ===== 状态 =====
let activeCat = "全部";
let keyword = "";

const $ = (sel) => document.querySelector(sel);

// ===== 渲染：Hero 焦点卡片 =====
function renderHero() {
  const top = [...GAMES].sort((a, b) => b.score - a.score)[0];
  $("#heroCard").innerHTML = `
    <div class="hero-cover" style="background:${top.gradient}">${top.icon}</div>
    <div class="hero-card-body">
      <h3>${top.name} <span class="game-score">★ ${top.score}</span></h3>
      <p>${top.tags.join(" · ")} ｜ ${top.platform}</p>
    </div>`;
  $("#heroCard").onclick = () => openModal(top.id);
  $("#statGames").textContent = GAMES.length;
}

// ===== 渲染：精选推荐 =====
function renderFeatured() {
  $("#featuredGrid").innerHTML = GAMES.filter(g => g.featured).map(g => `
    <div class="featured-card" data-id="${g.id}">
      <div class="f-icon">${g.icon}</div>
      <h3>${g.name} <span class="game-score">★ ${g.score}</span></h3>
      <p>${g.tags.join(" · ")}</p>
      <div class="f-reason">${g.reason}</div>
    </div>`).join("");
}

// ===== 渲染：筛选标签 =====
function renderTabs() {
  $("#filterTabs").innerHTML = CATEGORIES.map(c =>
    `<button class="tab ${c === activeCat ? "active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");
}

// ===== 渲染：游戏库 =====
function renderGames() {
  const list = GAMES.filter(g => {
    const matchCat = activeCat === "全部" || g.cat === activeCat;
    const kw = keyword.trim().toLowerCase();
    const matchKw = !kw || g.name.toLowerCase().includes(kw) ||
      g.tags.some(t => t.toLowerCase().includes(kw)) || g.cat.includes(kw);
    return matchCat && matchKw;
  });
  $("#emptyTip").hidden = list.length > 0;
  $("#gameGrid").innerHTML = list.map(g => `
    <div class="game-card" data-id="${g.id}">
      <div class="game-cover" style="background:${g.gradient}">${g.icon}</div>
      <div class="game-body">
        <h3>${g.name}</h3>
        <div class="game-tags">${g.tags.slice(0, 2).join(" · ")}</div>
        <div class="game-meta">
          <span class="game-cat">${g.cat}</span>
          <span class="game-score">★ ${g.score}</span>
        </div>
      </div>
    </div>`).join("");
}

// ===== 渲染：排行榜 =====
function renderRanking() {
  const top = [...GAMES].sort((a, b) => b.score - a.score).slice(0, 8);
  $("#rankingList").innerHTML = top.map((g, i) => `
    <li class="rank-item" data-id="${g.id}">
      <span class="rank-num">${i + 1}</span>
      <span class="rank-icon">${g.icon}</span>
      <div class="rank-info">
        <h3>${g.name}</h3>
        <p>${g.cat} ｜ ${g.tags.join(" · ")}</p>
      </div>
      <div class="rank-bar"><i style="width:${g.score * 10}%"></i></div>
      <span class="rank-score">${g.score}</span>
    </li>`).join("");
}

// ===== 渲染：资讯 =====
function renderNews() {
  $("#newsGrid").innerHTML = NEWS.map(n => `
    <article class="news-card">
      <span class="news-tag"># ${n.tag}</span>
      <h3>${n.title}</h3>
      <p>${n.summary}</p>
      <span class="news-date">📅 ${n.date}</span>
    </article>`).join("");
}

// ===== 详情弹窗 =====
function openModal(id) {
  const g = GAMES.find(x => x.id === id);
  if (!g) return;
  $("#modalBody").innerHTML = `
    <div class="modal-cover" style="background:${g.gradient}">${g.icon}</div>
    <div class="modal-body">
      <h2>${g.name}</h2>
      <p class="modal-sub">${g.tags.join(" · ")}</p>
      <div class="modal-score-row">
        <span class="score-badge">★ ${g.score} / 10</span>
        <span class="game-cat">${g.cat}</span>
      </div>
      <p class="modal-desc">${g.desc}</p>
      <div class="modal-info">
        <div><span>平台</span>${g.platform}</div>
        <div><span>发行年份</span>${g.release}</div>
        <div><span>开发商</span>${g.dev}</div>
        <div><span>参考售价</span>${g.price}</div>
      </div>
    </div>`;
  $("#modalMask").hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  $("#modalMask").hidden = true;
  document.body.style.overflow = "";
}

// ===== 事件绑定 =====
document.addEventListener("click", (e) => {
  const tab = e.target.closest(".tab");
  if (tab) {
    activeCat = tab.dataset.cat;
    renderTabs();
    renderGames();
    return;
  }
  const card = e.target.closest("[data-id]");
  if (card) openModal(Number(card.dataset.id));
});

$("#searchInput").addEventListener("input", (e) => {
  keyword = e.target.value;
  renderGames();
});

$("#modalClose").addEventListener("click", closeModal);
$("#modalMask").addEventListener("click", (e) => {
  if (e.target === $("#modalMask")) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

$("#subscribeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("#emailInput").value.trim();
  if (email) {
    $("#subscribeMsg").textContent = `✅ 订阅成功！每周精选将发送至 ${email}`;
    $("#emailInput").value = "";
  }
});

// ===== 初始化 =====
renderHero();
renderFeatured();
renderTabs();
renderGames();
renderRanking();
renderNews();