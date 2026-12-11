// HOLIDAY EXCLUSIVES — special bosses anyone can play from the home menu (no levels or code needed).
// Holiday levels use big level numbers (1001+) so they never mix with the normal 1, 2, 3... levels.

const HOLIDAY = {
  1001: {
    id: 'thanksgiving', season: 'Thanksgiving', title: 'Thanksgiving: Sir Gobbles',
    blurb: 'A friendly turkey wants to play TAG! RUN INTO him to tag him and fill his Fun Meter. But do NOT attack him: that makes him sad... His pies only splat you. You can never die!',
    winText: 'Sir Gobbles: "Gobble gobble! That was the MOST fun! Happy Thanksgiving, friend!"',
    reward: 100,
  },
  1002: {
    id: 'mania', season: 'Boss Mania', icon: '💀', title: "Ben's Boss Mania", mania: true,
    blurb: 'Fight the bosses of Hallow Heads one after another. Sometimes TWO at once! Survive every wave, then face the final boss: COOPA CHOOPA, a giant yellow turtle that shoots rolling turtles. If you die, you restart the wave you were on.',
    winTitle: 'BOSS MANIA BEATEN!',
    winText: 'COOPA CHOOPA hides in its shell and rolls away for good. You beat EVERY boss. You are a true champion!',
    reward: 200,
  },
  1003: {
    id: 'friends', season: 'Friends Fight', icon: '🎮', title: 'Friends Fight', mania: true,
    waves: [['editgod'], ['ben'], ['silas'], ['oliver']],   // one friend per wave (Oliver is the last boss)
    arenaName: 'FRIENDS FIGHT', finalTitle: 'LAST FRIEND',
    blurb: 'Your friends are the bosses! EDIT GOD throws iPads, BEN throws pets, comics and pencils, SILAS shoots out Emmas that BITE, and OLIVER boxes and throws fastballs. Beat them all, one after another!',
    sign: 'FRIENDS FIGHT! Your friends are the bosses: Edit God, Ben, Silas and Oliver. Touching a boss hurts! If you die, you start the friend you were on again. Good luck!',
    winToast: 'FRIENDS FIGHT BEATEN! YOU BEAT ALL YOUR FRIENDS!',
    winTitle: 'FRIENDS FIGHT BEATEN!',
    winText: 'Edit God, Ben, Silas and Oliver are all out of moves. GG! You are the boss of your friends now.',
    reward: 200,
  },
};
// The waves of Ben's Boss Mania (boss ids from the main game). The last one is the final boss.
const MANIA_WAVES = [['warden'], ['widow', 'troll'], ['clock'], ['saint', 'hag'], ['voidking'], ['giggles', 'tank'], ['lighteater'], ['coopa']];
const isHoliday = (n) => !!HOLIDAY[n];

