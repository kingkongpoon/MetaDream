// ================= 羊了个羊 · 三消小游戏 =================

const EMOJIS = ['🐑', '🥕', '🌿', '🧱', '🪨', '🌽', '🍀', '🥛', '🧶', '🔔'];
const SLOT_MAX = 7;        // 槽位容量
const TILE = 54;           // 卡牌边长
const STEP = 40;           // 层间错位步长

let tiles = [];            // 所有卡牌
let slot = [];             // 槽位中的卡牌 id
let history = [];          // 撤回记录
let tools = { undo: 3, pop: 3, shuffle: 1 };
let gameOver = false;

const board = document.getElementById('board');
const slotEl = document.getElementById('slot');
const overlay = document.getElementById('overlay');

// ---------- 关卡生成 ----------
function buildLevel() {
  tiles = [];
  slot = [];
  history = [];
  tools = { undo: 3, pop: 3, shuffle: 1 };
  gameOver = false;
  overlay.classList.add('hidden');

  // 总张数必须是 3 的倍数
  const total = 54;
  const layers = 6; // 6 层
  let id = 0;

  // 每种图案数量 = 3 的倍数
  const counts = [];
  let placed = 0;
  while (placed < total) {
    const e = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    const n = 3 * (1 + Math.floor(Math.random() * 3)); // 3/6/9 张
    if (placed + n > total) continue;
    counts.push({ emoji: e, n });
    placed += n;
  }
  // 打乱成牌堆（保证 3 的倍数，全部可消除）
  const pool = [];
  counts.forEach(c => { for (let i = 0; i < c.n; i++) pool.push(c.emoji); });
  shuffleArr(pool);

  // 逐层摆放：底层大、顶层小，带错位
  let idx = 0;
  for (let layer = 0; layer < layers && idx < pool.length; layer++) {
    const remain = pool.length - idx;
    const perLayer = layer === layers - 1 ? remain : Math.ceil(remain / (layers - layer));
    const cols = 7 - Math.floor(layer / 2);
    const rows = Math.ceil(perLayer / cols);
    for (let i = 0; i < perLayer && idx < pool.length; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      tiles.push({
        id: id++,
        emoji: pool[idx++],
        layer,
        x: c * STEP + layer * 12 + 20,
        y: r * STEP + layer * 12 + 20,
        removed: false,
      });
    }
  }

  const maxLayer = layers - 1;
  const boardW = 7 * STEP + maxLayer * 12 + 60;
  const boardH = 6 * STEP + maxLayer * 12 + 60;
  board.style.width = boardW + 'px';
  board.style.height = boardH + 'px';

  renderBoard();
  renderSlot();
  renderTools();
}

