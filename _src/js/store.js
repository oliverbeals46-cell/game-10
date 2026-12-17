// ⭐ THE MEGA STORE: a whole new store.
//   🔥 Daily Deals: 4 skins at 40% OFF, new ones every day
//   🎁 Mega Crates: a random skin you don't have yet (Common, Rare, Epic or LEGENDARY)
//   ⚡ Boosts: Double Tokens, Shield, Super Magnet (for your next levels)
//   ✨ Trails: a glowing trail behind you when you move (8 of them)
//   🐾 Pets: (opens the pet shop)
var TRAILS = [
  { id: 'fire', name: 'Fire Trail', price: 800, col: (k, t) => `hsl(${20 + k * 30},100%,${55 + k * 10}%)` },
  { id: 'ice', name: 'Ice Trail', price: 800, col: () => '#a8e8ff' },
  { id: 'hearts', name: 'Heart Trail', price: 1200, col: () => '#ff5aa8', shape: 'heart' },
  { id: 'ghost', name: 'Ghost Trail', price: 1500, col: () => 'rgba(220,235,255,0.8)', ghost: true },
  { id: 'gold', name: 'Gold Coin Trail', price: 2500, col: () => '#ffd040', shape: 'coin' },
  { id: 'stars', name: 'Star Trail', price: 3000, col: (k, t) => `hsl(${(t * 80 + k * 50) % 360},100%,80%)`, shape: 'star' },
  { id: 'lightning', name: 'Lightning Trail', price: 4000, col: () => '#fff27a', shape: 'zap' },
  { id: 'rainbow', name: 'RAINBOW Trail', price: 6000, col: (k, t) => `hsl(${(t * 200 + k * 25) % 360},100%,60%)` },
];
var BOOSTS = [
  { id: 'dbl', name: 'Double Tokens', icon: '💰', price: 700, perk: 'DOUBLE tokens for your next 3 levels', uses: 3 },
  { id: 'shield', name: 'Shield', icon: '🛡️', price: 350, perk: 'Survive one extra hit in your next 3 levels', uses: 3 },
  { id: 'magnet', name: 'Super Magnet', icon: '🧲', price: 300, perk: 'Pull in tokens from SUPER far for your next 3 levels', uses: 3 },
];
var CRATES = [
  { id: 'crate', name: 'Mega Crate', icon: '🎁', price: 2500, blurb: 'A random skin you don\'t have yet. Could be LEGENDARY!' },
  { id: 'crate3', name: 'Mega Crate ×3', icon: '🎁🎁🎁', price: 6500, blurb: '3 random skins you don\'t have yet (save 1000!)', n: 3 },
];
var MegaStore = {
  tab: 'deals',
  pool() {
    const pulled = typeof PULLED_HEADS !== 'undefined' ? PULLED_HEADS : [];
    return HEADS.filter((h) => h.price > 0 && !h.code && !h.gift && !h.streak && !h.pocket && !h.mprank && h.set !== 'skullrun' && !pulled.includes(h.id) && !['rosie', 'ralph', 'mj', 'caseoh'].includes(h.id) && (!h.set || setOnSale(h.set)));
  },
  rarity(h) { return h.price >= 8000 ? ['LEGENDARY', '#ffd040'] : h.price >= 4500 ? ['EPIC', '#c87aff'] : h.price >= 2000 ? ['RARE', '#5ab8ff'] : ['COMMON', '#c8c8d0']; },
  deals() {
    const day = new Date().toDateString(); let seed = 7; for (const c of day) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
    const P = this.pool().sort((a, b) => (a.id < b.id ? -1 : 1)), out = [];
    while (out.length < 4 && P.length) { seed = (seed * 1103515245 + 12345) >>> 0; out.push(P.splice(seed % P.length, 1)[0]); }
    return out;
  },
  give(h) { const d = Save.data; if (!d.owned.includes(h.id)) { d.owned.push(h.id); try { Save.gotHead(h.id); } catch (e) {} } },
  open(tab) {
    if (tab) this.tab = tab;
    let el = document.getElementById('store-pop');
    if (!el) { el = document.createElement('div'); el.id = 'store-pop'; el.className = 'pets-pop'; document.body.appendChild(el); }
    const d = Save.data, T = this.tab;
    el.innerHTML = `<div class="pets-card store-card"><h2>⭐ MEGA STORE</h2><p class="sub">Tokens: <b>${d.shards}</b></p>
      <div class="store-tabs">${[['deals', '🔥 Daily Deals'], ['crates', '🎁 Mega Crates'], ['boosts', '⚡ Boosts'], ['trails', '✨ Trails'], ['pets', '🐾 Pets']].map(([k, n]) => `<button data-t="${k}" class="${k === T ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="store-body"></div><button class="pets-close">Close</button></div>`;
    el.querySelectorAll('.store-tabs button').forEach((b) => (b.onclick = () => { Sfx.play('click'); if (b.dataset.t === 'pets') { el.remove(); Pets.open(); return; } this.open(b.dataset.t); }));
    el.querySelector('.pets-close').onclick = () => { Sfx.play('click'); el.remove(); try { UI.refreshMenu(); } catch (e) {} };
    const body = el.querySelector('.store-body');
    const card = (html, btn, can, fn, cls) => { const c = document.createElement('div'); c.className = 'pet-card ' + (cls || ''); c.innerHTML = html; const b = document.createElement('button'); b.textContent = btn; b.disabled = !can; b.onclick = () => { Sfx.play('click'); fn(); Save.write(); this.open(); }; c.appendChild(b); body.appendChild(c); return c; };
    const headCv = (c, id) => { const cv = c.querySelector('canvas'); if (!cv) return; const x = cv.getContext('2d'); x.translate(60, 46); x.scale(1.9, 1.9); try { drawHead(x, id, 0, {}); } catch (e) {} };
    body.className = 'store-body pets-grid';
    if (T === 'deals') {
      const left = 86400 - Math.floor((Date.now() - new Date().setHours(0, 0, 0, 0)) / 1000);
      body.insertAdjacentHTML('beforebegin', `<p class="store-note">40% OFF today only! New deals in ${Math.floor(left / 3600)}h ${Math.floor(left / 60) % 60}m</p>`);
      for (const h of this.deals()) {
        const own = d.owned.includes(h.id), cost = Math.round(h.price * 0.6), [r, rc] = this.rarity(h);
        const c = card(`<canvas width="120" height="90"></canvas><b>${h.name}</b><small style="color:${rc}">${r}</small><small><s>${h.price}</s> → <b class="deal">${cost}</b></small>`, own ? 'Owned ✓' : `Buy · ${cost}`, !own && d.shards >= cost, () => { d.shards -= cost; this.give(h); d.equipped = h.id; }, 'deal-card');
        headCv(c, h.id);
      }
    } else if (T === 'crates') {
      const left = this.pool().filter((h) => !d.owned.includes(h.id)).length;
      body.insertAdjacentHTML('beforebegin', `<p class="store-note">${left} skins left to win. Legendary skins are the rarest!</p>`);
      for (const C of CRATES) card(`<div class="store-ico">${C.icon}</div><b>${C.name}</b><small>${C.blurb}</small>`, `Open · ${C.price}`, d.shards >= C.price && left >= (C.n || 1), () => { d.shards -= C.price; this.openCrate(C.n || 1); });
    } else if (T === 'boosts') {
      d.boosts = d.boosts || {};
      body.insertAdjacentHTML('beforebegin', '<p class="store-note">Boosts work in every mode (not multiplayer). They get used up when you start a level.</p>');
      for (const B of BOOSTS) card(`<div class="store-ico">${B.icon}</div><b>${B.name}</b><small>${B.perk}</small><small>You have: <b>${d.boosts[B.id] || 0}</b> levels left</small>`, `Buy · ${B.price}`, d.shards >= B.price, () => { d.shards -= B.price; d.boosts[B.id] = (d.boosts[B.id] || 0) + B.uses; });
    } else if (T === 'trails') {
      d.trails = d.trails || [];
      for (const Tr of TRAILS) {
        const own = d.trails.includes(Tr.id), on = d.trail === Tr.id;
        const c = card(`<canvas width="120" height="90"></canvas><b>${Tr.name}</b>`, on ? 'Equipped ✓ (tap to take off)' : own ? 'Equip' : `Buy · ${Tr.price}`, own || d.shards >= Tr.price, () => { if (on) { d.trail = null; return; } if (!own) { d.shards -= Tr.price; d.trails.push(Tr.id); } d.trail = Tr.id; }, on ? 'on' : '');
        const x = c.querySelector('canvas').getContext('2d'); for (let k = 0; k < 14; k++) drawTrailDot(x, Tr, 14 + k * 7, 50 + Math.sin(k * 0.6) * 12, k / 14, 1.2 + k * 0.05);
      }
    }
  },
  openCrate(n) {
    const d = Save.data, won = [];
    for (let i = 0; i < n; i++) {
      const P = this.pool().filter((h) => !d.owned.includes(h.id)); if (!P.length) break;
      const w = P.map((h) => (h.price >= 8000 ? 1 : h.price >= 4500 ? 3 : h.price >= 2000 ? 6 : 10)), tot = w.reduce((a, b) => a + b, 0);
      let r = Math.random() * tot, k = 0; while (r > w[k]) { r -= w[k]; k++; }
      won.push(P[k]); this.give(P[k]);
    }
    Save.write();
    const el = document.createElement('div'); el.className = 'pets-pop crate-pop'; document.body.appendChild(el);
    el.innerHTML = `<div class="pets-card crate-card"><h2>🎁 YOU GOT...</h2><div class="pets-grid crate-grid"></div><button class="pets-close">Awesome!</button></div>`;
    const g = el.querySelector('.crate-grid'); g.style.gridTemplateColumns = `repeat(${won.length}, 160px)`; g.style.justifyContent = 'center';
    won.forEach((h, i) => { const [r, rc] = this.rarity(h); const c = document.createElement('div'); c.className = 'pet-card crate-win'; c.style.borderColor = rc; c.style.animationDelay = i * 0.35 + 's'; c.innerHTML = `<canvas width="120" height="90"></canvas><b>${h.name}</b><small style="color:${rc};font-weight:900">${r}</small>`; g.appendChild(c); const x = c.querySelector('canvas').getContext('2d'); x.translate(60, 46); x.scale(1.9, 1.9); drawHead(x, h.id, 0, {}); });
    Sfx.play('victory');
    el.querySelector('.pets-close').onclick = () => el.remove();
  },
};
function drawTrailDot(ctx, Tr, x, y, k, s) {
  const t = performance.now() / 1000; ctx.save(); ctx.globalAlpha = Math.max(0, k) * (Tr.ghost ? 0.5 : 0.9); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = Tr.col(k, t);
  if (Tr.shape === 'heart') { ctx.beginPath(); ctx.moveTo(0, 3); ctx.bezierCurveTo(-5, -1, -3, -5, 0, -2); ctx.bezierCurveTo(3, -5, 5, -1, 0, 3); ctx.fill(); }
  else if (Tr.shape === 'star') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.4 : 3.4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
  else if (Tr.shape === 'coin') { Draw.circ(ctx, 0, 0, 3); ctx.fillStyle = '#c89a10'; Draw.circ(ctx, 0, 0, 1.6); }
  else if (Tr.shape === 'zap') { ctx.strokeStyle = Tr.col(k, t); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(1, 0); ctx.lineTo(-1, 1); ctx.lineTo(3, 4); ctx.stroke(); }
  else Draw.circ(ctx, 0, 0, 3);
  ctx.restore();
}
// boosts + trails in the game
(function () {
  const sl = Game.startLevel;
  Game.startLevel = function () {
    const r = sl.apply(this, arguments);
    try {
      const d = Save.data, B = d.boosts || {}; this.boostOn = {};
      if (!this.mp && this.player) {
        const used = [];
        for (const k of ['dbl', 'shield', 'magnet']) if (B[k] > 0) { B[k]--; this.boostOn[k] = true; used.push(BOOSTS.find((x) => x.id === k).name); }
        if (this.boostOn.shield || this.boostOn.magnet) { const p = this.player; p.st = Object.assign({}, p.st); if (this.boostOn.shield) p.st.shield = (p.st.shield || 0) + 1; if (this.boostOn.magnet) p.st.magnet = (p.st.magnet || 1) * 4; }
        if (used.length) { this.toast('⚡ BOOSTS ON: ' + used.join(' + '), 3); Save.write(); }
      }
    } catch (e) {}
    this.trailPts = [];
    return r;
  };
  const cs = Game.collectShard;
  Game.collectShard = function (s) {
    if (!(this.boostOn && this.boostOn.dbl)) return cs.apply(this, arguments);
    const v = s.value; s.value = v * 2; try { return cs.apply(this, arguments); } finally { s.value = v; }
  };
  const dd = Game.drawDarkness;
  Game.drawDarkness = function (ctx, cam) {
    const out = dd.apply(this, arguments);
    const id = Save.data.trail, p = this.player, Tr = id && TRAILS.find((x) => x.id === id);
    if (Tr && p && !p.dead && !this.mp) {
      const P = this.trailPts || (this.trailPts = []), cx = p.x + p.w / 2, cy = p.y + p.h * 0.6, L = P[P.length - 1];
      if (!L || Math.hypot(L.x - cx, L.y - cy) > 6) P.push({ x: cx, y: cy }); if (P.length > 22 || (L && Math.hypot(L.x - cx, L.y - cy) < 1 && P.length)) P.shift();
      for (let i = 0; i < P.length; i++) drawTrailDot(ctx, Tr, P[i].x - cam.x, P[i].y - cam.y, i / P.length, 1.6 + i / P.length);
    }
    return out;
  };
})();
