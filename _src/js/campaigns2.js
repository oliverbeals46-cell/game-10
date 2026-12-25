// TWO NEW CAMPAIGNS from the Idea of the Week winners (EVERYONE WINS, Dec 2026):
//   ZOMBIE CAMPAIGN: based on Emma Lover's zombie boss ideas (Zombie Outlaw, Zombie Officer, Zombie Gangster, Zombie King).
//   PET CAMPAIGN (Pet War): based on Emma Lover's "Pet War" idea, with pet bosses from the Boss Ideas board
//   (Ralph and Rose by Im your opp, HUSS CAT by SCIENCE_GOD, Archer-Nator by Jettbird007, and Emma).
// Every boss looks like the design its player made on the Boss Ideas board: same head, color and accessories.
// Level numbers: Zombie 6001-6012, Pet 7001-7015 (saved as l6001 ... ).

// ---------- little helpers ----------
function campPaint(kind) {   // the things bosses throw (drawn at the projectile's center)
  return {
    brain(ctx) { ctx.fillStyle = '#ff8ab0'; Draw.ell(ctx, 0, 0, 11, 8); ctx.strokeStyle = '#c84a78'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-7, -2); ctx.quadraticCurveTo(-3, -6, 0, -2); ctx.quadraticCurveTo(3, 2, 7, -2); ctx.moveTo(-6, 3); ctx.quadraticCurveTo(0, 0, 6, 4); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke(); },
    slime(ctx) { setGlow(ctx, '#7aff4a', 10); ctx.fillStyle = '#7aff4a'; Draw.circ(ctx, 0, 0, 7); clearGlow(ctx); ctx.fillStyle = '#c8ffb0'; Draw.circ(ctx, -2, -2, 2.4); },
    hay(ctx) { ctx.fillStyle = '#e8c04a'; Draw.rr(ctx, -12, -9, 24, 18, 3); ctx.fill(); ctx.strokeStyle = '#a07a20'; ctx.lineWidth = 1.5; for (const y of [-4, 0, 4]) Draw.line(ctx, -11, y, 11, y + 1); ctx.strokeStyle = '#6a3a10'; ctx.lineWidth = 2; Draw.line(ctx, -5, -9, -5, 9); Draw.line(ctx, 5, -9, 5, 9); },
    lasso(ctx, t) { ctx.strokeStyle = '#c8904a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 14, 9, Math.sin(t * 10) * 0.4, 0, Math.PI * 2); ctx.stroke(); },
    star(ctx) { setGlow(ctx, '#ffffff', 12); ctx.fillStyle = '#fff6b0'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.5 : 9; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); clearGlow(ctx); },
    note(ctx) { setGlow(ctx, '#ff5ac8', 10); ctx.fillStyle = '#ff9ae8'; Draw.ell(ctx, -3, 5, 5, 4); ctx.fillRect(1, -9, 2.5, 15); ctx.fillRect(1, -9, 8, 3); clearGlow(ctx); },
    word(ctx) { ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = '#3a0a0a'; ctx.strokeText('ROAST', 0, 0); ctx.fillStyle = '#ff8a3a'; ctx.fillText('ROAST', 0, 0); },
    bark(ctx, t) { ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-6, 0, 5 + k * 5, -0.8, 0.8); ctx.stroke(); } ctx.font = '900 9px Nunito, sans-serif'; ctx.fillStyle = '#ffd23a'; ctx.textAlign = 'center'; ctx.fillText('WOOF', 2, -12 + Math.sin(t * 20)); },
    lick(ctx) { ctx.fillStyle = '#ff7a9a'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#c8406a'; ctx.lineWidth = 1.2; Draw.line(ctx, -10, 0, 10, 0); },
    bone(ctx) { ctx.fillStyle = '#f4eedc'; ctx.fillRect(-8, -2.5, 16, 5); for (const x of [-9, 9]) for (const y of [-3, 3]) Draw.circ(ctx, x, y, 3.4); },
    fire(ctx, t) { setGlow(ctx, '#ff8a1a', 12); ctx.fillStyle = '#ff8a1a'; ctx.beginPath(); ctx.moveTo(0, -11 - Math.sin(t * 30) * 2); ctx.quadraticCurveTo(9, 0, 0, 9); ctx.quadraticCurveTo(-9, 0, 0, -11); ctx.fill(); ctx.fillStyle = '#ffe07a'; Draw.ell(ctx, 0, 3, 3.5, 5); clearGlow(ctx); },
    coin(ctx) { setGlow(ctx, '#ffd23a', 10); ctx.fillStyle = '#ffd23a'; Draw.circ(ctx, 0, 0, 9); clearGlow(ctx); ctx.fillStyle = '#c8901a'; Draw.circ(ctx, 0, 0, 6); ctx.fillStyle = '#ffe88a'; ctx.font = '900 9px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.5); },
    bill(ctx) { ctx.fillStyle = '#5ac85a'; ctx.fillRect(-12, -6, 24, 12); ctx.strokeStyle = '#2a7a2a'; ctx.lineWidth = 1.2; ctx.strokeRect(-10, -4, 20, 8); ctx.fillStyle = '#2a7a2a'; ctx.font = '900 8px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.5); },
    food(ctx) { ctx.fillStyle = '#a0603a'; Draw.ell(ctx, 0, 2, 11, 6); ctx.fillStyle = '#d8b07a'; for (const [x, y] of [[-5, 0], [0, -2], [5, 0], [-2, 3], [3, 3]]) Draw.circ(ctx, x, y, 2.4); },
  }[kind];
}
// a little minion (a zombie or a pet) that runs at you and bites: reuses the Emma pup brain, with its own look
class CampMinion extends EmmaPup {
  constructor(x, y, vx, vy, head, col) { super(x, y, vx, vy); this.head = head; this.col = col; this.w = 26; this.h = 26; }
  draw(ctx, t) {
    const f = this.flash > 0, run = Math.sin(this.anim * 14) * 3;
    ctx.save(); ctx.translate(this.x + this.w / 2, this.y + this.h); ctx.scale(this.facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 12, 3);
    ctx.strokeStyle = f ? '#fff' : tint(this.col, -0.3); ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    Draw.line(ctx, -4, -9, -5 + run, -1); Draw.line(ctx, 4, -9, 5 - run, -1);
    ctx.fillStyle = f ? '#fff' : this.col; Draw.ell(ctx, 0, -12, 9, 7);
    ctx.save(); ctx.translate(0, -26); ctx.scale(0.75, 0.75); drawHead(ctx, this.head, t, { flash: f, noShadow: true }); ctx.restore();
    ctx.restore();
  }
}

// the pets from the Heads Shop's Pet Collection
var PET_HEADS = ['ralph', 'cash', 'mj', 'rosie', 'emma', 'archie'];
var PET_COLS = { ralph: '#a0663a', cash: '#e8903a', mj: '#3a3a44', rosie: '#e8b04a', emma: '#d8b888', archie: '#8a8a9a' };

// a pet out in the level: it walks around, and runs at you to BITE when you get close (slash it!)
class PetCritter extends CampMinion {
  constructor(x, y, head) { super(x, y - 26, 0, 0, head, PET_COLS[head] || '#a0663a'); this.summoned = false; this.life = 1e9; this.hp = 3; this.homeX = x; this.dir = Math.random() < 0.5 ? -1 : 1; }
  update(dt, g) {
    const p = g.player, d = Math.hypot((p.x + p.w / 2) - (this.x + this.w / 2), (p.y + p.h / 2) - (this.y + this.h / 2));
    if (d < 300 || this.kb > 0) { this.life = 1e9; return super.update(dt, g); }
    this.anim += dt; this.flash -= dt;
    if (this.x > this.homeX + 90) this.dir = -1; else if (this.x < this.homeX - 90) this.dir = 1;
    this.facing = this.dir; this.vx = approach(this.vx, this.dir * 45, 400 * dt);
    this.vy = Math.min(this.vy + PHYS.GRAV * dt, PHYS.MAXFALL);
    const ox = this.x; moveEntity(g.world, this, dt); if (Math.abs(this.x - ox) < 0.01 && this.onGround) this.dir = -this.dir;
  }
}

// ---------- the bosses: they look like the Boss Ideas board designs, just HUGE ----------
class CampBoss extends PibbleBoss {
  constructor(x, y, arena, spec) {
    super(x, y, arena, {});
    this.spec = spec; this.name = spec.name; this.bossHp = spec.hp; this.fx = spec.fx || ['#ffffff', spec.color, '#1a1a20'];
    if (spec.pet) { this.w = 150; this.h = 112; } else { this.w = 84; this.h = 166; }
    this.moves = spec.moves; this.custom = spec.custom; this.gap = spec.gap || {}; this.talk = spec.talk; this.mad = spec.mad;
    this.rollSkin = spec.rollSkin || 'boulder';
  }
  act(st, g) { const f = this.spec.acts[st]; if (f) { f(this, g); return true; } return false; }
  fling(g, kind, sp, w, h, aim) { const pr = this.shoot(g, 'campx', sp, w || 24, h || 24, aim !== false); pr.paint = campPaint(kind); return pr; }
  lobIt(g, kind) { const pr = this.lob(g, 'campx', 24, 24); pr.paint = campPaint(kind); pr.spin = 6; return pr; }
  rainIt(g, kind, n) { const A = this.arena; for (let i = 0; i < n; i++) { const pr = new Projectile('seed', rand(A.x1 + 20, A.x2 - 40), A.ceilY + 4, 0, 40); pr.skin = 'campx'; pr.paint = campPaint(kind); pr.spin = 3; pr.grav = 700 + i * 30; pr.w = 22; pr.h = 22; g.projectiles.push(pr); } }
  ringIt(g, kind, n, sp) { const bc = this.x + this.w / 2, cy = this.y + this.h * 0.4; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const pr = new Projectile('bullet', bc - 10, cy - 10, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'campx'; pr.paint = campPaint(kind); pr.w = 20; pr.h = 20; pr.life = 2.5; g.projectiles.push(pr); } }
  summon(g, n) {
    const bc = this.x + this.w / 2, mine = g.enemies.filter((e) => e.summoned && !e.dead).length;
    for (let i = 0; i < Math.min(n, 5 - mine); i++) { const h = this.spec.minion === 'pets' ? PET_HEADS[Math.floor(Math.random() * PET_HEADS.length)] : this.spec.minion; g.enemies.push(new CampMinion(bc + this.facing * 30, this.y + 60, this.facing * rand(160, 380), rand(-520, -360), h, this.spec.minion === 'pets' ? PET_COLS[h] : this.spec.minionCol || this.spec.color)); }
  }
  update(dt, g) {
    super.update(dt, g);
    // which way the boss LOOKS only flips when you are clearly on the other side (no flickering face)
    const pc = g.player.x + g.player.w / 2, bc = this.x + this.w / 2;
    if (this.df === undefined) this.df = this.facing || 1;
    if (this.state === 'charge' || this.state === 'leap') this.df = this.facing || this.df;
    else if (pc < bc - 50) this.df = -1; else if (pc > bc + 50) this.df = 1;
  }
  drawHeadOn(ctx, t, f, x, y, sc) {
    const S = this.spec;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    const fc = String(S.head).startsWith('face:') && BOSS_IDEAS.parseFace(S.head);
    if (fc) { ctx.translate(0, 2); ctx.scale(0.7, 0.7); BOSS_IDEAS.drawFace(ctx, fc); } else drawHead(ctx, S.head, t, { flash: f, noShadow: true });
    ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); drawAccessories(ctx, S.acc, f); ctx.restore();
  }
  draw(ctx, t) {
    const f = this.flash > 0, bc = this.x + this.w / 2, S = this.spec, sq = this.squash, face = this.df || this.facing || 1;
    ctx.save();
    ctx.translate(bc + ((this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0), this.y + this.h);
    ctx.scale(face * (1 + sq * 0.08), 1 - sq * 0.08);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    if (this.hidden) ctx.globalAlpha = 0; else if (this.fade < 1) ctx.globalAlpha = this.fade;
    const step = this.state === 'charge' ? Math.sin(this.anim * 22) : Math.sin(this.anim * 3) * 0.25;
    const col = f ? '#ffffff' : S.color, dark = f ? '#ffffff' : tint(S.color, -0.35), lite = f ? '#ffffff' : tint(S.color, 0.15);
    ctx.lineCap = 'round';
    if (S.pet) {   // ---- a DOG body on four legs, head in front ----
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 62, 8);
      ctx.strokeStyle = dark; ctx.lineWidth = 13;
      for (const [x, ph] of [[-40, 1], [-24, -1], [26, -1], [42, 1]]) Draw.line(ctx, x, -40, x + step * 9 * ph, -4);   // 4 legs
      ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-50, -62); ctx.quadraticCurveTo(-74, -78 + Math.sin(t * 12) * 8, -70, -98); ctx.stroke();   // wagging tail
      ctx.fillStyle = f ? '#fff' : shade(ctx, -6, -66, 50, lite, col, dark); Draw.ell(ctx, 0, -56, 56, 24);                        // body
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; Draw.ell(ctx, -10, -66, 26, 7);
      ctx.strokeStyle = col; ctx.lineWidth = 18; Draw.line(ctx, 38, -62, 50, -84);                                                      // neck
      this.drawHeadOn(ctx, t, f, 54, -98, 2.4);
    } else {       // ---- a ZOMBIE person: legs, a shirt, arms reaching out ----
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 40, 7);
      ctx.strokeStyle = f ? '#fff' : '#2a2a34'; ctx.lineWidth = 13;
      Draw.line(ctx, -12, -56, -14 + step * 10, -4); Draw.line(ctx, 12, -56, 14 - step * 10, -4);                                     // legs (pants)
      ctx.fillStyle = f ? '#fff' : '#1a1a20'; Draw.rr(ctx, -24, -10, 20, 9, 4); ctx.fill(); Draw.rr(ctx, 4, -10, 20, 9, 4); ctx.fill();   // shoes
      ctx.fillStyle = f ? '#fff' : shade(ctx, -8, -96, 40, lite, col, dark); Draw.rr(ctx, -26, -116, 52, 64, 16); ctx.fill();       // shirt
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-26, -66, 52, 6);                                                                  // belt
      if (!f) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; Draw.poly(ctx, [-26, -60, -18, -52, -10, -60]); Draw.poly(ctx, [10, -58, 18, -50, 26, -58]); }   // ripped shirt
      const reach = (this.state.startsWith('tele_') || this.state === 'roar') ? -14 : 0, sway = Math.sin(t * 4) * 3;
      ctx.strokeStyle = f ? '#fff' : '#7a9a6a'; ctx.lineWidth = 10;                                                                     // zombie arms out front
      Draw.line(ctx, -14, -104, 30, -96 + reach + sway); Draw.line(ctx, 14, -100, 44, -88 + reach - sway);
      ctx.strokeStyle = col; ctx.lineWidth = 12; Draw.line(ctx, -14, -104, 4, -100 + reach / 2); Draw.line(ctx, 14, -100, 26, -94 + reach / 2);   // sleeves
      if (S.hold) S.hold(ctx, this, t, f);
      this.drawHeadOn(ctx, t, f, 0, -140, 2.4);
    }
    ctx.restore();
    if (this.lineT > 0 && !this.dying && !this.hidden) drawBubble(ctx, bc, this.y - 30, this.line);
  }
}
var CAMP_BOSS_SPECS = {
  // ---- ZOMBIE CAMPAIGN (Emma Lover) ----
  z_outlaw: { name: 'ZOMBIE OUTLAW', head: 'armypawn', color: '#4a4a3a', acc: ['bandana', 'cap', 'horns'], hp: 34, minion: 'rotter',
    moves: ['gun', 'hay', 'lasso', 'charge', 'gun', 'leap'], custom: { gun: 4, hay: 1, lasso: 2 }, gap: { gun: 0.22, lasso: 0.45 },
    acts: { gun: (b, g) => { b.fling(g, 'slime', b.phase === 2 ? 600 : 500, 16, 16); Sfx.play('bolt'); }, hay: (b, g) => { b.rainIt(g, 'hay', b.phase === 2 ? 7 : 5); g.shake = 10; Sfx.play('slam'); }, lasso: (b, g) => { b.fling(g, 'lasso', 360, 30, 22); Sfx.play('spit'); } },
    talk: { gun: ['Draw, partner!', 'GUNSLINGER!'], hay: ['HAYSTACK SLAM!'], lasso: ['Yeehaw!', 'LASSO!'], charge: ['Braaains...'] }, mad: 'This town ain\'t big enough for both of us!' },
  z_officer: { name: 'ZOMBIE OFFICER', head: 'trollface', color: '#ff6ac0', acc: ['chain', 'mustache', 'cap'], hp: 38, minion: 'rotter',
    moves: ['port', 'flash', 'pillars', 'charge', 'flash', 'leap'], custom: { flash: 1 },
    acts: { flash: (b, g) => { b.ringIt(g, 'star', b.phase === 2 ? 12 : 8, 380); g.shake = 6; Sfx.play('bolt'); } },
    talk: { port: ['INVISIBLE SLAM!'], flash: ['FLASH!', 'Say cheese!'], pillars: ['GROUND SLAM!'] }, mad: 'You have the right to stay SCARED!' },
  z_gangster: { name: 'ZOMBIE GANGSTER', head: 'rotter', color: '#ff6ac0', acc: ['chain', 'shades', 'cap', 'horns'], hp: 42, minion: 'rotter', minionCol: '#1a1a20',
    moves: ['charge', 'leap', 'block', 'charge', 'brainbolt', 'leap'], custom: { block: 1, brainbolt: 3 }, gap: { brainbolt: 0.3 },
    acts: { block: (b, g) => { b.summon(g, b.phase === 2 ? 3 : 2); Sfx.play('roar'); }, brainbolt: (b, g) => { b.fling(g, 'brain', 480, 24, 20); Sfx.play('spit'); } },
    talk: { charge: ['BRAIN EATER!', 'BRAAAINS!'], leap: ['ZOMBIE SMASH!'], block: ['ZOMBIE BLOCK! Get him, boys!'] }, mad: 'Nobody messes with my block!' },
  z_king: { name: 'THE ZOMBIE KING', head: 'rotter', color: '#ff6ac0', acc: ['crown', 'chain'], hp: 52, minion: 'rotter', fx: ['#ffffff', '#ffd23a', '#7aff4a'],
    moves: ['brainbolt', 'guards', 'charge', 'brainbolt', 'leap', 'rain'], custom: { brainbolt: 4, guards: 1 }, gap: { brainbolt: 0.26 },
    acts: { brainbolt: (b, g) => { b.fling(g, 'brain', b.phase === 2 ? 560 : 470, 26, 22); Sfx.play('spit'); }, guards: (b, g) => { b.summon(g, b.phase === 2 ? 4 : 3); Sfx.play('roar'); } },
    talk: { brainbolt: ['BRAIN BOLT!'], guards: ['ZOMBIE GUARDS! Protect your king!'], charge: ['BRAIN EATER!'] }, mad: 'I AM THE KING OF THE DEAD!',
    hold(ctx, b, t, f) { ctx.strokeStyle = f ? '#fff' : '#ffd23a'; ctx.lineWidth = 4; Draw.line(ctx, 44, -40, 48, -150); ctx.fillStyle = f ? '#fff' : '#7aff4a'; setGlow(ctx, '#7aff4a', f ? 0 : 14); Draw.circ(ctx, 48, -154, 8); clearGlow(ctx); } },
  // ---- PET CAMPAIGN (Pet War) ----
  p_ralph: { pet: true, name: 'RALPH', head: 'ralph', color: '#8a5a2a', acc: ['shades', 'partyhat'], hp: 30, minion: 'pets',
    moves: ['leap', 'lick', 'charge', 'pups', 'lick', 'leap'], custom: { lick: 3, pups: 1 }, gap: { lick: 0.3 },
    acts: { lick: (b, g) => { b.fling(g, 'lick', 420, 30, 16); Sfx.play('spit'); }, pups: (b, g) => { b.summon(g, 2); Sfx.play('bark'); } },
    talk: { leap: ['JUMP!'], lick: ['*LICK*', 'Slurp!'], charge: ['BODY SLAM!'] }, mad: 'WOOF WOOF WOOF!!' },
  p_rose: { pet: true, name: 'ROSIE', head: 'rosie', color: '#8a5a2a', acc: ['chain', 'crown'], hp: 34, minion: 'pets',
    moves: ['bark', 'eat', 'charge', 'pups', 'bark', 'charge'], custom: { bark: 3, eat: 3, pups: 1 }, gap: { bark: 0.35, eat: 0.25 },
    acts: { bark: (b, g) => { b.fling(g, 'bark', 420, 30, 26); Sfx.play('bark'); }, eat: (b, g) => { b.lobIt(g, 'food'); Sfx.play('spit'); }, pups: (b, g) => { b.summon(g, 2); Sfx.play('bark'); } },
    talk: { bark: ['MEGA BARK!'], eat: ['EAT UP!', 'Snack time!'], charge: ['DASH!'], pups: ['Royal guards!'] }, mad: 'Queen Rosie is MAD now!' },
  p_huss: { pet: true, name: 'MJ', head: 'mj', color: '#1a1a20', acc: ['headphones', 'shades'], hp: 38, minion: 'pets',
    moves: ['beats', 'roast', 'leap', 'pillars', 'pups', 'beats', 'roast'], custom: { beats: 2, roast: 3, pups: 1 }, gap: { beats: 0.45, roast: 0.3 },
    acts: { beats: (b, g) => { b.ringIt(g, 'note', b.phase === 2 ? 10 : 7, 300); Sfx.play('bolt'); }, roast: (b, g) => { b.lobIt(g, 'word'); Sfx.play('spit'); }, pups: (b, g) => { b.summon(g, 2); Sfx.play('bark'); } },
    talk: { beats: ['SICK BEATS!', 'Drop the beat!'], roast: ['ROAST BATTLE!', 'Your jumps are SLOW!'], leap: ['HUSS UP!'] }, mad: 'Meow? MEOW?! Now it\'s personal.' },
  p_archer: { pet: true, name: 'ARCHIE', head: 'archie', color: '#1a1a20', acc: ['halo'], hp: 42, minion: 'pets',
    moves: ['bark', 'charge', 'sit', 'pups', 'bark', 'leap'], custom: { bark: 3, sit: 1, pups: 1 }, gap: { bark: 0.3 },
    acts: { bark: (b, g) => { b.fling(g, 'bark', b.phase === 2 ? 520 : 440, 32, 28); Sfx.play('bark'); }, sit: (b, g) => { b.ringIt(g, 'fire', b.phase === 2 ? 10 : 7, 320); g.shake = 12; Sfx.play('slam'); }, pups: (b, g) => { b.summon(g, 2); Sfx.play('bark'); } },
    talk: { bark: ['MEGA BARK!'], charge: ['ATTACK!', '*BITE*'], sit: ['SIT!'], pups: ['AWOOOO! Sled team!'] }, mad: 'ARCHIE... ACTIVATED.' },
  p_cash: { pet: true, name: 'CASH', head: 'cash', color: '#e8903a', acc: ['chain', 'shades'], hp: 46, minion: 'pets', fx: ['#ffffff', '#ffd23a', '#5ac85a'],
    moves: ['coins', 'money', 'charge', 'pups', 'money', 'leap'], custom: { coins: 1, money: 4, pups: 1 }, gap: { money: 0.22 },
    acts: { coins: (b, g) => { b.rainIt(g, 'coin', b.phase === 2 ? 9 : 6); Sfx.play('bigshard'); }, money: (b, g) => { b.fling(g, 'bill', b.phase === 2 ? 540 : 460, 26, 14); Sfx.play('spit'); }, pups: (b, g) => { b.summon(g, 3); Sfx.play('bark'); } },
    talk: { coins: ['MAKE IT RAIN!', 'Cha-ching!'], money: ['Money money MONEY!'], charge: ['That\'s MY bone!'], pups: ['I paid these pups!'] }, mad: 'You can\'t buy THIS much Shiba!' },
  p_emma: { pet: true, name: 'EMMA', head: 'emma', color: '#1a1a20', acc: ['bandana'], hp: 54, minion: 'pets', fx: ['#ffffff', '#ffd23a', '#d8b888'],
    moves: ['leap', 'port', 'pups', 'roller', 'leap', 'bones'], custom: { pups: 1, bones: 4 }, gap: { bones: 0.25 },
    acts: { pups: (b, g) => { b.summon(g, b.phase === 2 ? 4 : 3); Sfx.play('bark'); }, bones: (b, g) => { b.fling(g, 'bone', 480, 24, 14); Sfx.play('spit'); } },
    talk: { leap: ['POUNCE!'], port: ['DIVE!'], roller: ['TAIL WHIP!'], pups: ['PET WAR! Get them, pups!'], bones: ['Fetch THIS!'] }, mad: 'This is MY pet war!', rollSkin: 'snowball' },
};
var CAMP_BOSS_CLASSES = {};
for (const id of Object.keys(CAMP_BOSS_SPECS)) CAMP_BOSS_CLASSES[id] = class extends CampBoss { constructor(x, y, a) { super(x, y, a, CAMP_BOSS_SPECS[id]); } };

