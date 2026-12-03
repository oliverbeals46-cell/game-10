// Menus, shop and overlays (HTML on top of the canvas).
const UI = {
  screens: ['menu', 'code', 'levels', 'howto', 'controls', 'credits', 'shop', 'pause', 'victory', 'chess', 'holiday', 'daily', 'records', 'maker'],
  shopAnim: null,

  init() {
    document.querySelectorAll('button[data-action]').forEach((b) => {
      b.addEventListener('click', () => this.action(b.dataset.action));
    });
    document.getElementById('daily-claim').addEventListener('click', () => this.claimDaily());
    document.getElementById('maker-save').addEventListener('click', () => this.saveMaker());
    document.getElementById('maker-cancel').addEventListener('click', () => { Sfx.play('click'); this.openShop('packs'); });
    const mn = document.getElementById('maker-name');
    mn.addEventListener('keydown', (e) => e.stopPropagation());
    mn.addEventListener('input', () => { if (makerDraft) makerDraft.name = mn.value; });
    this.refreshMenu();
    this.show('menu');
    if (!this.dailyInfo().claimed) this.openDaily();   // pop up the daily reward once a day
  },

  // ---------- DAILY REWARD: starts at 10 shards, +5 for every day in a row (up to 100) ----------
  dayKey(dt) { return `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`; },
  dailyAmount(day) { return Math.min(100, 10 + (day - 1) * 5); },
  dailyInfo() {
    const d = Save.data.daily || (Save.data.daily = { last: '', streak: 0 });
    const now = new Date(), y = new Date(now); y.setDate(now.getDate() - 1);
    const claimed = d.last === this.dayKey(now);
    const day = claimed ? d.streak : (d.last === this.dayKey(y) ? d.streak + 1 : 1);
    return { claimed, day, amount: this.dailyAmount(day) };
  },
  openDaily() {
    const info = this.dailyInfo();
    document.getElementById('daily-day').textContent = `Day ${info.day} in a row`;
    document.getElementById('daily-amt').textContent = info.claimed ? 'Claimed!' : `+${info.amount} shards`;
    document.getElementById('daily-msg').textContent = info.claimed
      ? `Come back tomorrow for +${this.dailyAmount(info.day + 1)} shards!`
      : 'It gets bigger every day you come back. Miss a day and it starts over at 10!';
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
    d.shards += info.amount;
    d.shardsEarned = (d.shardsEarned || 0) + info.amount;
    Save.write();
    Sfx.play('buy');
    this.refreshMenu();
    this.openDaily();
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
      : '<li class="none">Collect shards in a level to get on here!</li>';
    const cleared = Object.keys(d.levels).filter((k) => d.levels[k] && inGame(k)).length;
    const total = Object.entries(d.best).filter(([k]) => inGame(k)).reduce((a, [, v]) => a + v, 0);
    const rows = [
      ['Shards right now', d.shards],
      ['Shards collected ever', d.shardsEarned || 0],
      ['Levels cleared', `${cleared} / ${PLANNED_LEVELS}`],
      ['All best times added up', total ? fmtTime(total, true) : '-'],
      ['Heads owned', d.owned.length],
      ['Heads you made', (d.custom || []).length],
      ['Daily streak', `${(d.daily && d.daily.streak) || 0} days`],
    ];
    document.getElementById('rec-totals').innerHTML = rows.map(([a, b]) => `<div class="rec-row"><span>${a}</span><b>${b}</b></div>`).join('');
    this.show('records');
  },

  // ---------- MYSTERY PACKS ----------
  PACK_PRICE: 400, PACK_DUP: 100, PACK_MAKER: 0.12,
  rarity(h) { return h.price <= 200 ? ['Common', '#b4c8d8', 6] : h.price <= 340 ? ['Rare', '#4aa3ff', 3] : ['Epic', '#c060ff', 1.5]; },
  rollPack() {
    if (Math.random() < this.PACK_MAKER) return { maker: true };
    const pool = HEADS.filter((h) => h.price > 0);
    let r = Math.random() * pool.reduce((a, h) => a + this.rarity(h)[2], 0);
    for (const h of pool) { r -= this.rarity(h)[2]; if (r <= 0) return { head: h }; }
    return { head: pool[pool.length - 1] };
  },
  openPack() {
    const d = Save.data;
    if (d.shards < this.PACK_PRICE) { Sfx.play('deny'); return; }
    d.shards -= this.PACK_PRICE;
    const res = this.rollPack();
    // the prize is saved straight away, so closing the game mid-animation never loses it
    if (res.maker) d.makerTokens = (d.makerTokens || 0) + 1;
    else if (d.owned.includes(res.head.id)) { res.dup = true; d.shards += this.PACK_DUP; }
    else d.owned.push(res.head.id);
    Save.write();
    this.updateShop();
    const box = document.getElementById('pack-reveal'), icon = document.getElementById('pack-icon'), cv = document.getElementById('pack-cv');
    box.classList.remove('hidden'); box.className = '';
    icon.classList.remove('hidden'); icon.classList.add('shake'); cv.classList.add('hidden');
    for (const id of ['pack-rarity', 'pack-name', 'pack-note']) document.getElementById(id).textContent = '';
    document.getElementById('pack-btns').innerHTML = '';
    this.packHead = null;
    for (let i = 0; i < 6; i++) setTimeout(() => Sfx.play('beep'), i * 200);
    setTimeout(() => this.revealPack(res), 1300);
  },
  revealPack(res) {
    const icon = document.getElementById('pack-icon'), cv = document.getElementById('pack-cv');
    icon.classList.remove('shake'); icon.classList.add('hidden'); cv.classList.remove('hidden');
    const btns = document.getElementById('pack-btns');
    const mk = (txt, fn) => { const b = document.createElement('button'); b.textContent = txt; b.onclick = () => { Sfx.play('click'); fn(); }; btns.appendChild(b); };
    const close = () => { document.getElementById('pack-reveal').classList.add('hidden'); this.packHead = null; this.openShop('packs'); };
    const rar = document.getElementById('pack-rarity');
    if (res.maker) {
      makerDraft = this.randomDraft();
      this.packHead = { id: '__draft', accent: '#ffd040', dummy: Game.makeDummy('__draft') };
      rar.textContent = 'LEGENDARY'; rar.style.color = '#ffd040';
      document.getElementById('pack-name').textContent = 'Make Your Own Head!';
      document.getElementById('pack-note').textContent = 'You can design your very own head, with its own power!';
      document.getElementById('pack-reveal').className = 'legend';
      Sfx.play('buy'); setTimeout(() => Sfx.play('buy'), 180);
      mk('Make it now!', () => { document.getElementById('pack-reveal').classList.add('hidden'); this.packHead = null; this.openMaker(); });
      mk('Later', close);
      return;
    }
    const h = res.head, [rname, rcol] = this.rarity(h);
    this.packHead = { id: h.id, accent: h.accent, dummy: Game.makeDummy(h.id) };
    rar.textContent = rname.toUpperCase(); rar.style.color = rcol;
    document.getElementById('pack-name').textContent = h.name;
    document.getElementById('pack-note').textContent = res.dup ? `You already had it, so you get ${this.PACK_DUP} shards back.` : `NEW HEAD! ${h.perk}`;
    document.getElementById('pack-reveal').className = rname.toLowerCase();
    Sfx.play('buy');
    if (!res.dup) mk('Equip', () => { Save.data.equipped = h.id; Save.write(); close(); });
    mk('OK', close);
  },
  randomDraft() {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    return { id: '__draft', name: '', shape: pick(MAKER.shapes)[0], color: pick(MAKER.colors), eyes: pick(MAKER.eyes)[0],
      eyeColor: pick(MAKER.eyeColors), mouth: pick(MAKER.mouths)[0], hat: pick(MAKER.hats)[0], power: 'none' };
  },
  renderPacks(grid) {
    const d = Save.data;
    const pack = document.createElement('div'); pack.className = 'shop-card pack-card';
    const pcv = document.createElement('canvas'); pcv.width = 240; pcv.height = 200;
    pack.innerHTML = '<div class="name">Mystery Pack</div><div class="perk">A random head! Rare chance (12%) to get a <b>Make Your Own Head</b>. Already have it? 100 shards back.</div>';
    pack.prepend(pcv);
    const pb = document.createElement('button'); pb.onclick = () => this.openPack(); pack.appendChild(pb);
    const maker = document.createElement('div'); maker.className = 'shop-card pack-card';
    const mcv = document.createElement('canvas'); mcv.width = 240; mcv.height = 200;
    maker.innerHTML = `<div class="name">Make Your Own</div><div class="perk">Tokens: <b>${d.makerTokens || 0}</b>. Win one from a Mystery Pack to design a head.</div>`;
    maker.prepend(mcv);
    const mb = document.createElement('button'); mb.textContent = 'Create a Head';
    mb.className = d.makerTokens > 0 ? 'buy' : 'locked';
    mb.onclick = () => { if (Save.data.makerTokens > 0) { Sfx.play('click'); makerDraft = this.randomDraft(); this.openMaker(); } else Sfx.play('deny'); };
    maker.appendChild(mb);
    grid.append(pack, maker);
    this.packBtn = pb;
    const cards = [{ cv: pcv, kind: 'pack' }, { cv: mcv, kind: 'maker', draft: this.randomDraft(), dummy: Game.makeDummy('__draft') }];
    for (const c of d.custom || []) cards.push({ h: customAsHead(c) });
    return cards;
  },

  // ---------- MAKE YOUR OWN HEAD ----------
  openMaker() {
    if (!makerDraft) makerDraft = this.randomDraft();
    this.show('maker');
    const opts = document.getElementById('maker-opts'); opts.innerHTML = '';
    const row = (label, key, list, swatch) => {
      const r = document.createElement('div'); r.className = 'maker-row';
      r.innerHTML = `<span class="lbl">${label}</span>`;
      for (const it of list) {
        const val = swatch ? it : it[0];
        const b = document.createElement('button');
        if (swatch) { b.className = 'sw'; b.style.background = it; } else b.textContent = it[1];
        if (makerDraft[key] === val) b.classList.add('on');
        b.onclick = () => { Sfx.play('click'); makerDraft[key] = val; r.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); };
        r.appendChild(b);
      }
      opts.appendChild(r);
    };
    row('Shape', 'shape', MAKER.shapes);
    row('Color', 'color', MAKER.colors, true);
    row('Eyes', 'eyes', MAKER.eyes);
    row('Eye glow', 'eyeColor', MAKER.eyeColors, true);
    row('Mouth', 'mouth', MAKER.mouths);
    row('Hat', 'hat', MAKER.hats);
    row('Power', 'power', MAKER.powers);
    document.getElementById('maker-name').value = makerDraft.name || '';
    const cv = document.getElementById('maker-cv'), dummy = Game.makeDummy('__draft');
    const tick = (now) => {
      const t = now / 1000, ctx = cv.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 240, 220);
      const g = ctx.createRadialGradient(120, 120, 10, 120, 120, 110);
      g.addColorStop(0, makerDraft.color + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 220);
      ctx.translate(120, 210); ctx.scale(3.9, 3.9);
      dummy.anim = t; dummy.facing = 1; dummy.x = -dummy.w / 2; dummy.y = -dummy.h;
      drawPlayer(ctx, dummy, t);
      this.makerAnim = requestAnimationFrame(tick);
    };
    if (this.makerAnim) cancelAnimationFrame(this.makerAnim);
    this.makerAnim = requestAnimationFrame(tick);
  },
  saveMaker() {
    const d = Save.data;
    if (!(d.makerTokens > 0) || !makerDraft) { Sfx.play('deny'); return; }
    const name = (document.getElementById('maker-name').value || '').replace(/[<>&"]/g, '').trim().slice(0, 16) || 'My Head';
    const c = Object.assign({}, makerDraft, { id: 'my' + Date.now().toString(36), name });
    d.custom.push(c); d.owned.push(c.id); d.equipped = c.id;
    d.makerTokens -= 1;
    Save.write();
    makerDraft = null;
    Sfx.play('buy');
    this.refreshMenu();
    this.openShop('packs');
  },

  show(id) {
    for (const s of this.screens) document.getElementById('screen-' + s).classList.add('hidden');
    if (id) document.getElementById('screen-' + id).classList.remove('hidden');
    if (id !== 'maker' && this.makerAnim) { cancelAnimationFrame(this.makerAnim); this.makerAnim = null; }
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
      case 'next': this.show(null); Game.startLevel(Game.levelNum + 1); this.show(null); break;
      case 'pausebtn': Game.pause(); break;
      case 'toboss': Game.teleportToBoss(); break;
      case 'holiday': this.openHoliday(); break;
      case 'daily': this.openDaily(); break;
      case 'records': this.openRecords(); break;
      case 'code': this.openCode(); break;
      case 'code-submit': this.submitCode(); break;
      case 'shop':
        if (Game.state !== 'menu') { Game.state = 'menu'; Game.world = null; }
        this.openShop(); break;
      case 'howto': this.show('howto'); break;
      case 'controls': this.show('controls'); break;
      case 'credits': this.show('credits'); break;
      case 'menu': Game.menuDummy = Game.makeDummy(Save.data.equipped); this.refreshMenu(); this.show('menu'); break;
      case 'resume': Game.resume(); break;
      case 'restart': this.show(null); Game.startLevel(Game.levelNum, true); this.show(null); break;
      case 'quit': Game.quitToMenu(); break;
    }
  },

  // Level select: replay any level you've reached. Levels unlock in order.
  openHoliday() {
    const grid = document.getElementById('holiday-grid'); grid.innerHTML = '';
    const done = Save.data.holiday || {};
    for (const [n, H] of Object.entries(HOLIDAY)) {
      const card = document.createElement('div'); card.className = 'holiday-card';
      card.innerHTML = `<div class="hol-icon">🦃</div><h3>${H.title}</h3><p>${H.blurb}</p><p class="hol-gift">${done[H.id] ? 'Beaten! Shards only come the first time, but you can still play for fun.' : `First win: +${H.reward} shard gift (shards only the first time!)`}</p>`;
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
        (built && unlocked && d.shardBest && d.shardBest['l' + n] !== undefined ? `<span class="info shards">Shards ${d.shardBest['l' + n]}</span>` : '') +
        (d.resume && d.resume.level === n ? `<span class="info cont">&#9654; Continue${d.resume.checkpoint ? ' · CP ' + d.resume.checkpoint : ''}</span>` : '');
      if (unlocked) b.addEventListener('click', () => { Sfx.play('click'); this.show(null); Game.startLevel(n); this.show(null); });
      grid.appendChild(b);
    }
  },

  // Code entry (only a hash is stored).
  CODE_HASH: '89bab14b6b4f107498953dae2f6a2942c5d3c9006f7859ab9ad132c8ebca7970',
  openCode() {
    this.show('code');
    const inp = document.getElementById('code-input');
    inp.value = ''; document.getElementById('code-msg').innerHTML = '&nbsp;';
    setTimeout(() => inp.focus(), 50);
    if (!inp.dataset.bound) { inp.dataset.bound = '1'; inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.submitCode(); e.stopPropagation(); }); }
  },
  async submitCode() {
    const inp = document.getElementById('code-input'), msg = document.getElementById('code-msg');
    const text = 'hallowheads2:' + inp.value.trim().toLowerCase();   // capital letters don't matter
    let hash = '';
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      hash = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    } catch (e) { msg.textContent = 'Codes need the online version of the game.'; return; }
    if (hash !== this.CODE_HASH) { Sfx.play('deny'); msg.textContent = 'Wrong code.'; inp.value = ''; return; }
    const d = Save.data;
    d.devUnlock = true; d.codeV = 2;                      // every level can be picked
    for (const a of ATTACKS) d.unlocks[a.id] = true;      // every attack
    for (const h of HEADS) if (!d.owned.includes(h.id)) d.owned.push(h.id); // every head
    d.shards += 9999;
    d.makerTokens = (d.makerTokens || 0) + 3;
    Save.write();
    Sfx.play('buy');
    msg.textContent = 'Code accepted! All levels, heads and attacks unlocked, +9,999 shards.';
    inp.value = '';
    this.refreshMenu();
  },

  refreshMenu() {
    const d = Save.data;
    document.getElementById('menu-candy').innerHTML = `Shards: <b>${d.shards}</b>`;
    document.getElementById('menu-equipped').innerHTML = 'Head: <b></b>';
    document.querySelector('#menu-equipped b').textContent = headById(d.equipped).name;
    const cleared = Object.keys(d.levels).filter((k) => d.levels[k]).length;
    document.getElementById('menu-progress').innerHTML = `Levels cleared: <b>${cleared}</b>`;
    document.getElementById('btn-daily').classList.toggle('ready', !this.dailyInfo().claimed);
  },

  openShop(setId = this.shopSet || 'creepy') {
    this.show('shop');
    this.shopSet = setId;
    // page tabs: Creepy Collection / Christmas / Thanksgiving
    const tabs = document.getElementById('shop-tabs');
    tabs.innerHTML = '';
    for (const s of [...HEAD_SETS, { id: 'packs', name: 'Mystery Packs' }]) {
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
      canvases.push({ cv, h, card, btn, dummy: Game.makeDummy(h.id) });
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
      canvases.push({ cv, h, card, btn, dummy: Game.makeDummy(h.id) });
    }
    this.shopCards = canvases;
    this.updateShop();
    const tick = (now) => {
      const t = now / 1000;
      if (this.packHead) this.drawShopHead(document.getElementById('pack-cv'), this.packHead, t);
      for (const c of this.shopCards) {
        const ctx = c.cv.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, 240, 200);
        if (c.kind === 'pack') { this.drawPackBox(ctx, t); continue; }
        if (c.kind === 'maker') {
          if (Math.floor(t / 1.2) !== c.step) { c.step = Math.floor(t / 1.2); c.draft = this.randomDraft(); }
          const keep = makerDraft; makerDraft = c.draft;
          this.drawShopHead(c.cv, { accent: c.draft.color, dummy: c.dummy }, t);
          makerDraft = keep; continue;
        }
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
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 240, 200);
    const g = ctx.createRadialGradient(120, 110, 10, 120, 110, 100);
    g.addColorStop(0, c.accent + '44'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 200);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 120, 182, 46, 8);
    ctx.translate(120, 182); ctx.scale(4, 4);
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

  updateShop() {
    const d = Save.data;
    document.getElementById('shop-candy').textContent = `Shards: ${d.shards}`;
    if (this.packBtn && this.packBtn.isConnected) {
      this.packBtn.textContent = `Open - ${this.PACK_PRICE} shards`;
      this.packBtn.className = d.shards >= this.PACK_PRICE ? 'buy' : 'locked';
    }
    for (const c of this.shopCards) {
      if (!c.h) continue;
      const owned = d.owned.includes(c.h.id), eq = d.equipped === c.h.id;
      c.card.classList.toggle('equipped', eq);
      c.btn.className = '';
      if (eq) { c.btn.textContent = 'Equipped'; c.btn.classList.add('on'); }
      else if (owned) c.btn.textContent = 'Equip';
      else if (c.h.set && !setOnSale(c.h.set)) {
        c.btn.textContent = `Back ${HEAD_SETS.find((s) => s.id === c.h.set).season}`;
        c.btn.classList.add('locked');
      } else {
        c.btn.textContent = `Buy - ${c.h.price} shards`;
        c.btn.classList.add(d.shards >= c.h.price ? 'buy' : 'locked');
      }
    }
  },

  shopClick(h) {
    const d = Save.data;
    if (d.equipped === h.id) return;
    if (d.owned.includes(h.id)) { d.equipped = h.id; Sfx.play('click'); }
    else if (h.set && !setOnSale(h.set)) { Sfx.play('deny'); return; }
    else if (d.shards >= h.price) { d.shards -= h.price; d.owned.push(h.id); d.equipped = h.id; Sfx.play('buy'); }
    else { Sfx.play('deny'); return; }
    Save.write();
    this.updateShop();
  },

  showVictory(stats, newUnlock, best, record) {
    document.getElementById('victory-stats').innerHTML =
      `<div><b>${fmtTime(stats.time, true)}</b>Your time</div>` +
      `<div><b>${fmtTime(best, true)}</b>${record ? '<span class="rec">NEW BEST!</span>' : 'Best time'}</div>` +
      `<div><b>${stats.deaths}</b>Deaths</div><div><b>${stats.shards} / ${Game.shardTotal}</b>Shards</div>`;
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
    const hasNext = !!LEVELS[Game.levelNum + 1];
    nb.disabled = !hasNext;
    nb.textContent = hasNext ? `Level ${Game.levelNum + 1}` : `Level ${Game.levelNum + 1} coming soon`;
    document.querySelector('#screen-victory h2').textContent = `Level ${Game.levelNum} Complete!`;
    const STORY_END = {
      20: 'The Frozen Widow falls... and the ice cracks beneath you. You fall deep, deep underground. Something down there is awake.',
      30: 'The Troll crashes to the ground. Far below, you hear ticking...',
      40: 'The Grandfather Clock stops. The floor gives way to a burning cathedral below.',
      50: 'The Hollow Saint burns out. Beyond it, there is only the Void.',
      60: 'The Void King is gone. Far above, a crack of light... you start to climb.',
      70: 'The Mire Hag sinks into the bog. Somewhere ahead, carnival music starts to play...',
      80: 'Mr. Giggles stops laughing. The tents fold into darkness... but the blood moon is still watching.',
      110: 'The Light Eater bursts, and every light it ever swallowed flies back into the world. You can see again.',
      100: 'The Iron Beast rolls to a stop, and its red light goes out. The fog lifts... for the first time, you can see the sun coming up. LEVEL 100! You are a legend.',
      90: 'CHECKMATE. The giant King topples over and cracks in half. The board goes dark... for now.',
    };
    document.querySelector('#screen-victory .sub').textContent = STORY_END[Game.levelNum] || 'You made it to the portal!';
    nb.classList.toggle('hidden', !!Game.def.holiday);
    document.querySelector('#screen-victory .unlock').classList.toggle('hidden', !!Game.def.holiday);
    if (Game.def.holiday) {
      const H = HOLIDAY[Game.levelNum];
      document.querySelector('#screen-victory h2').textContent = `Happy ${H.season}!`;
      document.querySelector('#screen-victory .sub').textContent = H.winText;
    }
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
