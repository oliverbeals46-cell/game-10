// 🎄 CHRISTMAS SPECIAL (Christmas 2026)
//   - a Christmas gift for everyone who opens the game Dec 24-31: 1,000 tokens + the SANTA HOLLOW skin (can't be sold)
//   - CHRISTMAS SPECIAL: 3 snowy levels, then KRAMPUS (Noahlegrandmaster's boss idea: Drag then Punch,
//     bags coming down from the top, red and black candy canes he throws)
//   - snow and Christmas lights on the main menu in December
var XMAS = {
  y: 2026,
  giftOpen() { const d = new Date(); return d.getFullYear() === this.y && d.getMonth() === 11 && d.getDate() >= 24; },
  season() { const d = new Date(); return (d.getMonth() === 11) || (d.getMonth() === 0 && d.getDate() <= 6); },
};

// ---------- the Santa Hollow skin (the gift) ----------
HEADS.push({ id: 'santahollow', set: 'christmas', name: 'Santa Hollow', price: 0, gift: true, accent: '#e0282e', perk: 'The Christmas 2026 gift! Tokens are worth DOUBLE.', stats: { shardMul: 2 } });
function drawSantaHollow(ctx, t, opts) {
  const f = opts && opts.flash;
  drawHead(ctx, 'mask', t, Object.assign({}, opts, { noShadow: true }));
  ctx.save();
  ctx.fillStyle = f ? '#fff' : '#f4f4f4';                                                          // fluffy beard
  for (const [x, y, r] of [[-11, 10, 6], [-5, 14, 7], [2, 15, 7], [9, 12, 6], [12, 6, 5], [-13, 4, 5], [0, 19, 5]]) Draw.circ(ctx, x, y, r);
  ctx.fillStyle = f ? '#fff' : '#e0282e';                                                          // the hat
  ctx.beginPath(); ctx.moveTo(-15, -12); ctx.quadraticCurveTo(-4, -34, 12 + Math.sin(t * 3) * 1.5, -30); ctx.quadraticCurveTo(10, -20, 15, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = f ? '#fff' : '#ffffff'; Draw.rr(ctx, -17, -15, 34, 7, 3.5); ctx.fill(); Draw.circ(ctx, 13 + Math.sin(t * 3) * 1.5, -30, 4.2);
  ctx.restore();
}

// ---------- Krampus (Noahlegrandmaster) ----------
campPaintXmas();
function campPaintXmas() {
  const old = campPaint;
  campPaint = function (kind) {
    if (kind === 'cane') return (ctx) => { ctx.lineCap = 'round'; ctx.lineWidth = 5; for (let k = 0; k < 6; k++) { ctx.strokeStyle = k % 2 ? '#1a1a20' : '#e0282e'; ctx.beginPath(); ctx.moveTo(-10 + k * 3, 8 - k * 0.5); ctx.lineTo(-7 + k * 3, 8 - k * 0.5); ctx.stroke(); } ctx.strokeStyle = '#e0282e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(6, 8); ctx.arc(6, 2, 6, Math.PI / 2, -Math.PI / 2, true); ctx.stroke(); ctx.strokeStyle = '#1a1a20'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(6, 8); ctx.arc(6, 2, 6, Math.PI / 2, -Math.PI / 2, true); ctx.stroke(); ctx.setLineDash([]); };
    if (kind === 'bag') return (ctx) => { ctx.fillStyle = '#7a4a24'; ctx.beginPath(); ctx.moveTo(-11, 10); ctx.quadraticCurveTo(-14, -4, -5, -8); ctx.lineTo(5, -8); ctx.quadraticCurveTo(14, -4, 11, 10); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 2; Draw.line(ctx, -6, -9, 6, -9); ctx.fillStyle = '#e0282e'; Draw.circ(ctx, 0, -11, 3); ctx.fillStyle = '#5a3418'; Draw.ell(ctx, -3, 2, 3, 4); };
    return old(kind);
  };
}
CAMP_BOSS_SPECS.x_krampus = { name: 'KRAMPUS', head: 'krampus', color: '#1a1a20', acc: [], hp: 48, minion: 'elf', minionCol: '#2a9a3a', fx: ['#ffffff', '#e0282e', '#1a1a20'],
  moves: ['drag', 'charge', 'bags', 'canes', 'drag', 'charge', 'canes'], custom: { drag: 1, bags: 1, canes: 4 }, gap: { canes: 0.24 },
  acts: {
    drag: (b, g) => { const p = g.player, dir = (b.x + b.w / 2) > (p.x + p.w / 2) ? 1 : -1; if (Math.abs((b.x + b.w / 2) - (p.x + p.w / 2)) < 700) { p.vx = dir * 560; p.vy = -160; p.ctrlLock = Math.max(p.ctrlLock || 0, 0.42); } g.shake = 6; Sfx.play('spit'); },
    bags: (b, g) => { b.rainIt(g, 'bag', b.phase === 2 ? 8 : 6); g.shake = 8; Sfx.play('slam'); },
    canes: (b, g) => { const pr = b.fling(g, 'cane', b.phase === 2 ? 560 : 470, 24, 20); pr.spin = 9; Sfx.play('spit'); },
  },
  talk: { drag: ['Come HERE!', 'Naughty list!'], charge: ['PUNCH!'], bags: ['Your presents are MINE!', 'BAGS!'], canes: ['Candy canes!', 'Ho ho NO!'] }, mad: 'You\'re on the NAUGHTY LIST now!',
  hold(ctx, b, t, f) { ctx.strokeStyle = f ? '#fff' : '#7a4a24'; ctx.lineWidth = 4; Draw.line(ctx, 44, -40, 50, -120); ctx.strokeStyle = f ? '#fff' : '#c8c8c8'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) Draw.line(ctx, 46 + k * 1.5, -100 - k * 6, 58, -96 - k * 8); } };
CAMP_BOSS_CLASSES.x_krampus = class extends CampBoss { constructor(x, y, a) { super(x, y, a, CAMP_BOSS_SPECS.x_krampus); } };

// ---------- the snowy look ----------
var XMAS_THEME = {
  sky: ['#06102a', '#0e1e48', '#1e3a6a', '#3a5a8a'], star: '#ffffff', moon: [240, 248, 255],
  far: ['#1a2a4a', '#14203a'], mid: ['#14203a', '#0c162a'], near: ['#0a1020', '#060a14'],
  castle: '#14203a', windows: '#ffd23a', tree: '#0a1a14', bgTree: '#1a3a2a',
  fog: [220, 235, 255], haze: [200, 220, 255],
  stone: [150, 160, 180], grass: ['#f4f8ff', '#dce6f4', '#ffffff', '#c8d4e8', '#f4f8ff'], grassTop: ['#ffffff', '#c8d4e8'], moss: [220, 235, 255],
  leaves: ['#e0282e', '#2a9a3a', '#ffd23a', '#ffffff'], dark: [8, 12, 30], ambient: 0.1,
  liquid: ['#bfe8ff', '#7ac8f0', '#3a8ac8', '#0a3a7a'], bubble: [230, 245, 255], fire: ['#ffffff', '#ffd23a', '#e0282e'], fireGlow: '#ffd23a',
  spike: ['#ffffff', '#c8e0f8', '#5a7aa0', 'rgba(200,230,255,0.4)'], crystal: '#bfe8ff',
};
function drawXmasBack(ctx, camX, camY, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, '#040a20'); g.addColorStop(0.65, '#1a3a6a'); g.addColorStop(1, '#4a6a9a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffffff'; for (let i = 0; i < 50; i++) { const x = (i * 197) % VIEW_W, y = (i * 113) % (VIEW_H * 0.5); ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i); ctx.fillRect(x, y, 2, 2); } ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4f8ff'; setGlow(ctx, '#ffffff', 24); Draw.circ(ctx, VIEW_W * 0.8, VIEW_H * 0.16, 34); clearGlow(ctx);
  ctx.fillStyle = '#dce6f4'; for (let i = -1; i < 6; i++) { const x = ((i * 380 - camX * 0.08) % (VIEW_W + 400) + VIEW_W + 400) % (VIEW_W + 400) - 200; Draw.ell(ctx, x, VIEW_H * 0.84, 260, 100); }   // snowy hills
  for (let i = -1; i < 9; i++) {   // houses with Christmas lights
    const x = ((i * 210 - camX * 0.2) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130, by = VIEW_H * 0.86;
    ctx.fillStyle = ['#6a3a2a', '#3a4a6a', '#5a2a3a'][((i % 3) + 3) % 3]; ctx.fillRect(x, by - 64, 84, 64);
    ctx.fillStyle = '#ffffff'; Draw.poly(ctx, [x - 10, by - 62, x + 42, by - 104, x + 94, by - 62]);
    ctx.fillStyle = '#ffd23a'; ctx.fillRect(x + 12, by - 50, 16, 14); ctx.fillRect(x + 56, by - 50, 16, 14);
    for (let k = 0; k < 9; k++) { const lx = x - 6 + k * 12, ly = by - 62 - Math.min(k, 8 - k) * 10; ctx.fillStyle = ['#e0282e', '#2aca4a', '#ffd23a', '#3a8aff'][(k + Math.floor(t * 3)) % 4]; setGlow(ctx, ctx.fillStyle, 6); Draw.circ(ctx, lx, ly, 2.4); clearGlow(ctx); }
  }
  { const x = ((900 - camX * 0.3) % (VIEW_W + 600) + VIEW_W + 600) % (VIEW_W + 600) - 300, by = VIEW_H * 0.9;   // the big Christmas tree
    ctx.fillStyle = '#4a2a14'; ctx.fillRect(x - 8, by - 20, 16, 20);
    for (let k = 0; k < 4; k++) { ctx.fillStyle = '#1a6a2a'; Draw.poly(ctx, [x - 70 + k * 14, by - 18 - k * 38, x, by - 80 - k * 38, x + 70 - k * 14, by - 18 - k * 38]); }
    for (let k = 0; k < 14; k++) { ctx.fillStyle = ['#e0282e', '#ffd23a', '#3a8aff', '#ffffff'][(k + Math.floor(t * 2)) % 4]; setGlow(ctx, ctx.fillStyle, 8); Draw.circ(ctx, x - 50 + ((k * 37) % 100), by - 30 - ((k * 23) % 130), 3.2); clearGlow(ctx); }
    ctx.fillStyle = '#ffd23a'; setGlow(ctx, '#ffd23a', 16); ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 6 : 14; ctx.lineTo(x + Math.cos(a) * r, by - 196 + Math.sin(a) * r); } ctx.fill(); clearGlow(ctx);
    for (const [px, c] of [[-46, '#e0282e'], [-22, '#3a8aff'], [24, '#2aca4a'], [48, '#ffd23a']]) { ctx.fillStyle = c; ctx.fillRect(x + px - 10, by - 18, 20, 18); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + px - 2, by - 18, 4, 18); } }
  ctx.fillStyle = 'rgba(255,255,255,0.85)';   // falling snow
  for (let i = 0; i < 70; i++) { const x = ((i * 89 + Math.sin(t + i) * 20 - camX * 0.4) % VIEW_W + VIEW_W) % VIEW_W, y = ((i * 53 + t * (30 + (i % 5) * 12)) % VIEW_H); Draw.circ(ctx, x, y, 1.4 + (i % 3) * 0.7); }
}
function drawXmasArena(ctx, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#06102a'); g.addColorStop(1, '#2a4a7a');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 7; i++) { const px = x + 40 + i * (w - 80) / 6, c = ['#e0282e', '#2aca4a', '#3a8aff', '#ffd23a'][i % 4]; ctx.fillStyle = c; ctx.fillRect(px - 16, y + h - 34, 32, 34); ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 3, y + h - 34, 6, 34); }   // stolen presents
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 40; i++) Draw.circ(ctx, x + ((i * 71) % w), y + ((i * 37 + t * 40) % h), 1.6);
  ctx.save(); ctx.font = '900 44px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#e0282e'; ctx.shadowBlur = 20; ctx.fillStyle = '#ffffff'; ctx.fillText('🎄 KRAMPUS 🎄', x + w / 2, y + h * 0.3); ctx.restore();
}

