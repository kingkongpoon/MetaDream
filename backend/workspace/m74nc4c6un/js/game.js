(() => {
  'use strict';

  const SIZE = 4;
  const WIN_VALUE = 1024;
  const BEST_KEY = 'game1024_best';

  const tileLayer = document.getElementById('tile-layer');
  const gridBg = document.getElementById('grid-bg');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');
  const overlay = document.getElementById('overlay');
  const overlayText = document.getElementById('overlay-text');
  const continueBtn = document.getElementById('continue-btn');
  const retryBtn = document.getElementById('retry-btn');
  const newGameBtn = document.getElementById('new-game');
  const board = document.getElementById('board');

  // 背景格子
  for (let i = 0; i < SIZE * SIZE; i++) {
    const cell = document.createElement('div');
    cell.className = 'grid-cell';
    gridBg.appendChild(cell);
  }

  let grid;          // grid[r][c] = tile 或 null
  let score = 0;
  let best = Number(localStorage.getItem(BEST_KEY) || 0);
  let won = false;       // 是否已提示过胜利
  let over = false;
  let animating = false;
  let uid = 0;

  bestEl.textContent = best;

  function newTile(value, r, c) {
    return { id: ++uid, value, r, c };
  }

  function emptyCells() {
    const cells = [];
    for (let r = 0; r < SIZE; r++)
      for (let c = 0; c < SIZE; c++)
        if (!grid[r][c]) cells.push([r, c]);
    return cells;
  }

  function spawnTile() {
    const cells = emptyCells();
    if (!cells.length) return null;
    const [r, c] = cells[Math.floor(Math.random() * cells.length)];
    const t = newTile(Math.random() < 0.9 ? 2 : 4, r, c);
    grid[r][c] = t;
    return t;
  }

  function tilePos(t) {
    return `translate(calc(${t.c} * (100% + var(--gap))), calc(${t.r} * (100% + var(--gap))))`;
  }

  function tileClass(value) {
    return value <= WIN_VALUE ? `tile-${value}` : 'tile-super';
  }

  function renderTile(t, extraClass) {
    const el = document.createElement('div');
    el.className = `tile ${tileClass(t.value)}${extraClass ? ' ' + extraClass : ''}`;
    el.textContent = t.value;
    el.style.transform = tilePos(t);
    el.dataset.id = t.id;
    tileLayer.appendChild(el);
    return el;
  }

  function renderAll(newIds = [], mergedIds = []) {
    tileLayer.innerHTML = '';
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const t = grid[r][c];
        if (!t) continue;
        let extra = '';
        if (newIds.includes(t.id)) extra = 'new';
        else if (mergedIds.includes(t.id)) extra = 'merged';
        renderTile(t, extra);
      }
    }
  }

  function updateScore(add) {
    score += add;
    scoreEl.textContent = score;
    if (score > best) {
      best = score;
      bestEl.textContent = best;
      localStorage.setItem(BEST_KEY, best);
    }
  }

  // dir: 0上 1右 2下 3左
  function move(dir) {
    if (animating || over) return;

    const dr = [-1, 0, 1, 0][dir];
    const dc = [0, 1, 0, -1][dir];

    // 遍历顺序：从移动方向的前端开始
    const rows = [...Array(SIZE).keys()];
    const cols = [...Array(SIZE).keys()];
    if (dr === 1) rows.reverse();
    if (dc === 1) cols.reverse();

    let moved = false;
    let gained = 0;
    const mergedIds = [];
    const removedTiles = []; // 被合并吃掉的旧方块（先滑动再消失）
    const mergedSet = new Set();

    for (const r of rows) {
      for (const c of cols) {
        const t = grid[r][c];
        if (!t) continue;

        let nr = r, nc = c;
        // 找到最远可滑动位置
        while (true) {
          const tr = nr + dr, tc = nc + dc;
          if (tr < 0 || tr >= SIZE || tc < 0 || tc >= SIZE) break;
          const target = grid[tr][tc];
          if (!target) { nr = tr; nc = tc; continue; }
          if (target.value === t.value && !mergedSet.has(target.id)) {
            nr = tr; nc = tc;
          }
          break;
        }

        if (nr === r && nc === c) continue;
        moved = true;

        const target = grid[nr][nc];
        grid[r][c] = null;

        if (target) {
          // 合并：生成新方块
          const merged = newTile(t.value * 2, nr, nc);
          grid[nr][nc] = merged;
          mergedSet.add(merged.id);
          mergedIds.push(merged.id);
          gained += merged.value;
          t.r = nr; t.c = nc; // 旧方块滑到目标位置后移除
          removedTiles.push(t, target);
        } else {
          t.r = nr; t.c = nc;
          grid[nr][nc] = t;
        }
      }
    }

    if (!moved) return;

    animating = true;

    // 第一阶段：滑动动画（更新现有 DOM 的位置）
    const allTiles = [];
    for (let r = 0; r < SIZE; r++)
      for (let c = 0; c < SIZE; c++)
        if (grid[r][c]) allTiles.push(grid[r][c]);

    const moving = [...allTiles.filter(t => !mergedSet.has(t.id)), ...removedTiles];
    for (const t of moving) {
      const el = tileLayer.querySelector(`[data-id="${t.id}"]`);
      if (el) el.style.transform = tilePos(t);
    }

    // 第二阶段：动画结束后重绘 + 生成新方块
    setTimeout(() => {
      updateScore(gained);
      const spawned = spawnTile();
      renderAll(spawned ? [spawned.id] : [], mergedIds);
      animating = false;
      checkState();
    }, 130);
  }

  function canMove() {
    if (emptyCells().length) return true;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const v = grid[r][c].value;
        if (r + 1 < SIZE && grid[r + 1][c].value === v) return true;
        if (c + 1 < SIZE && grid[r][c + 1].value === v) return true;
      }
    }
    return false;
  }

  function checkState() {
    if (!won) {
      for (let r = 0; r < SIZE; r++)
        for (let c = 0; c < SIZE; c++)
          if (grid[r][c] && grid[r][c].value >= WIN_VALUE) {
            won = true;
            showOverlay('🎉 合成 1024，你赢了！', true);
            return;
          }
    }
    if (!canMove()) {
      over = true;
      showOverlay('😵 无路可走，游戏结束', false);
    }
  }

  function showOverlay(text, isWin) {
    overlayText.textContent = text;
    overlay.classList.add('show');
    overlay.classList.toggle('win', isWin);
    continueBtn.style.display = isWin ? '' : 'none';
  }

  function hideOverlay() {
    overlay.classList.remove('show', 'win');
  }

  function reset() {
    grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
    score = 0;
    won = false;
    over = false;
    animating = false;
    scoreEl.textContent = 0;
    hideOverlay();
    const a = spawnTile(), b = spawnTile();
    renderAll([a.id, b.id]);
  }

  // 键盘
  const keyMap = {
    ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3,
    w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3
  };
  window.addEventListener('keydown', e => {
    if (e.key in keyMap) {
      e.preventDefault();
      move(keyMap[e.key]);
    }
  });

  // 触屏滑动
  let touchStart = null;
  board.addEventListener('touchstart', e => {
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  board.addEventListener('touchend', e => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : 3);
    else move(dy > 0 ? 2 : 0);
  }, { passive: true });

  // 鼠标拖拽（桌面也可拖动）
  let mouseStart = null;
  board.addEventListener('mousedown', e => { mouseStart = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('mouseup', e => {
    if (!mouseStart) return;
    const dx = e.clientX - mouseStart.x;
    const dy = e.clientY - mouseStart.y;
    mouseStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : 3);
    else move(dy > 0 ? 2 : 0);
  });

  newGameBtn.addEventListener('click', reset);
  retryBtn.addEventListener('click', reset);
  continueBtn.addEventListener('click', hideOverlay);

  reset();
})();
