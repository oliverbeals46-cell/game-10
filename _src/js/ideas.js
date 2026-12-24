// IDEA OF THE WEEK
// Players type an idea for the game and send it. Ideas go to YOUR Google Form, so only you can read
// them in the form's Responses tab. Everyone's ideas from this week also show in the game for all
// players (read from the form's Google Sheet), with a filter that hides rude words, links and numbers.
//
// Every week starts on Monday. Each player can send one idea per week, and the box opens again
// every Monday. To crown a winner, fill in WINNER with this week's Monday date (like '2026-12-07').
// When a new week starts, the old winner disappears by itself.
const IDEAS = {
  // 1) Your Google Form's link, ending in /formResponse (see README: "Idea of the Week").
  formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfVdziQ27KyvA2As0ElFRvxhZp0QHWCduK4qgt4sS5YIpbnaA/formResponse',
  // 2) The ID of the form's question boxes (from a pre-filled link), like 'entry.123456789'.
  ideaEntry: 'entry.1615361919',
  nameEntry: 'entry.247927664',
  // the form also has a third choice question ("Option 1"); answer it so the form never refuses an idea
  extra: { 'entry.1750070864': 'Option 1' },
  // 3) The "Approved" tab of the form's Google Sheet, published as CSV (see README). It only has the
  //    ideas you ticked, so ideas you did not approve are never shown or published.
  listUrl: 'https://docs.google.com/spreadsheets/d/1ggzu9Uk9YE7nxTEeJp2WK-bNZe5wyD7J6rWJhSZyBLc/gviz/tq?tqx=out:csv&sheet=Form%20Responses%201',
  // 3b) Or list the approved ideas right here (Claude adds them when you say which ones to show).
  //     They show for everyone, only during the week written in "week" (that week's Monday).
  SHOWN: { week: '', list: [
    // { idea: 'A giant haunted piano boss', by: 'Ollie' },
  ] },
  // 4) This week's winner. The player who sent the winning idea gets PRIZE tokens (once), on their own
  //    device: their game remembers the idea they sent, and pays out when it matches the winner.
  // This round: EVERYONE WINS (picked by Oliver). Everyone who sent an idea OR a boss idea during the
  // weeks in "weeks" (each is that week's Monday) gets PRIZE tokens once, on the device they sent it from.
  // Ideas sent later in this week still win. The box shows the message during the "shown" weeks.
  WINNERS: { round: 'win-2026-12-21', weeks: ['2026-12-14', '2026-12-21'],
    note: 'Note from Oliver: EVERYONE WINS! Everyone who sent an idea or a boss idea last week or this week gets the prize. Emma Lover\'s zombie bosses are now the ZOMBIE CAMPAIGN, and her Pet War idea is now the PET CAMPAIGN. Find them in Modes!' },
  PRIZE: 500,

  KEY: 'hallowheads-ideas',   // separate from the game save, so it can never touch your progress
  MAX: 300,
  weekKey(dt = new Date()) {   // the Monday that starts this week, like '2026-12-07'
    const d = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },
  sentThisWeek() { try { return localStorage.getItem(this.KEY) === this.weekKey(); } catch (e) { return false; } },
  daysLeft() { const d = new Date(), toMon = (8 - d.getDay()) % 7 || 7; return toMon; },
  open() { return !!(this.formUrl && this.ideaEntry); },

  show() {
    UI.show('ideas');
    const box = document.getElementById('idea-winner');
    box.innerHTML = '';
    const W = this.WINNERS;
    if (W && W.weeks.includes(this.weekKey())) {
      const h = document.createElement('p'); h.className = 'idea-quote'; h.textContent = '🏆 EVERYONE WINS! 🏆'; box.append(h);
      const all = document.createElement('p'); all.className = 'sub'; all.textContent = 'Everyone who sent an idea or a boss idea last week or this week wins. Send one before Monday and you win too!'; box.append(all);
      const prize = document.createElement('p'); prize.className = 'sub'; prize.textContent = `Every winner gets ${this.PRIZE} tokens! (It shows up by itself on the device you sent it from.)`; box.append(prize);
      if (W.note) { const n = document.createElement('p'); n.className = 'idea-quote'; n.textContent = W.note; box.append(n); }
    } else box.innerHTML = `<p class="sub">No winner picked yet this week. Send your idea! The winner gets ${this.PRIZE} tokens.</p>`;
    this.claimPrize();
    const txt = document.getElementById('idea-text'), name = document.getElementById('idea-name'), msg = document.getElementById('idea-msg'), btn = document.getElementById('idea-send');
    const d = this.daysLeft();
    const again = `You can send a new idea in ${d} day${d === 1 ? '' : 's'} (every Monday).`;
    const sent = this.open() && this.sentThisWeek();
    txt.disabled = name.disabled = sent;            // you can always type, unless you already sent this week's idea
    btn.disabled = sent || !this.open();             // sending waits until the Google Form is hooked up
    btn.textContent = this.open() ? 'Send Idea' : 'Sending opens soon';
    msg.textContent = sent ? 'Thanks! Your idea for this week was sent. ' + again
      : !this.open() ? 'You can type your idea now. Sending opens soon!'
      : `One idea per week. ${d} day${d === 1 ? '' : 's'} left this week.`;
    if (!txt.dataset.bound) {
      txt.dataset.bound = '1';
      for (const el of [txt, name]) el.addEventListener('keydown', (e) => e.stopPropagation());   // typing never moves the player
      txt.addEventListener('input', () => { document.getElementById('idea-count').textContent = `${txt.value.length} / ${this.MAX}`; });
    }
    document.getElementById('idea-count').textContent = `${txt.value.length} / ${this.MAX}`;
    this.loadList();
  },

  // a tiny CSV reader (handles quotes and commas inside ideas)
  parseTime(v) {
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec((v || '').trim());
    if (m) return new Date(+m[3], +m[1] - 1, +m[2], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    return new Date(v);
  },
  // hides ideas with rude words, links, emails or phone numbers (not perfect!)
  BAD: ['fuck', 'shit', 'bitch', 'dick', 'cock', 'pussy', 'cunt', 'nigg', 'fag', 'retard', 'whore', 'slut', 'porn', 'sex', 'nude', 'naked', 'penis', 'vagina', 'boob', 'kill yourself', 'kys', 'rape', 'nazi', 'hitler', 'asshole', 'bastard', 'damn', 'crap'],
  okay(text) {
    const t = (text || '').toLowerCase(), squish = t.replace(/[^a-z]/g, '');
    if (/https?:|www\.|\.(com|net|org|gg|io|ly|me|tv|xyz)\b|@|discord/.test(t)) return false;
    if ((t.match(/\d/g) || []).length >= 7) return false;
    return !this.BAD.some((w) => squish.includes(w.replace(/[^a-z]/g, '')));
  },
  parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  },
  async loadList() {
    const wrap = document.getElementById('idea-list-wrap'), list = document.getElementById('idea-list');
    wrap.classList.remove('hidden');
    if (!this.listUrl) {   // ideas listed in SHOWN above
      const ideas = this.SHOWN.week === this.weekKey() ? this.SHOWN.list : [];
      this.renderList(ideas.map((x) => [x.idea || '', x.by || '']));
      return;
    }
    list.innerHTML = '<p class="sub">Loading ideas...</p>';
    try {
      const res = await fetch(this.listUrl + (this.listUrl.includes('?') ? '&' : '?') + 't=' + Date.now());
      const rows = this.parseCSV(await res.text()).filter((r) => r.some((c) => c.trim()));
      const head = (rows.shift() || []).map((h) => h.toLowerCase());
      const col = (word, fallback) => { const i = head.findIndex((h) => h.includes(word)); return i >= 0 ? i : fallback; };
      const ti = col('time', 0), ii = col('idea', 1), ni = col('name', 2), week = this.weekKey();
      const ideas = rows.filter((r) => { const d = this.parseTime(r[ti]); return !isNaN(d) && this.weekKey(d) === week && (r[ii] || '').trim() && !(r[ii] || '').trim().startsWith('[BOSS]') && this.okay(r[ii]) && this.okay(r[ni]); }).reverse().slice(0, 40);
      const shown = ideas.map((r) => [r[ii] || '', r[ni] || '']);
      const mine = this.myIdea();   // your own idea shows right away, even before Google updates the sheet
      if (mine && !shown.some(([i]) => i.trim() === mine.idea.trim())) shown.unshift([mine.idea, (mine.by ? mine.by + ' ' : '') + '(you)']);
      this.renderList(shown);
    } catch (e) { list.innerHTML = '<p class="sub">Could not load the ideas right now.</p>'; }
  },
  renderList(ideas) {
    const list = document.getElementById('idea-list');
    list.innerHTML = '';
    if (!ideas.length) { list.innerHTML = '<p class="sub">No ideas shown yet this week.</p>'; return; }
    for (const [idea, name] of ideas) {
      const item = document.createElement('div'); item.className = 'idea-item';
      const q = document.createElement('span'); q.textContent = idea.trim().slice(0, this.MAX);    // text only, never HTML
      const by = document.createElement('span'); by.className = 'idea-by'; by.textContent = name.trim() ? ' - ' + name.trim().slice(0, 20) : '';
      item.append(q, by); list.appendChild(item);
    }
  },

  // The winner's prize: if the idea YOU sent is the winning idea, you get PRIZE tokens one time.
  // Works even if you open the game after that week is over.
  claimPrize() {
    const W = this.WINNERS;
    if (!W || !W.round) return false;
        let mine = null, bosses = [], won = [];
    try {
      mine = JSON.parse(localStorage.getItem(this.KEY + '-mine') || 'null');
      bosses = JSON.parse(localStorage.getItem('hallowheads-bossideas') || '[]');
      const raw = localStorage.getItem(this.KEY + '-won') || '';
      won = raw.startsWith('[') ? JSON.parse(raw) : (raw ? [raw] : []);
    } catch (e) { return false; }
    if (won.includes(W.round)) return false;
    const ideaWin = !!(mine && W.weeks.includes(mine.week));
    const bossWin = Array.isArray(bosses) && bosses.some((b) => b && b.at && W.weeks.includes(this.weekKey(new Date(b.at))));
    if (!ideaWin && !bossWin) return false;
    won.push(W.round);
    try { localStorage.setItem(this.KEY + '-won', JSON.stringify(won)); } catch (e) { return false; }
    const d = Save.data;
    d.shards += this.PRIZE; d.shardsEarned = (d.shardsEarned || 0) + this.PRIZE;
    Save.write(); try { UI.refreshMenu(); } catch (e) { /* ignore */ }
    try { UI.bigNotice('🏆 YOU WON!', `Your ${bossWin ? 'boss idea' : 'idea'} won! EVERYONE who sent one wins. You got ${this.PRIZE} tokens!`); } catch (e) { /* ignore */ }
    try { Sfx.play('bigshard'); } catch (e) { /* ignore */ }
    return true;
  },
  myIdea() { try { const m = JSON.parse(localStorage.getItem(this.KEY + '-mine') || 'null'); return m && m.week === this.weekKey() ? m : null; } catch (e) { return null; } },

  async send() {
    const txt = document.getElementById('idea-text'), name = document.getElementById('idea-name'), msg = document.getElementById('idea-msg');
    const idea = txt.value.trim().slice(0, this.MAX), nick = name.value.trim().slice(0, 20);
    if (!this.open() || this.sentThisWeek()) return;
    if (idea.length < 5) { msg.textContent = 'Type a little more about your idea first!'; return; }
    const body = new URLSearchParams();
    body.append(this.ideaEntry, idea);
    if (this.nameEntry) body.append(this.nameEntry, nick || '(no name)');
    for (const k in this.extra || {}) body.append(k, this.extra[k]);
    msg.textContent = 'Sending...';
    try {
      await fetch(this.formUrl, { method: 'POST', mode: 'no-cors', body });   // Google Forms takes it without a reply
      try { localStorage.setItem(this.KEY, this.weekKey()); localStorage.setItem(this.KEY + '-mine', JSON.stringify({ week: this.weekKey(), idea, by: nick })); } catch (e) { /* private window: fine */ }
      txt.value = ''; Sfx.play('bigshard'); this.show();
    } catch (e) { msg.textContent = 'Could not send. Check your internet and try again.'; }
  },
};

// winners get their prize as soon as the game opens (not only when they open Idea of the Week)
setTimeout(() => { try { IDEAS.claimPrize(); } catch (e) { /* ignore */ } }, 2500);
