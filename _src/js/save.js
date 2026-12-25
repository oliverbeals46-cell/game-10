// Persistent progress stored in the player's browser (localStorage).
//
// RULES so nobody ever loses progress:
//  1. The storage key never changes.
//  2. Updates may only ADD new fields or CONVERT old ones (see migrate()). Never delete progress.
//  3. Unknown fields from newer/older versions are kept as-is.
//  4. Every write also updates a backup copy. If the main save is damaged, the backup is used.
//  5. If both are unreadable, the damaged text is set aside (never overwritten) and a fresh save starts.
//  6. A THIRD copy lives in IndexedDB. If the browser wipes one copy, the others bring everything back.
//  7. Copies are MERGED, never replaced: heads, levels, attacks and fused heads from ANY copy are kept.
//  8. Two tabs open at once? Each tab merges the other's progress before saving, so neither wipes the other.
//  9. Backup code: the player can copy/download their whole save and load it back anywhere.
const SAVE_VERSION = 4;

const Save = {
  key: 'hallowheads_save_v1',
  backupKey: 'hallowheads_save_v1_backup',
  data: null,

  defaults() {
    return {
      saveVersion: SAVE_VERSION,
      shards: 2000, start2k: true,   // TOKENS (the money). Everyone starts with 2,000. (Saved as 'shards' so old saves still load.)
      owned: ['mask'],
      equipped: 'mask',
      unlocks: {},     // attacks unlocked: { wisp: true }
      levels: {},      // levels beaten: { l1: true, l2: true }
      best: {},        // best time per level (seconds)
      shardBest: {},   // most shards collected per level
      resume: null,    // { level, checkpoint, time, deaths, shards }: continue a level after closing the game
      wipe: typeof WIPE_ID !== 'undefined' ? WIPE_ID : '', resetAt: typeof WIPE_AT !== 'undefined' ? WIPE_AT : 0, tokensV: true, collabPull1: true, petPull1: true, mythPull1: true, worldGift: true, adminFix: true, bought: [],
    };
  },

  read(key) {
    let raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { return { ok: true, data: null }; }
    if (!raw) return { ok: true, data: null };
    try {
      const d = JSON.parse(raw);
      return d && typeof d === 'object' ? { ok: true, data: d } : { ok: false, raw };
    } catch (e) { return { ok: false, raw }; }
  },

  load() {
    const main = this.read(this.key);
    const backup = this.read(this.backupKey);
    // use BOTH copies: anything in either one is kept
    let d = mergeSaves(main.data, backup.ok ? backup.data : null);
    if (!main.ok && main.raw) {
      try { localStorage.setItem(this.key + '_damaged_' + Date.now(), main.raw); } catch (e) { /* ignore */ }
    }
    // Merge: keep everything the player has, fill in anything new with defaults.
    const base = this.defaults();
    this.data = Object.assign(base, d || {});
    for (const k of ['unlocks', 'levels', 'best', 'shardBest']) this.data[k] = Object.assign({}, (d && d[k]) || {});
    this.migrate();
    this.write();
    return this.data;
  },

  // Convert saves from older versions of the game. Only ever ADD or CONVERT; never wipe progress.
  migrate() {
    const d = this.data;
    // candy -> souls -> shards (all currency is kept)
    if (d.candy !== undefined) { d.shards = (d.shards || 0) + d.candy; delete d.candy; }
    if (d.souls !== undefined) { d.shards = (d.shards || 0) + d.souls; delete d.souls; }
    // Halloween heads were replaced by creepy ones: owners get the replacement head
    const swap = { pip: 'mask', boo: 'shade', mittens: 'stitches', franky: 'rotter' };
    d.owned = [...new Set((Array.isArray(d.owned) ? d.owned : []).map((h) => swap[h] || h))];
    d.equipped = swap[d.equipped] || d.equipped;
    if (!d.owned.includes('mask')) d.owned.push('mask');
    if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
    // v2 (one time, already applied for old players): attacks moved to "every 20 levels"
    if (!d.v2) {   // (attacks you earned by beating levels are never taken away)
      d.v2 = true;
      const earned = { wisp: 20, spin: 40, slam: 60, phantom: 80, batswarm: 100 };
      for (const [id, lv] of Object.entries(earned)) if (d.levels && d.levels['l' + lv]) d.unlocks[id] = true;
    }
    if (typeof d.shards !== 'number' || !isFinite(d.shards)) d.shards = 0;
    // Level layouts were rebuilt (harder, different parkour). Only the "continue mid-level" spot is cleared;
    // beaten levels, best times, heads and shards are all kept.
    if (d.layoutV !== 2) { d.layoutV = 2; d.resume = null; }
    // The secret code was changed. Anyone who used the OLD code loses admin: normal level select,
    // the 9999 free shards are taken back, and attacks go back to the ones earned by beating levels.
    // (Heads are left alone, so nobody loses a head they paid for.)
    if (d.devUnlock && d.codeV !== 2) {
      d.devUnlock = false;
      d.shards = Math.max(0, d.shards - 9999);
      d.unlocks = {};
      const earned = { wisp: 20, spin: 40, slam: 60, phantom: 80, batswarm: 100 };   // attack -> level that unlocks it
      for (const [id, lv] of Object.entries(earned)) if (d.levels && d.levels['l' + lv]) d.unlocks[id] = true;
    }
    // The level-unlock code does NOT give attacks (only the super code does). Code users keep only the
    // attacks they earned by beating levels. Checked every load, so an old copy of the save can't bring them back.
    if (d.devUnlock && !d.superCode) {
      d.unlocks = {};
      const earned = { wisp: 20, spin: 40, slam: 60, phantom: 80, batswarm: 100 };
      for (const [id, lv] of Object.entries(earned)) if (d.levels && d.levels['l' + lv]) d.unlocks[id] = true;
    }
    // SUDIE GROWS: when new Sudie bosses are added before Jeffery, a save that beat Jeffery keeps him beaten (he moved
    // to the new last level) and the new bosses start unbeaten.
    sudieMove(d); petPull(d);
    // ATTACK RESET (Dec 10, 2026): everyone went back to just the slash. Attacks now live in attacks3, which only
    // fills up when you beat an attack's level after beating EVERY level before it. Checked every load, so an old
    // copy of the save can never bring old attacks back. (The super code still gives every attack.)
    if (!d.attacks3 || typeof d.attacks3 !== 'object') d.attacks3 = {};
    d.unlocks = {};
    const ATK_LEVEL = { wisp: 20, spin: 40, slam: 60, phantom: 80, batswarm: 100 };   // (save.js loads before themes.js, so the levels are listed here)
    const allBeaten = (lv) => { for (let n = 1; n <= lv; n++) if (!(d.levels || {})['l' + n]) return false; return true; };
    for (const [id, lv] of Object.entries(ATK_LEVEL)) if (d.superCode || (d.attacks3[id] && allBeaten(lv))) d.unlocks[id] = true;
    // Dec 11, 2026: EVERYONE gets Wisp Bolt (now weak) and Spin Slash. Spirit Swarm ONLY comes from the super secret code.
    d.unlocks.wisp = true; d.unlocks.spin = true;
    if (!d.superCode && !d.bensOnly) delete d.unlocks.batswarm;   // Spirit Swarm: only from the super secret code or BENSONLY
    if (d.bensOnly) d.unlocks.batswarm = true;
    // Records: total shards ever collected. Old saves start from their best shards per level.
    if (typeof d.shardsEarned !== 'number') d.shardsEarned = Object.values(d.shardBest || {}).reduce((a, b) => a + (+b || 0), 0);
    // Mystery Packs and Make-Your-Own heads
    if (!Array.isArray(d.custom)) d.custom = [];
    // Make-Your-Own tokens became Fusion Tokens (nobody loses a token)
    if (!Array.isArray(d.fused)) d.fused = [];
    d.fuseTokens = (typeof d.fuseTokens === 'number' ? d.fuseTokens : 0) + (d.makerTokens || 0);
    d.makerTokens = 0;
    // The Skull Run skins were taken out: heads fused from Skull Run skins go away
    // (Fusion Tokens are kept: they fuse your own heads again).
    if (!d.srRemoved) {
      d.srRemoved = true;
      const gone = d.fused.filter((f) => String(f.a).startsWith('sr_') || String(f.b).startsWith('sr_')).map((f) => f.id);
      d.fused = d.fused.filter((f) => !gone.includes(f.id));
      d.owned = d.owned.filter((h) => !gone.includes(h) && !String(h).startsWith('sr_'));
      if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
    }
    if (!d.daily) d.daily = { last: '', streak: 0 };
    if (!d.created) d.created = Date.now();
    // SHARDS BECAME TOKENS: one time, everyone's money is reset to 1,000 tokens.
    // (Heads, levels and everything else are kept. The old shard count is kept in oldShards, just in case.)
    // Everyone gets 7 World Collection heads to start with (only ADDED: nobody loses a head they have)
    if (!d.worldGift) {
      d.worldGift = true;
      for (const h of ['olive', 'lilgiggles', 'armypawn', 'gasmask', 'trollface', 'widowhead', 'voideye']) if (!d.owned.includes(h)) d.owned.push(h);
    }
    // ADMIN-CODE HEADS ARE TAKEN BACK: the old admin code gave out every head. Anyone who used it keeps only
    // Hollow Mask, the 7 World heads, Skull Run skins (Collab code) and heads they fused/made themselves.
    // (The list is remembered in "revoked" so another copy of the save can't bring them back. Buying one again removes it from the list.)
    // Skull Run heads from the COLLAB code are kept forever. Anyone who has them without the super code got them from the collab code.
    if (d.srCode && !d.superCode) d.collabUsed = true;
    if (!d.adminFix) {
      d.adminFix = true;
      if (d.devUnlock) {
        const keep = new Set(['mask', 'olive', 'lilgiggles', 'armypawn', 'gasmask', 'trollface', 'widowhead', 'voideye',
          ...d.fused.map((f) => f && f.id), ...d.custom.map((c) => c && c.id)]);
        d.revoked = d.owned.filter((h) => !keep.has(h) && !String(h).startsWith('sr_'));
      }
    }
    if (Array.isArray(d.revoked) && d.revoked.length) {
      d.owned = d.owned.filter((h) => !d.revoked.includes(h));
      if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
    }
    this.applySold();
    if (!d.tokensV) { d.tokensV = 1; d.oldShards = d.shards; d.shards = 2000; d.shardsEarned = 0; }
    if (!d.start2k) { d.start2k = true; if (d.wipe === WIPE_ID) d.shards = (d.shards || 0) + 1000; }   // everyone starts with 2,000 now: reset players get +1,000   // which "save" this is (a brand new save gets a new one)
    d.saveVersion = Math.max(d.saveVersion || 0, SAVE_VERSION);
  },

  // a head you SOLD stays gone, even if an older copy or backup still has it (unless you got it again later)
  gotHead(id) { const d = this.data; d.gotAt = d.gotAt || {}; d.gotAt[id] = Date.now(); },
  applySold() {
    const d = this.data;
    if (!d.sold || typeof d.sold !== 'object') return;
    const got = d.gotAt || {};
    d.owned = d.owned.filter((h) => !(d.sold[h] && d.sold[h] > (got[h] || 0)));
    if (!d.owned.includes(d.equipped)) d.equipped = 'mask';
  },

  write() {
    try {
      // another tab saved since we last looked? take its progress too, so nothing gets overwritten
      const now = this.read(this.key).data;
      if (now && (now.savedAt || 0) > (this.seen || 0)) this.absorb(now, false);
    } catch (e) { /* ignore */ }
    this.data.savedAt = Math.max(Date.now(), (this.data.savedAt || 0) + 1);
    this.seen = this.data.savedAt;
    try {
      const json = JSON.stringify(this.data);
      localStorage.setItem(this.key, json);
      localStorage.setItem(this.backupKey, json);
    } catch (e) { /* private browsing or storage full: the game still runs */ }
    SaveDB.put(this.data);
  },
  // merge another copy of the save into this one (nothing you have is ever lost)
  absorb(other, save = true) {
    if (!other || typeof other !== 'object') return false;
    const before = JSON.stringify(this.data);
    const keep = this.data;
    this.data = mergeSaves(keep, other);
    for (const k of ['unlocks', 'levels', 'best', 'shardBest']) this.data[k] = Object.assign({}, this.data[k] || {});
    this.migrate();
    const changed = JSON.stringify(this.data) !== before;
    if (changed) {
      if (save) this.write();
      try { if (typeof UI !== 'undefined' && UI.refreshMenu && (typeof Game === 'undefined' || !Game.world)) UI.refreshMenu(); } catch (e) { /* ignore */ }
    }
    return changed;
  },

  // ---- BACKUP CODE: your whole save as text you can copy, download and load back ----
  // (codes carry a check number, so a changed code - like someone giving themselves tokens - is rejected)
  sign(str) { let h = 0x811c9dc5; const k = 'hh-tokens-' + str + '-hollow'; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); },
  exportCode() {
    const b = btoa(unescape(encodeURIComponent(JSON.stringify(this.data))));
    return 'HH2-' + b + '.' + this.sign(b);
  },
  importCode(text) {
    const t = String(text || '').trim().replace(/\s+/g, '');
    if (!t.startsWith('HH2-')) return false;
    try {
      const [b, sig] = t.slice(4).split('.');
      if (!b || sig !== this.sign(b)) return false;
      const d = JSON.parse(decodeURIComponent(escape(atob(b))));
      if (!d || typeof d !== 'object' || !Array.isArray(d.owned)) return false;
      this.absorb(d);
      this.write();
      return true;
    } catch (e) { return false; }
  },

  // Remember where the player is inside a level so they can continue after closing the tab.
  setResume(r) { this.data.resume = r; this.write(); },
  clearResume() { this.data.resume = null; this.write(); },
};

