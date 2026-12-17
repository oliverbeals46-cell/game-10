// BOSS OF LEVEL 10 — The Grave Warden: a hulking skeletal giant in a tattered cloak and iron crown.
// Boss of the haunted-graveyard levels 1–10. Not used until Level 10 is built.
// Attacks: Charge (rams the wall), Leap Slam (fire shockwaves), Seed Spit (arcing seeds).
// Phase 2 (below half health): faster, double leaps, more seeds, and charges shake debris from the ceiling.
class GraveWarden {
  constructor(x, y, arena) {
    this.w = 96; this.h = 100;
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.arena = arena;
    this.maxHp = 20; this.hp = this.maxHp; // 10 slashes (touching the boss kills you, so it's not too long)
    // Which attacks this boss uses. Every boss has its own mix (see each boss below), so fights feel different:
    //   charge, leap, spit  — the classics
    //   pillars — glowing cracks on the floor, then columns ERUPT out of them
    //   roller  — something big rolls along the floor at you: jump it!
    //   orbs    — slow homing orbs that follow you (slash them to pop them)
    //   sweep   — a warning line flashes along the floor, then a beam fires there: jump!
    //   port    — the boss vanishes, a red mark appears under you, and it slams down there
    //   rain    — things fall from the ceiling
    this.moves = ['charge', 'leap', 'spit'];
    this.fx = ['#ffffff', '#c8b8ff', '#4a2a8a'];   // colours of this boss's special attacks
    this.rollSkin = 'boulder'; this.fade = 1; this.hidden = false;
    this.shotType = 'seed'; this.waveType = 'wave';
    this.phase = 1;
    this.state = 'intro'; this.timer = 2.2;
    this.facing = -1; this.flash = 0; this.anim = 0;
    this.last = ''; this.leapsLeft = 0; this.spitLeft = 0; this.leftGround = false;
    this.ignoreOneway = true;
    this.dying = false; this.dead = false;
    this.squash = 0;
    this.name = 'THE GRAVE WARDEN';
  }
  hitbox() { return this.hidden ? { x: -9999, y: -9999, w: 0, h: 0 } : { x: this.x + 8, y: this.y + 12, w: this.w - 16, h: this.h - 12 }; }
  get spd() { return this.phase === 2 ? 1.25 : 1; }
  toIdle() { this.state = 'idle'; this.timer = this.phase === 2 ? 0.5 : 0.85; }

  chooseAttack() {
    const opts = this.moves.filter((a) => a !== this.last);
    const a = opts[Math.floor(Math.random() * opts.length)];
    this.last = a;
    if (a === 'charge') { this.state = 'tele_charge'; this.timer = 0.65 / this.spd; }
    else if (a === 'leap') { this.state = 'tele_leap'; this.timer = 0.45 / this.spd; this.leapsLeft = this.phase === 2 ? 2 : 1; }
    else if (a === 'spit') { this.state = 'tele_spit'; this.timer = 0.55 / this.spd; }
    else if (a === 'port') { this.state = 'tele_port'; this.timer = 0.4; Sfx.play('bolt'); }
    else { this.state = 'tele_' + a; this.timer = 0.5 / this.spd; }
  }
  // ---- the special attacks ----
  spawnPillars(g) {
    const A = this.arena, pc = g.player.x + g.player.w / 2;
    const n = this.phase === 2 ? 5 : 3, xs = [pc];
    for (let i = 1; i < n; i++) xs.push(pc + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * rand(140, 200));
    for (const x of xs) {
      const cx = clamp(x, A.x1 + 24, A.x2 - 24);
      const pr = new Projectile('pillar', cx - 20, A.floorY - 210, 0, 0); pr.col = this.fx; pr.floorY = A.floorY; g.projectiles.push(pr);
    }
    Sfx.play('rumble');
  }
  spawnRoller(g) {
    const A = this.arena, d = g.player.x + g.player.w / 2 < this.x + this.w / 2 ? -1 : 1;
    const sx = d > 0 ? this.x + this.w + 2 : this.x - 48;
    const pr = new Projectile('roller', clamp(sx, A.x1 + 2, A.x2 - 48), A.floorY - 46, d * (this.phase === 2 ? 380 : 310), 0);
    pr.col = this.fx; pr.skin = this.rollSkin; g.projectiles.push(pr);
    Sfx.play('rumble');
  }
  spawnOrbs(g) {
    const n = this.phase === 2 ? 4 : 3, bc = this.x + this.w / 2;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7;
      const pr = new Projectile('orb', bc - 9 + Math.cos(a) * 50, this.y + 20 + Math.sin(a) * 30, Math.cos(a) * 160, Math.sin(a) * 160);
      pr.col = this.fx; pr.speed = this.phase === 2 ? 190 : 150; pr.delay = 0.35 + i * 0.12; g.projectiles.push(pr);
    }
    Sfx.play('bolt');
  }
  spawnSweep(g) {
    const A = this.arena;
    const pr = new Projectile('beam', A.x1, A.floorY - 32, 0, 0); pr.w = A.x2 - A.x1; pr.col = this.fx; g.projectiles.push(pr);
    Sfx.play('aim');
  }

  hurt(dmg, g) {
    if (this.dying || this.state === 'intro' || this.hidden) return false;
    this.hp -= dmg; this.flash = 0.1;
    g.burst(this.x + this.w / 2 + rand(-20, 20), this.y + this.h / 2 + rand(-20, 20), 8, '#e8e0cc', 220);
    if (this.phase === 1 && this.hp <= this.maxHp / 2) {
      this.phase = 2; this.state = 'roar'; this.timer = 1.2; this.vx = 0;
      g.shake = 18; Sfx.play('roar');
      g.toast('The Grave Warden is ENRAGED!', 2.2);
    }
    if (this.hp <= 0) {
      this.hp = 0; this.dying = true; this.state = 'dying'; this.timer = 2.6; this.vx = 0;
      Sfx.play('roar');
    }
    return true;
  }

  update(dt, g) {
    this.anim += dt; this.flash -= dt; this.timer -= dt; this.squash = Math.max(0, this.squash - dt * 4);
    const p = g.player;
    const pc = p.x + p.w / 2, bc = this.x + this.w / 2;
    const A = this.arena;

    if (!['charge', 'leap'].includes(this.state)) this.vx = approach(this.vx, 0, 1500 * dt);
    this.vy = Math.min(this.vy + PHYS.GRAV * dt, 1200);
    moveEntity(g.world, this, dt);

    switch (this.state) {
      case 'tele_pillars': if (this.timer <= 0) { this.spawnPillars(g); this.state = 'recover'; this.timer = 1.1; } break;
      case 'tele_roller': this.facing = pc < bc ? -1 : 1; if (this.timer <= 0) { this.spawnRoller(g); if (this.phase === 2) setTimeout(() => !this.dead && this.spawnRoller(g), 700); this.state = 'recover'; this.timer = 1.0; } break;
      case 'tele_orbs': if (this.timer <= 0) { this.spawnOrbs(g); this.state = 'recover'; this.timer = 1.2; } break;
      case 'tele_sweep': if (this.timer <= 0) { this.spawnSweep(g); this.state = 'recover'; this.timer = 1.4; } break;
      case 'tele_rain': if (this.timer <= 0) { g.spawnDebris(this.phase === 2 ? 7 : 4); g.shake = 10; Sfx.play('rumble'); this.state = 'recover'; this.timer = 1.2; } break;
      case 'tele_port':
        this.fade = Math.max(0, this.timer / 0.4);
        if (this.timer <= 0) { this.hidden = true; this.state = 'port'; this.timer = 0.85; this.portX = clamp(pc, A.x1 + this.w / 2 + 6, A.x2 - this.w / 2 - 6); }
        break;
      case 'port':
        if (this.timer <= 0) {
          this.hidden = false; this.fade = 1; this.x = this.portX - this.w / 2; this.y = A.ceilY + 6; this.vy = 600; this.vx = 0;
          this.state = 'leap'; this.leftGround = true; this.leapsLeft = 1; Sfx.play('roar');
        }
        break;
      case 'intro':
        if (this.onGround && !this.landedIntro) {
          this.landedIntro = true; this.squash = 1; g.shake = 16; Sfx.play('slam');
          g.dust(bc, this.y + this.h, 20);
          setTimeout(() => Sfx.play('roar'), 250);
        }
        this.facing = pc < bc ? -1 : 1;
        if (this.timer <= 0) this.toIdle();
        break;
      case 'idle':
        this.facing = pc < bc ? -1 : 1;
        if (this.timer <= 0) this.chooseAttack();
        break;
      case 'tele_charge':
        this.facing = pc < bc ? -1 : 1;
        if (Math.random() < 0.5) g.dust(bc - this.facing * 40, this.y + this.h, 1);
        if (this.timer <= 0) { this.state = 'charge'; Sfx.play('roar'); }
        break;
      case 'charge':
        this.vx = this.facing * 470 * this.spd;
        if (Math.random() < 0.6) g.dust(bc - this.facing * 40, this.y + this.h, 1);
        if (this.hitWallL || this.hitWallR) {
          this.state = 'stunned'; this.timer = 0.9;
          this.vx = -this.facing * 160; this.vy = -320; this.squash = 1;
          g.shake = 14; Sfx.play('slam');
          g.burst(this.facing > 0 ? this.x + this.w : this.x, this.y + this.h / 2, 16, '#8a7aa8', 260);
          if (this.phase === 2) g.spawnDebris(5);
        }
        break;
      case 'stunned':
        if (this.timer <= 0) this.toIdle();
        break;
      case 'tele_leap':
        this.facing = pc < bc ? -1 : 1;
        if (this.timer <= 0) {
          const air = 0.9;
          const target = clamp(pc - this.w / 2, A.x1, A.x2 - this.w);
          this.vy = -900; this.vx = (target - this.x) / air;
          this.state = 'leap'; this.leftGround = false;
          Sfx.play('jump');
        }
        break;
      case 'leap':
        if (!this.onGround) this.leftGround = true;
        if (this.leftGround && this.onGround) {
          this.vx = 0; this.squash = 1;
          g.shake = 16; Sfx.play('slam');
          g.dust(bc, this.y + this.h, 16);
          g.spawnShockwaves(this);
          this.leapsLeft--;
          if (this.leapsLeft > 0) { this.state = 'tele_leap'; this.timer = 0.3; }
          else { this.state = 'recover'; this.timer = 0.7; }
        }
        break;
      case 'tele_spit':
        this.facing = pc < bc ? -1 : 1;
        if (this.timer <= 0) { this.state = 'spit'; this.spitLeft = this.phase === 2 ? 7 : 4; this.timer = 0; }
        break;
      case 'spit':
        if (this.timer <= 0 && this.spitLeft > 0) {
          const dist = Math.abs(pc - bc);
          const vx = this.facing * clamp(dist * rand(0.55, 1.15), 140, 620);
          const pr = new Projectile(this.shotType, bc + this.facing * 30 - 7, this.y + 52, vx, rand(-620, -420)); pr.skin = this.shotSkin; g.projectiles.push(pr);
          Sfx.play('spit');
          this.spitLeft--; this.timer = 0.15;
        }
        if (this.spitLeft <= 0 && this.timer <= 0) { this.state = 'recover'; this.timer = 0.6; }
        break;
      case 'recover':
        if (this.timer <= 0) this.toIdle();
        break;
      case 'roar':
        if (Math.random() < 0.8) g.particles.push(makeParticle(bc + rand(-40, 40), this.y + rand(10, 60), rand(-60, 60), rand(-200, -80), 0.7, Math.random() < 0.5 ? '#ff5a1a' : '#ffcc33', 3, -100));
        if (this.timer <= 0) this.toIdle();
        break;
      case 'dying':
        g.shake = Math.max(g.shake, 6);
        if (Math.random() < 0.4) g.burst(bc + rand(-40, 40), this.y + rand(10, 90), 10, Math.random() < 0.5 ? '#e8e0cc' : '#5ae0ff', 260);
        if (this.timer <= 0) {
          this.dead = true;
          g.burst(bc, this.y + this.h / 2, 60, '#e8e0cc', 480);
          g.burst(bc, this.y + this.h / 2, 30, '#5ae0ff', 380);
          g.onBossDefeated(this);
        }
        break;
    }
  }

  draw(ctx, t) {
    const f = this.flash > 0;
    const c = (col) => (f ? '#ffffff' : col);
    const p2 = this.phase === 2;
    const bc = this.x + this.w / 2;
    let shakeX = 0;
    if (this.state.startsWith('tele') || this.state === 'roar' || this.dying) shakeX = Math.sin(t * 60) * 2.5;
    const breathe = Math.sin(this.anim * 2.5) * 2;
    const sq = this.squash;

    ctx.save();
    ctx.translate(bc + shakeX, this.y + this.h);
    ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 52, 8);

    // bony legs
    const walk = this.state === 'charge' ? Math.sin(this.anim * 25) * 6 : 0;
    ctx.strokeStyle = c('#cfc6ae'); ctx.lineWidth = 6; ctx.lineCap = 'round';
    Draw.line(ctx, -16, -30, -20 + walk, 0); Draw.line(ctx, 16, -30, 20 - walk, 0);
    // tattered cloak body
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -110, 0, -10, ['#3a3448', '#1c1828', '#08060c']);
    ctx.beginPath();
    ctx.moveTo(-30, -100 + breathe);
    ctx.quadraticCurveTo(0, -112 + breathe, 30, -100 + breathe);
    ctx.lineTo(46, -20);
    for (let i = 0; i <= 8; i++) ctx.lineTo(46 - i * 11.5, -18 + (i % 2 ? 10 : 0) + Math.sin(t * 4 + i) * 2);
    ctx.closePath(); ctx.fill();
    // exposed ribcage
    ctx.fillStyle = c('#0a080e'); Draw.ell(ctx, 4, -66 + breathe, 16, 22);
    ctx.strokeStyle = c('#d8d0b8'); ctx.lineWidth = 3;
    Draw.line(ctx, 4, -86 + breathe, 4, -46 + breathe);
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(4, -80 + i * 9 + breathe, 13 - i, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    ctx.fillStyle = p2 ? 'rgba(255,40,40,0.6)' : 'rgba(90,220,255,0.45)';
    if (!f) setGlow(ctx, p2 ? '#ff2020' : '#5ae0ff', 18);
    Draw.circ(ctx, 4, -66 + breathe, 5 + Math.sin(t * 6) * 1);
    clearGlow(ctx);
    // back arm
    ctx.strokeStyle = c('#b8ae96'); ctx.lineWidth = 5;
    Draw.line(ctx, -28, -92 + breathe, -44, -60); Draw.line(ctx, -44, -60, -40, -34);
    // huge cracked skull
    const hy = -112 + breathe;
    ctx.fillStyle = f ? '#fff' : shade(ctx, 4, hy, 26, '#fffaf0', '#d8d0b8', '#5a5240');
    Draw.circ(ctx, 4, hy, 22);
    ctx.fillStyle = f ? '#fff' : shade(ctx, 6, hy + 18, 14, '#f4efe2', '#c8bea4', '#5a5240'); Draw.rr(ctx, -8, hy + 10, 28, 14, 5); ctx.fill();
    ctx.strokeStyle = c('#6a6250'); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-6, hy - 20); ctx.lineTo(-2, hy - 10); ctx.lineTo(-8, hy - 4); ctx.stroke();
    // eye sockets with burning pupils
    ctx.fillStyle = c('#0a0608'); Draw.ell(ctx, -4, hy, 6, 7); Draw.ell(ctx, 14, hy, 6, 7);
    ctx.fillStyle = p2 ? '#ff3020' : '#7ae8ff'; if (!f) setGlow(ctx, p2 ? '#ff0000' : '#3ad0ff', 20);
    Draw.circ(ctx, -3, hy + 1, 2.4); Draw.circ(ctx, 15, hy + 1, 2.4);
    clearGlow(ctx);
    // jaw opens when spitting bones or roaring
    const open = (this.state === 'tele_spit' || this.state === 'spit' || this.state === 'roar') ? 8 : 0;
    ctx.fillStyle = c('#0a0608'); ctx.fillRect(-4, hy + 13, 22, 3 + open);
    ctx.fillStyle = c('#f4efe2');
    for (let i = 0; i < 6; i++) { ctx.fillRect(-4 + i * 3.8, hy + 12, 2.6, 3.5); ctx.fillRect(-4 + i * 3.8, hy + 14 + open, 2.6, 3); }
    // iron crown
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 30, 0, hy - 16, ['#8a8a98', '#3a3a46']);
    ctx.fillRect(-16, hy - 24, 40, 7);
    for (let i = 0; i < 5; i++) Draw.poly(ctx, [-14 + i * 9, hy - 23, -8 + i * 9, hy - 23, -11 + i * 9, hy - 36 - (i === 2 ? 6 : 0)]);
    if (p2 && !f) {
      ctx.fillStyle = 'rgba(255,60,20,0.75)';
      for (const ex of [-4, 14]) { ctx.beginPath(); ctx.moveTo(ex - 4, hy - 4); ctx.quadraticCurveTo(ex, hy - 18 - Math.sin(t * 20 + ex) * 5, ex + 4, hy - 4); ctx.fill(); }
    }
    // front arm with a rusty chain
    const armUp = this.state === 'tele_leap' || this.state === 'roar' ? -30 : 0;
    ctx.strokeStyle = c('#d8d0b8'); ctx.lineWidth = 6;
    Draw.line(ctx, 30, -92 + breathe, 50, -66 + armUp); Draw.line(ctx, 50, -66 + armUp, 54, -40 + armUp);
    ctx.strokeStyle = c('#5a4a3a'); ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(54 + Math.sin(t * 3 + i) * 2, -34 + armUp + i * 7, 2.5, 4, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
}

// BOSS OF LEVEL 20 — The Frozen Widow: a giant ice spider. Same attack pattern style as the Warden,
// but she spits icicles, her slams send frost waves, and her charges shake icicles from the ceiling.
class FrozenWidow extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE FROZEN WIDOW';
    this.maxHp = 25; this.hp = 25;
    this.shotType = 'icicle'; this.waveType = 'frostwave';
    this.moves = ['spit', 'roller', 'sweep', 'leap']; this.fx = ['#ffffff', '#9fe8ff', '#2a6aa0']; this.rollSkin = 'snowball';
    this.w = 110; this.h = 80;
  }
  hurt(dmg, g) {
    const wasP1 = this.phase === 1;
    const r = super.hurt(dmg, g);
    if (wasP1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The Frozen Widow is ENRAGED!', 2.2); }
    return r;
  }
  draw(ctx, t) {
    const f = this.flash > 0;
    const c = (col) => (f ? '#ffffff' : col);
    const p2 = this.phase === 2;
    const bc = this.x + this.w / 2;
    let shakeX = 0;
    if (this.state.startsWith('tele') || this.state === 'roar' || this.dying) shakeX = Math.sin(t * 60) * 2.5;
    const sq = this.squash, bob = Math.sin(this.anim * 3) * 2;
    ctx.save();
    ctx.translate(bc + shakeX, this.y + this.h);
    ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 60, 8);
    // eight legs
    const walk = this.state === 'charge' ? this.anim * 25 : this.anim * 3;
    ctx.strokeStyle = c('#1a2a40'); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
      const ph = Math.sin(walk + i * 1.3 + (s > 0 ? 0 : Math.PI)) * 4;
      const hx = s * (8 + i * 6), hy = -40 + bob;
      const kx = s * (34 + i * 8), ky = -64 + i * 4 + ph;
      const fx = s * (42 + i * 9) + ph, fy = 0;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = c('#dff6ff'); Draw.circ(ctx, kx, ky, 2.5);
    }
    // abdomen (ice) with cracks
    ctx.fillStyle = f ? '#fff' : shade(ctx, -22, -52 + bob, 32, '#f0fcff', p2 ? '#5aa0e0' : '#7ac8f0', '#0e2a4a');
    Draw.ell(ctx, -22, -48 + bob, 30, 24);
    ctx.strokeStyle = c('rgba(255,255,255,0.7)'); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-40, -58 + bob); ctx.lineTo(-28, -48 + bob); ctx.lineTo(-34, -36 + bob); ctx.moveTo(-28, -48 + bob); ctx.lineTo(-12, -54 + bob); ctx.stroke();
    // hourglass mark
    ctx.fillStyle = c(p2 ? '#ff3a4a' : '#3ad0ff'); if (!f) setGlow(ctx, p2 ? '#ff0020' : '#3ad0ff', 14);
    Draw.poly(ctx, [-26, -60 + bob, -18, -60 + bob, -22, -50 + bob]); Draw.poly(ctx, [-26, -40 + bob, -18, -40 + bob, -22, -50 + bob]);
    clearGlow(ctx);
    // head with many eyes
    ctx.fillStyle = f ? '#fff' : shade(ctx, 16, -44 + bob, 18, '#e8f6ff', '#6a9ac0', '#0e1e34'); Draw.ell(ctx, 16, -42 + bob, 18, 15);
    const eyeCol = p2 ? '#ff3a3a' : '#bff4ff';
    ctx.fillStyle = c(eyeCol); if (!f) setGlow(ctx, p2 ? '#ff0000' : '#3ad0ff', 12);
    for (const [ex, ey, er] of [[20, -48, 3], [28, -46, 3], [16, -52, 2], [26, -53, 2], [12, -46, 1.8], [32, -50, 1.8]]) Draw.circ(ctx, ex, ey + bob, er);
    clearGlow(ctx);
    // fangs, open when spitting
    const open = (this.state === 'tele_spit' || this.state === 'spit' || this.state === 'roar') ? 5 : 0;
    ctx.fillStyle = c('#ffffff');
    Draw.poly(ctx, [24, -34 + bob, 28, -34 + bob, 25 + open, -24 + bob]); Draw.poly(ctx, [30, -34 + bob, 34, -34 + bob, 33 + open, -25 + bob]);
    // icicle crown
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -70, 0, -55, ['#ffffff', '#9fe8ff']);
    for (let i = 0; i < 5; i++) Draw.poly(ctx, [4 + i * 6, -55 + bob, 8 + i * 6, -55 + bob, 6 + i * 6, -68 - (i === 2 ? 6 : 0) + bob]);
    ctx.restore();
  }
}

// ---------------- Bosses of Levels 30, 40, 50, 60 ----------------
// They use the same attack rhythm as the Warden (charge / leap slam / throw, enrage at half health),
// each with its own body, projectiles and shockwaves.
class Troll extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE TROLL'; this.maxHp = this.hp = 28; this.w = 110; this.h = 124;
    this.moves = ['charge', 'roller', 'pillars', 'rain']; this.fx = ['#e8d8c0', '#9a8a70', '#3a3028']; this.rollSkin = 'boulder';
    this.shotSkin = 'rock'; this.waveSkin = 'rock'; this.debrisSkin = 'stalactite';
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The Troll is ENRAGED! Watch the ceiling!', 2.4); g.spawnDebris(6); } return r; }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, sq = this.squash, breathe = Math.sin(this.anim * 2.5) * 2;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 60, 9);
    const skin = (cx, cy, r) => (f ? '#fff' : shade(ctx, cx, cy, r, p2 ? '#a8b088' : '#9aa88a', p2 ? '#5e6a40' : '#56664a', '#1a2014'));
    const walk = this.state === 'charge' ? Math.sin(this.anim * 22) * 7 : 0;
    // legs
    ctx.fillStyle = skin(-18, -20, 22); Draw.rr(ctx, -34 + walk, -36, 24, 36, 10); ctx.fill();
    ctx.fillStyle = skin(18, -20, 22); Draw.rr(ctx, 10 - walk, -36, 24, 36, 10); ctx.fill();
    ctx.fillStyle = c('#3a2a1a'); ctx.fillRect(-36, -46, 72, 14); // loincloth
    // back arm
    ctx.fillStyle = skin(-40, -80, 16); Draw.rr(ctx, -54, -96 + breathe, 18, 52, 9); ctx.fill();
    // big belly body
    ctx.fillStyle = skin(-6, -84, 50); Draw.ell(ctx, 0, -78 + breathe, 46, 42);
    ctx.fillStyle = c('rgba(255,255,255,0.08)'); Draw.ell(ctx, -16, -96 + breathe, 16, 10, -0.4);
    ctx.strokeStyle = c('rgba(30,40,20,0.6)'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -66 + breathe, 18, 0.3, Math.PI - 0.3); ctx.stroke();
    // head (small, low, with tusks)
    const hy = -118 + breathe;
    ctx.fillStyle = skin(10, hy, 24); Draw.ell(ctx, 10, hy, 24, 20);
    ctx.fillStyle = skin(26, hy + 2, 10); Draw.ell(ctx, 26, hy + 2, 9, 7); // nose
    ctx.fillStyle = c('#1a1408'); Draw.ell(ctx, 2, hy - 4, 5, 3); Draw.ell(ctx, 18, hy - 6, 5, 3);
    ctx.fillStyle = c(p2 ? '#ff3a2a' : '#ffd040'); if (!f) setGlow(ctx, p2 ? '#ff0000' : '#ffa000', 14);
    Draw.circ(ctx, 3, hy - 4, 2.2); Draw.circ(ctx, 19, hy - 6, 2.2); clearGlow(ctx);
    ctx.strokeStyle = c('#1a1408'); ctx.lineWidth = 3; Draw.line(ctx, -4, hy - 12, 8, hy - 9); Draw.line(ctx, 14, hy - 11, 26, hy - 14);
    const open = (this.state === 'tele_spit' || this.state === 'spit' || this.state === 'roar') ? 6 : 0;
    ctx.fillStyle = c('#2a1008'); Draw.rr(ctx, 2, hy + 8, 24, 4 + open, 2); ctx.fill();
    ctx.fillStyle = c('#f0e8c8'); Draw.poly(ctx, [4, hy + 10, 8, hy + 10, 5, hy - 2]); Draw.poly(ctx, [20, hy + 10, 24, hy + 10, 23, hy - 2]);
    // front arm + spiked club
    const up = (this.state === 'tele_leap' || this.state === 'tele_charge' || this.state === 'roar') ? -1.6 : this.state === 'leap' ? -2.2 : 0.2;
    ctx.save(); ctx.translate(38, -100 + breathe); ctx.rotate(up);
    ctx.fillStyle = skin(0, 20, 16); Draw.rr(ctx, -9, -4, 18, 46, 9); ctx.fill();
    ctx.translate(0, 40); ctx.rotate(-0.4);
    ctx.fillStyle = f ? '#fff' : lin(ctx, -8, 0, 8, 0, ['#8a5a30', '#5a3a1a', '#2a1a08']);
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.lineTo(12, 60); ctx.lineTo(-12, 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c('#c8c0b0'); for (const [sx, sy] of [[-12, 40], [12, 44], [-11, 54], [13, 56], [0, 62]]) Draw.poly(ctx, [sx - 3, sy, sx + 3, sy, sx + Math.sign(sx || 1) * 7, sy - 3]);
    ctx.restore();
    ctx.restore();
  }
}