function shuffleArr(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ---------- 渲染 ----------
function isBlocked(tile) {
  // 被更高层的卡牌压住即不可点击（位置重叠判定）
  return tiles.some(t =>
    !t.removed && t.layer > tile.layer &&
    Math.abs(t.x - tile.x) < TILE - STEP + 1 &&
    Math.abs(t.y - tile.y) < TILE - STEP + 1
  );
}

function renderBoard() {
  board.innerHTML = '';
  tiles.forEach(t => {
    if (t.removed) return;
    const el = document.createElement('div');
    el.className = 'tile' + (isBlocked(t) ? ' blocked' : '');
    el.textContent = t.emoji;
    el.style.left = t.x + 'px';
    el.style.top = t.y + 'px';
    el.style.zIndex = t.layer * 10;
    el.dataset.id = t.id;
    if (!isBlocked(t)) {
      el.addEventListener('click', () => clickTile(t.id));
    }
    board.appendChild(el);
  });
}

function renderSlot() {
  slotEl.innerHTML = '';
  slot.forEach(id => {
    const t = tiles.find(t => t.id === id);
    const el = document.createElement('div');
    el.className = 'slot-tile';
    el.textContent = t.emoji;
    slotEl.appendChild(el);
  });
}

function renderTools() {
  document.getElementById('undo-count').textContent = tools.undo;
  document.getElementById('pop-count').textContent = tools.pop;
  document.getElementById('shuffle-count').textContent = tools.shuffle;
  document.getElementById('btn-undo').disabled = tools.undo <= 0 || history.length === 0 || gameOver;
  document.getElementById('btn-pop').disabled = tools.pop <= 0 || slot.length === 0 || gameOver;
  document.getElementById('btn-shuffle').disabled = tools.shuffle <= 0 || gameOver;
}

// ---------- 核心玩法 ----------
function clickTile(id) {
  if (gameOver) return;
  const t = tiles.find(t => t.id === id);
  if (t.removed || isBlocked(t)) return;

  t.removed = true;
  history.push({ type: 'pick', id });

  // 插入到槽位中同类图案旁边（排序聚合）
  const sameIdx = slot.map(sid => tiles.find(x => x.id === sid).emoji)
    .lastIndexOf(t.emoji);
  if (sameIdx >= 0) {
    slot.splice(slot.lastIndexOf(slot[sameIdx]) + 1, 0, id);
  } else {
    slot.push(id);
  }

  renderBoard();
  renderSlot();
  checkMatch();
}

function checkMatch() {
  const emojis = slot.map(sid => tiles.find(t => t.id === sid).emoji);
  const first = emojis[0];
  const matchCount = emojis.filter(e => e === first).length;

  if (matchCount >= 3) {
    // 消除 3 张
    const matchedIds = [];
    for (const sid of slot) {
      if (tiles.find(t => t.id === sid).emoji === first && matchedIds.length < 3) {
        matchedIds.push(sid);
      }
    }
    // 播放消除动画
    const children = slotEl.children;
    slot.forEach((sid, i) => {
      if (matchedIds.includes(sid)) children[i].classList.add('matched');
    });
    setTimeout(() => {
      slot = slot.filter(sid => !matchedIds.includes(sid));
      matchedIds.forEach(sid => { tiles.find(t => t.id === sid).removed = true; });
      renderSlot();
      renderBoard();
      renderTools();
      checkEnd();
    }, 300);
  } else {
    renderTools();
    checkEnd();
  }
}

function checkEnd() {
  const remain = tiles.filter(t => !t.removed).length;
  if (remain === 0 && slot.length === 0) {
    endGame(true);
  } else if (slot.length >= SLOT_MAX) {
    endGame(false);
  }
}

function endGame(win) {
  gameOver = true;
  document.getElementById('result-emoji').textContent = win ? '🎉' : '😵';
  document.getElementById('result-text').textContent = win ? '通关啦！你太棒了！' : '槽位满了，挑战失败…';
  setTimeout(() => overlay.classList.remove('hidden'), 350);
  renderTools();
}

// ---------- 道具 ----------
// 撤回：把最后一张牌从槽位退回棋盘
document.getElementById('btn-undo').addEventListener('click', () => {
  if (gameOver || tools.undo <= 0 || history.length === 0) return;
  const last = history.pop();
  if (last.type === 'pick') {
    if (slot.includes(last.id)) {
      slot = slot.filter(sid => sid !== last.id);
    } else {
      tiles.find(t => t.id === last.id).removed = false;
    }
  } else if (last.type === 'pop') {
    last.ids.forEach(sid => {
      tiles.find(t => t.id === sid).removed = false;
      slot.push(sid);
    });
  }
  tools.undo--;
  renderBoard();
  renderSlot();
  renderTools();
});

// 移出：把槽位前 3 张暂存（直接放回棋盘顶部重新可用）
document.getElementById('btn-pop').addEventListener('click', () => {
  if (gameOver || tools.pop <= 0 || slot.length === 0) return;
  const ids = slot.slice(0, 3);
  slot = slot.slice(3);
  ids.forEach(sid => {
    const t = tiles.find(t => t.id === sid);
    t.removed = false;
    // 放到最高层，保证可点击
    t.layer = Math.max(...tiles.filter(x => !x.removed).map(x => x.layer)) + 1;
    t.x = 20 + Math.random() * 200;
    t.y = 20 + Math.random() * 120;
  });
  history.push({ type: 'pop', ids });
  tools.pop--;
  renderBoard();
  renderSlot();
  renderTools();
  checkEnd();
});

// 洗牌：重排剩余卡牌的图案
document.getElementById('btn-shuffle').addEventListener('click', () => {
  if (gameOver || tools.shuffle <= 0) return;
  const remain = tiles.filter(t => !t.removed);
  const emojis = remain.map(t => t.emoji);
  shuffleArr(emojis);
  remain.forEach((t, i) => { t.emoji = emojis[i]; });
  tools.shuffle--;
  renderBoard();
  renderTools();
});

document.getElementById('btn-restart').addEventListener('click', buildLevel);
document.getElementById('btn-again').addEventListener('click', buildLevel);

// 启动
buildLevel();