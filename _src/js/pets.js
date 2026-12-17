// PETS: a little buddy that floats next to you in EVERY mode (main levels, Sudie, Pibble, Palm Bay, Boss Rush...).
// Every pet is a token magnet, and the better ones give you bonus tokens too. Buy them in the Heads Shop (🐾 Pets).
var PETS = [
  { id: 'ghostpup', name: 'Ghost Pup', price: 400, magnet: 2, tokens: 1, perk: 'Token magnet ×2' },
  { id: 'batbuddy', name: 'Bat Buddy', price: 900, magnet: 1.6, tokens: 1.1, perk: 'Token magnet ×1.6 · +10% tokens' },
  { id: 'minipibble', name: 'Mini Pibble', price: 1600, magnet: 1.6, tokens: 1.2, perk: 'Token magnet ×1.6 · +20% tokens' },
  { id: 'lavaslime', name: 'Lava Slime', price: 2600, magnet: 2.5, tokens: 1.15, perk: 'Token magnet ×2.5 · +15% tokens' },
  { id: 'robodrone', name: 'Robo Drone', price: 4000, magnet: 2.2, tokens: 1.25, perk: 'Token magnet ×2.2 · +25% tokens' },
  { id: 'lioncub', name: 'Golden Lion Cub', price: 6000, magnet: 2.5, tokens: 1.3, perk: 'Token magnet ×2.5 · +30% tokens' },
  { id: 'babydragon', name: 'Baby Dragon', price: 9000, magnet: 3, tokens: 1.4, perk: 'Token magnet ×3 · +40% tokens' },
  { id: 'minikking', name: 'Mini Hollow King', price: 15000, magnet: 3.5, tokens: 1.5, perk: 'Token magnet ×3.5 · +50% tokens' },
];
function drawPet(ctx, id, t, s = 1, dir = 1) {
  ctx.save(); ctx.scale(s * dir, s);
  const bob = Math.sin(t * 4) * 2, flap = Math.sin(t * 18);
  if (id === 'ghostpup') {
    ctx.globalAlpha *= 0.85; setGlow(ctx, '#bfe0ff', 10); ctx.fillStyle = '#eef6ff';
    ctx.beginPath(); ctx.arc(0, -2 + bob, 9, Math.PI, 0); ctx.lineTo(9, 8 + bob); for (let k = 9; k > -9; k -= 6) ctx.quadraticCurveTo(k - 3, 5 + bob + Math.sin(t * 8 + k) * 2, k - 6, 8 + bob); ctx.closePath(); ctx.fill(); clearGlow(ctx);
    ctx.fillStyle = '#dfe8ff'; Draw.ell(ctx, -8, -6 + bob, 3, 5, -0.5); Draw.ell(ctx, 8, -6 + bob, 3, 5, 0.5);
    ctx.fillStyle = '#2a2a4a'; Draw.circ(ctx, -3, -2 + bob, 1.6); Draw.circ(ctx, 3, -2 + bob, 1.6); Draw.circ(ctx, 0, 2 + bob, 1.2);
  } else if (id === 'batbuddy') {
    ctx.fillStyle = '#3a2a5a'; for (const k of [-1, 1]) Draw.poly(ctx, [k * 5, bob, k * 16, -6 + flap * 5 + bob, k * 13, 2 + bob, k * 18, 4 + flap * 3 + bob, k * 7, 5 + bob]);
    ctx.fillStyle = '#5a4a8a'; Draw.circ(ctx, 0, bob, 7); Draw.poly(ctx, [-6, -4 + bob, -4, -11 + bob, -1, -5 + bob]); Draw.poly(ctx, [6, -4 + bob, 4, -11 + bob, 1, -5 + bob]);
    ctx.fillStyle = '#ffe04a'; Draw.circ(ctx, -2.5, -1 + bob, 1.6); Draw.circ(ctx, 2.5, -1 + bob, 1.6); ctx.fillStyle = '#ffffff'; Draw.poly(ctx, [-2, 3 + bob, -1, 5.5 + bob, 0, 3 + bob]); Draw.poly(ctx, [0, 3 + bob, 1, 5.5 + bob, 2, 3 + bob]);
  } else if (id === 'minipibble') {
    ctx.save(); ctx.translate(0, 2 + bob); ctx.scale(0.24, 0.24); try { drawPibbleFace(ctx, {}, t, false); } catch (e) {} ctx.restore();
  } else if (id === 'lavaslime') {
    const sq = Math.abs(Math.sin(t * 5)); setGlow(ctx, '#ff7a1a', 12);
    ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.ellipse(0, 4, 11 + sq * 2, 8 - sq * 2, 0, Math.PI, 0); ctx.quadraticCurveTo(12, 8, 0, 8); ctx.quadraticCurveTo(-12, 8, -11 - sq * 2, 4); ctx.fill(); clearGlow(ctx);
    ctx.fillStyle = '#ffd040'; Draw.circ(ctx, -4, -1, 2); ctx.fillStyle = '#3a0a04'; Draw.circ(ctx, -3, 1, 1.5); Draw.circ(ctx, 3, 1, 1.5);
  } else if (id === 'robodrone') {
    ctx.fillStyle = '#8a9ab8'; Draw.rr(ctx, -9, -5 + bob, 18, 12, 4); ctx.fill();
    ctx.fillStyle = '#5a6a88'; ctx.fillRect(-14, -9 + bob, 28, 2); ctx.fillStyle = 'rgba(220,230,255,0.7)'; ctx.fillRect(-14 + Math.abs(flap) * 4, -10 + bob, 8, 1.5); ctx.fillRect(6 - Math.abs(flap) * 4, -10 + bob, 8, 1.5);
    setGlow(ctx, '#3affff', 8); ctx.fillStyle = '#3affff'; Draw.rr(ctx, -6, -2 + bob, 12, 5, 2); ctx.fill(); clearGlow(ctx); ctx.fillStyle = '#0a2a3a'; Draw.circ(ctx, -2 + Math.sin(t * 2) * 2, 0.5 + bob, 1.2); Draw.circ(ctx, 2 + Math.sin(t * 2) * 2, 0.5 + bob, 1.2);
  } else if (id === 'lioncub') {
    ctx.fillStyle = '#c8861a'; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; Draw.circ(ctx, Math.cos(a) * 9, Math.sin(a) * 9 + bob, 4.5); }
    ctx.fillStyle = '#ffc850'; Draw.circ(ctx, 0, bob, 8); ctx.fillStyle = '#fff0c8'; Draw.ell(ctx, 0, 3.5 + bob, 4, 3);
    ctx.fillStyle = '#3a2004'; Draw.circ(ctx, -3, -1 + bob, 1.4); Draw.circ(ctx, 3, -1 + bob, 1.4); Draw.poly(ctx, [-1.5, 2 + bob, 1.5, 2 + bob, 0, 3.5 + bob]);
  } else if (id === 'babydragon') {
    ctx.fillStyle = '#2a8a5a'; for (const k of [-1, 1]) Draw.poly(ctx, [k * 4, -2 + bob, k * 15, -10 + flap * 4 + bob, k * 11, 2 + bob]);
    ctx.fillStyle = '#3ac87a'; Draw.ell(ctx, 0, 2 + bob, 8, 7); Draw.circ(ctx, 4, -5 + bob, 6); ctx.fillStyle = '#c8ffd8'; Draw.ell(ctx, 0, 4 + bob, 4.5, 4);
    ctx.fillStyle = '#ffd040'; Draw.poly(ctx, [1, -9 + bob, 2, -14 + bob, 4, -10 + bob]); Draw.poly(ctx, [5, -10 + bob, 7, -14 + bob, 8, -9 + bob]);
    ctx.fillStyle = '#1a1a1a'; Draw.circ(ctx, 6, -6 + bob, 1.5); if (Math.sin(t * 2) > 0.8) { setGlow(ctx, '#ff8a1a', 8); ctx.fillStyle = '#ff8a1a'; Draw.poly(ctx, [10, -4 + bob, 17, -6 + bob, 16, -1 + bob]); clearGlow(ctx); }
  } else if (id === 'minikking') {
    ctx.fillStyle = '#5a1a8a'; Draw.poly(ctx, [-8, 10 + bob, 8, 10 + bob, 6, 0 + bob, -6, 0 + bob]);
    ctx.fillStyle = '#f0e8d8'; Draw.ell(ctx, 0, -4 + bob, 7, 8); ctx.fillStyle = '#0a0410'; Draw.ell(ctx, -2.6, -5 + bob, 2, 2.8); Draw.ell(ctx, 2.6, -5 + bob, 2, 2.8);
    setGlow(ctx, '#7aff9a', 6); ctx.fillStyle = '#7aff9a'; Draw.circ(ctx, -2.6, -4.6 + bob, 0.8); Draw.circ(ctx, 2.6, -4.6 + bob, 0.8); clearGlow(ctx);
    ctx.fillStyle = '#ffd040'; Draw.poly(ctx, [-7, -10 + bob, 7, -10 + bob, 8, -17 + bob, 4, -13 + bob, 0, -18 + bob, -4, -13 + bob, -8, -17 + bob]);
  }
  ctx.restore();
}
var Pets = {
  get() { const id = Save.data.pet; return PETS.find((p) => p.id === id) || null; },
  owned(id) { return (Save.data.pets || []).includes(id); },
  open() {
    let el = document.getElementById('pets-pop');
    if (!el) { el = document.createElement('div'); el.id = 'pets-pop'; el.className = 'pets-pop'; document.body.appendChild(el); }
    const d = Save.data;
    el.innerHTML = `<div class="pets-card"><h2>🐾 PETS</h2><p class="sub">A pet floats next to you in EVERY mode. It pulls in tokens from far away, and the better ones give you bonus tokens. Tokens: <b>${d.shards}</b></p><div class="pets-grid"></div><button class="pets-close">Close</button></div>`;
    const grid = el.querySelector('.pets-grid');
    for (const P of PETS) {
      const own = this.owned(P.id), on = d.pet === P.id, card = document.createElement('div'); card.className = 'pet-card' + (on ? ' on' : '');
      card.innerHTML = `<canvas width="120" height="90"></canvas><b>${P.name}</b><small>${P.perk}</small>`;
      const b = document.createElement('button'); b.textContent = on ? 'Equipped ✓' : own ? 'Equip' : `Buy · ${P.price} tokens`; b.disabled = on || (!own && d.shards < P.price);
      b.onclick = () => {
        Sfx.play('click');
        if (!own) { if (d.shards < P.price) return; d.shards -= P.price; d.pets = d.pets || []; d.pets.push(P.id); }
        d.pet = P.id; Save.write(); try { UI.refreshMenu && UI.refreshMenu(); } catch (e) {} this.open();
      };
      card.appendChild(b); grid.appendChild(card);
      const c = card.querySelector('canvas').getContext('2d'); c.translate(60, 48); drawPet(c, P.id, 0.3, 2.6);
    }
    if (d.pet) { const off = document.createElement('button'); off.className = 'pets-off'; off.textContent = 'No pet'; off.onclick = () => { d.pet = null; Save.write(); this.open(); }; el.querySelector('.pets-card').insertBefore(off, el.querySelector('.pets-close')); }
    el.querySelector('.pets-close').onclick = () => { Sfx.play('click'); el.remove(); try { UI.openShop(); } catch (e) {} };
    el.classList.remove('hidden');
  },
};
// the pet in the game: follows you, gives its bonus
(function () {
  const dd = Game.drawDarkness;
  Game.drawDarkness = function (ctx, cam) {
    dd.apply(this, arguments);
    const P = Pets.get(), p = this.player; if (!P || !p || this.mp) return;
    if (p.st && p.petFor !== P.id) { p.st = Object.assign({}, p.st); p.st.magnet = (p.st.magnet || 1) * P.magnet; p.st.shardMul = (p.st.shardMul || 1) * P.tokens; p.petFor = P.id; }
    const now = performance.now() / 1000, dt = Math.min(0.05, now - (this.petT || now)); this.petT = now;
    const face = p.facing || 1, tx = p.x + p.w / 2 - face * 30, ty = p.y - 18;
    if (!this.petPos || Math.abs(this.petPos.x - tx) > 600 || Math.abs(this.petPos.y - ty) > 600) this.petPos = { x: tx, y: ty };
    this.petPos.x += (tx - this.petPos.x) * Math.min(1, dt * 6); this.petPos.y += (ty - this.petPos.y) * Math.min(1, dt * 6);
    ctx.save(); ctx.translate(Math.round(this.petPos.x - cam.x), Math.round(this.petPos.y - cam.y)); drawPet(ctx, P.id, now, 1.6, face); ctx.restore();
  };
  // a 🐾 Pets button in the Heads Shop
  const os = UI.openShop;
  UI.openShop = function () {
    const r = os.apply(this, arguments);
    try { if (!document.getElementById('pets-btn')) { const b = document.createElement('button'); b.id = 'pets-btn'; b.className = 'skinacc-btn pets-btn'; b.textContent = '🐾 Pets NEW!'; b.onclick = () => { Sfx.play('click'); Pets.open(); }; const a = document.querySelector('#screen-shop .skinacc-btn'); a.parentNode.insertBefore(b, a.nextSibling); } } catch (e) {}
    return r;
  };
})();
