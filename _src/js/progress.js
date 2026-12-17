// PLAYER LEVELS (1–100) and ACHIEVEMENTS (trophies).
// You earn XP from everything: beating levels and bosses, grabbing tokens, multiplayer, daily rewards.
// Level ups and trophies are just for bragging (no tokens).
const Progress = {
  MAX: 100,
  need(L) { return 100 + L * 60; },   // XP needed to go from level L to L+1
  data() {
    const d = Save.data; d.xp = d.xp || { lv: 1, xp: 0, total: 0 }; d.ach = d.ach || {};
    if (!d.achTake1) {   // ONE TIME: trophies don't give tokens anymore, so the tokens they gave are taken back
      d.achTake1 = true; let back = 0;
      for (const a of this.LIST) if (d.ach[a[0]]) back += a[4];
      if (back) { d.shards = Math.max(0, d.shards - back); }
    }
    if (!d.xpTake1) {   // ONE TIME: level ups don't give tokens anymore, so the tokens they gave are taken back
      d.xpTake1 = true; let back = 0;
      for (let L = 2; L <= d.xp.lv; L++) back += L % 10 === 0 ? 1000 * (L / 10) : L * 20;
      if (back) d.shards = Math.max(0, d.shards - back);
    }
    return d;
  },
  addXP(n, why) {
    const d = this.data(), X = d.xp; if (!(n > 0)) return;
    X.total += n; if (X.lv >= this.MAX) { Save.write(); return; }
    X.xp += n;
    while (X.lv < this.MAX && X.xp >= this.need(X.lv)) {
      X.xp -= this.need(X.lv); X.lv++;
      this.pop(`⭐ LEVEL UP! You are now Level ${X.lv}!`, true);   // (level ups are just for bragging: no tokens)
    }
    Save.write(); this.check(); this.badge();
  },
  // ---------- achievements ----------
  LIST: [
    // [id, icon, name, how, tokens, check(d)]
    ['lv1', '👣', 'First Steps', 'Beat Level 1', 100, (d) => d.levels.l1],
    ['lv10', '⚰️', 'Grave Robber', 'Beat the Grave Warden (Level 10)', 300, (d) => d.levels.l10],
    ['lv25', '🧊', 'Ice Breaker', 'Beat 25 levels', 500, (d) => Progress.mainBeat(d) >= 25],
    ['lv50', '🔥', 'Halfway There', 'Beat 50 levels', 1000, (d) => Progress.mainBeat(d) >= 50],
    ['lv60', '🌑', 'Void Walker', 'Beat the Void King (Level 60)', 1000, (d) => d.levels.l60],
    ['lv100', '💯', 'One Hundred!', 'Beat Level 100', 2500, (d) => d.levels.l100],
    ['lv110', '💡', 'Lights On', 'Beat the Light Eater (Level 110)', 2500, (d) => d.levels.l110],
    ['lv120', '👁️', 'Closed The Eye', 'Beat THE WATCHER (Level 120): the end!', 5000, (d) => d.levels.l120],
    ['all120', '🏆', 'Completionist', 'Beat all 120 levels', 10000, (d) => Progress.mainBeat(d) >= 120],
    ['sudie', '🏫', 'School\'s Out', 'Beat Jeffery in Sudie Spectacular', 2000, (d) => d.levels['l' + (SUDIE_FIRST + SUDIE_COUNT - 1)]],
    ['sudie2a', '🍖', 'Mystery Meat', 'Beat the Meatloaf Monster in Sudie Season 2', 500, (d) => d.levels.l3102],
    ['sudie2', '🌙', 'Night Shift', 'Beat THE NIGHT PRINCIPAL in Sudie Season 2', 2500, (d) => d.levels.l3124],
    ['pibble', '🐶', 'Pibble Escapee', 'Beat Pitbull Pibble (Pibble Escape)', 2000, (d) => typeof PIBBLE_FIRST !== 'undefined' && d.levels['l' + (PIBBLE_FIRST + PIBBLE_COUNT - 1)]],
    ['heist', '🌴', 'Palm Bay Legend', 'Beat the Kingpin (Palm Bay Heist)', 2000, (d) => typeof HEIST_FIRST !== 'undefined' && d.levels['l' + (HEIST_FIRST + HEIST_COUNT - 1)]],
    ['tok1k', '🪙', 'Pocket Money', 'Earn 1,000 tokens', 100, (d) => (d.shardsEarned || 0) >= 1000],
    ['tok10k', '💰', 'Rich', 'Earn 10,000 tokens', 500, (d) => (d.shardsEarned || 0) >= 10000],
    ['tok100k', '🤑', 'Super Rich', 'Earn 100,000 tokens', 2000, (d) => (d.shardsEarned || 0) >= 100000],
    ['tok1m', '🏦', 'Millionaire', 'Earn 1,000,000 tokens', 10000, (d) => (d.shardsEarned || 0) >= 1000000],
    ['skin10', '🎭', 'Collector', 'Own 10 skins', 300, (d) => d.owned.length >= 10],
    ['skin25', '👑', 'Big Collector', 'Own 25 skins', 1000, (d) => d.owned.length >= 25],
    ['skin50', '💎', 'Mega Collector', 'Own 50 skins', 3000, (d) => d.owned.length >= 50],
    ['skin100', '🌟', 'Skin Legend', 'Own 100 skins', 8000, (d) => d.owned.length >= 100],
    ['fuse1', '🧪', 'Mad Scientist', 'Fuse 2 skins together', 300, (d) => (d.fused || []).length >= 1],
    ['fuse10', '⚗️', 'Fusion Master', 'Make 10 fusions', 1500, (d) => (d.fused || []).length >= 10],
    ['day7', '📅', 'Week Streak', 'Claim the daily reward 7 days in a row', 500, (d) => d.daily && d.daily.streak >= 7],
    ['day30', '🗓️', 'Month Streak', 'Claim the daily reward 30 days in a row', 3000, (d) => d.daily && d.daily.streak >= 30],
    ['mp1', '🌐', 'Online!', 'Play a multiplayer match', 200, (d) => d.mpStats && d.mpStats.games >= 1],
    ['mpw1', '⚔️', 'First Win', 'Win a multiplayer match', 300, (d) => d.mpStats && d.mpStats.wins >= 1],
    ['mpw10', '🥇', 'Champion', 'Win 10 multiplayer matches', 1500, (d) => d.mpStats && d.mpStats.wins >= 10],
    ['mpw50', '👑', 'Unstoppable', 'Win 50 multiplayer matches', 5000, (d) => d.mpStats && d.mpStats.wins >= 50],
    ['mpboss10', '🤝', 'Team Player', 'Beat 10 different bosses in co-op', 2000, (d) => d.mpStats && Object.keys(d.mpStats.beaten || {}).length >= 10],
    ['rush', '🔥', 'Rush Hour', 'Win a Boss Rush', 1500, (d) => d.mpStats && d.mpStats.rush >= 1],
    ['ffa', '💥', 'Last One Standing', 'Win a Free-for-all', 800, (d) => d.mpStats && d.mpStats.ffa >= 1],
    ['koth', '⛰️', 'King of the Hill', 'Win King of the Hill', 800, (d) => d.mpStats && d.mpStats.koth >= 1],
    ['friend1', '👋', 'Buddy', 'Add a friend', 200, (d) => (d.friends || []).length >= 1],
    ['friend5', '👥', 'Squad', 'Have 5 friends', 1000, (d) => (d.friends || []).length >= 5],
    ['chat', '💬', 'Chatterbox', 'Send a chat message to a friend', 200, (d) => Object.values(d.chats || {}).some((L) => L.some((m) => m.me))],
    ['maker', '🛠️', 'Level Designer', 'Save a level in the Level Maker', 500, (d) => (d.myLevels || []).some(Boolean)],
    ['plv10', '⭐', 'Rising Star', 'Reach player Level 10', 500, (d) => d.xp && d.xp.lv >= 10],
    ['plv25', '🌟', 'Pro', 'Reach player Level 25', 1500, (d) => d.xp && d.xp.lv >= 25],
    ['plv50', '💫', 'Elite', 'Reach player Level 50', 4000, (d) => d.xp && d.xp.lv >= 50],
    ['plv100', '🌌', 'MAX LEVEL', 'Reach player Level 100', 20000, (d) => d.xp && d.xp.lv >= 100],
  ],
  mainBeat(d) { let c = 0; for (let n = 1; n <= PLANNED_LEVELS; n++) if (d.levels['l' + n]) c++; return c; },
  check() {
    const d = this.data(); let got = 0;
    for (const [id, icon, name, , tok, fn] of this.LIST) {
      if (d.ach[id]) continue;
      let ok = false; try { ok = !!fn(d); } catch (e) { /* */ }
      if (ok) { d.ach[id] = Date.now(); got++; this.pop(`🏆 TROPHY: ${icon} ${name}!`); }   // (trophies are just for bragging: no tokens)
    }
    if (got) { Save.write(); try { UI.refreshMenu(); } catch (e) { /* */ } }
  },
  pop(text, big) {
    if (typeof Game !== 'undefined' && Game.state === 'playing') { try { Game.toast(text, 2.8); } catch (e) { /* */ } }
    const el = document.getElementById('ach-toast'); if (!el) return;
    this.q = this.q || []; this.q.push(text); if (this.showing) return;
    const next = () => { const m = this.q.shift(); if (!m) { this.showing = false; el.classList.add('hidden'); return; } this.showing = true; el.textContent = m; el.classList.remove('hidden'); el.classList.toggle('big', !!big); try { Sfx.play('victory'); } catch (e) { /* */ } setTimeout(next, 3200); };
    next();
  },
  badge() {
    const el = document.getElementById('xp-badge'); if (!el) return; const X = this.data().xp;
    const pct = X.lv >= this.MAX ? 100 : Math.floor(X.xp / this.need(X.lv) * 100);
    el.innerHTML = `<b>⭐ Level ${X.lv}</b><span class="xp-bar"><i style="width:${pct}%"></i></span><small>${X.lv >= this.MAX ? 'MAX!' : `${X.xp} / ${this.need(X.lv)} XP`}</small>`;
  },
  // ---------- the trophy screen ----------
  open() {
    const d = this.data(); this.check();
    const have = this.LIST.filter((a) => d.ach[a[0]]).length;
    document.getElementById('ach-sum').textContent = `${have} / ${this.LIST.length} trophies · Player Level ${d.xp.lv} · ${d.xp.total.toLocaleString()} XP earned`;
    document.getElementById('ach-grid').innerHTML = this.LIST.map(([id, icon, name, how, tok]) => `<div class="ach${d.ach[id] ? ' done' : ''}"><span class="ach-icon">${d.ach[id] ? icon : '🔒'}</span><b>${name}</b><small>${how}</small><em>${d.ach[id] ? '✅ Done' : '🔒 Locked'}</em></div>`).join('');
    UI.show('ach');
  },
};
