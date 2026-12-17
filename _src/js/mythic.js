// ✨ MYTHIC SKINS: a new rarity, ABOVE Legendary. Only from the Mythic Pack in the Mega Store (10% chance per pack,
// or GUARANTEED after 8 packs with no Mythic). Every Mythic skin has its own moving effect.
var MYTHICS = [
  { id: 'my_inferno', base: 'reaper', name: 'Inferno Lord', fx: 'fire', filter: 'grayscale(1) sepia(1) saturate(8) hue-rotate(-30deg) brightness(1.1)', perk: 'MYTHIC. Burning hot: +30% damage and faster slashes', stats: { dmg: 1.3, atkCd: 0.85 } },
  { id: 'my_frost', base: 'banshee', name: 'Frost Titan', fx: 'ice', filter: 'grayscale(1) sepia(1) saturate(4) hue-rotate(170deg) brightness(1.3)', perk: 'MYTHIC. Ice cold: chasing monsters slow WAY down, +20% damage', stats: { chaseSlow: 0.45, dmg: 1.2 } },
  { id: 'my_thunder', base: 'voidcrown', name: 'Thunder God', fx: 'zap', filter: 'grayscale(1) sepia(1) saturate(6) hue-rotate(15deg) brightness(1.35)', perk: 'MYTHIC. Lightning fast: +20% speed and a longer dash', stats: { speed: 1.2, dash: 1.25 } },
  { id: 'my_void', base: 'eighteyes', name: 'Void Walker', fx: 'void', filter: 'grayscale(1) brightness(0.35) contrast(1.6)', perk: 'MYTHIC. From the void: TRIPLE jump and +20% damage', stats: { airJumps: 2, dmg: 1.2 } },
  { id: 'my_crystal', base: 'mask', name: 'Crystal Emperor', fx: 'prism', filter: 'saturate(0) brightness(1.4) contrast(0.9)', perk: 'MYTHIC. Made of crystal: +40% tokens and a token magnet', stats: { shardMul: 1.4, magnet: 2.2 } },
  { id: 'my_phoenix', base: 'mothman', name: 'Shadow Phoenix', fx: 'wings', filter: 'grayscale(1) sepia(1) saturate(7) hue-rotate(-60deg) brightness(0.9)', perk: 'MYTHIC. Rises again: survives 2 hits per checkpoint, jumps higher', stats: { shield: 2, jump: 1.12 } },
];
(function () {
  for (const M of MYTHICS) if (HEADS.find((h) => h.id === M.base)) HEADS.push({ id: M.id, set: 'mythic', name: M.name, price: 0, gift: true, mythic: M, accent: '#ff5ae8', perk: M.perk, stats: M.stats });
  HEAD_SETS.push({ id: 'mythic', name: '✨ Mythic', secret: true });
})();
function drawMythicHead(ctx, id, t, opts) {
  const h = HEADS.find((x) => x.id === id); if (!h) return; const M = h.mythic, flash = opts && opts.flash;
  // behind the head
  if (!flash) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (M.fx === 'wings') { for (const s of [-1, 1]) { ctx.fillStyle = `rgba(255,${90 + Math.sin(t * 6) * 40},30,0.55)`; ctx.beginPath(); ctx.moveTo(s * 6, 0); ctx.quadraticCurveTo(s * 30, -26 + Math.sin(t * 5) * 6, s * 34, -6); ctx.quadraticCurveTo(s * 24, -2, s * 30, 8); ctx.quadraticCurveTo(s * 18, 4, s * 6, 6); ctx.fill(); } }
    if (M.fx === 'void') { const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 26); g.addColorStop(0, 'rgba(160,60,255,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); for (let k = 0; k < 8; k++) { const a = t * 2 + k * 0.785, r = 22 - ((t * 10 + k * 3) % 18); ctx.fillStyle = '#c87aff'; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.2, 0, Math.PI * 2); ctx.fill(); } }
    if (M.fx === 'prism') { for (let k = 0; k < 6; k++) { const a = t * 0.8 + k * 1.047; ctx.fillStyle = `hsla(${(k * 60 + t * 90) % 360},100%,65%,0.35)`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 26, a, a + 0.4); ctx.closePath(); ctx.fill(); } }
    ctx.restore();
  }
  ctx.save(); if (!flash) ctx.filter = M.filter; drawHead(ctx, M.base, t, opts); ctx.restore();
  if (flash) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (M.fx === 'fire') for (let k = 0; k < 9; k++) { const y = 2 - ((t * 30 + k * 5) % 26), x = Math.sin(t * 4 + k * 1.7) * (10 - Math.abs(y) * 0.2); ctx.globalAlpha = Math.max(0, (y + 26) / 28); ctx.fillStyle = k % 3 ? '#ff6a1a' : '#ffd040'; ctx.beginPath(); ctx.arc(x, y - 8, 2.2 - (k % 2) * 0.6, 0, Math.PI * 2); ctx.fill(); }
  if (M.fx === 'ice') { ctx.fillStyle = '#d8f4ff'; for (let k = 0; k < 6; k++) { const a = t * 1.2 + k * 1.047, x = Math.cos(a) * 15, y = Math.sin(a) * 11 - 2; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + k); ctx.fillRect(-0.6, -3, 1.2, 6); ctx.fillRect(-3, -0.6, 6, 1.2); ctx.restore(); } }
  if (M.fx === 'zap' && Math.sin(t * 9) > 0.2) { ctx.strokeStyle = '#fff27a'; ctx.lineWidth = 1.4; for (let k = 0; k < 2; k++) { const a = t * 13 + k * 3; ctx.beginPath(); let x = Math.cos(a) * 8, y = Math.sin(a) * 8; ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += Math.cos(a) * 4 + (Math.random() - 0.5) * 5; y += Math.sin(a) * 4 + (Math.random() - 0.5) * 5; ctx.lineTo(x, y); } ctx.stroke(); } }
  if (M.fx === 'prism') { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6); ctx.fillStyle = '#ffffff'; for (const [x, y] of [[-9, -10], [10, -6], [-4, 8]]) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.6 : 2.4; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.fill(); } }
  ctx.restore();
  // a tiny crown of light: every Mythic has one
  ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = `hsl(${(t * 120) % 360},100%,70%)`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(1, -17, 9, 2.6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
// the MYTHIC PACK (in the Mega Store's Crates tab)
var MythicPack = {
  price: 25000,
  open() {
    const d = Save.data; if (d.shards < this.price) return; d.shards -= this.price;
    d.mythicPity = (d.mythicPity || 0) + 1;
    const left = HEADS.filter((h) => h.set === 'mythic' && !d.owned.includes(h.id));
    let won, mythic = false;
    if (left.length && (Math.random() < 0.1 || d.mythicPity >= 8)) { won = left[Math.floor(Math.random() * left.length)]; mythic = true; d.mythicPity = 0; }
    else { const P = MegaStore.pool().filter((h) => !d.owned.includes(h.id) && h.price >= 4500); won = P.length ? P[Math.floor(Math.random() * P.length)] : null; if (!won) { d.shards += 2500; } }
    if (won && !d.owned.includes(won.id)) d.owned.push(won.id);
    Save.write(); this.reveal(won, mythic);
  },
  reveal(h, mythic) {
    const el = document.createElement('div'); el.className = 'pets-pop crate-pop'; document.body.appendChild(el);
    el.innerHTML = `<div class="pets-card mythic-card ${mythic ? 'is-mythic' : ''}"><div class="myth-flash"></div><h2>${mythic ? '✨✨ MYTHIC!!! ✨✨' : h ? '🎁 You got...' : 'You own every Epic + Legendary skin! +2500 tokens back'}</h2>${h ? `<canvas width="240" height="190"></canvas><b class="myth-name">${h.name}</b><small>${mythic ? '' : MegaStore.rarity(h)[0] + ' · '}${h.perk || ''}</small>` : ''}<p class="sub">${mythic ? '' : `No Mythic this time. A Mythic is GUARANTEED within ${8 - (Save.data.mythicPity || 0)} more packs!`}</p><button class="pets-close">${mythic ? "LET'S GOOO!" : 'Okay'}</button></div>`;
    if (h) { const cv = el.querySelector('canvas'), x = cv.getContext('2d'), t0 = performance.now(); const loop = () => { if (!el.isConnected) return; x.clearRect(0, 0, 240, 190); x.save(); x.translate(120, 100); x.scale(4, 4); drawHead(x, h.id, (performance.now() - t0) / 1000, {}); x.restore(); requestAnimationFrame(loop); }; loop(); }
    Sfx.play('victory'); if (mythic) setTimeout(() => Sfx.play('victory'), 400);
    el.querySelector('.pets-close').onclick = () => { el.remove(); try { MegaStore.open('crates'); } catch (e) {} };
  },
};
(function () {
  const op = MegaStore.open;
  MegaStore.open = function (tab) {
    const r = op.apply(this, arguments);
    try {
      if (this.tab === 'crates') {
        const body = document.querySelector('#store-pop .store-body'), d = Save.data, left = HEADS.filter((h) => h.set === 'mythic' && !d.owned.includes(h.id)).length;
        const c = document.createElement('div'); c.className = 'pet-card mythic-pack';
        c.innerHTML = `<div class="store-ico">💠</div><b>MYTHIC Pack</b><small>10% chance of a MYTHIC skin (${left} left), or an Epic/Legendary. Guaranteed Mythic within ${8 - (d.mythicPity || 0)} packs!</small>`;
        const b = document.createElement('button'); b.textContent = `Open · ${MythicPack.price}`; b.disabled = d.shards < MythicPack.price || !left; b.onclick = () => { Sfx.play('click'); document.getElementById('store-pop').remove(); MythicPack.open(); };
        c.appendChild(b); body.insertBefore(c, body.firstChild);
        // show the 6 mythics
        const row = document.createElement('div'); row.className = 'mythic-row';
        for (const h of HEADS.filter((x) => x.set === 'mythic')) { const own = d.owned.includes(h.id); const m = document.createElement('div'); m.className = 'myth-mini' + (own ? ' own' : ''); m.innerHTML = `<canvas width="70" height="56"></canvas><small>${own ? h.name : '???'}</small>`; row.appendChild(m); const x = m.querySelector('canvas').getContext('2d'); x.translate(35, 30); x.scale(1.2, 1.2); drawHead(x, h.id, 0.7, {}); if (!own) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#1a0a2a'; x.fillRect(0, 0, 70, 56); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#ff5ae8'; x.font = '900 20px sans-serif'; x.textAlign = 'center'; x.fillText('?', 35, 36); } }
        body.parentNode.insertBefore(row, body);
      }
    } catch (e) {}
    return r;
  };
})();