// Join two copies of a save. The newest copy decides things like your shard count and equipped head,
// but everything you OWN or have DONE (heads, fused heads, beaten levels, attacks, best times) is kept from both.
// Jeffery (the last Sudie level) moves when new Sudie bosses are added before him. Every copy of the save gets
// moved the same way BEFORE copies are merged, so an old copy can't bring the old level number back.
const SUDIE_LAST = 3022;
function sudieMove(d) {
  if (!d || typeof d !== 'object') return d;
  d.levels = d.levels || {}; const old = d.sudieFinal || 3016;
  if (old !== SUDIE_LAST) {
    if (d.levels['l' + old]) { d.levels['l' + SUDIE_LAST] = true; delete d.levels['l' + old]; }
    if (d.best && d.best['l' + old]) { d.best['l' + SUDIE_LAST] = d.best['l' + old]; delete d.best['l' + old]; }
    if (d.story && d.story[old - 3000]) { d.story[SUDIE_LAST - 3000] = d.story[old - 3000]; delete d.story[old - 3000]; }
    if (d.resume && d.resume.level === old) d.resume = null;
  }
  d.sudieFinal = SUDIE_LAST; return d;
}
// ONE TIME (Dec 2026): Rosie, Ralph, MJ and CaseOh were taken away from everybody (they now cost 200,000 each),
// and so was every fused head made from any of them. Super-code saves keep CaseOh. The Pet Totem Pole stays.
// Every copy of the save is cleaned BEFORE copies are merged, so an old copy can't bring them back.
var PULLED_HEADS = ['rosie', 'ralph', 'mj', 'caseoh'];   // (var: read while the game is still starting up)
function petPull(d) {
  if (!d || typeof d !== 'object') return d;
  if (!d.collabPull1) {   // the Collab code was turned off, and everything it gave is taken back:
    d.collabPull1 = true;  // the Skull Run skins, fusions made from them, and the endless Fusion Tokens
    d.srCode = false; d.collabUsed = false;
    const fz = Array.isArray(d.fused) ? d.fused : [], sr = (id) => String(id).startsWith('sr_'), gone = new Set();
    for (let ch = true; ch;) { ch = false; for (const f of fz) if (f && !gone.has(f.id) && (sr(f.a) || sr(f.b) || gone.has(f.a) || gone.has(f.b))) { gone.add(f.id); ch = true; } }
    d.fused = fz.filter((f) => f && !gone.has(f.id));
    if (Array.isArray(d.owned)) d.owned = d.owned.filter((h) => !sr(h) && !gone.has(h));
    if (d.equipped && (sr(d.equipped) || gone.has(d.equipped))) d.equipped = 'mask';
  }
  if (!d.mythPull1) {   // Mythic skins can't come from packs: any Mythic you didn't BUY is taken away
    d.mythPull1 = true;
    const myth = ['my_inferno', 'my_frost', 'my_thunder', 'my_void', 'my_crystal', 'my_phoenix', 'challenger', 'boss_hunter'];
    const bought = Array.isArray(d.bought) ? d.bought : [], gone = new Set(myth.filter((id) => !bought.includes(id)));
    const fz = Array.isArray(d.fused) ? d.fused : [];
    for (let ch = true; ch;) { ch = false; for (const f of fz) if (f && !gone.has(f.id) && (gone.has(f.a) || gone.has(f.b))) { gone.add(f.id); ch = true; } }
    d.fused = fz.filter((f) => f && !gone.has(f.id));
    if (Array.isArray(d.owned)) d.owned = d.owned.filter((h) => !gone.has(h));
    if (d.equipped && gone.has(d.equipped)) d.equipped = 'mask';
  }
  if (d.petPull1) return d;
  d.petPull1 = true;
  const fused = Array.isArray(d.fused) ? d.fused : [], gone = new Set(PULLED_HEADS);
  for (let changed = true; changed;) {   // a fusion made from a removed fusion goes too
    changed = false;
    for (const f of fused) if (f && !gone.has(f.id) && (gone.has(f.a) || gone.has(f.b))) { gone.add(f.id); changed = true; }
  }
  if (d.superCode) gone.delete('caseoh');
  d.fused = fused.filter((f) => f && !gone.has(f.id));
  if (Array.isArray(d.owned)) d.owned = d.owned.filter((h) => !gone.has(h));
  if (d.equipped && gone.has(d.equipped)) d.equipped = 'mask';
  return d;
}
// THE BIG RESET (Dec 17, 2026): EVERY save starts over from scratch, ONE time. Tokens, skins (even code skins),
// levels, fusions, friends, trophies: all gone. Codes still exist and can be redeemed again.
// Every copy of a save (main, backup, IndexedDB, old backup codes) is wiped before copies are merged, so nothing comes back.
var WIPE_ID = 'bigreset-2026-12-17', WIPE_AT = 1766016000000;   // (Dec 18 2025 UTC is safely before any new save)
function wipeCheck(d) {
  if (!d || typeof d !== 'object' || d.wipe === WIPE_ID) return d;
  const keep = { friendCode: d.friendCode };
  for (const k of Object.keys(d)) delete d[k];
  Object.assign(d, Save.defaults(), keep, { wipe: WIPE_ID, created: 0, savedAt: 0, resetAt: WIPE_AT, tokensV: true, collabPull1: true, petPull1: true, mythPull1: true, worldGift: true, adminFix: true, wipeNotice: true });
  return d;
}
function mergeSaves(a, b) {
  wipeCheck(a); wipeCheck(b);
  sudieMove(a); sudieMove(b); petPull(a); petPull(b);
  const okA = a && typeof a === 'object', okB = b && typeof b === 'object';
  if (!okA) return okB ? b : null;
  if (!okB) return a;
  const newer = (b.savedAt || 0) > (a.savedAt || 0) ? b : a, older = newer === a ? b : a;
  {   // a copy saved BEFORE a Reset can never bring anything back (whichever copy looks newer)
    const ra = a.resetAt || 0, rb = b.resetAt || 0;
    if (ra || rb) { const post = ra >= rb ? a : b, pre = post === a ? b : a; if ((pre.savedAt || 0) < Math.max(ra, rb)) return JSON.parse(JSON.stringify(post)); }
  }
  const r = JSON.parse(JSON.stringify(newer));
  const arr = (x) => (Array.isArray(x) ? x : []);
  r.owned = [...new Set([...arr(newer.owned), ...arr(older.owned)])];
  for (const k of ['levels', 'unlocks', 'holiday', 'attacks3']) {
    const o = Object.assign({}, older[k] || {});
    for (const [kk, v] of Object.entries(newer[k] || {})) if (v || !(kk in o)) o[kk] = v;
    r[k] = o;
  }
  r.best = Object.assign({}, older.best || {});
  for (const [k, v] of Object.entries(newer.best || {})) r.best[k] = r.best[k] ? Math.min(r.best[k], v) : v;
  r.shardBest = Object.assign({}, older.shardBest || {});
  for (const [k, v] of Object.entries(newer.shardBest || {})) r.shardBest[k] = Math.max(r.shardBest[k] || 0, v);
  for (const k of ['fused', 'custom']) {
    const seen = new Set(arr(newer[k]).map((x) => x && x.id));
    r[k] = [...arr(newer[k]), ...arr(older[k]).filter((x) => x && !seen.has(x.id))];
  }
  for (const k of ['sold', 'gotAt']) {   // keep the LATEST time for each head from both copies
    r[k] = Object.assign({}, older[k] || {});
    for (const [kk, v] of Object.entries(newer[k] || {})) r[k][kk] = Math.max(r[k][kk] || 0, v || 0);
  }
  r.fuseCount = Object.assign({}, older.fuseCount || {});
  for (const [k, v] of Object.entries(newer.fuseCount || {})) r.fuseCount[k] = Math.max(r.fuseCount[k] || 0, v);
  r.shardsEarned = Math.max(older.shardsEarned || 0, newer.shardsEarned || 0);
  r.adminFix = !!(older.adminFix || newer.adminFix);
  if (!newer.adminFix && older.adminFix) r.revoked = older.revoked;
  r.friendCode = newer.friendCode || older.friendCode;   // your friend code never changes
  { const seen = new Set(), fr = []; for (const f of [...arr(newer.friends), ...arr(older.friends)]) if (f && f.code && !seen.has(f.code)) { seen.add(f.code); fr.push(f); } r.friends = fr; }
  r.giftsSeen = [...new Set([...arr(newer.giftsSeen), ...arr(older.giftsSeen)])].slice(-200);
  r.bought = [...new Set([...arr(newer.bought), ...arr(older.bought)])].filter((id) => r.owned.includes(id));   // heads you BOUGHT (only those can be sold)
  for (const k of ['xmas26', 'start2k', 'srCode', 'v2', 'srRemoved', 'worldGift', 'superCode', 'collabUsed', 'bensOnly']) r[k] = !!(older[k] || newer[k]);
  // money: an old (pre-token) copy never brings shards back
  if (!newer.tokensV && older.tokensV) { r.shards = older.shards; r.shardsEarned = older.shardsEarned; r.oldShards = older.oldShards; }
  r.tokensV = newer.tokensV || older.tokensV;
  // a DIFFERENT save (e.g. the browser wiped one and a new one started): never lose the bigger token pile
  if (older.created !== newer.created) {
    if (older.tokensV && newer.tokensV) r.shards = Math.max(older.shards || 0, newer.shards || 0);
    r.fuseTokens = Math.max(older.fuseTokens || 0, newer.fuseTokens || 0);
    if (Object.keys(older.levels || {}).length > Object.keys(newer.levels || {}).length) { r.created = older.created; r.resume = older.resume || r.resume; }
    if ((older.daily && older.daily.streak || 0) > (r.daily && r.daily.streak || 0)) r.daily = older.daily;
  }
  return r;
}

