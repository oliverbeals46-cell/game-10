// TRADING (friends only). You pick what you give (tokens and/or heads) and what you want from your friend
// (tokens, Fusion Tokens and/or their heads). They get a popup and must press Accept. Both of you must be online.
// Safety: nothing moves until your friend accepts, and both games check that everyone still has the stuff.
const Trade = {
  pending: {},   // trades I offered and am waiting on: id -> offer
  done: [],      // trade ids already finished (so nothing happens twice)
  tradable(owned) { return (owned || []).filter((id) => id !== 'mask' && HEADS.some((h) => h.id === id)); },
  hname(id) { const h = HEADS.find((x) => x.id === id); return h ? h.name : id; },
  async open(f, pre) {
    this.to = f; this.theirs = null;
    const el = (id) => document.getElementById(id);
    el('trade-who').textContent = f.name; el('trade-msg').textContent = `Looking at ${f.name}'s heads...`;
    el('trade-give-tokens').value = ''; el('trade-want-tokens').value = ''; el('trade-give-fz').value = ''; el('trade-want-fz').value = '';
    el('trade-have').textContent = Save.data.shards.toLocaleString(); el('trade-have-fz').textContent = this.fz(); el('trade-their-fz').textContent = '?';
    this.fill('trade-give-heads', this.tradable(Save.data.owned));
    this.fill('trade-want-heads', []);
    UI.show('trade');
    const r = await Friends.call(f.code, { t: 'inv' });
    if (this.to !== f) return;
    if (!r || r.t !== 'invr') { el('trade-msg').textContent = `${f.name} is offline. You both need the game open to trade.`; return; }
    this.theirs = r; el('trade-their-tokens').textContent = (+r.tokens || 0).toLocaleString(); el('trade-their-fz').textContent = +r.fz || 0;
    this.fill('trade-want-heads', this.tradable(r.owned).filter((id) => !Save.data.owned.includes(id)));
    el('trade-msg').textContent = '';
    if (pre) {   // a counter-offer: start from what your friend offered, then add or change stuff
      el('trade-give-tokens').value = pre.give.tokens || ''; el('trade-want-tokens').value = pre.want.tokens || '';
      el('trade-give-fz').value = pre.give.fz || ''; el('trade-want-fz').value = pre.want.fz || '';
      const tick = (box, ids) => document.getElementById(box).querySelectorAll('input').forEach((x) => { if (ids.includes(x.value)) x.checked = true; });
      tick('trade-give-heads', pre.give.heads); tick('trade-want-heads', pre.want.heads);
      el('trade-msg').textContent = 'This is their offer. Add or change anything, then press Send trade offer!';
    }
  },
  fill(boxId, ids) {
    const box = document.getElementById(boxId); box.innerHTML = '';
    if (!ids.length) { box.innerHTML = '<small>(none)</small>'; return; }
    for (const id of ids) { const l = document.createElement('label'); l.className = 'reset-head'; l.innerHTML = `<input type="checkbox" value="${id}"> `; l.appendChild(document.createTextNode(this.hname(id))); box.appendChild(l); }
  },
  picked(boxId) { return [...document.getElementById(boxId).querySelectorAll('input:checked')].map((x) => x.value); },
  describe(side) {
    const parts = []; if (side.tokens) parts.push(`${side.tokens.toLocaleString()} tokens`); if (side.fz) parts.push(`${side.fz} Fusion Token${side.fz === 1 ? '' : 's'}`);
    for (const h of side.heads) { const n = this.hname(h); parts.push(/^the /i.test(n) ? `${n} head` : `the ${n} head`); }
    return parts.length ? parts.join(' + ') : 'nothing';
  },
  fz() { return Math.max(0, Math.floor(Save.data.fuseTokens || 0)); },   // only REAL Fusion Tokens can be traded (not the endless ones from codes)
  hasAll(side) { const d = Save.data; return d.shards >= side.tokens && this.fz() >= (side.fz || 0) && side.heads.every((h) => d.owned.includes(h)); },
  async send() {
    const el = (id) => document.getElementById(id), msg = el('trade-msg'), f = this.to;
    if (!this.theirs) { msg.textContent = `${f.name} needs to be online to trade.`; return; }
    const num = (id) => Math.max(0, Math.floor(+el(id).value || 0));
    const give = { tokens: num('trade-give-tokens'), fz: num('trade-give-fz'), heads: this.picked('trade-give-heads') };
    const want = { tokens: num('trade-want-tokens'), fz: num('trade-want-fz'), heads: this.picked('trade-want-heads') };
    if (!give.tokens && !give.fz && !give.heads.length && !want.tokens && !want.fz && !want.heads.length) { msg.textContent = 'Pick something to give or to get.'; return; }
    if (!this.hasAll(give)) { msg.textContent = "You don't have all of that."; return; }
    if (want.tokens > (+this.theirs.tokens || 0)) { msg.textContent = `${f.name} doesn't have that many tokens.`; return; }
    if (want.fz > (+this.theirs.fz || 0)) { msg.textContent = `${f.name} doesn't have that many Fusion Tokens.`; return; }
    const id = Friends.code() + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    this.pending[id] = { to: f.code, give, want };
    msg.textContent = `Sent! Waiting for ${f.name} to accept...`;
    const r = await Friends.call(f.code, { t: 'trade', id, give, want });
    if (!r || r.t !== 'ok') { delete this.pending[id]; msg.textContent = r && r.t === 'no' ? `${f.name} can't trade right now.` : `${f.name} didn't get it (offline?).`; }
    setTimeout(() => { if (this.pending[id]) { delete this.pending[id]; } }, 5 * 60000);   // offers run out after 5 minutes
  },
  // move stuff: lose `out`, get `got`
  swap(out, got) {
    const d = Save.data, now = Date.now();
    d.shards = d.shards - out.tokens + got.tokens;
    d.fuseTokens = Math.max(0, (d.fuseTokens || 0) - (out.fz || 0) + (got.fz || 0));
    d.owned = d.owned.filter((h) => !out.heads.includes(h)); d.sold = d.sold || {}; for (const h of out.heads) d.sold[h] = now;
    d.gotAt = d.gotAt || {}; for (const h of got.heads) { if (!d.owned.includes(h)) d.owned.push(h); d.gotAt[h] = now + 1; }
    if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
    Save.write(); UI.refreshMenu();
  },
  clean(side) { return { tokens: Math.max(0, Math.min(1e7, Math.floor(+(side && side.tokens) || 0))), fz: Math.max(0, Math.min(1000, Math.floor(+(side && side.fz) || 0))), heads: Array.isArray(side && side.heads) ? side.heads.filter((h) => typeof h === 'string' && HEADS.some((x) => x.id === h) && h !== 'mask').slice(0, 30) : [] }; },
  // messages from friends (only friends get here)
  recv(d, reply, from) {
    if (d.t === 'inv') { reply({ t: 'invr', owned: Save.data.owned, tokens: Save.data.shards, fz: this.fz() }); return true; }
    if (d.t === 'trade') {
      if (this.done.includes(d.id)) { reply({ t: 'ok' }); return true; }
      reply({ t: 'ok' });
      Friends.popup({ kind: 'trade', from, id: d.id, give: this.clean(d.give), want: this.clean(d.want) });
      return true;
    }
    if (d.t === 'tradeok') {   // my friend accepted MY offer
      const p = this.pending[d.id];
      if (this.done.includes(d.id)) { reply({ t: 'tdone' }); return true; }
      if (!p || p.to !== from || !this.hasAll(p.give)) { reply({ t: 'tno' }); return true; }
      delete this.pending[d.id]; this.done.push(d.id);
      this.swap(p.give, p.want);
      reply({ t: 'tdone' });
      Friends.popup({ kind: 'tradedone', from, got: p.want });
      const m = document.getElementById('trade-msg'); if (m) m.textContent = `✅ Trade done with ${Friends.name(from) || from}!`;
      return true;
    }
    return false;
  },
  // I pressed Accept on a friend's offer: they give `give`, I give `want`
  async accept(p) {
    if (this.done.includes(p.id)) return;
    if (!this.hasAll(p.want)) { Friends.popup({ kind: 'info', text: "You don't have what they asked for anymore, so the trade didn't happen." }); return; }
    const r = await Friends.call(p.from, { t: 'tradeok', id: p.id }, 7000);
    if (!r || r.t !== 'tdone') { Friends.popup({ kind: 'info', text: r && r.t === 'tno' ? "That trade ran out or they don't have the stuff anymore. Nothing changed." : "Couldn't reach your friend. Nothing changed." }); return; }
    this.done.push(p.id);
    this.swap(p.want, p.give);
    Friends.popup({ kind: 'tradedone', from: p.from, got: p.give });
  },
  // answer a friend's offer with your own version (you give what they asked for, you get what they offered)
  counter(p) {
    const f = Friends.list().find((x) => x.code === p.from); if (!f) return;
    this.open(f, { give: p.want, want: p.give });
  },
  popup(p, txt, btn, next) {
    const who = `<b>${(Friends.name(p.from) || p.from).replace(/[<>&]/g, '')}</b>`;
    if (p.kind === 'trade') {
      txt.innerHTML = `${who} wants to TRADE!<br>You get: <b>${this.describe(p.give)}</b><br>You give: <b>${this.describe(p.want)}</b>`;
      btn('Accept', 'buy', () => { next(); this.accept(p); });
      btn('Add / change something', 'trade', () => { next(); this.counter(p); });
      btn('No thanks', '', next);
    } else if (p.kind === 'tradedone') {
      txt.innerHTML = `🤝 Trade done with ${who}! You got <b>${this.describe(p.got)}</b>.`;
      btn('Nice!', 'buy', next);
    } else if (p.kind === 'info') { txt.textContent = p.text; btn('OK', 'buy', next); }
  },
};
