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
  { id: 'speed', name: 'Speed Boost', icon: '👟', price: 500, perk: 'Run 15% FASTER for your next 3 levels', uses: 3 },
  { id: 'jump', name: 'Super Jump', icon: '🦘', price: 500, perk: 'Jump 12% HIGHER for your next 3 levels', uses: 3 },
];
var CRATES = [
  { id: 'crate', name: 'Mega Crate', icon: '🎁', price: 2500, blurb: 'A random skin you don\'t have yet. Could be LEGENDARY!' },
  { id: 'legend', name: 'LEGENDARY Crate', icon: '👑', price: 9000, blurb: 'Only EPIC or LEGENDARY skins inside!', minPrice: 4500 },
  { id: 'crate3', name: 'Mega Crate ×3', icon: '🎁🎁🎁', price: 6500, blurb: '3 random skins you don\'t have yet (save 1000!)', n: 3 },
];
var MegaStore = {
  tab: 'spin',
  spinReady() { return Save.data.spinDay !== new Date().toDateString(); },
  spin(cv, btn, free) {
    const d = Save.data; if (this.spinning) return; if (!free) { if (d.shards < 500) return; d.shards -= 500; } else d.spinDay = new Date().toDateString();
    Save.write(); this.spinning = true; btn.disabled = true; Sfx.play('click');
    const k = Math.floor(Math.random() * SPIN_PRIZES.length), seg = Math.PI * 2 / SPIN_PRIZES.length, end = Math.PI * 2 * 6 + (Math.PI * 1.5 - (k + 0.5) * seg), t0 = performance.now();
    const go = (now) => { const u = Math.min(1, (now - t0) / 3800), a = end * (1 - Math.pow(1 - u, 3)); drawSpinWheel(cv, a); if (u < 1) requestAnimationFrame(go); else { this.spinning = false; const P = SPIN_PRIZES[k]; P.give(d); Save.write(); Sfx.play('victory'); const m = cv.parentNode.querySelector('.spin-msg'); if (m) m.innerHTML = `🎉 You won: <b>${P.label}</b>!`; setTimeout(() => { if (document.getElementById('store-pop')) this.open('spin'); }, 2200); } };
    requestAnimationFrame(go);
  },
  pool() {
    const pulled = typeof PULLED_HEADS !== 'undefined' ? PULLED_HEADS : [];
    return HEADS.filter((h) => h.price > 0 && !h.code && !h.gift && !h.streak && !h.pocket && !h.mprank && h.set !== 'skullrun' && !pulled.includes(h.id) && !['rosie', 'ralph', 'mj', 'caseoh'].includes(h.id) && (!h.set || setOnSale(h.set)));
  },
  rarity(h) { if (h.mythic) return ['MYTHIC', '#ff5ae8']; return h.price >= 8000 ? ['LEGENDARY', '#ffd040'] : h.price >= 4500 ? ['EPIC', '#c87aff'] : h.price >= 2000 ? ['RARE', '#5ab8ff'] : ['COMMON', '#c8c8d0']; },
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
      <div class="store-tabs">${[['spin', '🎡 Lucky Spin' + (MegaStore.spinReady() ? ' FREE!' : '')], ['deals', '🔥 Daily Deals'], ['exclusive', '💎 Exclusive Skins'], ['bundles', '📦 Bundles'], ['crates', '🎁 Crates'], ['boosts', '⚡ Boosts'], ['trails', '✨ Trails'], ['auras', '🌟 Auras'], ['pets', '🐾 Pets']].map(([k, n]) => `<button data-t="${k}" class="${k === T ? 'on' : ''}">${n}</button>`).join('')}</div>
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
      for (const C of CRATES) { const can = this.pool().filter((h) => !d.owned.includes(h.id) && h.price >= (C.minPrice || 0)).length; card(`<div class="store-ico">${C.icon}</div><b>${C.name}</b><small>${C.blurb}</small>`, `Open · ${C.price}`, d.shards >= C.price && can >= (C.n || 1), () => { d.shards -= C.price; this.openCrate(C.n || 1, C.minPrice); }, C.minPrice ? 'legend-card' : ''); }
    } else if (T === 'boosts') {
      d.boosts = d.boosts || {};
      body.insertAdjacentHTML('beforebegin', '<p class="store-note">Boosts work in every mode (not multiplayer). They get used up when you start a level.</p>');
      for (const B of BOOSTS) card(`<div class="store-ico">${B.icon}</div><b>${B.name}</b><small>${B.perk}</small><small>You have: <b>${d.boosts[B.id] || 0}</b> levels left</small>`, `Buy · ${B.price}`, d.shards >= B.price, () => { d.shards -= B.price; d.boosts[B.id] = (d.boosts[B.id] || 0) + B.uses; });
    } else if (T === 'exclusive') {
      body.insertAdjacentHTML('beforebegin', '<p class="store-note">💎 You can ONLY get these skins here in the Mega Store!</p>');
      for (const h of HEADS.filter((x) => x.set === 'megastore')) {
        const own = d.owned.includes(h.id), on = d.equipped === h.id, [r, rc] = this.rarity(h);
        const c = card(`<canvas width="120" height="90"></canvas><b>${h.name}</b><small style="color:${rc}">${r}</small><small>${h.perk}</small>`, on ? 'Wearing ✓' : own ? 'Wear' : `Buy · ${h.price}`, !on && (own || d.shards >= h.price), () => { if (!own) { d.shards -= h.price; this.give(h); } d.equipped = h.id; });
        headCv(c, h.id);
      }
    } else if (T === 'bundles') {
      body.insertAdjacentHTML('beforebegin', '<p class="store-note">Lots of stuff for LESS tokens!</p>');
      for (const Bd of STORE_BUNDLES) {
        const done = Bd.owned(d);
        card(`<div class="store-ico">${Bd.icon}</div><b>${Bd.name}</b><small>${Bd.has}</small><small>Worth <s>${Bd.worth}</s> → <b class="deal">${Bd.price}</b></small>`, done ? 'Owned ✓' : `Buy · ${Bd.price}`, !done && d.shards >= Bd.price, () => { d.shards -= Bd.price; Bd.give(d); if (!d.pet && d.pets && d.pets.length) d.pet = d.pets[d.pets.length - 1]; if (!d.trail && d.trails && d.trails.length) d.trail = d.trails[d.trails.length - 1]; if (!d.aura && d.auras && d.auras.length) d.aura = d.auras[d.auras.length - 1]; }, 'deal-card');
      }
    } else if (T === 'auras') {
      d.auras = d.auras || [];
      for (const A of AURAS) {
        const own = d.auras.includes(A.id), on = d.aura === A.id;
        const c = card(`<canvas width="120" height="90"></canvas><b>${A.name}</b>`, on ? 'Equipped ✓ (tap to take off)' : own ? 'Equip' : `Buy · ${A.price}`, own || d.shards >= A.price, () => { if (on) { d.aura = null; return; } if (!own) { d.shards -= A.price; d.auras.push(A.id); } d.aura = A.id; }, on ? 'on' : '');
        const x = c.querySelector('canvas').getContext('2d'); drawAura(x, A, 60, 50, 0.5); x.save(); x.translate(60, 50); x.scale(1.4, 1.4); drawHead(x, d.equipped || 'mask', 0, {}); x.restore();
      }
    } else if (T === 'spin') {
      body.className = 'store-body';
      const ready = this.spinReady();
      body.innerHTML = `<p class="store-note">${ready ? 'Your FREE spin is ready! One free spin every day.' : 'You used today\'s free spin. Extra spins cost 500 tokens.'}</p><canvas class="spin-wheel" width="340" height="340"></canvas><div class="spin-msg"></div>`;
      const cv = body.querySelector('canvas'), b = document.createElement('button'); b.className = 'spin-btn'; b.textContent = ready ? '🎡 SPIN (FREE!)' : '🎡 SPIN · 500 tokens'; b.disabled = !ready && d.shards < 500;
      drawSpinWheel(cv, 0); b.onclick = () => this.spin(cv, b, ready); body.appendChild(b);
    } else if (T === 'trails') {
      d.trails = d.trails || [];
      for (const Tr of TRAILS) {
        const own = d.trails.includes(Tr.id), on = d.trail === Tr.id;
        const c = card(`<canvas width="120" height="90"></canvas><b>${Tr.name}</b>`, on ? 'Equipped ✓ (tap to take off)' : own ? 'Equip' : `Buy · ${Tr.price}`, own || d.shards >= Tr.price, () => { if (on) { d.trail = null; return; } if (!own) { d.shards -= Tr.price; d.trails.push(Tr.id); } d.trail = Tr.id; }, on ? 'on' : '');
        const x = c.querySelector('canvas').getContext('2d'); for (let k = 0; k < 14; k++) drawTrailDot(x, Tr, 14 + k * 7, 50 + Math.sin(k * 0.6) * 12, k / 14, 1.2 + k * 0.05);
      }
    }
  },
  openCrate(n, minPrice) {
    const d = Save.data, won = [];
    for (let i = 0; i < n; i++) {
      const P = this.pool().filter((h) => !d.owned.includes(h.id) && h.price >= (minPrice || 0)); if (!P.length) break;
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
        for (const k of ['dbl', 'shield', 'magnet', 'speed', 'jump']) if (B[k] > 0) { B[k]--; this.boostOn[k] = true; used.push(BOOSTS.find((x) => x.id === k).name); }
        if (this.boostOn.shield || this.boostOn.magnet || this.boostOn.speed || this.boostOn.jump) { const p = this.player; p.st = Object.assign({}, p.st); if (this.boostOn.shield) p.st.shield = (p.st.shield || 0) + 1; if (this.boostOn.magnet) p.st.magnet = (p.st.magnet || 1) * 4; if (this.boostOn.speed) p.st.speed = (p.st.speed || 1) * 1.15; if (this.boostOn.jump) p.st.jump = (p.st.jump || 1) * 1.12; }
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

// ---------- MORE MEGA STORE STUFF ----------
var AURAS = [
  { id: 'holy', name: 'Holy Glow', price: 1000, col: '#fff2a0' },
  { id: 'toxic', name: 'Toxic Aura', price: 1500, col: '#7aff5a' },
  { id: 'frost', name: 'Frost Aura', price: 1500, col: '#8ae0ff' },
  { id: 'inferno', name: 'Inferno Aura', price: 2500, col: '#ff6a1a' },
  { id: 'void', name: 'Void Aura', price: 3500, col: '#b05aff' },
  { id: 'prism', name: 'PRISM Aura', price: 7000, col: null },
];
function drawAura(ctx, A, x, y, t) {
  const tt = performance.now() / 1000; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const col = A.col || `hsl(${(tt * 120 + i * 120) % 360},100%,60%)`, r = 26 + i * 6 + Math.sin(tt * 3 + i) * 3;
    const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.22; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 0.8; for (let k = 0; k < 6; k++) { const a = tt * 2 + k * 1.047; ctx.fillStyle = A.col || `hsl(${(tt * 200 + k * 60) % 360},100%,70%)`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 24, y + Math.sin(a) * 24 * 0.6, 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
var SPIN_PRIZES = [
  { label: '100 tokens', col: '#5a8aff', give: (d) => { d.shards += 100; } },
  { label: '250 tokens', col: '#3ac87a', give: (d) => { d.shards += 250; } },
  { label: '500 tokens', col: '#ffb84a', give: (d) => { d.shards += 500; } },
  { label: 'Double Tokens ×3', col: '#ff6aa8', give: (d) => { d.boosts = d.boosts || {}; d.boosts.dbl = (d.boosts.dbl || 0) + 3; } },
  { label: '150 tokens', col: '#8a5aff', give: (d) => { d.shards += 150; } },
  { label: 'Super Magnet ×3', col: '#ff4a4a', give: (d) => { d.boosts = d.boosts || {}; d.boosts.magnet = (d.boosts.magnet || 0) + 3; } },
  { label: '1000 tokens!', col: '#ffd040', give: (d) => { d.shards += 1000; } },
  { label: 'A FREE Mega Crate!', col: '#c83aff', give: () => { setTimeout(() => MegaStore.openCrate(1), 300); } },
];
function drawSpinWheel(cv, a) {
  const x = cv.getContext('2d'), R = 160, n = SPIN_PRIZES.length, seg = Math.PI * 2 / n; x.clearRect(0, 0, 340, 340); x.save(); x.translate(170, 170);
  x.fillStyle = '#ffd040'; x.beginPath(); x.arc(0, 0, R + 8, 0, Math.PI * 2); x.fill();
  SPIN_PRIZES.forEach((P, i) => { x.fillStyle = P.col; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a + i * seg, a + (i + 1) * seg); x.closePath(); x.fill(); x.save(); x.rotate(a + (i + 0.5) * seg); x.fillStyle = '#fff'; x.font = '900 13px Nunito, sans-serif'; x.textAlign = 'right'; x.fillText(P.label, R - 10, 5); x.restore(); });
  x.fillStyle = '#2a1404'; x.beginPath(); x.arc(0, 0, 22, 0, Math.PI * 2); x.fill(); x.fillStyle = '#ffd040'; x.font = '900 18px sans-serif'; x.textAlign = 'center'; x.fillText('⭐', 0, 7);
  x.restore(); x.fillStyle = '#ffffff'; x.strokeStyle = '#2a1404'; x.lineWidth = 3; x.beginPath(); x.moveTo(170, 22); x.lineTo(158, 0); x.lineTo(182, 0); x.closePath(); x.fill(); x.stroke();
}
var STORE_BUNDLES = [
  { id: 'starter', icon: '🎒', name: 'Starter Bundle', price: 1500, worth: 2200, has: 'Ghost Pup pet + Fire Trail + Double Tokens ×3',
    owned: (d) => (d.pets || []).includes('ghostpup') && (d.trails || []).includes('fire'), give: (d) => { d.pets = d.pets || []; if (!d.pets.includes('ghostpup')) d.pets.push('ghostpup'); d.trails = d.trails || []; if (!d.trails.includes('fire')) d.trails.push('fire'); d.boosts = d.boosts || {}; d.boosts.dbl = (d.boosts.dbl || 0) + 3; } },
  { id: 'glow', icon: '✨', name: 'Glow Up Bundle', price: 4500, worth: 6500, has: 'Star Trail + Void Aura + Neon Hollow Mask skin',
    owned: (d) => (d.trails || []).includes('stars') && (d.auras || []).includes('void') && d.owned.includes('neon_mask'), give: (d) => { d.trails = d.trails || []; if (!d.trails.includes('stars')) d.trails.push('stars'); d.auras = d.auras || []; if (!d.auras.includes('void')) d.auras.push('void'); if (!d.owned.includes('neon_mask')) d.owned.push('neon_mask'); } },
  { id: 'mega', icon: '👑', name: 'MEGA Bundle', price: 15000, worth: 24000, has: 'Baby Dragon pet + RAINBOW Trail + PRISM Aura + Golden Reaper skin + every Boost ×3',
    owned: (d) => (d.pets || []).includes('babydragon') && (d.trails || []).includes('rainbow') && (d.auras || []).includes('prism') && d.owned.includes('gold_reaper'),
    give: (d) => { d.pets = d.pets || []; if (!d.pets.includes('babydragon')) d.pets.push('babydragon'); d.trails = d.trails || []; if (!d.trails.includes('rainbow')) d.trails.push('rainbow'); d.auras = d.auras || []; if (!d.auras.includes('prism')) d.auras.push('prism'); if (!d.owned.includes('gold_reaper')) d.owned.push('gold_reaper'); d.boosts = d.boosts || {}; for (const k of ['dbl', 'shield', 'magnet', 'speed', 'jump']) d.boosts[k] = (d.boosts[k] || 0) + 3; } },
];
// MEGA STORE EXCLUSIVE SKINS: Golden and Galaxy versions (you can't get them anywhere else)
(function () {
  const find = (id) => HEADS.find((h) => h.id === id);
  for (const [id, price] of [['mask', 5000], ['reaper', 9000], ['peeper', 6000], ['banshee', 6000], ['krampus', 7000], ['voidcrown', 9000]]) {
    const b = find(id); if (b) HEADS.push({ id: 'gold_' + id, set: 'megastore', name: 'Golden ' + b.name.replace(/^The /, ''), price, accent: '#ffd040', perk: 'Solid GOLD. +20% tokens', stats: Object.assign({}, b.stats, { shardMul: 1.2 }), mega: { base: id, kind: 'gold' } });
  }
  for (const [id, price] of [['mothman', 8000], ['eighteyes', 8000], ['widowhead', 8500], ['lilgiggles', 8500]]) {
    const b = find(id); if (b) HEADS.push({ id: 'galaxy_' + id, set: 'megastore', name: 'Galaxy ' + b.name.replace(/^The /, ''), price, accent: '#8a5aff', perk: 'Made of SPACE. Jumps higher and +10% damage', stats: Object.assign({}, b.stats, { jump: 1.1, dmg: 1.1 }), mega: { base: id, kind: 'galaxy' } });
  }
  HEAD_SETS.push({ id: 'megastore', name: 'Mega Store Exclusives', secret: true });
})();
function drawStoreHead(ctx, id, t, opts) {
  const h = HEADS.find((x) => x.id === id); if (!h || !h.mega) return; const flash = opts && opts.flash;
  ctx.save(); if (!flash) ctx.filter = h.mega.kind === 'gold' ? 'grayscale(1) sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.25) contrast(1.1)' : 'grayscale(1) brightness(0.7) sepia(1) hue-rotate(220deg) saturate(4)';
  drawHead(ctx, h.mega.base, t, opts); ctx.restore();
  if (flash) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) { const a = t * (h.mega.kind === 'gold' ? 1.5 : 0.6) + k * 0.9, tw = 0.5 + 0.5 * Math.sin(t * 5 + k * 2); ctx.globalAlpha = tw; ctx.fillStyle = h.mega.kind === 'gold' ? '#fff8c0' : ['#ffffff', '#8ad8ff', '#ff8ae8'][k % 3]; const x = Math.cos(a) * (8 + k), y = Math.sin(a * 1.3) * 9 - 2; ctx.beginPath(); for (let i = 0; i < 8; i++) { const aa = i * Math.PI / 4, r = i % 2 ? 0.5 : 1.8; ctx.lineTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r); } ctx.fill(); }
  ctx.restore();
}
// the aura in the game
(function () {
  const dd = Game.drawDarkness;
  Game.drawDarkness = function (ctx, cam) {
    const out = dd.apply(this, arguments);
    const A = Save.data.aura && AURAS.find((x) => x.id === Save.data.aura), p = this.player;
    if (A && p && !p.dead && !this.mp) drawAura(ctx, A, p.x + p.w / 2 - cam.x, p.y + p.h / 2 - 6 - cam.y, 0);
    return out;
  };
})();
