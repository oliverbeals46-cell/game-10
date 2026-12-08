// IDEA OF THE WEEK
// Players type an idea for the game and send it. Ideas go to YOUR Google Form, so only you can read
// them (in the form's Responses tab / Google Sheet). Nothing players type is ever shown in the game:
// only the winner you pick below.
//
// Every week starts on Monday. Each player can send one idea per week, and the box opens again
// every Monday. To crown a winner, fill in WINNER with this week's Monday date (like '2026-12-07').
// When a new week starts, the old winner disappears by itself.
const IDEAS = {
  // 1) Your Google Form's link, ending in /formResponse (see README: "Idea of the Week").
  formUrl: '',
  // 2) The ID of the form's question boxes (from a pre-filled link), like 'entry.123456789'.
  ideaEntry: '',
  nameEntry: '',
  // 3) This week's winner.
  WINNER: { week: '', idea: '', by: '' },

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
    const w = this.WINNER, box = document.getElementById('idea-winner');
    if (w.week === this.weekKey() && w.idea) {
      box.innerHTML = '';
      const q = document.createElement('p'); q.className = 'idea-quote'; q.textContent = `"${w.idea}"`;
      const by = document.createElement('p'); by.className = 'sub'; by.textContent = w.by ? `by ${w.by}` : '';
      box.append(q, by);
    } else box.innerHTML = '<p class="sub">No winner picked yet this week. Send your idea!</p>';
    const txt = document.getElementById('idea-text'), name = document.getElementById('idea-name'), msg = document.getElementById('idea-msg'), btn = document.getElementById('idea-send');
    const d = this.daysLeft();
    const again = `You can send a new idea in ${d} day${d === 1 ? '' : 's'} (every Monday).`;
    let lock = '';
    if (!this.open()) lock = 'The idea box opens soon!';
    else if (this.sentThisWeek()) lock = 'Thanks! Your idea for this week was sent. ' + again;
    txt.disabled = name.disabled = btn.disabled = !!lock;
    msg.textContent = lock || `One idea per week. ${d} day${d === 1 ? '' : 's'} left this week.`;
    if (!txt.dataset.bound) {
      txt.dataset.bound = '1';
      for (const el of [txt, name]) el.addEventListener('keydown', (e) => e.stopPropagation());   // typing never moves the player
      txt.addEventListener('input', () => { document.getElementById('idea-count').textContent = `${txt.value.length} / ${this.MAX}`; });
    }
    document.getElementById('idea-count').textContent = `${txt.value.length} / ${this.MAX}`;
  },

  async send() {
    const txt = document.getElementById('idea-text'), name = document.getElementById('idea-name'), msg = document.getElementById('idea-msg');
    const idea = txt.value.trim().slice(0, this.MAX), nick = name.value.trim().slice(0, 20);
    if (!this.open() || this.sentThisWeek()) return;
    if (idea.length < 5) { msg.textContent = 'Type a little more about your idea first!'; return; }
    const body = new URLSearchParams();
    body.append(this.ideaEntry, idea);
    if (this.nameEntry) body.append(this.nameEntry, nick || '(no name)');
    msg.textContent = 'Sending...';
    try {
      await fetch(this.formUrl, { method: 'POST', mode: 'no-cors', body });   // Google Forms takes it without a reply
      try { localStorage.setItem(this.KEY, this.weekKey()); } catch (e) { /* private window: fine */ }
      txt.value = ''; Sfx.play('bigshard'); this.show();
    } catch (e) { msg.textContent = 'Could not send. Check your internet and try again.'; }
  },
};
