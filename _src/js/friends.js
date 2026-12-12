// =====================================================================================
// FRIENDS: every player gets a FRIEND CODE (like HH-4K9P2Q). Add a friend by typing their code.
// YOU choose what to call each friend (that name stays on your own device, it is never sent).
// While the game is open you are "online": friends can see you, invite you to multiplayer
// games, and send you gifts (tokens, or a head they bought for you). There is no chat.
// It works without a server: friends' games talk straight to each other (PeerJS), so invites
// and gifts only work while BOTH of you have the game open.
// =====================================================================================
const Friends = {
  peer: null, started: false, starting: null, status: {}, popups: [], seenGifts: null,

  code() {
    const d = Save.data;
    if (!d.friendCode) {
      const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = '';
      for (let i = 0; i < 6; i++) s += abc[Math.floor(Math.random() * abc.length)];
      d.friendCode = 'HH-' + s; Save.write();
    }
    return d.friendCode;
  },
  list() { const d = Save.data; if (!Array.isArray(d.friends)) d.friends = []; return d.friends; },
  clean(code) { const s = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); const k = s.startsWith('HH') ? s.slice(2) : s; return k.length === 6 ? 'HH-' + k : null; },
  peerId(code) { return 'hallowheads-u-' + code.replace('-', '').toLowerCase(); },
  local() { return /mplocal/.test(location.search); },

  // ---------- going online ----------
  start() {
    if (this.started) return this.starting || Promise.resolve();
    this.started = true;
    const me = this.code();
    if (this.local()) {
      this.bc = new BroadcastChannel('hh-friends-local');
      this.bc.onmessage = (e) => {
        const m = e.data; if (m.to !== me) return;
        if (m.reply) { const w = this.waiting && this.waiting[m.rid]; if (w) { delete this.waiting[m.rid]; w(m.d); } return; }
        this.recv(m.d, (r) => this.bc.postMessage({ to: m.from, from: me, reply: true, rid: m.rid, d: r }));
      };
      this.waiting = {};
      return (this.starting = Promise.resolve());
    }
    this.starting = MPNet.loadLib().then((Peer) => new Promise((res) => {
      const p = new Peer(this.peerId(me), { debug: 0 });
      p.on('open', () => { this.peer = p; res(); });
      p.on('error', (e) => { if (e && e.type === 'unavailable-id') { this.peer = null; } res(); });   // (the game is open in another tab)
      p.on('disconnected', () => { try { p.reconnect(); } catch (e) { /* ignore */ } });
      p.on('connection', (c) => c.on('data', (d) => this.recv(d, (r) => { try { c.send(r); } catch (e) { /* ignore */ } })));
      this.rawPeer = p;
    })).catch(() => { /* no internet: friends just show offline */ });
    return this.starting;
  },
  // send one message to a friend and wait for their answer (null = they're offline)
  async call(code, msg, ms = 5000) {
    await this.start();
    const me = this.code(); msg = Object.assign({ from: me, v: MP.V }, msg);
    if (this.local()) {
      return new Promise((res) => {
        const rid = Math.random().toString(36).slice(2), to = setTimeout(() => { delete this.waiting[rid]; res(null); }, ms);
        this.waiting[rid] = (d) => { clearTimeout(to); res(d); };
        this.bc.postMessage({ to: code, from: me, rid, d: msg });
      });
    }
    const p = this.rawPeer; if (!p || p.destroyed) return null;
    return new Promise((res) => {
      let done = false; const fin = (v) => { if (done) return; done = true; clearTimeout(to); p.off('error', onErr); try { c.close(); } catch (e) { /* ignore */ } res(v); };
      const id = this.peerId(code), c = p.connect(id, { reliable: true });
      const onErr = (e) => { if (e && e.type === 'peer-unavailable' && String(e.message || '').includes(id)) fin(null); };
      p.on('error', onErr);
      const to = setTimeout(() => fin(null), ms);
      c.on('open', () => c.send(msg));
      c.on('data', (d) => fin(d));
    });
  },
  name(code) { const f = this.list().find((x) => x.code === code); return f ? f.name : null; },
  isFriend(code) { return this.list().some((x) => x.code === code); },

  // ---------- messages from other players ----------
  recv(d, reply) {
    if (!d || !d.t) return;
    const from = this.clean(d.from);
    switch (d.t) {
      case 'ping': reply({ t: 'pong', busy: !!(Game.mp || (MP.finder && !MP.active)) }); return;
      case 'freq':   // someone added me
        reply({ t: 'ok' });
        if (!from || this.isFriend(from)) return;
        this.popup({ kind: 'freq', from }); return;
      case 'invite':
        if (!from || !this.isFriend(from)) { reply({ t: 'no' }); return; }   // invites only from friends
        reply({ t: 'ok' });
        this.popup({ kind: 'invite', from, mode: d.mode, boss: d.boss, n: d.n, room: d.room }); return;
      case 'gift': {
        if (!from || !this.isFriend(from)) { reply({ t: 'no' }); return; }
        const seen = Save.data.giftsSeen || (Save.data.giftsSeen = []);
        if (seen.includes(d.id)) { reply({ t: 'gok' }); return; }
        if (d.kind === 'tokens') { const n = Math.max(0, Math.min(100000, Math.floor(+d.amount || 0))); if (!n) { reply({ t: 'no' }); return; } Save.data.shards += n; }
        else if (d.kind === 'head') { const h = HEADS.find((x) => x.id === d.head); if (!h) { reply({ t: 'no' }); return; } if (!Save.data.owned.includes(h.id)) Save.data.owned.push(h.id); else Save.data.shards += Math.floor(h.price / 2); }
        else { reply({ t: 'no' }); return; }
        seen.push(d.id); if (seen.length > 200) seen.splice(0, seen.length - 200);
        Save.write(); reply({ t: 'gok' });
        this.popup({ kind: 'gift', from, gift: d }); Sfx.play('buy'); UI.refreshMenu();
        return;
      }
    }
  },

  // ---------- popups (friend requests, invites, gifts) ----------
  popup(p) { this.popups.push(p); if (this.popups.length === 1) this.showPopup(); },
  showPopup() {
    const p = this.popups[0], box = document.getElementById('friend-pop'); if (!p) { box.classList.add('hidden'); return; }
    const who = this.name(p.from) || p.from, txt = document.getElementById('friend-pop-text'), act = document.getElementById('friend-pop-actions');
    act.innerHTML = ''; const btn = (label, cls, fn) => { const b = document.createElement('button'); b.textContent = label; if (cls) b.className = cls; b.addEventListener('click', () => { Sfx.play('click'); fn(); }); act.appendChild(b); };
    const next = () => { this.popups.shift(); this.showPopup(); };
    if (p.kind === 'freq') {
      txt.innerHTML = `<b>${p.from}</b> added you as a friend!<br>Add them back? Type what you want to call them:`;
      const inp = document.createElement('input'); inp.maxLength = 16; inp.placeholder = 'Their name'; inp.className = 'friend-name-in'; act.appendChild(inp);
      btn('Add friend', 'buy', () => { const nm = inp.value.trim().slice(0, 16) || p.from; this.addLocal(p.from, nm); next(); });
      btn('No thanks', '', next);
    } else if (p.kind === 'invite') {
      const what = p.mode === 'pvp' ? `a ${p.n}v${p.n} BATTLE` : `${p.n} players vs ${MP.BOSSES[p.boss] ? MP.BOSSES[p.boss].name : 'a boss'}`;
      txt.innerHTML = `<b>${who}</b> invited you to <b>${what}</b>!`;
      btn('Join!', 'buy', () => { next(); this.acceptInvite(p); });
      btn('Not now', '', next);
    } else if (p.kind === 'gift') {
      const g = p.gift, h = g.kind === 'head' ? HEADS.find((x) => x.id === g.head) : null;
      txt.innerHTML = g.kind === 'tokens' ? `<b>${who}</b> sent you <b>${(+g.amount).toLocaleString()} tokens</b>! 🎁` : `<b>${who}</b> gave you the <b>${h ? h.name : 'a'}</b> head! 🎁`;
      btn('Thanks!', 'buy', next);
    }
    box.classList.remove('hidden');
  },
  acceptInvite(p) {
    if (Game.mp) return;
    if (Game.state === 'playing' || Game.state === 'paused') Game.quitToMenu();
    MP.search(p.mode, p.boss || null, p.n, { room: p.room, invited: true });
  },

  // ---------- the Friends screen ----------
  open() {
    this.start();
    document.getElementById('friend-code').textContent = this.code();
    document.getElementById('friend-add-msg').textContent = '';
    this.render(); UI.show('friends'); this.checkAll();
  },
  render() {
    const box = document.getElementById('friend-list'); box.innerHTML = '';
    const list = this.list();
    if (!list.length) { box.innerHTML = '<p class="sub">No friends yet. Share your code with a friend, or type in theirs!</p>'; return; }
    for (const f of list) {
      const st = this.status[f.code] || 'checking', row = document.createElement('div'); row.className = 'friend-row';
      row.innerHTML = `<span class="friend-dot ${st}"></span><b class="friend-nm"></b><small>${f.code}</small><span class="friend-st">${st === 'online' ? 'Online' : st === 'busy' ? 'In a game' : st === 'offline' ? 'Offline' : '...'}</span>`;
      row.querySelector('.friend-nm').textContent = f.name;
      const mk = (label, cls, fn, off) => { const b = document.createElement('button'); b.textContent = label; b.className = cls; if (off) b.disabled = true; b.addEventListener('click', () => { Sfx.play('click'); fn(); }); row.appendChild(b); };
      mk('Invite', 'buy', () => this.openInvite(f), st !== 'online');
      mk('Gift', 'gift', () => this.openGift(f), st !== 'online' && st !== 'busy');
      mk('✕', 'friend-x', () => { if (confirm(`Remove ${f.name} from your friends?`)) { this.remove(f.code); } });
      box.appendChild(row);
    }
  },
  async checkAll() {
    const list = this.list();
    await Promise.all(list.map(async (f) => { const r = await this.call(f.code, { t: 'ping' }, 4000); this.status[f.code] = r ? (r.busy ? 'busy' : 'online') : 'offline'; }));
    if (!document.getElementById('screen-friends').classList.contains('hidden')) this.render();
  },
  addLocal(code, name) {
    const list = this.list(); const f = list.find((x) => x.code === code);
    if (f) f.name = name; else list.push({ code, name });
    Save.write(); this.status[code] = 'online';
    if (!document.getElementById('screen-friends').classList.contains('hidden')) { this.render(); this.checkAll(); }
  },
  async add() {
    const msg = document.getElementById('friend-add-msg'), code = this.clean(document.getElementById('friend-add-code').value);
    const name = document.getElementById('friend-add-name').value.trim().slice(0, 16);
    if (!code) { msg.textContent = 'That code does not look right. Codes look like HH-4K9P2Q.'; return; }
    if (code === this.code()) { msg.textContent = "That's YOUR code! Type in your friend's code."; return; }
    if (this.isFriend(code)) { msg.textContent = 'They are already your friend!'; return; }
    if (this.list().length >= 50) { msg.textContent = 'Your friends list is full (50).'; return; }
    this.addLocal(code, name || code);
    document.getElementById('friend-add-code').value = ''; document.getElementById('friend-add-name').value = '';
    msg.textContent = 'Added! Sending them a friend request...';
    const r = await this.call(code, { t: 'freq' });
    msg.textContent = r ? 'Added! They got your friend request.' : "Added! They're offline right now; they can add your code too.";
    this.checkAll();
  },
  remove(code) { Save.data.friends = this.list().filter((x) => x.code !== code); Save.write(); this.render(); },
  copyCode() { const c = this.code(); try { navigator.clipboard.writeText(c); } catch (e) { /* ignore */ } document.getElementById('friend-add-msg').textContent = `Copied ${c}! Send it to a friend.`; },

  // ---------- inviting ----------
  openInvite(f) {
    this.inviteTo = f;
    document.getElementById('invite-who').textContent = f.name;
    const box = document.getElementById('invite-choices'); box.innerHTML = '';
    const mk = (label, cls, fn) => { const b = document.createElement('button'); b.className = cls; b.innerHTML = label; b.addEventListener('click', () => { Sfx.play('click'); fn(); }); box.appendChild(b); };
    for (const n of MP.PVP_SIZES) mk(`<b>${n}v${n}</b><span>Battle</span>`, 'inv-pvp', () => this.sendInvite('pvp', null, n));
    for (const [id, b] of Object.entries(MP.BOSSES)) for (const n of MP.COOP_SIZES) mk(`<b>${n} players</b><span>${b.name}</span>`, 'inv-coop', () => this.sendInvite('coop', id, n));
    UI.show('invite');
  },
  sendInvite(mode, boss, n) {
    const f = this.inviteTo, room = this.code().replace('-', '') + Math.random().toString(36).slice(2, 7);
    MP.search(mode, boss, n, {
      room, private: true,
      onHosting: async () => {
        const r = await this.call(f.code, { t: 'invite', mode, boss, n, room });
        MP.setWait(r && r.t === 'ok' ? `Invited ${f.name}! Waiting for them to join...` : `${f.name} didn't get the invite (offline?). You can still start with AIs.`);
      },
    });
  },
  // ---------- gifting ----------
  openGift(f) {
    this.giftTo = f;
    document.getElementById('gift-who').textContent = f.name;
    document.getElementById('gift-msg').textContent = '';
    document.getElementById('gift-amount').value = '';
    const sel = document.getElementById('gift-head'); sel.innerHTML = '<option value="">Pick a head to buy for them...</option>';
    for (const h of HEADS) if (h.price > 0 && !h.pocket) { const o = document.createElement('option'); o.value = h.id; o.textContent = `${h.name} (${h.price.toLocaleString()} tokens)`; sel.appendChild(o); }
    document.getElementById('gift-have').textContent = Save.data.shards.toLocaleString();
    UI.show('gift');
  },
  async sendGift(kind) {
    const f = this.giftTo, msg = document.getElementById('gift-msg'), d = Save.data;
    let gift;
    if (kind === 'tokens') {
      const n = Math.floor(+document.getElementById('gift-amount').value || 0);
      if (n < 1) { msg.textContent = 'Type how many tokens to send.'; return; }
      if (n > d.shards) { msg.textContent = "You don't have that many tokens."; return; }
      if (n > 100000) { msg.textContent = 'You can send up to 100,000 tokens at a time.'; return; }
      gift = { kind: 'tokens', amount: n, cost: n };
    } else {
      const h = HEADS.find((x) => x.id === document.getElementById('gift-head').value);
      if (!h) { msg.textContent = 'Pick a head first.'; return; }
      if (h.price > d.shards) { msg.textContent = `You need ${h.price.toLocaleString()} tokens to buy that for them.`; return; }
      gift = { kind: 'head', head: h.id, cost: h.price };
    }
    msg.textContent = `Sending to ${f.name}...`;
    const id = this.code() + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const r = await this.call(f.code, { t: 'gift', id, kind: gift.kind, amount: gift.amount, head: gift.head }, 7000);
    if (r && r.t === 'gok') {   // tokens only leave your pile once your friend really got the gift
      d.shards -= gift.cost; Save.write(); UI.refreshMenu(); Sfx.play('buy');
      document.getElementById('gift-have').textContent = d.shards.toLocaleString();
      msg.textContent = `🎁 Sent! ${f.name} got it.`;
    } else msg.textContent = `${f.name} didn't get it (they might be offline). Nothing was taken from you.`;
  },
};
