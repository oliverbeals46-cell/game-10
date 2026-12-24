// WANT YOUR OWN BOSS? Anyone can design a boss: give it a name, build how it looks, and write ideas
// for its attacks. It uses the SAME system as Idea of the Week (it goes to Oliver's Google Form), and
// EVERYONE can see all the boss ideas on the board. You can send as many as you want (1 every 2 minutes).
// Photos: a photo you add stays on YOUR device only (it is never uploaded or shown to anyone else),
// because photos of real people should only go in the game with that person's OK. Want a real photo
// boss like Jeffery or Calvin? Show it to Oliver in person, with the person's OK.
const BOSS_IDEAS = {
  MASK_PRICE: 2500,   // making a photo mask costs tokens (sending a boss idea is free)
  TAG: '[BOSS]', KEY: 'hallowheads-bossideas', WAIT: 120000,
  COLORS: ['#e0202a', '#ff8a1a', '#ffd23a', '#3ac84a', '#2a8aff', '#8a4aff', '#ff6ac0', '#1a1a20', '#f4f4f4', '#8a5a2a'],
  // FACE BUILDER: a cartoon of YOU (or anyone) without a photo
  FACE: {
    skin: ['#ffe0c8', '#f2c8a0', '#d8a070', '#b07848', '#7a4a28', '#4a2c18'],
    hair: ['short', 'long', 'curly', 'spiky', 'buzz', 'bald'],
    hairCol: ['#1a1410', '#5a3a1a', '#a8703a', '#e8c070', '#c8402a', '#e8e8e8', '#4a8aff', '#ff6ac0'],
    eyes: ['#3a2a1a', '#2a6ad8', '#3a8a4a', '#8a6a3a'],
    glasses: ['none', 'round', 'shades'],
    hat: ['none', 'cap', 'beanie', 'crown'],
  },
  face: [1, 0, 0, 0, 0, 0],   // skin, hair, hair color, eyes, glasses, hat
  faceCode(f = this.face) { return 'face:' + f.join('.'); },
  parseFace(code) { const p = String(code).slice(5).split('.').map((x) => parseInt(x, 10)); const K = ['skin', 'hair', 'hairCol', 'eyes', 'glasses', 'hat']; return p.length === 6 && p.every((v, i) => v >= 0 && v < this.FACE[K[i]].length) ? p : null; },
  drawFace(c, f) {
    const F = this.FACE, skin = F.skin[f[0]], hs = F.hair[f[1]], hc = F.hairCol[f[2]], ec = F.eyes[f[3]];
    if (hs === 'long') { c.fillStyle = hc; c.beginPath(); c.ellipse(0, 4, 15, 18, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = skin; c.beginPath(); c.ellipse(0, 0, 12, 13, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(-12, 1, 2.5, 3.5, 0, 0, Math.PI * 2); c.ellipse(12, 1, 2.5, 3.5, 0, 0, Math.PI * 2); c.fill();   // ears
    c.fillStyle = hc;
    if (hs === 'short' || hs === 'long') { c.beginPath(); c.ellipse(0, -8, 12.5, 7, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(-12.5, -8, 25, 3); }
    if (hs === 'curly') for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-11 + i * 3.2, -10 + Math.sin(i * 1.7) * 1.5, 3.6, 0, Math.PI * 2); c.fill(); }
    if (hs === 'spiky') { c.beginPath(); c.moveTo(-12, -6); for (let i = 0; i <= 6; i++) { c.lineTo(-12 + i * 4, i % 2 ? -18 : -8); } c.lineTo(12, -6); c.fill(); }
    if (hs === 'buzz') { c.globalAlpha = 0.6; c.beginPath(); c.ellipse(0, -7, 12, 6.5, 0, Math.PI, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-4.5, 0, 3, 3.2, 0, 0, Math.PI * 2); c.ellipse(4.5, 0, 3, 3.2, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = ec; c.beginPath(); c.arc(-4.3, 0.4, 1.8, 0, Math.PI * 2); c.arc(4.7, 0.4, 1.8, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(-4.3, 0.4, 0.8, 0, Math.PI * 2); c.arc(4.7, 0.4, 0.8, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7a3a2a'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 5, 3.5, 0.2, Math.PI - 0.2); c.stroke();   // smile
    const g = F.glasses[f[4]];
    if (g === 'round') { c.strokeStyle = '#1a1a1a'; c.lineWidth = 1.1; c.beginPath(); c.arc(-4.5, 0, 3.8, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(4.5, 0, 3.8, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(-0.7, 0); c.lineTo(0.7, 0); c.stroke(); }
    if (g === 'shades') { c.fillStyle = '#0c0c10'; c.fillRect(-9, -2.5, 7.5, 4.5); c.fillRect(1.5, -2.5, 7.5, 4.5); c.fillRect(-1.5, -1.5, 3, 1.2); }
    const h = F.hat[f[5]];
    if (h === 'cap') { c.fillStyle = '#d82a2a'; c.beginPath(); c.ellipse(0, -9, 12.5, 7, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(0, -10, 17, 3); }
    if (h === 'beanie') { c.fillStyle = '#2a6ad8'; c.beginPath(); c.ellipse(0, -9, 12.5, 9, 0, Math.PI, Math.PI * 2); c.fill(); c.fillRect(-12.5, -10, 25, 4); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -19, 3, 0, Math.PI * 2); c.fill(); }
    if (h === 'crown') { c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(-10, -9); c.lineTo(-10, -19); c.lineTo(-5, -13); c.lineTo(0, -21); c.lineTo(5, -13); c.lineTo(10, -19); c.lineTo(10, -9); c.fill(); }
  },
  buildFaceUI() {
    const box = document.getElementById('bi-face'); if (box.dataset.ok) return; box.dataset.ok = '1';
    const K = [['skin', 'Skin'], ['hair', 'Hair'], ['hairCol', 'Hair color'], ['eyes', 'Eyes'], ['glasses', 'Glasses'], ['hat', 'Hat']];
    K.forEach(([k, label], idx) => {
      const row = document.createElement('div'); row.className = 'bi-row'; row.innerHTML = `<span>${label}:</span>`;
      this.FACE[k].forEach((v, i) => {
        const b = document.createElement('button'); b.className = 'bi-opt' + (this.face[idx] === i ? ' on' : '');
        if (v[0] === '#') { b.style.background = v; b.classList.add('bi-color'); } else b.textContent = v;
        b.onclick = () => { this.face[idx] = i; row.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); this.preview(); };
        row.appendChild(b);
      });
      box.appendChild(row);
    });
  },
  mine() { try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); } catch (e) { return []; } },
  saveMine(list) { try { localStorage.setItem(this.KEY, JSON.stringify(list.slice(-30))); } catch (e) { /* photo too big or private window */ } },
  acc: [],   // accessories picked for the boss / photo mask (up to 4)
  pack(b) { return `${this.TAG} ${b.name} || ${b.head} || ${b.color} || ${b.attacks.join(' ;; ')} || ${(b.acc || []).join(',')}`; },
  unpack(text, by) {
    if (!text || !text.startsWith(this.TAG)) return null;
    const [name, head, color, atk, acc] = text.slice(this.TAG.length).split('||').map((x) => (x || '').trim());
    if (!name) return null;
    return { name: name.slice(0, 24), head: HEADS.some((h) => h.id === head) || (head.startsWith('face:') && this.parseFace(head)) ? head : 'mask', color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#8a4aff', attacks: (atk || '').split(';;').map((a) => a.trim().slice(0, 80)).filter(Boolean).slice(0, 3), acc: (acc || '').split(',').filter((a) => ACCESSORIES.some(([k]) => k === a)).slice(0, 4), by: (by || '').trim().slice(0, 20) };
  },
  open() {
    UI.show('bossideas');
    const el = (id) => document.getElementById(id);
    const sel = el('bi-head');
    if (!sel.options.length) {
      for (const h of HEADS) if (!h.pocket) { const o = document.createElement('option'); o.value = h.id; o.textContent = h.name; sel.appendChild(o); }
      const cols = el('bi-colors');
      this.COLORS.forEach((c, i) => { const b = document.createElement('button'); b.className = 'bi-color' + (i === 6 ? ' on' : ''); b.style.background = c; b.dataset.c = c; b.onclick = () => { cols.querySelectorAll('.bi-color').forEach((x) => x.classList.remove('on')); b.classList.add('on'); this.preview(); }; cols.appendChild(b); });
      { const o = document.createElement('option'); o.value = 'FACE'; o.textContent = '🧑 Make a cartoon face (like you!)'; sel.insertBefore(o, sel.firstChild); sel.value = 'FACE'; }
      sel.onchange = () => { document.getElementById('bi-face').classList.toggle('hidden', sel.value !== 'FACE'); this.preview(); };
      this.buildFaceUI();
      const ab = el('bi-acc');   // accessory buttons (for both the boss and the photo mask)
      for (const [k, label] of ACCESSORIES) {
        const b = document.createElement('button'); b.className = 'bi-opt'; b.textContent = label;
        b.onclick = () => { const i = this.acc.indexOf(k); if (i >= 0) this.acc.splice(i, 1); else { if (this.acc.length >= 4) this.acc.shift(); this.acc.push(k); } ab.querySelectorAll('button').forEach((x, j) => x.classList.toggle('on', this.acc.includes(ACCESSORIES[j][0]))); this.preview(); };
        ab.appendChild(b);
      }
      for (const id of ['bi-name', 'bi-a1', 'bi-a2', 'bi-a3', 'bi-by']) el(id).addEventListener('keydown', (e) => e.stopPropagation());   // typing never moves the player
      el('bi-photo').onchange = (e) => this.photo(e.target.files && e.target.files[0]);
    }
    el('bi-msg').textContent = 'Everyone can see the bosses on the board. Your photo stays on your device only.';
    this.preview(); this.load();
  },
  look() { const on = document.querySelector('#bi-colors .bi-color.on'), v = document.getElementById('bi-head').value || 'mask'; return { head: v === 'FACE' ? this.faceCode() : v, color: on ? on.dataset.c : '#ff6ac0' }; },
  preview() { const L = this.look(); this.drawBoss(document.getElementById('bi-preview'), L.head, L.color, this.photoData, this.acc); },
  // turn the photo into a mask you can wear (only on this device)
  makeMask() {
    const msg = document.getElementById('bi-msg');
    if (!this.photoData) { msg.textContent = 'Pick a photo first (📷 Add photo).'; return; }
    const d = Save.data; d.custom = Array.isArray(d.custom) ? d.custom : [];
    const masks = d.custom.filter((c) => c.photo);
    if (masks.length >= 6) { msg.textContent = 'You can have 6 photo masks. Give one up in Reset to make room.'; return; }
    if (!d.superCode && d.shards < this.MASK_PRICE) { msg.textContent = `A photo mask costs ${this.MASK_PRICE.toLocaleString()} tokens. You have ${d.shards.toLocaleString()}.`; Sfx.play('deny'); return; }
    if (!d.superCode) d.shards -= this.MASK_PRICE;
    const nm = (document.getElementById('bi-name').value.trim() || 'My Photo Mask').slice(0, 20);
    const m = { id: 'pm_' + Date.now().toString(36), name: nm, photo: this.photoData, acc: this.acc.slice() };
    d.custom.push(m); d.owned.push(m.id); d.equipped = m.id; d.gotAt = d.gotAt || {}; d.gotAt[m.id] = Date.now();
    Save.write(); UI.refreshMenu(); if (Game.makeDummy) Game.menuDummy = Game.makeDummy(m.id);
    Sfx.play('buy'); msg.textContent = `🎭 "${nm}" is now a mask (${this.MASK_PRICE.toLocaleString()} tokens), and you're wearing it! Only YOU can see it. Find it in the Heads Shop.`;
  },
  photo(file) {   // shrink the photo and keep it ONLY on this device
    if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), s = Math.min(img.width, img.height); x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 96, 96); this.photoData = c.toDataURL('image/jpeg', 0.7); URL.revokeObjectURL(url); this.preview(); };
    img.src = url;
  },
  // a boss card picture: the chosen head on a big round body in the chosen color (or your private photo)
  drawBoss(cv, head, color, photo, acc) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(W / 2, H - 8, W * 0.32, 6, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = color; c.beginPath(); c.ellipse(W / 2, H * 0.72, W * 0.3, H * 0.24, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(W / 2 - W * 0.1, H * 0.64, W * 0.1, H * 0.07, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffd23a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(W / 2 + s * W * 0.2, H * 0.52); c.lineTo(W / 2 + s * W * 0.34, H * 0.4); c.lineTo(W / 2 + s * W * 0.3, H * 0.58); c.fill(); }   // boss spikes
    const accOn = () => { c.save(); c.translate(W / 2, H * 0.4); c.scale(W / 40, W / 40); drawAccessories(c, acc, false); c.restore(); };
    if (photo) { const im = new Image(); im.onload = () => { const r = W * 12 / 40; c.save(); c.beginPath(); c.arc(W / 2, H * 0.4, r, 0, Math.PI * 2); c.clip(); c.drawImage(im, W / 2 - r, H * 0.4 - r, r * 2, r * 2); c.restore(); accOn(); }; im.src = photo; return; }
    c.save(); c.translate(W / 2, H * 0.4); c.scale(W / 40, W / 40);
    const f = String(head).startsWith('face:') && this.parseFace(head); if (f) { c.translate(0, 2); c.scale(0.7, 0.7); this.drawFace(c, f); } else drawHead(c, head, 0, {});
    c.restore(); accOn();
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
    const L = this.look(), b = { name: name.replace(/\|/g, ''), head: L.head, color: L.color, attacks, acc: this.acc.slice() };
    const body = new URLSearchParams(); body.append(IDEAS.ideaEntry, this.pack(b)); body.append(IDEAS.nameEntry, by || '(no name)'); for (const k in IDEAS.extra || {}) body.append(k, IDEAS.extra[k]);
    msg.textContent = 'Sending...';
    try {
      await fetch(IDEAS.formUrl, { method: 'POST', mode: 'no-cors', body });
      mine.push(Object.assign({ by, at: Date.now(), photo: this.photoData || null }, b)); this.saveMine(mine);
      for (const i of ['bi-name', 'bi-a1', 'bi-a2', 'bi-a3']) el(i).value = '';
      this.photoData = null; el('bi-photo').value = ''; this.preview();
      try { IDEAS.claimPrize(); } catch (e) { /* ignore */ } Sfx.play('bigshard'); msg.textContent = '🎉 Sent! Your boss is on the board. Want to make another one?';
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
      this.drawBoss(cv, b.head, b.color, b.you ? b.photo : null, b.acc);
    }
  },
};