// The third copy, in IndexedDB (a separate browser storage)
const SaveDB = {
  db: null,
  open() {
    if (this.db) return this.db;
    this.db = new Promise((res) => {
      try {
        const rq = indexedDB.open('hallowheads', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('save');
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => res(null);
      } catch (e) { res(null); }
    });
    return this.db;
  },
  put(data) {
    const json = JSON.stringify(data);
    this.open().then((db) => { try { if (db) db.transaction('save', 'readwrite').objectStore('save').put(json, 'main'); } catch (e) { /* ignore */ } });
  },
  get() {
    return this.open().then((db) => new Promise((res) => {
      try {
        if (!db) return res(null);
        const rq = db.transaction('save', 'readonly').objectStore('save').get('main');
        rq.onsuccess = () => { try { res(rq.result ? JSON.parse(rq.result) : null); } catch (e) { res(null); } };
        rq.onerror = () => res(null);
      } catch (e) { res(null); }
    }));
  },
};

Save.load();
// bring back anything the IndexedDB copy has that the other copies lost
SaveDB.get().then((d) => { if (d) Save.absorb(d); });
// another tab saved: merge its progress in right away
addEventListener('storage', (e) => {
  if (e.key !== Save.key || !e.newValue) return;
  try { const d = JSON.parse(e.newValue); if ((d.savedAt || 0) > (Save.seen || 0)) { Save.absorb(d, false); Save.seen = Math.max(Save.seen || 0, d.savedAt || 0); } } catch (err) { /* ignore */ }
});
// Ask the browser to keep our storage instead of clearing it when space runs low.
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
// Save whenever the player leaves or switches tabs.
const saveNow = () => { try { if (typeof Game !== 'undefined' && Game.world && Game.state !== 'victory') Game.saveResume(); } catch (e) { /* ignore */ } Save.write(); };
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
