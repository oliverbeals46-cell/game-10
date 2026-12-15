// RESET: go BACK on purpose. You can only lose progress here, never gain it.
// Pick: which main level to go back to, which Sudie level to go back to, how many tokens to keep (0 up to what
// you have), and which heads to give up. Nothing is changed until you press Reset and say yes.
const Reset = {
  topMain() { const L = Save.data.levels || {}; let top = 1; for (let n = 1; n <= PLANNED_LEVELS; n++) if (L['l' + n]) top = n + 1; return Math.min(top, PLANNED_LEVELS); },
  topPibble() { const L = Save.data.levels || {}; let top = 1; for (let i = 1; i <= PIBBLE_COUNT; i++) if (L['l' + (PIBBLE_FIRST + i - 1)]) top = i + 1; return Math.min(top, PIBBLE_COUNT); },
  topHeist() { const L = Save.data.levels || {}; let top = 1; for (let i = 1; i <= HEIST_COUNT; i++) if (L['l' + (HEIST_FIRST + i - 1)]) top = i + 1; return Math.min(top, HEIST_COUNT); },
  topSudie() { const L = Save.data.levels || {}; let top = 1; for (let i = 1; i <= SUDIE_COUNT; i++) if (L['l' + (SUDIE_FIRST + i - 1)]) top = i + 1; return Math.min(top, SUDIE_COUNT); },
  open() {
    const d = Save.data, el = (id) => document.getElementById(id);
    const mk = (sel, top, label) => { sel.innerHTML = ''; for (let n = top; n >= 1; n--) { const o = document.createElement('option'); o.value = n; o.textContent = n === top ? `${label} ${n} (keep where I am)` : `${label} ${n}`; sel.appendChild(o); } };
    mk(el('reset-main'), this.topMain(), 'Level');
    mk(el('reset-sudie'), this.topSudie(), 'Sudie');
    mk(el('reset-pibble'), this.topPibble(), 'Pibble');
    mk(el('reset-heist'), this.topHeist(), 'Palm Bay');
    this.armed = null; el('reset-go').textContent = 'Reset';
    const tk = el('reset-tokens'); tk.max = d.shards; tk.value = d.shards; el('reset-tokens-have').textContent = d.shards.toLocaleString();
    const box = el('reset-heads'); box.innerHTML = '';
    for (const id of d.owned) {
      if (id === 'mask') continue;   // the starter head always stays
      const h = HEADS.find((x) => x.id === id) || (d.fused || []).find((x) => x.id === id) || (d.custom || []).find((x) => x.id === id);
      const lab = document.createElement('label'); lab.className = 'reset-head';
      lab.innerHTML = `<input type="checkbox" value="${id}"> ${h && h.name ? h.name : id}`; box.appendChild(lab);
    }
    if (!box.children.length) box.textContent = 'You only have the starter head.';
    // secret codes (like the super code) give everything back every time, so Reset can turn them off too
    const codes = this.codesOn(), cw = el('reset-codes-wrap'); cw.classList.toggle('hidden', !codes.length); el('reset-codes').checked = false;
    el('reset-codes-txt').textContent = codes.length ? `Turn off my secret codes (${codes.join(', ')}). They give back ALL tokens, heads and attacks, so a reset won't stick while they're on!` : '';
    el('reset-msg').textContent = '';
    UI.show('reset');
  },
  // a big box in the middle of the screen (you can't miss it)
  box(title, text, buttons) {
    let o = document.getElementById('reset-box');
    if (!o) { o = document.createElement('div'); o.id = 'reset-box'; o.className = 'reset-box'; document.body.appendChild(o); }
    o.innerHTML = '<div class="reset-box-in"><h2></h2><p></p><div class="row"></div></div>';
    o.querySelector('h2').textContent = title; o.querySelector('p').textContent = text;
    for (const [label, cls, fn] of buttons) { const b = document.createElement('button'); b.textContent = label; if (cls) b.className = cls; b.onclick = () => { o.remove(); try { fn(); } catch (e) { this.oops(e); } }; o.querySelector('.row').appendChild(b); }
  },
  oops(e) { this.box('Reset had a problem', 'Tell Claude this: ' + (e && e.message ? e.message : String(e)), [['OK', '', () => {}]]); },
  codesOn() { const d = Save.data, c = []; if (d.superCode) c.push('super code'); if (d.bensOnly) c.push('BENSONLY'); if (d.devUnlock && !d.superCode) c.push('level unlock'); if (d.srCode) c.push('collab code'); return c; },
  everything() {   // fill in the lowest of everything (you still have to press YES)
    const el = (id) => document.getElementById(id);
    for (const id of ['reset-main', 'reset-sudie', 'reset-pibble', 'reset-heist']) { const s = el(id); s.value = s.options[s.options.length - 1].value; }
    el('reset-tokens').value = 0; el('reset-heads').querySelectorAll('input').forEach((x) => (x.checked = true)); el('reset-codes').checked = true;
    this.armed = null; this.apply();
  },
  apply() {
    const d = Save.data, el = (id) => document.getElementById(id), msg = el('reset-msg');
    const mainTo = Math.min(+el('reset-main').value || 1, this.topMain());
    const sudieTo = Math.min(+el('reset-sudie').value || 1, this.topSudie());
    const pibTo = Math.min(+el('reset-pibble').value || 1, this.topPibble());
    const hTo = Math.min(+el('reset-heist').value || 1, this.topHeist());
    const tokens = Math.max(0, Math.min(d.shards, Math.floor(+el('reset-tokens').value)));
    if (!Number.isFinite(tokens) || el('reset-tokens').value === '') { msg.textContent = 'Type how many tokens to keep (0 up to what you have).'; return; }
    const heads = [...el('reset-heads').querySelectorAll('input:checked')].map((x) => x.value);
    const codesOff = el('reset-codes').checked && this.codesOn().length > 0;
    const changes = [];
    if (codesOff) changes.push('turn off your secret codes (no more free tokens, heads and attacks)');
    if (mainTo < this.topMain()) changes.push(`go back to Level ${mainTo}`);
    if (sudieTo < this.topSudie()) changes.push(`go back to Sudie ${sudieTo}`);
    if (pibTo < this.topPibble()) changes.push(`go back to Pibble ${pibTo}`);
    if (hTo < this.topHeist()) changes.push(`go back to Palm Bay ${hTo}`);
    if (tokens < d.shards) changes.push(`keep ${tokens.toLocaleString()} of your ${d.shards.toLocaleString()} tokens`);
    if (heads.length) changes.push(`give up ${heads.length} head${heads.length > 1 ? 's' : ''}`);
    if (!changes.length) { msg.textContent = 'Nothing to reset yet! Pick a lower level or fewer tokens above, or press "Reset EVERYTHING".'; return; }
    const sum = changes.join(', ');
    if (!(this.armed && this.armed.sum === sum && Date.now() - this.armed.at < 8000)) {   // press twice to be sure (no popup: some browsers block those)
      this.armed = { sum, at: Date.now() }; msg.textContent = `⚠️ This can NOT be undone. You will ${sum}.`; el('reset-go').textContent = 'YES, RESET!';
      this.box(`⚠️ RESET?`, `You will ${sum}. This can NOT be undone.`, [['YES, RESET!', 'danger', () => this.apply()], ['Cancel', '', () => { this.armed = null; el('reset-go').textContent = 'Reset'; }]]);
      return;
    }
    el('reset-go').textContent = 'Reset';
    this.armed = null;
    const L = d.levels, wipe = (n) => { delete L['l' + n]; if (d.best) delete d.best['l' + n]; if (d.shardBest) delete d.shardBest['l' + n]; };
    for (let n = mainTo; n <= PLANNED_LEVELS; n++) wipe(n);
    for (let i = sudieTo; i <= SUDIE_COUNT; i++) wipe(SUDIE_FIRST + i - 1);
    for (let i = pibTo; i <= PIBBLE_COUNT; i++) wipe(PIBBLE_FIRST + i - 1);
    for (let i = hTo; i <= HEIST_COUNT; i++) wipe(HEIST_FIRST + i - 1);
    if (d.resume && isHeist(d.resume.level) && d.resume.level >= HEIST_FIRST + hTo - 1) d.resume = null;
    if (d.story) for (const k of Object.keys(d.story)) if (+k >= sudieTo) delete d.story[k];
    if (d.resume && isPibble(d.resume.level) && d.resume.level >= PIBBLE_FIRST + pibTo - 1) d.resume = null;
    if (d.resume && ((d.resume.level >= mainTo && d.resume.level <= PLANNED_LEVELS) || (d.resume.level >= SUDIE_FIRST + sudieTo - 1 && d.resume.level < SUDIE_FIRST + SUDIE_COUNT))) d.resume = null;
    d.shards = tokens;
    if (codesOff) {   // secret codes off: they stop giving everything back
      d.superCode = false; d.bensOnly = false; d.devUnlock = false; d.srCode = false; d.collabUsed = false; d.codeV = 0;
      d.owned = d.owned.filter((id) => !String(id).startsWith('sr_'));
      d.unlocks = { wisp: true, spin: true }; d.attacks3 = {};
      if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
    }
    if (heads.length) {
      d.owned = d.owned.filter((h) => !heads.includes(h));
      d.sold = d.sold || {}; const now = Date.now(); for (const h of heads) d.sold[h] = now;   // (so an old copy of the save can't bring them back)
      if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
    }
    d.resetAt = Date.now() + 1;   // every older copy of the save is from before the reset, so it can't bring stuff back
    Save.write();
    if (typeof Story !== 'undefined' && Story.trim) Story.trim();
    UI.refreshMenu();
    msg.textContent = '✅ Reset done!';
    this.box('✅ Reset done!', `You now have ${d.shards.toLocaleString()} tokens.`, [['OK', 'buy', () => this.open()]]);
  },
};