// ---------- the campaigns ----------
var CAMPS = {
  zombie: {
    id: 'zombie', name: 'Zombie Campaign', short: 'ZOMBIE', first: 6001, song: 'graveyard', btn: '🧟 Zombie Campaign',
    sub: '12 levels in a zombie town · 4 zombie bosses · based on Emma Lover\'s boss ideas',
    end: 'The Zombie King\'s crown rolls across the floor. The green glow fades, the zombies stop shambling, and the sun comes up over the town. You did it. The dead are back to resting... for now.',
    levels: [
      { base: 21, story: 'The town is quiet. Too quiet. Then you hear it from the graveyard: "Braaains..."' },
      { base: 22, story: 'Zombies everywhere! They\'re all heading the same way, toward the old Wild West part of town.' },
      { base: 23, boss: 'z_outlaw', story: 'A dusty saloon. Spurs jingle. A zombie in a bandana and cowboy cap steps out. "Howdy, partner. Braaains."' },
      { base: 25, story: 'The Outlaw is down. On his hat: a police badge? Somebody stole it from the station.' },
      { base: 26, story: 'The police station is overrun. Sirens are blaring but there\'s nobody left to drive.' },
      { base: 27, boss: 'z_officer', story: 'A zombie with a mustache and a police cap. "STOP RIGHT THERE!" Then he turns invisible.' },
      { base: 29, story: 'The Officer drops a map. It shows a block downtown, covered in green spray paint.' },
      { base: 31, story: 'Downtown. Zombies in chains and sunglasses guard every corner. This is gangster territory.' },
      { base: 32, boss: 'z_gangster', story: 'The ZOMBIE GANGSTER. Horns, shades, a cap and a chain. "This is MY block."' },
      { base: 35, story: 'The Gangster talks before he falls: "The King... he\'s in the castle on the hill."' },
      { base: 37, story: 'Up the hill, through the gates. Green light pours out of the castle windows.' },
      { base: 39, boss: 'z_king', story: 'THE ZOMBIE KING sits on a throne of bones, wearing a gold crown. "Kneel before the KING of the dead!"' },
    ],
  },
  pet: {
    id: 'pet', name: 'Pet Campaign', short: 'PET WAR', first: 7001, song: 'chill', btn: '🐾 Pet Campaign',
    sub: '18 levels of PET WAR · all 6 pets from the Pet Collection are bosses · based on Emma Lover\'s "Pet War" idea',
    end: 'Emma drops her bandana and wags her tail. The Pet War is over. Ralph, Rosie, MJ, Archie and Cash all pile in for belly rubs, and the whole neighborhood throws a giant pet party.',
    levels: [
      { base: 11, story: 'PET WAR has started! Every pet from the Pet Collection picked a side, and they all want the Golden Bone.' },
      { base: 12, story: 'Over fences, through backyards, past the bird bath. Pets are everywhere, and they BITE.' },
      { base: 13, boss: 'p_ralph', story: 'A super hyper puppy in sunglasses and a party hat. It\'s RALPH. He jumps, he licks, he BODY SLAMS.' },
      { base: 14, story: 'Ralph rolls over for belly rubs. He points his nose toward the royal dog house.' },
      { base: 15, story: 'Fancy gardens. Gold food bowls. Someone here thinks she\'s royalty.' },
      { base: 16, boss: 'p_rose', story: 'ROSIE, wearing a crown and a chain. "Bow down to the QUEEN of the yard." Then she MEGA BARKS.' },
      { base: 17, story: 'Rosie gives up the Golden Bone map. Something with headphones is waiting on the rooftops.' },
      { base: 18, story: 'Up on the rooftops. You can hear music... and someone laughing at you.' },
      { base: 19, boss: 'p_huss', story: 'MJ drops the beat. Headphones on, shades on. "You want the bone? You gotta win the ROAST BATTLE."' },
      { base: 24, story: 'MJ fell off the roof (he landed on his feet). The trail leads to a snowy park.' },
      { base: 26, story: 'The snowy park. Sled tracks everywhere. A halo floating in the air.' },
      { base: 28, boss: 'p_archer', story: 'A Siberian Husky with a glowing halo. ARCHIE. His bark is so loud it flies at you.' },
      { base: 33, story: 'Archie sits... for real this time. Good boy. He points toward a mansion made of money.' },
      { base: 34, story: 'Gold everywhere. Tokens on the ground. A Shiba Inu who loves money lives here.' },
      { base: 35, boss: 'p_cash', story: 'CASH, in a gold chain and shades, sitting on a pile of tokens. "Everything has a price. Even the Golden Bone."' },
      { base: 36, story: 'Cash runs off to count his money. Only one pet left: the leader of the Pet War.' },
      { base: 37, story: 'The Pet War headquarters. Dog beds, chew toys, and pets EVERYWHERE.' },
      { base: 38, boss: 'p_emma', story: 'EMMA, in her bandana, guarding the Golden Bone. "Welcome to the PET WAR." She whistles, and every pet charges.' },
    ],
  },
};
for (const C of Object.values(CAMPS)) { C.count = C.levels.length; }
function campOf(n) { if (typeof CAMPS === 'undefined' || !CAMPS) return null; for (const C of Object.values(CAMPS)) if (n >= C.first && n < C.first + C.count) return C; return null; }
function buildCampLevel(C, n) {
  const i = n - C.first + 1, S = C.levels[i - 1], k = S.base, saved = BOSSES[k], spec = S.boss && CAMP_BOSS_SPECS[S.boss];
  if (spec) BOSSES[k] = { id: S.boss, name: spec.name, sign: `${spec.name} is past this gate. Get ready!` }; else delete BOSSES[k];
  let def;
  try { def = generateLevel(k); } finally { if (saved) BOSSES[k] = saved; else delete BOSSES[k]; }
  def.number = n; def.diffN = k; def.camp = { id: C.id, name: C.name, short: C.short, i, song: C.song };
  def.title = `${C.name} ${i}`; def.levelName = spec ? spec.name : '';
  def.chases = []; def.decor = [];
  if (C.id === 'pet' && Array.isArray(def.enemies)) {   // the Pet Collection pets are the monsters here
    let k2 = 0;
    for (const e of def.enemies) if (e && !/bat|wisp|ghost|eye|fly|bird|crow|owl/.test(String(e.type)) && (k2++ % 3) !== 2) { e.type = 'petcritter'; e.head = PET_HEADS[(k2 + i) % PET_HEADS.length]; }
  }
  if (def.arena) def.arena.drawArena = C.arena || (C.id === 'zombie' ? drawZombieArena : drawPetArena);
  if (def.signs && def.signs.length) def.signs[0].text = i === 1 ? `${C.name.toUpperCase()}! ${C.count} levels, ${C.levels.filter((x) => x.boss).length} boss${C.levels.filter((x) => x.boss).length === 1 ? '' : 'es'}.` : spec ? `${C.short} ${i}: BOSS level! ${spec.name} is waiting.` : `${C.short} ${i}: keep going!`;
  return def;
}
for (const C of Object.values(CAMPS)) for (let n = C.first; n < C.first + C.count; n++) LEVELS[n] = () => buildCampLevel(C, n);

