// ♾️ THE ENDLESS TOWER: floors that never end. Each floor is a little harder (and looks like a different world).
// Every 5th floor: a RANDOM boss from anywhere in the game. Bonus tokens for every floor. How high can you climb?
var TOWER_FIRST = 7001, TOWER_MAX = 999;
var TOWER_BOSSES = ['warden', 'widow', 'troll', 'clock', 'saint', 'voidking', 'hag', 'giggles', 'tank', 'watcher', 'stormking', 'hollowking', 'ben', 'oliver', 'besoo', 'noah', 'james', 'meatloaf', 'coachbot', 'shush', 'erupto', 'hallmon', 'thetest', 'douglas', 'trex', 'mummy', 'schoolbus', 'geeble', 'djpibble', 'kingpibble', 'drone', 'gator', 'kingpin', 'greatwhite', 'neonqueen'];
function isTower(n) { return n >= TOWER_FIRST && n < TOWER_FIRST + TOWER_MAX; }
function towerDiff(f) { return Math.min(118, 6 + f * 3); }
function buildTowerFloor(n) {
  const f = n - TOWER_FIRST + 1; let k = towerDiff(f); if (k % 10 === 0) k++;   // (never a main boss level by accident)
  const boss = f % 5 === 0, saved = BOSSES[k];
  if (boss) { let s = f * 2654435761 >>> 0; const id = TOWER_BOSSES[s % TOWER_BOSSES.length]; let name = id.toUpperCase(); try { const b = new (bossClass(id))(0, 0, { x1: 0, x2: 2000, floorY: 400, ceilY: 0 }); name = b.name || name; } catch (e) {} BOSSES[k] = { id, name, sign: `TOWER FLOOR ${f}: a BOSS floor! ${name} is waiting.` }; }
  else delete BOSSES[k];
  let def; try { def = generateLevel(k); } finally { if (saved) BOSSES[k] = saved; else delete BOSSES[k]; }
  def.number = n; def.tower = f; def.diffN = k; def.title = `Tower Floor ${f}`; def.levelName = boss ? 'BOSS FLOOR' : '';
  if (def.signs && def.signs.length) def.signs[0].text = f === 1 ? 'THE ENDLESS TOWER! Floors that NEVER end. Every floor gives bonus tokens, and every 5th floor is a random BOSS. How high can YOU climb?' : boss ? `Floor ${f}: BOSS FLOOR!` : `Floor ${f}. Keep climbing!`;
  return def;
}
for (let n = TOWER_FIRST; n < TOWER_FIRST + TOWER_MAX; n++) LEVELS[n] = () => buildTowerFloor(n);
var Tower = {
  best() { return Save.data.towerBest || 0; },
  start(f) { UI.show(null); Game.startLevel(TOWER_FIRST + (f || 1) - 1, true); UI.show(null); },
};
(function () {
  // every floor looks like a different world
  const tf = themeForLevel;
  themeForLevel = function (n) { if (isTower(n)) { const f = n - TOWER_FIRST + 1; return Object.assign(tf(Math.min(139, ((f * 7) % 139) + 1)), { level: n }); } return tf(n); };
  // floor beaten: bonus tokens + best floor
  const lc = Game.levelComplete;
  Game.levelComplete = function () {
    const r = lc.apply(this, arguments);
    try { const f = this.def && this.def.tower; if (f && !this.mp) { const d = Save.data, bonus = 25 * f; d.shards += bonus; d.shardsEarned = (d.shardsEarned || 0) + bonus; if (f > (d.towerBest || 0)) { d.towerBest = f; this.toast(`♾️ NEW TOWER RECORD: Floor ${f}!`, 3); } this.toast(`Floor bonus: +${bonus} tokens!`, 2.6); Save.write(); } } catch (e) {}
    return r;
  };
  // victory screen: "Floor 8" instead of "Level 7008"
  const sv = UI.showVictory;
  UI.showVictory = function () {
    const r = sv.apply(this, arguments);
    try { const f = Game.def && Game.def.tower; if (f) { document.querySelector('#screen-victory h2').textContent = `Tower Floor ${f} Cleared!`; const nb = document.getElementById('btn-next'); nb.textContent = `Floor ${f + 1} ↑`; nb.disabled = false; document.querySelector('#screen-victory .sub').textContent = `Your best: Floor ${Tower.best()}. ${(f + 1) % 5 === 0 ? 'NEXT FLOOR IS A BOSS FLOOR!' : 'Keep climbing!'}`; const u = document.querySelector('#screen-victory .unlock'); if (u) u.classList.add('hidden'); } } catch (e) {}
    return r;
  };
  // the Tower button on the Choose a Level screen
  const ol = UI.openLevels;
  UI.openLevels = function () {
    const r = ol.apply(this, arguments);
    try {
      let b = document.getElementById('tower-btn');
      if (!b) { b = document.createElement('div'); b.id = 'tower-btn'; b.className = 'tower-row'; const tabs = document.getElementById('level-tabs'); tabs.parentNode.insertBefore(b, tabs); }
      const best = Tower.best(), cont = Math.max(1, best - (best % 5) + 1);
      b.innerHTML = `<b>♾️ ENDLESS TOWER</b><span>Floors that never end · boss every 5th floor · best: <b>Floor ${best}</b></span>`;
      const s1 = document.createElement('button'); s1.textContent = 'Start at Floor 1'; s1.onclick = () => { Sfx.play('click'); Tower.start(1); }; b.appendChild(s1);
      if (best >= 5) { const s2 = document.createElement('button'); s2.textContent = `Continue: Floor ${cont}`; s2.onclick = () => { Sfx.play('click'); Tower.start(cont); }; b.appendChild(s2); }
    } catch (e) {}
    return r;
  };
})();

