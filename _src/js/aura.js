// 🌟 AURAS: a glowing aura around you while you play. Buy them in the Heads Shop (🌟 Auras button).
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
var Auras = {
  open() {
    let el = document.getElementById('aura-pop');
    if (!el) { el = document.createElement('div'); el.id = 'aura-pop'; el.className = 'pets-pop'; document.body.appendChild(el); }
    const d = Save.data; if (!Array.isArray(d.auras)) d.auras = [];
    el.innerHTML = `<div class="pets-card"><h2>🌟 AURAS</h2><p class="sub">A glowing aura around you while you play. Tokens: <b>${d.shards}</b></p><div class="pets-grid"></div><button class="pets-close">Close</button></div>`;
    const grid = el.querySelector('.pets-grid');
    for (const A of AURAS) {
      const own = d.auras.includes(A.id), on = d.aura === A.id, c = document.createElement('div'); c.className = 'pet-card' + (on ? ' on' : '');
      c.innerHTML = `<canvas width="120" height="90"></canvas><b>${A.name}</b>`;
      const b = document.createElement('button'); b.textContent = on ? 'Equipped ✓ (tap to take off)' : own ? 'Equip' : `Buy · ${A.price}`; b.disabled = !own && d.shards < A.price;
      b.onclick = () => { Sfx.play('click'); if (on) d.aura = null; else { if (!own) { d.shards -= A.price; d.auras.push(A.id); } d.aura = A.id; } Save.write(); try { UI.refreshMenu(); } catch (e) {} this.open(); };
      c.appendChild(b); grid.appendChild(c);
      const x = c.querySelector('canvas').getContext('2d'); drawAura(x, A, 60, 48, 0); x.save(); x.translate(60, 48); x.scale(1.4, 1.4); try { drawHead(x, d.equipped || 'mask', 0, {}); } catch (e) {} x.restore();
    }
    el.querySelector('.pets-close').onclick = () => { Sfx.play('click'); el.remove(); };
  },
};
(function () {
  // the aura in the game (every mode)
  const dd = Game.drawDarkness;
  Game.drawDarkness = function (ctx, cam) {
    const out = dd.apply(this, arguments);
    const A = Save.data.aura && AURAS.find((x) => x.id === Save.data.aura), p = this.player;
    if (A && p && !p.dead) drawAura(ctx, A, p.x + p.w / 2 - cam.x, p.y + p.h / 2 - 6 - cam.y, 0);
    return out;
  };
  // the 🌟 Auras button in the Heads Shop
  const os = UI.openShop;
  UI.openShop = function () {
    const r = os.apply(this, arguments);
    try { if (!document.getElementById('aura-btn')) { const b = document.createElement('button'); b.id = 'aura-btn'; b.className = 'skinacc-btn aura-btn'; b.textContent = '🌟 Auras'; b.addEventListener('click', () => { Sfx.play('click'); Auras.open(); }); const a = document.querySelector('#screen-shop .skinacc-btn'); a.parentNode.insertBefore(b, a.nextSibling); } } catch (e) {}
    return r;
  };
})();