class ClockBoss extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE GRANDFATHER CLOCK'; this.maxHp = this.hp = 30; this.w = 86; this.h = 132;
    this.moves = ['port', 'orbs', 'sweep', 'roller']; this.fx = ['#fff8d0', '#e8c060', '#6a4a10']; this.rollSkin = 'gear';
    this.shotSkin = 'gear'; this.waveSkin = 'gear'; this.debrisSkin = 'gear';
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The Clock strikes MIDNIGHT!', 2.4); } return r; }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, sq = this.squash;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 50, 8);
    const walk = this.state === 'charge' ? Math.sin(this.anim * 22) * 5 : 0;
    ctx.fillStyle = c('#2a1a0e'); ctx.fillRect(-26 + walk, -12, 12, 12); ctx.fillRect(14 - walk, -12, 12, 12);
    // wooden case
    ctx.fillStyle = f ? '#fff' : lin(ctx, -36, 0, 36, 0, ['#7a4a26', '#4a2a14', '#1e1008']); Draw.rr(ctx, -34, -128, 68, 118, 6); ctx.fill();
    ctx.fillStyle = c('#3a2210'); Draw.poly(ctx, [-40, -126, 40, -126, 0, -146]);
    // glass with swinging pendulum
    ctx.fillStyle = c('rgba(40,60,40,0.8)'); Draw.rr(ctx, -20, -72, 40, 56, 4); ctx.fill();
    const sw = Math.sin(this.anim * (p2 ? 7 : 4)) * 0.45;
    ctx.save(); ctx.translate(0, -70); ctx.rotate(sw); ctx.strokeStyle = c('#c8a040'); ctx.lineWidth = 2; Draw.line(ctx, 0, 0, 0, 38);
    ctx.fillStyle = c('#e8c860'); if (!f) setGlow(ctx, '#ffd040', 10); Draw.circ(ctx, 0, 42, 8); clearGlow(ctx); ctx.restore();
    // clock face with a face
    const fy = -100;
    ctx.fillStyle = f ? '#fff' : shade(ctx, 0, fy, 24, '#fffaf0', '#d8cfa8', '#7a6a40'); Draw.circ(ctx, 0, fy, 22);
    ctx.strokeStyle = c('#3a2a10'); ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; Draw.line(ctx, Math.cos(a) * 17, fy + Math.sin(a) * 17, Math.cos(a) * 20, fy + Math.sin(a) * 20); }
    const spd = p2 ? 6 : 1.2;
    ctx.lineWidth = 2.5; Draw.line(ctx, 0, fy, Math.cos(t * spd) * 15, fy + Math.sin(t * spd) * 15);
    ctx.lineWidth = 1.5; Draw.line(ctx, 0, fy, Math.cos(t * spd * 12) * 19, fy + Math.sin(t * spd * 12) * 19);
    ctx.fillStyle = c(p2 ? '#ff3a2a' : '#7aff9a'); if (!f) setGlow(ctx, p2 ? '#ff0000' : '#3aff7a', 14);
    Draw.ell(ctx, -8, fy - 4, 3.5, 2.2); Draw.ell(ctx, 8, fy - 4, 3.5, 2.2); clearGlow(ctx);
    const open = (this.state === 'tele_spit' || this.state === 'spit' || this.state === 'roar') ? 5 : 1;
    ctx.fillStyle = c('#1a0e04'); Draw.rr(ctx, -9, fy + 7, 18, open + 2, 1); ctx.fill();
    ctx.restore();
  }
}

class SaintBoss extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE HOLLOW SAINT'; this.maxHp = this.hp = 32; this.w = 80; this.h = 132;
    this.moves = ['pillars', 'orbs', 'leap', 'rain']; this.fx = ['#fff8c0', '#ff9a20', '#a02000'];
    this.shotSkin = 'ember'; this.waveSkin = 'fire'; this.debrisSkin = 'chandelier';
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The Hollow Saint burns brighter!', 2.4); } return r; }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, sq = this.squash, hover = Math.sin(this.anim * 2) * 3;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 44, 7);
    // robe, tattered and smouldering
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -110, 0, 0, ['#3a1a14', '#1e0a08', '#0a0302']);
    ctx.beginPath(); ctx.moveTo(-16, -104 + hover); ctx.lineTo(16, -104 + hover); ctx.lineTo(38, -4);
    for (let i = 0; i <= 8; i++) ctx.lineTo(38 - i * 9.5, -4 + (i % 2 ? 6 : 0) + Math.sin(t * 5 + i) * 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = c('#ff8a2a'); for (let i = 0; i < 6; i++) Draw.circ(ctx, -30 + i * 12, -6 + Math.sin(t * 7 + i) * 2, 1.4);
    // arms spread
    const up = (this.state === 'tele_leap' || this.state === 'roar' || this.state === 'tele_spit') ? -0.9 : 0;
    ctx.strokeStyle = c('#2a1008'); ctx.lineWidth = 8; ctx.lineCap = 'round';
    Draw.line(ctx, -14, -92 + hover, -40, -64 + up * 30 + hover); Draw.line(ctx, 14, -92 + hover, 42, -64 + up * 30 + hover);
    ctx.fillStyle = c('#d8c8b0'); Draw.circ(ctx, -42, -62 + up * 30 + hover, 4); Draw.circ(ctx, 44, -62 + up * 30 + hover, 4);
    // hood with an empty face
    const hy = -114 + hover;
    ctx.fillStyle = f ? '#fff' : shade(ctx, 0, hy, 20, '#4a2a20', '#2a120c', '#0a0302'); Draw.ell(ctx, 0, hy, 17, 21);
    ctx.fillStyle = c('#000'); Draw.ell(ctx, 3, hy + 3, 10, 13);
    ctx.fillStyle = c(p2 ? '#ffffff' : '#ffd060'); if (!f) setGlow(ctx, '#ff6a00', 16);
    Draw.circ(ctx, -1, hy, 2.3); Draw.circ(ctx, 8, hy, 2.3); clearGlow(ctx);
    // burning halo
    if (!f) setGlow(ctx, '#ff6a00', 20);
    ctx.strokeStyle = c(p2 ? '#ffffff' : '#ffb040'); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, hy - 26, 20, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = c('#ff8a2a');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t; const hx = Math.cos(a) * 20, hz = Math.sin(a) * 6; ctx.beginPath(); ctx.moveTo(hx - 3, hy - 26 + hz); ctx.quadraticCurveTo(hx, hy - 38 + hz - Math.sin(t * 15 + i) * 3, hx + 3, hy - 26 + hz); ctx.fill(); }
    clearGlow(ctx);
    ctx.restore();
  }
}

class VoidKing extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE VOID KING'; this.maxHp = this.hp = 35; this.w = 116; this.h = 112;
    this.moves = ['port', 'orbs', 'pillars', 'sweep']; this.fx = ['#f8e8ff', '#b060ff', '#3a0a8a'];
    this.shotSkin = 'void'; this.waveSkin = 'void'; this.debrisSkin = 'shard';
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The Void King opens its eye...', 2.4); } return r; }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, sq = this.squash;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(80,20,160,0.35)'; Draw.ell(ctx, 0, 0, 60, 9);
    // tentacles
    ctx.strokeStyle = c('#12041e'); ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const bx = -42 + i * 14; ctx.lineWidth = 7 - Math.abs(i - 3);
      ctx.beginPath(); ctx.moveTo(bx, -40);
      ctx.quadraticCurveTo(bx + Math.sin(t * 3 + i) * 14, -18, bx + Math.sin(t * 2 + i * 1.7) * 10, 0); ctx.stroke();
    }
    // dark body
    ctx.fillStyle = f ? '#fff' : shade(ctx, -10, -70, 60, '#3a1a5a', '#14061e', '#000000'); Draw.ell(ctx, 0, -66, 56, 46);
    ctx.fillStyle = c('rgba(200,140,255,0.25)'); for (let i = 0; i < 10; i++) Draw.circ(ctx, Math.cos(i * 2.3 + t) * 40, -66 + Math.sin(i * 1.7 + t * 0.7) * 30, 1.6);
    // the eye
    const open = (this.state === 'tele_spit' || this.state === 'spit' || this.state === 'roar' || p2) ? 1 : 0.6;
    ctx.fillStyle = c('#f4e8ff'); Draw.ell(ctx, 6, -70, 26, 16 * open);
    ctx.fillStyle = f ? '#fff' : shade(ctx, 10, -70, 12, '#ffffff', p2 ? '#ff3a6a' : '#b050ff', '#2a0060'); if (!f) setGlow(ctx, p2 ? '#ff2060' : '#b050ff', 18);
    Draw.circ(ctx, 10, -70, 11 * open); clearGlow(ctx);
    ctx.fillStyle = c('#000'); Draw.ell(ctx, 12, -70, 3, 8 * open);
    // crystal crown
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -140, 0, -108, ['#ffffff', '#c890ff', '#5a1aa8']); if (!f) setGlow(ctx, '#b050ff', 12);
    for (let i = 0; i < 5; i++) Draw.poly(ctx, [-26 + i * 13, -108, -18 + i * 13, -108, -22 + i * 13, -128 - (i === 2 ? 12 : 0) - Math.sin(t * 2 + i) * 2]);
    clearGlow(ctx);
    ctx.restore();
  }
}

// BOSS OF LEVEL 70 — The Mire Hag: a swamp witch with a skull-lantern staff.
class MireHag extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE MIRE HAG'; this.maxHp = this.hp = 38; this.w = 84; this.h = 120;
    this.moves = ['spit', 'pillars', 'roller', 'orbs']; this.fx = ['#f0ffc0', '#8ad83a', '#2a5a10']; this.rollSkin = 'log';
    this.shotSkin = 'bubble'; this.waveSkin = 'mud'; this.debrisSkin = 'bubble';
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The Mire Hag boils over!', 2.4); g.spawnDebris(5); } return r; }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, sq = this.squash, sway = Math.sin(this.anim * 2.4) * 2;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 46, 8);
    // mossy cloak, hunched
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -100, 0, 0, ['#3a4a22', '#1e2a10', '#0a0e04']);
    ctx.beginPath(); ctx.moveTo(-10, -96 + sway); ctx.quadraticCurveTo(20, -104 + sway, 30, -70);
    ctx.lineTo(40, -4); for (let i = 0; i <= 8; i++) ctx.lineTo(40 - i * 10, -4 + (i % 2 ? 7 : 0) + Math.sin(t * 4 + i) * 2);
    ctx.lineTo(-30, -60); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c('rgba(120,160,60,0.6)'); ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-24 + i * 12, -70 + i * 4); ctx.quadraticCurveTo(-20 + i * 12, -50, -26 + i * 12, -30 + Math.sin(t * 3 + i) * 3); ctx.stroke(); }
    // staff with a skull lantern
    const up = (this.state === 'tele_spit' || this.state === 'roar' || this.state === 'tele_leap') ? -24 : 0;
    ctx.strokeStyle = c('#4a3018'); ctx.lineWidth = 4; Draw.line(ctx, 34, -2, 44, -112 + up);
    ctx.fillStyle = f ? '#fff' : shade(ctx, 44, -118 + up, 10, '#fffaf0', '#cfc6ae', '#4a4232'); Draw.circ(ctx, 44, -118 + up, 8);
    ctx.fillStyle = c('#9aff4a'); if (!f) setGlow(ctx, '#9aff4a', 18); Draw.circ(ctx, 41, -119 + up, 2); Draw.circ(ctx, 47, -119 + up, 2); clearGlow(ctx);
    ctx.strokeStyle = c('#c8d8a0'); ctx.lineWidth = 2.5; Draw.line(ctx, 22, -76 + sway, 42, -84 + up * 0.5);
    // face: long nose, wild hair, glowing eyes
    const hx = 12, hy = -96 + sway;
    ctx.strokeStyle = c('#c8c8b0'); ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) Draw.line(ctx, hx - 10 + i * 3, hy - 10, hx - 18 + i * 2 + Math.sin(t * 3 + i) * 3, hy + 20);
    ctx.fillStyle = f ? '#fff' : shade(ctx, hx, hy, 14, '#b8c890', '#6a7a4a', '#1e2410'); Draw.ell(ctx, hx, hy, 12, 13);
    ctx.fillStyle = c('#7a8a5a'); Draw.poly(ctx, [hx + 6, hy - 2, hx + 24, hy + 8, hx + 6, hy + 5]);
    ctx.fillStyle = c('#4a5a2a'); Draw.circ(ctx, hx + 18, hy + 4, 2);
    ctx.fillStyle = c(p2 ? '#ff3a2a' : '#c8ff4a'); if (!f) setGlow(ctx, p2 ? '#ff0000' : '#9aff00', 14);
    Draw.circ(ctx, hx + 1, hy - 3, 2.2); Draw.circ(ctx, hx + 9, hy - 4, 2.2); clearGlow(ctx);
    const open = (this.state === 'tele_spit' || this.state === 'spit' || this.state === 'roar') ? 6 : 1;
    ctx.fillStyle = c('#1a0a04'); Draw.ell(ctx, hx + 6, hy + 8, 5, open);
    ctx.fillStyle = c('#e8e0b0'); ctx.fillRect(hx + 3, hy + 7, 2, 3);
    // pointy hat
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 40, 0, hy - 8, ['#2a3a1a', '#0e1608']);
    ctx.beginPath(); ctx.moveTo(hx - 18, hy - 8); ctx.lineTo(hx + 18, hy - 8); ctx.lineTo(hx - 10 + Math.sin(t * 2) * 3, hy - 46); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// BOSS OF LEVEL 80 — Mr. Giggles: a huge creepy clown who juggles clubs and breathes fire.
class MrGiggles extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'MR. GIGGLES'; this.maxHp = this.hp = 40; this.w = 96; this.h = 128;
    this.moves = ['roller', 'port', 'spit', 'sweep']; this.fx = ['#fff0f8', '#ff5a8a', '#8a0a3a']; this.rollSkin = 'barrel';
    this.shotSkin = 'pin'; this.waveSkin = 'fire'; this.debrisSkin = 'chandelier';
  }
  hurt(dmg, g) {
    const p1 = this.phase === 1, r = super.hurt(dmg, g);
    if (r) Sfx.play('honk');
    if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('Mr. Giggles is NOT laughing anymore!', 2.4); Sfx.play('giggle'); }
    return r;
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, sq = this.squash, bob = Math.sin(this.anim * 3) * 2;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.12), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 56, 9);
    const walk = this.state === 'charge' ? Math.sin(this.anim * 20) * 8 : 0;
    // huge shoes
    ctx.fillStyle = c('#c8102e'); Draw.ell(ctx, -18 + walk, -6, 26, 9); Draw.ell(ctx, 20 - walk, -6, 26, 9);
    // baggy polka-dot suit
    ctx.save(); ctx.beginPath(); ctx.moveTo(-38, -12); ctx.quadraticCurveTo(-48, -60 + bob, -26, -88 + bob); ctx.lineTo(26, -88 + bob); ctx.quadraticCurveTo(48, -60 + bob, 38, -12); ctx.closePath();
    ctx.fillStyle = f ? '#fff' : lin(ctx, -40, 0, 40, 0, ['#9a5aff', '#6a2ad0', '#2a0a6a']); ctx.fill(); ctx.clip();
    if (!f) { ctx.fillStyle = '#ffd040'; for (let i = 0; i < 14; i++) Draw.circ(ctx, -36 + (i * 23) % 72, -20 - ((i * 37) % 64) + bob, 4); }
    ctx.restore();
    // ruffled collar
    ctx.fillStyle = c('#ffffff'); for (let i = -4; i <= 4; i++) Draw.circ(ctx, i * 7, -88 + bob, 6);
    // juggling arms + clubs
    const up = (this.state === 'tele_spit' || this.state === 'spit') ? Math.sin(t * 16) * 12 : 0;
    ctx.strokeStyle = c('#6a2ad0'); ctx.lineWidth = 9; ctx.lineCap = 'round';
    Draw.line(ctx, -26, -76 + bob, -46, -96 + up); Draw.line(ctx, 26, -76 + bob, 46, -96 - up);
    ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -46, -98 + up, 6); Draw.circ(ctx, 46, -98 - up, 6);
    if (!f) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; ctx.save(); ctx.translate(Math.cos(a) * 40, -130 + Math.sin(a) * 14); ctx.rotate(a * 2); ctx.fillStyle = '#fff'; Draw.ell(ctx, 0, 2, 4, 6); ctx.fillStyle = '#c8102e'; ctx.fillRect(-3, -1, 6, 2); ctx.restore(); }
    // head
    ctx.save(); ctx.translate(2, -112 + bob); drawClownFace(ctx, 0, 0, 24, t, { flash: f, laugh: !p2 || this.state === 'roar' || this.state === 'spit', angry: p2 }); ctx.restore();
    // fire breath glow while spitting
    if ((this.state === 'tele_spit' || this.state === 'spit') && !f) { setGlow(ctx, '#ff6a00', 20); ctx.fillStyle = 'rgba(255,140,40,0.8)'; Draw.ell(ctx, 30, -98 + bob, 10, 6); clearGlow(ctx); }
    // tiny top hat
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-10, -160 + bob, 22, 18); ctx.fillRect(-16, -143 + bob, 34, 4); ctx.fillStyle = c('#c8102e'); ctx.fillRect(-10, -147 + bob, 22, 3);
    ctx.restore();
  }
}

// BOSS OF LEVEL 90 — The Living Board. A HUGE black chess king rises from the floor, gives his challenge,
// and then the fight is a real game of chess (see chess.js). He can't be hurt with your sword.
class ChessKing {
  constructor(x, y, arena) {
    this.arena = arena; this.w = 140; this.h = 330;
    this.x = arena.x2 - 260; this.floor = arena.floorY; this.y = this.floor; // starts sunk below the floor
    this.state = 'intro'; this.landedIntro = false; this.t = 0; this.phase = 1;
    this.maxHp = 1; this.hp = 1; this.dead = false; this.dying = false; this.facing = -1;
    this.name = 'THE LIVING BOARD'; this.said = 0; this.started = false; this.hurtMsg = 0;
    this.lines = ['You have made it this far...', 'but now I challenge you with my BIGGEST STRENGTH.', 'CHESS!'];
  }
  hitbox() { return { x: -9999, y: -9999, w: 0, h: 0 }; } // touching him is safe: this fight is chess
  hurt(dmg, g) {
    if (this.hurtMsg <= 0) { g.toast('Your sword is useless here. Beat the King at CHESS!', 2); this.hurtMsg = 2; }
    return false;
  }
  update(dt, g) {
    this.t += dt; this.hurtMsg -= dt;
    const p = g.player; p.ctrlLock = 0.2; p.vx = 0;           // you stand and listen
    const top = this.floor - this.h;
    if (this.y > top) { this.y = Math.max(top, this.y - 170 * dt); g.shake = Math.max(g.shake, 3); if (Math.random() < 0.3) g.dust(this.x + Math.random() * this.w, this.floor, 1); return; }
    const k = Math.floor((this.t - 2) / 2.6);
    this.said = Math.max(0, Math.min(this.lines.length - 1, k));
    if (k === this.lines.length - 1 && !this.boomed) { this.boomed = true; g.shake = 14; Sfx.play('roar'); }
    if (k >= this.lines.length && !this.started) { this.started = true; g.startChess(); }
  }
  draw(ctx, t) {
    const cx = this.x + this.w / 2, by = this.floor, top = this.y, H = this.h;
    ctx.save();
    ctx.beginPath(); ctx.rect(this.x - 200, top - 400, this.w + 400, by - top + 400); ctx.clip(); // hidden below floor
    const S = (x, y, r) => shade(ctx, x, y, r, '#5a5a6a', '#1c1c24', '#000000');
    const y0 = top;
    // base
    ctx.fillStyle = S(cx - 20, y0 + H - 30, 120); Draw.rr(ctx, cx - 80, y0 + H - 36, 160, 36, 8); ctx.fill();
    Draw.rr(ctx, cx - 64, y0 + H - 60, 128, 28, 8); ctx.fill();
    // body
    ctx.fillStyle = S(cx - 20, y0 + H * 0.55, 160);
    Draw.poly(ctx, [cx - 54, y0 + H - 58, cx + 54, y0 + H - 58, cx + 34, y0 + 120, cx - 34, y0 + 120]);
    Draw.rr(ctx, cx - 52, y0 + 104, 104, 22, 8); ctx.fill();
    // head
    ctx.fillStyle = S(cx - 14, y0 + 76, 60); Draw.ell(ctx, cx, y0 + 78, 44, 32);
    Draw.rr(ctx, cx - 50, y0 + 38, 100, 16, 6); ctx.fill();
    // cross on top
    ctx.fillStyle = '#d4af37'; ctx.fillRect(cx - 7, y0 - 8, 14, 48); ctx.fillRect(cx - 22, y0 + 4, 44, 12);
    // glowing eyes + mouth that moves when he talks
    const talking = this.y <= this.floor - this.h && this.t > 2 && !this.started;
    setGlow(ctx, '#ff2020', 18); ctx.fillStyle = '#ff3a3a';
    Draw.ell(ctx, cx - 16, y0 + 72, 8, 5); Draw.ell(ctx, cx + 16, y0 + 72, 8, 5); clearGlow(ctx);
    ctx.fillStyle = '#000'; Draw.ell(ctx, cx, y0 + 92, 14, talking ? 3 + Math.abs(Math.sin(t * 14)) * 6 : 2);
    // gold trim
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 3; Draw.line(ctx, cx - 50, y0 + 115, cx + 50, y0 + 115); Draw.line(ctx, cx - 60, y0 + H - 46, cx + 60, y0 + H - 46);
    ctx.restore();
    // speech bubble
    if (talking) {
      const text = this.lines[this.said];
      ctx.font = this.said === 2 ? '40px Creepster, Nunito, cursive' : '700 17px Nunito, sans-serif';
      const tw = ctx.measureText(text).width + 32, bx = Math.max(this.arena.x1 + 10, cx - tw - 30), byy = y0 + 10;
      ctx.fillStyle = 'rgba(245,240,230,0.96)'; Draw.rr(ctx, bx, byy, tw, this.said === 2 ? 60 : 44, 12); ctx.fill();
      Draw.poly(ctx, [bx + tw - 30, byy + 30, bx + tw + 24, byy + 60, bx + tw - 10, byy + 30]);
      ctx.fillStyle = this.said === 2 ? '#a00' : '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + tw / 2, byy + (this.said === 2 ? 32 : 23));
    }
  }
}

