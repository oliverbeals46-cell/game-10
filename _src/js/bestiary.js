// 📖 THE BOSS BESTIARY: every boss in Hallow Heads in one book. Beat a boss (anywhere: levels, Boss Rush, the Tower,
// co-op) and its page fills in. Prizes for every 10 bosses, and a skin for beating EVERY boss.
var BESTIARY = [
  ['Main Game', ['warden', 'widow', 'troll', 'clock', 'saint', 'voidking', 'hag', 'giggles', 'tank', 'lighteater', 'watcher', 'stormking', 'hollowking']],
  ['Sudie Season 1', ['editgod', 'ben', 'silas', 'oliver', 'lucy', 'calvin', 'besoo', 'beni', 'noah', 'james', 'jeffery']],
  ['Sudie Season 2', ['meatloaf', 'silas2', 'coachbot', 'shush', 'besoo2', 'erupto', 'noah2', 'hallmon', 'james2', 'thetest', 'douglas', 'nightprin']],
  ['Field Trip', ['trex', 'mummy', 'schoolbus']],
  ['Snow Day', ['frosty', 'yeti', 'snowplow']],
  ['Pibble Escape', ['geeble', 'pibble', 'profpibble', 'washpibble', 'profwash', 'gmail', 'handheld', 'tpose', 'jotchua', 'earbuds', 'djpibble', 'sypau', 'mafia', 'mystery', 'ghost', 'pitbull', 'astropibble', 'kingpibble']],
  ['Palm Bay', ['drone', 'gator', 'kingpin', 'greatwhite', 'neonqueen', 'goldbeard', 'roboflamingo']],
];
var BEST_PRIZES = [[10, 1000], [20, 2000], [30, 3000], [40, 4000], [50, 5000], [60, 7500]];
var Bestiary = {
  all() { const out = []; for (const [, ids] of BESTIARY) for (const id of ids) { try { bossClass(id); out.push(id); } catch (e) {} } return out; },
  seen() { const d = Save.data; if (!d.beaten || typeof d.beaten !== 'object') d.beaten = {}; return d.beaten; },
  count() { const S = this.seen(); return this.all().filter((id) => S[id]).length; },
  mark(id, g) {
    if (!id || typeof id !== 'string') return; const S = this.seen(); if (S[id]) return;
    S[id] = true; const k = this.count(), N = this.all().length, d = Save.data;
    try { g && g.toast(`📖 NEW BESTIARY PAGE! (${k} / ${N} bosses)`, 2.8); } catch (e) {}
    for (const [need, tok] of BEST_PRIZES) if (k === need) { d.shards += tok; d.shardsEarned = (d.shardsEarned || 0) + tok; try { g && g.toast(`📖 ${need} bosses in the Bestiary: +${tok} tokens!`, 3.4); } catch (e) {} }
    if (k === N && !d.owned.includes('boss_hunter')) { d.owned.push('boss_hunter'); try { g && g.toast('📖 EVERY BOSS BEATEN! You unlocked THE BOSS HUNTER skin!', 4); } catch (e) {} }
    Save.write();
  },
  face(cv, id, dark) {
    const c = cv.getContext('2d'), A = { x1: 0, x2: 2000, floorY: 400, ceilY: 0 };
    try { const B = new (bossClass(id))(0, 0, A); B.state = 'idle'; B.facing = 1; B.x = 0; B.y = 200 - B.h; B.lineT = 0; const k = 1.5 * 128 / Math.max(B.h, B.w * 0.8);
      c.save(); c.translate(cv.width / 2, cv.height - 6); c.scale(k * 0.4, k * 0.4); c.translate(-(B.x + B.w / 2), -(B.y + B.h)); B.draw(c, 0); c.restore();
      if (dark) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#120a1e'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; }
      return B.name;
    } catch (e) { return id.toUpperCase(); }
  },
  backfill() {   // bosses you beat BEFORE the Bestiary existed count too
    const S = this.seen(), L = Save.data.levels || {};
    try { for (const [n, B] of Object.entries(BOSSES)) if (L['l' + n] && B && B.id) S[B.id] = true; } catch (e) {}
    const lists = [[typeof SUDIE_LEVELS !== 'undefined' ? SUDIE_LEVELS : [], 3001], [typeof SUDIE2_LEVELS !== 'undefined' ? SUDIE2_LEVELS : [], 3101], [typeof PIBBLE_LEVELS !== 'undefined' ? PIBBLE_LEVELS : [], 4001], [typeof HEIST_LEVELS !== 'undefined' ? HEIST_LEVELS : [], 5001]];
    for (const [arr, first] of lists) arr.forEach((x, i) => { if (x.boss && L['l' + (first + i)]) S[x.boss] = true; });
  },
  open() {
    this.backfill();
    let el = document.getElementById('best-pop');
    if (!el) { el = document.createElement('div'); el.id = 'best-pop'; el.className = 'pets-pop'; document.body.appendChild(el); }
    const S = this.seen(), N = this.all().length, k = this.count(), next = BEST_PRIZES.find(([n]) => n > k);
    el.innerHTML = `<div class="pets-card best-card"><h2>📖 BOSS BESTIARY</h2><p class="sub"><b>${k} / ${N}</b> bosses beaten. ${next ? `Next prize at ${next[0]}: +${next[1]} tokens.` : ''} Beat EVERY boss for THE BOSS HUNTER skin!</p><div class="best-body"></div><button class="pets-close">Close</button></div>`;
    const body = el.querySelector('.best-body');
    for (const [sec, ids] of BESTIARY) {
      const h = document.createElement('h3'); h.textContent = `${sec} (${ids.filter((i) => S[i]).length}/${ids.length})`; body.appendChild(h);
      const g = document.createElement('div'); g.className = 'best-grid'; body.appendChild(g);
      for (const id of ids) {
        const got = !!S[id], c = document.createElement('div'); c.className = 'best-page' + (got ? ' got' : '');
        c.innerHTML = '<canvas width="110" height="96"></canvas><b></b>'; g.appendChild(c);
        const name = this.face(c.querySelector('canvas'), id, !got); c.querySelector('b').textContent = got ? name : '???';
      }
    }
    el.querySelector('.pets-close').onclick = () => { Sfx.play('click'); el.remove(); };
  },
};
// THE BOSS HUNTER skin (only for beating every boss)
(function () {
  if (HEADS.find((h) => h.id === 'reaper')) HEADS.push({ id: 'boss_hunter', set: 'mythic', name: 'THE BOSS HUNTER', price: 0, gift: true, accent: '#ffd040', perk: 'Beat EVERY boss in the Bestiary. +35% damage, faster slashes, longer reach', stats: { dmg: 1.35, atkCd: 0.85, reach: 1.2 }, mythic: { base: 'reaper', fx: 'fire', filter: 'grayscale(1) sepia(1) saturate(5) hue-rotate(5deg) brightness(1.3)' } });
  // record every boss you beat
  const bd = Game.onBossDefeated;
  Game.onBossDefeated = function (b) {
    try { if (b) { let id = null; const A = this.def && this.def.arena; for (const [, ids] of BESTIARY) for (const i of ids) { try { if (b instanceof bossClass(i) && bossClass(i) !== GraveWarden) id = i; } catch (e) {} } if (!id && A && typeof A.boss === 'string' && A.boss !== 'mania') id = A.boss; Bestiary.mark(id, this); } } catch (e) {}
    return bd.apply(this, arguments);
  };
  // a Bestiary button on the Trophies screen
  const po = Progress.open;
  Progress.open = function () {
    const r = po.apply(this, arguments);
    try { if (!document.getElementById('best-btn')) { const b = document.createElement('button'); b.id = 'best-btn'; b.className = 'best-btn'; b.addEventListener('click', () => { Sfx.play('click'); Bestiary.open(); }); const sum = document.getElementById('ach-sum'); sum.parentNode.insertBefore(b, sum.nextSibling); } Bestiary.backfill(); document.getElementById('best-btn').textContent = `📖 Boss Bestiary: ${Bestiary.count()} / ${Bestiary.all().length} bosses`; } catch (e) {}
    return r;
  };
})();
