// WANT YOUR OWN BOSS? Anyone can design a boss: give it a name, build how it looks, and write ideas
// for its attacks. It uses the SAME system as Idea of the Week (it goes to Oliver's Google Form), and
// EVERYONE can see all the boss ideas on the board. You can send as many as you want (1 every 2 minutes).
// Photos: a photo you add stays on YOUR device only (it is never uploaded or shown to anyone else),
// because photos of real people should only go in the game with that person's OK. Want a real photo
// boss like Jeffery or Calvin? Show it to Oliver in person, with the person's OK.
const BOSS_IDEAS = {
  TAG: '[BOSS]', KEY: 'hallowheads-bossideas', WAIT: 120000,
  COLORS: ['#e0202a', '#ff8a1a', '#ffd23a', '#3ac84a', '#2a8aff', '#8a4aff', '#ff6ac0', '#1a1a20', '#f4f4f4', '#8a5a2a'],
  mine() { try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); } catch (e) { return []; } },
  saveMine(list) { try { localStorage.setItem(this.KEY, JSON.stringify(list.slice(-30))); } catch (e) { /* photo too big or private window */ } },
  pack(b) { return `${this.TAG} ${b.name} || ${b.head} || ${b.color} || ${b.attacks.join(' ;; ')}`; },
  unpack(text, by) {
    if (!text || !text.startsWith(this.TAG)) return null;
    const [name, head, color, atk] = text.slice(this.TAG.length).split('||').map((x) => (x || '').trim());
    if (!name) return null;
    return { name: name.slice(0, 24), head: HEADS.some((h) => h.id === head) ? head : 'mask', color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#8a4aff', attacks: (atk || '').split(';;').map((a) => a.trim().slice(0, 80)).filter(Boolean).slice(0, 3), by: (by || '').trim().slice(0, 20) };
  },
  open() {
    UI.show('bossideas');
    const el = (id) => document.getElementById(id);
    const sel = el('bi-head');
    if (!sel.options.length) {
      for (const h of HEADS) if (!h.pocket) { const o = document.createElement('option'); o.value = h.id; o.textContent = h.name; sel.appendChild(o); }
      const cols = el('bi-colors');
      this.COLORS.forEach((c, i) => { const b = document.createElement('button'); b.className = 'bi-color' + (i === 6 ? ' on' : ''); b.style.background = c; b.dataset.c = c; b.onclick = () => { cols.querySelectorAll('.bi-color').forEach((x) => x.classList.remove('on')); b.classList.add('on'); this.preview(); }; cols.appendChild(b); });
      sel.onchange = () => this.preview();
      for (const id of ['bi-name', 'bi-a1', 'bi-a2', 'bi-a3', 'bi-by']) el(id).addEventListener('keydown', (e) => e.stopPropagation());   // typing never moves the player
      el('bi-photo').onchange = (e) => this.photo(e.target.files && e.target.files[0]);
    }
    el('bi-msg').textContent = 'Everyone can see the bosses on the board. Your photo stays on your device only.';
    this.preview(); this.load();
  },
  look() { const on = document.querySelector('#bi-colors .bi-color.on'); return { head: document.getElementById('bi-head').value || 'mask', color: on ? on.dataset.c : '#ff6ac0' }; },
  preview() { const L = this.look(); this.drawBoss(document.getElementById('bi-preview'), L.head, L.color, this.photoData); },
  photo(file) {   // shrink the photo and keep it ONLY on this device
    if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), s = Math.min(img.width, img.height); x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 96, 96); this.photoData = c.toDataURL('image/jpeg', 0.7); URL.revokeObjectURL(url); this.preview(); };
    img.src = url;
  },
  // a boss card picture: the chosen head on a big round body in the chosen color (or your private photo)
  drawBoss(cv, head, color, photo) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(W / 2, H - 8, W * 0.32, 6, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = color; c.beginPath(); c.ellipse(W / 2, H * 0.72, W * 0.3, H * 0.24, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(W / 2 - W * 0.1, H * 0.64, W * 0.1, H * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffd23a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(W / 2 + s * W * 0.2, H * 0.52); c.lineTo(W / 2 + s * W * 0.34, H * 0.4); c.lineTo(W / 2 + s * W * 0.3, H * 0.58); c.fill(); }   // boss spikes
    if (photo) { const im = new Image(); im.onload = () => { c.save(); c.beginPath(); c.arc(W / 2, H * 0.34, W * 0.22, 0, Math.PI * 2); c.clip(); c.drawImage(im, W / 2 - W * 0.22, H * 0.34 - W * 0.22, W * 0.44, W * 0.44); c.restore(); }; im.src = photo; return; }
    c.save(); c.translate(W / 2, H * 0.36); c.scale(W / 34, W / 34); drawHead(c, head, 0, {}); c.restore();
  },
  async send() {
    const el = (id) => document.getElementById(id), msg = el('bi-msg');
    const name = el('bi-name').value.trim().slice(0, 24), by = el('bi-by').value.trim().slice(0, 20);
    const attacks = ['bi-a1', 'bi-a2', 'bi-a3'].map((i) => el(i).value.replace(/\|\||;;/g, ' ').trim().slice(0, 80)).filter(Boolean);
    if (name.length < 2) { msg.textContent = 'Give your boss a name first!'; return; }
    if (!attacks.length) { msg.textContent = 'Write at least one attack idea!'; return; }
    if (!IDEAS.okay(name) || !IDEAS.okay(by) || !attacks.every((a) => IDEAS.okay(a))) { msg.textContent = 'Keep it friendly: no rude words, links or numbers.'; return; }
    const mine = this.mine(), last = mine.length ? mine[mine.length - 1].at || 0 : 0;
    if (Date.now() - last < this.WAIT) { msg.textContent = `You just sent one! Wait ${Math.ceil((this.WAIT - (Date.now() - last)) / 1000)} seconds and send another.`; return; }
    const L = this.look(), b = { name: name.replace(/\|/g, ''), head: L.head, color: L.color, attacks };
    const body = new URLSearchParams(); body.append(IDEAS.ideaEntry, this.pack(b)); body.append(IDEAS.nameEntry, by || '(no name)'); for (const k in IDEAS.extra || {}) body.append(k, IDEAS.extra[k]);
    msg.textContent = 'Sending...';
    try {
      await fetch(IDEAS.formUrl, { method: 'POST', mode: 'no-cors', body });
      mine.push(Object.assign({ by, at: Date.now(), photo: this.photoData || null }, b)); this.saveMine(mine);
      for (const i of ['bi-name', 'bi-a1', 'bi-a2', 'bi-a3']) el(i).value = '';
      this.photoData = null; el('bi-photo').value = ''; this.preview();
      Sfx.play('bigshard'); msg.textContent = '🎉 Sent! Your boss is on the board. Want to make another one?';
      this.load();
    } catch (e) { msg.textContent = 'Could not send. Check your internet and try again.'; }
  },
  async load() {
    const list = document.getElementById('bi-list'); list.innerHTML = '<p class="sub">Loading everyone\'s bosses...</p>';
    let all = [];
    try {
      const res = await fetch(IDEAS.listUrl + (IDEAS.listUrl.includes('?') ? '&' : '?') + 't=' + Date.now());
      const rows = IDEAS.parseCSV(await res.text()).filter((r) => r.some((x) => x.trim()));
      const head = (rows.shift() || []).map((h) => h.toLowerCase());
      const col = (w, f) => { const i = head.findIndex((h) => h.includes(w)); return i >= 0 ? i : f; };
      const ii = col('idea', 1), ni = col('name', 2);
      for (const r of rows.reverse()) { const b = this.unpack((r[ii] || '').trim(), r[ni]); if (b && IDEAS.okay(b.name) && IDEAS.okay(b.by) && b.attacks.every((a) => IDEAS.okay(a))) all.push(b); }
    } catch (e) { /* offline: show your own */ }
    const mine = this.mine().slice().reverse();
    for (const m of mine) if (!all.some((b) => b.name === m.name && b.attacks.join() === m.attacks.join())) all.unshift(Object.assign({}, m, { you: true }));
    else { const b = all.find((x) => x.name === m.name && x.attacks.join() === m.attacks.join()); b.you = true; b.photo = m.photo; }
    all = all.slice(0, 80);
    list.innerHTML = '';
    if (!all.length) { list.innerHTML = '<p class="sub">No bosses yet. Be the first!</p>'; return; }
    for (const b of all) {
      const card = document.createElement('div'); card.className = 'bi-card' + (b.you ? ' you' : '');
      const cv = document.createElement('canvas'); cv.width = 90; cv.height = 90; card.appendChild(cv);
      const info = document.createElement('div');
      const h = document.createElement('b'); h.textContent = b.name; info.appendChild(h);
      const by = document.createElement('small'); by.textContent = (b.by ? 'by ' + b.by : '') + (b.you ? ' (you)' : ''); info.appendChild(by);
      const ul = document.createElement('ul'); for (const a of b.attacks) { const li = document.createElement('li'); li.textContent = a; ul.appendChild(li); } info.appendChild(ul);
      card.appendChild(info); list.appendChild(card);
      this.drawBoss(cv, b.head, b.color, b.you ? b.photo : null);
    }
  },
};
