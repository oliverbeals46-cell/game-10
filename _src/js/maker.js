// LEVEL MAKER (now with swinging blades, steam geysers, falling rocks, a CHASE wall and 5 more themes): build your own level out of anything in the game (blocks, invisible blocks, ledges, spikes, lava,
// enemies, any boss, jump pads, fire bars, moving + crumbling platforms, checkpoints, tokens, signs and the end portal),
// then play it. Levels are saved on this device (6 slots) and can be shared with a Level Code.
const MAKER_LEVEL = 9100;
const MAKER_H = 34, MAKER_TOP = 4, MAKER_PX = 12;   // rows 4..33 are shown in the editor, 12px per tile
const MAKER_SIZES = [{ w: 60, name: 'Short' }, { w: 120, name: 'Medium' }, { w: 200, name: 'Long' }, { w: 300, name: 'HUGE' }];
const MAKER_THEMES = [
  { n: 2, name: 'Haunted Graveyard' }, { n: 12, name: 'Frozen Forest' }, { n: 22, name: 'Deep Cave' }, { n: 32, name: 'Clockwork Tombs' },
  { n: 42, name: 'Burning Cathedral' }, { n: 52, name: 'The Void' }, { n: 62, name: 'Blood Moon Swamp' }, { n: 72, name: 'Clown Carnival' },
  { n: 82, name: 'Chess Hall' }, { n: 92, name: 'Battlefield' }, { n: 111, name: 'Haunted Mansion' },
  { n: 3001, name: 'Sudie School' }, { n: 4001, name: 'Pibble Dimension' }, { n: 5001, name: 'Palm Bay' },
  { n: 3101, name: 'Sudie at NIGHT' }, { n: 3130, name: 'Field Trip' }, { n: 3137, name: 'Snow Day' }, { n: 121, name: 'The Sky Above' }, { n: 131, name: 'The Hollow Throne' },
];
// tile letters in a saved level
const MAKER_CH = { '.': T.EMPTY, '#': T.SOLID, 'i': T.HIDDEN, '=': T.ONEWAY, '^': T.SPIKE, '~': T.LAVA };
const MAKER_TOOLS = [
  { id: 'solid', icon: '🟪', name: 'Block', tile: '#' },
  { id: 'hidden', icon: '👻', name: 'Invisible Block', tile: 'i' },
  { id: 'ledge', icon: '➖', name: 'Ledge (jump up through)', tile: '=' },
  { id: 'spike', icon: '🔺', name: 'Spikes', tile: '^' },
  { id: 'lava', icon: '🌋', name: 'Lava', tile: '~' },
  { id: 'erase', icon: '🧽', name: 'Eraser' },
  { id: 'start', icon: '🙂', name: 'Start', one: true },
  { id: 'portal', icon: '🌀', name: 'End Portal', one: true },
  { id: 'check', icon: '🚩', name: 'Checkpoint' },
  { id: 'token', icon: '🪙', name: 'Token' },
  { id: 'big', icon: '💰', name: 'Big Token' },
  { id: 'enemy', icon: '👾', name: 'Enemy' },
  { id: 'boss', icon: '👑', name: 'Boss Room', one: true },
  { id: 'pad', icon: '🍄', name: 'Jump Pad' },
  { id: 'fire', icon: '🔥', name: 'Fire Bar' },
  { id: 'move', icon: '↔️', name: 'Moving Platform' },
  { id: 'lift', icon: '↕️', name: 'Elevator' },
  { id: 'crumble', icon: '🧱', name: 'Crumbling Platform' },
  { id: 'swing', icon: '🪓', name: 'Swinging Blade' },
  { id: 'geyser', icon: '💨', name: 'Steam Geyser' },
  { id: 'drop', icon: '☄️', name: 'Falling Rocks' },
  { id: 'chase', icon: '🏃', name: 'Chase! (a wall that hunts you)' },
  { id: 'sign', icon: '🪧', name: 'Sign' },
  { id: 'hand', icon: '✋', name: 'Scroll (move around)' },
];
const MAKER_ENEMIES = [['crawler', 'Grave Mite'], ['skitter', 'Skitter Skull'], ['bat', 'Vesper Bat'], ['frostmite', 'Frost Mite'], ['snowskull', 'Snow Skull'], ['icewisp', 'Ice Wisp'],
  ['clown', 'Creepy Clown'], ['screamolive', 'Screaming Olive'], ['gasghost', 'Gas Ghost'], ['milpawn', 'Chess Pawn'], ['milknight', 'Chess Knight'], ['milbishop', 'Chess Bishop']];