// ---------- the Christmas Special (3 levels + Krampus) ----------
CAMPS.xmas = {
  id: 'xmas', name: 'Christmas Special', short: 'CHRISTMAS', first: 8001, song: 'chill', cardName: 'SNOWY TOWN',
  theme: XMAS_THEME, back: drawXmasBack, arena: drawXmasArena,
  end: 'Krampus drops his sack and every stolen present tumbles out. The whole town wakes up on Christmas morning with their gifts back under the tree. MERRY CHRISTMAS!',
  levels: [
    { base: 21, story: 'It\'s Christmas Eve! But someone is sneaking through town stealing everyone\'s presents...' },
    { base: 23, story: 'Footprints in the snow. Big ones. With hooves. And candy cane wrappers everywhere.' },
    { base: 25, boss: 'x_krampus', story: 'KRAMPUS, with a sack full of stolen presents. "You\'ve been NAUGHTY this year!"' },
  ],
};
CAMPS.xmas.count = CAMPS.xmas.levels.length;
for (let n = 8001; n < 8001 + CAMPS.xmas.count; n++) LEVELS[n] = () => buildCampLevel(CAMPS.xmas, n);

// ---------- hooks ----------
(function () {
  UI.screens.push('campxmas');
  const b = document.getElementById('menu-camp-xmas');
  if (b) b.addEventListener('click', () => { try { Sfx.init(); Sfx.play('click'); } catch (e) { /* ignore */ } openCamp('xmas'); });
  // the Santa Hollow skin draws through the skin hook
  const ds = drawSkin16;
  drawSkin16 = function (ctx, id, t, opts) { if (id === 'santahollow') { drawSantaHollow(ctx, t, opts); return true; } return ds(ctx, id, t, opts); };
  // the Christmas gift
  setTimeout(() => {
    try {
      const d = Save.data;
      if (!XMAS.giftOpen() || d.xmas26) return;
      d.xmas26 = true; d.shards += 1000; d.shardsEarned = (d.shardsEarned || 0) + 1000;
      if (!d.owned.includes('santahollow')) d.owned.push('santahollow');
      Save.write(); try { UI.refreshMenu(); } catch (e) { /* ignore */ }
      UI.bigNotice('🎄 MERRY CHRISTMAS! 🎄', 'A gift from Oliver: 1,000 tokens and the SANTA HOLLOW skin (tokens worth double)! And KRAMPUS stole the town\'s presents. Beat him in the Christmas Special (Modes).');
      try { Sfx.play('bigshard'); } catch (e) { /* ignore */ }
    } catch (e) { /* ignore */ }
  }, 3000);
  // snow and Christmas lights on the main menu
  if (XMAS.season()) {
    const menu = document.getElementById('screen-menu');
    const lights = document.createElement('div'); lights.className = 'xmas-lights';
    for (let i = 0; i < 28; i++) { const s = document.createElement('i'); s.style.animationDelay = (i % 4) * 0.35 + 's'; lights.appendChild(s); }
    menu.appendChild(lights);
    const cv = document.createElement('canvas'); cv.className = 'xmas-snow'; menu.appendChild(cv);
    const flakes = []; for (let i = 0; i < 90; i++) flakes.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5, s: 0.03 + Math.random() * 0.06, w: Math.random() * 6 });
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!menu.classList.contains('hidden')) {
        const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
        const x = cv.getContext('2d'); x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,0.85)';
        for (const f of flakes) { f.y += f.s * dt; f.w += dt; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); } x.beginPath(); x.arc(f.x * W + Math.sin(f.w) * 12, f.y * H, f.r, 0, Math.PI * 2); x.fill(); }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();