// A cozy autumn evening: orange sky, falling leaves, warm light.
const HOLIDAY_THEME = {
  1001: {
    sky: ['#2a1206', '#6a2a0a', '#c85a1a', '#f0a040'], star: '#ffe8c0', moon: [255, 200, 120],
    far: ['#5a2a10', '#3a1a08'], mid: ['#3a1a0a', '#2a1206'], near: ['#1e0e06', '#140a04'],
    castle: '#3a1a0a', windows: '#ffd060', tree: '#2a1206', bgTree: '#4a2410',
    fog: [255, 180, 120], haze: [240, 140, 70],
    stone: [96, 66, 44], grass: ['#c8a040', '#a07a2a', '#e0b850', '#7a5a1a', '#d0a040'], grassTop: ['#c89a3a', '#7a5a1a'], moss: [200, 140, 60],
    leaves: ['#ff7a1a', '#ffb030', '#c8401a', '#ffd060'], dark: [30, 12, 4], ambient: 0.82,
    liquid: ['#ffdc60', '#ff7a10', '#c02a08', '#4a0a04'], bubble: [255, 230, 120], fire: ['#fff8c0', '#ffa020', '#c02800'], fireGlow: '#ff8a20',
    spike: ['#e8d8b0', '#a08050', '#3a2a14', 'rgba(255,160,60,0.4)'], crystal: '#ffb040', cozy: true,
  },
  // Boss Mania: a blood-red colosseum under a huge yellow moon
  1002: {
    sky: ['#0a0204', '#2a0610', '#5a0c1a', '#8a2a1a'], star: '#ffd8c0', moon: [255, 220, 120],
    far: ['#3a0a12', '#24060c'], mid: ['#24060c', '#160408'], near: ['#120306', '#0a0204'],
    castle: '#2a0810', windows: '#ffb040', tree: '#160408', bgTree: '#2a0810',
    fog: [200, 60, 60], haze: [160, 40, 40],
    stone: [86, 60, 56], grass: ['#8a3a2a', '#6a2a1a', '#a04a30', '#4a1a10', '#8a3a2a'], grassTop: ['#8a3a2a', '#4a1a10'], moss: [140, 60, 40],
    leaves: ['#ff3a2a', '#ffb030', '#8a0a0a', '#ffd060'], dark: [20, 4, 6], ambient: 0.8,
    liquid: ['#ffdc60', '#ff7a10', '#c02a08', '#4a0a04'], bubble: [255, 200, 120], fire: ['#fff8c0', '#ffa020', '#c02800'], fireGlow: '#ff8a20',
    spike: ['#e8d8d0', '#a08080', '#3a2020', 'rgba(255,80,60,0.4)'], crystal: '#ff6040',
  },
  1003: {   // Friends Fight: a neon gamer night
    sky: ['#04020e', '#120a3a', '#2a1270', '#3a6ad8'], star: '#c8f0ff', moon: [180, 230, 255],
    far: ['#1a0e4a', '#100830'], mid: ['#100830', '#0a0520'], near: ['#080418', '#04020e'],
    castle: '#140a3a', windows: '#3ad0ff', tree: '#0a0520', bgTree: '#1a0e4a',
    fog: [80, 120, 255], haze: [60, 80, 200],
    stone: [62, 60, 96], grass: ['#3a6ad8', '#2a4aa8', '#5a8aff', '#1a2a6a', '#3a6ad8'], grassTop: ['#5a8aff', '#1a2a6a'], moss: [60, 90, 200],
    leaves: ['#3ad0ff', '#ff3a9a', '#9a3aff', '#ffffff'], dark: [6, 4, 20], ambient: 0.85,
    liquid: ['#9af0ff', '#3ab0ff', '#1a4ab0', '#0a1a4a'], bubble: [160, 220, 255], fire: ['#ffffff', '#3ad0ff', '#1a4ab0'], fireGlow: '#3ad0ff',
    spike: ['#e0e8ff', '#8090c0', '#202a4a', 'rgba(80,160,255,0.4)'], crystal: '#3ad0ff',
  },
};