function makerEnemyList() {
  const out = MAKER_ENEMIES.slice();
  try { for (const [id, s] of Object.entries(ENEMY_SKINS)) if (s.name) out.push([id, s.name]); } catch (e) { /* skins not loaded */ }
  return out;
}
// every boss in the game (except the chess board, which isn't a fighting boss)
function makerBossList() {
  const out = [], seen = new Set(), add = (id, name) => { if (id && !seen.has(id)) { seen.add(id); out.push([id, name]); } };
  const keys = Object.keys(BOSSES).map(Number).sort((a, b) => a - b);
  for (const k of keys) if (!BOSSES[k].chess) add(BOSSES[k].id, BOSSES[k].name);
  try { for (const S of SUDIE_LEVELS) if (S.boss) add(S.boss, S.name); } catch (e) { /* */ }
  try { for (const S of PIBBLE_LEVELS) if (S.boss) add(S.boss, S.name); } catch (e) { /* */ }
  try { for (const S of HEIST_LEVELS) if (S.boss) add(S.boss, S.name); } catch (e) { /* */ }
  try { for (const S of SUDIE2_LEVELS) if (S.boss) add(S.boss, S.name); } catch (e) { /* */ }
  return out;
}
const MAKER_BOSS_LOOK = (id) => { try { if (PIBBLE_LEVELS.some((S) => S.boss === id)) return 'pibble'; if (HEIST_LEVELS.some((S) => S.boss === id)) return 'heist'; } catch (e) { /* */ } return ''; };