// ---------- looks ----------
const ZOMBIE_THEME = {
  sky: ['#0a140a', '#1a2a14', '#2a4a1a', '#4a6a2a'], star: '#c8ffb0', moon: [200, 255, 170],
  far: ['#1a2a1a', '#142014'], mid: ['#142014', '#0c160c'], near: ['#0a100a', '#060a06'],
  castle: '#142014', windows: '#7aff4a', tree: '#060a06', bgTree: '#1a2a1a',
  fog: [120, 200, 90], haze: [140, 220, 110],
  stone: [100, 110, 95], grass: ['#3a4a2a', '#2a3a1a', '#4a5a3a', '#1a2a10', '#3a4a2a'], grassTop: ['#6a8a3a', '#2a3a1a'], moss: [90, 160, 60],
  leaves: ['#7aff4a', '#4a8a2a', '#a8c84a', '#2a4a1a'], dark: [10, 20, 8], ambient: 0.04,
  liquid: ['#7aff4a', '#4ac82a', '#2a7a1a', '#0a3a08'], bubble: [180, 255, 150], fire: ['#ffffff', '#7aff4a', '#1a6a0a'], fireGlow: '#7aff4a',
  spike: ['#e8f0e0', '#a0b090', '#2a3a20', 'rgba(122,255,74,0.35)'], crystal: '#7aff4a',
};
const PET_THEME = {
  sky: ['#4a8ae8', '#7ab8ff', '#b8dcff', '#e8f4ff'], star: '#ffffff', moon: [255, 250, 220],
  far: ['#6ab05a', '#4a9a4a'], mid: ['#4a9a4a', '#3a8a3a'], near: ['#2a6a2a', '#1a5a1a'],
  castle: '#4a9a4a', windows: '#ffd23a', tree: '#2a6a2a', bgTree: '#4a9a4a',
  fog: [255, 255, 255], haze: [220, 240, 255],
  stone: [150, 130, 110], grass: ['#5ab04a', '#4a9a3a', '#6ac05a', '#3a8a2a', '#5ab04a'], grassTop: ['#8ae05a', '#4a9a3a'], moss: [110, 180, 80],
  leaves: ['#ff8ab0', '#ffd23a', '#ffffff', '#8ae05a'], dark: [30, 40, 30], ambient: 0.2,
  liquid: ['#5ac8ff', '#3a9ae8', '#1a6ab8', '#0a3a7a'], bubble: [200, 240, 255], fire: ['#ffffff', '#ffd23a', '#ff8a1a'], fireGlow: '#ffd23a',
  spike: ['#ffffff', '#c8c8d0', '#5a5a6a', 'rgba(255,255,255,0.3)'], crystal: '#ffd23a',
};
function drawZombieBack(ctx, camX, camY, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, '#050a05'); g.addColorStop(0.6, '#1a3a14'); g.addColorStop(1, '#3a5a1a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(200,255,170,0.9)'; setGlow(ctx, '#7aff4a', 30); Draw.circ(ctx, VIEW_W * 0.75, VIEW_H * 0.2, 46); clearGlow(ctx);   // a green moon
  ctx.fillStyle = 'rgba(5,10,5,0.35)'; Draw.circ(ctx, VIEW_W * 0.75 - 12, VIEW_H * 0.2 - 8, 9); Draw.circ(ctx, VIEW_W * 0.75 + 14, VIEW_H * 0.2 + 10, 6);
  for (let L = 0; L < 2; L++) {   // ruined houses and a far castle
    const sp = 0.08 + L * 0.14, base = VIEW_H * (0.72 + L * 0.07);
    for (let i = -1; i < 12; i++) {
      const w = 70 + ((i * 41 + L * 13) % 50), h = 60 + ((i * 57 + L * 31) % 90), x = ((i * 120 - camX * sp) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
      ctx.fillStyle = L ? '#060c06' : '#122012'; ctx.fillRect(x, base - h, w, h + 200); Draw.poly(ctx, [x - 6, base - h, x + w / 2, base - h - 34, x + w + 6, base - h]);
      if ((i + L) % 3 === 0) { ctx.fillStyle = `rgba(122,255,74,${0.35 + Math.sin(t * 3 + i) * 0.15})`; ctx.fillRect(x + w * 0.3, base - h + 18, 10, 12); }
    }
  }
  for (let i = 0; i < 9; i++) {   // tombstones and zombie hands poking out
    const x = ((i * 150 - camX * 0.32) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100, by = VIEW_H * 0.9;
    ctx.fillStyle = '#2a3428'; Draw.rr(ctx, x, by - 34, 22, 40, 10); ctx.fill();
    if (i % 2) { ctx.strokeStyle = '#4a7a3a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; const w = Math.sin(t * 4 + i) * 4; Draw.line(ctx, x + 36, by, x + 38 + w, by - 18); for (const d of [-4, 0, 4]) Draw.line(ctx, x + 38 + w, by - 18, x + 38 + w + d, by - 25); }
  }
  ctx.fillStyle = 'rgba(122,255,74,0.06)'; ctx.fillRect(0, VIEW_H * 0.75, VIEW_W, VIEW_H * 0.25);   // creepy green fog
}
function drawPetBack(ctx, camX, camY, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, '#3a7ae0'); g.addColorStop(0.7, '#9ad0ff'); g.addColorStop(1, '#dff2ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff3a0'; setGlow(ctx, '#ffe07a', 30); Draw.circ(ctx, VIEW_W * 0.18, VIEW_H * 0.17, 40); clearGlow(ctx);   // the sun
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 6; i++) { const x = ((i * 260 - camX * 0.05 + t * 8) % (VIEW_W + 300) + VIEW_W + 300) % (VIEW_W + 300) - 150, y = 70 + (i * 37) % 90; Draw.ell(ctx, x, y, 46, 16); Draw.ell(ctx, x + 26, y - 10, 30, 16); Draw.ell(ctx, x - 24, y - 4, 24, 12); }
  ctx.fillStyle = '#7ac85a'; for (let i = -1; i < 6; i++) { const x = ((i * 380 - camX * 0.1) % (VIEW_W + 400) + VIEW_W + 400) % (VIEW_W + 400) - 200; Draw.ell(ctx, x, VIEW_H * 0.8, 260, 110); }   // hills
  for (let i = -1; i < 10; i++) {   // houses with dog houses
    const x = ((i * 190 - camX * 0.22) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120, by = VIEW_H * 0.84, col = ['#ffd0a0', '#c8e0ff', '#ffc8d8', '#fff0b0'][((i % 4) + 4) % 4];
    ctx.fillStyle = col; ctx.fillRect(x, by - 70, 80, 70); ctx.fillStyle = '#c84a3a'; Draw.poly(ctx, [x - 8, by - 70, x + 40, by - 110, x + 88, by - 70]);
    ctx.fillStyle = '#8ad0ff'; ctx.fillRect(x + 12, by - 56, 18, 16); ctx.fillRect(x + 50, by - 56, 18, 16); ctx.fillStyle = '#8a5a3a'; ctx.fillRect(x + 32, by - 34, 16, 34);
    ctx.fillStyle = '#a0603a'; ctx.fillRect(x + 92, by - 26, 30, 26); Draw.poly(ctx, [x + 88, by - 26, x + 107, by - 42, x + 126, by - 26]); ctx.fillStyle = '#3a2010'; Draw.ell(ctx, x + 107, by - 6, 7, 9);
  }
  ctx.fillStyle = '#f4f4f4'; for (let i = 0; i < 40; i++) { const x = ((i * 34 - camX * 0.3) % (VIEW_W + 40) + VIEW_W + 40) % (VIEW_W + 40) - 20; ctx.fillRect(x, VIEW_H * 0.88, 8, 30); }   // a white picket fence
  ctx.fillRect(0, VIEW_H * 0.9, VIEW_W, 5);
}
function drawZombieArena(ctx, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#060c06'); g.addColorStop(1, '#1a3a14');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 8; i++) { const bx = x + 30 + i * (w - 60) / 7; ctx.fillStyle = '#1a241a'; Draw.rr(ctx, bx - 14, y + h - 60, 28, 60, 12); ctx.fill(); ctx.fillStyle = '#2a3a2a'; ctx.fillRect(bx - 2, y + h - 50, 4, 18); ctx.fillRect(bx - 8, y + h - 44, 16, 4); }
  const glow = 0.75 + Math.sin(t * 3) * 0.2;
  ctx.save(); ctx.font = '900 46px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#7aff4a'; ctx.shadowBlur = 24; ctx.fillStyle = `rgba(160,255,120,${glow})`; ctx.fillText('ZOMBIES', x + w / 2, y + h * 0.3); ctx.restore();
}
function drawPetArena(ctx, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5a9ae8'); g.addColorStop(1, '#bfe4ff');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f4f4f4'; for (let bx = x; bx < x + w; bx += 26) ctx.fillRect(bx, y + h - 46, 10, 46); ctx.fillRect(x, y + h - 36, w, 6);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(x + 60 + i * (w - 120) / 4, y + h * 0.55 + Math.sin(t * 2 + i) * 6); ctx.rotate(0.3); campPaint('bone')(ctx); ctx.restore(); }
  ctx.save(); ctx.font = '900 46px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#ffd23a'; ctx.shadowBlur = 18; ctx.fillStyle = '#ffffff'; ctx.fillText('🐾 PET WAR 🐾', x + w / 2, y + h * 0.3); ctx.restore();
}
function campTheme(n) {
  const C = campOf(n); if (!C) return null;
  return Object.assign({}, HAZARD_LOOK[1], C.theme || (C.id === 'zombie' ? ZOMBIE_THEME : PET_THEME), { world: WORLDS[0], level: n, moonX: 700, moonY: 110, fogMul: 0.2, tint: 'rgba(0,0,0,0)', castleX: 1200, drawBack: C.back || (C.id === 'zombie' ? drawZombieBack : drawPetBack) });
}

// ---------- the campaign screens ----------
function openCamp(id) {
  const C = CAMPS[id], grid = document.getElementById(`camp-${id}-grid`); grid.innerHTML = '';
  const L = Save.data.levels || {};
  let done = 0; for (let i = 1; i <= C.count; i++) if (L['l' + (C.first + i - 1)]) done++;
  document.getElementById(`camp-${id}-story`).textContent = done >= C.count ? C.end : C.levels[Math.min(done, C.count - 1)].story;
  for (let i = 1; i <= C.count; i++) {
    const n = C.first + i - 1, S = C.levels[i - 1], open = i === 1 || L['l' + (n - 1)] || Save.data.superCode, isDone = !!L['l' + n], spec = S.boss && CAMP_BOSS_SPECS[S.boss];
    const card = document.createElement('div'); card.className = 'heist-card camp-card camp-' + id + (spec ? ' boss' : '') + (open ? '' : ' locked') + (isDone ? ' done' : '');
    card.innerHTML = `<div class="pib-num">${i}</div><div class="pib-name">${spec ? spec.name : C.cardName || (id === 'zombie' ? 'ZOMBIE TOWN' : 'PET WAR')}</div>` + (isDone ? '<div class="pib-star">&#9733;</div>' : '') + (open ? '' : '<div class="pib-lock">&#128274;</div>');
    if (open) card.addEventListener('click', () => { Sfx.play('click'); UI.show(null); Game.startLevel(n, true); UI.show(null); });
    grid.appendChild(card);
  }
  UI.show('camp' + id);
}
(function () {
  UI.screens.push('campzombie', 'camppet');
  for (const id of Object.keys(CAMPS)) { const b = document.getElementById(`menu-camp-${id}`); if (b) b.addEventListener('click', () => { try { Sfx.init(); Sfx.play('click'); } catch (e) { /* ignore */ } openCamp(id); }); }
  const ex = Game.exitToLevels;   // leaving a campaign level goes back to that campaign's screen
  Game.exitToLevels = function () { const c = this.def && this.def.camp && !this.mp ? this.def.camp.id : null; const r = ex.apply(this, arguments); if (c) try { openCamp(c); } catch (e) { /* ignore */ } return r; };
  const v = UI.showVictory;   // the win screen says "Zombie 3 Complete!" (not "Level 6003")
  if (typeof v === 'function') UI.showVictory = function () {
    const r = v.apply(this, arguments);
    try {
      const d = Game.def; if (!d || !d.camp) return r;
      const C = CAMPS[d.camp.id], i = d.camp.i, last = i >= C.count, nb = document.getElementById('btn-next');
      document.querySelector('#screen-victory h2').textContent = last ? `${C.name} BEATEN!` : `${C.short} ${i} Complete!`;
      nb.disabled = last; nb.textContent = last ? `${C.name} beaten!` : `${C.short} ${i + 1}`;
      document.querySelector('#screen-victory .sub').textContent = last ? C.end : C.levels[i].story;
      document.querySelector('#screen-victory .unlock-title').textContent = C.name.toUpperCase(); document.querySelector('#screen-victory .unlock-name').textContent = `${i} / ${C.count}`; document.querySelector('#screen-victory .unlock-desc').textContent = 'Based on Idea of the Week winners!';
    } catch (e) { /* ignore */ }
    return r;
  };
})();
