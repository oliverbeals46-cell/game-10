// QUESTS
// 5 DAILY quests (50 tokens each) that change every day at midnight, and
// 5 WEEKLY quests (200 tokens each, much harder) that change every Monday.
// Everyone gets the same quests on the same day. Each quest can be finished and claimed only ONCE
// per day (daily) or per week (weekly): after you claim it, it is done until the next reset.
const QUESTS = {
  DAILY_REWARD: 50,
  WEEKLY_REWARD: 200,
  // DAILY and WEEKLY quests count DIFFERENT things, so they never feel the same.
  // DAILY kinds: level, kill, tokens, nodeath, pack, jump, dash, checkpoint
  DAILY: [
    { id: 'd_beat2',    kind: 'level',      goal: 4,   text: 'Beat 4 levels' },
    { id: 'd_beat3',    kind: 'level',      goal: 6,   text: 'Beat 6 levels' },
    { id: 'd_kill15',   kind: 'kill',       goal: 35,  text: 'Defeat 35 monsters' },
    { id: 'd_kill25',   kind: 'kill',       goal: 60,  text: 'Defeat 60 monsters' },
    { id: 'd_tok100',   kind: 'tokens',     goal: 300, text: 'Collect 300 tokens in levels' },
    { id: 'd_nodeath',  kind: 'nodeath',    goal: 2,   text: 'Beat 2 levels without dying' },
    { id: 'd_pack',     kind: 'pack',       goal: 1,   text: 'Open a Mystery Pack' },
    { id: 'd_jump',     kind: 'jump',       goal: 300, text: 'Jump 300 times' },
    { id: 'd_dash',     kind: 'dash',       goal: 120, text: 'Dash 120 times' },
    { id: 'd_cp',       kind: 'checkpoint', goal: 20,  text: 'Reach 20 checkpoints' },
  ],
  // WEEKLY kinds (none of them are daily kinds). A new week never repeats last week's quests.
  WEEKLY: [
    { id: 'w_boss2',    kind: 'boss',        goal: 4,  text: 'Beat 4 boss levels' },
    { id: 'w_alltok5',  kind: 'alltokens',   goal: 12, text: 'Collect every token in 12 levels' },
    { id: 'w_fast5',    kind: 'fast',        goal: 10, text: 'Beat 10 levels in under 75 seconds each' },
    { id: 'w_new',      kind: 'newlevel',    goal: 5,  text: "Beat 5 levels you've never beaten before" },
    { id: 'w_bossnd',   kind: 'bossnodeath', goal: 1,  text: 'Beat a boss level without dying' },
    { id: 'w_buy',      kind: 'buyhead',     goal: 1,  text: 'Buy a head from the Heads Shop' },
    { id: 'w_daily',    kind: 'dailyclaim',  goal: 5,  text: 'Claim the Daily Reward on 5 days' },
    { id: 'w_streak',   kind: 'streak',      goal: 6,  text: 'Beat 6 levels in a row without dying' },
    { id: 'w_minutes',  kind: 'minutes',     goal: 90, text: 'Play levels for 90 minutes' },
    { id: 'w_killrun',  kind: 'killrun',     goal: 3,  text: 'Defeat 15+ monsters in one level, 3 times' },
    { id: 'w_heads',    kind: 'headvariety', goal: 4,  text: 'Beat levels wearing 4 different heads' },
  ],

  dayKey(dt = new Date()) { return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; },
  weekKey(dt = new Date()) { const d = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return this.dayKey(d); },
  // picks the same 5 quests for everyone on a given day/week (no two quests that count the same thing)
  pick(pool, key) {
    let h = 2166136261; for (const ch of key) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const rnd = () => { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return h / 4294967296; };
    const list = pool.map((q) => [rnd(), q]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const out = [], kinds = new Set();
    for (const q of list) if (!kinds.has(q.kind) && out.length < 5) { out.push(q); kinds.add(q.kind); }
    for (const q of list) if (!out.includes(q) && out.length < 5) out.push(q);
    return out;
  },
  // the quest record in the save; starts fresh when a new day / week begins
  data() {
    const s = Save.data;
    const q = s.quests && typeof s.quests === 'object' ? s.quests : (s.quests = {});
    const day = this.dayKey(), week = this.weekKey();
    if (q.day !== day) { q.day = day; q.dp = {}; q.dc = {}; }
    if (q.week !== week) { q.week = week; q.wp = {}; q.wc = {}; q.wu = {}; }
    return q;
  },
  daily() { return this.pick(this.DAILY, 'd' + this.dayKey()); },
  weekly(dt = new Date()) {
    // Walk week by week from a fixed start, so each week's 5 quests are picked from the ones
    // that were NOT in the week before. (Same answer for everyone, every time.)
    const wk = this.weekKey(dt);
    this.weekCache = this.weekCache || {};
    if (this.weekCache[wk]) return this.weekCache[wk];
    const start = new Date(2026, 10, 30);   // a Monday
    let cur = new Date(start), list = [];
    while (this.weekKey(cur) <= wk) {
      const key = this.weekKey(cur);
      if (this.weekCache[key]) list = this.weekCache[key];
      else {
        const last = list.map((q) => q.id);
        list = this.pick(this.WEEKLY.filter((q) => !last.includes(q.id)), 'w' + key);
        this.weekCache[key] = list;
      }
      cur.setDate(cur.getDate() + 7);
    }
    return list;
  },

  // the game calls this when something happens (e.g. QUESTS.track('kill'))
  track(kind, amount = 1, uniq) {
    try {
      const q = this.data();
      q.wu = q.wu || {};
      const sets = [[this.daily(), q.dp, q.dc], [this.weekly(), q.wp, q.wc]];
      for (const [list, prog, claimed] of sets) {
        for (const quest of list) {
          if (quest.kind !== kind || claimed[quest.id]) continue;
          const before = prog[quest.id] || 0;
          if (before >= quest.goal) continue;
          if (uniq !== undefined) {   // counts DIFFERENT things only (e.g. different heads)
            const seen = q.wu[quest.id] = q.wu[quest.id] || [];
            if (seen.includes(uniq)) continue;
            seen.push(uniq); prog[quest.id] = Math.min(quest.goal, seen.length);
          } else prog[quest.id] = Math.min(quest.goal, before + amount);
          if (prog[quest.id] >= quest.goal && typeof Game !== 'undefined' && Game.world && Game.toast) Game.toast(`Quest done: ${quest.text}! Claim it in Quests.`, 3);
        }
      }
    } catch (e) { /* quests must never break the game */ }
  },
  // a streak quest starts over (unless it is already finished)
  resetKind(kind) {
    try {
      const q = this.data();
      for (const [list, prog] of [[this.daily(), q.dp], [this.weekly(), q.wp]])
        for (const quest of list) if (quest.kind === kind && (prog[quest.id] || 0) < quest.goal) prog[quest.id] = 0;
    } catch (e) { /* ignore */ }
  },
  // claim a finished quest ONCE: gives the tokens and marks it claimed until the reset
  claim(id) {
    const q = this.data();
    const daily = this.daily().find((x) => x.id === id), weekly = this.weekly().find((x) => x.id === id);
    const quest = daily || weekly; if (!quest) return 0;
    const prog = daily ? q.dp : q.wp, claimed = daily ? q.dc : q.wc;
    if (claimed[id] || (prog[id] || 0) < quest.goal) return 0;
    claimed[id] = true;
    const reward = daily ? this.DAILY_REWARD : this.WEEKLY_REWARD;
    Save.data.shards += reward;
    Save.write();
    return reward;
  },
  anyReady() {
    const q = this.data();
    return this.daily().some((x) => !q.dc[x.id] && (q.dp[x.id] || 0) >= x.goal) ||
      this.weekly().some((x) => !q.wc[x.id] && (q.wp[x.id] || 0) >= x.goal);
  },
  timeLeft(weekly) {
    const now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    if (weekly) end.setDate(end.getDate() + (7 - ((now.getDay() + 6) % 7) - 1));
    const ms = end - now, h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${h}h ${m}m`;
  },

  // ---------- the Quests screen ----------
  show() {
    UI.show('quests');
    const q = this.data(), d = Save.data;
    document.getElementById('quests-candy').textContent = `Tokens: ${UI.coinText(d.shards)}`;
    const fill = (elId, list, prog, claimed, reward, weekly) => {
      const box = document.getElementById(elId); box.innerHTML = '';
      document.getElementById(elId + '-time').textContent = `New quests in ${this.timeLeft(weekly)}`;
      for (const quest of list) {
        const p = Math.min(quest.goal, prog[quest.id] || 0), done = p >= quest.goal, got = !!claimed[quest.id];
        const row = document.createElement('div'); row.className = 'quest-row' + (got ? ' claimed' : done ? ' done' : '');
        const info = document.createElement('div'); info.className = 'quest-info';
        const name = document.createElement('div'); name.className = 'quest-name'; name.textContent = quest.text;
        const bar = document.createElement('div'); bar.className = 'quest-bar';
        const barFill = document.createElement('div'); barFill.style.width = `${(p / quest.goal) * 100}%`; bar.appendChild(barFill);
        const num = document.createElement('div'); num.className = 'quest-num'; num.textContent = `${p.toLocaleString()} / ${quest.goal.toLocaleString()}`;
        info.append(name, bar, num);
        const btn = document.createElement('button');
        if (got) { btn.textContent = 'Claimed'; btn.disabled = true; }
        else if (done) { btn.textContent = `Claim ${reward}`; btn.className = 'buy'; btn.onclick = () => { if (this.claim(quest.id)) { Sfx.play('buy'); this.show(); UI.refreshMenu(); } }; }
        else { btn.textContent = `${reward} tokens`; btn.disabled = true; btn.className = 'locked'; }
        row.append(info, btn); box.appendChild(row);
      }
    };
    fill('quests-daily', this.daily(), q.dp, q.dc, this.DAILY_REWARD, false);
    fill('quests-weekly', this.weekly(), q.wp, q.wc, this.WEEKLY_REWARD, true);
  },
};