const Maker = {
  slot: 0, tool: 'solid', enemy: 'crawler', bossId: 'warden', lv: null, undo: [], painting: false, built: false,

  blank(w = 120) {
    const rows = [];
    for (let y = 0; y < MAKER_H; y++) rows.push((y >= 30 ? '#' : '.').repeat(w));
    return { name: 'My Level', w, theme: 2, rows, obj: [{ k: 'start', x: 3, y: 29 }, { k: 'portal', x: w - 6, y: 29 }] };
  },
  slots() { const d = Save.data; if (!Array.isArray(d.myLevels)) d.myLevels = []; return d.myLevels; },
  valid(L) {
    return L && typeof L === 'object' && Number.isInteger(L.w) && L.w >= 40 && L.w <= 300 && Array.isArray(L.rows) && L.rows.length === MAKER_H &&
      L.rows.every((r) => typeof r === 'string' && r.length === L.w && /^[.#i=^~]*$/.test(r)) && Array.isArray(L.obj) && L.obj.length <= 600;
  },
  clean(L) {   // keep only things the game understands (also used on Level Codes from friends)
    const ok = new Set(MAKER_TOOLS.map((t) => t.id)), en = new Set(makerEnemyList().map((e) => e[0])), bo = new Set(makerBossList().map((b) => b[0]));
    L.obj = L.obj.filter((o) => o && ok.has(o.k) && Number.isInteger(o.x) && Number.isInteger(o.y) && o.x >= 0 && o.x < L.w && o.y >= 0 && o.y < MAKER_H)
      .map((o) => { const c = { k: o.k, x: o.x, y: o.y }; if (o.k === 'enemy') c.t = en.has(o.t) ? o.t : 'crawler'; if (o.k === 'boss') c.t = bo.has(o.t) ? o.t : 'warden'; if (o.k === 'sign') c.text = String(o.text || '').slice(0, 120); return c; });
    L.name = String(L.name || 'My Level').slice(0, 24) || 'My Level';
    if (!MAKER_THEMES.some((t) => t.n === L.theme)) L.theme = 2;
    return L;
  },

  /* ---------- screen ---------- */
  open(msg) {
    if (!this.lv) { const s = this.slots()[this.slot]; this.lv = s && this.valid(s) ? JSON.parse(JSON.stringify(s)) : this.blank(); }
    if (!this.built) this.build();
    UI.show('maker');
    this.fillControls();
    this.draw();
    this.say(msg || 'Pick a tool, then click or drag on the grid. Press ▶ Play to test it!');
  },
  build() {
    this.built = true;
    const bar = document.getElementById('mk-tools');
    bar.innerHTML = MAKER_TOOLS.map((t) => `<button class="mk-tool" data-tool="${t.id}" title="${t.name}"><span>${t.icon}</span><small>${t.name.replace(/ \(.*\)/, '')}</small></button>`).join('');
    bar.onclick = (e) => { const b = e.target.closest('[data-tool]'); if (b) this.pick(b.dataset.tool); };
    const en = document.getElementById('mk-enemy');
    en.innerHTML = makerEnemyList().map(([id, n]) => `<option value="${id}">${n}</option>`).join('');
    en.onchange = () => { this.enemy = en.value; this.pick('enemy'); };
    const bo = document.getElementById('mk-boss');
    bo.innerHTML = makerBossList().map(([id, n]) => `<option value="${id}">${n}</option>`).join('');
    bo.onchange = () => { this.bossId = bo.value; const b = this.lv.obj.find((o) => o.k === 'boss'); if (b) { this.save1(); b.t = bo.value; this.draw(); } this.pick('boss'); };
    document.getElementById('mk-theme').innerHTML = MAKER_THEMES.map((t) => `<option value="${t.n}">${t.name}</option>`).join('');
    document.getElementById('mk-theme').onchange = (e) => { this.lv.theme = +e.target.value; this.draw(); };
    document.getElementById('mk-size').innerHTML = MAKER_SIZES.map((s) => `<option value="${s.w}">${s.name} (${s.w} blocks)</option>`).join('');
    document.getElementById('mk-size').onchange = (e) => this.resize(+e.target.value);
    document.getElementById('mk-name').oninput = (e) => { this.lv.name = e.target.value.slice(0, 24); };
    document.getElementById('mk-slot').onchange = (e) => this.load(+e.target.value);
    const cv = document.getElementById('mk-canvas');
    cv.addEventListener('pointerdown', (e) => { if (this.tool === 'hand') return; e.preventDefault(); cv.setPointerCapture(e.pointerId); this.painting = true; this.save1(); this.last = null; this.first = true; this.at(e); this.first = false; });
    cv.addEventListener('pointermove', (e) => { this.hover = this.cell(e); if (this.painting) this.at(e); else this.draw(); });
    const stop = () => { this.painting = false; };
    cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);
    cv.addEventListener('pointerleave', () => { this.hover = null; this.draw(); });
    document.getElementById('screen-maker').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mk]'); if (!b) return;
      const a = b.dataset.mk;
      if (a === 'play') this.play(); else if (a === 'save') this.store(true); else if (a === 'undo') this.unDo();
      else if (a === 'new') this.ask('Start a brand new level in this slot? (Your saved one stays until you press Save.)', () => { this.save1(); this.lv = this.blank(this.lv.w); this.fillControls(); this.draw(); this.say('Fresh level! Ground and a portal are already there.'); });
      else if (a === 'clear') this.ask('Erase EVERYTHING on the grid?', () => { this.save1(); this.lv = this.blank(this.lv.w); this.lv.rows = this.lv.rows.map((r) => '.'.repeat(r.length)); this.lv.obj = []; this.draw(); });
      else if (a === 'share') this.share(); else if (a === 'load') this.loadCode();
      else if (a === 'left' || a === 'right') document.getElementById('mk-wrap').scrollBy({ left: (a === 'left' ? -1 : 1) * 600, behavior: 'smooth' });
      else if (a === 'back') { this.store(false); UI.action('menu'); }
    });
  },
  pick(id) {
    this.tool = id;
    for (const b of document.querySelectorAll('.mk-tool')) b.classList.toggle('on', b.dataset.tool === id);
    document.getElementById('mk-canvas').style.touchAction = id === 'hand' ? 'pan-x pan-y' : 'none';
    document.getElementById('mk-canvas').style.cursor = id === 'hand' ? 'grab' : 'crosshair';
    const t = MAKER_TOOLS.find((x) => x.id === id);
    const tips = { hidden: 'Invisible blocks: you can stand on them, but nobody can see them in the game. Secret paths!', boss: 'Click where the boss room should START. The room is 30 blocks wide and the boss fights you inside.',
      enemy: 'Pick the enemy type from the Enemy list, then click to place it.', sign: 'Type your sign words in the box, then click to place the sign.', erase: 'Drag over blocks and things to erase them.',
      hand: 'Drag to scroll the level (or use the ◀ ▶ buttons).', portal: 'The End Portal: reach it to beat your level.', move: 'Moving platforms slide left and right.', lift: 'Elevators go up and down.' };
    this.say(tips[id] || `${t.icon} ${t.name}`);
  },
  fillControls() {
    const L = this.lv;
    document.getElementById('mk-name').value = L.name;
    document.getElementById('mk-theme').value = L.theme;
    document.getElementById('mk-size').value = MAKER_SIZES.some((s) => s.w === L.w) ? L.w : 120;
    const S = this.slots();
    document.getElementById('mk-slot').innerHTML = Array.from({ length: 6 }, (_, i) => `<option value="${i}">Slot ${i + 1}: ${S[i] ? S[i].name : '(empty)'}</option>`).join('');
    document.getElementById('mk-slot').value = this.slot;
    document.getElementById('mk-enemy').value = this.enemy;
    document.getElementById('mk-boss').value = this.bossId;
    this.pick(this.tool);
    const cv = document.getElementById('mk-canvas');
    cv.width = L.w * MAKER_PX; cv.height = (MAKER_H - MAKER_TOP) * MAKER_PX;
  },
  say(t) { const m = document.getElementById('mk-msg'); if (m) m.textContent = t; },
  ask(text, yes) { Reset.box('Are you sure?', text, [['Yes', 'danger', yes], ['Cancel', '', () => {}]]); },

  /* ---------- editing ---------- */
  cell(e) {
    const cv = document.getElementById('mk-canvas'), r = cv.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / r.width * cv.width / MAKER_PX), y = Math.floor((e.clientY - r.top) / r.height * cv.height / MAKER_PX) + MAKER_TOP;
    return x >= 0 && x < this.lv.w && y >= MAKER_TOP && y < MAKER_H ? { x, y } : null;
  },
  save1() { this.undo.push(JSON.stringify(this.lv)); if (this.undo.length > 40) this.undo.shift(); },
  unDo() { const s = this.undo.pop(); if (!s) { this.say('Nothing to undo.'); return; } this.lv = JSON.parse(s); this.fillControls(); this.draw(); this.say('Undone!'); },
  setTile(x, y, ch) { const r = this.lv.rows[y]; this.lv.rows[y] = r.slice(0, x) + ch + r.slice(x + 1); },
  at(e) {
    const c = this.cell(e); if (!c) return;
    const key = c.x + ',' + c.y; if (this.last === key) return; this.last = key;
    const L = this.lv, t = MAKER_TOOLS.find((x) => x.id === this.tool);
    if (t.tile) this.setTile(c.x, c.y, t.tile);
    else if (t.id === 'erase') { this.setTile(c.x, c.y, '.'); L.obj = L.obj.filter((o) => !(o.x === c.x && o.y === c.y)); }
    else {
      if (!this.first && t.id !== 'token' && t.id !== 'big') return;   // things go down one per click (tokens can be dragged in a line)
      L.obj = L.obj.filter((o) => !(o.x === c.x && o.y === c.y));
      if (t.one) L.obj = L.obj.filter((o) => o.k !== t.id);
      const o = { k: t.id, x: c.x, y: c.y };
      if (t.id === 'enemy') o.t = this.enemy;
      if (t.id === 'boss') { o.t = this.bossId; o.x = Math.max(4, Math.min(L.w - 33, c.x)); o.y = 30; }
      if (t.id === 'sign') { o.text = (document.getElementById('mk-sign').value || 'Hi!').slice(0, 120); }
      if (t.id === 'boss' && L.w < 70) { this.say('Make the level Medium or bigger to fit a boss room!'); return; }
      L.obj.push(o);
      if (t.id === 'boss') { const P = L.obj.find((q) => q.k === 'portal'); if (P && P.x < o.x + 30) { P.x = Math.min(L.w - 2, o.x + 32); P.y = 29; } }
    }
    this.draw();
  },
  resize(w) {
    this.save1();
    const L = this.lv;
    L.rows = L.rows.map((r, y) => r.length >= w ? r.slice(0, w) : r + (y >= 30 ? '#' : '.').repeat(w - r.length));
    L.obj = L.obj.filter((o) => o.x < w - 1 && !(o.k === 'boss' && o.x > w - 33));
    for (const o of L.obj) if (o.k === 'portal' && o.x >= w - 1) o.x = w - 3;
    L.w = w; this.fillControls(); this.draw();
  },

  /* ---------- drawing the editor grid ---------- */
  draw() {
    const cv = document.getElementById('mk-canvas'); if (!cv || !this.lv) return;
    const c = cv.getContext('2d'), L = this.lv, P = MAKER_PX, W = L.w;
    const TH = themeForLevel(L.theme), sky = TH.sky || ['#05030c', '#160d2c', '#2c1638', '#3d1f34'];
    const g = c.createLinearGradient(0, 0, 0, cv.height); sky.forEach((s, i) => g.addColorStop(i / (sky.length - 1), s));
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1;
    for (let x = 0; x <= W; x++) { c.beginPath(); c.moveTo(x * P + 0.5, 0); c.lineTo(x * P + 0.5, cv.height); c.stroke(); }
    for (let y = 0; y <= MAKER_H - MAKER_TOP; y++) { c.beginPath(); c.moveTo(0, y * P + 0.5); c.lineTo(cv.width, y * P + 0.5); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.font = '9px sans-serif'; for (let x = 0; x < W; x += 10) c.fillText(x, x * P + 2, 9);
    const st = TH.stone || [44, 38, 64], stone = `rgb(${st[0] + 40},${st[1] + 40},${st[2] + 50})`;
    const boss = L.obj.find((o) => o.k === 'boss');
    for (let y = MAKER_TOP; y < MAKER_H; y++) for (let x = 0; x < W; x++) {
      const ch = L.rows[y][x], px = x * P, py = (y - MAKER_TOP) * P;
      if (ch === '#') { c.fillStyle = stone; c.fillRect(px, py, P, P); if (y === 0 || L.rows[y - 1][x] !== '#') { c.fillStyle = (TH.grass && TH.grass[0]) || '#5e8a62'; c.fillRect(px, py, P, 4); } }
      else if (ch === 'i') { c.fillStyle = 'rgba(160,220,255,0.18)'; c.fillRect(px, py, P, P); c.setLineDash([3, 2]); c.strokeStyle = '#9ad8ff'; c.strokeRect(px + 1.5, py + 1.5, P - 3, P - 3); c.setLineDash([]); }
      else if (ch === '=') { c.fillStyle = '#a8743a'; c.fillRect(px, py, P, 5); c.fillStyle = '#6a4420'; c.fillRect(px, py + 5, P, 1); }
      else if (ch === '^') { c.fillStyle = '#e8e4f0'; c.beginPath(); c.moveTo(px, py + P); c.lineTo(px + P / 4, py + 3); c.lineTo(px + P / 2, py + P); c.lineTo(px + 3 * P / 4, py + 3); c.lineTo(px + P, py + P); c.fill(); }
      else if (ch === '~') { c.fillStyle = '#ff6a1a'; c.fillRect(px, py, P, P); c.fillStyle = '#ffc83a'; c.fillRect(px, py, P, 3); }
    }
    if (boss) {   // the boss room is drawn on top so you can see where it goes
      const bx = boss.x * P, by = (15 - MAKER_TOP) * P;
      c.fillStyle = 'rgba(200,16,46,0.16)'; c.fillRect(bx, by, 30 * P, 15 * P);
      c.strokeStyle = '#ff4a6a'; c.lineWidth = 2; c.strokeRect(bx + 1, by + 1, 30 * P - 2, 15 * P - 2);
      c.fillStyle = stone; c.fillRect(bx, 0, 30 * P, by); c.fillRect(bx, (30 - MAKER_TOP) * P, 30 * P, 4 * P);
      c.fillStyle = '#ff8aa0'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center';
      const nm = (makerBossList().find((b) => b[0] === boss.t) || [0, 'BOSS'])[1];
      c.fillText(`👑 BOSS ROOM: ${nm}`, bx + 15 * P, by + 7 * P); c.font = '11px sans-serif'; c.fillText('(the gate closes behind you, and opens when the boss is beaten)', bx + 15 * P, by + 8.3 * P);
      c.textAlign = 'left'; c.lineWidth = 1;
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const o of L.obj) {
      if (o.k === 'boss') continue;
      const t = MAKER_TOOLS.find((x) => x.id === o.k), px = o.x * P + P / 2, py = (o.y - MAKER_TOP) * P + P / 2;
      if (o.y < MAKER_TOP) continue;
      if (o.k === 'move' || o.k === 'crumble' || o.k === 'lift') { c.fillStyle = o.k === 'crumble' ? 'rgba(200,150,110,0.9)' : 'rgba(140,200,255,0.9)'; c.fillRect(o.x * P, (o.y - MAKER_TOP) * P + 2, 3 * P, 6); }
      if (o.k === 'move') { c.strokeStyle = 'rgba(140,200,255,0.5)'; c.setLineDash([3, 3]); c.strokeRect(o.x * P, (o.y - MAKER_TOP) * P + 2, 8 * P, 6); c.setLineDash([]); }
      if (o.k === 'lift') { c.strokeStyle = 'rgba(140,200,255,0.5)'; c.setLineDash([3, 3]); c.strokeRect(o.x * P, (o.y - 5 - MAKER_TOP) * P + 2, 3 * P, 5 * P + 6); c.setLineDash([]); }
      if (o.k === 'fire') { c.strokeStyle = 'rgba(255,120,40,0.4)'; c.beginPath(); c.arc(px, py, 4 * 18 / 32 * P + 4, 0, Math.PI * 2); c.stroke(); }
      c.font = `${o.k === 'portal' ? 20 : 13}px sans-serif`;
      c.fillText(t.icon, px, py);
    }
    if (this.hover && this.tool !== 'hand') { c.strokeStyle = '#ffe14a'; c.lineWidth = 2; c.strokeRect(this.hover.x * P + 1, (this.hover.y - MAKER_TOP) * P + 1, P - 2, P - 2); c.lineWidth = 1; }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  },

  /* ---------- saving + sharing ---------- */
  store(loud) {
    const S = this.slots(); S[this.slot] = JSON.parse(JSON.stringify(this.lv)); Save.write();
    if (loud) { this.fillControls(); this.say(`💾 Saved in Slot ${this.slot + 1}!`); }
  },
  load(i) {
    this.store(false); this.slot = i; const s = this.slots()[i];
    this.lv = s && this.valid(s) ? this.clean(JSON.parse(JSON.stringify(s))) : this.blank(); this.undo = [];
    this.fillControls(); this.draw(); this.say(s ? `Opened "${this.lv.name}".` : `Slot ${i + 1} is empty: here's a new level!`);
  },
  pack(L) {   // rows are squished (runs of the same block) so codes stay short
    const rows = L.rows.map((r) => r.replace(/(.)\1{2,}/g, (m, ch) => ch + m.length + ';'));
    return 'HHLVL-' + btoa(unescape(encodeURIComponent(JSON.stringify({ n: L.name, w: L.w, t: L.theme, r: rows, o: L.obj }))));
  },
  unpack(code) {
    const J = JSON.parse(decodeURIComponent(escape(atob(code.trim().replace(/^HHLVL-/, '')))));
    const L = { name: J.n, w: J.w, theme: J.t, rows: (J.r || []).map((r) => String(r).replace(/(.)(\d+);/g, (m, ch, k) => ch.repeat(Math.min(+k, 300)))), obj: J.o };
    if (!this.valid(L)) throw new Error('bad');
    return this.clean(L);
  },
  share() {
    const code = this.pack(this.lv), box = document.getElementById('mk-code');
    box.value = code; box.select();
    try { navigator.clipboard.writeText(code); this.say('📋 Level Code copied! Send it to a friend. They press "Load Code" and paste it.'); } catch (e) { this.say('Copy the Level Code from the box and send it to a friend!'); }
  },
  loadCode() {
    const box = document.getElementById('mk-code');
    if (!box.value.trim()) { this.say('Paste a Level Code in the box first, then press Load Code.'); box.focus(); return; }
    try { const L = this.unpack(box.value); this.save1(); this.lv = L; this.fillControls(); this.draw(); this.say(`Loaded "${L.name}"! Press Save to keep it in Slot ${this.slot + 1}.`); }
    catch (e) { this.say('That Level Code didn\'t work. Make sure you copied ALL of it.'); }
  },

  /* ---------- turning the drawing into a real level ---------- */
  toDef(L) {
    const W = L.w, H = MAKER_H, tiles = new Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) tiles[y * W + x] = MAKER_CH[L.rows[y][x]] || T.EMPTY;
    const fill = (x1, y1, x2, y2, v) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (x >= 0 && x < W) tiles[y * W + x] = v; };
    const O = L.obj, of = (k) => O.filter((o) => o.k === k), one = (k) => O.find((o) => o.k === k);
    let arena = null;
    const B = one('boss'), A = B ? B.x : -1, inArena = (o) => B && o.x >= A && o.x <= A + 29;
    if (B) {   // the same boss room the real levels use
      fill(A, 0, A + 29, 14, T.SOLID); fill(A + 1, 15, A + 28, 29, T.EMPTY); fill(A, 30, A + 29, 33, T.SOLID);
      fill(A, 15, A, 29, T.GATE); fill(A + 29, 15, A + 29, 29, T.EXIT);
      fill(A + 4, 25, A + 7, 25, T.ONEWAY); fill(A + 22, 25, A + 25, 25, T.ONEWAY); fill(A + 12, 21, A + 17, 21, T.ONEWAY);
      const name = (makerBossList().find((b) => b[0] === B.t) || [0, 'THE BOSS'])[1], look = MAKER_BOSS_LOOK(B.t);
      arena = { gateX: A, triggerX: (A + 3) * TILE, x1: (A + 1) * TILE, x2: (A + 29) * TILE, floorY: 30 * TILE, ceilY: 15 * TILE, camX: A * TILE - 16, camY: 14 * TILE + 16,
        bossSpawn: { x: (A + 19) * TILE, y: 16 * TILE }, boss: B.t, name, chess: false };
      if (look === 'pibble' || L.theme === 4001) arena.pibble = true;
      if (look === 'heist' || L.theme === 5001) arena.heist = true;
    }
    fill(0, 0, 0, H - 1, T.SOLID); fill(W - 1, 0, W - 1, H - 1, T.SOLID);   // world edges
    const keep = (o) => !inArena(o);
    const S = one('start') || { x: 2, y: 29 }, F = one('portal') || { x: W - 3, y: 29 };
    tiles[S.y * W + S.x] = T.EMPTY; if (S.y > 0) tiles[(S.y - 1) * W + S.x] = T.EMPTY;
    return {
      number: L.theme, diffN: 20, custom: true, title: 'My Level', levelName: L.name,
      w: W, h: H, tiles,
      spawn: { x: S.x, y: S.y },
      shards: of('token').filter(keep).map((o) => [o.x, o.y]), bigShards: of('big').filter(keep).map((o) => [o.x, o.y]),
      enemies: of('enemy').filter(keep).map((o) => ({ type: o.t, x: o.x, y: o.y })),
      platforms: [...of('move').filter(keep).map((o) => ({ kind: 'move', x: o.x, y: o.y, w: 3, dx: 5, period: 4 })),
        ...of('lift').filter(keep).map((o) => ({ kind: 'move', x: o.x, y: o.y, w: 3, dy: -5, period: 4 })),
        ...of('crumble').filter(keep).map((o) => ({ kind: 'crumble', x: o.x, y: o.y, w: 3 }))],
      pads: of('pad').filter(keep).map((o) => ({ x: o.x, y: o.y })),
      firebars: of('fire').filter(keep).map((o, i) => ({ x: o.x, y: o.y, n: 4, speed: i % 2 ? -1.8 : 1.8 })),
      signs: of('sign').filter(keep).map((o) => ({ x: o.x, y: o.y, text: o.text || '' })),
      checkpoints: of('check').filter(keep).sort((a, b) => a.x - b.x).map((o) => ({ x: o.x, y: o.y })),
      droppers: of('drop').filter(keep).map((o) => ({ x: o.x, y: 4, style: 'stalactite', big: false })),
      chases: of('chase').filter(keep).slice(0, 1).map((o) => ({ x1: o.x, x2: Math.min(W - 2, (one('portal') || { x: W - 3 }).x + 2), g: o.y + 1, style: 'boulder', speed: 200 })),
      geysers: of('geyser').filter(keep).map((o, i) => ({ x: o.x, g: o.y + 1, phase: i * 0.9 })),
      pendulums: of('swing').filter(keep).map((o, i) => ({ x: o.x, g: o.y + 1, phase: i * 1.3 })), decor: [],
      finish: { x: F.x, y: F.y }, arena,
    };
  },
  problems(L) {
    if (!one(L, 'portal')) return 'Put an End Portal 🌀 somewhere so the level can be beaten!';
    return '';
    function one(l, k) { return l.obj.find((o) => o.k === k); }
  },
  play() {
    const bad = this.problems(this.lv); if (bad) { this.say(bad); return; }
    this.store(false);
    const def = this.toDef(this.lv);
    LEVELS[MAKER_LEVEL] = () => this.toDef(this.lv);
    void def;
    UI.show(null); Game.startLevel(MAKER_LEVEL, true); UI.show(null);
  },
  won(stats) {
    this.open(`🏆 You beat "${this.lv.name}" in ${fmtTime(stats.time, true)} with ${stats.deaths} death${stats.deaths === 1 ? '' : 's'}! Keep building, or send the Level Code to a friend.`);
  },
};
