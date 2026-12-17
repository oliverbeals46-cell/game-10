// PRIVATE MODE. The admin can lock the game for everyone (and open it again) from the Admin Panel.
// The switch is a SIGNED message on the game server (like announcements), so nobody can fake it.
// Saves are NEVER touched: when the game goes public again, everyone keeps all their stuff.
var GAME_PRIVATE = false;   // (old switch: the Admin Panel button is used now)
var LOCK_HASH = '2ef0268ba79e79acdde8f6d036bb094d6ee98a744e42611579b13ce8023bdde7';
var PrivateMode = {
  TOPIC: 'hallowheads7/private1',
  at: 0, on: false, el: null,
  owner() {
    try { if (localStorage.getItem('hh_owner') === LOCK_HASH) return true; } catch (e) { /* ignore */ }
    try { return !!(Save.data && Save.data.isAdmin); } catch (e) { return false; }
  },
  apply() {
    if (this.on && !this.owner()) this.lock(); else this.unlockScreen();
    try { const s = document.getElementById('adm-priv-state'); if (s) s.textContent = this.on ? '🔒 The game is PRIVATE right now (only you can play).' : '🔓 The game is PUBLIC right now (everyone can play).'; } catch (e) { /* ignore */ }
  },
  lock() {
    if (this.el && this.el.isConnected) return;
    const el = this.el = document.createElement('div'); el.className = 'hh-cover priv-screen';
    el.innerHTML = '<div class="lock-card"><div class="lock-ico">🔒</div><h1>Hallow Heads is PRIVATE</h1><p>The game is closed for now. Come back soon!</p><p class="lock-safe">Don\'t worry: all your tokens, skins and levels are saved.</p><div class="lock-owner"><input type="password" placeholder="Owner password" autocomplete="off"><button>Enter</button></div><div class="lock-msg"></div></div>';
    document.body.appendChild(el);
    try { if (typeof Game !== 'undefined' && Game.world && !Game.paused && typeof Game.pause === 'function') Game.pause(); } catch (e) { /* ignore */ }
    const inp = el.querySelector('input'), msg = el.querySelector('.lock-msg');
    const go = async () => {
      try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(inp.value.trim().toLowerCase()));
        const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
        if (hex === LOCK_HASH) { try { localStorage.setItem('hh_owner', LOCK_HASH); } catch (e) { /* ignore */ } this.unlockScreen(); }
        else { msg.textContent = 'Wrong password.'; inp.value = ''; }
      } catch (e) { msg.textContent = 'Could not check the password.'; }
    };
    el.querySelector('button').addEventListener('click', go);
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') go(); });
  },
  unlockScreen() { if (this.el) { this.el.remove(); this.el = null; } },
  async got(m) {
    if (!m || typeof m.body !== 'string' || !m.sig) return;
    try {
      const k = await crypto.subtle.importKey('jwk', Announce.PUB, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, Announce.b64(m.sig), new TextEncoder().encode(m.body)))) return;   // fake: ignore
    } catch (e) { return; }
    let p; try { p = JSON.parse(m.body); } catch (e) { return; }
    if (!p || typeof p.at !== 'number' || p.at <= this.at || p.at > Date.now() + 3600000) return;
    this.at = p.at; this.on = !!p.priv;
    try { localStorage.setItem('hh_priv', JSON.stringify({ on: this.on, at: this.at })); } catch (e) { /* ignore */ }
    this.apply();
  },
  async set(priv) {   // ADMIN ONLY: needs the unlocked admin key
    if (!Announce.key) return false;
    const body = JSON.stringify({ priv: !!priv, at: Date.now() });
    const m = { body, sig: await Announce.sign(body) };
    Bus.pub(this.TOPIC, m, true);   // kept on the server: people who open the game later get it too
    await this.got(m);
    return true;
  },
  start() {
    try { const c = JSON.parse(localStorage.getItem('hh_priv') || 'null'); if (c && typeof c.at === 'number') { this.at = c.at; this.on = !!c.on; } } catch (e) { /* ignore */ }
    if (GAME_PRIVATE) this.on = true;
    this.apply();
    const sub = () => { try { Bus.sub(this.TOPIC, (m) => this.got(m)); } catch (e) { setTimeout(sub, 2000); } };
    setTimeout(sub, 200);
  },
};
// keys and clicks can't reach the game behind a lock/rules screen
(function () {
  const stop = (e) => { const c = document.querySelector('.hh-cover'); if (!c) return; if (e.target && e.target.closest && e.target.closest('.hh-cover')) return; e.stopImmediatePropagation(); e.preventDefault(); };
  for (const t of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'touchstart', 'click']) window.addEventListener(t, stop, true);
  PrivateMode.start();
})();
// ADMIN PANEL: the private / public switch (with "Are you sure?")
(function () {
  const box = document.getElementById('adm-priv'); if (!box) return;
  const msg = () => document.getElementById('adm-msg');
  const ask = (priv) => {
    const row = document.getElementById('adm-priv-ask');
    row.innerHTML = '<span>' + (priv ? 'Make the game PRIVATE for everyone?' : 'Make the game PUBLIC for everyone?') + ' Are you sure?</span>';
    const yes = document.createElement('button'), no = document.createElement('button');
    yes.className = 'buy'; yes.textContent = 'Yes'; no.textContent = 'No';
    yes.addEventListener('click', async () => { row.innerHTML = ''; const ok = await PrivateMode.set(priv); msg().textContent = ok ? (priv ? '🔒 The game is now PRIVATE for everyone.' : '🔓 The game is now PUBLIC for everyone.') : 'Unlock the admin panel first.'; });
    no.addEventListener('click', () => { row.innerHTML = ''; });
    row.append(yes, no);
  };
  document.getElementById('adm-priv-on').addEventListener('click', () => { try { Sfx.play('click'); } catch (e) { /* ignore */ } ask(true); });
  document.getElementById('adm-priv-off').addEventListener('click', () => { try { Sfx.play('click'); } catch (e) { /* ignore */ } ask(false); });
  PrivateMode.apply();
})();
// THE RULES: shown as soon as you get into the game, until you press "I agree".
(function () {
  try { if (localStorage.getItem('hh_rules1') === 'yes') return; } catch (e) { /* ignore */ }
  const el = document.createElement('div'); el.className = 'hh-cover rules-screen';
  el.innerHTML = '<div class="lock-card"><div class="lock-ico">📜</div><h1>THE RULES</h1><ol class="rules-list"><li>🚫 No spamming me (the creator).</li><li>🔄 The reset was for a reason.</li><li>🎉 Have fun!</li><li>🤝 Be respectful.</li></ol><button class="rules-ok">I agree</button></div>';
  document.body.appendChild(el);
  el.querySelector('.rules-ok').addEventListener('click', () => { try { localStorage.setItem('hh_rules1', 'yes'); } catch (e) { /* ignore */ } el.remove(); });
})();