// The holiday level: a short walk, then a cozy barn arena with Sir Gobbles, then the portal.
function buildHolidayLevel(n) {
  const W = 50, H = 34, tiles = new Array(W * H).fill(T.EMPTY);
  const fill = (x1, y1, x2, y2, v = T.SOLID) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if (x >= 0 && x < W && y >= 0 && y < H) tiles[y * W + x] = v; };
  fill(0, 0, 0, H - 1);
  fill(1, 30, W - 2, H - 1);                // the floor
  const A = 9;                              // arena gate column
  fill(A, 0, A + 29, 14);                   // barn roof
  fill(A, 15, A, 29, T.GATE);
  fill(A + 29, 15, A + 29, 29, T.EXIT);
  fill(A + 4, 25, A + 7, 25, T.ONEWAY); fill(A + 22, 25, A + 25, 25, T.ONEWAY); fill(A + 12, 21, A + 17, 21, T.ONEWAY);
  fill(W - 1, 0, W - 1, H - 1);
  const L0decor = [], H0 = HOLIDAY[n];
  if (H0.mania) for (const dx of [5, 10, 19, 24]) L0decor.push({ type: 'skulls', x: A + dx, y: 29 });
  return {
    number: n, holiday: true, friendly: !H0.mania, title: H0.title,
    w: W, h: H, tiles,
    spawn: { x: 2, y: 29 },
    shards: [[4, 28], [5, 28], [6, 28]], bigShards: [], enemies: [], platforms: [], pads: [], firebars: [],
    signs: [{ x: 4, y: 29, text: H0.sign ? H0.sign : H0.mania ? "BEN'S BOSS MANIA! 8 waves of bosses, sometimes TWO at once. Touching a boss hurts! If you die, you start the wave you were on again. The final boss is COOPA CHOOPA. Good luck!" : 'Happy Thanksgiving! Sir Gobbles wants to play TAG! RUN INTO him to tag him and fill his Fun Meter. Do NOT attack him, that makes him SAD. If he gets too sad, he takes 50 of your tokens!' }],
    decor: [{ type: 'shroom', x: 3, y: 29 }, { type: 'tree', x: 7, y: 29 }, { type: 'shroom', x: 42, y: 29 }, { type: 'tree', x: 45, y: 29 }, ...L0decor],
    checkpoints: [], route: [], droppers: [], chases: [], geysers: [], pendulums: [],
    finish: { x: 45, y: 29 },
    arena: {
      gateX: A, triggerX: (A + 3) * TILE, x1: (A + 1) * TILE, x2: (A + 29) * TILE,
      floorY: 30 * TILE, ceilY: 15 * TILE, camX: A * TILE - 16, camY: 14 * TILE + 16,
      bossSpawn: { x: (A + 19) * TILE, y: 16 * TILE }, boss: H0.mania ? 'mania' : 'gobbles', name: H0.arenaName || (H0.mania ? "BEN'S BOSS MANIA" : 'SIR GOBBLES'), cozy: !H0.mania, mania: !!H0.mania,
    },
  };
}
for (const n of Object.keys(HOLIDAY)) LEVELS[n] = () => buildHolidayLevel(+n);

