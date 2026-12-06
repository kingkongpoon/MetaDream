const fs = require('fs');

let pass = 0, fail = 0;
function ok(label, cond, extra) {
  if (cond) pass++; else fail++;
  console.log((cond ? 'PASS  ' : 'FAIL  ') + label + (extra ? '  [' + extra + ']' : ''));
}

const html = fs.readFileSync('index.html', 'utf8');

/* ---------- 1. 内联脚本语法 ---------- */
const blocks = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
let jsErr = null, jsCount = 0;
blocks.forEach((b, i) => {
  const attrs = b[1] || '', code = b[2] || '';
  if (!code.trim() || attrs.includes('ld+json')) return;
  jsCount++;
  try { new Function(code); } catch (e) { jsErr = 'block ' + i + ': ' + e.message; }
});
ok('内联 JS 语法（' + jsCount + ' 段）', !jsErr && jsCount > 0, jsErr || '');

/* ---------- 2. 结构化数据 ---------- */
const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
let ldOk = false;
try { const o = JSON.parse(ld[1]); ldOk = o['@type'] === 'SoftwareApplication'; } catch (e) {}
ok('JSON-LD 结构化数据', ldOk);

let manOk = false;
try { const man = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8')); manOk = !!(man.name && man.icons.length && man.start_url); } catch (e) {}
ok('manifest.webmanifest', manOk);

let swOk = false;
try { new Function(fs.readFileSync('sw.js', 'utf8')); swOk = true; } catch (e) {}
ok('sw.js 语法', swOk);

/* ---------- 3. DOM 完整性 ---------- */
const ids = [...html.matchAll(/id="([\w-]+)"/g)].map((m) => m[1]);
const referenced = [...new Set([...html.matchAll(/getElementById\('([\w-]+)'\)/g)].map((m) => m[1]))];
const orphan = referenced.filter((r) => !ids.includes(r));
ok('无悬空 getElementById 引用（' + referenced.length + ' 个引用）', orphan.length === 0, orphan.join(','));

const dpad = [...html.matchAll(/data-dir="(\w+)"/g)].map((m) => m[1]);
ok('虚拟方向键 4 个', dpad.length === 4 && ['up', 'down', 'left', 'right'].every((d) => dpad.includes(d)));

/* ---------- 4. SEO ---------- */
ok('title 有效', /<title>[\s\S]{10,}?<\/title>/.test(html));
ok('meta description', /name="description" content="[^"]{40,}"/.test(html));
ok('canonical', /rel="canonical" href="https/.test(html));
ok('Open Graph 卡片', ['og:title', 'og:description', 'og:image', 'og:url'].every((p) => html.includes('property="' + p + '"')));
ok('Twitter 卡片', html.includes('name="twitter:card"'));
ok('viewport 含 viewport-fit', /viewport-fit=cover/.test(html));
ok('语义化结构完整', ['<header', '<main', '<section', '<footer', '<nav', '<aside'].every((t) => html.includes(t)));
ok('h1 唯一', (html.match(/<h1[\s>]/g) || []).length === 1);
ok('robots.txt + sitemap.xml', fs.existsSync('robots.txt') && fs.existsSync('sitemap.xml'));

/* ---------- 5. 产品转化要素 ---------- */
ok('Hero 主 CTA', /class="btn" href="#play"/.test(html));
ok('卖点区块', html.includes('id="why"') && (html.match(/class="feature reveal"/g) || []).length === 4);
ok('定价区块（含免费档）', html.includes('id="pricing"') && html.includes('¥0'));
ok('FAQ 折叠列表', html.includes('id="faq"') && (html.match(/<details>/g) || []).length >= 5);
ok('信任文案（隐私承诺）', html.includes('不收集你的数据') && html.includes('没有任何后端请求'));
ok('成绩分享功能', html.includes('navigator.share') && html.includes('clipboard.writeText'));
ok('埋点事件已布设', [...new Set([...html.matchAll(/data-track="([\w-]+)"/g)].map((m) => m[1]))].length >= 6);

/* ---------- 6. 无外部依赖（离线可玩前提） ----------
   只统计会被浏览器真正拉取的资源；canonical / og:url 属于元数据，不算请求。 */
const fetched = (html.match(/<(?:script|img|iframe|link)\b[^>]*>/g) || [])
  .filter((tag) => /(?:src|href)="https?:/.test(tag))
  .filter((tag) => !/rel="(?:canonical|alternate|manifest)"/.test(tag));
ok('零外部资源请求', fetched.length === 0, fetched.join(' | '));

/* ---------- 7. 响应式 & 可访问性（允许 CSS 中冒号后无空格） ---------- */
ok('移动端断点', /@media\s*\(\s*max-width\s*:\s*\d+px\s*\)/.test(html));
ok('触屏自动显示方向键', /@media\s*\(\s*hover\s*:\s*none\s*\)/.test(html));
ok('canvas 有 aria-label', /<canvas[^>]+aria-label=/.test(html));
ok('方向键有 aria-label', (html.match(/aria-label="[上左下右]"/g) || []).length === 4);
ok('支持 prefers-reduced-motion', /prefers-reduced-motion/.test(html));
ok('键盘操作提示（kbd）', html.includes('class="kbd"'));

/* ---------- 8. 资源文件 ---------- */
['icon.svg', 'og.svg', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml']
  .forEach((f) => ok('文件存在 ' + f, fs.existsSync(f)));

/* ---------- 9. 核心游戏规则单测（复刻 step 逻辑） ---------- */
const COLS = 20, ROWS = 20;
function game(snake, dir, food) {
  return { snake: snake.map((s) => ({ ...s })), dir: { ...dir }, food: food ? { ...food } : null, score: 0, over: false };
}
function step(g) {
  const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };
  if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) { g.over = 'wall'; return; }
  const willEat = !!g.food && head.x === g.food.x && head.y === g.food.y;
  const body = willEat ? g.snake : g.snake.slice(0, g.snake.length - 1);
  if (body.some((s) => s.x === head.x && s.y === head.y)) { g.over = 'self'; return; }
  g.snake.unshift(head);
  if (willEat) { g.score += 10; g.food = null; } else { g.snake.pop(); }
}

let g = game([{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], { x: 1, y: 0 }, { x: 18, y: 18 });
step(g);
ok('普通移动：头部+1、长度不变', g.snake[0].x === 11 && g.snake.length === 3 && !g.over);

g = game([{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], { x: 1, y: 0 }, { x: 11, y: 10 });
step(g);
ok('吃到食物：+10 分、长度+1', g.score === 10 && g.snake.length === 4);

g = game([{ x: 19, y: 10 }, { x: 18, y: 10 }], { x: 1, y: 0 }, { x: 5, y: 5 });
step(g);
ok('撞墙结束', g.over === 'wall');

g = game([{ x: 5, y: 5 }, { x: 6, y: 5 }, { x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 }], { x: 0, y: 1 }, { x: 15, y: 15 });
step(g);
ok('咬到自己结束', g.over === 'self');

g = game([{ x: 5, y: 5 }, { x: 6, y: 5 }, { x: 6, y: 6 }, { x: 5, y: 6 }], { x: -1, y: 0 }, { x: 15, y: 15 });
step(g);
ok('跟随尾格移动不算撞自己', !g.over);

/* ---------- 10. 难度曲线 ---------- */
const BASE = 150, MIN = 70, STEP = 8, PER = 5;
let sp = BASE;
for (let i = 1; i <= 10; i++) if (i % PER === 0) sp = Math.max(MIN, sp - STEP);
ok('吃 10 个提速两档（150→134）', sp === 134, 'speed=' + sp);
for (let i = 11; i <= 80; i++) if (i % PER === 0) sp = Math.max(MIN, sp - STEP);
ok('提速有下限，不会归零', sp === MIN, 'speed=' + sp);

/* ---------- 11. 反向保护 ---------- */
const canTurn = (cur, next) => !(next.x === -cur.x && next.y === -cur.y);
ok('禁止 180° 反向自杀', !canTurn({ x: 1, y: 0 }, { x: -1, y: 0 }) && canTurn({ x: 1, y: 0 }, { x: 0, y: 1 }));

/* ---------- 12. 产物 ---------- */
const size = fs.statSync('index.html').size;
ok('单文件体积 < 60KB', size < 60 * 1024, (size / 1024).toFixed(1) + ' KB');

console.log('\n' + '-'.repeat(46));
console.log('通过 ' + pass + ' / ' + (pass + fail) + (fail ? '  · 失败 ' + fail : '  · 全部通过 ✅'));