// ADMIN ANNOUNCEMENTS: the game maker (Oliver) can send a message that pops up on EVERYONE's screen.
// Only the real admin can send one: the message is signed with a secret key that only unlocks with the
// announcement password, and every game checks the signature before showing it (so nobody can fake one).
const Announce = {
  TOPIC: 'hallowheads7/announce1',
  PUB: {"kty":"EC","x":"MSdzUSn1Szif4izJGbiEKuA9rHJRu1362lQr33AQPiw","y":"9emdGmWAPnDRjDu8VTbnXdTSPXWvL_Glp1dy4er62C8","crv":"P-256"},
  SALT: 'IEtyhhQSVnEJ6Yig+T81JQ==', IV: 'CWGDVu+HmpSH+DF1', ENC: 'WrZL7gAz3yhLNDBU3tR6pFEoBqa3F2aW+nXGZ/G6dzjD0B47QrtGGoDQS83tsY/4/r1aXAV2/3u7fmsh6BNLp3VyilqDn46pYoSBI6AcwhvnBJ9eICko51cmmxYNV1gvCRJH/C6QP8AthpQX3ONtmf8WvHcIoa6ZUbdK5FqtnPkw2232wuVYtxDQ5GM3whaRpoZggUH5hNJggYAlYsF5tOX+HIgmclMfYpPpmNUItWcOwXhUUT1rShEV63O5XlM8',
  key: null,
  b64(s) { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); },
  GIFT_TOPIC: 'hallowheads7/admingift1',
  start() {
    if (this.on || typeof Bus === 'undefined' || !window.crypto || !crypto.subtle) return; this.on = true;
    Bus.sub(this.TOPIC, (m) => this.got(m));
    Bus.sub(this.GIFT_TOPIC, (m) => this.gotGift(m));
  },
  async verify(m) {
    try {
      const k = await crypto.subtle.importKey('jwk', this.PUB, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, this.b64(m.sig), new TextEncoder().encode(m.at + '|' + m.text));
    } catch (e) { return false; }
  },
  async got(m) {
    if (!m || typeof m.text !== 'string' || !m.sig || !m.at) return;
    if (!(await this.verify(m))) return;   // a fake: ignore it
    this.last = m;
    const scr = document.getElementById('screen-admin'); if (scr && !scr.classList.contains('hidden')) this.renderPanel();
    if (!m.text || Date.now() - m.at > 3 * 86400000) return;   // cleared, or older than 3 days
    if (Save.data.annSeen === m.at) return;   // already seen it
    this.show(m);
  },
  show(m) {
    const b = document.getElementById('ann-banner'); if (!b) return;
    b.querySelector('.ann-text').textContent = m.text;
    b.classList.remove('hidden'); try { Sfx.play('gate'); } catch (e) { /* */ }
    b.querySelector('.ann-ok').onclick = () => { b.classList.add('hidden'); if (!m.gift) { Save.data.annSeen = m.at; Save.write(); } };
  },
  // ---------- the admin panel ----------
  open() {
    if (!Save.data.isAdmin) return;
    this.start(); UI.show('admin'); this.renderPanel();
    if (Save.data.annPw && !this.key) this.unlock(Save.data.annPw, true);
    const srs = document.getElementById('adm-sr');
    if (!srs.options.length) srs.innerHTML = HEADS.filter((h) => h.set === 'skullrun').map((h) => `<option value="${h.id}">${h.name}${h.rarity ? ' (' + h.rarity + ')' : ''}</option>`).join('');
    const sel = document.getElementById('adm-skin');
    if (!sel.options.length) {   // EVERY skin in the game can be gifted, grouped by set (exclusives first)
      const sets = [['gift', '⭐ Exclusive Gifts'], ['mprank', '🏆 Multiplayer Rank Skins'], ['streak', '🔥 Streak Skins'], ...HEAD_SETS.filter((s) => !['gift', 'mprank', 'streak'].includes(s.id)).map((s) => [s.id, s.name])];
      const used = new Set(), html = [];
      for (const [id, name] of sets) { const list = HEADS.filter((h) => h.set === id && h.id !== 'mask'); if (!list.length) continue; list.forEach((h) => used.add(h.id)); html.push(`<optgroup label="${name}">${list.map((h) => `<option value="${h.id}">${h.name}</option>`).join('')}</optgroup>`); }
      const rest = HEADS.filter((h) => !used.has(h.id) && h.id !== 'mask'); if (rest.length) html.push(`<optgroup label="Other skins">${rest.map((h) => `<option value="${h.id}">${h.name}</option>`).join('')}</optgroup>`);
      sel.innerHTML = html.join('');
    }
  },
  renderPanel() {
    const locked = !this.key;
    document.getElementById('adm-lock').classList.toggle('hidden', !locked);
    document.getElementById('adm-send').classList.toggle('hidden', locked);
    const L = this.last;
    document.getElementById('adm-last').textContent = L && L.text ? `Showing now: "${L.text}" (sent ${new Date(L.at).toLocaleString()})` : 'No announcement is showing right now.';
  },
  async unlock(pw, quiet) {
    const msg = document.getElementById('adm-msg') || { textContent: '' };
    try {
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pw).trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
      const aes = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: this.b64(this.SALT), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: this.b64(this.IV) }, aes, this.b64(this.ENC));
      this.key = await crypto.subtle.importKey('jwk', JSON.parse(new TextDecoder().decode(raw)), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
      Save.data.annPw = String(pw).trim().toLowerCase(); Save.write();
      msg.textContent = quiet ? '' : 'Unlocked! Type your announcement.';
    } catch (e) { this.key = null; if (!quiet) msg.textContent = 'Wrong announcement password.'; }
    this.renderPanel();
  },
  // ---------- GIFTS: the admin gives tokens or a skin to everyone online (or one friend code) ----------
  async sign(s) { return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, this.key, new TextEncoder().encode(s))))); },
  async gift(kind) {
    const msg = document.getElementById('adm-msg');
    if (!this.key) { msg.textContent = 'Unlock first.'; return; }
    const to = document.getElementById('adm-to').value.trim().toUpperCase();
    if (to && !/^HH-[A-Z0-9]{4,8}$/.test(to)) { msg.textContent = 'That friend code doesn\'t look right (it starts with HH-). Leave it empty to give to EVERYONE online.'; return; }
    const p = { kind, to: to || 'all', at: Date.now() };
    if (kind === 'tokens') { p.n = Math.max(1, Math.min(100000, Math.floor(+document.getElementById('adm-tokens').value || 0))); if (!+document.getElementById('adm-tokens').value) { msg.textContent = 'Type how many tokens.'; return; } }
    else if (kind === 'srall') { /* every Skull Run skin */ }
    else { p.skin = document.getElementById(kind === 'sr' ? 'adm-sr' : 'adm-skin').value; p.kind = 'skin'; if (!HEADS.some((h) => h.id === p.skin)) { msg.textContent = 'Pick a skin.'; return; } }
    const body = JSON.stringify(p), m = { body, sig: await this.sign(body) };
    Bus.pub(this.GIFT_TOPIC, m);
    msg.textContent = `🎁 Sent ${kind === 'tokens' ? p.n.toLocaleString() + ' tokens' : kind === 'srall' ? 'ALL the Skull Run skins' : 'the ' + HEADS.find((h) => h.id === p.skin).name + ' skin'} to ${to ? to : 'EVERYONE online right now'}!`;
  },
  async gotGift(m) {
    if (!m || typeof m.body !== 'string' || !m.sig) return;
    try {
      const k = await crypto.subtle.importKey('jwk', this.PUB, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, this.b64(m.sig), new TextEncoder().encode(m.body)))) return;   // fake: ignore
    } catch (e) { return; }
    let p; try { p = JSON.parse(m.body); } catch (e) { return; }
    if (Math.abs(Date.now() - p.at) > 10 * 60000) return;   // only gifts from the last few minutes (an old one can't be sent again later)
    if (p.to !== 'all' && p.to !== Friends.code()) return;
    const d = Save.data; d.adminGifts = d.adminGifts || []; if (d.adminGifts.includes(p.at)) return;
    d.adminGifts.push(p.at); if (d.adminGifts.length > 50) d.adminGifts.shift();
    let text = '';
    if (p.kind === 'tokens') { const n = Math.max(1, Math.min(100000, Math.floor(+p.n || 0))); d.shards += n; text = `🎁 The game maker gave you ${n.toLocaleString()} tokens!`; }
    else if (p.kind === 'srall') { const all = HEADS.filter((h) => h.set === 'skullrun'); d.srGifted = d.srGifted || []; for (const h of all) { if (!d.owned.includes(h.id)) d.owned.push(h.id); if (!d.srGifted.includes(h.id)) d.srGifted.push(h.id); if (d.sold) delete d.sold[h.id]; } text = `🎁 The game maker gave you ALL ${all.length} Skull Run skins! Go equip them in the Heads Shop.`; }
    else if (p.kind === 'skin') { const h = HEADS.find((x) => x.id === p.skin); if (!h) return; if (!d.owned.includes(h.id)) d.owned.push(h.id); if (d.sold) delete d.sold[h.id]; if (h.set === 'skullrun') { d.srGifted = d.srGifted || []; if (!d.srGifted.includes(h.id)) d.srGifted.push(h.id); } text = `🎁 The game maker gave you the ${h.name} skin! Go equip it in the Heads Shop.`; }
    Save.write(); try { UI.refreshMenu(); } catch (e) { /* */ }
    this.show({ text, at: p.at, gift: true });
  },
  async tryCode(pw) {   // is this the announcement password? (checked by actually unlocking the secret key)
    if (!window.crypto || !crypto.subtle) return false;
    const before = this.key, savedPw = Save.data.annPw; this.key = null;
    await this.unlock(pw, true);
    if (this.key) return true;
    this.key = before; if (savedPw) Save.data.annPw = savedPw; return false;
  },
  async send(text) {
    const msg = document.getElementById('adm-msg');
    if (!this.key) { msg.textContent = 'Unlock first.'; return; }
    text = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    const at = Date.now(), sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, this.key, new TextEncoder().encode(at + '|' + text)));
    const m = { text, at, sig: btoa(String.fromCharCode(...sig)) };
    Bus.pub(this.TOPIC, m, true);   // kept on the servers, so people who open the game later still see it
    this.last = m; Save.data.annSeen = at; Save.write();
    msg.textContent = text ? '📢 Sent to everyone!' : 'Announcement cleared.';
    document.getElementById('adm-text').value = ''; this.renderPanel();
  },
};