// SIR GOBBLES — the friendliest boss in the game. A big round turkey in a pilgrim hat.
// He plays the same moves as other bosses (charge, hop, toss), but nothing he does can hurt you:
// his pies and leaf piles just SPLAT you for a second. Slash him to fill his FUN METER!
class SirGobbles extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'SIR GOBBLES'; this.friendly = true;
    this.maxHp = this.hp = 50; this.w = 96; this.h = 104;
    this.shotSkin = 'pie'; this.waveSkin = 'leaves'; this.debrisSkin = 'corn';
    this.sayT = 3; this.line = 'Gobble gobble! Want to play TAG?'; this.lineT = 3;
    this.lines = ['Have some pie!', 'Happy Thanksgiving!', 'You are a great friend!', 'Gobble gobble!', 'Catch me if you can!', 'Wheee!', 'I am SO thankful for you!', 'Nice moves, friend!'];
    this.tagLines = ['Tag! Hee hee!', 'Ha! You got me!', 'Good one!', 'Gobble! Great tag!', 'Tag, you are SO fast!'];
    this.sadLines = ['Ow... why did you hit me?', 'That was not very nice...', 'Hey... I thought we were friends...', 'Sniff... tag is supposed to be FUN...', 'Please stop... I just want to play...'];
    this.sad = 0; this.sadT = 0; this.tagCd = 0;
    this.owed = 0; this.niceTags = 0;   // shards he took, and how many nice tags since then
  }
  // You RAN INTO him: that is a tag! It fills the Fun Meter (this is how you win).
  tag(g) {
    if (this.tagCd > 0 || this.dying || this.state === 'intro') return;
    this.tagCd = 0.8;
    const p = g.player;
    p.vx = (p.x + p.w / 2 < this.x + this.w / 2 ? -1 : 1) * 340; p.vy = -320; p.ctrlLock = 0.3; p.invuln = Math.max(p.invuln, 0.5);
    g.ring(p.x + p.w / 2, p.y + p.h / 2, '#ffd060', 40); g.popups.push({ x: this.x + this.w / 2, y: this.y - 20, t: 1, text: 'TAG!' });
    Sfx.play('gobble');
    const p1 = this.phase === 1;
    if (this.owed) this.niceTags++;
    super.hurt(5, g);
    if (p1 && this.phase === 2) this.onFunHalf(g);
    if (this.dying) {
      // be nice after he took your shards (4+ tags AND a full fun meter) and he gives them back, once ever
      const hol = Save.data.holiday = Save.data.holiday || {};
      if (this.owed && this.niceTags >= 4) {
        hol.thanksRefund = true; Save.data.shards += this.owed; Save.write();
        g.toast(`You were so jolly! Sir Gobbles gave your ${this.owed} tokens back!`, 4);
        this.say('You were SO jolly! Here are your tokens back. Gobble gobble!', 3.5);
        this.owed = 0; return;
      }
      this.say('Gobble gobble! You win! Thank you for playing with me!', 3); return;
    }
    if (this.owed && this.niceTags < 4) { this.say(`That is more like it! ${4 - this.niceTags} more nice tag${4 - this.niceTags === 1 ? '' : 's'}!`, 1.6); return; }
    if (!this.dying) this.say(this.tagLines[Math.floor(Math.random() * this.tagLines.length)], 1.4);
  }
  say(text, dur = 2) { this.line = text; this.lineT = dur; }
  update(dt, g) {
    super.update(dt, g);
    this.lineT -= dt; this.sayT -= dt; this.sadT -= dt; this.tagCd -= dt;
    if (this.sayT <= 0 && !this.dying && this.sadT <= 0) { this.sayT = 3 + Math.random() * 2; this.say(this.lines[Math.floor(Math.random() * this.lines.length)]); Sfx.play('gobble'); }
  }
  // You ATTACKED him (sword, bolts, slams...): that does not count as tag, it makes him SAD.
  hurt(dmg, g) {
    if (this.dying || this.state === 'intro' || this.hurtCd > 0) return false;
    this.hurtCd = 0.25; setTimeout(() => (this.hurtCd = 0), 250);
    this.sad = Math.min(100, this.sad + 10); this.sadT = 2.2; this.flash = 0.1;
    g.particles.push(makeParticle(this.x + this.w / 2 + 30 * this.facing, this.y + 14, rand(-20, 20), 40, 0.8, '#7ac8ff', 3, 300));
    Sfx.play('sad');
    if (this.sad >= 100) {
      const took = Math.min(50, Save.data.shards);
      Save.data.shards -= took; Save.write();
      this.say('Maybe next time be a bit more jolly.', 3.5); this.sadT = 3.5;
      g.toast(took ? `Sir Gobbles took ${took} tokens. Maybe next time be a bit more jolly.` : 'Maybe next time be a bit more jolly.', 3.5);
      this.sad = 0;
      const hol = Save.data.holiday = Save.data.holiday || {};
      if (took && !hol.thanksOffer) {   // only the FIRST time he ever takes your shards can you win them back
        hol.thanksOffer = true; Save.write();
        this.owed += took; this.niceTags = 0;
        setTimeout(() => { if (!this.dying) { this.say('Be jolly: tag me 4 more times and fill my Fun Meter, and I will give them back!', 3.5); g.toast('Tag him 4 more times and fill the Fun Meter to get your tokens back (only once)!', 3.5); } }, 3600);
      }
    } else this.say(this.sadLines[Math.floor(Math.random() * this.sadLines.length)], 2);
    return true;
  }
  onFunHalf(g) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden') && !m.text.includes('ENRAGED')); g.toast('Sir Gobbles is having SO much fun he starts dancing!', 2.4); this.say('This is the BEST Thanksgiving EVER!', 2.4); }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col);
    const bc = this.x + this.w / 2, sq = this.squash, bob = Math.sin(this.anim * (this.phase === 2 ? 8 : 3)) * 3;
    const wiggle = (this.state.startsWith('tele') || this.state === 'roar') ? Math.sin(t * 40) * 3 : 0;
    ctx.save(); ctx.translate(bc + wiggle, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.15), 1 - sq * 0.12);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 50, 8);
    // big fan of tail feathers
    const fan = ['#c8401a', '#ff7a1a', '#ffb030', '#ffd060', '#ffb030', '#ff7a1a', '#c8401a'];
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32 + Math.sin(t * 3 + i) * 0.03;
      ctx.save(); ctx.translate(-14, -56 + bob); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = c(fan[i]); Draw.ell(ctx, 0, -42, 14, 40);
      ctx.fillStyle = c('rgba(255,255,255,0.25)'); Draw.ell(ctx, 0, -66, 6, 10);
      ctx.restore();
    }
    // feet
    ctx.strokeStyle = c('#e8a020'); ctx.lineWidth = 4; ctx.lineCap = 'round';
    const step = this.state === 'charge' ? Math.sin(this.anim * 20) * 6 : 0;
    for (const fx of [-12, 12]) { Draw.line(ctx, fx, -16, fx + step, -2); Draw.line(ctx, fx + step, -2, fx + step + 8, 0); Draw.line(ctx, fx + step, -2, fx + step - 6, 0); }
    // round body
    ctx.fillStyle = f ? '#fff' : shade(ctx, -8, -52 + bob, 50, '#b07a4a', '#7a4a22', '#3a200c'); Draw.ell(ctx, 0, -48 + bob, 38, 34);
    ctx.fillStyle = c('rgba(255,220,170,0.35)'); Draw.ell(ctx, 10, -40 + bob, 18, 20);
    // little wing waving hello
    ctx.save(); ctx.translate(-22, -52 + bob); ctx.rotate(-0.4 + Math.sin(t * 6) * 0.35);
    ctx.fillStyle = c('#6a3a18'); Draw.ell(ctx, -6, 0, 12, 20); ctx.restore();
    // neck + head
    ctx.fillStyle = f ? '#fff' : shade(ctx, 24, -86 + bob, 18, '#b07a4a', '#7a4a22', '#3a200c'); Draw.ell(ctx, 24, -74 + bob, 11, 16); Draw.circ(ctx, 28, -92 + bob, 14);
    // happy face: big eyes, beak, red wattle, rosy cheek
    if (!f) {
      ctx.fillStyle = '#ffffff'; Draw.circ(ctx, 32, -96 + bob, 5.5); ctx.fillStyle = '#1a0e06'; Draw.circ(ctx, 33.5, -96 + bob, 3); ctx.fillStyle = '#ffffff'; Draw.circ(ctx, 34.5, -97.5 + bob, 1.1);
      ctx.fillStyle = 'rgba(255,110,110,0.55)'; Draw.ell(ctx, 30, -86 + bob, 4, 2.5);
      if (this.sadT > 0) { // a sad droopy brow and a tear
        ctx.strokeStyle = '#1a0e06'; ctx.lineWidth = 1.6; Draw.line(ctx, 27, -104 + bob, 37, -101 + bob);
        ctx.fillStyle = '#7ac8ff'; Draw.ell(ctx, 33, -88 + bob + ((t * 30) % 10), 1.8, 3);
      }
    }
    ctx.fillStyle = c('#ffb020'); Draw.poly(ctx, [39, -93 + bob, 50, -89 + bob, 39, -86 + bob]);
    ctx.fillStyle = c('#e0202a'); Draw.ell(ctx, 41, -81 + bob + Math.sin(t * 5) * 1.5, 3.5, 7);
    // pilgrim hat with gold buckle
    ctx.fillStyle = c('#1a1a1e'); Draw.rr(ctx, 14, -110 + bob, 30, 6, 2); ctx.fill(); ctx.fillRect(18, -128 + bob, 22, 19);
    ctx.fillStyle = c('#d4af37'); ctx.fillRect(25, -116 + bob, 8, 6); ctx.fillStyle = c('#1a1a1e'); ctx.fillRect(27, -114 + bob, 4, 2);
    ctx.restore();
    // speech bubble (always upright)
    if (this.lineT > 0) drawBubble(ctx, bc, this.y - 6, this.line);
  }
}


