// Menus, shop and overlays (HTML on top of the canvas).
const UI = {
  screens: ['menu', 'code', 'backup', 'levels', 'howto', 'controls', 'credits', 'shop', 'pause', 'victory', 'chess', 'holiday', 'sudie', 'daily', 'records', 'fuse', 'ideas', 'sellheads', 'quests', 'mp', 'mpwait', 'mpresult', 'friends', 'invite', 'gift', 'trade', 'story', 'pibble', 'campaign', 'scene', 'bossideas', 'reset', 'heist', 'skinacc', 'maker', 'chat', 'admin', 'ach', 'arena'],
  shopAnim: null,

  init() {
    document.querySelectorAll('button[data-action]').forEach((b) => {
      b.addEventListener('click', () => this.action(b.dataset.action));
    });
    document.getElementById('daily-claim').addEventListener('click', () => this.claimDaily());
    this.refreshMenu();
    this.show('menu');
    if (!this.dailyInfo().claimed) this.openDaily();   // pop up the daily reward once a day
    IDEAS.claimPrize();
    setTimeout(() => Friends.start(), 1500); setTimeout(() => Announce.start(), 2500);   // be 'online' so friends can find you                                 // did YOUR idea win Idea of the Week? +500 tokens
  },

  // ---------- DAILY REWARD: starts at 10 shards, +5 for every day in a row (up to 100) ----------
  dayKey(dt) { return `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`; },
  dailyAmount(day) { return Math.min(100, 10 + (day - 1) * 5); },
  FREEZE_PRICE: 1000, FREEZE_MAX: 5,
  dailyInfo() {
    const d = Save.data.daily || (Save.data.daily = { last: '', streak: 0 });
    const now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1);
    const claimed = d.last === this.dayKey(now);
    let day = claimed ? d.streak : (d.last === this.dayKey(y) ? d.streak + 1 : 1), freezeUse = 0;
    if (!claimed && day === 1 && d.last && d.streak > 0) {   // missed some days: STREAK FREEZES can save the streak (1 freeze per missed day)
      const [Y, M, D] = d.last.split('-').map(Number), last = new Date(Y, M - 1, D), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const missed = Math.round((today - last) / 86400000) - 1;
      if (missed > 0 && missed <= (Save.data.streakFreezes || 0)) { day = d.streak + 1; freezeUse = missed; }
    }
    return { claimed, day, amount: this.dailyAmount(day), freezeUse };
  },
  buyFreeze() {
    const d = Save.data, msg = document.getElementById('daily-msg'); d.streakFreezes = d.streakFreezes || 0;
    if (d.streakFreezes >= this.FREEZE_MAX) { msg.textContent = `You can hold ${this.FREEZE_MAX} streak freezes at a time.`; Sfx.play('deny'); return; }
    if (!d.superCode && d.shards < this.FREEZE_PRICE) { msg.textContent = `A streak freeze costs ${this.FREEZE_PRICE.toLocaleString()} tokens.`; Sfx.play('deny'); return; }
    if (!d.superCode) d.shards -= this.FREEZE_PRICE;
    d.streakFreezes++; Save.write(); Sfx.play('buy'); this.refreshMenu(); this.openDaily();
    document.getElementById('daily-msg').textContent = `🧊 Streak freeze bought! You have ${d.streakFreezes}. If you miss a day, one gets used up and your streak keeps going.`;
  },
  openDaily() {
    const info = this.dailyInfo();
    document.getElementById('daily-day').textContent = `Day ${info.day} in a row`;
    document.getElementById('daily-amt').textContent = info.claimed ? 'Claimed!' : `+${info.amount} tokens`;
    document.getElementById('daily-msg').textContent = info.claimed
      ? `Come back tomorrow for +${this.dailyAmount(info.day + 1)} tokens!`
      : 'It gets bigger every day you come back. Miss a day and it starts over at 10, unless a streak freeze saves it!';

    if (info.freezeUse && !info.claimed) document.getElementById('daily-msg').textContent = `🧊 You missed ${info.freezeUse} day${info.freezeUse > 1 ? 's' : ''}, but your streak freeze${info.freezeUse > 1 ? 's' : ''} saved your streak! Claim to keep it going.`;
    document.getElementById('daily-freezes').textContent = `🧊 Streak freezes: ${Save.data.streakFreezes || 0} / ${this.FREEZE_MAX}`;
    const row = document.getElementById('daily-row'); row.innerHTML = '';
    const start = Math.max(1, info.day - 2);
    for (let n = start; n < start + 7; n++) {
      const chip = document.createElement('div');
      chip.className = 'daily-chip' + (n < info.day || (n === info.day && info.claimed) ? ' done' : '') + (n === info.day ? ' today' : '');
      chip.innerHTML = `<span>Day ${n}</span><b>${this.dailyAmount(n)}</b>`;
      row.appendChild(chip);
    }
    const btn = document.getElementById('daily-claim');
    btn.disabled = info.claimed; btn.textContent = info.claimed ? 'See you tomorrow' : 'Claim!';
    this.show('daily');
  },
  claimDaily() {
    const info = this.dailyInfo();
    if (info.claimed) return;
    const d = Save.data;
    d.daily = { last: this.dayKey(new Date()), streak: info.day };
    try { Progress.addXP(50, 'daily'); } catch (e) { /* */ }
    if (info.freezeUse) d.streakFreezes = Math.max(0, (d.streakFreezes || 0) - info.freezeUse);   // used up to save the streak
    QUESTS.track('dailyclaim');
    d.shards += info.amount;
    d.shardsEarned = (d.shardsEarned || 0) + info.amount;
    const won = [];   // (streak skins are gifts from the game maker only now)   // 50-day streak skin
    for (const h of won) { d.owned.push(h.id); Save.gotHead(h.id); }
    Save.write();
    Sfx.play('buy');
    this.refreshMenu();
    this.openDaily();
    if (won.length) { Sfx.play('victory'); document.getElementById('daily-msg').textContent = `${info.day} DAYS IN A ROW! You unlocked the EXCLUSIVE ${won.map((h) => h.name).join(' + ')} skin! Equip it in the Heads Shop (Streak Rewards).`; }
  },

  // ---------- RECORDS: fastest times and most shards ----------
  openRecords() {
    const d = Save.data;
    const lv = (k) => +k.slice(1);
    const inGame = (k) => /^l\d+$/.test(k) && lv(k) >= 1 && lv(k) <= PLANNED_LEVELS;
    const nm = (n) => `Level ${n}` + (levelName(n) ? ` <i>${levelName(n)}</i>` : '');
    const times = Object.entries(d.best).filter(([k, v]) => inGame(k) && v > 0).sort((a, b) => a[1] - b[1]).slice(0, 10);
    const shards = Object.entries(d.shardBest || {}).filter(([k, v]) => inGame(k) && v > 0).sort((a, b) => b[1] - a[1] || lv(a[0]) - lv(b[0])).slice(0, 10);
    const medal = (i) => ['🥇', '🥈', '🥉'][i] || `${i + 1}.`;
    document.getElementById('rec-times').innerHTML = times.length
      ? times.map(([k, v], i) => `<li><span class="m">${medal(i)}</span>${nm(lv(k))}<b>${fmtTime(v, true)}</b></li>`).join('')
      : '<li class="none">Beat a level to set your first time!</li>';
    document.getElementById('rec-shards').innerHTML = shards.length
      ? shards.map(([k, v], i) => `<li><span class="m">${medal(i)}</span>${nm(lv(k))}<b>${v} ◆</b></li>`).join('')
      : '<li class="none">Collect tokens in a level to get on here!</li>';
    const cleared = Object.keys(d.levels).filter((k) => d.levels[k] && inGame(k)).length;
    const total = Object.entries(d.best).filter(([k]) => inGame(k)).reduce((a, [, v]) => a + v, 0);
    const rows = [
      ['Tokens right now', this.coinText(d.shards)],
      ['Tokens collected ever', d.shardsEarned || 0],
      ['Levels cleared', `${cleared} / ${PLANNED_LEVELS}`],
      ['All best times added up', total ? fmtTime(total, true) : '-'],
      ['Heads owned', d.owned.length],
      ['Fused heads', (d.fused || []).length],
      ['Daily streak', `${(d.daily && d.daily.streak) || 0} days`],
    ];
    document.getElementById('rec-totals').innerHTML = rows.map(([a, b]) => `<div class="rec-row"><span>${a}</span><b>${b}</b></div>`).join('');
    this.show('records');
  },

  // ---------- MYSTERY PACKS: a spinner that lands on a random head (or a rare Fusion Token) ----------
  PACK_PRICE: 800, PACK_DUP: 200, PACK_TOKEN: 0.08,
  PK_PRICE: 2000, PK_DUP: 500,   // the Pocket Monster Pack
  PK_RARITY: { Common: ['Common', '#b4c8d8', 10], Rare: ['Rare', '#4aa3ff', 6], Epic: ['Epic', '#c060ff', 3.5], Legendary: ['Legendary', '#ffd040', 1.6] },
  rollPocket() {
    const pool = HEADS.filter((h) => h.pocket);
    let r = Math.random() * pool.reduce((a, h) => a + this.rarity(h)[2], 0);
    for (const h of pool) { r -= this.rarity(h)[2]; if (r <= 0) return h; }
    return pool[pool.length - 1];
  },
  rarity(h) { if (h.pocket) return this.PK_RARITY[h.pocket]; return h.price <= 1100 ? ['Common', '#b4c8d8', 6] : h.price <= 1400 ? ['Rare', '#4aa3ff', 3] : ['Epic', '#c060ff', 1.5]; },
  rollHead() {
    const pool = HEADS.filter((h) => h.price > 0 && !PULLED_HEADS.includes(h.id));   // Rosie, Ralph, MJ and CaseOh can only be BOUGHT (200,000)
    let r = Math.random() * pool.reduce((a, h) => a + this.rarity(h)[2], 0);
    for (const h of pool) { r -= this.rarity(h)[2]; if (r <= 0) return h; }
    return pool[pool.length - 1];
  },
  rollPack() { return Math.random() < this.PACK_TOKEN ? { token: true } : { head: this.rollHead() }; },

  // the Fusion Token: a gold coin with two heads melting into one
  drawToken(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(t * 1.5))), 1);
    setGlow(ctx, '#ffb000', r * 0.6);
    ctx.fillStyle = shade(ctx, 0, 0, r, '#fff6b0', '#ffc830', '#8a5a00'); Draw.circ(ctx, 0, 0, r);
    clearGlow(ctx);
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#9a3aff'; Draw.circ(ctx, -r * 0.22, 0, r * 0.38);
    ctx.fillStyle = '#3affd0'; Draw.circ(ctx, r * 0.22, 0, r * 0.38);
    ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; setGlow(ctx, '#ffffff', r * 0.4); Draw.circ(ctx, 0, 0, r * 0.14); clearGlow(ctx);
    ctx.restore();
  },
  // a small still picture of a head (or the token) for the spinner and the Fusion Lab
  drawIcon(cv, item) {
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (item.token) { this.drawToken(ctx, cv.width / 2, cv.height / 2, cv.width * 0.3, 0); return; }
    ctx.translate(cv.width / 2, cv.height / 2 + cv.height * 0.04); ctx.scale(cv.width / 30, cv.width / 30);
    drawHead(ctx, item.id, 0.5);
  },

  openPack(kind) {
    const d = Save.data, pk = kind === 'pocket', price = pk ? this.PK_PRICE : this.PACK_PRICE;
    if (d.shards < price) { Sfx.play('deny'); return; }
    d.shards -= price;
    QUESTS.track('pack');
    const res = pk ? { head: this.rollPocket() } : this.rollPack();
    res.back = pk ? this.PK_DUP : this.PACK_DUP;
    // the prize is saved straight away, so closing the game mid-spin never loses it
    if (res.token) d.fuseTokens = (d.fuseTokens || 0) + 1;
    else if (d.owned.includes(res.head.id)) { res.dup = true; d.shards += res.back; }
    else { d.owned.push(res.head.id); if (Array.isArray(d.revoked)) d.revoked = d.revoked.filter((x) => x !== res.head.id); Save.gotHead(res.head.id); }
    Save.write();
    this.updateShop();
    // build the spinner strip; the prize sits at slot WIN
    const reel = document.getElementById('reel'), N = 36, WIN = 30, STEP = 96, VIEW = 680;
    reel.innerHTML = '';
    for (let i = 0; i < N; i++) {
      const it = i === WIN ? res : pk ? { head: this.rollPocket() } : (Math.random() < 0.06 ? { token: true } : { head: this.rollHead() });
      const cell = document.createElement('div');
      cell.className = 'reel-item ' + (it.token ? 'legend' : this.rarity(it.head)[0].toLowerCase().replace('legendary', 'legend'));
      const cv = document.createElement('canvas'); cv.width = 80; cv.height = 80;
      this.drawIcon(cv, it.token ? it : it.head);
      cell.appendChild(cv); reel.appendChild(cell);
    }
    this.openReveal(true);
    reel.style.transition = 'none'; reel.style.transform = 'translateX(0px)';
    void reel.offsetWidth;
    const target = WIN * STEP + 44 - VIEW / 2 + (Math.random() - 0.5) * 64;
    reel.style.transition = 'transform 4.4s cubic-bezier(0.1, 0.75, 0.16, 1)';
    reel.style.transform = `translateX(${-target}px)`;
    let last = -1, done = false;
    const tick = () => {
      if (done) return;
      const m = new DOMMatrixReadOnly(getComputedStyle(reel).transform);
      const idx = Math.floor((-m.m41 + VIEW / 2) / STEP);
      if (idx !== last) { last = idx; Sfx.play('click'); }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { done = true; this.revealPack(res); }, 4700);
  },
  openReveal(spinner) {
    const box = document.getElementById('pack-reveal');
    box.className = '';
    document.getElementById('reel-wrap').classList.toggle('hidden', !spinner);
    document.getElementById('pack-box').classList.toggle('hidden', !!spinner);
    this.packHead = null;
    if (!this.revealAnim) {
      const loop = (now) => {
        if (box.classList.contains('hidden')) { this.revealAnim = null; return; }
        const t = now / 1000, cv = document.getElementById('pack-cv');
        if (this.packHead && this.packHead.token) {
          const ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
          this.drawToken(ctx, 120, 100, 62, t);
        } else if (this.packHead) this.drawShopHead(cv, this.packHead, t);
        this.revealAnim = requestAnimationFrame(loop);
      };
      this.revealAnim = requestAnimationFrame(loop);
    }
  },
  closeReveal() { document.getElementById('pack-reveal').classList.add('hidden'); this.packHead = null; },
  showPrize(kind, color, name, note) {
    document.getElementById('reel-wrap').classList.add('hidden');
    document.getElementById('pack-box').classList.remove('hidden');
    const rar = document.getElementById('pack-rarity'); rar.textContent = kind; rar.style.color = color;
    document.getElementById('pack-name').textContent = name;
    document.getElementById('pack-note').textContent = note;
    document.getElementById('pack-btns').innerHTML = '';
  },
  prizeButton(txt, fn) {
    const b = document.createElement('button'); b.textContent = txt;
    b.onclick = () => { Sfx.play('click'); fn(); };
    document.getElementById('pack-btns').appendChild(b);
  },
  revealPack(res) {
    const back = () => { this.closeReveal(); this.openShop('packs'); };
    if (res.token) {
      this.packHead = { token: true };
      this.showPrize('LEGENDARY', '#ffd040', 'Fusion Token!', 'Combine two of your heads into a brand new one. It comes out different every time!');
      document.getElementById('pack-reveal').className = 'legend';
      Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 180);
      this.prizeButton('Fuse now!', () => { this.closeReveal(); this.openFuse(); });
      this.prizeButton('Later', back);
      return;
    }
    const h = res.head, [rname, rcol] = this.rarity(h);
    this.packHead = { id: h.id, accent: h.accent, dummy: Game.makeDummy(h.id) };
    this.showPrize(rname.toUpperCase(), rcol, h.name, res.dup ? `You already had it, so you get ${res.back || this.PACK_DUP} tokens back.` : `NEW ${h.pocket ? 'POCKET MONSTER' : 'HEAD'}! ${h.perk}`);
    document.getElementById('pack-reveal').className = rname.toLowerCase().replace('legendary', 'legend');
    Sfx.play('buy');
    if (!res.dup) this.prizeButton('Equip', () => { Save.data.equipped = h.id; Save.write(); back(); });
    this.prizeButton('OK', back);
  },
  renderPacks(grid) {
    const d = Save.data;
    const card = (title, text, btnText, btnClass, onClick) => {
      const c = document.createElement('div'); c.className = 'shop-card pack-card';
      const cv = document.createElement('canvas'); cv.width = 240; cv.height = 200;
      c.innerHTML = `<div class="name">${title}</div><div class="perk">${text}</div>`;
      c.prepend(cv);
      const b = document.createElement('button'); b.textContent = btnText; b.className = btnClass; b.onclick = onClick;
      c.appendChild(b); grid.appendChild(c);
      return { cv, b };
    };
    const p = card('Mystery Pack', `Spin for a random head! Rare chance (8%) to win a <b>Fusion Token</b>. Already have it? ${this.PACK_DUP} tokens back.`, '', '', () => this.openPack());
    const f = card('Fusion Lab', `Fusion Tokens: <b>${this.tokenText()}</b>. Mix 2 of your heads into a whole new one!${Save.data.srCode ? ' Skull Run skins too!' : ''}`, 'Fuse Heads',
      this.hasTokens() ? 'buy' : 'locked', () => { if (this.hasTokens()) { Sfx.play('click'); this.openFuse(); } else Sfx.play('deny'); });
    const pm = card('Pocket Monster Pack', `Catch a random <b>Pocket Monster</b>! Each one has its own attack on L / V. Common, Rare, Epic, or a super rare <b>LEGENDARY</b>. Already have it? ${this.PK_DUP} tokens back.`, '', '', () => this.openPack('pocket'));
    this.packBtn = p.b; this.pkBtn = pm.b;
    const cards = [{ cv: p.cv, kind: 'pack' }, { cv: pm.cv, kind: 'pocket' }, { cv: f.cv, kind: 'token' }];
    for (const c of [...(d.fused || []), ...(d.custom || [])]) if (d.owned.includes(c.id)) cards.push({ h: customAsHead(c) });
    return cards;
  },

  // ---------- FUSION LAB ----------
  openFuse() {
    this.show('fuse');
    this.fusePick = [null, null];
    const d = Save.data, grid = document.getElementById('fuse-grid');
    grid.innerHTML = '';
    this.fuseCells = [];
    // your own heads. Skull Run skins only show up after the Collab code (it gives you all of them).
    for (const h of HEADS.filter((x) => d.owned.includes(x.id) && (x.set !== 'skullrun' || d.srCode || (d.srGifted || []).includes(x.id)))) {
      const cell = document.createElement('button'); cell.className = 'fuse-cell';
      const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; this.drawIcon(cv, h);
      const nm = document.createElement('span'); nm.textContent = h.name;
      cell.append(cv, nm);
      cell.onclick = () => this.fuseSelect(h.id);
      grid.appendChild(cell); this.fuseCells.push({ cell, id: h.id });
    }
    if (this.fuseCells.length < 2) {
      const msg = document.createElement('p'); msg.className = 'sub'; msg.textContent = 'You need at least 2 heads to fuse. Buy or win another head first!';
      grid.appendChild(msg);
    }
    document.getElementById('fuse-a').onclick = () => { if (this.fusePick[0]) { this.fusePick[0] = null; Sfx.play('click'); this.updateFuse(); } };
    document.getElementById('fuse-b').onclick = () => { if (this.fusePick[1]) { this.fusePick[1] = null; Sfx.play('click'); this.updateFuse(); } };
    document.getElementById('fuse-go').onclick = () => this.fuseGo();
    document.getElementById('fuse-sell').onclick = () => this.sellFuseToken();
    document.getElementById('fuse-back').onclick = () => { Sfx.play('click'); this.openShop('packs'); };
    this.updateFuse();
    const loop = (now) => {
      const t = now / 1000;
      ['fuse-a', 'fuse-b'].forEach((sid, i) => {
        const cv = document.querySelector('#' + sid + ' canvas'), id = this.fusePick[i];
        if (!id) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); return; }
        if (!this.fuseDummies[i] || this.fuseDummies[i].head !== id) this.fuseDummies[i] = Game.makeDummy(id);
        this.drawShopHead(cv, { accent: headById(id).accent, dummy: this.fuseDummies[i] }, t + i);
      });
      this.fuseAnim = requestAnimationFrame(loop);
    };
    this.fuseDummies = [null, null];
    if (this.fuseAnim) cancelAnimationFrame(this.fuseAnim);
    this.fuseAnim = requestAnimationFrame(loop);
  },
  fuseSelect(id) {
    Sfx.play('click');
    const p = this.fusePick, at = p.indexOf(id);
    if (at >= 0) p[at] = null;
    else if (!p[0]) p[0] = id;
    else p[1] = id;
    this.updateFuse();
  },
  updateFuse() {
    const d = Save.data, p = this.fusePick;
    this.refreshFuseWallet();
    document.querySelector('#fuse-a span').textContent = p[0] ? headById(p[0]).name : 'Pick a head';
    document.querySelector('#fuse-b span').textContent = p[1] ? headById(p[1]).name : 'Pick a head';
    for (const c of this.fuseCells) c.cell.classList.toggle('on', p.includes(c.id));
    const ok = p[0] && p[1] && this.hasTokens();
    const go = document.getElementById('fuse-go');
    go.className = ok ? 'buy' : 'locked';
    go.textContent = this.hasTokens() ? (Save.data.srCode || Save.data.superCode ? 'Fuse! (free)' : 'Fuse! (1 token)') : 'No tokens';
  },
  fuseGo() {
    const d = Save.data, [a, b] = this.fusePick;
    if (!a || !b || !this.hasTokens()) { Sfx.play('deny'); return; }
    if (!d.srCode && !d.superCode) d.fuseTokens -= 1;   // the Collab code gives infinite tokens
    const f = makeFusion(a, b); fusionParts(f); fzFixEars(f);   // a whole new head, made from both
    d.fused = d.fused || [];
    d.fused.push(f); d.owned.push(f.id);
    Save.write();
    // a short "fusing" moment, then the new head appears
    this.openReveal(false);
    this.showPrize('FUSING...', '#ffffff', '', '');
    document.getElementById('pack-reveal').className = 'fusing';
    for (let i = 0; i < 8; i++) setTimeout(() => Sfx.play('click'), i * 110);
    setTimeout(() => {
      const H = customAsHead(f);
      this.packHead = { id: f.id, accent: f.tint, dummy: Game.makeDummy(f.id) };
      this.showPrize(f.gen > 1 ? `FUSION #${f.gen}` : 'NEW FUSION', f.tint, f.name, H.perk);
      document.getElementById('pack-reveal').className = 'legend';
      Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 160);
      this.prizeButton('Equip', () => { Save.data.equipped = f.id; Save.write(); this.closeReveal(); this.openShop('packs'); });
      this.prizeButton(this.hasTokens() ? 'Fuse again' : 'OK', () => { this.closeReveal(); if (this.hasTokens()) this.openFuse(); else this.openShop('packs'); });
    }, 950);
  },

  show(id) {
    for (const s of this.screens) document.getElementById('screen-' + s).classList.add('hidden');
    if (id) document.getElementById('screen-' + id).classList.remove('hidden');
    if (['menu', 'levels', 'sudie', 'pibble', 'heist', 'campaign'].includes(id)) { try { Campaign.active = null; } catch (e) { /* not loaded yet */ } }   // left the campaign
    if (id !== 'fuse' && this.fuseAnim) { cancelAnimationFrame(this.fuseAnim); this.fuseAnim = null; }
    if (id !== 'shop' && this.shopAnim) { cancelAnimationFrame(this.shopAnim); this.shopAnim = null; }
    document.getElementById('hud-buttons').classList.toggle('hidden', id !== null || Game.state !== 'playing');
    // secret code only: a button that jumps straight to this level's boss
    document.getElementById('btn-toboss').classList.toggle('hidden', !(Save.data.devUnlock && Game.def && Game.def.arena && !Game.bossDefeated));
  },

  action(a) {
    Sfx.init();
    Sfx.play('click');
    switch (a) {
      case 'play': this.openLevels(); break;
      case 'levels': Game.exitToLevels(); break;
      case 'next': if (Campaign.active) { Campaign.next(); break; } this.show(null); Game.startLevel(Game.levelNum + 1); this.show(null); break;
      case 'pausebtn': Game.pause(); break;
      case 'toboss': Game.teleportToBoss(); break;
      case 'holiday': this.openHoliday(); break;
      case 'sudie': this.openSudie(); break;
      case 'mp': MP.open(); break;
      case 'friends': Friends.open(); break;
      case 'friends-refresh': Friends.checkAll(); break;
      case 'buy-freeze': this.buyFreeze(); break;
      case 'reset': try { Reset.open(); } catch (e) { UI.show('reset'); Reset.oops(e); } break;
      case 'story': Story.open(); break;
      case 'pibble': openPibble(); break;
      case 'heist': openHeist(); break;
      case 'maker': Maker.open(); break;
      case 'skin-acc': this.openSkinAcc(); break;
      case 'campaign': Campaign.open(); break;
      case 'bossideas': BOSS_IDEAS.open(); break;
      case 'bi-send': BOSS_IDEAS.send(); break;
      case 'bi-mask': BOSS_IDEAS.makeMask(); break;
      case 'camp-sudie': case 'camp-pibble': case 'camp-heist': { const m = a.slice(5), i = Campaign.nextChapter(m); if (i > Campaign.modes[m].count) Campaign.scene(m, i); else Campaign.play(m, i); break; }
      case 'trade-send': Trade.send(); break;
      case 'chat': Chat.open(); break;
      case 'admin': Announce.open(); break;
      case 'ach': Progress.open(); break;
      case 'arena': Arena.open(); break;
      case 'arena-again': Arena.start(Arena.id); break;
      case 'arena-back': Arena.on = false; Arena.open(); break;
      case 'adm-unlock': Announce.unlock(document.getElementById('adm-pw').value); break;
      case 'adm-go': Announce.send(document.getElementById('adm-text').value); break;
      case 'adm-clear': Announce.send(''); break;
      case 'adm-gift-tokens': Announce.gift('tokens'); break;
      case 'adm-gift-skin': Announce.gift('skin'); break;
      case 'adm-gift-sr': Announce.gift('sr'); break;
      case 'adm-gift-srall': Announce.gift('srall'); break;
      case 'chat-send': Chat.send(); break;
      case 'chat-mute': Chat.toggleMute(); break;
      case 'reset-go': try { Reset.apply(); } catch (e) { Reset.oops(e); } break;
      case 'reset-all': try { Reset.everything(); } catch (e) { Reset.oops(e); } break;
      case 'friend-add': Friends.add(); break;
      case 'friend-copy': Friends.copyCode(); break;
      case 'gift-tokens': Friends.sendGift('tokens'); break;
      case 'gift-head': Friends.sendGift('head'); break;
      case 'mp-cancel': MP.cancelSearch(); MP.cleanupConn(); MP.open(); break;
      case 'mp-again': MP.again(); break;
      case 'mp-ai-yes': MP.playAI(); break;
      case 'mp-ai-no': MP.keepLooking(); break;
      case 'daily': this.openDaily(); break;
      case 'records': this.openRecords(); break;
      case 'code': this.openCode(); break;
      case 'code-submit': this.submitCode(); break;
      case 'backup': this.openBackup(); break;
      case 'backup-copy': this.backupCopy(); break;
      case 'backup-download': this.backupDownload(); break;
      case 'backup-load': document.getElementById('backup-file').click(); break;
      case 'shop':
        if (Game.state !== 'menu') { Game.state = 'menu'; Game.world = null; }
        this.openShop(); break;
      case 'howto': this.show('howto'); break;
      case 'controls': this.show('controls'); break;
      case 'credits': this.show('credits'); break;
      case 'ideas': IDEAS.show(); break;
      case 'sellheads': Sfx.play('click'); this.openSell(); break;
      case 'quests': Sfx.play('click'); QUESTS.show(); break;
      case 'idea-send': IDEAS.send(); break;
      case 'menu': Game.menuDummy = Game.makeDummy(Save.data.equipped); this.refreshMenu(); this.show('menu'); break;
      case 'resume': Game.resume(); break;
      case 'restart': this.show(null); Game.startLevel(Game.levelNum, true); this.show(null); break;
      case 'quit': Game.quitToMenu(); break;
    }
  },

  // Level select: replay any level you've reached. Levels unlock in order.
  // SUDIE SPECTACULAR: 16 level cards. Level 1 is always open; beat a level to open the next.
  openSudie(season) {
    if (season === undefined) season = this.sudieSeason || 1; this.sudieSeason = season;
    const CH = typeof S2_CHAPTERS !== 'undefined' ? S2_CHAPTERS.find((c) => c.tab === season) : null, s3 = !!CH && season >= 3, s2 = !!CH;
    const crest = document.querySelector('.sudie-crest'); if (crest) crest.src = (location.pathname.includes('/_src/') ? '../' : '') + 'images/sudie-crest.png';
    const grid = document.getElementById('sudie-grid'); grid.innerHTML = '';
    const panel = document.querySelector('.sudie-panel'); if (panel) { panel.classList.toggle('night', s2 && !s3); panel.classList.toggle('trip', season === 3); panel.classList.toggle('snow', season === 4); }
    const tabs = document.getElementById('sudie-seasons');
    if (tabs) { tabs.innerHTML = ''; for (const [k, label] of [[1, '&#9728; Season 1'], [2, '&#127769; Season 2: After Dark'], [3, '&#129430; Field Trip'], [4, '&#10052;&#65039; Snow Day <b>NEW!</b>']]) { const b = document.createElement('button'); b.innerHTML = label; b.className = k === season ? 'on' : ''; b.onclick = () => { Sfx.play('click'); this.openSudie(k); }; tabs.appendChild(b); } }
    const sub = document.querySelector('.sudie-sub'); if (sub) { if (!sub.dataset.s1) sub.dataset.s1 = sub.innerHTML; sub.innerHTML = season === 4 ? '12 levels in the snowy schoolyard &middot; SNOWBALL WAR &middot; 3 new bosses: FROSTY THE BULLY, THE YETI JANITOR and THE SNOWPLOW' : s3 ? '12 levels at the City Museum &middot; 3 new bosses: T-REX BONES, THE MUMMY and THE BUS' : s2 ? '24 levels at school... at NIGHT &middot; 8 new bosses (THE TEST, MISS DOUGLAS...) + 4 ROUND 2 rematches' : sub.dataset.s1; }
    const L = Save.data.levels || {};
    const FIRST = CH ? SUDIE2_FIRST + CH.from - 1 : SUDIE_FIRST, COUNT = CH ? CH.to - CH.from + 1 : SUDIE_COUNT, LVLS = CH ? SUDIE2_LEVELS.slice(CH.from - 1, CH.to) : SUDIE_LEVELS;
    for (let i = 1; i <= COUNT; i++) {
      const n = FIRST + i - 1, S = LVLS[i - 1], open = i === 1 || L['l' + (n - 1)] || Save.data.superCode, done = !!L['l' + n];
      // each level is a green school LOCKER: number plate, vents, handle; boss lockers show the boss's face and the level's name
      const card = document.createElement('div'); card.className = 'sudie-card' + (S.boss ? ' boss' : '') + (open ? '' : ' locked') + (done ? ' done' : '');
      card.innerHTML = `<div class="locker-vents"><i></i><i></i><i></i><i></i></div><div class="locker-num">${i}</div>` +
        (S.boss ? `<canvas width="96" height="96"></canvas><div class="locker-name">${S.title || S.name}</div>` : '<div class="locker-name parkour">PARKOUR</div>') +
        '<div class="locker-handle"></div>' + (done ? '<div class="locker-star">&#9733;</div>' : '') + ((Save.data.hallPasses || {})[n] ? '<div class="locker-pass" title="Golden Hall Pass found">&#127915;</div>' : '') + (open ? '' : '<div class="locker-lock">&#128274;</div>');
      if (open) card.onclick = () => { Sfx.play('click'); this.show(null); Game.startLevel(n, true); this.show(null); };
      grid.appendChild(card);
      if (S.boss) {   // draw the boss's face on the locker
        try {
          const cv = card.querySelector('canvas'), c = cv.getContext('2d'), A = { x1: 0, x2: 2000, floorY: 400, ceilY: 0 };
          const B = new (bossClass(S.boss))(0, 0, A); B.state = 'idle'; B.facing = 1; B.x = 0; B.y = 200 - B.h; B.lineT = 0;
          const k = 1.6 * 128 / B.h;   // every face the same size
          c.save(); c.translate(48, 54); c.scale(k, k); c.translate(-(B.x + B.w / 2), -(B.y + B.h - 124 * B.h / 128)); B.draw(c, 0); c.restore();
        } catch (e) { /* the face is just decoration */ }
      }
    }
    const ex = document.getElementById('sudie-extra');
    if (ex) {
      const H = HOLIDAY[s2 && !s3 ? 1004 : 1003], beat = (Save.data.holiday || {})[H.id];
      ex.innerHTML = `<span class="hp-count">&#127915; Golden Hall Passes: <b>${hallPassCount()} / ${hallPassTotal()}</b> <small>(one hidden in every level: find them all for the Golden Lion skin!)</small></span>`;
      const rb = document.createElement('button'); rb.className = 'rush-btn'; rb.innerHTML = `&#9876; ${s2 && !s3 ? 'After Dark' : 'Season 1'} BOSS RUSH${beat ? ' &#10003;' : ` <small>+${H.reward}</small>`}`;
      rb.onclick = () => { Sfx.play('click'); this.show(null); Game.startLevel(s2 && !s3 ? 1004 : 1003, true); this.show(null); }; ex.appendChild(rb);
    }
    this.show('sudie');
  },
  openHoliday() {
    const grid = document.getElementById('holiday-grid'); grid.innerHTML = '';
    const done = Save.data.holiday || {};
    for (const [n, H] of Object.entries(HOLIDAY)) {
      if (H.hide) continue;   // (Sudie Boss Rushes live on the Sudie screen)
      const card = document.createElement('div'); card.className = 'holiday-card';
      card.innerHTML = `<div class="hol-icon">${H.icon || '🦃'}</div><h3>${H.title}</h3><p>${H.blurb}</p><p class="hol-gift">${done[H.id] ? 'Beaten! Tokens only come the first time, but you can still play for fun.' : `First win: +${H.reward} token gift (tokens only the first time!)`}</p>`;
      const b = document.createElement('button'); b.textContent = 'Play'; b.onclick = () => { Sfx.play('click'); this.show(null); Game.startLevel(+n, true); this.show(null); };
      card.appendChild(b); grid.appendChild(card);
    }
    const soon = document.createElement('div'); soon.className = 'holiday-card soon';
    soon.innerHTML = '<div class="hol-icon">🎄</div><h3>Christmas Boss</h3><p>Coming soon...</p>';
    grid.appendChild(soon);
    this.show('holiday');
  },

  openLevels(page) {
    this.show('levels');
    const d = Save.data;
    // pages of 20 levels; open on the page with the newest level you've reached
    if (page === undefined) { let top = 1; for (let n = 1; n <= PLANNED_LEVELS; n++) if (d.levels['l' + n]) top = n + 1; page = Math.min(Math.floor((Math.min(top, PLANNED_LEVELS) - 1) / 20), Math.ceil(PLANNED_LEVELS / 20) - 1); }
    this.levelPage = page;
    const tabs = document.getElementById('level-tabs');
    tabs.innerHTML = '';
    for (let i = 0; i < Math.ceil(PLANNED_LEVELS / 20); i++) {
      const tb = document.createElement('button'); tb.textContent = `${i * 20 + 1}–${i * 20 + 20}`; tb.className = i === page ? 'on' : '';
      tb.addEventListener('click', () => { Sfx.play('click'); this.openLevels(i); }); tabs.appendChild(tb);
    }
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    for (let n = page * 20 + 1; n <= page * 20 + 20; n++) {
      const built = !!LEVELS[n];
      const unlocked = built && (n === 1 || d.levels['l' + (n - 1)] || d.devUnlock);
      const cleared = !!d.levels['l' + n];
      const best = d.best['l' + n];
      const b = document.createElement('button');
      b.className = 'lvl' + (unlocked ? '' : ' locked') + (cleared ? ' cleared' : '') + (isBossLevel(n) ? ' boss' : '');
      b.innerHTML = `<span class="num">${n}</span>` + (levelName(n) ? `<span class="lname">${levelName(n)}</span>` : '') +
        (isBossLevel(n) ? '<span class="tag">BOSS</span>' : '') +
        `<span class="info">${!built ? 'Coming soon' : !unlocked ? 'Locked' : best ? 'Best ' + fmtTime(best, true) : 'Not cleared'}</span>` +
        (built && unlocked && d.shardBest && d.shardBest['l' + n] !== undefined ? `<span class="info shards">Tokens ${d.shardBest['l' + n]}</span>` : '') +
        (d.resume && d.resume.level === n ? `<span class="info cont">&#9654; Continue${d.resume.checkpoint ? ' · CP ' + d.resume.checkpoint : ''}</span>` : '');
      if (unlocked) b.addEventListener('click', () => { Sfx.play('click'); this.show(null); Game.startLevel(n); this.show(null); });
      grid.appendChild(b);
    }
  },

  // Code entry (only a hash is stored).
  CODE_HASHES: ['85e87bdcf74aec5e252bf97628cfc231d5660993c9cf59265bc724539610e263'],   // the admin code (only its fingerprint is stored)
  // COLLAB CODE (made with the Skull Run team): Skull Run skins + infinite Fusion Tokens
  SPECIAL_HASH: '3754265089f95e4c6b12e64341875192dd20c8d8690c181975351f85d23dfb0d',
  FZ_SELL: 50,
  sellFuseToken() {   // only REAL Fusion Tokens can be sold (not the endless ones from codes)
    const d = Save.data;
    if (!((d.fuseTokens || 0) > 0)) { Sfx.play('deny'); document.getElementById('fuse-tokens').textContent = 'No Fusion Tokens to sell!'; setTimeout(() => this.refreshFuseWallet(), 1400); return; }
    d.fuseTokens -= 1; d.shards += this.FZ_SELL; Save.write(); Sfx.play('buy'); this.refreshMenu(); this.refreshFuseWallet();
  },
  refreshFuseWallet() { document.getElementById('fuse-tokens').textContent = `Fusion Tokens: ${this.tokenText()}`; const b = document.getElementById('fuse-sell'); if (b) b.textContent = `Sell 1 Fusion Token: +${this.FZ_SELL} tokens (you have ${Save.data.fuseTokens || 0} to sell)`; },
  hasTokens() { return !!Save.data.srCode || !!Save.data.superCode || Save.data.fuseTokens > 0; },
  tokenText() { return Save.data.srCode || Save.data.superCode ? '\u221e' : String(Save.data.fuseTokens || 0); },
  // ---------- BACKUP: copy / download / load your whole save ----------
  openBackup() {
    this.show('backup');
    document.getElementById('backup-text').value = Save.exportCode();
    document.getElementById('backup-msg').innerHTML = '&nbsp;';
    const f = document.getElementById('backup-file');
    if (!f.dataset.bound) {
      f.dataset.bound = '1';
      f.addEventListener('change', () => {
        const file = f.files && f.files[0]; if (!file) return;
        file.text().then((txt) => {
          const ok = Save.importCode(txt);
          Sfx.play(ok ? 'buy' : 'deny');
          document.getElementById('backup-msg').textContent = ok ? 'Backup loaded! Your progress is back.' : 'That file is not a Hallow Heads backup.';
          document.getElementById('backup-text').value = Save.exportCode();
          this.refreshMenu();
        });
        f.value = '';
      });
    }
  },
  backupCopy() {
    const ta = document.getElementById('backup-text'), msg = document.getElementById('backup-msg');
    ta.value = Save.exportCode();
    const done = () => { Sfx.play('click'); msg.textContent = 'Copied! Paste it somewhere safe.'; };
    try { navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); document.execCommand('copy'); done(); }); }
    catch (e) { ta.select(); try { document.execCommand('copy'); done(); } catch (e2) { msg.textContent = 'Select the code and copy it.'; } }
  },
  backupDownload() {
    const text = Save.exportCode(), d = new Date();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = `hallow-heads-backup-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}.txt`;
    document.body.appendChild(a); a.click(); a.remove();
    Sfx.play('click'); document.getElementById('backup-msg').textContent = 'Backup file downloaded!';
  },

  // the SUPER SECRET code: every level, every head, infinite tokens and infinite Fusion Tokens.
  // (Only its fingerprint is stored, so nobody can read the code out of the game files.)
  SUPER_HASH: 'a28f84ab0fad6b51f016a7a4d48bad21ab291ee4b6fb6a4e36cd691df0a0656e',
  async redeemSuper(raw, msg) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hallowheads-super:' + raw.toLowerCase().replace(/[^a-z0-9]/g, '')));
      const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hash !== this.SUPER_HASH) return false;
    } catch (e) { return false; }
    Save.data.superCode = true;
    this.applySuper();
    Save.write();
    Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 180); setTimeout(() => Sfx.play('buy'), 360);
    msg.textContent = 'SUPER SECRET CODE!! Every level, every head, every attack, infinite tokens and infinite Fusion Tokens!';
    this.refreshMenu();
    return true;
  },
  // keeps a super-code save topped up (runs every time the menu is shown)
  applySuper() {
    const d = Save.data;
    if (!d.superCode) return;
    d.devUnlock = true; d.codeV = 2; d.revoked = [];
    d.unlocks = d.unlocks || {}; for (const a of ATTACKS) d.unlocks[a.id] = true;   // every attack
    // every head from THIS game. Skull Run heads only ever come from the Collab code.
    for (const h of HEADS) if (h.set !== 'skullrun' && !h.code && !h.gift && !['rosie', 'ralph', 'mj'].includes(h.id) && !d.owned.includes(h.id)) d.owned.push(h.id);   // (the dogs have to be bought, even with the code)
    // Skull Run heads NEVER come from this code. If they weren't from the Collab code, they go away.
    if (!d.collabUsed) {
      d.srCode = false;
      d.owned = d.owned.filter((id) => !String(id).startsWith('sr_') || (d.srGifted || []).includes(id));   // (Skull Run skins the admin GAVE you stay)
      if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
    }
    if (d.shards < 1e9) d.shards = 1e9;   // "infinite": it never runs out (shown as ∞)
  },
  coinText(n) { return Save.data.superCode ? '\u221e' : String(n); },

  // the COLLAB code was TURNED OFF (Dec 2026): typing it does nothing now. (People who already used it keep what they got.)
  async redeemCollab(raw, msg) {
    return false;
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hallowheads-collab:' + raw.toLowerCase().replace(/\s+/g, '')));
      const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hash !== this.SPECIAL_HASH) return false;
    } catch (e) { return false; }
    const d = Save.data;
    let n = 0;
    for (const h of HEADS) if (h.set === 'skullrun' && !d.owned.includes(h.id)) { d.owned.push(h.id); n++; }
    d.srCode = true; d.collabUsed = true;
    Save.write();
    Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 180);
    msg.textContent = n ? `Collab code!! You got ${n} Skull Run skins AND infinite Fusion Tokens!` : 'Collab code!! You already have all the Skull Run skins and infinite Fusion Tokens!';
    this.refreshMenu();
    return true;
  },
  // the BENSONLY code: +500,000 tokens AND Spirit Swarm. ONE time per device. (Only its fingerprint is stored.)
  BENS_HASH: 'f306ac0d72b818c84966c78fc218099f65b7ccf06cce1052f7bedf2bd2c0b6c2',
  async redeemBens(raw, msg) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hallowheads-bens:' + raw.toLowerCase().replace(/[^a-z0-9]/g, '')));
      const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hash !== this.BENS_HASH) return false;
    } catch (e) { return false; }
    const d = Save.data;
    if (d.bensOnly) { Sfx.play('deny'); msg.textContent = 'BENSONLY was already used on this device. (It only works once.)'; return true; }
    d.bensOnly = true; d.shards += 500000; d.unlocks.batswarm = true; Save.write();
    Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 180); setTimeout(() => Sfx.play('buy'), 360);
    msg.textContent = "BEN'S ONLY! +500,000 tokens AND Spirit Swarm (press E)!";
    this.refreshMenu();
    return true;
  },
  // the TOTEM code: gives the Pet Totem Pole head (MJ, Rosie and Ralph stacked). (Only its fingerprint is stored.)
  TOTEM_HASH: 'fbb8f134710972e41c09c6385990ad1594bf8356ee012e19519d4a6e1258aa3d',
  async redeemTotem(raw, msg) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hallowheads-totem:' + raw.toLowerCase().replace(/[^a-z0-9]/g, '')));
      const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hash !== this.TOTEM_HASH) return false;
    } catch (e) { return false; }
    const d = Save.data;
    if (!d.owned.includes('totem')) { d.owned.push('totem'); Save.gotHead('totem'); }
    d.equipped = 'totem'; Save.write(); if (Game.makeDummy) Game.menuDummy = Game.makeDummy('totem');
    Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 180);
    msg.textContent = 'PET TOTEM POLE unlocked! MJ, Rosie and Ralph, stacked up. You are wearing it now!';
    this.refreshMenu();
    return true;
  },
  // the EMPLOYEE code: +1,000 tokens EVERY time you type it. (Only its fingerprint is stored.)
  EMPLOYEE_HASH: 'e9b2216ecab7cfd7ac9c86b4464454ac56078168e5edae120ff6b247c403e1de',
  async redeemEmployee(raw, msg) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hallowheads-employee:' + raw.toLowerCase().replace(/[^a-z0-9]/g, '')));
      const hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hash !== this.EMPLOYEE_HASH) return false;
    } catch (e) { return false; }
    const d = Save.data;
    d.shards += 1000; Save.write(); Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 180);   // +1,000 EVERY time it's typed
    msg.textContent = 'EMPLOYEE CODE! +1,000 tokens!';
    this.refreshMenu();
    return true;
  },
  openCode() {
    this.show('code');
    const inp = document.getElementById('code-input');
    inp.value = ''; document.getElementById('code-msg').innerHTML = '&nbsp;';
    setTimeout(() => inp.focus(), 50);
    if (!inp.dataset.bound) { inp.dataset.bound = '1'; inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.submitCode(); e.stopPropagation(); }); }
  },
  async submitCode() {
    const inp = document.getElementById('code-input'), msg = document.getElementById('code-msg');
    if (inp.value.trim() && await Announce.tryCode(inp.value)) { inp.value = ''; Save.data.isAdmin = true; Save.write(); this.refreshMenu(); Announce.open(); return; }   // the announcement password opens the 📢 Admin panel
    const text = 'hallowheads2:' + inp.value.toLowerCase().replace(/[\s,.!]/g, '');   // capitals, spaces and commas don't matter
    let hash = '';
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch (e) { msg.textContent = 'Codes need the online version of the game.'; return; }
    if (!this.CODE_HASHES.includes(hash)) {
      if (await this.redeemSuper(inp.value, msg)) { inp.value = ''; return; }
      if (await this.redeemEmployee(inp.value, msg)) { inp.value = ''; return; }
      if (await this.redeemBens(inp.value, msg)) { inp.value = ''; return; }
      if (await this.redeemTotem(inp.value, msg)) { inp.value = ''; return; }
      if (Save.importCode(inp.value)) { Sfx.play('buy'); msg.textContent = 'Backup code loaded! Your progress is back.'; inp.value = ''; this.refreshMenu(); return; }
      Sfx.play('deny'); msg.textContent = 'Wrong code.'; inp.value = ''; return;
    }
    const d = Save.data;
    d.devUnlock = true; d.codeV = 2; d.isAdmin = true;    // every level can be picked (and the 📢 Admin panel shows up)
    // ONLY the first time: +1,000 tokens. (No free heads: those are earned / bought.)
    const first = !d.adminTokens;
    if (first) { d.adminTokens = true; d.shards += 1000; }
    Save.write();
    Sfx.play('buy');
    msg.textContent = first ? 'Code accepted! All levels unlocked, and +1,000 tokens!' : 'Code accepted! All levels unlocked. (The 1,000 tokens only come the first time.)';
    inp.value = '';
    this.refreshMenu();
  },

  refreshMenu() {
    this.applySuper();
    const d = Save.data;
    { const ab = document.getElementById('admin-btn'); if (ab) ab.classList.toggle('hidden', !d.isAdmin); }
    try { Progress.badge(); Progress.check(); } catch (e) { /* progress not loaded yet */ }
    try { const n = Chat.unread(), fb = document.querySelector('#screen-menu .friends-btn'); if (fb) fb.textContent = n ? `Friends 💬${n}` : 'Friends'; } catch (e) { /* chat not loaded yet */ }
    document.getElementById('menu-candy').innerHTML = `Tokens: <b>${this.coinText(d.shards)}</b>`;
    document.getElementById('menu-equipped').innerHTML = 'Head: <b></b>';
    document.querySelector('#menu-equipped b').textContent = headById(d.equipped).name;
    const cleared = Object.keys(d.levels).filter((k) => d.levels[k]).length;
    document.getElementById('menu-progress').innerHTML = `Levels cleared: <b>${cleared}</b>`;
    document.getElementById('btn-daily').classList.toggle('ready', !this.dailyInfo().claimed);
    try { document.getElementById('btn-quests').classList.toggle('ready', QUESTS.anyReady()); } catch (e) { /* ignore */ }
  },

  openShop(setId = this.shopSet || 'creepy') {
    this.show('shop');
    this.shopSet = setId;
    // page tabs: Creepy Collection / Christmas / Thanksgiving
    const tabs = document.getElementById('shop-tabs');
    tabs.innerHTML = '';
    for (const s of [...HEAD_SETS.filter((x) => !x.secret || Save.data.srCode || (x.id === 'skullrun' && (Save.data.srGifted || []).length)), { id: 'packs', name: 'Mystery Packs' }]) {
      const b = document.createElement('button');
      b.textContent = s.name + (s.season ? (setOnSale(s.id) ? ' · ON SALE' : '') : '');
      b.className = (s.id === setId ? 'on ' : '') + 'set-' + s.id;
      b.addEventListener('click', () => { Sfx.play('click'); this.openShop(s.id); });
      tabs.appendChild(b);
    }
    const set = HEAD_SETS.find((s) => s.id === setId) || { name: 'Mystery Packs' };
    document.querySelector('#screen-shop .season').textContent = set.season ? `Limited: ${set.season}` : set.name;
    const grid = document.getElementById('shop-grid');
    grid.innerHTML = '';
    const canvases = [];
    const extra = setId === 'packs' ? this.renderPacks(grid) : [];
    for (const c of extra) if (c.h) {
      const h = c.h, card = document.createElement('div'); card.className = 'shop-card';
      const cv = document.createElement('canvas'); cv.width = 240; cv.height = 200;
      const name = document.createElement('div'); name.className = 'name'; name.textContent = h.name;
      const perk = document.createElement('div'); perk.className = 'perk'; perk.textContent = h.perk;
      const btn = document.createElement('button'); btn.addEventListener('click', () => this.shopClick(h));
      card.append(cv, name, perk, btn); grid.appendChild(card);
      canvases.push({ cv, h, card, btn, sell: this.addSellBtn(card, h), dummy: Game.makeDummy(h.id) });
    } else canvases.push(c);
    for (const h of HEADS.filter((x) => (x.set || 'creepy') === setId)) {
      const card = document.createElement('div');
      card.className = 'shop-card';
      const cv = document.createElement('canvas');
      cv.width = 240; cv.height = 200;
      const name = document.createElement('div'); name.className = 'name'; name.textContent = h.name;
      const perk = document.createElement('div'); perk.className = 'perk'; perk.textContent = h.perk;
      const btn = document.createElement('button');
      btn.addEventListener('click', () => this.shopClick(h));
      card.append(cv, name, perk, btn);
      grid.appendChild(card);
      canvases.push({ cv, h, card, btn, sell: this.addSellBtn(card, h), dummy: Game.makeDummy(h.id) });
    }
    this.shopCards = canvases;
    this.updateShop();
    const tick = (now) => {
      const t = now / 1000;
      for (const c of this.shopCards) {
        const ctx = c.cv.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, 240, 200);
        if (c.kind === 'pack') { this.drawPackBox(ctx, t); continue; }
        if (c.kind === 'pocket') { this.drawPocketBox(ctx, t); continue; }
        if (c.kind === 'token') { this.drawToken(ctx, 120, 100, 54, t); continue; }
        const g = ctx.createRadialGradient(120, 110, 10, 120, 110, 100);
        g.addColorStop(0, c.h.accent + '44'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 200);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 120, 182, 46, 8);
        ctx.translate(120, 182);
        ctx.scale(4, 4);
        const d = c.dummy; d.anim = t; d.facing = 1; d.x = -d.w / 2; d.y = -d.h;
        drawPlayer(ctx, d, t + c.h.price * 0.01);
      }
      this.shopAnim = requestAnimationFrame(tick);
    };
    if (this.shopAnim) cancelAnimationFrame(this.shopAnim);
    this.shopAnim = requestAnimationFrame(tick);
  },

  drawShopHead(cv, c, t) {
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, k = H / 50;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, H / 2);
    g.addColorStop(0, c.accent + '44'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, W / 2, H - 18 * k / 4, 11.5 * k, 2 * k);
    ctx.translate(W / 2, H - 18 * k / 4); ctx.scale(k, k);
    const d = c.dummy; d.anim = t; d.facing = 1; d.x = -d.w / 2; d.y = -d.h;
    drawPlayer(ctx, d, t);
  },
  drawPackBox(ctx, t) {
    const g = ctx.createRadialGradient(120, 105, 10, 120, 105, 100);
    g.addColorStop(0, 'rgba(200,120,255,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 200);
    ctx.translate(120, 108 + Math.sin(t * 2) * 5); ctx.rotate(Math.sin(t * 1.3) * 0.06);
    ctx.fillStyle = lin(ctx, 0, -55, 0, 55, ['#7a3ad8', '#3a1468']); Draw.rr(ctx, -55, -50, 110, 100, 12); ctx.fill();
    ctx.fillStyle = '#c8323c'; ctx.fillRect(-9, -50, 18, 100); ctx.fillRect(-55, -9, 110, 18);
    ctx.fillStyle = '#ffd040'; setGlow(ctx, '#ffb000', 14); ctx.font = '900 54px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 3); clearGlow(ctx);
  },

  drawPocketBox(ctx, t) {   // a green-and-gold pack with three Pocket Monsters peeking out
    const g = ctx.createRadialGradient(120, 105, 10, 120, 105, 100);
    g.addColorStop(0, 'rgba(120,255,160,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 200);
    ctx.save(); ctx.translate(120, 118 + Math.sin(t * 2) * 4); ctx.rotate(Math.sin(t * 1.3) * 0.05);
    for (const [id, x, y] of [['pk_sprout', -38, -44], ['pk_starwyrm', 0, -54], ['pk_embit', 38, -44]]) { ctx.save(); ctx.translate(x, y); ctx.scale(2.1, 2.1); drawHead(ctx, id, t + x); ctx.restore(); }
    ctx.fillStyle = lin(ctx, 0, -40, 0, 50, ['#2ab86a', '#0e5a34']); Draw.rr(ctx, -58, -34, 116, 84, 12); ctx.fill();
    ctx.fillStyle = '#ffd040'; ctx.fillRect(-58, -6, 116, 12);
    ctx.fillStyle = '#ffffff'; setGlow(ctx, '#ffd040', 10); ctx.font = '900 20px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('POCKET', 0, -18); ctx.fillText('MONSTERS', 0, 26); clearGlow(ctx);
    ctx.restore();
  },
  updateShop() {
    const d = Save.data;
    document.getElementById('shop-candy').textContent = `Tokens: ${this.coinText(d.shards)}`;
    if (this.packBtn && this.packBtn.isConnected) {
      this.packBtn.textContent = `Open - ${this.PACK_PRICE} tokens`;
      this.packBtn.className = d.shards >= this.PACK_PRICE ? 'buy' : 'locked';
    }
    if (this.pkBtn && this.pkBtn.isConnected) {
      this.pkBtn.textContent = `Open - ${this.PK_PRICE} tokens`;
      this.pkBtn.className = d.shards >= this.PK_PRICE ? 'buy' : 'locked';
    }
    for (const c of this.shopCards) {
      if (!c.h) continue;
      const owned = d.owned.includes(c.h.id), eq = d.equipped === c.h.id;
      if (c.sell) {
        const can = owned && this.canSell(c.h);
        c.sell.classList.toggle('hidden', !can);
        c.sell.textContent = `Sell - ${this.sellPrice(c.h)}`;
      }
      c.card.classList.toggle('equipped', eq);
      c.btn.className = '';
      if (eq) { c.btn.textContent = 'Equipped'; c.btn.classList.add('on'); }
      else if (owned) c.btn.textContent = 'Equip';
      else if (c.h.code) { c.btn.textContent = 'Secret code only'; c.btn.classList.add('locked'); }
      else if (c.h.pocket) { c.btn.textContent = `${c.h.pocket}: Pocket Monster Pack only`; c.btn.classList.add('locked'); }
      else if (c.h.gift) { c.btn.textContent = 'Gift from the game maker only'; c.btn.classList.add('locked'); }
      else if (c.h.mprank) { c.btn.textContent = `Reach ${c.h.mprank} rank in Multiplayer`; c.btn.classList.add('locked'); }
      else if (c.h.streak) { c.btn.textContent = `Streak: Day ${Math.min(this.dailyInfo().claimed ? this.dailyInfo().day : this.dailyInfo().day - 1, c.h.streak)} / ${c.h.streak}`; c.btn.classList.add('locked'); }
      else if (c.h.set && !setOnSale(c.h.set)) {
        c.btn.textContent = `Back ${HEAD_SETS.find((s) => s.id === c.h.set).season}`;
        c.btn.classList.add('locked');
      } else {
        c.btn.textContent = `Buy - ${c.h.price} tokens`;
        c.btn.classList.add(d.shards >= c.h.price ? 'buy' : 'locked');
      }
    }
  },

  // ---------- SELLING HEADS ----------
  // Every head sells for HALF of its price.
  // You can NOT sell: fusion / custom heads, the free World Collection heads, Hollow Mask, or Skull Run skins.
  sellPrice(h) { return Math.floor((h.price || 0) / 2); },
  canSell(h) {
    const d = Save.data;
    if (d.superCode) return false;                                   // super code already has every head and infinite tokens
    if (!HEADS.includes(h)) return false;                            // fused and custom heads are not in HEADS
    if (!(h.price > 0) || h.set === 'world' || String(h.id).startsWith('sr_')) return false;
    return d.owned.includes(h.id);
  },
  addSellBtn(card, h) {
    const b = document.createElement('button'); b.className = 'sell-btn hidden';
    b.addEventListener('click', (e) => { e.stopPropagation(); this.sellFrom = 'shop'; this.askSell(h); });
    card.appendChild(b);
    return b;
  },
  askSell(h) {
    if (!this.canSell(h)) { Sfx.play('deny'); return; }
    const price = this.sellPrice(h);
    Sfx.play('click');
    this.openReveal(false);
    this.packHead = { id: h.id, accent: h.accent, dummy: Game.makeDummy(h.id) };
    this.showPrize('SELL THIS HEAD?', '#ff8a5a', h.name,
      `You get ${price} tokens, but this head and its power will be GONE. ` +
      `To get it back you would have to buy it again for ${h.price} tokens.`);
    document.getElementById('pack-reveal').className = 'sell';
    const back = () => { this.closeReveal(); if (this.sellFrom === 'sell') this.openSell(); else this.openShop(this.shopSet); };
    this.prizeButton(`Sell for ${price}`, () => { this.sellHead(h); back(); });
    this.prizeButton('Keep it', back);
  },
  // the Sell Heads screen (from the home menu): every head you can sell, in one place
  openSell() {
    this.show('sellheads');
    const d = Save.data, grid = document.getElementById('sell-grid');
    document.getElementById('sell-candy').textContent = `Tokens: ${this.coinText(d.shards)}`;
    grid.innerHTML = '';
    const heads = HEADS.filter((h) => this.canSell(h)).sort((a, b) => b.price - a.price);
    this.sellCards = [];
    if (!heads.length) {
      const p = document.createElement('p'); p.className = 'sub sell-empty';
      p.textContent = d.superCode ? 'The super secret code already gives you every head, so there is nothing to sell.'
        : 'You have no heads to sell yet. Buy heads in the Heads Shop or win them in Mystery Packs!';
      grid.appendChild(p);
    }
    for (const h of heads) {
      const card = document.createElement('div'); card.className = 'shop-card' + (d.equipped === h.id ? ' equipped' : '');
      const cv = document.createElement('canvas'); cv.width = 240; cv.height = 200;
      const name = document.createElement('div'); name.className = 'name'; name.textContent = h.name;
      const info = document.createElement('div'); info.className = 'perk';
      info.textContent = `Bought for ${h.price}` + (d.equipped === h.id ? ' (wearing now)' : '');
      const btn = document.createElement('button'); btn.className = 'buy'; btn.textContent = `Sell - ${this.sellPrice(h)}`;
      btn.addEventListener('click', () => { this.sellFrom = 'sell'; this.askSell(h); });
      card.append(cv, name, info, btn); grid.appendChild(card);
      this.sellCards.push({ cv, h, dummy: Game.makeDummy(h.id), accent: h.accent });
    }
    const tick = (now) => {
      if (document.getElementById('screen-sellheads').classList.contains('hidden')) { this.sellAnim = null; return; }
      for (const c of this.sellCards) this.drawShopHead(c.cv, { accent: c.accent, dummy: c.dummy }, now / 1000);
      this.sellAnim = requestAnimationFrame(tick);
    };
    if (this.sellAnim) cancelAnimationFrame(this.sellAnim);
    this.sellAnim = requestAnimationFrame(tick);
  },
  sellHead(h) {
    if (!this.canSell(h)) return;
    const d = Save.data;
    d.owned = d.owned.filter((x) => x !== h.id);
    if (d.equipped === h.id) d.equipped = 'mask';
    d.sold = d.sold || {}; d.sold[h.id] = Date.now();                // remembered so an old backup can't bring it back
    d.shards += this.sellPrice(h);
    Save.write();
    Sfx.play('buy');
  },

  shopClick(h) {
    const d = Save.data;
    if (d.equipped === h.id) return;
    if (d.owned.includes(h.id)) { d.equipped = h.id; Sfx.play('click'); }
    else if (h.set && !setOnSale(h.set)) { Sfx.play('deny'); return; }
    else if (h.streak || h.pocket || h.code || h.mprank || h.gift) { Sfx.play('deny'); return; }   // streak skins and Pocket Monsters can't be bought   // streak skins can't be bought, only earned
    else if (d.shards >= h.price) { d.shards -= h.price; d.owned.push(h.id); d.equipped = h.id; if (Array.isArray(d.revoked)) d.revoked = d.revoked.filter((x) => x !== h.id); Save.gotHead(h.id); QUESTS.track('buyhead'); Sfx.play('buy'); }
    else { Sfx.play('deny'); return; }
    Save.write();
    this.updateShop();
  },

  // ACCESSORIES on the skin you're wearing (saved per skin)
  openSkinAcc() {
    const d = Save.data, id = d.equipped, h = headById(id);
    d.headAcc = d.headAcc || {}; const list = d.headAcc[id] = (d.headAcc[id] || []).filter((k) => ACCESSORIES.some(([a]) => a === k));
    document.getElementById('skinacc-who').textContent = `For: ${h.name}`;
    const draw = () => { const cv = document.getElementById('skinacc-prev'), c = cv.getContext('2d'); c.clearRect(0, 0, 160, 160); c.save(); c.translate(80, 92); c.scale(4.2, 4.2); drawHead(c, id, 0, {}); if (!(customHead(id) && customHead(id).photo)) drawAccessories(c, list, false); c.restore(); };
    const box = document.getElementById('skinacc-list'); box.innerHTML = '';
    for (const [k, label] of ACCESSORIES) {
      const b = document.createElement('button'); b.className = 'bi-opt' + (list.includes(k) ? ' on' : ''); b.textContent = label;
      b.onclick = () => { const i = list.indexOf(k); if (i >= 0) list.splice(i, 1); else { if (list.length >= 4) list.shift(); list.push(k); }
        if (customHead(id) && customHead(id).photo) customHead(id).acc = list.slice();   // photo masks keep theirs on the mask
        box.querySelectorAll('button').forEach((x, j) => x.classList.toggle('on', list.includes(ACCESSORIES[j][0]))); Save.write(); draw(); Game.menuDummy = Game.makeDummy(id); Sfx.play('click'); };
      box.appendChild(b);
    }
    this.show('skinacc'); draw();
  },
  showVictory(stats, newUnlock, best, record) {
    document.getElementById('victory-stats').innerHTML =
      `<div><b>${fmtTime(stats.time, true)}</b>Your time</div>` +
      `<div><b>${fmtTime(best, true)}</b>${record ? '<span class="rec">NEW BEST!</span>' : 'Best time'}</div>` +
      `<div><b>${stats.deaths}</b>Deaths</div><div><b>${stats.shards} / ${Game.shardTotal}</b>Tokens</div>`;
    const na = nextAttack();
    if (newUnlock) {
      document.querySelector('#screen-victory .unlock-title').textContent = 'New Attack Unlocked';
      document.querySelector('#screen-victory .unlock-name').textContent = newUnlock.name;
      document.querySelector('#screen-victory .unlock-desc').innerHTML = `Press <kbd>${newUnlock.key}</kbd>. ${newUnlock.desc}`;
    } else {
      document.querySelector('#screen-victory .unlock-title').textContent = na ? 'Next attack' : 'All attacks unlocked';
      document.querySelector('#screen-victory .unlock-name').textContent = na ? na.name : '';
      document.querySelector('#screen-victory .unlock-desc').textContent = na ? `Unlocks after you beat Level ${na.level}. A new attack every 20 levels!` : '';
    }
    const nb = document.getElementById('btn-next');
    const sd = Game.def.sudie, pb = Game.def.pibble, hb = Game.def.heist, s2 = Game.def.sudie2;
    const hasNext = s2 ? s2 < SUDIE2_COUNT && s2 !== s2Chapter(s2).to : sd ? sd < SUDIE_COUNT : pb ? pb < PIBBLE_COUNT : hb ? hb < HEIST_COUNT : !!LEVELS[Game.levelNum + 1];
    nb.disabled = !hasNext;
    nb.textContent = s2 ? (hasNext ? sudie2Label(s2 + 1) : `${s2Chapter(s2).name} done!`) : hb ? (hasNext ? `Palm Bay ${hb + 1}` : 'Palm Bay saved!') : pb ? (hasNext ? `Pibble ${pb + 1}` : 'You ESCAPED!') : sd ? (hasNext ? `Sudie ${sd + 1}` : 'Sudie Spectacular beaten!') : hasNext ? `Level ${Game.levelNum + 1}` : `Level ${Game.levelNum + 1} coming soon`;
    document.querySelector('#screen-victory h2').textContent = hb ? `Palm Bay ${hb} Complete!` : pb ? `Pibble ${pb} Complete!` : sd ? `Sudie ${sd} Complete!` : `Level ${Game.levelNum} Complete!`;
    const STORY_END = {
      20: 'The Frozen Widow falls... and the ice cracks beneath you. You fall deep, deep underground. Something down there is awake.',
      30: 'The Troll crashes to the ground. Far below, you hear ticking...',
      40: 'The Grandfather Clock stops. The floor gives way to a burning cathedral below.',
      50: 'The Hollow Saint burns out. Beyond it, there is only the Void.',
      60: 'The Void King is gone. Far above, a crack of light... you start to climb.',
      70: 'The Mire Hag sinks into the bog. Somewhere ahead, carnival music starts to play...',
      80: 'Mr. Giggles stops laughing. The tents fold into darkness... but the blood moon is still watching.',
      110: 'The Light Eater bursts, and every light it ever swallowed flies back into the world. You can see again.',
      111: 'The ghost butler slams into the wall and fades away... but the mansion is huge, and the halls go on and on. On to the gallery...',
      120: 'THE WATCHER\'s giant eye cracks... and closes for good. The portraits stop staring. The mansion goes quiet, the sun comes up, and the whole world is finally free. YOU BEAT HALLOW HEADS!',
      100: 'The Iron Beast rolls to a stop, and its red light goes out. The fog lifts... for the first time, you can see the sun coming up. LEVEL 100! You are a legend.',
      130: 'THE STORM KING rains himself out. The clouds part... and far away, on the edge of the world, a giant purple castle appears.',
      140: 'THE HOLLOW KING falls from his throne. His crown rolls across the floor and cracks. Every monster in the world is free. You are the TRUE champion of HALLOW HEADS!',
      90: 'CHECKMATE. The giant King topples over and cracks in half. The board goes dark... for now.',
    };
    if (sd) Story.record(sd, stats);
    document.querySelector('#screen-victory .sub').textContent = sd ? (Story.chapter(sd) ? `Chapter ${sd}: ${Story.chapter(sd).title}. ${Story.chapter(sd).text}` : '') || (sd === SUDIE_COUNT ? 'You beat SUDIE SPECTACULAR! Even the GIANT. Every friend, every hallway. You run this school now.' : SUDIE_LEVELS[sd - 1].boss ? `${SUDIE_LEVELS[sd - 1].name} is beaten! On to the next hallway.` : 'You made it through the hallway!') : STORY_END[Game.levelNum] || 'You made it to the portal!';
    if (hb) document.querySelector('#screen-victory .sub').textContent = hb === HEIST_COUNT ? HEIST_END : HEIST_LEVELS[hb].story;
    if (pb) document.querySelector('#screen-victory .sub').textContent = pb === PIBBLE_COUNT ? PIBBLE_END : PIBBLE_LEVELS[pb].story;   // the story goes on...
    if (sd) document.querySelector('#screen-victory .unlock').classList.add('hidden');
    if (s2) {
      const S = SUDIE2_LEVELS[s2 - 1], C = STORY_SUDIE2.boss[S.boss];
      document.querySelector('#screen-victory h2').textContent = `${sudie2Label(s2)} Complete!`;
      document.querySelector('#screen-victory .sub').textContent = s2 === S2_LAST ? SUDIE2_END : s2 === 36 ? 'The Bus drives everyone home, singing the whole way. Best. Field trip. EVER. FIELD TRIP: COMPLETE!' : s2 === 48 ? 'The Snowplow stops for good. School is CANCELLED, and everyone goes sledding. SNOW DAY: COMPLETE!' : S.boss ? `You beat ${S.name}! ${C && C.end ? C.end[C.end.length - 1][1] : ''}` : S.snow ? 'More snow... keep going!' : S.trip ? 'The field trip goes on... stay with the group!' : 'The dark halls go on... keep going.';
      document.querySelector('#screen-victory .unlock').classList.add('hidden');
    }
    nb.classList.toggle('hidden', !!Game.def.holiday);
    document.querySelector('#screen-victory .unlock').classList.toggle('hidden', !!Game.def.holiday);
    if (Game.def.holiday) {
      const H = HOLIDAY[Game.levelNum];
      document.querySelector('#screen-victory h2').textContent = H.winTitle || `Happy ${H.season}!`;
      document.querySelector('#screen-victory .sub').textContent = H.winText;
    }
    Campaign.victory();
    this.show('victory');
  },
};

function fmtTime(s, tenths) {
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  const base = `${m}:${String(r).padStart(2, '0')}`;
  return tenths ? `${base}.${Math.floor((s * 10) % 10)}` : base;
}

Game.init();
UI.init();
document.querySelectorAll('#hud-buttons button').forEach((b) => b.addEventListener('mousedown', (e) => e.preventDefault()));
