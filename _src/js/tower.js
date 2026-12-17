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