// ⚔️ PIBBLE BOSS RUSH + PALM BAY BOSS RUSH (Boss Mania style: wave after wave, sometimes two at once)
Object.assign(HOLIDAY, {
  1005: { id: 'pibblerush', hide: true, season: 'Pibble Boss Rush', icon: '🐶', title: 'Pibble Boss Rush', mania: true, arenaName: 'PIBBLE BOSS RUSH',
    sign: 'PIBBLE BOSS RUSH! EVERY Pibble boss, wave after wave (sometimes TWO at once). The last one is KING PIBBLE. Beat it for the GOLDEN PIBBLE skin!',
    waves: [['geeble'], ['pibble', 'profpibble'], ['washpibble'], ['gmail', 'handheld'], ['tpose', 'jotchua'], ['earbuds', 'djpibble'], ['sypau', 'mafia'], ['mystery', 'ghost'], ['profwash', 'astropibble'], ['pitbull'], ['kingpibble']],
    winTitle: 'PIBBLE BOSS RUSH BEATEN!', winToast: 'PIBBLE BOSS RUSH BEATEN! KING PIBBLE HAS FALLEN!', finalTitle: 'FINAL BOSS: KING PIBBLE', winText: 'Every single Pibble, beaten in a row. You earned the GOLDEN PIBBLE skin!', reward: 3000, skin: 'pb_golden' },
  1006: { id: 'heistrush', hide: true, season: 'Palm Bay Boss Rush', icon: '🌴', title: 'Palm Bay Boss Rush', mania: true, arenaName: 'PALM BAY BOSS RUSH',
    sign: 'PALM BAY BOSS RUSH! Every Palm Bay boss, one after another. The last one is the ROBO-FLAMINGO!',
    waves: [['drone'], ['gator'], ['kingpin'], ['greatwhite', 'drone'], ['neonqueen'], ['goldbeard'], ['roboflamingo']],
    winTitle: 'PALM BAY BOSS RUSH BEATEN!', winToast: 'PALM BAY BOSS RUSH BEATEN!', finalTitle: 'FINAL BOSS: ROBO-FLAMINGO', winText: 'Every Palm Bay boss, beaten in a row. The whole city is cheering!', reward: 2500 },
});
for (const n of [1005, 1006]) {
  LEVELS[n] = () => { const d = buildHolidayLevel(n); d.decor = []; if (n === 1005) d.arena.pibble = true; else d.arena.heist = true; d.rushMode = n === 1005 ? 'pibble' : 'heist'; return d; };
  try { HOLIDAY_THEME[n] = Object.assign({}, n === 1005 ? PIBBLE_THEME : HEIST_THEME); } catch (e) {}
}
HEADS.push({ id: 'pb_golden', set: 'pibbleskins', name: 'GOLDEN PIBBLE', price: 0, gift: true, accent: '#ffd040', perk: 'Beat the Pibble Boss Rush. Pure gold: +30% tokens, jumps higher, +15% damage', stats: { shardMul: 1.3, jump: 1.1, dmg: 1.15 }, pibLook: { fur: '#ffd040', furD: '#c89a10', belly: '#fff0a0', collar: true } });
(function () {
  const bd = Game.onBossDefeated;
  Game.onBossDefeated = function () {
    const r = bd.apply(this, arguments);
    try { const H = HOLIDAY[this.def && this.def.number]; if (this.bossDefeated && H && H.skin && !Save.data.owned.includes(H.skin)) { Save.data.owned.push(H.skin); Save.write(); this.toast(`🎁 NEW SKIN: ${HEADS.find((h) => h.id === H.skin).name}!`, 4); } } catch (e) {}
    return r;
  };
  const addRush = (gridId, n, label) => {
    const grid = document.getElementById(gridId); if (!grid) return; let b = document.getElementById('rush-' + n);
    if (!b) { b = document.createElement('button'); b.id = 'rush-' + n; b.className = 'rush-btn mode-rush'; grid.parentNode.insertBefore(b, grid); b.addEventListener('click', () => { Sfx.play('click'); UI.show(null); Game.startLevel(n, true); UI.show(null); }); }
    const H = HOLIDAY[n], beat = (Save.data.holiday || {})[H.id]; b.innerHTML = `⚔️ ${label} BOSS RUSH${beat ? ' ✓' : ` <small>+${H.reward}${H.skin ? ' + GOLDEN PIBBLE skin' : ''}</small>`}`;
  };
  const op = openPibble; openPibble = function () { const r = op.apply(this, arguments); try { addRush('pibble-grid', 1005, 'PIBBLE'); } catch (e) {} return r; };
  const oh = openHeist; openHeist = function () { const r = oh.apply(this, arguments); try { addRush('heist-grid', 1006, 'PALM BAY'); } catch (e) {} return r; };
  // after a rush, go back to its own screen
  const ex = Game.exitToLevels;
  Game.exitToLevels = function () { const rush = this.def && this.def.rushMode; const r = ex.apply(this, arguments); try { if (rush === 'pibble') openPibble(); else if (rush === 'heist') openHeist(); } catch (e) {} return r; };
})();

