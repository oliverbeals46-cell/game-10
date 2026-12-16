// FRIEND CHAT: talk to your friends (only people on your Friends list, never random players).
// Messages go straight to your friend while you both have the game open; nothing is stored online.
// Safety: bad words, links, emails and phone numbers are blocked; messages are short; you can mute a friend.
const Chat = {
  MAX: 120, KEEP: 60, with: null, lastSent: 0,
  log(code) { const d = Save.data; d.chats = d.chats || {}; return d.chats[code] || (d.chats[code] = []); },
  muted(code) { return (Save.data.chatMute || []).includes(code); },
  unread() { const u = Save.data.chatUnread || {}; return Object.values(u).reduce((a, b) => a + b, 0); },
  okay(text) { return IDEAS.okay(text); },

  open(f) {
    Friends.start();
    const list = Friends.list();
    if (!list.length) { Friends.open(); document.getElementById('friend-add-msg').textContent = 'Add a friend first, then you can chat!'; return; }
    this.with = f || this.with && list.find((x) => x.code === this.with.code) || list[0];
    try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) { /* */ }   // so you get told about new messages even in another tab
    if (!this.bound) {
      this.bound = true;
      const inp = document.getElementById('chat-in');
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.send(); e.stopPropagation(); });
      inp.addEventListener('keyup', (e) => e.stopPropagation());
      document.querySelector('#screen-chat .chat-quick').addEventListener('click', (e) => { const b = e.target.closest('[data-chat]'); if (b) this.send(b.dataset.chat); });
    }
    UI.show('chat'); this.render(); Friends.checkAll().then(() => { if (!document.getElementById('screen-chat').classList.contains('hidden')) this.render(); });
    setTimeout(() => document.getElementById('chat-in').focus(), 50);
  },
  render() {
    const side = document.getElementById('chat-friends'); side.innerHTML = '';
    const un = Save.data.chatUnread || {};
    for (const f of Friends.list()) {
      const b = document.createElement('button'); b.className = 'chat-friend' + (this.with && f.code === this.with.code ? ' on' : '');
      const st = Friends.status[f.code];
      b.innerHTML = `<span class="friend-dot ${st || 'checking'}"></span><span class="cf-nm"></span>${un[f.code] ? `<span class="chat-badge">${un[f.code]}</span>` : ''}`;
      b.querySelector('.cf-nm').textContent = f.name;
      b.onclick = () => { Sfx.play('click'); this.with = f; this.render(); };
      side.appendChild(b);
    }
    const f = this.with; if (!f) return;
    if (un[f.code]) { delete un[f.code]; Save.write(); UI.refreshMenu(); }
    document.getElementById('chat-who').textContent = f.name;
    document.getElementById('chat-mute').textContent = this.muted(f.code) ? '🔔 Unmute' : '🔕 Mute';
    const box = document.getElementById('chat-log'); box.innerHTML = '';
    const msgs = this.log(f.code);
    if (!msgs.length) box.innerHTML = '<p class="sub">No messages yet. Say hi! 👋</p>';
    for (const m of msgs) {
      const row = document.createElement('div'); row.className = 'chat-msg ' + (m.me ? 'me' : 'them') + (m.fail ? ' fail' : '');
      const t = document.createElement('span'); t.textContent = m.text; row.appendChild(t);
      if (m.fail) { const s = document.createElement('small'); s.textContent = ' (not sent: they are offline)'; row.appendChild(s); }
      box.appendChild(row);
    }
    box.scrollTop = box.scrollHeight;
  },
  add(code, m) { const L = this.log(code); L.push(m); if (L.length > this.KEEP) L.splice(0, L.length - this.KEEP); Save.write(); },
  async send(textIn) {
    const inp = document.getElementById('chat-in'), msg = document.getElementById('chat-msg'), f = this.with;
    const text = String(textIn != null ? textIn : inp.value).replace(/\s+/g, ' ').trim().slice(0, this.MAX);
    if (!f || !text) return;
    if (!this.okay(text)) { msg.textContent = "That message can't be sent (no bad words, links, emails or phone numbers)."; Sfx.play('deny'); return; }
    if (Date.now() - this.lastSent < 1200) { msg.textContent = 'Slow down a little!'; return; }
    this.lastSent = Date.now(); msg.textContent = '';
    if (textIn == null) inp.value = '';
    const m = { me: true, text, at: Date.now() }; this.add(f.code, m); this.render();
    const r = await Friends.call(f.code, { t: 'chat', id: Friends.code() + Date.now().toString(36), text }, 6000);
    if (!r || r.t !== 'cok') { m.fail = true; Save.write(); if (this.with === f) this.render(); }
  },
  toggleMute() {
    const f = this.with; if (!f) return; const d = Save.data; d.chatMute = d.chatMute || [];
    if (this.muted(f.code)) d.chatMute = d.chatMute.filter((c) => c !== f.code); else d.chatMute.push(f.code);
    Save.write(); this.render();
  },
  // a message from a friend
  recv(d, reply, from) {
    const text = String(d.text || '').replace(/\s+/g, ' ').trim().slice(0, this.MAX);
    if (!text || this.muted(from) || !this.okay(text)) { reply({ t: 'cok' }); return; }   // (muted / blocked: quietly dropped)
    const seen = this.seen || (this.seen = new Set()); if (seen.has(d.id)) { reply({ t: 'cok' }); return; } seen.add(d.id);
    reply({ t: 'cok' });
    this.add(from, { me: false, text, at: Date.now() });
    const open = !document.getElementById('screen-chat').classList.contains('hidden') && this.with && this.with.code === from;
    if (open) { this.render(); Sfx.play('click'); return; }
    const u = Save.data.chatUnread || (Save.data.chatUnread = {}); u[from] = (u[from] || 0) + 1; Save.write();
    UI.refreshMenu();
    this.toast(from, text);   // NOTIFICATION: a popup (small + in the corner during a level), a ping, and a computer notification if the game is in the background
    try { Sfx.play('coin'); } catch (e) { /* */ }
    try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification(`💬 ${Friends.name(from) || 'Friend'} (Hallow Heads)`, { body: text, tag: 'hh-chat-' + from }); } catch (e) { /* */ }
  },
  toast(from, text) {
    const t = document.getElementById('chat-toast'); if (!t) return;
    t.textContent = `💬 ${Friends.name(from) || from}: ${text}`;
    t.onclick = () => { t.classList.add('hidden'); const f = Friends.list().find((x) => x.code === from); if (f && Game.state !== 'playing') this.open(f); };
    t.classList.toggle('in-game', Game.state === 'playing');
    t.classList.remove('hidden'); clearTimeout(this.toastT); this.toastT = setTimeout(() => t.classList.add('hidden'), 5000);
    const sc = document.getElementById('screen-chat'); if (sc && !sc.classList.contains('hidden')) this.render();
  },
};
