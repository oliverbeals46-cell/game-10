// 📋 DAILY MISSIONS: 5 new missions every day, from every part of the game. Big token rewards, and a BONUS CHEST
// (tokens + a free Mega Crate) for finishing all 5.
var MISSION_POOL = [
  ['levels3', '🏁', 'Beat 3 levels (any mode)', 3, 400],
  ['levels6', '🏁', 'Beat 6 levels (any mode)', 6, 800],
  ['boss1', '💀', 'Beat a boss', 1, 400],
  ['boss3', '💀', 'Beat 3 bosses', 3, 900],
  ['tokens150', '🪙', 'Collect 150 tokens in levels', 150, 500],
  ['sudie', '🏫', 'Beat a Sudie level (any season)', 1, 400],
  ['pibble', '🐶', 'Beat a Pibble Escape level', 1, 400],
  ['heist', '🌴', 'Beat a Palm Bay level', 1, 400],
  ['main', '🎃', 'Beat a main level', 1, 300],
  ['tower3', '♾️', 'Climb 3 floors of the Endless Tower', 3, 700],
  ['mp', '🌐', 'Play a multiplayer match', 1, 400],
  ['mpwin', '🏆', 'Win a multiplayer match', 1, 700],
  ['nodie', '😇', 'Beat a level without falling once', 1, 600],
  ['pass', '🎫', 'Earn 500 Hallow Pass XP', 500, 500],
];
var Missions = {
  st() {
    const d = Save.data, day = new Date().toDateString();
    if (!d.missions || d.missions.day !== day) {
      let seed = 11; for (const c of day) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
      const pool = MISSION_POOL.slice(), pick = [];
      while (pick.length < 5) { seed = (seed * 1103515245 + 12345) >>> 0; const m = pool.splice(seed % pool.length, 1)[0]; if (pick.some((p) => p[0].replace(/\d/g, '') === m[0].replace(/\d/g, ''))) continue; pick.push(m); }
      d.missions = { day, list: pick.map((m) => ({ id: m[0], n: 0, got: false })), chest: false };
    }
    return d.missions;
  },
  def(id) { return MISSION_POOL.find((m) => m[0] === id); },
  track(kind, amt = 1) {
    try {
      const S = this.st(); let any = false;
      for (const m of S.list) { const D = this.def(m.id); if (!D || m.n >= D[3]) continue; if (D[0].replace(/\d+$/, '') === kind || D[0] === kind) { m.n = Math.min(D[3], m.n + amt); any = true; if (m.n >= D[3] && typeof Game !== 'undefined' && Game.world && Game.toast) Game.toast(`📋 MISSION DONE: ${D[2]}! Claim it on the menu.`, 3); } }
      if (any) { Save.write(); this.badge(); }
    } catch (e) {}
  },
  ready() { const S = this.st(); return S.list.filter((m) => !m.got && m.n >= (this.def(m.id) || [0, 0, 0, 1e9])[3]).length + (!S.chest && S.list.every((m) => m.got) ? 1 : 0); },
  badge() { const b = document.getElementById('missions-btn'); if (b) { const n = this.ready(); b.innerHTML = `📋 Missions${n ? ` <i class="pass-dot">${n}</i>` : ''}`; } },
  open() {
    let el = document.getElementById('miss-pop');
    if (!el) { el = document.createElement('div'); el.id = 'miss-pop'; el.className = 'pets-pop'; document.body.appendChild(el); }
    const S = this.st(), d = Save.data, left = 86400 - Math.floor((Date.now() - new Date().setHours(0, 0, 0, 0)) / 1000), all = S.list.every((m) => m.got);
    el.innerHTML = `<div class="pets-card miss-card"><h2>📋 DAILY MISSIONS</h2><p class="sub">5 new missions every day! New ones in ${Math.floor(left / 3600)}h ${Math.floor(left / 60) % 60}m.</p><div class="miss-list"></div>
      <div class="miss-chest ${all ? (S.chest ? 'got' : 'ready') : ''}"><span>🧰</span><div><b>BONUS CHEST</b><small>Finish all 5 missions: +2000 tokens AND a free Mega Crate!</small></div></div><button class="pets-close">Close</button></div>`;
    const L = el.querySelector('.miss-list');
    for (const m of S.list) {
      const D = this.def(m.id); if (!D) continue; const done = m.n >= D[3];
      const r = document.createElement('div'); r.className = 'miss-row' + (m.got ? ' got' : done ? ' ready' : '');
      r.innerHTML = `<span class="m-ico">${D[1]}</span><div class="m-txt"><b>${D[2]}</b><div class="pass-fill"><i style="width:${(m.n / D[3]) * 100}%"></i></div><small>${Math.floor(m.n)} / ${D[3]}</small></div>`;
      const b = document.createElement('button'); b.textContent = m.got ? '✓' : done ? `CLAIM +${D[4]}` : `+${D[4]}`; b.disabled = m.got || !done;
      b.onclick = () => { Sfx.play('victory'); m.got = true; d.shards += D[4]; d.shardsEarned = (d.shardsEarned || 0) + D[4]; Save.write(); this.open(); this.badge(); };
      r.appendChild(b); L.appendChild(r);
    }
    const ch = el.querySelector('.miss-chest');
    if (all && !S.chest) { const b = document.createElement('button'); b.textContent = 'OPEN!'; b.onclick = () => { S.chest = true; d.shards += 2000; d.shardsEarned = (d.shardsEarned || 0) + 2000; Save.write(); el.remove(); this.badge(); MegaStore.openCrate(1); }; ch.appendChild(b); }
    el.querySelector('.pets-close').onclick = () => { Sfx.play('click'); el.remove(); this.badge(); };
  },
};
(function () {
  const lc = Game.levelComplete;
  Game.levelComplete = function () {
    const r = lc.apply(this, arguments);
    try { const D = this.def || {}; if (!this.mp && !D.custom) { Missions.track('levels'); if (D.sudie || D.sudie2) Missions.track('sudie'); if (D.pibble) Missions.track('pibble'); if (D.heist) Missions.track('heist'); if (D.tower) Missions.track('tower'); if (!D.sudie && !D.sudie2 && !D.pibble && !D.heist && !D.tower && !D.holiday && D.number <= 140) Missions.track('main'); if (!(this.stats && this.stats.deaths)) Missions.track('nodie'); } } catch (e) {}
    return r;
  };
  const bd = Game.onBossDefeated;
  Game.onBossDefeated = function () { const r = bd.apply(this, arguments); try { Missions.track('boss'); } catch (e) {} return r; };
  const cs = Game.collectShard;
  Game.collectShard = function (s) { const before = (this.stats && this.stats.shards) || 0, r = cs.apply(this, arguments); try { const got = ((this.stats && this.stats.shards) || 0) - before; if (got > 0 && !this.mp) Missions.track('tokens', got); } catch (e) {} return r; };
  const ax = Progress.addXP;
  Progress.addXP = function (n, why) { try { if (n > 0) Missions.track('pass', n); if (why === 'mp') Missions.track('mp'); } catch (e) {} return ax.apply(this, arguments); };
  const ov = MP.over;
  MP.over = function (result) { try { if (result === 'won') Missions.track('mpwin'); } catch (e) {} return ov.apply(this, arguments); };
  const rm = UI.refreshMenu;
  UI.refreshMenu = function () { const r = rm.apply(this, arguments); try { Missions.badge(); } catch (e) {} return r; };
  const b = document.getElementById('missions-btn'); if (b) b.addEventListener('click', (e) => { e.preventDefault(); try { Sfx.init(); Sfx.play('click'); } catch (x) {} Missions.open(); });
})();