// 🗓️ THE WEEKLY CHALLENGE: one special level every week, with a crazy twist (moon gravity, super speed, giant tokens...).
// Beat it for a big prize (once per week). Beat 4 different weeks for the CHALLENGER skin.
var WEEKLY_FIRST = 6001;
var WEEKLY_TWISTS = [
  { id: 'moon', name: '🌙 MOON GRAVITY', blurb: 'Gravity is low: HUGE floaty jumps!' },
  { id: 'speed', name: '⚡ SUPER SPEED', blurb: 'You run 50% faster. Can you control it?' },
  { id: 'giant', name: '💰 GIANT TOKENS', blurb: 'Every token is worth 3x!' },
  { id: 'heavy', name: '🪨 HEAVY GRAVITY', blurb: 'Gravity is HIGH: short jumps, fast falls!' },
  { id: 'boss', name: '👑 DOUBLE BOSS', blurb: 'A boss waits at the end... and it is TOUGH.' },
];
var Weekly = {
  week() { return Math.floor((Date.now() / 86400000 + 3) / 7); },   // changes every Monday
  twist(w = this.week()) { return WEEKLY_TWISTS[w % WEEKLY_TWISTS.length]; },
  done() { const d = Save.data; return Array.isArray(d.weeklyDone) ? d.weeklyDone : (d.weeklyDone = []); },
  start() { UI.show(null); Game.startLevel(WEEKLY_FIRST, true); UI.show(null); },
};
LEVELS[WEEKLY_FIRST] = () => {
  const w = Weekly.week(), T = Weekly.twist(w), k = 30 + (w * 37) % 85, kk = k % 10 === 0 ? k + 1 : k, saved = BOSSES[kk];
  if (T.id === 'boss') { const id = TOWER_BOSSES[(w * 7) % TOWER_BOSSES.length]; let name = id.toUpperCase(); try { name = new (bossClass(id))(0, 0, { x1: 0, x2: 2000, floorY: 400, ceilY: 0 }).name || name; } catch (e) {} BOSSES[kk] = { id, name, sign: `WEEKLY CHALLENGE BOSS: ${name}` }; } else delete BOSSES[kk];
  let def; try { def = generateLevel(kk); } finally { if (saved) BOSSES[kk] = saved; else delete BOSSES[kk]; }
  def.number = WEEKLY_FIRST; def.weekly = T.id; def.diffN = kk; def.title = 'Weekly Challenge'; def.levelName = T.name;
  if (def.signs && def.signs.length) def.signs[0].text = `WEEKLY CHALLENGE: ${T.name}! ${T.blurb} Beat it for +3000 tokens!`;
  return def;
};
(function () {
  const G0 = PHYS.GRAV;
  const sl = Game.startLevel;
  Game.startLevel = function () {
    PHYS.GRAV = G0;   // (always back to normal first)
    const r = sl.apply(this, arguments);
    try {
      const W = this.def && this.def.weekly;
      if (W === 'moon') PHYS.GRAV = G0 * 0.55; if (W === 'heavy') PHYS.GRAV = G0 * 1.35;
      if (W === 'speed' && this.player) { this.player.st = Object.assign({}, this.player.st); this.player.st.speed = (this.player.st.speed || 1) * 1.5; }
      if (W === 'boss') { const sb = this; setTimeout(() => {}, 0); }
      if (W) this.toast(`🗓️ ${Weekly.twist().name}`, 3);
    } catch (e) {}
    return r;
  };
  const ex = Game.exitToLevels;
  Game.exitToLevels = function () { PHYS.GRAV = G0; return ex.apply(this, arguments); };
  const cs = Game.collectShard;
  Game.collectShard = function (s) { if (!(this.def && this.def.weekly === 'giant')) return cs.apply(this, arguments); const v = s.value; s.value = v * 3; try { return cs.apply(this, arguments); } finally { s.value = v; } };
  const sbs = Game.startBoss;
  Game.startBoss = function (boss) { const r = sbs.apply(this, arguments); try { if (this.def && this.def.weekly === 'boss' && boss && boss.maxHp > 1) { const pump = () => { boss.maxHp = boss.hp = Math.round(boss.maxHp * 1.5); }; requestAnimationFrame(() => requestAnimationFrame(pump)); } } catch (e) {} return r; };
  const lc = Game.levelComplete;
  Game.levelComplete = function () {
    const r = lc.apply(this, arguments);
    try { if (this.def && this.def.weekly) { const d = Save.data, w = Weekly.week(), D = Weekly.done(); PHYS.GRAV = G0; if (!D.includes(w)) { D.push(w); d.shards += 3000; d.shardsEarned = (d.shardsEarned || 0) + 3000; this.toast('🗓️ WEEKLY CHALLENGE BEATEN! +3000 tokens!', 3.5); if (D.length >= 4 && !d.owned.includes('challenger')) { d.owned.push('challenger'); this.toast('🗓️ 4 WEEKS BEATEN! You unlocked THE CHALLENGER skin!', 4); } Save.write(); } } } catch (e) {}
    return r;
  };
  const ol = UI.openLevels;
  UI.openLevels = function () {
    const r = ol.apply(this, arguments);
    try {
      let b = document.getElementById('weekly-row');
      if (!b) { b = document.createElement('div'); b.id = 'weekly-row'; b.className = 'tower-row weekly-row'; const t = document.getElementById('tower-btn'); t.parentNode.insertBefore(b, t.nextSibling); }
      const T = Weekly.twist(), beat = Weekly.done().includes(Weekly.week()), left = 7 - ((Math.floor(Date.now() / 86400000) + 3) % 7);
      b.innerHTML = `<b>🗓️ WEEKLY CHALLENGE</b><span>This week: <b>${T.name}</b> · ${T.blurb} · ${beat ? '✅ beaten!' : '+3000 tokens'} · new one in ${left} day${left === 1 ? '' : 's'} · ${Weekly.done().length}/4 weeks for the CHALLENGER skin</span>`;
      const s = document.createElement('button'); s.textContent = beat ? 'Play again' : 'PLAY!'; s.onclick = () => { Sfx.play('click'); Weekly.start(); }; b.appendChild(s);
    } catch (e) {}
    return r;
  };
})();
if (HEADS.find((h) => h.id === 'mask')) HEADS.push({ id: 'challenger', set: 'mythic', name: 'THE CHALLENGER', price: 0, gift: true, accent: '#5ad8ff', perk: 'Beat 4 Weekly Challenges. Faster, higher, stronger: +15% speed, jump and damage', stats: { speed: 1.15, jump: 1.15, dmg: 1.15 }, mythic: { base: 'mask', fx: 'zap', filter: 'grayscale(1) sepia(1) saturate(5) hue-rotate(160deg) brightness(1.2)' } });
