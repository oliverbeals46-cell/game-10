// 🎫 THE HALLOW PASS (Season 1): 30 tiers of rewards. Everything you do gives Pass XP: beating levels, bosses,
// multiplayer, the Sports Arena and your daily reward. Every 300 XP = a new tier. It's FREE: just play!
var PASS_TIER_XP = 300;
var PASS_REWARDS = [
  ['tokens', 200], ['boost', 'dbl'], ['pet', 'ghostpup'], ['tokens', 300], ['skin', 'pass_mask'],
  ['trail', 'ice'], ['boost', 'shield'], ['tokens', 500], ['aura', 'holy'], ['skin', 'pass_reaper'],
  ['boost', 'magnet'], ['tokens', 600], ['pet', 'batbuddy'], ['trail', 'hearts'], ['crate', 1],
  ['tokens', 800], ['aura', 'toxic'], ['boost', 'speed'], ['skin', 'pass_banshee'], ['tokens', 1000],
  ['trail', 'gold'], ['pet', 'lavaslime'], ['boost', 'jump'], ['tokens', 1200], ['skin', 'pass_voidcrown'],
  ['aura', 'inferno'], ['trail', 'lightning'], ['crate', 'legend'], ['tokens', 2000], ['skin', 'pass_master'],
];
(function () {
  const find = (id) => HEADS.find((h) => h.id === id);
  for (const [id, nm] of [['mask', 'Crimson Mask'], ['reaper', 'Crimson Reaper'], ['banshee', 'Crimson Banshee'], ['voidcrown', 'Crimson Crown']]) {
    const b = find(id); if (b) HEADS.push({ id: 'pass_' + id, set: 'hallowpass', name: nm, price: 0, gift: true, accent: '#ff3a3a', perk: 'Hallow Pass reward. +15% damage and +15% tokens', stats: Object.assign({}, b.stats, { dmg: 1.15, shardMul: 1.15 }), pass: { base: id } });
  }
  HEADS.push({ id: 'pass_master', set: 'hallowpass', name: 'THE PASS MASTER', price: 0, gift: true, accent: '#ffd040', perk: 'The tier 30 Hallow Pass reward. Rainbow everything: +25% damage, +25% tokens, jumps higher', stats: { dmg: 1.25, shardMul: 1.25, jump: 1.1 }, pass: { base: 'mask', master: true } });
  HEAD_SETS.push({ id: 'hallowpass', name: '🎫 Hallow Pass', secret: true });
})();
function drawPassHead(ctx, id, t, opts) {
  const h = HEADS.find((x) => x.id === id); if (!h || !h.pass) return; const flash = opts && opts.flash;
  ctx.save(); if (!flash) ctx.filter = h.pass.master ? `hue-rotate(${(t * 90) % 360}deg) saturate(3) brightness(1.1)` : 'grayscale(1) sepia(1) saturate(7) hue-rotate(-45deg) brightness(0.95)';
  drawHead(ctx, h.pass.base, t, opts); ctx.restore();
  if (flash) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 6; k++) { const y = 8 - ((t * 18 + k * 7) % 28), x = Math.sin(t * 3 + k * 2) * 10; ctx.globalAlpha = Math.max(0, (y + 20) / 28); ctx.fillStyle = h.pass.master ? `hsl(${(t * 200 + k * 60) % 360},100%,65%)` : k % 2 ? '#ff6a1a' : '#ffd040'; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill(); }
  if (h.pass.master) { ctx.globalAlpha = 1; ctx.fillStyle = '#ffd040'; ctx.beginPath(); ctx.moveTo(-8, -15); ctx.lineTo(8, -15); ctx.lineTo(9, -21); ctx.lineTo(4, -18); ctx.lineTo(0, -23); ctx.lineTo(-4, -18); ctx.lineTo(-9, -21); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
var HallowPass = {
  st() { const d = Save.data; if (!d.pass || typeof d.pass !== 'object') d.pass = { xp: 0, got: [] }; if (!Array.isArray(d.pass.got)) d.pass.got = []; d.pass.xp = d.pass.xp || 0; return d.pass; },
  tier() { return Math.min(PASS_REWARDS.length, Math.floor(this.st().xp / PASS_TIER_XP)); },
  ready() { const P = this.st(), T = this.tier(); let n = 0; for (let i = 1; i <= T; i++) if (!P.got.includes(i)) n++; return n; },
  label(R) {
    const [k, v] = R;
    if (k === 'tokens') return [`${v} tokens`, '🪙'];
    if (k === 'boost') { const B = BOOSTS.find((x) => x.id === v); return [`${B.name} ×3`, B.icon]; }
    if (k === 'pet') return [`Pet: ${PETS.find((x) => x.id === v).name}`, '🐾'];
    if (k === 'trail') return [TRAILS.find((x) => x.id === v).name, '✨'];
    if (k === 'aura') return [AURAS.find((x) => x.id === v).name, '🌟'];
    if (k === 'crate') return [v === 'legend' ? 'LEGENDARY Crate' : 'Mega Crate', v === 'legend' ? '👑' : '🎁'];
    if (k === 'skin') return [`Skin: ${HEADS.find((x) => x.id === v).name}`, '🎭'];
    return ['?', '?'];
  },
  give(R) {
    const d = Save.data, [k, v] = R, add = (arr, id) => { d[arr] = d[arr] || []; if (!d[arr].includes(id)) d[arr].push(id); };
    if (k === 'tokens') { d.shards += v; d.shardsEarned = (d.shardsEarned || 0) + v; }
    if (k === 'boost') { d.boosts = d.boosts || {}; d.boosts[v] = (d.boosts[v] || 0) + 3; }
    if (k === 'pet') { add('pets', v); if (!d.pet) d.pet = v; }
    if (k === 'trail') { add('trails', v); if (!d.trail) d.trail = v; }
    if (k === 'aura') { add('auras', v); if (!d.aura) d.aura = v; }
    if (k === 'skin') { if (!d.owned.includes(v)) d.owned.push(v); }
    if (k === 'crate') setTimeout(() => MegaStore.openCrate(1, v === 'legend' ? 4500 : 0), 200);
  },
  open() {
    let el = document.getElementById('pass-pop');
    if (!el) { el = document.createElement('div'); el.id = 'pass-pop'; el.className = 'pets-pop'; document.body.appendChild(el); }
    const P = this.st(), T = this.tier(), into = P.xp - T * PASS_TIER_XP;
    el.innerHTML = `<div class="pets-card pass-card"><h2>🎫 HALLOW PASS <small>Season 1</small></h2>
      <p class="sub">FREE! Everything you do gives Pass XP: levels, bosses, multiplayer, the Sports Arena and daily rewards. Every ${PASS_TIER_XP} XP = a new tier.</p>
      <div class="pass-bar"><b>Tier ${T} / ${PASS_REWARDS.length}</b><div class="pass-fill"><i style="width:${T >= PASS_REWARDS.length ? 100 : (into / PASS_TIER_XP) * 100}%"></i></div><span>${T >= PASS_REWARDS.length ? 'PASS COMPLETE!' : `${into} / ${PASS_TIER_XP} XP to tier ${T + 1}`}</span></div>
      <div class="pass-track"></div><button class="pets-close">Close</button></div>`;
    const tr = el.querySelector('.pass-track');
    PASS_REWARDS.forEach((R, i) => {
      const n = i + 1, got = P.got.includes(n), open = n <= T, [txt, ico] = this.label(R), big = R[0] === 'skin' || R[0] === 'crate';
      const c = document.createElement('div'); c.className = 'pass-tier' + (got ? ' got' : open ? ' ready' : ' locked') + (big ? ' big' : '');
      c.innerHTML = `<div class="pt-n">${n}</div>${R[0] === 'skin' ? '<canvas width="80" height="64"></canvas>' : `<div class="pt-ico">${ico}</div>`}<small>${txt}</small>`;
      const b = document.createElement('button'); b.textContent = got ? '✓' : open ? 'CLAIM!' : '🔒'; b.disabled = got || !open;
      b.onclick = () => { Sfx.play('victory'); P.got.push(n); this.give(R); Save.write(); this.open(); };
      c.appendChild(b); tr.appendChild(c);
      if (R[0] === 'skin') { const x = c.querySelector('canvas').getContext('2d'); x.translate(40, 34); x.scale(1.3, 1.3); drawHead(x, R[1], 0.5, {}); }
    });
    const first = tr.querySelector('.pass-tier.ready') || tr.children[Math.max(0, T - 2)]; if (first) setTimeout(() => first.scrollIntoView({ inline: 'center', block: 'nearest' }), 30);
    el.querySelector('.pets-close').onclick = () => { Sfx.play('click'); el.remove(); this.badge(); };
  },
  badge() { const b = document.getElementById('pass-btn'); if (b) { const n = this.ready(); b.innerHTML = `🎫 Hallow Pass · Tier ${this.tier()}${n ? ` <i class="pass-dot">${n}</i>` : ''}`; } },
};
// Pass XP comes with every bit of normal XP
(function () {
  const ax = Progress.addXP;
  Progress.addXP = function (n, why) {
    try { const P = HallowPass.st(), before = HallowPass.tier(); P.xp += Math.round(n); const after = HallowPass.tier(); if (after > before && typeof Game !== 'undefined' && Game.toast && Game.world) Game.toast(`🎫 HALLOW PASS TIER ${after}! Claim your reward on the menu.`, 3); HallowPass.badge(); } catch (e) {}
    return ax.apply(this, arguments);
  };
  const rm = UI.refreshMenu;
  UI.refreshMenu = function () { const r = rm.apply(this, arguments); try { HallowPass.badge(); } catch (e) {} return r; };
})();

// menu buttons (hooked up here: the game code is scrambled, so the page can't call these by name)
(function () {
  const on = (sel, fn) => { const b = document.querySelector(sel); if (b) b.addEventListener('click', (e) => { e.preventDefault(); try { Sfx.init(); } catch (x) {} try { Sfx.play('click'); } catch (x) {} fn(); }); };
  on('#pass-btn', () => HallowPass.open());
  on('.store-btn', () => MegaStore.open());
  on('.juke-btn', () => Jukebox.open());
})();
