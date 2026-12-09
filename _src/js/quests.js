// QUESTS
// 5 DAILY quests (50 tokens each) that change every day at midnight, and
// 5 WEEKLY quests (200 tokens each, much harder) that change every Monday.
// Everyone gets the same quests on the same day. Each quest can be finished and claimed only ONCE
// per day (daily) or per week (weekly): after you claim it, it is done until the next reset.
const QUESTS = {
  DAILY_REWARD: 50,
  WEEKLY_REWARD: 200,
  // kind = what the game counts: level (beat a level), kill (defeat a monster), tokens (collect tokens
  // in levels), nodeath (beat a level without dying), fast (beat a level in under 75 seconds),
  // spin (use Spin Slash), boss (beat a boss level), alltokens (grab every token in a level), pack (open a Mystery Pack)
  DAILY: [
    { id: 'd_beat2',    kind: 'level',     goal: 4,   text: 'Beat 4 levels' },
    { id: 'd_beat3',    kind: 'level',     goal: 6,   text: 'Beat 6 levels' },
    { id: 'd_kill15',   kind: 'kill',      goal: 35,  text: 'Defeat 35 monsters' },
    { id: 'd_kill25',   kind: 'kill',      goal: 60,  text: 'Defeat 60 monsters' },
    { id: 'd_tok100',   kind: 'tokens',    goal: 300, text: 'Collect 300 tokens in levels' },
    { id: 'd_nodeath',  kind: 'nodeath',   goal: 2,   text: 'Beat 2 levels without dying' },
    { id: 'd_spin20',   kind: 'spin',      goal: 60,  text: 'Use Spin Slash 60 times' },
    { id: 'd_fast',     kind: 'fast',      goal: 2,   text: 'Beat 2 levels in under 75 seconds each' },
    { id: 'd_alltok',   kind: 'alltokens', goal: 2,   text: 'Collect every token in 2 levels' },
    { id: 'd_pack',     kind: 'pack',      goal: 1,   text: 'Open a Mystery Pack' },
  ],
  WEEKLY: [
    { id: 'w_beat15',   kind: 'level',     goal: 30,   text: 'Beat 30 levels' },
    { id: 'w_kill150',  kind: 'kill',      goal: 400,  text: 'Defeat 400 monsters' },
    { id: 'w_tok1000',  kind: 'tokens',    goal: 3000, text: 'Collect 3,000 tokens in levels' },
    { id: 'w_nodeath5', kind: 'nodeath',   goal: 12,   text: 'Beat 12 levels without dying' },
    { id: 'w_boss2',    kind: 'boss',      goal: 4,    text: 'Beat 4 boss levels' },
    { id: 'w_alltok5',  kind: 'alltokens', goal: 12,   text: 'Collect every token in 12 levels' },
    { id: 'w_spin150',  kind: 'spin',      goal: 500,  text: 'Use Spin Slash 500 times' },
    { id: 'w_fast5',    kind: 'fast',      goal: 10,   text: 'Beat 10 levels in under 75 seconds each' },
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
    if (q.week !== week) { q.week = week; q.wp = {}; q.wc = {}; }
    return q;
  },
  daily() { return this.pick(this.DAILY, 'd' + this.dayKey()); },
  weekly() { return this.pick(this.WEEKLY, 'w' + this.weekKey()); },

  // the game calls this when something happens (e.g. QUESTS.track('kill'))
  track(kind, amount = 1) {
    try {
      const q = this.data();
      const sets = [[this.daily(), q.dp, q.dc], [this.weekly(), q.wp, q.wc]];
      for (const [list, prog, claimed] of sets) {
        for (const quest of list) {
          if (quest.kind !== kind || claimed[quest.id]) continue;
          const before = prog[quest.id] || 0;
          if (before >= quest.goal) continue;
          prog[quest.id] = Math.min(quest.goal, before + amount);
          if (prog[quest.id] >= quest.goal && typeof Game !== 'undefined' && Game.world && Game.toast) Game.toast(`Quest done: ${quest.text}! Claim it in Quests.`, 3);
        }
      }
    } catch (e) { /* quests must never break the game */ }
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