// BOSS OF LEVEL 100 — The Iron Beast: a haunted tank from a war that ended long ago. Nobody is inside.
// Attacks: Ram (charges into the wall), Shell Lob (arcing shells), Air Raid (bombs fall from the sky —
// watch for their shadows). Phase 2: faster, more shells, more bombs, and rams shake down even more.
class IronBeast extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE IRON BEAST'; this.maxHp = this.hp = 50; this.w = 150; this.h = 96;
    this.fx = ['#fff0c0', '#ff8a2a', '#5a2a08']; this.rollSkin = 'mine';
    this.shotSkin = 'shell'; this.debrisSkin = 'bomb'; this.tread = 0;
  }
  hitbox() { return { x: this.x + 10, y: this.y + 20, w: this.w - 20, h: this.h - 20 }; }
  chooseAttack() {
    const opts = ['charge', 'spit', 'raid', 'roller', 'pillars'].filter((a) => a !== this.last);
    const a = opts[Math.floor(Math.random() * opts.length)];
    this.last = a;
    if (a === 'roller' || a === 'pillars') { this.state = 'tele_' + a; this.timer = 0.6 / this.spd; }
    if (a === 'charge') { this.state = 'tele_charge'; this.timer = 0.8 / this.spd; }
    if (a === 'spit') { this.state = 'tele_spit'; this.timer = 0.6 / this.spd; }
    if (a === 'raid') { this.state = 'raid'; this.timer = 0.7; this.raided = false; Sfx.play('whistle'); }
  }
  update(dt, g) {
    super.update(dt, g);
    this.tread += this.vx * dt;
    if (this.state === 'raid' && !this.raided && this.timer <= 0.3) { this.raided = true; g.spawnDebris(this.phase === 2 ? 8 : 5); g.toast('AIR RAID! Watch for falling bombs!', 1.4); }
    if (this.state === 'raid' && this.timer <= 0) { this.state = 'recover'; this.timer = 1.4; }
  }
  hurt(dmg, g) {
    const p1 = this.phase === 1, r = super.hurt(dmg, g);
    if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The Iron Beast is burning... and it is ANGRY!', 2.4); }
    return r;
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    const cx = this.x + this.w / 2 + shakeX, by = this.y + this.h;
    ctx.save(); ctx.translate(cx, by); ctx.scale(this.facing, 1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; Draw.ell(ctx, 0, 0, 84, 10);
    // tracks
    ctx.fillStyle = c('#1a1a16'); Draw.rr(ctx, -76, -36, 152, 36, 18); ctx.fill();
    ctx.fillStyle = c('#3a3a32'); for (let i = 0; i < 6; i++) Draw.circ(ctx, -62 + i * 25, -18, 10);
    if (!f) { ctx.strokeStyle = '#0a0a08'; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { const xx = -76 + (((k * 13 - this.tread * this.facing) % 152) + 152) % 152; Draw.line(ctx, xx, -36, xx, -32); } }
    // hull
    ctx.fillStyle = f ? '#fff' : shade(ctx, -10, -60, 110, '#7a7a5a', '#4a4a34', '#1a1a10');
    Draw.poly(ctx, [-82, -32, 86, -32, 72, -62, -66, -62]);
    // turret + long gun barrel
    const recoil = this.state === 'spit' ? -6 : 0;
    Draw.rr(ctx, -40, -96, 76, 38, 12); ctx.fill();
    ctx.fillStyle = c('#3a3a28'); ctx.fillRect(30 + recoil, -84, 78, 10); ctx.fillRect(102 + recoil, -87, 12, 16);
    if (!f) {
      ctx.fillStyle = 'rgba(120,60,20,0.55)'; for (let i = 0; i < 7; i++) Draw.circ(ctx, -60 + i * 20, -46 + (i % 2) * 8, 5); // rust
      ctx.fillStyle = '#2a2a1e'; Draw.circ(ctx, -8, -98, 9); // hatch
      // the glowing eye-slit: there is no driver
      setGlow(ctx, '#ff2a1a', 18); ctx.fillStyle = p2 ? '#ff6a3a' : '#ff3a2a'; ctx.fillRect(0, -84, 28, 5); clearGlow(ctx);
      if (this.state === 'tele_spit' || this.state === 'tele_charge') { setGlow(ctx, '#ffb040', 16); ctx.fillStyle = 'rgba(255,180,60,0.8)'; Draw.circ(ctx, 114, -79, 5); clearGlow(ctx); }
      if (p2) for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(255,${120 + i * 40},40,0.8)`; Draw.ell(ctx, -50 + i * 30, -66 - Math.abs(Math.sin(t * 9 + i)) * 12, 6, 10); }
    }
    ctx.restore();
    if (!this.dying && Math.random() < 0.15) { /* exhaust puffs are drawn as particles by the game */ }
  }
}

// BOSS OF LEVEL 110 — The Light Eater: a tall thing made of darkness that swallowed every light in the Blackout.
// It carries the stolen lights inside its body. Uses the classic charge / leap / spit attacks with dark orbs.
class LightEater extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'THE LIGHT EATER'; this.maxHp = this.hp = 40; this.w = 90; this.h = 150;
    this.moves = ['port', 'pillars', 'orbs', 'charge']; this.fx = ['#ffffff', '#9ab0ff', '#14142a'];
    this.shotSkin = 'bubble';
  }
  hurt(dmg, g) {
    const p1 = this.phase === 1, r = super.hurt(dmg, g);
    if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast('The stolen lights inside it start to escape!', 2.4); }
    return r;
  }
  draw(ctx, t) {
    const f = this.flash > 0, cx = this.x + this.w / 2, by = this.y + this.h, sq = this.squash;
    const shakeX = (this.state.startsWith('tele') || this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(cx + shakeX, by); ctx.scale(this.facing * (1 + sq * 0.1), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; Draw.ell(ctx, 0, 0, 50, 8);
    // a tall wispy body that fades into smoke at the bottom
    const sway = Math.sin(this.anim * 2) * 6;
    ctx.fillStyle = f ? '#ffffff' : lin(ctx, 0, -150, 0, 0, ['#14141e', '#08080e', 'rgba(8,8,14,0.2)']);
    ctx.beginPath(); ctx.moveTo(-40, 0);
    for (let i = 0; i <= 8; i++) ctx.lineTo(-40 + i * 10, -Math.abs(Math.sin(t * 6 + i)) * 10);
    ctx.quadraticCurveTo(46, -80, 22 + sway, -140); ctx.quadraticCurveTo(0, -165, -22 + sway, -140); ctx.quadraticCurveTo(-46, -80, -40, 0); ctx.fill();
    // long thin arms
    ctx.strokeStyle = f ? '#fff' : '#0c0c14'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const reach = this.state === 'charge' ? 20 : 0;
    ctx.beginPath(); ctx.moveTo(24, -110); ctx.quadraticCurveTo(60 + reach, -90, 54 + reach, -40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-24, -110); ctx.quadraticCurveTo(-56, -90, -50, -50); ctx.stroke();
    if (!f) {
      // the stolen lights swirling inside it
      for (let i = 0; i < 7; i++) {
        const a = t * (1 + i * 0.2) + i, rx = Math.cos(a) * 18, ry = -60 + Math.sin(a * 1.3) * 40;
        setGlow(ctx, '#9ab0ff', 10); ctx.fillStyle = i % 2 ? '#ffe8a0' : '#c8d4ff'; Draw.circ(ctx, rx, ry, this.phase === 2 ? 3.5 : 2.5); clearGlow(ctx);
      }
      // a huge pale grin and two hollow white eyes
      setGlow(ctx, '#ffffff', 14); ctx.fillStyle = '#f0f0ff';
      Draw.ell(ctx, -10 + sway * 0.6, -128, 5, 7); Draw.ell(ctx, 12 + sway * 0.6, -128, 5, 7); clearGlow(ctx);
      ctx.strokeStyle = '#d8d8f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sway * 0.6, -118, 14, 0.2, Math.PI - 0.2); ctx.stroke();
      for (let i = -3; i <= 3; i++) Draw.line(ctx, sway * 0.6 + i * 4, -108 + Math.abs(i) * -1.2, sway * 0.6 + i * 4, -112);
    }
    ctx.restore();
  }
}

/* ======================= FRIENDS FIGHT: the player's real friends as bosses ======================= */
// Each friend is a giant person with their own hair, face, clothes and special attack.
// They use the usual boss moves too (charge, leap), plus their own move (see each friend below).
// How tough each Sudie boss is: hp = health, pause = how long they wait between attacks (bigger = easier).
const FRIEND_TOUGH = {
  'OLIVER': { hp: 1.15, pause: 0.95 },                          // harder than before
  'BABY PHONK': { hp: 1.45, pause: 0.68 },                      // Nathan: a bit harder
  'BEN': { hp: 1.6, pause: 0.6 },                               // harder
  'SILAS': { hp: 1.3, pause: 0.75 }, 'LUCY': { hp: 1.25, pause: 0.8 },
  'CALVIN': { hp: 1.45, pause: 0.68 },                          // a bit harder
  'BESOO': { hp: 1.0, pause: 1.0 },
  'BENI': { hp: 1.6, pause: 0.6 },
  'NOAH': { hp: 1.6, pause: 0.6 },
  'JAMES': { hp: 1.6, pause: 0.6 },                              // as hard as Ben                              // as hard as Ben                             // easier
  'JEFFERY': { hp: 0.45, pause: 1.8 },                          // the EASIEST boss of all
};
class FriendBoss extends GraveWarden {
  constructor(x, y, arena, look) {
    super(x, y, arena);
    this.look = look;                       // { skin, hair, hairStyle, shirt, trim, pants, shoes, prop, build (body width) }
    this.w = 84; this.h = look.height || 128;
    this.maxHp = this.hp = 30;
    this.fx = look.fx || ['#ffffff', '#7ad8ff', '#1a3a6a'];
    this.line = ''; this.lineT = 0;
    this.debrisSkin = null; this.waveSkin = null;
  }
  say(text) { this.line = text; this.lineT = 2; }
  update(dt, g) {
    if (!this.tuned) {   // set how tough this friend is (once, when the fight starts)
      this.tuned = true; const k = FRIEND_TOUGH[this.name];
      if (k) { this.maxHp = this.hp = Math.max(4, Math.round(this.maxHp * k.hp)); this.pauseMul = k.pause; }
    }
    const was = this.state;
    super.update(dt, g);
    this.lineT -= dt;
    if (this.pauseMul && this.state === 'idle' && was !== 'idle') this.timer *= this.pauseMul;   // longer or shorter breaks between attacks
  }
  hurt(dmg, g) {
    const p1 = this.phase === 1, r = super.hurt(dmg, g);
    if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast(`${this.name} is getting SERIOUS!`, 2.4); }
    return r;
  }
  // ---- drawing a friend ----
  draw(ctx, t) {
    const L = this.look, f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, sq = this.squash, bob = Math.sin(this.anim * 3) * 1.5, s = this.h / 128;
    const busy = this.state.startsWith('tele') || ['spit', 'charge', 'roar'].includes(this.state);
    const shakeX = (this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * s * (1 + sq * 0.1), s * (1 - sq * 0.1));
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; Draw.ell(ctx, 0, 0, 40, 7);
    const B = L.build || 1;   // body width (Nathan / Edit God is slim)
    const moving = Math.abs(this.vx) > 30 || ['charge', 'leap', 'port'].includes(this.state) || !this.onGround;
    if (L.rainbowAura && moving && !this.dying) {   // RAINBOW FIRE AURA behind him whenever he moves
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 9; k++) {
        const hue = (t * 240 + k * 40) % 360, x = (k - 4) * 9, h = 150 + Math.sin(t * 12 + k * 1.7) * 18 + (k % 2) * 14, w = 16 + (k % 3) * 4;
        ctx.fillStyle = f ? 'rgba(255,255,255,0.3)' : `hsla(${hue},100%,60%,0.32)`;
        ctx.beginPath(); ctx.moveTo(x - w, -4); ctx.quadraticCurveTo(x - w * 1.2, -h * 0.55, x + Math.sin(t * 9 + k) * 6, -h); ctx.quadraticCurveTo(x + w * 1.2, -h * 0.55, x + w, -4); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    if (L.ponytail) {   // her curly hair pulled back into a big curly PONYTAIL behind her head
      const D = f ? '#fff' : tint(L.hair, -0.18), hy0 = -124 + bob;
      const tail = [[-14, hy0 - 16], [-24, hy0 - 22], [-33, hy0 - 16], [-37, hy0 - 4], [-36, hy0 + 10], [-31, hy0 + 22], [-25, hy0 + 26], [-21, hy0 + 16], [-20, hy0 + 2], [-16, hy0 - 6]];
      ctx.fillStyle = f ? '#fff' : tint(L.hair, -0.4); ctx.save(); ctx.translate(0.6, 1); scallop(ctx, tail, 2.4); ctx.fill(); ctx.restore();
      ctx.fillStyle = D; scallop(ctx, tail, 2.4); ctx.fill();
      if (!f) { ctx.save(); scallop(ctx, tail, 2.4); ctx.clip(); benCurls(ctx, f, L, 22, -38, -16, hy0 - 22, hy0 + 26, 4); ctx.restore(); }
      ctx.fillStyle = f ? '#fff' : (L.tie || '#c83aff'); Draw.rr(ctx, -21, hy0 - 15, 6, 9, 2.5); ctx.fill();   // hair tie
    }
    if (L.longCurls) {   // LONG curly hair behind her, down past her shoulders (drawn behind her body)
      const D = f ? '#fff' : tint(L.hair, -0.25), hy0 = -124 + bob;
      const back = [[-19, hy0 - 12], [-24, hy0 + 2], [-25, hy0 + 16], [-23, hy0 + 28], [-16, hy0 + 33], [-6, hy0 + 34], [6, hy0 + 34], [16, hy0 + 33], [23, hy0 + 28], [25, hy0 + 16], [24, hy0 + 2], [19, hy0 - 12]];   // compact: just past her chin, close to her head
      ctx.fillStyle = D; scallop(ctx, back, 1.8); ctx.fill();
      if (!f) { ctx.save(); scallop(ctx, back, 1.8); ctx.clip(); benCurls(ctx, f, L, 34, -25, 25, hy0, hy0 + 34, 5); ctx.restore(); }
    }
    ctx.save(); ctx.scale(B, 1);
    const walk = this.state === 'charge' ? Math.sin(this.anim * 22) * 9 : 0;
    // shoes and legs
    ctx.fillStyle = c(L.shoes || '#f0f0f0'); Draw.rr(ctx, -20 + walk, -10, 20, 10, 4); ctx.fill(); Draw.rr(ctx, 2 - walk, -10, 20, 10, 4); ctx.fill();
    ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -52, 0, -8, [L.pants || '#3a5a9a', tint(L.pants || '#3a5a9a', -0.35)]);
    if (L.shorts) {
      ctx.fillStyle = c(tint(L.skin, -0.05)); Draw.rr(ctx, -15 + walk * 0.6, -34, 11, 26, 4); ctx.fill(); Draw.rr(ctx, 4 - walk * 0.6, -34, 11, 26, 4); ctx.fill();   // bare legs
      ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -56, 0, -30, [L.pants, tint(L.pants, -0.3)]);
      Draw.rr(ctx, -19 + walk * 0.4, -56, 19, 26, 4); ctx.fill(); Draw.rr(ctx, 0 - walk * 0.4, -56, 19, 26, 4); ctx.fill();                                      // shorts
      ctx.fillStyle = c('#ffffff'); ctx.fillRect(-15 + walk * 0.6, -12, 11, 4); ctx.fillRect(4 - walk * 0.6, -12, 11, 4);                                         // socks
    } else { Draw.rr(ctx, -17 + walk * 0.6, -54, 15, 46, 4); ctx.fill(); Draw.rr(ctx, 2 - walk * 0.6, -54, 15, 46, 4); ctx.fill(); }
    // shirt / hoodie
    ctx.fillStyle = f ? '#fff' : lin(ctx, -26, 0, 26, 0, [tint(L.shirt, 0.15), L.shirt, tint(L.shirt, -0.35)]);
    if (L.fit) { ctx.save(); if (L.buff) ctx.scale(1.18, 1); ctx.beginPath(); ctx.moveTo(-27, -90 + bob); ctx.quadraticCurveTo(-27, -101 + bob, -15, -101 + bob); ctx.lineTo(15, -101 + bob); ctx.quadraticCurveTo(27, -101 + bob, 27, -90 + bob); ctx.lineTo(21, -52 + bob); ctx.quadraticCurveTo(20, -48 + bob, 16, -48 + bob); ctx.lineTo(-16, -48 + bob); ctx.quadraticCurveTo(-20, -48 + bob, -21, -52 + bob); ctx.closePath(); ctx.fill(); ctx.restore();   // strong V shape
      if (L.buff && !f) { ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1.1; for (const y of [-72, -64, -56]) { Draw.line(ctx, -6, y + bob, -1, y + bob + 0.6); Draw.line(ctx, 1, y + bob + 0.6, 6, y + bob); } Draw.line(ctx, 0, -78 + bob, 0, -52 + bob); }   // abs
      if (!f) { ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-19, -88 + bob); ctx.quadraticCurveTo(-12, -80 + bob, -6, -84 + bob); ctx.moveTo(19, -88 + bob); ctx.quadraticCurveTo(12, -80 + bob, 6, -84 + bob); ctx.stroke(); } }   // chest
    else { Draw.rr(ctx, -25, -100 + bob, 50, 52, 12); ctx.fill(); }
    if (L.print && !f) { ctx.fillStyle = L.print; for (let i = 0; i < 5; i++) Draw.rr(ctx, -15 + i * 6.4, -86 + bob + Math.abs(i - 2) * 1.2, 4.6, 7, 1.2), ctx.fill(); }   // green letters across the shirt
    if (L.suit) {   // a suit: white shirt, red tie, dark lapels
      ctx.fillStyle = c('#f4f4f0'); Draw.poly(ctx, [-8, -100 + bob, 8, -100 + bob, 0, -74 + bob]);
      ctx.fillStyle = c(L.tie || '#c8202a'); Draw.poly(ctx, [-2, -98 + bob, 2, -98 + bob, 3.2, -78 + bob, 0, -73 + bob, -3.2, -78 + bob]); Draw.poly(ctx, [-3, -100 + bob, 3, -100 + bob, 2, -96 + bob, -2, -96 + bob]);
      ctx.fillStyle = c(tint(L.shirt, -0.3)); Draw.poly(ctx, [-8, -100 + bob, -13, -96 + bob, -3, -72 + bob]); Draw.poly(ctx, [8, -100 + bob, 13, -96 + bob, 3, -72 + bob]);
      ctx.fillStyle = c('#d8d8d8'); Draw.circ(ctx, 0, -66 + bob, 1.4); Draw.circ(ctx, 0, -58 + bob, 1.4);   // buttons
    }
    if (L.chain && !f) {   // a gold chain with a pendant
      ctx.strokeStyle = '#e8c040'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-9, -100 + bob); ctx.quadraticCurveTo(-2, -82 + bob, 1, -80 + bob); ctx.quadraticCurveTo(4, -82 + bob, 9, -100 + bob); ctx.stroke();
      ctx.fillStyle = shade(ctx, 0, -78 + bob, 4, '#fff0a0', '#e8c040', '#8a6a10'); Draw.rr(ctx, -1.6, -80 + bob, 4.4, 6, 1.4); ctx.fill();
    }
    if (L.collar) {   // a polo collar
      ctx.fillStyle = c(tint(L.shirt, 0.12)); Draw.poly(ctx, [-12, -101 + bob, -2, -100 + bob, -6, -91 + bob]); Draw.poly(ctx, [12, -101 + bob, 2, -100 + bob, 6, -91 + bob]);
      ctx.fillStyle = c(tint(L.shirt, -0.3)); Draw.circ(ctx, 0, -92 + bob, 0.9); Draw.circ(ctx, 0, -86 + bob, 0.9);
    }
    if (L.hoodie) {   // a hoodie: the hood bunched up behind the neck
      ctx.fillStyle = c(tint(L.shirt, -0.12)); Draw.rr(ctx, -15, -106 + bob, 30, 12, 6); ctx.fill();
      if (L.hoodLetters && !f) {   // big red script letters with a grey outline across the chest
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const wave = (col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-24, -70 + bob);
          for (let i = 0; i < 9; i++) { const x = -24 + i * 6; ctx.bezierCurveTo(x + 1, -78 + bob, x + 4, -78 + bob, x + 3, -70 + bob); ctx.quadraticCurveTo(x + 4, -66 + bob, x + 6, -70 + bob); } ctx.stroke(); };
        wave('#7a7e86', 4.2); wave('#d8202a', 2.6);
        ctx.fillStyle = '#d8202a'; ctx.beginPath(); ctx.moveTo(-1, -79 + bob); ctx.bezierCurveTo(-4, -82 + bob, -6, -78 + bob, -1, -75 + bob); ctx.bezierCurveTo(4, -78 + bob, 2, -82 + bob, -1, -79 + bob); ctx.fill();   // a little heart
        ctx.restore();
      }
      if (L.hoodRoll) {   // a thick, puffy hood rolled all the way around the front of the neck (soft fleece)
        ctx.fillStyle = c(tint(L.shirt, 0.06)); ctx.beginPath(); ctx.ellipse(0, -100 + bob, 17, 6.5, 0, 0, Math.PI); ctx.fill();
        ctx.fillStyle = c(tint(L.shirt, -0.18)); ctx.beginPath(); ctx.ellipse(0, -101.5 + bob, 10, 3, 0, 0, Math.PI); ctx.fill();
        ctx.strokeStyle = c(tint(L.shirt, -0.25)); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(0, -100 + bob, 17, 6.5, 0, 0.15, Math.PI - 0.15); ctx.stroke();
        if (!f) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 18; i++) Draw.circ(ctx, -20 + (i * 7.3) % 40, -90 + bob + (i * 13.7) % 30, 0.6); }   // fleece texture
      }
      ctx.strokeStyle = c(tint(L.shirt, -0.3)); ctx.lineWidth = 1; Draw.line(ctx, -25, -66 + bob, 25, -66 + bob);
    }
    if (L.lanyard && !f) {   // a school lanyard
      ctx.strokeStyle = L.lanyard; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, -100 + bob); ctx.lineTo(-3, -64 + bob); ctx.moveTo(8, -100 + bob); ctx.lineTo(3, -64 + bob); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 2.4px sans-serif'; ctx.save(); ctx.translate(-6, -84 + bob); ctx.rotate(1.43); ctx.fillText('SUDIE', 0, 0); ctx.restore();
    }
    if (L.trim) { ctx.fillStyle = c(L.trim); ctx.fillRect(-25, -54 + bob, 50, 5); Draw.rr(ctx, -8, -78 + bob, 16, 10, 3); ctx.fill(); }
    // arms: the front arm goes up when attacking
    const up = busy ? -1 : 0, swing = Math.sin(this.anim * 4) * 3;
    ctx.strokeStyle = c(L.sleeves || L.shirt); ctx.lineWidth = L.buff ? 22 : L.fit ? 16 : 13; ctx.lineCap = 'round';   // (sleeves: a long-sleeve shirt under a t-shirt)
    Draw.line(ctx, L.fit ? -22 : -20, -92 + bob, -30, -60 + swing);
    const hx = up ? 34 : 30, hy = up ? -118 + Math.sin(t * 14) * 4 : -60 - swing;
    Draw.line(ctx, L.fit ? 22 : 20, -92 + bob, hx, hy);
    if (L.buff) {   // SUPER BUFF: big biceps and forearms bulging under the sleeves
      ctx.fillStyle = c(L.sleeves || L.shirt);
      Draw.ell(ctx, -27, -78 + bob, 9, 12, 0.25); Draw.ell(ctx, (20 + hx) / 2 + 5, (-92 + bob + hy) / 2 + (up ? 0 : 4), 9, 12, up ? -0.9 : -0.25);
      if (!f) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; Draw.ell(ctx, -29, -82 + bob, 3, 6, 0.25); Draw.ell(ctx, (20 + hx) / 2 + 3, (-92 + bob + hy) / 2, 3, 6, -0.25); }
    }
    if (L.sleeves) { ctx.strokeStyle = c(L.shirt); ctx.lineWidth = L.buff ? 22 : 15; Draw.line(ctx, -20, -92 + bob, -24, -82 + bob); Draw.line(ctx, 20, -92 + bob, 20 + (hx - 20) * 0.28, -92 + bob + (hy + 92 - bob) * 0.28); }
    if (L.shortSleeves) { ctx.strokeStyle = c(L.skin); ctx.lineWidth = 9; Draw.line(ctx, -25, -76 + bob, -30, -60 + swing); Draw.line(ctx, (20 + hx) / 2 + 2, (-92 + bob + hy) / 2, hx, hy); }
    ctx.restore();
    if (L.gloves) {   // boxing gloves
      drawGlove(ctx, -30 * B, -58 + swing, Math.atan2(-58 + swing - (-92 + bob), -30 * B - (L.fit ? -22 : -20) * B), f);
      drawGlove(ctx, hx * B, hy, Math.atan2(hy - (-92 + bob), hx * B - (L.fit ? 22 : 20) * B), f);
    } else { ctx.fillStyle = c(L.skin); Draw.circ(ctx, -30 * B, -58 + swing, 6.5); Draw.circ(ctx, hx * B, hy, 6.5); }
    if (L.prop === 'ipad' && !this.dying) drawIpad(ctx, hx * B + 6, hy - 6, up ? -0.5 : 0.3, f);
    if (L.prop === 'taki' && !this.dying) {   // a GIANT Taki: a tightly rolled, deep-red spicy tortilla chip, used as a sword
      const sw = this.state === 'swing' ? -1.9 + (1 - this.timer / 0.36) * 3.2 : this.state === 'tele_taki' ? -2.1 : -0.5;
      ctx.save(); ctx.translate(hx * B, hy); ctx.rotate(sw);
      if (this.state === 'swing' && !f) { ctx.strokeStyle = 'rgba(255,90,40,0.45)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 62, -0.9, 0.5); ctx.stroke(); }   // swoosh
      // the rolled tube: a little thicker at the handle, tapering toward the end, with a bumpy, crunchy edge
      ctx.beginPath(); ctx.moveTo(4, -6.5);
      for (let k = 0; k <= 10; k++) { const x = 4 + k * 6.4, r = 6.5 - k * 0.12; ctx.lineTo(x, -r - (k % 2 ? 0.7 : 0)); }
      ctx.lineTo(72, -4.6); ctx.lineTo(66, 5.6);   // the end is cut at an angle
      for (let k = 10; k >= 0; k--) { const x = 4 + k * 6.4, r = 6.5 - k * 0.12; ctx.lineTo(x, r + (k % 2 ? 0.6 : 0)); }
      ctx.closePath();
      ctx.fillStyle = f ? '#fff' : lin(ctx, 0, -7, 0, 7, ['#e8402a', '#b8121c', '#6a0612']); ctx.fill();
      if (!f) {
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(70,4,10,0.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(6, 5); ctx.lineTo(68, -5); ctx.stroke();      // the long diagonal seam where the chip rolls over itself
        ctx.strokeStyle = 'rgba(255,170,120,0.45)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(6, 3.6); ctx.lineTo(68, -6.4); ctx.stroke();
        for (let k = 0; k < 70; k++) { const px = 5 + (k * 37) % 66, py = -6 + (k * 23) % 12; ctx.fillStyle = k % 3 ? 'rgba(120,0,20,0.6)' : 'rgba(255,120,40,0.55)'; Draw.circ(ctx, px, py, k % 4 ? 0.55 : 0.85); }   // spicy powder
        ctx.fillStyle = 'rgba(255,200,170,0.25)'; ctx.fillRect(4, -5, 62, 2);   // a little shine on top
        ctx.restore();
        // the open end: you can see the chip rolled into a spiral
        ctx.save(); ctx.translate(69, 0.5); ctx.rotate(0.55);
        ctx.fillStyle = '#d8783a'; Draw.ell(ctx, 0, 0, 2.6, 5.6);
        ctx.strokeStyle = '#7a0a10'; ctx.lineWidth = 0.9; ctx.beginPath();
        for (let q = 0; q < 2.6 * Math.PI * 2; q += 0.2) { const r = 0.4 + q * 0.3; ctx.lineTo(Math.cos(q) * r * 0.45, Math.sin(q) * r); }
        ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = f ? '#fff' : '#3a2a20'; Draw.rr(ctx, -6, -3, 11, 6, 2); ctx.fill();   // handle
      ctx.restore();
    }
    if (L.prop === 'pencil' && !this.dying) {   // a big yellow pencil (she whacks you with it)
      const sw = this.state === 'whack' ? -1.9 + (1 - this.timer / 0.3) * 3.0 : this.state === 'tele_pencil' ? -2.1 : -0.6;
      ctx.save(); ctx.translate(hx * B, hy); ctx.rotate(sw);
      if (this.state === 'whack' && !f) { ctx.strokeStyle = 'rgba(255,220,80,0.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 44, -0.9, 0.4); ctx.stroke(); }
      ctx.fillStyle = f ? '#fff' : '#ffc830'; ctx.fillRect(2, -3.5, 36, 7); ctx.fillStyle = f ? '#fff' : '#e8a818'; ctx.fillRect(2, 1, 36, 2.5);
      ctx.fillStyle = f ? '#fff' : '#ff8aa0'; Draw.rr(ctx, -5, -3.5, 5, 7, 1.5); ctx.fill(); ctx.fillStyle = f ? '#fff' : '#c8c8cc'; ctx.fillRect(0, -3.5, 3, 7);   // eraser + metal band
      ctx.fillStyle = f ? '#fff' : '#f0d2a0'; Draw.poly(ctx, [38, -3.5, 46, 0, 38, 3.5]); ctx.fillStyle = f ? '#fff' : '#2a2a2a'; Draw.poly(ctx, [43.5, -1, 46, 0, 43.5, 1]);
      ctx.restore();
    }
    if (L.prop === 'mic' && !this.dying) {   // a microphone in his hand
      ctx.save(); ctx.translate(hx * B, hy); ctx.rotate(up ? -0.4 : -0.9);
      ctx.fillStyle = f ? '#fff' : '#1a1a1e'; Draw.rr(ctx, -1.8, -2, 3.6, 12, 1.4); ctx.fill();
      ctx.fillStyle = f ? '#fff' : shade(ctx, -1, -6, 5, '#f0f0f0', '#a0a0a8', '#3a3a44'); Draw.circ(ctx, 0, -5, 4.2);
      if (!f) { ctx.strokeStyle = 'rgba(40,40,50,0.5)'; ctx.lineWidth = 0.5; for (const d of [-2, 0, 2]) { Draw.line(ctx, d, -9, d, -1); Draw.line(ctx, -4, -5 + d, 4, -5 + d); } }
      ctx.restore();
    }
    if (L.prop === 'whistle' && busy && !f) { ctx.fillStyle = '#ffd040'; Draw.circ(ctx, 18, -112 + bob, 3.5); }
    // neck and head
    if (L.hairStyle === 'benmullet' && !L.noMullet) drawBenBack(ctx, L, -124 + bob, f);
    ctx.fillStyle = c(tint(L.skin, -0.12)); ctx.fillRect(-6, -108 + bob, 12, 10);
    const hy0 = -124 + bob;
    ctx.fillStyle = f ? '#fff' : shade(ctx, -4, hy0 - 6, 24, tint(L.skin, 0.18), L.skin, tint(L.skin, -0.4));
    if (L.chadJaw) {   // a LONG, sharp jaw: the sides of his head go straight down into a square chin (no jaw corners, no cleft)
      ctx.beginPath(); ctx.moveTo(0, hy0 - 21); ctx.bezierCurveTo(13, hy0 - 21, 18, hy0 - 10, 18, hy0 + 2);
      ctx.lineTo(7.5, hy0 + 30); ctx.lineTo(6.5, hy0 + 37); ctx.lineTo(-6.5, hy0 + 37); ctx.lineTo(-7.5, hy0 + 30); ctx.lineTo(-18, hy0 + 2);
      ctx.bezierCurveTo(-18, hy0 - 10, -13, hy0 - 21, 0, hy0 - 21); ctx.fill();
      if (!f) {
        ctx.fillStyle = 'rgba(60,32,16,0.26)';   // shadow along each side of the jaw
        Draw.poly(ctx, [18, hy0 + 2, 7.5, hy0 + 30, 7, hy0 + 25, 14.5, hy0 + 5]); Draw.poly(ctx, [-18, hy0 + 2, -7.5, hy0 + 30, -7, hy0 + 25, -14.5, hy0 + 5]);
        ctx.fillStyle = 'rgba(60,32,16,0.2)'; Draw.poly(ctx, [7.5, hy0 + 30, 6.5, hy0 + 37, -6.5, hy0 + 37, -5.5, hy0 + 34.5, 5.5, hy0 + 34.5]);   // under the chin
        ctx.strokeStyle = 'rgba(45,22,10,0.65)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(18, hy0 + 2); ctx.lineTo(7.4, hy0 + 30); ctx.lineTo(6.4, hy0 + 36.8); ctx.lineTo(-6.4, hy0 + 36.8); ctx.lineTo(-7.4, hy0 + 30); ctx.lineTo(-18, hy0 + 2); ctx.stroke();   // sharp edges
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; Draw.poly(ctx, [-17, hy0 + 4, -8, hy0 + 28, -7.4, hy0 + 26, -15.5, hy0 + 4]);   // a sharp shine down the edge
        Draw.ell(ctx, -9, hy0 + 2, 3, 1.3, -0.4); Draw.ell(ctx, 9, hy0 + 2, 3, 1.3, 0.4);
      }
    }
    else if (L.razorJaw) {   // a REALLY sharp jawline: straight lines to strong jaw corners and a pointed chin
      ctx.beginPath(); ctx.moveTo(0, hy0 - 21); ctx.bezierCurveTo(13, hy0 - 21, 18, hy0 - 10, 17.6, hy0 + 2);
      ctx.lineTo(16.4, hy0 + 12); ctx.lineTo(4, hy0 + 22.5); ctx.lineTo(0, hy0 + 23.6); ctx.lineTo(-4, hy0 + 22.5); ctx.lineTo(-16.4, hy0 + 12); ctx.lineTo(-17.6, hy0 + 2);
      ctx.bezierCurveTo(-18, hy0 - 10, -13, hy0 - 21, 0, hy0 - 21); ctx.fill();
      if (!f) { ctx.strokeStyle = 'rgba(80,45,25,0.32)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-15.8, hy0 + 11.5); ctx.lineTo(-4.2, hy0 + 21.4); ctx.moveTo(15.8, hy0 + 11.5); ctx.lineTo(4.2, hy0 + 21.4); ctx.stroke();   // jaw shadow
        ctx.fillStyle = 'rgba(80,45,25,0.12)'; Draw.poly(ctx, [-16, hy0 + 11, -11, hy0 + 8, -5, hy0 + 20]); Draw.poly(ctx, [16, hy0 + 11, 11, hy0 + 8, 5, hy0 + 20]); }   // cheekbone shading
    }
    else if (L.sharpJaw) { const J = L.shortChin ? 0.86 : 1; ctx.beginPath(); ctx.moveTo(0, hy0 - 21); ctx.bezierCurveTo(13, hy0 - 21, 18, hy0 - 10, 17.5, hy0 + 2 * J); ctx.quadraticCurveTo(17.2, hy0 + 11.5 * J, 14.2, hy0 + 15.4 * J); ctx.quadraticCurveTo(9.5, hy0 + 20.5 * J, 4.6, hy0 + 22.6 * J); ctx.quadraticCurveTo(0, hy0 + 24.4 * J, -4.6, hy0 + 22.6 * J); ctx.quadraticCurveTo(-9.5, hy0 + 20.5 * J, -14.2, hy0 + 15.4 * J); ctx.quadraticCurveTo(-17.2, hy0 + 11.5 * J, -17.5, hy0 + 2 * J); ctx.bezierCurveTo(-18, hy0 - 10, -13, hy0 - 21, 0, hy0 - 21); ctx.fill();
      if (!f) { ctx.strokeStyle = 'rgba(90,50,30,0.17)'; ctx.lineWidth = 1.2; ctx.beginPath(); const Jy = L.shortChin ? 0.86 : 1; ctx.moveTo(-13.8, hy0 + 14.8 * Jy); ctx.quadraticCurveTo(-9.3, hy0 + 19.8 * Jy, -4.8, hy0 + 21.6 * Jy); ctx.moveTo(13.8, hy0 + 14.8 * Jy); ctx.quadraticCurveTo(9.3, hy0 + 19.8 * Jy, 4.8, hy0 + 21.6 * Jy); ctx.stroke(); }   // jaw shadow
    }
    else if (L.eggFace) { ctx.beginPath(); ctx.moveTo(0, hy0 - 21); ctx.bezierCurveTo(13, hy0 - 21, 18, hy0 - 10, 17.5, hy0 + 1); ctx.bezierCurveTo(17, hy0 + 14, 9, hy0 + 23, 0, hy0 + 23.5); ctx.bezierCurveTo(-9, hy0 + 23, -17, hy0 + 14, -17.5, hy0 + 1); ctx.bezierCurveTo(-18, hy0 - 10, -13, hy0 - 21, 0, hy0 - 21); ctx.fill(); }
    else Draw.ell(ctx, 0, hy0 + (L.longFace ? 1.5 : 0), L.longFace ? 17.5 : 19, L.longFace ? 22.5 : 21);
    ctx.fillStyle = c(tint(L.skin, -0.1)); if (L.centerFace) { Draw.ell(ctx, -18, hy0 + 2, 3.4, 5.5); Draw.ell(ctx, 18, hy0 + 2, 3.4, 5.5); } else { Draw.ell(ctx, -18, hy0 + 2, 3.6, 5.5); Draw.ell(ctx, 19.5, hy0 + 2, 3.2, 5.5); }   // ears
    drawFriendHair(ctx, L, hy0, t, f);
    // face: looking mostly forward, turned a little the way he faces
    const ex = L.centerFace ? -0.5 : 2, ey = hy0 - 1, iris = c(L.eyes || '#4a2a14');
    if (L.jupiterFace) drawJupiterFace(ctx, L, hy0, f, p2);   // drawn like the Jupiter Crew heads
    if (L.blackGlasses) {   // eyes you can see, behind black-framed glasses (Miss Douglas)
      for (const x of [-6.6, 6.6]) {
        ctx.fillStyle = c('#f8f2ec'); ctx.beginPath(); ctx.moveTo(x - 3.6, ey + 0.3); ctx.quadraticCurveTo(x, ey - 2.8, x + 3.6, ey + 0.2); ctx.quadraticCurveTo(x, ey + 2.4, x - 3.6, ey + 0.3); ctx.fill();
        ctx.fillStyle = c(L.eyes || '#2a1608'); Draw.circ(ctx, x + 0.3, ey + 0.2, 1.9); ctx.fillStyle = c('#0a0604'); Draw.circ(ctx, x + 0.3, ey + 0.2, 0.9);
        ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 0.9, ey - 0.5, 0.5);
        ctx.strokeStyle = c('#120a06'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(x - 3.7, ey + 0.3); ctx.quadraticCurveTo(x, ey - 2.9, x + 3.7, ey + 0.1); ctx.stroke();
      }
      ctx.strokeStyle = f ? '#fff' : '#0e0e10'; ctx.lineWidth = 1.7;
      for (const x of [-6.6, 6.6]) { Draw.rr(ctx, x - 5.6, hy0 - 4.8, 11.2, 8.6, 2.2); ctx.stroke(); }
      Draw.line(ctx, -1, hy0 - 1.5, 1, hy0 - 1.5); Draw.line(ctx, -12.2, hy0 - 2, -17, hy0 - 1); Draw.line(ctx, 12.2, hy0 - 2, 17, hy0 - 1);
      if (!f) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.7; Draw.line(ctx, -10, hy0 - 3, -8.4, hy0 - 4); Draw.line(ctx, 3.2, hy0 - 3, 4.8, hy0 - 4); }
    }
    else if (L.glasses) {   // clear-framed glasses
      ctx.strokeStyle = f ? '#fff' : 'rgba(235,240,248,0.95)'; ctx.lineWidth = 1.5; ctx.fillStyle = 'rgba(120,170,255,0.2)';
      for (const x of [-6.6, 6.6]) { Draw.rr(ctx, x - 5.6, hy0 - 4.8, 11.2, 8.6, 2.2); ctx.fill(); ctx.stroke(); }
      Draw.line(ctx, -1, hy0 - 1.5, 1, hy0 - 1.5); Draw.line(ctx, -12.2, hy0 - 2, -17, hy0 - 1); Draw.line(ctx, 12.2, hy0 - 2, 17, hy0 - 1);
      if (!f) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.8; Draw.line(ctx, -10, hy0 - 3, -8, hy0 - 4.2); Draw.line(ctx, 3.2, hy0 - 3, 5.2, hy0 - 4.2); }
    }
    else if (L.realEyes) for (const x of [-6 + ex, 7 + ex]) {   // calm, slightly lowered eyes with lashes
      ctx.fillStyle = c('#f8f0ea'); ctx.beginPath(); ctx.moveTo(x - 3.4, ey + 0.3); ctx.quadraticCurveTo(x, ey - 2.4, x + 3.4, ey + 0.2); ctx.quadraticCurveTo(x, ey + 2, x - 3.4, ey + 0.3); ctx.fill();
      ctx.fillStyle = c('#3a2210'); Draw.circ(ctx, x + 0.4, ey + 0.4, 1.7); ctx.fillStyle = c('#0e0804'); Draw.circ(ctx, x + 0.4, ey + 0.4, 0.8);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 1, ey - 0.3, 0.45);
      ctx.strokeStyle = c('#1e120a'); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x - 3.5, ey + 0.4); ctx.quadraticCurveTo(x, ey - 2.6, x + 3.6, ey + 0.1); ctx.stroke();   // upper lid + lashes
      ctx.strokeStyle = c(tint(L.skin, -0.25)); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x - 3, ey - 2.3); ctx.quadraticCurveTo(x, ey - 4, x + 3, ey - 2.4); ctx.stroke();   // eyelid crease
    }
    else if (!L.calmFace) for (const x of [-6 + ex, 7 + ex]) {
      ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, x, ey, 3.6, 2.6);                       // eye whites (almond shaped)
      ctx.fillStyle = iris; Draw.circ(ctx, x + 0.6, ey + 0.2, 2.1);                         // brown eyes
      ctx.fillStyle = c('#120a06'); Draw.circ(ctx, x + 0.6, ey + 0.2, 1);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 1.2, ey - 0.6, 0.55);
      ctx.strokeStyle = c(tint(L.skin, -0.45)); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(x, ey, 3.6, 2.6, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();   // eyelid line
    }
    if (!L.jupiterFace) {
    ctx.strokeStyle = c(L.brows || tint(L.hair, -0.1)); ctx.lineWidth = L.thickBrows ? 2.6 : 1.8; ctx.lineCap = 'round';   // eyebrows
    if (L.shades) {   // cool black sunglasses
      ctx.fillStyle = c('#0e0e14'); Draw.rr(ctx, -11.5 + ex, ey - 3.6, 10.5, 6.6, 2.4); ctx.fill(); Draw.rr(ctx, 1.5 + ex, ey - 3.6, 10.5, 6.6, 2.4); ctx.fill();
      ctx.strokeStyle = c('#0e0e14'); ctx.lineWidth = 1.4; Draw.line(ctx, -1 + ex, ey - 2, 1.5 + ex, ey - 2); Draw.line(ctx, -11.5 + ex, ey - 2.5, -17, ey - 1.5); Draw.line(ctx, 12 + ex, ey - 2.5, 17.5, ey - 1.5);
      if (!f) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; Draw.poly(ctx, [-9.5 + ex, ey - 2.8, -6.5 + ex, ey - 2.8, -9 + ex, ey + 1]); Draw.poly(ctx, [3.5 + ex, ey - 2.8, 6.5 + ex, ey - 2.8, 4 + ex, ey + 1]); }
      ctx.strokeStyle = c(L.brows || tint(L.hair, -0.1)); ctx.lineWidth = L.thickBrows ? 2.6 : 1.8;
    }
    if (p2) { Draw.line(ctx, -10 + ex, hy0 - 7, -3 + ex, hy0 - 5); Draw.line(ctx, 4 + ex, hy0 - 5, 11 + ex, hy0 - 7); }
    else if (L.archBrows) { ctx.beginPath(); ctx.moveTo(-10 + ex, hy0 - 5); ctx.quadraticCurveTo(-6.5 + ex, hy0 - 8, -2.5 + ex, hy0 - 6); ctx.moveTo(4 + ex, hy0 - 6); ctx.quadraticCurveTo(7.5 + ex, hy0 - 8, 11 + ex, hy0 - 5); ctx.stroke(); }
    else { Draw.line(ctx, -10 + ex, hy0 - 5.6, -3 + ex, hy0 - 6.2); Draw.line(ctx, 4 + ex, hy0 - 6.2, 11 + ex, hy0 - 5.6); }
    ctx.strokeStyle = c(tint(L.skin, -0.3)); ctx.lineWidth = 1.1;                             // nose
    ctx.beginPath(); ctx.moveTo(1 + ex, hy0); ctx.quadraticCurveTo(3 + ex, hy0 + 5, 0 + ex, hy0 + 5.5); ctx.stroke();
    if (L.longNose && !f) { ctx.strokeStyle = 'rgba(150,90,60,0.35)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(1.6 + ex, hy0 - 4); ctx.lineTo(2.4 + ex, hy0 + 4.5); ctx.stroke(); }
    if (L.realEyes && !f) { ctx.fillStyle = 'rgba(150,90,60,0.18)'; ctx.beginPath(); ctx.moveTo(2 + ex, hy0 - 3); ctx.quadraticCurveTo(4.5 + ex, hy0 + 3, 3 + ex, hy0 + 6); ctx.lineTo(1 + ex, hy0 + 5); ctx.fill(); ctx.fillStyle = 'rgba(110,60,40,0.4)'; Draw.ell(ctx, -1 + ex, hy0 + 5.6, 1, 0.6); Draw.ell(ctx, 2.6 + ex, hy0 + 5.6, 1, 0.6); }   // nose shading + nostrils
    if (!f) { ctx.fillStyle = 'rgba(230,120,110,0.18)'; Draw.ell(ctx, -9 + ex, hy0 + 5, 3.5, 2); Draw.ell(ctx, 11 + ex, hy0 + 5, 3.5, 2); }   // cheeks
    ctx.strokeStyle = c(tint(L.skin, -0.5)); ctx.lineWidth = 1.3;                             // closed-mouth smile
    if (L.freckles && !f) { ctx.fillStyle = 'rgba(160,90,60,0.45)'; for (const [x, y] of [[-8, 4], [-6, 5.5], [-9.5, 6], [9, 4], [11, 5.5], [8, 6.2], [-4, 3.5], [5.5, 3.6]]) Draw.circ(ctx, x + ex, hy0 + y, 0.45); }
    if (L.lips && !p2) {   // full lips, calm
      ctx.fillStyle = c(L.lips); ctx.beginPath(); ctx.moveTo(-4 + ex, hy0 + 10); ctx.quadraticCurveTo(-1.5 + ex, hy0 + 8.4, 0.5 + ex, hy0 + 9.2); ctx.quadraticCurveTo(2.5 + ex, hy0 + 8.4, 5 + ex, hy0 + 10); ctx.quadraticCurveTo(0.5 + ex, hy0 + 13.4, -4 + ex, hy0 + 10); ctx.fill();
      ctx.strokeStyle = c(tint(L.lips, -0.35)); ctx.lineWidth = 0.7; Draw.line(ctx, -3.6 + ex, hy0 + 10, 4.6 + ex, hy0 + 10);
    } else if (L.smallMouth && !p2) { ctx.fillStyle = c(tint(L.skin, -0.28)); Draw.ell(ctx, 0.5 + ex, hy0 + 10.5, 2.6, 1.6); ctx.fillStyle = c(tint(L.skin, -0.5)); Draw.ell(ctx, 0.5 + ex, hy0 + 10.3, 1.4, 0.7); }   // small round mouth
    else { ctx.beginPath(); ctx.moveTo(-3.5 + ex, hy0 + 9.5); ctx.quadraticCurveTo(0.5 + ex, hy0 + (p2 ? 9.5 : 11.5), 4.5 + ex, hy0 + 9.5); ctx.stroke(); }
    }
    ctx.restore();
    if (this.lineT > 0 && !this.dying) drawBubble(ctx, bc, this.y - 8, this.line);
  }
}

// hair styles: 'short' (straight), 'mullet' (very curly, long at the back), 'curly'
function drawFriendHair(ctx, L, hy, t, f) {
  if (L.hairStyle === 'spiky') return drawSpikyHair(ctx, L, hy, f);
  if (L.hairStyle === 'oliver') return drawOliverHair(ctx, L, hy, f);
  if (L.hairStyle === 'silas') return drawSilasHair(ctx, L, hy, f);
  if (L.hairStyle === 'crop') return drawCropHair(ctx, L, hy, f);
  if (L.hairStyle === 'quiff') return drawQuiffHair(ctx, L, hy, f);
  if (L.hairStyle === 'fluffy') return drawFluffyHair(ctx, L, hy, f);
  if (L.hairStyle === 'beni') return drawBeniHair(ctx, L, hy, f);
  if (L.hairStyle === 'noah') return drawNoahHair(ctx, L, hy, f);
  if (L.hairStyle === 'james') return drawJamesHair(ctx, L, hy, f);
  if (L.hairStyle === 'benmullet') return drawBenHair(ctx, L, hy, f);
  const H = f ? '#ffffff' : L.hair, D = f ? '#ffffff' : tint(L.hair, -0.35), Hi = f ? '#ffffff' : tint(L.hair, 0.18);
  if (L.hairStyle === 'short') {
    ctx.fillStyle = H; ctx.beginPath(); ctx.arc(0, hy - 2, 20.5, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
    Draw.poly(ctx, [-20, hy - 4, -18, hy + 6, -14, hy - 3]);                                    // sideburn
    Draw.poly(ctx, [-6, hy - 16, 4, hy - 9, 8, hy - 15, 14, hy - 8, 19, hy - 12, 20, hy - 18]);  // spiky fringe
    if (!f && L.texturedHair) {   // texture: little choppy strands and piece-y tips all over (not smooth)
      ctx.save(); ctx.beginPath(); ctx.arc(0, hy - 2, 20.5, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.clip();
      ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const u = (i * 0.618) % 1, v = (i * 0.37 + 0.1) % 1, x = -18 + u * 36, y = hy - 20 + v * 15, a = -0.9 + u * 1.8;
        ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.55)'; ctx.lineWidth = i % 3 ? 0.9 : 1.1;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 2.5, y + 2, x + Math.cos(a) * 4.5, y + 4.2); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = Hi; if (!L.texturedHair) Draw.ell(ctx, -4, hy - 18, 7, 2.2, -0.2); else { ctx.globalAlpha = 0.5; Draw.ell(ctx, -5, hy - 17, 5, 1.4, -0.2); ctx.globalAlpha = 1; }
    return;
  }
  const curls = (pts, r) => { for (const [x, y] of pts) { ctx.fillStyle = D; Draw.circ(ctx, x, y + 1, r); ctx.fillStyle = H; Draw.circ(ctx, x, y, r * 0.86); ctx.strokeStyle = Hi; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.arc(x, y, r * 0.5, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); } };   // a little curl line, not a shiny ball
  const top = [];
  const n = L.hairStyle === 'mullet' ? 11 : 10, R = L.hairStyle === 'mullet' ? 21 : 20;
  ctx.fillStyle = D; ctx.beginPath(); ctx.arc(0, hy - 3, R + 1, Math.PI * 0.98, Math.PI * 2.02); ctx.quadraticCurveTo(10, hy - 10, 0, hy - 12); ctx.quadraticCurveTo(-12, hy - 10, -R - 1, hy - 2); ctx.fill();   // full scalp of hair under the curls
  if (L.hairStyle === 'mullet') { ctx.fillStyle = D; Draw.ell(ctx, -17, hy + 10, 8, 14); }                                                   // hair down the back
  for (let i = 0; i < n; i++) { const a = Math.PI * (1.0 + i / (n - 1)); top.push([Math.cos(a) * R, hy - 3 + Math.sin(a) * R]); }
  if (L.hairStyle === 'mop') {   // a medium curly mop: lots of SMALL curls sitting close to the head
    ctx.fillStyle = D; ctx.beginPath(); ctx.ellipse(0, hy - 7, 21, 15, 0, Math.PI * 0.92, Math.PI * 2.08); ctx.quadraticCurveTo(12, hy - 9, 2, hy - 10); ctx.quadraticCurveTo(-12, hy - 8, -20, hy + 2); ctx.fill();
    ctx.fillStyle = H; ctx.beginPath(); ctx.ellipse(0, hy - 9, 19, 12.5, 0, Math.PI, Math.PI * 2); ctx.fill();
    const pts = [];
    for (let i = 0; i < 13; i++) { const a = Math.PI * (0.94 + i * 1.12 / 12); pts.push([Math.cos(a) * 20, hy - 7 + Math.sin(a) * 15]); }   // the outline curls
    for (const [x, y] of [[-11, hy - 15], [-3, hy - 18], [6, hy - 17], [13, hy - 13], [-7, hy - 10], [3, hy - 11], [10, hy - 9], [-15, hy - 6]]) pts.push([x, y]);   // curls on top
    if (L.mulletBack) {   // the MULLET: long curly hair down the back of the neck
      ctx.fillStyle = D; ctx.beginPath(); ctx.moveTo(-21, hy - 4); ctx.quadraticCurveTo(-27, hy + 14, -20, hy + 26); ctx.lineTo(-8, hy + 24); ctx.quadraticCurveTo(-12, hy + 10, -10, hy + 2); ctx.closePath(); ctx.fill();
      curls([[-22, hy + 4], [-23, hy + 10], [-21, hy + 16], [-18, hy + 21], [-13, hy + 23], [-17, hy + 12], [-15, hy + 18], [-24, hy - 1]], 3.8);
    }
    pts.push([-19, hy + 2], [-18, hy + 6], [19, hy - 2]);   // a little over the ears
    curls(pts, 3.6);
    return;
  }
  if (L.hairStyle === 'mullet') {
    curls([[-19, hy + 4], [-21, hy + 12], [-17, hy + 18], [-22, hy + 20], [-14, hy + 23]], 6);   // the long curly back
    curls(top, 6.2); curls([[-10, hy - 24], [2, hy - 26], [12, hy - 22]], 5.5);
  } else {
    curls([[-19, hy + 2], [-17, hy + 9]], 5);
    curls(top, 5.2); curls([[-8, hy - 22], [4, hy - 23]], 4.6);
  }
}

// Ben's hair: golden-brown curly mop as ONE fluffy mass, a curly fringe, short above the ear, curls down the back
function scallop(ctx, pts, r) {   // a closed shape with a bumpy, curly edge
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1;
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx - nx / l * r, my - ny / l * r, x1, y1);
  }
  ctx.closePath();
}
// curl texture used on BOTH the mullet and the top: small, faint curled marks
function benCurls(ctx, f, L, n, x0, x1, y0, y1, seed) {
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const u = ((i + seed) * 0.618) % 1, v = ((i + seed) * 0.414 + 0.13) % 1, a = (i + seed) * 2.1;
    const x = x0 + u * (x1 - x0), y = y0 + v * (y1 - y0);
    ctx.strokeStyle = f ? '#fff' : L.lightHair ? 'rgba(150,135,110,0.5)' : 'rgba(25,12,4,0.42)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(x, y, 1.5, a, a + Math.PI * 0.9); ctx.stroke();
    ctx.strokeStyle = f ? '#fff' : L.lightHair ? '#ffffff' : L.hair; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x - 0.4, y - 0.5, 1.2, a + 0.3, a + Math.PI * 0.9); ctx.stroke();
  }
}
// the mullet, BEHIND his head: long curls down the back of his neck, showing on both sides
function drawBenBack(ctx, L, hy, f) {
  const D = f ? '#fff' : tint(L.hair, L.lightHair ? -0.14 : -0.4);
  ctx.fillStyle = D; scallop(ctx, [[-16, hy - 4], [-19.5, hy + 4], [-19.5, hy + 13], [-17.5, hy + 21], [-12, hy + 25], [-5, hy + 26], [0, hy + 25], [5, hy + 26], [12, hy + 25], [17.5, hy + 21], [19.5, hy + 13], [19.5, hy + 4], [16, hy - 4]], 2.2); ctx.fill();
  ctx.save(); scallop(ctx, [[-16, hy - 4], [-19.5, hy + 4], [-19.5, hy + 13], [-17.5, hy + 21], [-12, hy + 25], [12, hy + 25], [17.5, hy + 21], [19.5, hy + 13], [19.5, hy + 4], [16, hy - 4]], 2.2); ctx.clip();
  benCurls(ctx, f, L, 20, -20, 20, hy + 2, hy + 26, 3);
  ctx.restore();
}
// the top: the mullet's darker colour and curl texture, flat and styled, with a short curly fringe
function drawBenHair(ctx, L, hy, f) {
  const D = f ? '#fff' : L.lightHair ? L.hair : tint(L.hair, -0.4), DD = f ? '#fff' : tint(L.hair, L.lightHair ? -0.2 : -0.55);
  const P = (arr) => arr.map(([x, y]) => [x, hy + y]);
  // outline: SHARP bumps across the top, then the curly fringe along the forehead
  const top = [];
  const N = L.tightSpikes ? 15 : 13;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI * (1.04 + 0.92 * i / N), r = L.tightSpikes ? (i % 2 ? 22.6 : 20.3) : (i % 2 ? 23.6 : 20.6);   // every other point pokes out = a sharp bump (smaller when tight)
    top.push([Math.cos(a) * r * (L.tightSpikes ? 0.95 : 0.98), hy - 4 + Math.sin(a) * r * (L.tightSpikes ? 0.82 : 0.86)]);
  }
  for (const [x, y] of [[18, 1], [15, -4], [11, -6.5], [6, -7.5], [1, -8], [-4, -7.5], [-9, -6.5], [-13, -5], [-15.5, -3], [-18, 1]]) top.push([x, hy + y]);
  const shape = () => { ctx.beginPath(); top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  ctx.fillStyle = DD; ctx.save(); ctx.translate(0, 0.8); shape(); ctx.fill(); ctx.restore();
  ctx.fillStyle = D; shape(); ctx.fill();
  if (L.strandTex && !f) {   // straight strands running up into each spike + a shine
    ctx.save(); shape(); ctx.clip(); ctx.lineCap = 'round';
    for (let i = 1; i <= N; i += 2) { const [tx, ty] = top[i]; for (const k of [-2.5, 0, 2.5]) { ctx.strokeStyle = k ? 'rgba(130,122,110,0.35)' : 'rgba(255,255,255,0.9)'; ctx.lineWidth = k ? 0.7 : 0.9; ctx.beginPath(); ctx.moveTo(tx * 0.3 + k, hy - 8); ctx.quadraticCurveTo(tx * 0.65 + k * 0.5, hy - 14, tx * 0.97, ty + 2); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; Draw.ell(ctx, -4, hy - 19, 9, 2.4, -0.2); ctx.restore();
  }
  else if (L.smoothHair) { if (!f) { ctx.save(); shape(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; Draw.ell(ctx, -4, hy - 19, 10, 2.8, -0.2); ctx.restore(); } }   // smooth: just a soft shine
  else { ctx.save(); shape(); ctx.clip();
  benCurls(ctx, f, L, 26, -19, 19, hy - 24, hy - 6, 0);
  ctx.restore(); }
  // short hair above both ears
  if (L.longCurls) {   // long curly locks hanging down in front of her shoulders
    for (const k of [-1, 1]) {
      const lk = [[k * 15, -6], [k * 21, -2], [k * 22.5, 8], [k * 21.5, 18], [k * 18, 24], [k * 15, 20], [k * 15.5, 10], [k * 14, 2]].map(([x, y]) => [x, hy + y]);   // compact curls by her cheeks
      ctx.fillStyle = D; scallop(ctx, lk, 1.4); ctx.fill();
      if (!f) { ctx.save(); scallop(ctx, lk, 1.4); ctx.clip(); benCurls(ctx, f, L, 10, k > 0 ? 13 : -23, k > 0 ? 23 : -13, hy - 4, hy + 24, k > 0 ? 7 : 2); ctx.restore(); }
    }
  }
  ctx.fillStyle = L.lightHair && !f ? tint(L.hair, -0.12) : D; ctx.globalAlpha = f ? 1 : 0.5; Draw.ell(ctx, -16.5, hy - 1, 2.6, 5, 0.1); Draw.ell(ctx, 16.5, hy - 1, 2.6, 5, -0.1); ctx.globalAlpha = 1;
}

// a face drawn the same way as the Jupiter Crew heads (CaseOh, Joe Bartolozzi...): bold brows, big bright eyes, soft shading
function drawJupiterFace(ctx, L, hy, f, angry) {
  const c = (col) => (f ? '#ffffff' : col), skin = L.skin;
  if (L.calmFace) return drawCalmFace(ctx, L, hy, f, angry);
  // eyes: bright whites, brown irises, a sparkle
  for (const x of [-6.6, 6.6]) {
    ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, x, hy - 0.5, 4.3, 3.1);
    ctx.fillStyle = c(L.eyes || '#5a3418'); Draw.circ(ctx, x + 0.3, hy - 0.2, 2.4);
    ctx.fillStyle = c('#0e0a08'); Draw.circ(ctx, x + 0.3, hy - 0.2, 1.25);
    ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 1.1, hy - 1.1, 0.75);
    ctx.strokeStyle = c(tint(skin, -0.5)); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(x, hy - 0.5, 4.3, 3.1, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  // bold, thick, dark eyebrows
  const brow = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); Draw.rr(ctx, -4.4, -1.3, 8.8, 2.7, 1.2); ctx.fill(); ctx.restore(); };
  ctx.fillStyle = c(L.brows || '#2e1a0c'); brow(-6.6, hy - 6.4, angry ? 0.22 : 0.05); brow(6.6, hy - 6.4, angry ? -0.22 : -0.05);
  // nose: soft and rounded, with a little shading
  ctx.fillStyle = c(tint(skin, -0.16)); Draw.ell(ctx, 0, hy + 4.4, 3, 2.4);
  ctx.fillStyle = c(tint(skin, -0.32)); Draw.ell(ctx, -1.2, hy + 5.4, 0.8, 0.5); Draw.ell(ctx, 1.2, hy + 5.4, 0.8, 0.5);
  if (!f) { ctx.fillStyle = 'rgba(240,120,110,0.3)'; Draw.ell(ctx, -9.5, hy + 4.5, 3.6, 2.4); Draw.ell(ctx, 9.5, hy + 4.5, 3.6, 2.4); }   // rosy cheeks
  if (L.freckles && !f) { ctx.fillStyle = 'rgba(150,80,50,0.5)'; for (const [x, y] of [[-8, 3.2], [-6, 4.6], [-9.6, 5.2], [-4.4, 3.4], [8, 3.2], [6, 4.6], [9.6, 5.2], [4.4, 3.4]]) Draw.circ(ctx, x, hy + y, 0.5); }
  // full lips, calm (a flat line when he's angry)
  ctx.fillStyle = c(L.lips || '#c87a78');
  if (angry) { Draw.rr(ctx, -4, hy + 10, 8, 1.8, 0.9); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-4.6, hy + 10.2); ctx.quadraticCurveTo(-2, hy + 8.6, 0, hy + 9.4); ctx.quadraticCurveTo(2, hy + 8.6, 4.6, hy + 10.2); ctx.quadraticCurveTo(0, hy + 14, -4.6, hy + 10.2); ctx.fill();
    ctx.strokeStyle = c(tint(L.lips || '#c87a78', -0.35)); ctx.lineWidth = 0.7; Draw.line(ctx, -4.2, hy + 10.2, 4.2, hy + 10.2); }
}

// Jeffery's face (from his photo): calm, relaxed eyes with heavy lids, straight brows, a straight nose
// and a small closed mouth with a tiny smirk.
function drawCalmFace(ctx, L, hy, f, angry) {
  const c = (col) => (f ? '#ffffff' : col), skin = L.skin;
  if (L.grin) {   // Calvin: happy squinty eyes, rosy cheeks and a big closed-mouth grin
    ctx.strokeStyle = c('#2a1a10'); ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (const x of [-6.4, 6.4]) { ctx.beginPath(); ctx.moveTo(x - 3.6, hy + 0.6); ctx.quadraticCurveTo(x, hy - 2.6, x + 3.6, hy + 0.6); ctx.stroke(); }
    ctx.fillStyle = c(L.brows); for (const x of [-6.4, 6.4]) { ctx.save(); ctx.translate(x, hy - 5.2); ctx.rotate(x < 0 ? -0.12 : 0.12); Draw.rr(ctx, -3.8, -0.7, 7.6, 1.4, 0.7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = c(tint(skin, -0.18)); Draw.ell(ctx, 0, hy + 5.4, 2.8, 1.5);
    ctx.fillStyle = c(tint(skin, -0.4)); Draw.ell(ctx, -1.2, hy + 5.9, 0.6, 0.35); Draw.ell(ctx, 1.2, hy + 5.9, 0.6, 0.35);
    if (!f) { ctx.fillStyle = 'rgba(235,100,100,0.38)'; Draw.ell(ctx, -9.4, hy + 5, 3.8, 2.6); Draw.ell(ctx, 9.4, hy + 5, 3.8, 2.6); }   // rosy cheeks
    ctx.fillStyle = c(L.lips); ctx.beginPath(); ctx.moveTo(-6.6, hy + 8.2); ctx.quadraticCurveTo(0, hy + 14.6, 6.8, hy + 7.8); ctx.quadraticCurveTo(0, hy + 12, -6.6, hy + 8.2); ctx.fill();   // big grin (lower lip)
    ctx.strokeStyle = c('#7a2e2e'); ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6.8, hy + 8); ctx.quadraticCurveTo(0, hy + 12.4, 7, hy + 7.6); ctx.stroke();   // the smile line
    ctx.strokeStyle = c(tint(skin, -0.25)); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(-7.4, hy + 8.2, 1.2, 1.2, 2.8); ctx.stroke(); ctx.beginPath(); ctx.arc(7.6, hy + 7.8, 1.2, 0.3, 1.9); ctx.stroke();   // dimples (two separate marks)
    return;
  }
  if (L.jamesFace) {   // JAMES (from his photo): big dark-brown eyes, a straight nose, natural lips, a few freckles
    for (const x of [-6.8, 6.8]) {   // clean almond eyes: everything stays INSIDE the eye shape
      const eye = () => { ctx.beginPath(); ctx.moveTo(x - 4.2, hy + 0.6); ctx.quadraticCurveTo(x, hy - 3.6, x + 4.2, hy + 0.4); ctx.quadraticCurveTo(x, hy + 4, x - 4.2, hy + 0.6); ctx.closePath(); };
      ctx.save(); eye(); ctx.fillStyle = c('#ffffff'); ctx.fill(); ctx.clip();
      ctx.fillStyle = c(L.eyes); Draw.circ(ctx, x + 0.1, hy + 0.4, 2.4);
      ctx.fillStyle = c('#0a0606'); Draw.circ(ctx, x + 0.1, hy + 0.4, 1.25);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 0.8, hy - 0.3, 0.55);
      ctx.restore();
      ctx.strokeStyle = c('#3a2418'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 4.2, hy + 0.6); ctx.quadraticCurveTo(x, hy - 3.6, x + 4.2, hy + 0.4); ctx.stroke();   // thin upper lid line
      if (!f) { ctx.fillStyle = 'rgba(120,70,60,0.14)'; Draw.ell(ctx, x, hy + 3.2, 3.6, 1.1); }
    }
    ctx.fillStyle = c(L.brows); for (const x of [-6.8, 6.8]) { ctx.save(); ctx.translate(x, hy - 4.6); ctx.rotate(x < 0 ? -0.08 : 0.08); Draw.rr(ctx, -4.2, -0.8, 8.4, 1.6, 0.8); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = c(tint(skin, -0.2)); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1, hy + 0.4); ctx.lineTo(-1.4, hy + 5); ctx.stroke();   // straight nose
    ctx.fillStyle = c(tint(skin, -0.08)); Draw.ell(ctx, 0, hy + 5.8, 3.2, 1.9);
    ctx.fillStyle = c(tint(skin, -0.42)); Draw.ell(ctx, -1.6, hy + 6.7, 0.8, 0.5); Draw.ell(ctx, 1.6, hy + 6.7, 0.8, 0.5);
    if (!f) { ctx.fillStyle = 'rgba(160,90,60,0.3)'; for (const [x, y] of [[-3.8, 3.8], [-5.4, 5.2], [3.6, 3.6], [-2.2, 2.8]]) Draw.circ(ctx, x, hy + y, 0.35); }   // a few faint freckles
    ctx.fillStyle = c(L.lips); ctx.beginPath(); ctx.moveTo(-4, hy + 10.2); ctx.quadraticCurveTo(-1.4, hy + 9, 0, hy + 9.6); ctx.quadraticCurveTo(1.4, hy + 9, 4, hy + 10.2); ctx.quadraticCurveTo(0, hy + 10.6, -4, hy + 10.2); ctx.fill();   // upper lip (skin-colored, natural)
    ctx.fillStyle = c(tint(L.lips, 0.08)); ctx.beginPath(); ctx.moveTo(-3.8, hy + 10.4); ctx.quadraticCurveTo(0, hy + 12.6, 3.8, hy + 10.4); ctx.quadraticCurveTo(0, hy + 10.9, -3.8, hy + 10.4); ctx.fill();   // lower lip
    ctx.strokeStyle = c(tint(skin, -0.45)); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-4, hy + 10.4); ctx.quadraticCurveTo(0, hy + 10.9, 4, hy + 10.4); ctx.stroke();   // a plain, closed mouth
    return;
  }
  if (L.noahFace) {   // NOAH (from his photo): thick straight dark brows, dark eyes, a wider nose, full lips, a small mole
    for (const x of [-6.6, 6.6]) {
      ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, x, hy + 0.2, 3.9, 2.5);
      ctx.fillStyle = c(L.eyes); Draw.circ(ctx, x + 0.2, hy + 0.4, 2.1);
      ctx.fillStyle = c('#0a0606'); Draw.circ(ctx, x + 0.2, hy + 0.4, 1.15);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 0.9, hy - 0.3, 0.55);
      ctx.fillStyle = c(tint(skin, -0.06)); ctx.beginPath(); ctx.ellipse(x, hy - 1, 4.5, 2.1, 0, Math.PI, Math.PI * 2); ctx.fill();   // a little hooded
      ctx.strokeStyle = c('#1a0e0a'); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x - 4.1, hy - 0.6); ctx.quadraticCurveTo(x, hy - 1.7, x + 4.1, hy - 0.8); ctx.stroke();
      if (!f) { ctx.fillStyle = 'rgba(110,60,40,0.18)'; Draw.ell(ctx, x, hy + 2.4, 3.6, 1.2); }
    }
    ctx.fillStyle = c(L.brows); for (const x of [-6.8, 6.8]) { ctx.save(); ctx.translate(x, hy - 4.6); ctx.rotate(x < 0 ? -0.05 : 0.05); Draw.rr(ctx, -4.6, -1.2, 9.2, 2.4, 1.1); ctx.fill(); ctx.restore(); }   // THICK straight brows
    ctx.strokeStyle = c(tint(skin, -0.22)); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-0.6, hy + 0.6); ctx.lineTo(-1.2, hy + 4.6); ctx.stroke();
    ctx.fillStyle = c(tint(skin, -0.1)); Draw.ell(ctx, 0, hy + 5.8, 4.2, 2.2);                 // wider nose
    ctx.fillStyle = c(tint(skin, -0.45)); Draw.ell(ctx, -2, hy + 6.8, 0.95, 0.55); Draw.ell(ctx, 2, hy + 6.8, 0.95, 0.55);
    ctx.fillStyle = c(tint(L.lips, -0.1)); ctx.beginPath(); ctx.moveTo(-4.4, hy + 10); ctx.quadraticCurveTo(-1.5, hy + 8.4, 0, hy + 9.2); ctx.quadraticCurveTo(1.5, hy + 8.4, 4.4, hy + 10); ctx.quadraticCurveTo(0, hy + 10.6, -4.4, hy + 10); ctx.fill();   // upper lip (cupid's bow)
    ctx.fillStyle = c(L.lips); ctx.beginPath(); ctx.moveTo(-4.2, hy + 10.2); ctx.quadraticCurveTo(0, hy + 13.6, 4.2, hy + 10.2); ctx.quadraticCurveTo(0, hy + 10.8, -4.2, hy + 10.2); ctx.fill();   // full lower lip
    ctx.strokeStyle = c(tint(L.lips, -0.4)); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-4.4, hy + 10.2); ctx.quadraticCurveTo(0, hy + 10.7, 4.4, hy + 10.2); ctx.stroke();
    ctx.fillStyle = c('#3a2218'); Draw.circ(ctx, -7.6, hy + 5.4, 0.6);   // the little mole on his cheek, near his nose
    return;
  }
  if (L.beniFace) {   // BENI (from his photo): sleepy heavy-lidded eyes looking a little DOWN, soft straight brows, a rounded nose
    for (const x of [-6.6, 6.6]) {
      if (!f) { ctx.fillStyle = 'rgba(150,90,80,0.16)'; Draw.ell(ctx, x, hy + 2.2, 3.8, 1.5); }   // soft shadow under the eyes
      ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, x, hy + 0.2, 3.8, 2.4);
      ctx.fillStyle = c(L.eyes); Draw.circ(ctx, x + 0.3, hy + 0.6, 2);          // looking a little down
      ctx.fillStyle = c('#120a06'); Draw.circ(ctx, x + 0.3, hy + 0.6, 1.05);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 1, hy - 0.1, 0.5);
      ctx.fillStyle = c(tint(skin, -0.05)); ctx.beginPath(); ctx.ellipse(x, hy - 0.9, 4.4, 2.2, 0, Math.PI, Math.PI * 2); ctx.fill();   // relaxed upper lid (a little sleepy)
      ctx.strokeStyle = c('#2a160c'); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(x - 4, hy - 0.5); ctx.quadraticCurveTo(x, hy - 1.5, x + 4, hy - 0.7); ctx.stroke();   // thick dark lashes
      ctx.strokeStyle = c(tint(skin, -0.18)); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(x, hy - 1.6, 3.6, 1, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();   // lid crease
    }
    ctx.fillStyle = c(L.brows); for (const x of [-6.6, 6.6]) { ctx.save(); ctx.translate(x, hy - 4.4); ctx.rotate(x < 0 ? -0.06 : 0.06); ctx.beginPath(); ctx.moveTo(-4.2, 0.6); ctx.quadraticCurveTo(0, -1.4, 4.2, 0.2); ctx.lineTo(4, 1.2); ctx.quadraticCurveTo(0, -0.2, -4.2, 1.6); ctx.closePath(); ctx.fill(); ctx.restore(); }   // soft brows
    ctx.strokeStyle = c(tint(skin, -0.2)); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-0.4, hy + 0.8); ctx.quadraticCurveTo(-1.2, hy + 4, -2.4, hy + 5.6); ctx.stroke();   // nose bridge
    ctx.fillStyle = c(tint(skin, -0.12)); Draw.ell(ctx, 0, hy + 6, 3.4, 1.9);                    // round nose tip
    if (!f) { ctx.fillStyle = 'rgba(225,120,110,0.25)'; Draw.ell(ctx, 0.2, hy + 5.6, 2.2, 1.2); }   // a bit pink
    ctx.fillStyle = c(tint(skin, -0.42)); Draw.ell(ctx, -1.5, hy + 6.8, 0.75, 0.42); Draw.ell(ctx, 1.5, hy + 6.8, 0.75, 0.42);   // nostrils
    if (!f) { ctx.fillStyle = 'rgba(230,130,120,0.2)'; Draw.ell(ctx, -9.4, hy + 5, 3.4, 2.2); Draw.ell(ctx, 9.4, hy + 5, 3.4, 2.2); }   // warm cheeks
    ctx.fillStyle = c(tint(L.lips, -0.08)); ctx.beginPath(); ctx.moveTo(-3.8, hy + 9.9); ctx.quadraticCurveTo(0, hy + 9.1, 3.8, hy + 9.9); ctx.quadraticCurveTo(0, hy + 10.3, -3.8, hy + 9.9); ctx.fill();   // upper lip
    ctx.fillStyle = c(L.lips); ctx.beginPath(); ctx.moveTo(-3.6, hy + 10.1); ctx.quadraticCurveTo(0, hy + 12.8, 3.6, hy + 10.1); ctx.quadraticCurveTo(0, hy + 10.6, -3.6, hy + 10.1); ctx.fill();   // fuller lower lip
    ctx.strokeStyle = c(tint(L.lips, -0.35)); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-3.8, hy + 10.1); ctx.quadraticCurveTo(0, hy + 10.5, 3.8, hy + 10.1); ctx.stroke();   // closed, neutral mouth
    if (!f) { ctx.fillStyle = 'rgba(150,90,80,0.15)'; Draw.ell(ctx, 0, hy + 13.6, 2.2, 0.8); }   // little chin shadow
    return;
  }
  const B = L.brightEyes;   // Besoo: brighter, more open eyes
  for (const x of [-6.4, 6.4]) {
    ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, x, hy, 3.9, B ? 2.8 : 2.2);
    ctx.fillStyle = c(L.eyes); Draw.circ(ctx, x + 0.2, hy + 0.2, B ? 2.2 : 1.9);
    if (B && !f) { ctx.fillStyle = 'rgba(255,220,150,0.45)'; Draw.circ(ctx, x + 0.2, hy + 0.9, 1.4); }   // warm glow in the iris
    ctx.fillStyle = c('#120a06'); Draw.circ(ctx, x + 0.2, hy + 0.2, B ? 1.05 : 1);
    ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + 0.9, hy - (B ? 0.8 : 0.4), B ? 0.75 : 0.5); if (B) Draw.circ(ctx, x - 0.6, hy + 0.9, 0.35);
    ctx.fillStyle = c(tint(skin, -0.06)); ctx.beginPath(); ctx.ellipse(x, hy - (B ? 1.3 : 0.2), 4.3, B ? 2.2 : 2.6, 0, Math.PI, Math.PI * 2); ctx.fill();   // upper lid (heavy = relaxed; Besoo's lifts more)
    ctx.strokeStyle = c(tint(skin, -0.55)); ctx.lineWidth = 0.9; Draw.line(ctx, x - 4, hy - (B ? 1.2 : 0.1), x + 4, hy - (B ? 1.5 : 0.4));   // lash line
    ctx.strokeStyle = c(tint(skin, -0.2)); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(x, hy + 1.6, 3.2, 1, 0, 0.2, Math.PI - 0.2); ctx.stroke();   // under-eye
  }
  ctx.fillStyle = c(L.brows); for (const x of [-6.4, 6.4]) { ctx.save(); ctx.translate(x, hy - 4.6); ctx.rotate(angry ? (x < 0 ? 0.25 : -0.25) : (x < 0 ? -0.04 : 0.04)); Draw.rr(ctx, -4, -0.8, 8, 1.6, 0.8); ctx.fill(); ctx.restore(); }   // straight brows
  ctx.strokeStyle = c(tint(skin, -0.25)); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-0.6, hy + 0.5); ctx.lineTo(-1, hy + 5.4); ctx.stroke();   // straight nose
  ctx.fillStyle = c(tint(skin, -0.18)); Draw.ell(ctx, 0, hy + 6, 2.6, 1.3);
  ctx.fillStyle = c(tint(skin, -0.4)); Draw.ell(ctx, -1.2, hy + 6.4, 0.6, 0.35); Draw.ell(ctx, 1.2, hy + 6.4, 0.6, 0.35);
  if (!f) { ctx.fillStyle = 'rgba(230,130,120,0.16)'; Draw.ell(ctx, -9, hy + 5, 3, 2); Draw.ell(ctx, 9, hy + 5, 3, 2); }
  ctx.fillStyle = c(L.lips); ctx.beginPath(); ctx.moveTo(-3.6, hy + 10); ctx.quadraticCurveTo(0, hy + 9.2, 3.8, hy + 9.6); ctx.quadraticCurveTo(0, hy + 11.6, -3.6, hy + 10); ctx.fill();   // small closed mouth
  ctx.strokeStyle = c(tint(L.lips, -0.4)); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-3.6, hy + 10); ctx.quadraticCurveTo(0, hy + 10.2, angry ? 3.4 : 3.9, angry ? hy + 10.4 : hy + 9.5); ctx.stroke();   // a tiny smirk
}

// Oliver's hair: full and thick like Ben's, but STRAIGHT, white-blond and SPIKED UP, with smooth strands and a shine
function drawSpikyHair(ctx, L, hy, f) {
  const H = f ? '#fff' : L.hair, D = f ? '#fff' : tint(L.hair, -0.22), DD = f ? '#fff' : tint(L.hair, -0.4);
  const top = [];
  const N = 13;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI * (1.03 + 0.94 * i / N), up = Math.sin(Math.PI * i / N);            // taller spikes in the middle
    const r = i % 2 ? 24 + up * 5 : 20.5 + up * 1.5;                                          // every other point = a spike
    top.push([Math.cos(a) * r * 0.98 + (i % 2 ? Math.cos(a) * 1.5 : 0), hy - 4 + Math.sin(a) * r * 0.9]);
  }
  for (const [x, y] of [[18.5, 0], [15, -5], [11, -7.5], [6, -8.5], [1, -9], [-4, -8.5], [-9, -7.5], [-13, -6], [-16, -3], [-18.5, 0]]) top.push([x, hy + y]);   // clean edge on the forehead
  const shape = () => { ctx.beginPath(); top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  ctx.fillStyle = DD; ctx.save(); ctx.translate(0.5, 0.9); shape(); ctx.fill(); ctx.restore();
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 32, 0, hy - 6, [tint(L.hair, 0.12), L.hair, D]); shape(); ctx.fill();
  if (!f) {   // straight strands sweeping up into each spike, plus a shine
    ctx.save(); shape(); ctx.clip();
    ctx.lineCap = 'round';
    for (let i = 1; i <= N; i += 2) {
      const [tx, ty] = top[i];
      for (const k of [-3, 0, 3]) { ctx.strokeStyle = k ? 'rgba(150,140,125,0.35)' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = k ? 0.8 : 1; ctx.beginPath(); ctx.moveTo(tx * 0.35 + k, hy - 8); ctx.quadraticCurveTo(tx * 0.7 + k * 0.6, hy - 14, tx, ty + 1.5); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; Draw.ell(ctx, -4, hy - 19, 9, 2.6, -0.25);
    ctx.restore();
  }
  ctx.fillStyle = D; ctx.globalAlpha = f ? 1 : 0.45; Draw.ell(ctx, -16.5, hy - 1, 2.2, 4.6); Draw.ell(ctx, 16.5, hy - 1, 2.2, 4.6); ctx.globalAlpha = 1;   // neat sides
}

// a boxing glove ON the hand: the white cuff sits at the wrist and the mitt covers the fist, pointing along the arm
function drawGlove(ctx, x, y, ang, f) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2);   // after this, +y points away from the elbow
  ctx.fillStyle = f ? '#fff' : '#f2f2f2'; Draw.rr(ctx, -5.4, -6.5, 10.8, 5, 1.8); ctx.fill();                                    // white cuff at the wrist
  ctx.fillStyle = f ? '#fff' : shade(ctx, -2, 1, 10, '#ff7060', '#d42028', '#701018'); Draw.rr(ctx, -7, -2.5, 14, 13, 6); ctx.fill();   // the mitt over the fist
  ctx.fillStyle = f ? '#fff' : '#b8161e'; Draw.rr(ctx, 4.2, -1, 4.4, 7.5, 2.2); ctx.fill();                                        // thumb
  if (!f) { ctx.strokeStyle = 'rgba(80,0,0,0.45)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-4.5, 6.5); ctx.quadraticCurveTo(0, 8, 4, 6.5); ctx.stroke();   // knuckle line
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.6; for (const k of [-2, 0, 2]) Draw.line(ctx, k - 0.8, -1.5, k + 0.8, 0);   // laces
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; Draw.ell(ctx, -3, 2, 1.4, 3, 0.2); }
  ctx.restore();
}

// Oliver's own hair: white, swept UP and FORWARD in layered pointy locks, with fine straight strands (no curls)
function drawOliverHair(ctx, L, hy, f) {
  const H = f ? '#fff' : L.hair, M = f ? '#fff' : tint(L.hair, -0.1), D = f ? '#fff' : tint(L.hair, -0.24), DD = f ? '#fff' : tint(L.hair, -0.38);
  // short neat base over the scalp and sides
  ctx.fillStyle = D; ctx.beginPath(); ctx.arc(0, hy - 3, 19.4, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(12, hy - 9, 0, hy - 9.5); ctx.quadraticCurveTo(-12, hy - 9, -19.3, hy - 1); ctx.fill();
  ctx.globalAlpha = f ? 1 : 0.5; Draw.ell(ctx, -16.6, hy - 1, 2.2, 4.6); Draw.ell(ctx, 16.6, hy - 1, 2.2, 4.6); ctx.globalAlpha = 1;
  // one lock: a tapered blade of hair from its root (x, y) to a sharp tip, with strands inside
  const lock = (x, y, ang, len, wid, col, strands) => {
    ctx.save(); ctx.translate(x, hy + y); ctx.rotate(ang);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -wid); ctx.quadraticCurveTo(len * 0.55, -wid * 0.9, len, 0); ctx.quadraticCurveTo(len * 0.5, wid * 1.1, 0, wid); ctx.closePath(); ctx.fill();
    if (strands && !f) {
      ctx.lineCap = 'round';
      for (const k of [-0.55, 0, 0.55]) { ctx.strokeStyle = 'rgba(120,112,100,0.42)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(1, k * wid); ctx.quadraticCurveTo(len * 0.5, k * wid * 0.8, len * 0.92, k * wid * 0.15); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(2, -wid * 0.3); ctx.quadraticCurveTo(len * 0.45, -wid * 0.45, len * 0.75, -wid * 0.12); ctx.stroke();   // shine
    }
    ctx.restore();
  };
  // back layer (darker), then middle, then front locks: everything sweeps up and toward his face
  const up = -Math.PI / 2;
  const sw = 0.32;   // everything leans forward a little (styled, not an explosion)
  for (const [x, y, a, len, w] of [[-16, -7, up - 0.6, 8, 4.4], [-10, -12, up - 0.3, 9.5, 4.6], [-3, -14, up - 0.05, 10, 4.6], [4, -14, up + 0.2, 10, 4.6], [11, -11, up + 0.45, 9, 4.4], [16, -6, up + 0.75, 7.5, 4]]) lock(x, y, a + sw, len, w, DD, false);
  for (const [x, y, a, len, w] of [[-17, -4, up - 0.7, 8, 4.4], [-12, -9, up - 0.4, 10, 4.8], [-5, -11, up - 0.15, 11, 5], [2, -11, up + 0.1, 11.5, 5], [9, -9, up + 0.35, 10.5, 4.8], [15, -5, up + 0.65, 9, 4.4]]) lock(x, y, a + sw, len, w, M, true);
  for (const [x, y, a, len, w] of [[-9, -7, up - 0.25, 9, 4.6], [-1, -8, up + 0.05, 10, 4.8], [7, -7, up + 0.3, 9.5, 4.6], [13.5, -4, up + 0.6, 7.5, 4]]) lock(x, y, a + sw, len, w, H, true);
  // a neat hairline over the forehead
  ctx.fillStyle = H; ctx.beginPath(); ctx.moveTo(-17, hy - 2); ctx.quadraticCurveTo(-10, hy - 11, 0, hy - 10.5); ctx.quadraticCurveTo(11, hy - 11, 17.5, hy - 3); ctx.quadraticCurveTo(10, hy - 7.5, 0, hy - 7.6); ctx.quadraticCurveTo(-10, hy - 7.5, -17, hy - 2); ctx.fill();
}

// Silas's hair: thick, dark, messy and wavy, with a heavy fringe falling over his forehead and strands sticking up
function drawSilasHair(ctx, L, hy, f) {
  const H = f ? '#fff' : L.hair, D = f ? '#fff' : tint(L.hair, -0.35);
  // outline: a messy bumpy top, sides over the top of the ears, and wavy locks hanging over the forehead
  const top = [];
  for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.0 + i / 14), r = i % 2 ? 21.6 : 19.6; top.push([Math.cos(a) * r * 0.93, hy - 4 + Math.sin(a) * r * 0.98 + (i % 3 === 0 ? 1 : 0)]); }
  const fringe = L.midPart   // Besoo: his wavy fringe with a small dip in the middle (a slight middle part)
    ? [[18, 3], [17.5, -2], [16.5, -8], [14.5, -6.5], [12, -9.5], [9, -7], [6, -9.2], [3.2, -7.6], [1.2, -9.4], [0, -10.8], [-1.2, -9.4], [-3.2, -7.6], [-6, -9.2], [-9, -7], [-12, -9.5], [-15, -7], [-16.5, -9], [-17.5, -2], [-18, 3]]
    : L.bangs   // Jeffery: fuller, longer bangs swept to one side, down to his eyebrows
    ? [[19, 5], [18.8, -1], [17.4, -3.5], [14.6, -2.6], [11.8, -4.6], [8.8, -3], [5.8, -5], [2.6, -4], [-0.6, -6], [-3.8, -5.4], [-7, -7.4], [-10.2, -6.8], [-13.2, -8.6], [-16, -7.2], [-18, -3], [-19, 5]]
    : [[18, 3], [17.5, -2], [16.5, -8], [14.5, -6.5], [12, -9.5], [9, -7], [6, -10], [3, -7.5], [0, -10.5], [-3, -8], [-6, -10.5], [-9, -7.5], [-12, -10], [-15, -7], [-16.5, -9], [-17.5, -2], [-18, 3]];
  const pts = [...top, ...fringe.map(([x, y]) => [x, hy + y])];
  const shape = () => { ctx.beginPath(); pts.forEach(([x, y], i) => { if (!i) ctx.moveTo(x, y); else { const [px, py] = pts[i - 1]; ctx.quadraticCurveTo((px + x) / 2 + (i % 2 ? 1 : -1) * 0.8, (py + y) / 2 + (i % 2 ? -0.8 : 0.8), x, y); } }); ctx.closePath(); };
  hairBase(ctx, L, hy, f, D);   // the hair sits right on his scalp (no gap)
  ctx.fillStyle = D; ctx.save(); ctx.translate(0.5, 1); shape(); ctx.fill(); ctx.restore();
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 28, 0, hy - 4, [tint(L.hair, 0.15), L.hair, tint(L.hair, -0.1)]); shape(); ctx.fill();
  if (!f) {
    ctx.save(); shape(); ctx.clip(); ctx.lineCap = 'round';
    if (L.midPart) {   // Besoo: a small, slight middle part (his hair stays wavy)
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0.4, hy - 22); ctx.quadraticCurveTo(-0.3, hy - 16, 0, hy - 11.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(1.2, hy - 22); ctx.quadraticCurveTo(0.6, hy - 16, 0.9, hy - 12); ctx.stroke();
    }
    if (L.bangs) {   // Jeffery: straight, chunky locks sweeping across to one side, with light streaks
      for (let i = 0; i < 16; i++) {
        const x = -20 + i * 2.7;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,225,180,0.28)' : 'rgba(0,0,0,0.26)'; ctx.lineWidth = i % 3 === 0 ? 1.2 : 0.7;
        ctx.beginPath(); ctx.moveTo(x * 0.5 + 4, hy - 26); ctx.quadraticCurveTo(x * 0.8 + 2, hy - 16, x - 3.5, hy - 4); ctx.stroke();
      }
      ctx.restore(); return;
    }
    for (let i = 0; i < 12; i++) {   // soft wavy strands flowing down into the fringe locks
      const x = -16 + i * 3, w = ((i * 5) % 3) - 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(x * 0.55, hy - 25); ctx.bezierCurveTo(x * 0.75 + w * 2.5, hy - 19, x - w * 2.5, hy - 14, x + w, hy - 8); ctx.stroke();
    }
    ctx.restore();
  }
}

// shoulder-length black hair with a side part, framing the face
// shared: neat short base + sides for the styles below
function hairBase(ctx, L, hy, f, D) {
  ctx.fillStyle = D; ctx.beginPath(); ctx.arc(0, hy - 3, 19.5, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(12, hy - 9, 0, hy - 9.5); ctx.quadraticCurveTo(-12, hy - 9, -19.4, hy - 1); ctx.fill();
  ctx.globalAlpha = f ? 1 : 0.5; Draw.ell(ctx, -16.6, hy - 1, 2.2, 4.6); Draw.ell(ctx, 16.6, hy - 1, 2.2, 4.6); ctx.globalAlpha = 1;
}
const strandLines = (ctx, f, pts) => { if (f) return; ctx.lineCap = 'round'; for (const [x0, y0, x1, y1, x2, y2, light] of pts) { ctx.strokeStyle = light ? 'rgba(255,255,255,0.9)' : 'rgba(125,118,106,0.4)'; ctx.lineWidth = light ? 0.9 : 0.7; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x1, y1, x2, y2); ctx.stroke(); } };
// B: TEXTURED CROP - short and piece-y, with a messy fringe falling forward onto the forehead
function drawCropHair(ctx, L, hy, f) {
  if (L.spikyFringe) return drawStyledCrop(ctx, L, hy, f);
  const H = f ? '#fff' : L.hair, D = f ? '#fff' : tint(L.hair, -0.22);
  hairBase(ctx, L, hy, f, D);
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 26, 0, hy - 4, [H, tint(L.hair, -0.08)]);
  ctx.beginPath(); ctx.moveTo(-19, hy - 2); ctx.quadraticCurveTo(-21, hy - 22, 0, hy - 25); ctx.quadraticCurveTo(21, hy - 23, 19.5, hy - 3);
  for (const [x, y] of [[16, -5], [14, -2], [11, -6], [8, -1.5], [5, -6], [2, -2], [-1, -6.5], [-4, -2.5], [-7, -6.5], [-10, -3], [-13, -6.5], [-16, -3]]) ctx.lineTo(x, hy + y);   // piece-y fringe
  ctx.closePath(); ctx.fill();
  const pts = []; for (let i = 0; i < 12; i++) { const x = -15 + i * 2.8; pts.push([x - 2, hy - 22 + Math.abs(x) * 0.2, x, hy - 14, x + 1.5, hy - 4 - (i % 2) * 2.5, i % 3 === 0]); }
  strandLines(ctx, f, pts);
  if (!f) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; Draw.ell(ctx, -3, hy - 19, 9, 2.2, -0.15); }
}
// a STYLED textured crop: neat short sides, textured top with a little lift, and a spiky fringe lying on the forehead
function drawStyledCrop(ctx, L, hy, f) {
  const H = f ? '#fff' : L.hair, D = f ? '#fff' : tint(L.hair, -0.3), Hi = f ? '#fff' : tint(L.hair, 0.5);
  hairBase(ctx, L, hy, f, D);
  const pts = [[-19.5, -2], [-20.5, -11], [-17, -19], [-10, -24.5], [-2, -26.5], [6, -26], [13, -22.5], [18, -16], [20, -8], [19.5, -2]];
  const fringe = [[17.5, -8], [15.5, -5.5], [13.5, -10], [11, -6], [9, -10.5], [6, -6.5], [4, -11], [1, -7], [-1, -11], [-4, -7], [-6, -10.5], [-9, -6.5], [-11, -10], [-14, -6.5], [-16.5, -9]];   // sharp locks pointing down
  const all = [...pts, ...fringe].map(([x, y]) => [x, hy + y]);
  const shape = () => { ctx.beginPath(); all.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  ctx.fillStyle = f ? '#fff' : tint(L.hair, -0.45); ctx.save(); ctx.translate(0.4, 0.9); shape(); ctx.fill(); ctx.restore();
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 27, 0, hy, [tint(L.hair, 0.15), L.hair, tint(L.hair, -0.08)]); shape(); ctx.fill();
  if (!f) {
    ctx.save(); shape(); ctx.clip(); ctx.lineCap = 'round';
    for (let i = 0; i < 15; i += 1) {   // textured strands: from the crown, forward and down into each spiky lock
      const k = i / 14, tx = 16 - k * 32, sx = tx * 0.45 + 2;
      ctx.strokeStyle = i % 3 === 1 ? 'rgba(170,130,100,0.55)' : 'rgba(0,0,0,0.38)'; ctx.lineWidth = i % 3 === 1 ? 0.9 : 0.7;
      ctx.beginPath(); ctx.moveTo(sx + (i % 4) * 1.2 - 2, hy - 24 + (i % 3)); ctx.quadraticCurveTo(tx * 0.8 + 1.5, hy - 16, tx, hy - (i % 2 ? 6 : 10)); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(170,130,100,0.28)'; Draw.ell(ctx, 1, hy - 21, 9, 2.2, -0.1);   // a styled shine
    ctx.restore();
  }
}

// C: QUIFF - swept up and back into a tall styled front
function drawQuiffHair(ctx, L, hy, f) {
  const H = f ? '#fff' : L.hair, D = f ? '#fff' : tint(L.hair, -0.22), DD = f ? '#fff' : tint(L.hair, -0.36);
  hairBase(ctx, L, hy, f, D);
  ctx.fillStyle = DD; ctx.beginPath(); ctx.moveTo(-18, hy - 4); ctx.quadraticCurveTo(-18, hy - 22, -2, hy - 25); ctx.quadraticCurveTo(12, hy - 33, 20, hy - 26); ctx.quadraticCurveTo(22, hy - 16, 17, hy - 9); ctx.quadraticCurveTo(6, hy - 11, -6, hy - 9); ctx.quadraticCurveTo(-14, hy - 8, -18, hy - 4); ctx.fill();
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 32, 0, hy - 8, [H, tint(L.hair, -0.06)]);
  ctx.beginPath(); ctx.moveTo(-18, hy - 5); ctx.quadraticCurveTo(-17, hy - 21, -1, hy - 24); ctx.quadraticCurveTo(11, hy - 31.5, 19, hy - 25.5); ctx.quadraticCurveTo(21, hy - 16, 15.5, hy - 10); ctx.quadraticCurveTo(5, hy - 12.5, -6, hy - 10); ctx.quadraticCurveTo(-13, hy - 9, -18, hy - 5); ctx.fill();
  const pts = []; for (let i = 0; i < 9; i++) { const k = i / 8; pts.push([-16 + k * 4, hy - 7 - k * 2, -4 + k * 10, hy - 18 - k * 6, 8 + k * 10, hy - 22 - k * 5, i % 3 === 1]); }
  strandLines(ctx, f, pts);
  if (!f) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; Draw.ell(ctx, 6, hy - 26, 7, 1.8, -0.35); }
}
// D: FLUFFY MESSY - soft, tousled and full on top, with wispy bits (like the photo)
function drawFluffyHair(ctx, L, hy, f) {
  const H = f ? '#fff' : L.hair, D = f ? '#fff' : tint(L.hair, -0.2), DD = f ? '#fff' : tint(L.hair, -0.34);
  hairBase(ctx, L, hy, f, D);
  const blob = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => { const [nx, ny] = pts[(i + 1) % pts.length]; if (!i) ctx.moveTo(x, hy + y); ctx.quadraticCurveTo(x + (nx - x) * 0.5 + (ny - y) * 0.25, hy + y + (ny - y) * 0.5 - (nx - x) * 0.25, nx, hy + ny); }); ctx.fill(); };
  const out = [[-19, -3], [-20, -12], [-16, -20], [-9, -25], [-1, -27], [7, -26], [14, -22], [19, -15], [20, -6], [16, -7], [12, -9], [7, -7], [2, -9.5], [-3, -7.5], [-8, -9], [-13, -6.5]];
  ctx.save(); ctx.translate(0.5, 0.9); blob(out, DD); ctx.restore(); blob(out, f ? '#fff' : lin(ctx, 0, hy - 27, 0, hy - 6, [H, tint(L.hair, -0.07)]));
  if (!f) {
    ctx.strokeStyle = H; ctx.lineWidth = 0.9; ctx.lineCap = 'round';   // wispy bits sticking out
    for (const [x, y, dx, dy] of [[-12, -23, -3, -3], [-3, -26.5, -1, -4], [6, -26, 2, -4], [13, -22.5, 3, -3], [18, -15, 4, -1.5], [-18, -14, -4, -1]]) { ctx.beginPath(); ctx.moveTo(x, hy + y); ctx.quadraticCurveTo(x + dx * 0.4, hy + y + dy, x + dx, hy + y + dy * 0.7); ctx.stroke(); }
    const pts = []; for (let i = 0; i < 14; i++) { const x = -16 + i * 2.5; pts.push([x - 1.5, hy - 23 + Math.abs(x) * 0.25, x + 1, hy - 16, x - 0.5, hy - 9, i % 3 === 0]); }
    strandLines(ctx, f, pts);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; Draw.ell(ctx, -4, hy - 21, 8, 2.3, -0.2);
  }
}

// Beni's hair: thick medium-brown hair, short faded sides, and LONG fluffy bangs that fall all the way
// down to his eyebrows (a little longer on one side), with lighter tips on top
// Noah's hair (from his photos): thick BLACK hair, messy and spiky on top, with pointy pieces falling down onto his
// forehead (uneven, stopping above his eyebrows), and a short clean FADE on the sides and back (skin shows by the ears).
function drawJamesHair(ctx, L, hy, f) {
  // From his photo: medium-brown hair, NOT puffy: it sits close on top and is styled forward and a little to the
  // side, with straight bangs down to his eyebrows and sides that cover the top of his ears.
  const H = f ? '#fff' : L.hair;
  const top = () => {
    ctx.beginPath();
    ctx.moveTo(-17.4, hy + 3);                                     // side hair over the top of the ear
    ctx.quadraticCurveTo(-20.4, hy + 1, -20.6, hy - 6);
    for (let i = 1; i <= 14; i++) {   // a close, smooth rounded top (only small soft tufts)
      const a0 = Math.PI + Math.PI * (i - 1) / 14, a1 = Math.PI + Math.PI * i / 14, am = (a0 + a1) / 2, bump = [0.7, 0.3, 0.8, 0.4][i % 4];
      ctx.quadraticCurveTo(Math.cos(am) * (20.6 + bump), hy - 6 + Math.sin(am) * (21 + bump), Math.cos(a1) * 20.6, hy - 6 + Math.sin(a1) * 21);
    }
    ctx.quadraticCurveTo(20.4, hy + 1, 17.4, hy + 3);
    ctx.quadraticCurveTo(17, hy - 1, 16.2, hy - 4.6);
    // the bangs (right to left): straight pieces swept a little to one side, longest on our left, down to his brows
    for (const [cx, cy, x, y] of [[14.4, hy - 3.6, 12.2, hy - 6.6], [10.6, hy - 2.8, 8.2, hy - 6], [6.6, hy - 2, 4, hy - 5.6],
      [2.4, hy - 1.4, -0.4, hy - 5.2], [-2, hy - 0.8, -4.8, hy - 4.8], [-6.4, hy - 0.2, -9.2, hy - 4.4], [-10.8, hy + 0.4, -13.6, hy - 3.8], [-15, hy + 1, -16.6, hy - 2]]) ctx.quadraticCurveTo(cx, cy, x, y);
    ctx.quadraticCurveTo(-17, hy + 0.6, -17.4, hy + 3);
    ctx.closePath();
  };
  ctx.fillStyle = f ? '#fff' : tint(H, -0.45); ctx.save(); ctx.translate(0.5, 1); top(); ctx.fill(); ctx.restore();
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 28, 0, hy - 2, [tint(H, 0.22), H, tint(H, -0.15)]); top(); ctx.fill();
  if (!f) {
    ctx.save(); top(); ctx.clip();
    ctx.strokeStyle = 'rgba(60,34,18,0.42)'; ctx.lineWidth = 0.75; ctx.lineCap = 'round';   // strands combed forward and swept a little to the side
    for (const [x0, y0, cx, cy, x1, y1] of [[-18, -18, -19.6, -9, -17.6, 0], [-12, -24, -14.4, -13, -14.4, -3.4], [-6, -26.4, -8.6, -15, -10, -4.4], [0, -27, -2.6, -16, -4.8, -4.8], [6, -26.4, 3.8, -15, 0.6, -5.2], [12, -24, 10, -13, 6.4, -5.6], [17, -19, 15.6, -10, 12.2, -6.2], [19, -12, 19.6, -5, 18.4, 0]]) {
      ctx.beginPath(); ctx.moveTo(x0, hy + y0); ctx.quadraticCurveTo(cx, hy + cy, x1, hy + y1); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(200,150,105,0.3)'; ctx.lineWidth = 0.7;
    for (const [x0, y0, cx, cy, x1, y1] of [[-8, -25, -10, -18, -11, -10], [-2, -27, -4, -19, -6, -11], [4, -26.6, 2, -19, -0.6, -11]]) {
      ctx.beginPath(); ctx.moveTo(x0, hy + y0); ctx.quadraticCurveTo(cx, hy + cy, x1, hy + y1); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(230,190,150,0.2)'; Draw.ell(ctx, -3, hy - 23, 9, 2, -0.15);
    ctx.restore();
  }
}
function drawNoahHair(ctx, L, hy, f) {
  // Like Beni's: hair that lies DOWN on a curved top (not spiky), combed forward into a messy fringe of soft pieces
  // that fall onto his forehead (down to just above the brows). Black. Short fade on the sides by the ears.
  const H = f ? '#fff' : L.hair;
  if (!f) {   // short faded sides by the ears
    for (const s of [-1, 1]) {
      ctx.fillStyle = lin(ctx, 0, hy - 6, 0, hy + 3, ['rgba(20,16,16,0.8)', 'rgba(20,16,16,0.08)']);
      ctx.beginPath(); ctx.moveTo(s * 15.5, hy - 6); ctx.quadraticCurveTo(s * 20.4, hy - 5, s * 19.8, hy + 2); ctx.quadraticCurveTo(s * 17.4, hy + 3, s * 16, hy - 1); ctx.closePath(); ctx.fill();
    }
  }
  const top = () => {
    ctx.beginPath();
    ctx.moveTo(-18.6, hy - 2);
    ctx.quadraticCurveTo(-20.8, hy - 1, -20.8, hy - 6);
    for (let i = 1; i <= 16; i++) {   // curved top that lies down on his head, but MESSY: soft uneven bumps (no spikes)
      const a0 = Math.PI + Math.PI * (i - 1) / 16, a1 = Math.PI + Math.PI * i / 16, am = (a0 + a1) / 2, bump = [1, 0.4, 1.3, 0.6, 1.5, 0.5, 1.1, 1.4][i % 8];
      ctx.quadraticCurveTo(Math.cos(am) * (20.8 + bump), hy - 6 + Math.sin(am) * (21.5 + bump), Math.cos(a1) * 20.8, hy - 6 + Math.sin(a1) * 21.5);
    }
    ctx.quadraticCurveTo(20.8, hy - 1, 18.6, hy - 2);
    ctx.quadraticCurveTo(18, hy - 5, 16.6, hy - 7);
    // the fringe (right to left): soft, messy pieces falling down onto the forehead, a few gaps between them
    for (const [cx, cy, x, y] of [[16.4, hy - 3.2, 14.4, hy - 7.4], [13.2, hy - 5.4, 11.6, hy - 7.8], [10.6, hy - 1.8, 8.4, hy - 6.6], [7.6, hy - 4.8, 6.4, hy - 8.6], [4.6, hy - 2.6, 2.2, hy - 6.8],
      [1, hy - 5.8, -0.4, hy - 8.2], [-1.8, hy - 2.4, -4.4, hy - 6.4], [-5.2, hy - 5.2, -6.6, hy - 8.4], [-8.4, hy - 2, -10.8, hy - 6.6], [-12, hy - 5.4, -13.2, hy - 8], [-15.4, hy - 3.6, -17.2, hy - 6.2]]) ctx.quadraticCurveTo(cx, cy, x, y);   // uneven: some pieces long, some short, leaning different ways
    ctx.quadraticCurveTo(-18.4, hy - 4, -18.6, hy - 2);
    ctx.closePath();
  };
  ctx.fillStyle = f ? '#fff' : '#050404'; ctx.save(); ctx.translate(0.5, 1); top(); ctx.fill(); ctx.restore();
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 28, 0, hy - 4, [tint(H, 0.28), H, tint(H, -0.2)]); top(); ctx.fill();
  if (!f) {
    ctx.save(); top(); ctx.clip();
    ctx.strokeStyle = 'rgba(110,100,104,0.42)'; ctx.lineWidth = 0.75; ctx.lineCap = 'round';   // strands combed forward and down, a little messy
    for (const [x0, y0, cx, cy, x1, y1] of [[-17, -19, -19, -12, -17.6, -5], [-12, -24, -13.4, -14, -11.4, -5.6], [-6, -26.4, -7, -15, -6.6, -5.8], [0, -27.4, 0.8, -16, 0.2, -6.4], [6, -26.4, 7.4, -15, 6.6, -5.8], [12, -24, 13.6, -14, 11.8, -5.4], [17, -19, 19, -12, 17.4, -5.4], [-9, -25, -9.4, -20, -8.4, -14], [3, -27, 4.4, -21, 3.6, -15]]) {
      ctx.beginPath(); ctx.moveTo(x0, hy + y0); ctx.quadraticCurveTo(cx, hy + cy, x1, hy + y1); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(170,160,170,0.22)'; Draw.ell(ctx, -3, hy - 23, 9, 2.2, -0.1);
    ctx.restore();
    ctx.strokeStyle = H; ctx.lineWidth = 1.1; ctx.lineCap = 'round';   // loose messy pieces crossing over the fringe
    for (const [x0, y0, cx, cy, x1, y1] of [[-5, -10, -7, -6, -9.6, -3.6], [3, -10, 5, -6.5, 8.6, -4.4], [11, -10, 12.6, -6, 12, -3], [-13, -9.6, -14.4, -6, -13.4, -3.8]]) {
      ctx.beginPath(); ctx.moveTo(x0, hy + y0); ctx.quadraticCurveTo(cx, hy + cy, x1, hy + y1); ctx.stroke();
    }
  }
}
function drawBeniHair(ctx, L, hy, f) {
  // From his photos: soft, fairly FLAT hair that sits LOW on his head, combed forward into a fringe that stops at
  // his eyebrows, with a BIG split left of center where his forehead shows. Dark brown underneath, golden-brown on top.
  const dark = f ? '#fff' : '#3a2414', mid = f ? '#fff' : L.hair, light = f ? '#fff' : '#a8784a';
  const top = () => {
    ctx.beginPath();
    ctx.moveTo(-17.6, hy + 4);                                     // the side hair comes all the way DOWN past the top of the ear
    ctx.quadraticCurveTo(-20.2, hy + 4.5, -20.6, hy - 2);
    ctx.lineTo(-20.6, hy - 6);
    ctx.ellipse(0, hy - 6, 20.6, 21.5, 0, Math.PI, Math.PI * 2);   // a smooth CURVED top that follows his round head (not puffy)
    ctx.lineTo(20.6, hy - 2);
    ctx.quadraticCurveTo(20.2, hy + 4.5, 17.6, hy + 4);
    ctx.quadraticCurveTo(17.8, hy - 2, 16.4, hy - 6.6);            // inner edge of the side hair, up to the fringe
    // fringe edge (right to left): soft uneven locks ending at the brows, then a BIG split, then the left side
    ctx.quadraticCurveTo(16.4, hy - 7.2, 16.2, hy - 7.8);
    ctx.quadraticCurveTo(14.6, hy - 5.6, 12.4, hy - 7);
    ctx.quadraticCurveTo(10.4, hy - 5.2, 8.2, hy - 6.6);
    ctx.quadraticCurveTo(6.2, hy - 5, 3.8, hy - 6.4);
    ctx.quadraticCurveTo(2.4, hy - 5.4, 1.4, hy - 7.6);
    ctx.quadraticCurveTo(0.4, hy - 12, -1.2, hy - 13.8);      // the BIG split: forehead shows
    ctx.quadraticCurveTo(-2.6, hy - 9, -5.4, hy - 6.6);
    ctx.quadraticCurveTo(-7.6, hy - 5, -9.6, hy - 6.6);
    ctx.quadraticCurveTo(-12, hy - 5.6, -14.2, hy - 7.2);
    ctx.quadraticCurveTo(-16.6, hy - 6.6, -16.4, hy - 6.6);
    ctx.quadraticCurveTo(-17.8, hy - 2, -17.6, hy + 4);            // inner edge of the left side hair
    ctx.closePath();
  };
  ctx.fillStyle = f ? '#fff' : 'rgba(40,24,12,0.5)'; ctx.save(); ctx.translate(0.5, 1.1); top(); ctx.fill(); ctx.restore();
  ctx.fillStyle = f ? '#fff' : lin(ctx, 0, hy - 26, 0, hy - 5, [light, mid, dark]); top(); ctx.fill();
  if (!f) {
    ctx.save(); top(); ctx.clip();
    ctx.strokeStyle = 'rgba(46,28,14,0.42)'; ctx.lineWidth = 0.85; ctx.lineCap = 'round';   // soft locks combed forward (the texture)
    for (const [x0, y0, cx, cy, x1, y1] of [[-19, -13, -20.2, -6, -19.2, 2.5], [19, -13, 20.2, -6, 19.2, 2.5], [-16, -21, -18, -13, -17.5, -7.5], [-11, -24.5, -12.3, -15, -11.5, -6], [-5.5, -26.2, -6.2, -16, -5, -6.4], [4, -26.2, 4.6, -16, 4, -6.2], [8.5, -25.6, 9.8, -15, 8.6, -6.2], [13, -24, 14.6, -14.5, 13, -6.8], [17, -20.5, 18.6, -13, 17.2, -8]]) {
      ctx.beginPath(); ctx.moveTo(x0, hy + y0); ctx.quadraticCurveTo(cx, hy + cy, x1, hy + y1); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(214,166,108,0.38)'; ctx.lineWidth = 1.2;   // golden shine
    for (const [x0, y0, cx, cy, x1, y1] of [[-12, -23.5, -13, -19.5, -12.6, -15], [-6.5, -25.6, -7, -21.5, -6.6, -17], [7, -25.6, 7.6, -21.5, 7, -17], [12.5, -23.8, 13.6, -19.5, 12.8, -15]]) {
      ctx.beginPath(); ctx.moveTo(x0, hy + y0); ctx.quadraticCurveTo(cx, hy + cy, x1, hy + y1); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,225,180,0.18)'; Draw.ell(ctx, -3, hy - 22.8, 10, 2.2, -0.08);
    ctx.restore();
    ctx.strokeStyle = dark; ctx.lineWidth = 0.6;   // a few soft ends on the fringe
    for (const [x, y, dx] of [[14, -5.8, -0.6], [9.6, -5.4, -0.5], [5.2, -5, -0.4], [-7.2, -5.2, 0.5], [-11.2, -5.8, 0.4]]) { ctx.beginPath(); ctx.moveTo(x, hy + y - 1); ctx.quadraticCurveTo(x + dx, hy + y, x + dx * 2, hy + y + 1.2); ctx.stroke(); }
  }
}
// an iPad (Edit God's favourite thing to throw)
function drawIpad(ctx, x, y, rot, f) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = f ? '#fff' : '#c8ccd4'; Draw.rr(ctx, -10, -13, 20, 26, 3); ctx.fill();
  ctx.fillStyle = f ? '#fff' : lin(ctx, -8, -11, 8, 11, ['#3ab0ff', '#7a3aff', '#ff3a9a']); Draw.rr(ctx, -8.5, -11, 17, 21.5, 1.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; Draw.poly(ctx, [-8.5, -11, -1, -11, -8.5, -2]);
  ctx.restore();
}

// BABY PHONK (Nathan): black hair, a bit shorter than the others. He THROWS iPADS and his phonk plays the whole fight.
// When he gets enraged (half health) he grows up into ADULT PHONK.
class EditGod extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 116, build: 0.62, chadJaw: true, shades: true, rainbowAura: true, texturedHair: true, skin: '#f0c8a0', hair: '#141218', hairStyle: 'short', shirt: '#22222c', trim: '#3ad0ff', pants: '#2a2a34', shoes: '#ffffff', eyes: '#2a1a10', prop: 'ipad', fx: ['#ffffff', '#3ad0ff', '#1a2a6a'] });
    this.name = 'BABY PHONK'; this.music = 'chad';
    this.moves = ['spit', 'charge', 'leap', 'spit', 'ipadstorm', 'phonkdrop', 'port', 'orbs', 'rain', 'ipadstorm'];   // lots of HARD attacks
    this.shotSkin = 'ipad'; this.debrisSkin = 'ipad';
  }
  update(dt, g) {
    super.update(dt, g);
    const A = this.arena, p = g.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bc = this.x + this.w / 2;
    // iPAD STORM: a whole fan of iPads thrown at once
    if (this.state === 'tele_ipadstorm' && this.timer <= 0) {
      this.facing = pcx < bc ? -1 : 1;
      const sx = bc + this.facing * 24, sy = this.y + 40, a0 = Math.atan2(pcy - sy, pcx - sx), n = this.phase === 2 ? 7 : 5, sp = this.phase === 2 ? 520 : 440;
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.17; const pr = new Projectile('seed', sx - 10, sy - 10, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'ipad'; pr.grav = 120; pr.w = pr.h = 20; g.projectiles.push(pr); }
      Sfx.play('swing'); this.state = 'recover'; this.timer = 1.0;
    }
    // PHONK DROP: the beat builds up... then the BASS DROPS: shockwaves, beams of light and (when he's Adult Phonk) homing orbs
    if (this.state === 'tele_phonkdrop') g.shake = Math.max(g.shake, (1.1 - this.timer) * 6);
    if (this.state === 'tele_phonkdrop' && this.timer <= 0) {
      g.shake = 18; Sfx.play('slam'); this.say('*BASS DROP*');
      for (const d of [-1, 1]) { const w = new Projectile('wave', bc + d * 40 - 13, A.floorY - 26, d * 430, 0); g.projectiles.push(w); }
      setTimeout(() => { if (this.dead || this.dying) return; for (const d of [-1, 1]) { const w = new Projectile('wave', this.x + this.w / 2 + d * 40 - 13, A.floorY - 26, d * 500, 0); g.projectiles.push(w); } }, 450);
      this.spawnPillars(g); if (this.phase === 2) this.spawnOrbs(g);
      this.state = 'recover'; this.timer = 1.3;
    }
  }
  hurt(dmg, g) {
    const p1 = this.phase === 1, r = super.hurt(dmg, g);
    if (p1 && this.phase === 2) { this.name = 'ADULT PHONK'; g.toasts = g.toasts.filter((m) => !m.text.includes('SERIOUS')); g.toast('BABY PHONK grew up into ADULT PHONK!', 2.6); this.say('I am ADULT PHONK now.'); }
    return r;
  }
  chooseAttack() {
    super.chooseAttack();
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    if (this.state === 'tele_spit') this.say(pick(['Catch this iPad!', 'Fresh edit incoming!', 'Too smooth!', 'Edit God never misses!']));
    if (this.state === 'tele_ipadstorm') { this.timer = 0.55; this.say(pick(['iPAD STORM!', 'Batch export!', 'All my iPads!'])); }
    if (this.state === 'tele_phonkdrop') { this.timer = 1.1; this.say(pick(['3... 2... 1...', 'Wait for the drop...', 'Turn it UP!'])); }
    if (this.state === 'tele_port') this.say(pick(['JUMP CUT!', 'Transition!']));
    if (this.state === 'tele_orbs') this.say(pick(['Rendering...', 'Loading effects!']));
    if (this.state === 'tele_rain') this.say(pick(['iPad RAIN!', 'Look up!']));
  }
}

// BEN: curly brown hair, gray t-shirt, khaki shorts and bright green shoes. He's great with animals, so he CALLS MONSTERS from the game to attack.
class BenBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 126, build: 0.86, fit: true, skin: '#d9a682', hair: '#9a6c3a', hairStyle: 'benmullet', jupiterFace: true, centerFace: true, sharpJaw: true, thickBrows: true, brows: '#2e1a0c', longFace: true, freckles: true, lips: '#d88a88', eyes: '#3a2414', shirt: '#262c3e', suit: true, tie: '#c8202a', trim: null, pants: '#262c3e', shoes: '#7ae03a', prop: 'mic', fx: ['#ffffff', '#8aff6a', '#1a5a2a'] });
    this.name = 'BEN'; this.music = 'ben';   // Oliver's own recorded music plays in Ben's fight
    this.moves = ['pets', 'spit', 'charge', 'pets', 'leap', 'spit', 'micdrop', 'encore', 'pillars', 'rain', 'sweep', 'micdrop'];   // lots of HARD attacks
    this.debrisSkin = 'comic';
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_pets') this.say(['Fetch, Rosie!', 'Go, Ralph!', 'MJ, get em!', 'Pet attack!'][Math.floor(Math.random() * 4)]);
    if (this.state === 'tele_spit') this.say(['Read this!', 'Pencil storm!', 'Comic time!'][Math.floor(Math.random() * 3)]);
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    if (this.state === 'tele_micdrop') { this.timer = 0.6; this.slams = this.phase === 2 ? 3 : 2; this.say(pick(['MIC DROP!', 'Drop the mic!'])); }
    if (this.state === 'tele_encore') { this.timer = 0.4; this.volleys = this.phase === 2 ? 4 : 3; this.say(pick(['ENCORE!', 'One more time!', 'The crowd wants MORE!'])); }
    if (this.state === 'tele_pillars') this.say(pick(['SPOTLIGHT!', 'Lights, camera, ACTION!']));
    if (this.state === 'tele_rain') this.say(pick(['Comic book RAIN!', 'Look up!']));
    if (this.state === 'tele_sweep') this.say(pick(['FEEDBACK!', 'Mic check!']));
  }
  update(dt, g) {
    if (this.state === 'spit') this.shotSkin = Math.random() < 0.5 ? 'comic' : 'pencil';   // every throw is a comic or a pencil
    super.update(dt, g);
    if (this.state === 'tele_pets' && this.timer <= 0) {   // throws Rosie, Ralph and MJ at you
      const pc = g.player.x + g.player.w / 2, bc = this.x + this.w / 2, pets = ['rosie', 'ralph', 'mj'];
      const n = this.phase === 2 ? 3 : 2, off = Math.floor(Math.random() * 3);   // a different pet each throw
      for (let i = 0; i < n; i++) {
        const vx = this.facing * clamp(Math.abs(pc - bc) * rand(0.6, 1.1), 160, 600);
        const pr = new Projectile('seed', bc + this.facing * 30 - 10, this.y + 40, vx, rand(-640, -440));
        pr.skin = 'pet'; pr.pet = pets[(i + off) % 3]; pr.w = pr.h = 26;
        g.projectiles.push(pr);
      }
      Sfx.play('bark'); this.state = 'recover'; this.timer = 1.1;
    }
    const A = this.arena, p = g.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bc = this.x + this.w / 2;
    // MIC DROP: he slams the mic down again and again, sending shockwaves both ways (jump them!)
    if (this.state === 'tele_micdrop' && this.timer <= 0) {
      g.shake = Math.max(g.shake, 13); Sfx.play('slam'); g.dust(bc, A.floorY, 12);
      for (const d of [-1, 1]) { const w = new Projectile('wave', bc + d * 40 - 13, A.floorY - 26, d * (this.phase === 2 ? 470 : 400), 0); g.projectiles.push(w); }
      this.slams--;
      if (this.slams > 0) this.timer = 0.5; else { this.state = 'recover'; this.timer = 1.0; }
    }
    // ENCORE: fast volleys of pencils and comics, aimed right at you
    if (this.state === 'tele_encore' && this.timer <= 0) {
      this.facing = pcx < bc ? -1 : 1;
      const sx = bc + this.facing * 26, sy = this.y + 40, a0 = Math.atan2(pcy - sy, pcx - sx);
      for (const da of [-0.14, 0, 0.14]) { const pr = new Projectile('seed', sx - 9, sy - 9, Math.cos(a0 + da) * 480, Math.sin(a0 + da) * 480); pr.skin = Math.random() < 0.5 ? 'comic' : 'pencil'; pr.grav = 150; pr.w = pr.h = 18; g.projectiles.push(pr); }
      Sfx.play('swing'); this.volleys--;
      if (this.volleys > 0) this.timer = 0.28; else { this.state = 'recover'; this.timer = 0.9; }
    }
  }
}

// SILAS: thick, dark, messy wavy hair with a heavy fringe, a gray t-shirt. He SHOOTS OUT EMMAS that bite you if you get too close!
class SilasBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 126, build: 0.86, skin: '#eec5a6', hair: '#2a1c14', hairStyle: 'silas', jupiterFace: true, centerFace: true, sharpJaw: true, eyes: '#3a2414', brows: '#1e130c', lips: '#d68a84', shirt: '#8a8e94', shortSleeves: true, pants: '#3a3e4a', shoes: '#1a1a1a', prop: 'taki', fx: ['#ffffff', '#ffb060', '#6a2a0a'] });
    this.name = 'SILAS';
    this.moves = ['taki', 'pups', 'charge', 'taki', 'leap', 'pups'];   // taki = swings his giant Taki sword
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_pups') this.say(['Get em, Emma!', 'EMMA ATTACK!', 'Watch out, she bites!'][Math.floor(Math.random() * 3)]);
    if (this.state === 'tele_taki') { this.say(['TAKI SWORD!', 'Too spicy for you!', 'Taste the Taki!'][Math.floor(Math.random() * 3)]); this.timer = 0.6; this.slashes = this.phase === 2 ? 3 : 2; }
  }
  update(dt, g) {
    super.update(dt, g);
    const p = g.player, pc = p.x + p.w / 2, bc = this.x + this.w / 2;
    if (this.state === 'tele_taki') { this.facing = pc < bc ? -1 : 1; this.vx = this.facing * 120; if (this.timer <= 0) { this.state = 'swing'; this.timer = 0.36; this.hitDone = false; Sfx.play('spin'); } }
    if (this.state === 'swing') {   // thrash the Taki sword: hits everything in a big arc in front of him
      this.vx = this.facing * 260;
      const reach = { x: this.facing > 0 ? bc : bc - 150, y: this.y - 20, w: 150, h: this.h + 20 };
      if (!this.hitDone && this.timer < 0.24 && rectsOverlap(reach, { x: p.x, y: p.y, w: p.w, h: p.h })) { this.hitDone = true; p.hurt(g, 1, bc); }
      if (this.timer <= 0) {
        this.slashes--; g.shake = Math.max(g.shake, 5);
        if (this.slashes > 0) { this.state = 'tele_taki'; this.timer = 0.32; } else { this.state = 'recover'; this.timer = 0.8; this.vx = 0; }
      }
    }
    if (this.state === 'tele_pups' && this.timer <= 0) {
      const alive = g.enemies.filter((e) => e instanceof EmmaPup && !e.dead).length;
      const n = Math.min(this.phase === 2 ? 3 : 2, 6 - alive), bc = this.x + this.w / 2;
      for (let i = 0; i < n; i++) g.enemies.push(new EmmaPup(bc + this.facing * 30, this.y + 50, this.facing * rand(180, 420), rand(-560, -380)));
      Sfx.play('bark'); this.state = 'recover'; this.timer = 1.1;
    }
  }
}

// OLIVER: thick white-blond hair spiked up, clear blue-light glasses, a gold chain, a brown shirt. He BOXES (flying punches and a fast rush)
// and plays BASEBALL (super-fast fastballs right at you).
class OliverBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 124, build: 0.84, skin: '#f2d4c2', shortChin: true, hair: '#f8f6f2', lightHair: true, noMullet: true, strandTex: true, tightSpikes: true, hairStyle: 'benmullet', jupiterFace: true, centerFace: true, sharpJaw: true, glasses: true, eyes: '#5a86c0', brows: '#b8a890', lips: '#d88a88', chain: true, gloves: true, shirt: '#8a5e3c', shortSleeves: true, pants: '#3a3e4a', shoes: '#f4f4f4', fx: ['#ffffff', '#ff6a5a', '#6a0a0a'] });
    this.name = 'OLIVER';
    this.moves = ['fastball', 'punch', 'leap', 'fastball', 'punch'];
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_fastball') { this.say(['FASTBALL!', 'Strike three!', 'Batter up!'][Math.floor(Math.random() * 3)]); this.balls = this.phase === 2 ? 4 : 3; }
    if (this.state === 'tele_punch') { this.say(['One-two combo!', 'Put em up!', 'Jab, jab, HOOK!'][Math.floor(Math.random() * 3)]); this.timer = 0.55; }
  }
  update(dt, g) {
    super.update(dt, g);
    const p = g.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bc = this.x + this.w / 2;
    if (this.state === 'tele_fastball' && this.timer <= 0) {   // throws fast pitches aimed right at you
      this.facing = pcx < bc ? -1 : 1;
      const sx = bc + this.facing * 34, sy = this.y + 30, a = Math.atan2(pcy - sy, pcx - sx), sp = this.phase === 2 ? 820 : 700;
      const pr = new Projectile('bullet', sx - 7, sy - 7, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'baseball'; pr.w = pr.h = 14; g.projectiles.push(pr);
      Sfx.play('spit'); this.balls--;
      if (this.balls > 0) this.timer = 0.38; else { this.state = 'recover'; this.timer = 0.9; }
    }
    if (this.state === 'tele_punch') { this.facing = pcx < bc ? -1 : 1; if (this.timer <= 0) { this.state = 'punch'; this.timer = 0.42; this.jabs = 0; Sfx.play('dash'); } }
    if (this.state === 'punch') {   // a quick boxing rush, throwing flying punches
      this.vx = this.facing * 560 * this.spd;
      if (this.timer <= 0.42 - this.jabs * 0.14 && this.jabs < 3) {
        const pr = new Projectile('bullet', bc + this.facing * 36 - 11, this.y + 40 + (this.jabs % 2) * 14, this.facing * 640, 0); pr.skin = 'glove'; pr.w = 22; pr.h = 16; g.projectiles.push(pr);
        this.jabs++; Sfx.play('spin');
      }
      if (this.timer <= 0 || this.hitWallL || this.hitWallR) { this.vx = 0; this.state = 'recover'; this.timer = 0.8; g.shake = Math.max(g.shake, 6); }
    }
  }
}

// LUCY (made up by Oliver): the FINAL boss. Brown curly hair, mean and SUPER annoying. As tough as the Grave Warden.
// She TAPS you over and over, throws LOVE BOMBS (homing hearts that explode), WHACKS you with a pencil and throws STICKY NOTES.
class LucyBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 120, build: 0.8, skin: '#9a6a48', hair: '#6a3a18', hairStyle: 'benmullet', noMullet: true, tightSpikes: true, ponytail: true, tie: '#ff4aa0', jupiterFace: true, centerFace: true, eyes: '#2a160a', brows: '#2a160a', lips: '#b05a5a', shirt: '#9a5ad8', shortSleeves: true, pants: '#3a4a6a', shoes: '#f4f4f4', prop: 'pencil', fx: ['#ffffff', '#ff3a7a', '#8a0a3a'] });
    this.name = 'LUCY'; this.maxHp = this.hp = 30;   // the same health as the Grave Warden
    this.moves = ['tap', 'love', 'pencil', 'notes', 'tap', 'love'];
  }
  toIdle() { this.state = 'idle'; this.timer = this.phase === 2 ? 0.4 : 0.65; }   // she barely lets you breathe
  chooseAttack() {
    const opts = this.moves.filter((a) => a !== this.last), a = opts[Math.floor(Math.random() * opts.length)];
    this.last = a;
    if (a === 'tap') { this.state = 'tele_tap'; this.timer = 0.35; this.taps = this.phase === 2 ? 6 : 4; this.say(['Tap. Tap. Tap.', 'Are you annoyed yet?', 'Hey. Hey. HEY.', 'Poke!'][Math.floor(Math.random() * 4)]); }
    if (a === 'love') { this.state = 'tele_love'; this.timer = 0.5; this.say(['LOVE BOMB!', 'I love EVERYONE!', 'Have some love!'][Math.floor(Math.random() * 3)]); }
    if (a === 'pencil') { this.state = 'tele_pencil'; this.timer = 0.45; this.whacks = this.phase === 2 ? 3 : 2; this.say(['WHACK!', 'Pencil time!'][Math.floor(Math.random() * 2)]); }
    if (a === 'notes') { this.state = 'tele_notes'; this.timer = 0.4; this.notes = this.phase === 2 ? 7 : 5; this.say(['Read my notes!', 'Sticky notes!'][Math.floor(Math.random() * 2)]); }
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) this.say('Now I am REALLY annoyed.'); return r; }
  update(dt, g) {
    super.update(dt, g);
    const p = g.player, pc = p.x + p.w / 2, bc = this.x + this.w / 2, d = pc - bc;
    // TAP: she runs right up to you and pokes you again and again (each poke pushes you; the last one hurts)
    if (this.state === 'tele_tap' && this.timer <= 0) { this.state = 'tap_run'; this.timer = 1.4; }
    if (this.state === 'tap_run') {
      this.facing = d < 0 ? -1 : 1; this.vx = this.facing * 430 * this.spd;
      if (Math.abs(d) < 70 || this.timer <= 0) { this.vx = 0; this.state = 'tapping'; this.timer = 0.16; }
    }
    if (this.state === 'tapping') {
      this.vx = 0; this.facing = d < 0 ? -1 : 1;
      if (this.timer <= 0) {
        this.taps--; this.timer = 0.2; Sfx.play('step');
        if (Math.abs(d) < 82 && Math.abs((p.y + p.h / 2) - (this.y + this.h / 2)) < 90) { p.vx = this.facing * 260; p.vy = Math.min(p.vy, -120); if (this.taps <= 0) p.hurt(g, 1, bc); }
        if (this.taps <= 0) { this.state = 'recover'; this.timer = 0.6; }
      }
    }
    // LOVE BOMBS: hearts that chase you
    if (this.state === 'tele_love' && this.timer <= 0) {
      const n = this.phase === 2 ? 4 : 3;
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.7; const pr = new Projectile('orb', bc - 9 + Math.cos(a) * 40, this.y + 10 + Math.sin(a) * 26, Math.cos(a) * 170, Math.sin(a) * 170); pr.skin = 'heart'; pr.speed = this.phase === 2 ? 210 : 170; pr.delay = 0.3 + i * 0.1; g.projectiles.push(pr); }
      Sfx.play('bolt'); this.state = 'recover'; this.timer = 0.9;
    }
    // PENCIL WHACK: a quick swing right in front of her
    if (this.state === 'tele_pencil') { this.facing = d < 0 ? -1 : 1; this.vx = this.facing * 200; if (this.timer <= 0) { this.state = 'whack'; this.timer = 0.3; this.hitDone = false; Sfx.play('spin'); } }
    if (this.state === 'whack') {
      this.vx = this.facing * 300;
      const reach = { x: this.facing > 0 ? bc : bc - 110, y: this.y - 10, w: 110, h: this.h + 10 };
      if (!this.hitDone && this.timer < 0.2 && rectsOverlap(reach, { x: p.x, y: p.y, w: p.w, h: p.h })) { this.hitDone = true; p.hurt(g, 1, bc); }
      if (this.timer <= 0) { this.whacks--; if (this.whacks > 0) { this.state = 'tele_pencil'; this.timer = 0.25; } else { this.state = 'recover'; this.timer = 0.6; this.vx = 0; } }
    }
    // STICKY NOTES: a fast spray of notes at you
    if (this.state === 'tele_notes' && this.timer <= 0) {
      this.facing = d < 0 ? -1 : 1;
      const pr = new Projectile('seed', bc + this.facing * 28 - 7, this.y + 40, this.facing * clamp(Math.abs(d) * rand(0.6, 1.2), 160, 640), rand(-560, -360));
      pr.skin = 'note'; pr.noteCol = ['#ffe85a', '#ff9ac8', '#8ae0ff', '#a8ff8a'][this.notes % 4]; g.projectiles.push(pr);
      Sfx.play('spit'); this.notes--; this.timer = 0.12;
      if (this.notes <= 0) { this.state = 'recover'; this.timer = 0.6; }
    }
  }
}

// BESOO (a friend of Oliver's, who said yes to being in the game): fluffy dark wavy hair, a green long-sleeve polo,
// a blue lanyard and a confident smirk. He SCREAMS so so so loud, and he MOGS you.
class BesooBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 124, build: 0.84, skin: '#d9a886', hair: '#1c140e', hairStyle: 'silas', midPart: true, jupiterFace: true, centerFace: true, calmFace: true, brightEyes: true, eyes: '#7a4a22', brows: '#1c140e', lips: '#c07a70', shirt: '#1e5a46', collar: true, lanyard: '#2a5ad8', pants: '#2a2e3a', shoes: '#1a1a1a', fx: ['#ffffff', '#c8a8ff', '#3a1a6a'] });
    this.name = 'BESOO'; this.maxHp = this.hp = 30;
    this.moves = ['scream', 'mog', 'charge', 'scream', 'mog', 'leap'];
    this.ringT = 0;
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_scream') { this.timer = 0.7; this.say(['*deep breath*', 'Get ready...', 'Cover your ears!'][Math.floor(Math.random() * 3)]); }
    if (this.state === 'tele_mog') { this.timer = 0.75; this.say(['Get MOGGED.', "You can't out-mog me.", 'Mog check!', 'Look at this jawline.'][Math.floor(Math.random() * 4)]); }
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) this.say('AAAAAAAAAA!!!'); return r; }
  update(dt, g) {
    super.update(dt, g);
    const A = this.arena, p = g.player, pc = p.x + p.w / 2, bc = this.x + this.w / 2, d = pc - bc;
    this.ringT = Math.max(0, this.ringT - dt);
    // SCREAM: SO SO SO LOUD. Sound blasts shove you away, and shockwaves roll along the floor (jump them!)
    if (this.state === 'tele_scream') { this.facing = d < 0 ? -1 : 1; if (this.timer <= 0) { this.state = 'scream'; this.timer = this.phase === 2 ? 1.3 : 1; this.blasts = 0; this.say('AAAAAAAAAAAAAA!!!'); } }
    if (this.state === 'scream') {
      g.shake = Math.max(g.shake, 7); this.ringT = 0.5;
      const k = Math.floor(((this.phase === 2 ? 1.3 : 1) - this.timer) / 0.33);
      if (k >= this.blasts) {   // a sound blast every third of a second
        this.blasts++; Sfx.play('scream');
        for (const s of [-1, 1]) { const w = new Projectile('wave', bc + s * 40 - 13, A.floorY - 26, s * (this.phase === 2 ? 470 : 390), 0); g.projectiles.push(w); }
        if (Math.abs(d) < 280 && !p.dead) { p.vx = Math.sign(d || 1) * 520; p.vy = Math.min(p.vy, -160); }
        if (Math.abs(d) < 130 && Math.abs((p.y + p.h / 2) - (this.y + 40)) < 110) p.hurt(g, 1, bc);
      }
      if (this.timer <= 0) { this.state = 'recover'; this.timer = 0.9; }
    }
    // MOG: he poses, then a MOG BEAM shoots across the gym at your height (a line shows where: jump or drop!)
    if (this.state === 'tele_mog' && this.timer <= 0) {
      const y = clamp(p.y + p.h / 2 - 8, A.ceilY + 30, A.floorY - 24);
      const pr = new Projectile('beam', A.x1, y, 0, 0); pr.w = A.x2 - A.x1; pr.col = this.fx; pr.mog = true; g.projectiles.push(pr);
      Sfx.play('aim'); this.state = 'recover'; this.timer = this.phase === 2 ? 1 : 1.3;
      if (this.phase === 2) { const y2 = clamp(y - 90, A.ceilY + 30, A.floorY - 24); const p2 = new Projectile('beam', A.x1, y2, 0, 0); p2.w = A.x2 - A.x1; p2.col = this.fx; p2.mog = true; p2.warn = 1.25; g.projectiles.push(p2); }
    }
  }
  draw(ctx, t) {
    super.draw(ctx, t);
    const bc = this.x + this.w / 2;
    if (this.ringT > 0 && !this.dying) {   // sound rings blasting out of his mouth
      ctx.save(); ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) { const r = ((t * 420 + i * 70) % 280); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - r / 280)})`; ctx.beginPath(); ctx.arc(bc + this.facing * 10, this.y + 34, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }
    if (this.state === 'tele_mog' && !this.dying) {   // MOG pose: sparkles + a glow
      ctx.save(); ctx.globalAlpha = 0.5 + Math.sin(t * 20) * 0.3; setGlow(ctx, '#c8a8ff', 20); ctx.fillStyle = '#ffffff';
      for (const [x, y] of [[-30, 10], [34, 0], [-22, -18], [26, 30]]) { const s = 4 + Math.sin(t * 12 + x) * 2; Draw.poly(ctx, [bc + x, this.y + y - s, bc + x + 1.2, this.y + y, bc + x, this.y + y + s, bc + x - 1.2, this.y + y]); Draw.poly(ctx, [bc + x - s, this.y + y, bc + x, this.y + y - 1.2, bc + x + s, this.y + y, bc + x, this.y + y + 1.2]); }
      clearGlow(ctx); ctx.globalAlpha = 1; ctx.fillStyle = '#c8a8ff'; ctx.font = '900 22px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('MOG', bc, this.y - 34); ctx.restore();
    }
  }
}

// SUDIE BOSS SKINS: a head made from the real boss drawing (a little bust: face, hair and the top of the shirt).
const SUDIE_SKIN = { sd_phonk: 'editgod', sd_ben: 'ben', sd_silas: 'silas', sd_oliver: 'oliver', sd_lucy: 'lucy', sd_calvin: 'calvin', sd_besoo: 'besoo', sd_beni: 'beni', sd_noah: 'noah', sd_james: 'james', sd_jeffery: 'jeffery' };
const sudieSkinCache = {};
function sudieSkinImg(id) {
  if (sudieSkinCache[id]) return sudieSkinCache[id];
  const K = 4, W = 80, H = 64, CHIN = 55.5, cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K;
  const x = cv.getContext('2d');
  const b = new (bossClass(SUDIE_SKIN[id]))(0, 0, { x1: 0, x2: 2000, floorY: 400, ceilY: 0 });
  b.state = 'idle'; b.facing = 1; b.anim = 0; b.lineT = 0; b.flash = 0; b.lift = 0; b.onGround = true; b.vx = 0;   // standing still (no Baby Phonk aura)
  const s = b.h / 128;   // draw every friend at normal size
  x.scale(K, K); x.save(); x.beginPath(); x.rect(0, 0, W, CHIN); x.clip();   // HEAD ONLY: cut off at the chin (no neck, shirt or body)
  x.translate(W / 2, 34); x.scale(1 / s, 1 / s); x.translate(0, 124 * s);
  b.x = -b.w / 2; b.y = -b.h; b.draw(x, 0); x.restore();
  const white = document.createElement('canvas'); white.width = cv.width; white.height = cv.height;
  const wx = white.getContext('2d'); wx.drawImage(cv, 0, 0); wx.globalCompositeOperation = 'source-in'; wx.fillStyle = '#ffffff'; wx.fillRect(0, 0, cv.width, cv.height);
  return (sudieSkinCache[id] = { cv, white });
}
function drawSudieSkin(ctx, id, flash) {
  const img = sudieSkinImg(id);
  ctx.drawImage(flash ? img.white : img.cv, -22, -19.5, 44, 35.2);
}

// JEFFERY (a friend of Oliver's, who asked to be in the game): a GIANT, as tall as a skyscraper. He STOMPS.
// Shaggy brown hair with bangs, a gray t-shirt over a black long-sleeve shirt.
class JefferyBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 360, build: 0.86, skin: '#f2d6c6', hair: '#6e4a2a', hairStyle: 'silas', bangs: true, jupiterFace: true, centerFace: true, calmFace: true, eyes: '#4a2c18', brows: '#5a3a22', lips: '#d8a09a', shirt: '#8e9298', sleeves: '#1e1e22', pants: '#3a4660', shoes: '#2a2a2e', fx: ['#ffffff', '#c8c8d0', '#3a3a44'] });
    this.name = 'JEFFERY'; this.w = 84 * 360 / 128 * 0.86;
    this.maxHp = this.hp = 34;
    this.noTouch = true;   // he's so tall you can run right between his legs: only his STOMPS, shockwaves and falling ceiling hurt
    this.lift = 0; this.moves = ['stomp', 'quake', 'walk', 'stomp'];
  }
  toIdle() { this.state = 'idle'; this.timer = this.phase === 2 ? 0.5 : 0.8; }
  chooseAttack() {
    const opts = this.moves.filter((a) => a !== this.last), a = opts[Math.floor(Math.random() * opts.length)];
    this.last = a;
    if (a === 'stomp') { this.stomps = this.phase === 2 ? 2 : 1; this.startStomp(); this.say(['STOMP!', 'Look out below!', 'Tiny!', 'I can see the whole school from up here!'][Math.floor(Math.random() * 4)]); }
    if (a === 'quake') { this.state = 'tele_quake'; this.timer = 0.6; this.say(['EARTHQUAKE!', 'Watch the ceiling!'][Math.floor(Math.random() * 2)]); }
    if (a === 'walk') { this.state = 'walk'; this.timer = 1.6; this.say(['Coming through!', 'Giant steps!'][Math.floor(Math.random() * 2)]); }
  }
  startStomp() { this.state = 'tele_stomp'; this.timer = this.phase === 2 ? 1.0 : 1.2; this.stompX = null; Sfx.play('growl'); }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) this.say('Now I stomp FASTER!'); return r; }
  update(dt, g) {
    super.update(dt, g);
    const A = this.arena, p = g.player, pc = p.x + p.w / 2, bc = this.x + this.w / 2;
    // STOMP: he lifts up and steps over to where you are. A shadow shows where his feet will land.
    if (this.state === 'tele_stomp') {
      if (this.stompX === null) this.stompX = clamp(pc, A.x1 + this.w / 2, A.x2 - this.w / 2);
      this.facing = this.stompX < bc ? -1 : 1;
      this.lift = approach(this.lift, 70, 300 * dt);
      this.x = approach(this.x, this.stompX - this.w / 2, Math.max(60, Math.abs(this.stompX - bc) / Math.max(0.05, this.timer)) * dt);
      this.vx = 0;
      if (this.timer <= 0) { this.state = 'stomp_fall'; this.timer = 0.12; }
    }
    if (this.state === 'stomp_fall') {
      this.lift = approach(this.lift, 0, 900 * dt);
      if (this.lift <= 0) {
        g.shake = Math.max(g.shake, 14); Sfx.play('slam'); g.dust(this.stompX, A.floorY, 16);
        if (Math.abs(pc - this.stompX) < 72 && p.y + p.h > A.floorY - 60) p.hurt(g, 1, this.stompX);
        for (const d of [-1, 1]) { const w = new Projectile('wave', this.stompX + d * 64 - 13, A.floorY - 26, d * (this.phase === 2 ? 420 : 340), 0); g.projectiles.push(w); }   // shockwaves (jump over them!)
        this.stomps--;
        if (this.stomps > 0) this.startStomp(); else { this.state = 'recover'; this.timer = 1.1; }
      }
    }
    // EARTHQUAKE: he jumps and lands so hard that ceiling tiles fall down
    if (this.state === 'tele_quake') { this.squash = Math.min(1, (0.6 - this.timer) * 2); if (this.timer <= 0) { this.state = 'quake'; this.timer = 0.35; this.lift = 0; this.squash = 0; } }
    if (this.state === 'quake') {
      this.lift = Math.sin((0.35 - this.timer) / 0.35 * Math.PI) * 50;
      if (this.timer <= 0) {
        this.lift = 0; g.shake = Math.max(g.shake, 16); Sfx.play('rumble');
        const n = this.phase === 2 ? 7 : 5, xs = [pc];
        for (let i = 1; i < n; i++) xs.push(rand(A.x1 + 30, A.x2 - 30));
        for (const x of xs) { const d = new Projectile('debris', clamp(x, A.x1 + 12, A.x2 - 30) - 9, A.ceilY + 8, 0, 0); d.warn = 0.75; g.projectiles.push(d); }
        this.state = 'recover'; this.timer = 1.2;
      }
    }
    // WALK: big slow giant steps toward you
    if (this.state === 'walk') {
      this.facing = pc < bc ? -1 : 1; this.vx = this.facing * (this.phase === 2 ? 150 : 110);
      if (this.timer <= 0 || this.hitWallL || this.hitWallR) { this.vx = 0; this.state = 'recover'; this.timer = 0.6; }
    }
  }
  draw(ctx, t) {
    if (this.state === 'tele_stomp' && this.stompX !== null) {   // the shadow where his feet are about to land
      const k = 1 - Math.max(0, this.timer) / 1.2;
      ctx.fillStyle = `rgba(0,0,0,${0.2 + k * 0.35})`; Draw.ell(ctx, this.stompX, this.arena.floorY - 2, 70 + k * 20, 9);
      ctx.strokeStyle = `rgba(255,60,40,${0.4 + Math.sin(t * 30) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(this.stompX, this.arena.floorY - 2, 72, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.save(); ctx.translate(0, -(this.lift || 0)); super.draw(ctx, t); ctx.restore();
  }
}

// CALVIN (a friend of Oliver's, who said yes to being in the game): light brown hair with side-swept bangs,
// rosy cheeks, a big grin, a gray hoodie and a blue lanyard. He throws boxes full of KINDERGARTEN INSULTS.
const CALVIN_INSULTS = ['COOTIES!', 'POOPY HEAD!', 'BABY!', 'STINKY FEET!', 'NAP TIME!', 'CRYBABY!', 'NO TAKE BACKS!', 'YOU SMELL LIKE GLUE!', "I'M RUBBER, YOU'RE GLUE!", 'DOO-DOO BRAIN!', 'BOOGER BREATH!', 'NANNY NANNY BOO BOO!'];
class CalvinBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 126, build: 0.86, skin: '#f2cfc0', hair: '#a8865a', hairStyle: 'silas', bangs: true, jupiterFace: true, centerFace: true, calmFace: true, grin: true, eyes: '#4a3a28', brows: '#8a6a44', lips: '#d88a84', shirt: '#5e6a6e', hoodie: true, lanyard: '#1e2e6a', pants: '#3a3e4a', shoes: '#f0f0f0', fx: ['#ffffff', '#ffe060', '#6a5a0a'] });
    this.name = 'CALVIN'; this.maxHp = this.hp = 30;
    this.moves = ['insult', 'insultrain', 'leap', 'insult', 'charge'];
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_insult') { this.timer = 0.45; this.boxes = this.phase === 2 ? 4 : 3; this.say(['Hey, catch!', 'Special delivery!', 'Read this!'][Math.floor(Math.random() * 3)]); }
    if (this.state === 'tele_insultrain') { this.timer = 0.5; this.boxes = this.phase === 2 ? 6 : 4; this.say(['INSULT STORM!', 'Kindergarten time!'][Math.floor(Math.random() * 2)]); }
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) this.say("I'm rubber, you're glue!"); return r; }
  update(dt, g) {
    super.update(dt, g);
    const p = g.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bc = this.x + this.w / 2;
    if (this.state === 'tele_insult' && this.timer <= 0) {   // insult boxes thrown straight at you (slash them!)
      this.facing = pcx < bc ? -1 : 1;
      const sx = bc + this.facing * 30, sy = this.y + 36, a = Math.atan2(pcy - sy, pcx - sx), sp = this.phase === 2 ? 470 : 390;
      const pr = new Projectile('bullet', sx - 36, sy - 13, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'insult'; pr.text = CALVIN_INSULTS[Math.floor(Math.random() * CALVIN_INSULTS.length)]; pr.w = 72; pr.h = 26; pr.life = 3; g.projectiles.push(pr);
      Sfx.play('giggle'); this.boxes--;
      if (this.boxes > 0) this.timer = 0.45; else { this.state = 'recover'; this.timer = 0.9; }
    }
    if (this.state === 'tele_insultrain' && this.timer <= 0) {   // insult boxes lobbed up high that rain down on you
      this.facing = pcx < bc ? -1 : 1;
      const pr = new Projectile('seed', bc - 36, this.y + 10, clamp((pcx - bc) * rand(0.6, 1.3), -620, 620), rand(-720, -560)); pr.skin = 'insult'; pr.text = CALVIN_INSULTS[Math.floor(Math.random() * CALVIN_INSULTS.length)]; pr.w = 72; pr.h = 26; pr.grav = 1100; g.projectiles.push(pr);
      Sfx.play('spit'); this.boxes--;
      if (this.boxes > 0) this.timer = 0.22; else { this.state = 'recover'; this.timer = 0.9; }
    }
  }
}

// NOAH: black spiky hair with a fade, thick brows, a white hoodie with big red letters. He throws CHESS PIECES,
// CHROMEBOOKS, and more (see the attacks below).
class NoahBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 126, build: 0.9, skin: '#c99068', hair: '#161212', hairStyle: 'noah', jupiterFace: true, centerFace: true, calmFace: true, noahFace: true, eyes: '#2a160e', brows: '#140e0c', lips: '#c87a72', shirt: '#f2f0ec', hoodie: true, hoodRoll: true, hoodLetters: true, pants: '#2a2e3a', shoes: '#1a1a1a', fx: ['#ffffff', '#5ab8ff', '#0a2a5a'] });
    this.name = 'NOAH'; this.maxHp = this.hp = 30;
    this.moves = ['chess', 'olivia', 'chromebook', 'chess', 'leap', 'olivia', 'chromebook', 'charge'];
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_chess') { this.timer = 0.4; this.n = this.phase === 2 ? 5 : 3; this.say(['Check!', 'CHECKMATE!', 'Your move!'][Math.floor(Math.random() * 3)]); }
    if (this.state === 'tele_olivia') { this.timer = 0.5; this.n = this.phase === 2 ? 3 : 2; this.say('BOOM, OLIVIA!'); }
    if (this.state === 'tele_chromebook') { this.timer = 0.5; this.n = this.phase === 2 ? 3 : 2; this.say(['CHROMEBOOK!', 'Low battery!', 'Catch this!'][Math.floor(Math.random() * 3)]); }
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) this.say('Okay. Now it\'s serious.'); return r; }
  update(dt, g) {
    super.update(dt, g);
    const p = g.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bc = this.x + this.w / 2;
    if (this.state === 'tele_chess' && this.timer <= 0) {   // chess pieces flung straight at you
      this.facing = pcx < bc ? -1 : 1;
      const sx = bc + this.facing * 30, sy = this.y + 40, a = Math.atan2(pcy - sy, pcx - sx) + rand(-0.1, 0.1), sp = this.phase === 2 ? 540 : 450;
      const pr = new Projectile('bullet', sx - 8, sy - 10, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'chesspiece'; pr.piece = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'][Math.floor(Math.random() * 6)]; pr.w = 16; pr.h = 20; pr.life = 3; g.projectiles.push(pr);
      Sfx.play('spit'); this.n--;
      if (this.n > 0) this.timer = 0.26; else { this.state = 'recover'; this.timer = 0.8; }
    }
    if (this.state === 'tele_olivia' && this.timer <= 0) {   // throws Olivia across the room (she flies in a big arc, then lands right on you!)
      this.facing = pcx < bc ? -1 : 1;
      const pr = new Projectile('seed', bc - 12, this.y + 10, clamp((pcx - bc) * rand(0.75, 1.15), -600, 600), rand(-720, -580)); pr.skin = 'olivia'; pr.w = 24; pr.h = 34; pr.grav = 1100; g.projectiles.push(pr);
      Sfx.play('spit'); this.n--; if (this.n > 0) { this.timer = 0.6; this.say(['BOOM, OLIVIA!', 'OLIVIA, GO!'][this.n % 2]); }
      else { this.state = 'recover'; this.timer = 0.9; }
    }
    if (this.state === 'tele_chromebook' && this.timer <= 0) {   // Chromebooks tossed high that come crashing down
      const pr = new Projectile('seed', bc - 14, this.y + 10, clamp((pcx - bc) * rand(0.6, 1.3), -620, 620), rand(-760, -560)); pr.skin = 'chromebook'; pr.w = 28; pr.h = 18; pr.grav = 1150; g.projectiles.push(pr);
      Sfx.play('spit'); this.n--;
      if (this.n > 0) this.timer = 0.3; else { this.state = 'recover'; this.timer = 0.9; }
    }
  }
}

// JAMES: a fluffy brown mop with long straight bangs, big dark eyes, a grey hoodie. He throws CAROLINE,
// shouts "BOOM, CAROLINE!", and RIZZES you up (floating hearts that charm you: you go slow for a moment).
class JamesBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 126, build: 0.88, skin: '#e8b898', hair: '#6a4428', hairStyle: 'james', jupiterFace: true, centerFace: true, calmFace: true, jamesFace: true, hoodRoll: true, eyes: '#2e1a10', brows: '#4a2e1a', lips: '#c99282', shirt: '#acacae', hoodie: true, pants: '#2e3240', shoes: '#f0f0f0', fx: ['#ffffff', '#ff6aa8', '#5a0a2a'] });
    this.name = 'JAMES'; this.maxHp = this.hp = 30;
    this.moves = ['caroline', 'rizz', 'leap', 'caroline', 'rizz', 'charge'];
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_caroline') { this.timer = 0.5; this.n = this.phase === 2 ? 3 : 2; this.say(['BOOM, CAROLINE!', 'CAROLINE, GO!', 'BOOM, CAROLINE!'][Math.floor(Math.random() * 3)]); }
    if (this.state === 'tele_rizz') { this.timer = 0.55; this.n = this.phase === 2 ? 6 : 4; this.say(['Let me RIZ you up!', 'W rizz.', 'Hey there 😏'][Math.floor(Math.random() * 3)]); }
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) this.say('BOOM, CAROLINE! Now I\'m serious.'); return r; }
  update(dt, g) {
    super.update(dt, g);
    const p = g.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bc = this.x + this.w / 2;
    if (this.state === 'tele_caroline' && this.timer <= 0) {   // throws Caroline across the room in a big arc
      this.facing = pcx < bc ? -1 : 1;
      const pr = new Projectile('seed', bc - 12, this.y + 10, clamp((pcx - bc) * rand(0.75, 1.15), -600, 600), rand(-720, -580)); pr.skin = 'caroline'; pr.w = 24; pr.h = 34; pr.grav = 1100; g.projectiles.push(pr);
      Sfx.play('spit'); this.n--; if (this.n > 0) { this.timer = 0.6; this.say(['BOOM, CAROLINE!', 'CAROLINE!'][this.n % 2]); }
      else { this.state = 'recover'; this.timer = 0.9; }
    }
    if (this.state === 'tele_rizz' && this.timer <= 0) {   // RIZZ: pink hearts float at you. Get hit and you're CHARMED (slow) for a moment.
      this.facing = pcx < bc ? -1 : 1;
      const sx = bc + this.facing * 26, sy = this.y + 34, a = Math.atan2(pcy - sy, pcx - sx) + rand(-0.25, 0.25), sp = this.phase === 2 ? 300 : 250;
      const pr = new Projectile('bullet', sx - 9, sy - 8, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'rizzheart'; pr.rizz = true; pr.w = 18; pr.h = 16; pr.life = 4; g.projectiles.push(pr);
      Sfx.play('bolt'); this.n--;
      if (this.n > 0) this.timer = 0.22; else { this.state = 'recover'; this.timer = 0.8; }
    }
  }
}

// BENI: thick brown hair with long fluffy bangs, light skin, brown eyes, a cozy grey hoodie. He throws TAKIS
// (straight at you, and a Taki rain), and he ROLLS: curls up into a ball and rolls at you across the gym.
class BeniBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 124, build: 0.9, skin: '#d9a47c', hair: '#6a4426', hairStyle: 'beni', jupiterFace: true, centerFace: true, calmFace: true, beniFace: true, hoodRoll: true, eyes: '#3a2216', brows: '#4a2e1a', lips: '#d88c86', shirt: '#a8a6a0', hoodie: true, pants: '#3a3e4a', shoes: '#f0f0f0', fx: ['#ffffff', '#ff5a2a', '#6a1a0a'] });
    this.name = 'BENI'; this.maxHp = this.hp = 30;
    this.moves = ['takis', 'roll', 'takirain', 'leap', 'takis', 'roll'];
  }
  chooseAttack() {
    super.chooseAttack();
    if (this.state === 'tele_takis') { this.timer = 0.45; this.chips = this.phase === 2 ? 5 : 3; this.say(['TAKIS!', 'Too spicy!', 'Catch!'][Math.floor(Math.random() * 3)]); }
    if (this.state === 'tele_takirain') { this.timer = 0.5; this.chips = this.phase === 2 ? 8 : 5; this.say(['TAKI RAIN!', 'It\'s raining Takis!'][Math.floor(Math.random() * 2)]); }
    if (this.state === 'tele_roll') { this.timer = 0.6; this.rolls = this.phase === 2 ? 2 : 1; this.say(['Rolling in!', 'ROLL OUT!', 'Watch out!'][Math.floor(Math.random() * 3)]); }
  }
  hurt(dmg, g) { const p1 = this.phase === 1, r = super.hurt(dmg, g); if (p1 && this.phase === 2) this.say('Okay, now I\'m mad.'); return r; }
  update(dt, g) {
    super.update(dt, g);
    const p = g.player, pcx = p.x + p.w / 2, pcy = p.y + p.h / 2, bc = this.x + this.w / 2, A = this.arena;
    if (this.state === 'tele_takis' && this.timer <= 0) {   // Takis thrown straight at you (slash them!)
      this.facing = pcx < bc ? -1 : 1;
      const sx = bc + this.facing * 30, sy = this.y + 40, a = Math.atan2(pcy - sy, pcx - sx) + rand(-0.08, 0.08), sp = this.phase === 2 ? 520 : 440;
      const pr = new Projectile('bullet', sx - 10, sy - 5, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'takichip'; pr.w = 20; pr.h = 10; pr.life = 3; g.projectiles.push(pr);
      Sfx.play('spit'); this.chips--;
      if (this.chips > 0) this.timer = 0.3; else { this.state = 'recover'; this.timer = 0.8; }
    }
    if (this.state === 'tele_takirain' && this.timer <= 0) {   // Takis tossed high that rain down
      const pr = new Projectile('seed', bc - 8, this.y + 10, clamp((pcx - bc) * rand(0.5, 1.4), -640, 640), rand(-780, -560)); pr.skin = 'takichip'; pr.w = 18; pr.h = 10; pr.grav = 1150; g.projectiles.push(pr);
      Sfx.play('spit'); this.chips--;
      if (this.chips > 0) this.timer = 0.16; else { this.state = 'recover'; this.timer = 0.9; }
    }
    if (this.state === 'tele_roll') { this.facing = pcx < bc ? -1 : 1; this.rolling = true; this.rollSpin = (this.rollSpin || 0) + dt * 10; if (this.timer <= 0) { this.state = 'rolling'; Sfx.play('rumble'); } }
    if (this.state === 'rolling') {   // a rolling ball of Beni: jump over him!
      this.vx = this.facing * (this.phase === 2 ? 560 : 470); this.rollSpin += dt * 14 * this.facing;
      if (Math.random() < 0.6) g.dust(bc - this.facing * 30, this.y + this.h, 1);
      if ((this.facing < 0 && this.x <= A.x1 + 4) || (this.facing > 0 && this.x + this.w >= A.x2 - 4) || this.hitWallL || this.hitWallR) {
        g.shake = 12; Sfx.play('slam'); this.rolls--; this.vx = 0;
        if (this.rolls > 0) { this.facing *= -1; this.state = 'tele_roll'; this.timer = 0.35; } else { this.state = 'recover'; this.timer = 0.9; this.rolling = false; }
      }
    } else if (this.state !== 'tele_roll') this.rolling = false;
  }
  draw(ctx, t) {
    if (!this.rolling || this.dying) return super.draw(ctx, t);
    // curled up into a grey hoodie ball, his face and hair spinning around
    const f = this.flash > 0, bc = this.x + this.w / 2, r = 46, cy = this.y + this.h - r;
    ctx.save(); ctx.translate(bc, cy);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 0, r, r * 0.9, 7);
    ctx.rotate(this.rollSpin || 0);
    ctx.fillStyle = f ? '#fff' : '#a4a29c'; Draw.circ(ctx, 0, 0, r); ctx.fillStyle = f ? '#fff' : '#8a8882'; Draw.circ(ctx, 0, 0, r * 0.78);
    ctx.strokeStyle = f ? '#fff' : '#7a7872'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0.3, 2.6); ctx.stroke();
    ctx.fillStyle = f ? '#fff' : '#6a4426'; Draw.ell(ctx, 0, -r * 0.55, r * 0.58, r * 0.34);
    ctx.fillStyle = f ? '#fff' : '#d9a47c'; Draw.ell(ctx, 0, -r * 0.28, r * 0.36, r * 0.24);
    ctx.fillStyle = '#2a1a10'; Draw.circ(ctx, -9, -r * 0.3, 2.6); Draw.circ(ctx, 9, -r * 0.3, 2.6);
    ctx.restore();
    if (this.lineT > 0) drawBubble(ctx, bc, this.y - 8, this.line);
  }
}

// A little Emma that Silas shoots out. She runs at you and BITES if you get too close (slash her!).
class EmmaPup {
  constructor(x, y, vx, vy) {
    this.w = 26; this.h = 22; this.x = x - 13; this.y = y; this.vx = vx; this.vy = vy;
    this.hp = 2; this.flash = 0; this.kb = 0; this.dead = false; this.contact = 1; this.shards = 0; this.summoned = true;
    this.anim = Math.random() * 10; this.facing = Math.sign(vx) || 1; this.biteCd = 0.8; this.biteT = 0; this.life = 12;
  }
  update(dt, g) {
    this.anim += dt; this.flash -= dt; this.biteCd -= dt; this.biteT -= dt; this.life -= dt;
    if (this.life <= 0) { this.dead = true; g.smoke(this.x + 13, this.y + 11, 6); return; }
    const p = g.player, dx = (p.x + p.w / 2) - (this.x + this.w / 2), dist = Math.hypot(dx, (p.y + p.h / 2) - (this.y + this.h / 2));
    if (this.kb > 0) { this.kb -= dt; this.vx = approach(this.vx, 0, 900 * dt); }
    else if (this.onGround && this.biteT <= 0) {
      this.facing = Math.sign(dx) || this.facing;
      if (dist < 95 && this.biteCd <= 0) { this.vx = this.facing * 430; this.vy = -280; this.biteT = 0.4; this.biteCd = 1.5; Sfx.play('bark'); }   // BITE lunge!
      else this.vx = approach(this.vx, this.facing * 85, 600 * dt);
    }
    this.vy = Math.min(this.vy + PHYS.GRAV * dt, PHYS.MAXFALL);
    moveEntity(g.world, this, dt);
  }
  hurt(dmg, dir, g) {
    this.hp -= dmg; this.flash = 0.12;
    if (dir) { this.vx = dir * 240; this.kb = 0.2; }
    g.burst(this.x + this.w / 2, this.y + this.h / 2, 6, '#c8a070', 160);
    if (this.hp <= 0) g.killEnemy(this);
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), run = Math.sin(this.anim * 18) * 3, biting = this.biteT > 0;
    ctx.save(); ctx.translate(this.x + this.w / 2, this.y + this.h); ctx.scale(this.facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 13, 3);
    ctx.strokeStyle = c('#8a6a44'); ctx.lineWidth = 3; ctx.lineCap = 'round';
    Draw.line(ctx, -8, -8, -9 + run, -1); Draw.line(ctx, -3, -8, -3 - run, -1); Draw.line(ctx, 4, -8, 4 + run, -1); Draw.line(ctx, 8, -8, 8 - run, -1);
    Draw.line(ctx, -12, -12, -16, -18 + Math.sin(this.anim * 20) * 2);   // wagging tail
    ctx.fillStyle = f ? '#fff' : shade(ctx, -2, -14, 12, '#d8b888', '#a88a5a', '#4a3a20'); Draw.ell(ctx, -2, -11, 12, 6.5);
    ctx.save(); ctx.translate(9, -17); ctx.scale(0.75, 0.75); if (biting) ctx.rotate(0.25);
    drawHead(ctx, 'emma', t, { flash: f });
    ctx.restore();
    if (biting && !f) { ctx.fillStyle = '#ffffff'; Draw.poly(ctx, [14, -12, 16, -9, 18, -12]); Draw.poly(ctx, [18, -12, 20, -9, 22, -12]); }
    ctx.restore();
  }
}