// COOPA CHOOPA — the final boss of Ben's Boss Mania. A giant, grumpy YELLOW TURTLE.
// Attacks: shoots baby turtles that roll along the floor (jump them!), hides in its shell and
// spins wall to wall (your sword just bounces off the shell!), double ground-pounds that send
// shockwaves, and shakes rocks off the ceiling. Below half health it gets faster and meaner.
class CoopaChoopa extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'COOPA CHOOPA'; this.maxHp = this.hp = 70; this.w = 140; this.h = 112;
    this.fx = ['#fff8c0', '#ffd040', '#8a6a00'];
    this.lines = ['COOPA... CHOOPA!', 'Roll, my babies, ROLL!', 'You cannot crack this shell!', 'Shell-ebrate good times!', 'I am the KING of turtles!'];
    this.line = 'COOPA... CHOOPA!'; this.lineT = 3; this.sayT = 6; this.bounces = 0; this.shotsLeft = 0; this.spinA = 0;
  }
  say(text, dur = 2) { this.line = text; this.lineT = dur; }
  chooseAttack() {
    const opts = ['turtles', 'spin', 'leap', 'rain', 'turtles'].filter((a) => a !== this.last);
    const a = opts[Math.floor(Math.random() * opts.length)];
    this.last = a;
    if (a === 'leap') { this.state = 'tele_leap'; this.timer = 0.45 / this.spd; this.leapsLeft = this.phase === 2 ? 3 : 2; }
    else if (a === 'rain') { this.state = 'tele_rain'; this.timer = 0.5 / this.spd; }
    else if (a === 'turtles') { this.state = 'tele_turtles'; this.timer = 0.6 / this.spd; this.say('Roll, my babies, ROLL!', 1.4); }
    else { this.state = 'tele_spin'; this.timer = 0.7 / this.spd; Sfx.play('roar'); }
  }
  hurt(dmg, g) {
    if (this.state === 'spin' || this.state === 'tele_spin') {   // hiding in its shell: CLANK!
      if (!this.clankT || this.clankT < 0) { this.clankT = 0.2; Sfx.play('deny'); g.sparks(this.x + this.w / 2, this.y + this.h / 2, 8, -Math.PI / 2); }
      return false;
    }
    const p1 = this.phase === 1, r = super.hurt(dmg, g);
    if (p1 && this.phase === 2) {
      g.toasts = g.toasts.filter((m) => !m.text.includes('Warden'));
      g.toast('COOPA CHOOPA is FURIOUS! Its turtles roll faster!', 2.4);
      this.say('NOW you made me MAD!', 2.2);
    }
    return r;
  }
  shootTurtle(g) {
    const A = this.arena, d = this.facing;
    const pr = new Projectile('roller', 0, 0, 0, 0);
    pr.w = pr.h = 38; pr.skin = 'turtle'; pr.col = this.fx;
    pr.x = clamp(d > 0 ? this.x + this.w + 2 : this.x - pr.w - 2, A.x1 + 2, A.x2 - pr.w - 2); pr.y = A.floorY - pr.h;
    pr.vx = d * rand(this.phase === 2 ? 360 : 290, this.phase === 2 ? 470 : 380);
    pr.bounces = this.phase === 2 && Math.random() < 0.5 ? 1 : 0;   // some turn around at the wall and come back!
    pr.life = 8;
    g.projectiles.push(pr);
    Sfx.play('spit');
  }
  update(dt, g) {
    if (this.state === 'spin') this.vx = this.facing * 640 * this.spd;
    super.update(dt, g);
    this.lineT -= dt; this.sayT -= dt; this.clankT = (this.clankT || 0) - dt;
    if (this.state === 'spin' || this.state === 'tele_spin') this.spinA += dt * (this.state === 'spin' ? 18 : 6) * this.facing;
    if (this.sayT <= 0 && !this.dying) { this.sayT = 5 + Math.random() * 3; this.say(this.lines[Math.floor(Math.random() * this.lines.length)]); }
    const p = g.player, pc = p.x + p.w / 2, bc = this.x + this.w / 2;
    if (this.state === 'tele_turtles') {
      this.facing = pc < bc ? -1 : 1;
      if (this.timer <= 0) { this.state = 'turtles'; this.shotsLeft = this.phase === 2 ? 4 : 3; this.timer = 0; }
    } else if (this.state === 'turtles') {
      if (this.timer <= 0 && this.shotsLeft > 0) { this.shootTurtle(g); this.shotsLeft--; this.timer = this.phase === 2 ? 0.5 : 0.7; }
      if (this.shotsLeft <= 0 && this.timer <= 0) { this.state = 'recover'; this.timer = 0.9; }
    } else if (this.state === 'tele_spin') {
      this.facing = pc < bc ? -1 : 1;
      if (this.timer <= 0) { this.state = 'spin'; this.bounces = this.phase === 2 ? 3 : 2; Sfx.play('rumble'); }
    } else if (this.state === 'spin') {
      if (Math.random() < 0.6) g.dust(bc, this.y + this.h, 1);
      if ((this.facing < 0 && this.hitWallL) || (this.facing > 0 && this.hitWallR)) {
        g.shake = 12; Sfx.play('slam');
        g.burst(this.facing > 0 ? this.x + this.w : this.x, this.y + this.h / 2, 14, '#ffd040', 260);
        if (this.bounces > 0) { this.bounces--; this.facing *= -1; if (this.phase === 2) g.spawnDebris(3); }
        else { this.state = 'stunned'; this.timer = 1.4; this.vx = -this.facing * 140; this.vy = -320; this.squash = 1; this.say('Ow... dizzy...', 1.3); }
      }
    }
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col);
    const bc = this.x + this.w / 2, sq = this.squash, p2 = this.phase === 2;
    const shakeX = (this.state === 'tele_turtles' || this.state === 'tele_spin' || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.12);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; Draw.ell(ctx, 0, 0, 66, 9);
    const shell = (rot) => {
      ctx.save(); ctx.translate(-4, -50); ctx.rotate(rot);
      ctx.fillStyle = f ? '#fff' : shade(ctx, -14, -18, 60, '#ffe680', '#f0b020', '#8a5a00');
      Draw.ell(ctx, 0, 0, 60, 48);
      if (!f) {
        // big six-sided plates on the shell
        ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
        const hex = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.stroke(); };
        hex(0, -6, 18); hex(-32, 4, 14); hex(32, 4, 14); hex(-16, -30, 11); hex(16, -30, 11); hex(0, 26, 12);
        ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 57, 45, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; Draw.ell(ctx, -18, -24, 16, 8, -0.4);
      }
      ctx.restore();
    };
    if (this.state === 'spin' || this.state === 'tele_spin') {
      shell(this.spinA);
      if (!f && this.state === 'spin') { ctx.strokeStyle = 'rgba(255,230,120,0.5)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) Draw.line(ctx, -80 - i * 10, -80 + i * 18, -110 - i * 14, -80 + i * 18); }
      ctx.restore();
      if (this.lineT > 0) drawBubble(ctx, bc, this.y - 6, this.line);
      return;
    }
    const walk = (this.state === 'charge' || this.state === 'idle') ? Math.sin(this.anim * 8) * 3 : 0;
    // stubby legs
    for (const [lx, ph] of [[-44, 0], [-16, 1], [22, 0], [44, 1]]) {
      ctx.fillStyle = f ? '#fff' : shade(ctx, lx - 4, -16, 16, '#fff080', '#ffd02a', '#a07a00');
      Draw.rr(ctx, lx - 11, -26 + (ph ? walk : -walk), 22, 26 - (ph ? walk : -walk), 8); ctx.fill();
      ctx.fillStyle = c('#fff8d0'); for (const tx of [-6, 0, 6]) Draw.circ(ctx, lx + tx, -2, 2.4);
    }
    // cream belly plate peeking under the shell
    ctx.fillStyle = c('#fff2b0'); Draw.ell(ctx, -4, -22, 54, 10);
    shell(0);
    // the head on a thick neck
    const open = this.state === 'turtles' || this.state === 'tele_turtles' || this.state === 'roar';
    ctx.fillStyle = f ? '#fff' : shade(ctx, 50, -66, 30, '#fff080', '#ffd02a', '#a07a00');
    Draw.ell(ctx, 46, -48, 16, 14);
    Draw.circ(ctx, 64, -64, 24);
    if (!f) {
      // angry eyes
      ctx.fillStyle = '#ffffff'; Draw.ell(ctx, 66, -72, 7, 8); Draw.ell(ctx, 80, -70, 6, 7);
      ctx.fillStyle = p2 ? '#ff2a1a' : '#c8102e'; if (p2) setGlow(ctx, '#ff2a1a', 10);
      Draw.circ(ctx, 68, -71, 3.2); Draw.circ(ctx, 82, -69, 2.8); clearGlow(ctx);
      ctx.fillStyle = '#5a3a00'; Draw.poly(ctx, [56, -84, 76, -78, 74, -74, 56, -79]); Draw.poly(ctx, [76, -78, 88, -79, 88, -75, 78, -75]);
      // nostrils
      ctx.fillStyle = '#7a5a00'; Draw.circ(ctx, 84, -60, 1.3); Draw.circ(ctx, 80, -59, 1.3);
      // mouth: a grumpy line, or WIDE open to shoot turtles
      if (open) { ctx.fillStyle = '#3a0a0a'; Draw.ell(ctx, 74, -50, 12, 8); ctx.fillStyle = '#ff6a6a'; Draw.ell(ctx, 72, -46, 6, 3); ctx.fillStyle = '#fffaf0'; Draw.poly(ctx, [64, -57, 68, -57, 66, -52]); Draw.poly(ctx, [78, -57, 82, -57, 80, -52]); }
      else { ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(62, -50); ctx.quadraticCurveTo(74, -56, 86, -52); ctx.stroke(); }
      if (p2 && Math.random() < 0.3) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; Draw.circ(ctx, 58 + Math.random() * 20, -96 - Math.random() * 10, 4); }   // steam out of its head
    }
    // a little tail
    ctx.fillStyle = c('#ffd02a'); Draw.poly(ctx, [-60, -30, -78, -22, -60, -20]);
    ctx.restore();
    if (this.lineT > 0) drawBubble(ctx, bc, this.y - 6, this.line);
  }
}

// boss id -> class (used by normal levels and by Boss Mania)
function bossClass(id) {
  return { warden: GraveWarden, giggles: MrGiggles, hag: MireHag, widow: FrozenWidow, troll: Troll, clock: ClockBoss, saint: SaintBoss,
    voidking: VoidKing, tank: IronBeast, lighteater: LightEater, gobbles: SirGobbles, coopa: CoopaChoopa,
    editgod: EditGod, ben: BenBoss, silas: SilasBoss, oliver: OliverBoss }[id] || GraveWarden;
}
