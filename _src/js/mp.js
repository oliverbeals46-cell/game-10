// =====================================================================================
// MULTIPLAYER (online, 2 players, random partner)
//   1v1 BATTLE: fight another player with your attacks. Knock out their health first to win.
//   CO-OP BOSS: team up against one of 4 bosses that ONLY exist in multiplayer.
//   Winning gives tokens. You never see the other player's name, and there is no chat.
// The two browsers talk straight to each other (PeerJS / WebRTC). The first player in a
// queue waits in a "slot"; the next one who looks for a match finds them and joins.
// In co-op the player who waited (the host) runs the boss and sends it to the other player.
// =====================================================================================

// ---------------- the 4 MULTIPLAYER-ONLY BOSSES ----------------
// Shared rules for them: their own health and "ENRAGED" message, and they only hurt you
// with their body and their attacks (so each player's game can check its own hits).
class MPBossBase extends GraveWarden {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.maxHp = this.hp = 150;   // two players, so lots of health
    this.mpBoss = true;
  }
  toIdle() { this.state = 'idle'; this.timer = this.phase === 2 ? 0.35 : 0.6; }   // HARD: short breaks
  hurt(dmg, g) {
    if (this.dying || this.state === 'intro' || this.hidden) return false;
    this.hp -= dmg; this.flash = 0.1;
    g.burst(this.x + this.w / 2 + rand(-20, 20), this.y + this.h / 2 + rand(-20, 20), 8, this.fx[1], 220);
    if (this.phase === 1 && this.hp <= this.maxHp / 2) {
      this.phase = 2; this.state = 'roar'; this.timer = 1.2; this.vx = 0;
      g.shake = 18; Sfx.play('roar'); g.toast(`${this.name} is ENRAGED!`, 2.2);
    }
    if (this.hp <= 0) { this.hp = 0; this.dying = true; this.state = 'dying'; this.timer = 2.6; this.vx = 0; Sfx.play('roar'); }
    return true;
  }
  aimAt(g) { const p = g.player; return { x: p.x + p.w / 2, y: p.y + p.h / 2 }; }
}

// 1) THE ECLIPSE: a black sun that floats above the arena. Its corona burns. One giant eye watches you.
class EclipseBoss extends MPBossBase {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.w = 120; this.h = 120; this.name = 'THE ECLIPSE';
    this.fx = ['#ffffff', '#ffb030', '#8a1a00'];
    this.moves = ['flares', 'beams', 'orbs', 'dive', 'rain', 'flares', 'dive'];
    this.y = arena.ceilY - 140; this.x = (arena.x1 + arena.x2) / 2 - this.w / 2;
    this.hoverY = arena.floorY - 205 - this.h / 2; this.eyeX = 0; this.eyeY = 0;
  }
  hitbox() { return this.hidden ? { x: -9999, y: -9999, w: 0, h: 0 } : { x: this.x + 14, y: this.y + 14, w: this.w - 28, h: this.h - 28 }; }
  chooseAttack() {
    const opts = this.moves.filter((a) => a !== this.last), a = opts[Math.floor(Math.random() * opts.length)];
    this.last = a; this.state = 'tele_' + a; this.timer = a === 'dive' ? 0.8 : 0.55;
    if (a === 'dive') this.diveX = clamp(this.aimAt(this.g).x, this.arena.x1 + this.w / 2, this.arena.x2 - this.w / 2);
  }
  update(dt, g) {
    this.g = g;
    this.anim += dt; this.flash -= dt; this.timer -= dt;
    const A = this.arena, tg = this.aimAt(g), bc = this.x + this.w / 2, by = this.y + this.h / 2;
    const ang = Math.atan2(tg.y - by, tg.x - bc); this.eyeX = Math.cos(ang) * 10; this.eyeY = Math.sin(ang) * 8;
    const float = () => {   // drift toward the target, bobbing
      this.x += (clamp(tg.x - this.w / 2, A.x1 + 10, A.x2 - this.w - 10) - this.x) * Math.min(1, dt * (this.phase === 2 ? 1.6 : 1.1));
      this.y += (this.hoverY + Math.sin(this.anim * 2) * 16 - this.y) * Math.min(1, dt * 3);
    };
    switch (this.state) {
      case 'intro': this.y += (this.hoverY - this.y) * Math.min(1, dt * 1.6); if (this.timer <= 0) { this.toIdle(); g.shake = 10; Sfx.play('roar'); } break;
      case 'idle': float(); if (this.timer <= 0) this.chooseAttack(); break;
      case 'recover': float(); if (this.timer <= 0) this.toIdle(); break;
      case 'roar': if (this.timer <= 0) this.toIdle(); break;
      case 'tele_flares':   // SOLAR FLARES: a burst of fireballs in every direction
        if (this.timer <= 0) {
          const n = this.phase === 2 ? 14 : 10, off = Math.random();
          for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2, pr = new Projectile('seed', bc - 7, by - 7, Math.cos(a) * 300, Math.sin(a) * 300); pr.skin = 'ember'; pr.grav = 0; pr.life = 3; g.projectiles.push(pr); }
          Sfx.play('spit'); g.shake = 6;
          this.flaresLeft = (this.flaresLeft || (this.phase === 2 ? 3 : 2)) - 1;
          if (this.flaresLeft > 0) this.timer = 0.45; else { this.state = 'recover'; this.timer = 0.7; }
        }
        break;
      case 'tele_beams':   // SUN BEAMS: a warning line, then a beam along the floor AND one in the air
        if (this.timer <= 0) {
          for (const y of [A.floorY - 32, A.floorY - 165]) { const pr = new Projectile('beam', A.x1, y, 0, 0); pr.w = A.x2 - A.x1; pr.col = this.fx; g.projectiles.push(pr); }
          if (this.phase === 2) { const pr = new Projectile('beam', A.x1, A.floorY - 290, 0, 0); pr.w = A.x2 - A.x1; pr.col = this.fx; pr.warn = 1.4; g.projectiles.push(pr); }
          Sfx.play('aim'); this.state = 'recover'; this.timer = 1.3;
        }
        break;
      case 'tele_orbs': if (this.timer <= 0) { this.spawnOrbs(g); if (this.phase === 2) this.spawnOrbs(g); this.state = 'recover'; this.timer = 1.0; } break;
      case 'tele_rain': if (this.timer <= 0) { g.spawnDebris(this.phase === 2 ? 9 : 6); g.shake = 10; Sfx.play('rumble'); this.state = 'recover'; this.timer = 1.0; } break;
      case 'tele_dive':   // ECLIPSE DIVE: a red mark shows where it will SLAM down
        this.y += (this.hoverY - 40 - this.y) * Math.min(1, dt * 4);
        this.x += (this.diveX - this.w / 2 - this.x) * Math.min(1, dt * 5);
        if (this.timer <= 0) { this.state = 'dive'; this.vy = 200; Sfx.play('roar'); }
        break;
      case 'dive':
        this.vy = Math.min(this.vy + 3200 * dt, 1500); this.y += this.vy * dt;
        if (this.y + this.h >= A.floorY) {
          this.y = A.floorY - this.h; g.shake = 18; Sfx.play('slam'); g.dust(bc, A.floorY, 20);
          this.waveType = 'wave'; g.spawnShockwaves(this);
          if (this.phase === 2) { const sp = 300; for (const d of [-1, 1]) { const pr = new Projectile('seed', bc - 7, A.floorY - 60, d * sp, -500); pr.skin = 'ember'; g.projectiles.push(pr); } }
          this.state = 'grounded'; this.timer = 0.9;   // a chance to hit it!
        }
        break;
      case 'grounded': if (this.timer <= 0) { this.state = 'recover'; this.timer = 0.4; } break;
      case 'dying':
        g.shake = Math.max(g.shake, 6); this.y += 40 * dt;
        if (Math.random() < 0.4) g.burst(bc + rand(-50, 50), by + rand(-50, 50), 10, Math.random() < 0.5 ? '#ffb030' : '#ffffff', 260);
        if (this.timer <= 0) { this.dead = true; g.burst(bc, by, 60, '#ffb030', 480); g.onBossDefeated(this); }
        break;
    }
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const cx = this.x + this.w / 2, cy = this.y + this.h / 2, R = 46;
    ctx.save();
    if (this.state === 'tele_dive' && this.diveX !== undefined) {   // the warning mark
      ctx.strokeStyle = `rgba(255,60,30,${0.5 + Math.sin(t * 30) * 0.4})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(this.diveX, this.arena.floorY - 3, 60, 9, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // the corona: flame spikes all the way around
    setGlow(ctx, p2 ? '#ff3a1a' : '#ffa020', 30);
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + t * (p2 ? 0.9 : 0.5), L = R + 18 + Math.sin(t * 6 + i * 1.7) * 7 + (p2 ? 6 : 0);
      ctx.fillStyle = c(i % 2 ? (p2 ? '#ff5a1a' : '#ffb030') : (p2 ? '#ffd040' : '#ffe080'));
      Draw.poly(ctx, [cx + Math.cos(a - 0.17) * (R - 2), cy + Math.sin(a - 0.17) * (R - 2), cx + Math.cos(a) * L, cy + Math.sin(a) * L, cx + Math.cos(a + 0.17) * (R - 2), cy + Math.sin(a + 0.17) * (R - 2)]);
    }
    ctx.fillStyle = c(p2 ? '#ff6a20' : '#ffc040'); Draw.circ(ctx, cx, cy, R + 4);
    clearGlow(ctx);
    // the black disc
    const g2 = ctx.createRadialGradient(cx - 12, cy - 14, 4, cx, cy, R);
    g2.addColorStop(0, f ? '#ffffff' : '#2a1a3a'); g2.addColorStop(1, f ? '#ffffff' : '#050208');
    ctx.fillStyle = g2; Draw.circ(ctx, cx, cy, R);
    // the eye
    const ex = cx + this.eyeX, ey = cy + this.eyeY;
    ctx.fillStyle = c('#f4ecd8'); Draw.ell(ctx, ex, ey, 22, this.state === 'grounded' ? 6 : 14);
    if (this.state !== 'grounded') {
      setGlow(ctx, '#ff2a1a', 14); ctx.fillStyle = c(p2 ? '#ff1a1a' : '#e8401a'); Draw.circ(ctx, ex + this.eyeX * 0.4, ey + this.eyeY * 0.4, 9); clearGlow(ctx);
      ctx.fillStyle = c('#0a0204'); Draw.ell(ctx, ex + this.eyeX * 0.45, ey + this.eyeY * 0.45, 2.6, 7);
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; Draw.circ(ctx, ex - 7, ey - 5, 2.6);
    }
    ctx.restore();
  }
}

// 2) THE STORM GOLEM: a giant of cracked stone with glowing blue runes. It calls down lightning.
class StormGolemBoss extends MPBossBase {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.w = 130; this.h = 150; this.name = 'THE STORM GOLEM';
    this.fx = ['#ffffff', '#7ad0ff', '#1a3a7a'];
    this.moves = ['charge', 'leap', 'pillars', 'roller', 'quake', 'orbs', 'pillars'];
    this.rollSkin = 'boulder'; this.shotSkin = 'rock';
  }
  chooseAttack() { super.chooseAttack(); if (this.state === 'tele_quake') this.timer = 0.7; }
  spawnPillars(g) { super.spawnPillars(g); if (this.phase === 2) setTimeout(() => { if (!this.dead && !this.dying) super.spawnPillars(g); }, 600); }
  update(dt, g) {
    super.update(dt, g);
    if (this.state === 'tele_quake' && this.timer <= 0) {   // STORM QUAKE: it pounds the ground; rocks fall and shockwaves roll out
      g.shake = 16; Sfx.play('slam'); g.dust(this.x + this.w / 2, this.y + this.h, 20);
      g.spawnDebris(this.phase === 2 ? 8 : 5); g.spawnShockwaves(this);
      this.state = 'recover'; this.timer = 0.8;
    }
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, by = this.y + this.h, sq = this.squash * 8;
    const swing = this.state === 'charge' ? Math.sin(this.anim * 14) * 10 : Math.sin(this.anim * 2) * 3;
    const rune = p2 ? '#bff0ff' : '#5ac8ff';
    ctx.save(); ctx.translate(bc, by); ctx.scale(this.facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 66, 10);
    const stone = (x, y, w, h, r) => { ctx.fillStyle = f ? '#ffffff' : lin(ctx, x, y, x + w, y + h, ['#9aa4b0', '#5a6470', '#262c34']); Draw.rr(ctx, x, y, w, h, r); ctx.fill(); };
    stone(-46, -50, 34, 50, 8); stone(12, -50, 34, 50, 8);                               // legs
    stone(-62, -128 + sq, 124, 86 - sq, 22);                                            // body
    stone(-86, -122 + sq + swing, 34, 84, 14); stone(52, -122 + sq - swing, 34, 84, 14);   // arms
    stone(-30, -158 + sq, 60, 38, 12);                                                  // head
    if (!f) {   // glowing runes and cracks
      setGlow(ctx, rune, 12); ctx.strokeStyle = rune; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-30, -110 + sq); ctx.lineTo(-10, -92 + sq); ctx.lineTo(-24, -72 + sq); ctx.moveTo(18, -114 + sq); ctx.lineTo(6, -96 + sq); ctx.lineTo(24, -80 + sq); ctx.lineTo(10, -60 + sq); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-74, -100 + swing + sq); ctx.lineTo(-64, -80 + swing + sq); ctx.moveTo(66, -100 - swing + sq); ctx.lineTo(74, -78 - swing + sq); ctx.stroke();
      ctx.fillStyle = rune; Draw.rr(ctx, -20, -146 + sq, 14, 7, 3); ctx.fill(); Draw.rr(ctx, 8, -146 + sq, 14, 7, 3); ctx.fill();   // eyes
      for (const [x, y] of [[-60, -132], [56, -134]]) { ctx.fillStyle = '#9ae8ff'; Draw.poly(ctx, [x - 7, y + sq, x, y - 18 + sq, x + 7, y + sq]); }   // crystals
      clearGlow(ctx);
      if (p2 || this.state === 'tele_pillars') {   // little sparks of lightning
        ctx.strokeStyle = 'rgba(200,240,255,0.9)'; ctx.lineWidth = 1.5; const s = Math.floor(t * 20);
        ctx.beginPath(); ctx.moveTo(-70, -150 + (s % 7)); ctx.lineTo(-58, -168); ctx.lineTo(-66, -176); ctx.moveTo(70, -150 + (s % 5)); ctx.lineTo(62, -170); ctx.lineTo(72, -178); ctx.stroke();
      }
    }
    ctx.restore();
  }
}

// 3) THE SHADOW KNIGHT: dark armor, a purple glowing visor, a ragged cape and a huge sword.
class ShadowKnightBoss extends MPBossBase {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.w = 90; this.h = 140; this.name = 'THE SHADOW KNIGHT';
    this.fx = ['#ffffff', '#c080ff', '#3a0a6a'];
    this.moves = ['charge', 'leap', 'sweep', 'port', 'slashes', 'spit', 'slashes'];
    this.shotSkin = 'ember';
  }
  chooseAttack() { super.chooseAttack(); if (this.state === 'tele_slashes') { this.timer = 0.45; this.slashesLeft = this.phase === 2 ? 4 : 3; } }
  update(dt, g) {
    super.update(dt, g);
    if (this.state === 'tele_slashes' && this.timer <= 0) {   // SHADOW SLASHES: sword waves fly along the floor AND through the air
      const p = g.player, d = p.x + p.w / 2 < this.x + this.w / 2 ? -1 : 1, bc = this.x + this.w / 2;
      this.facing = d; this.swingT = 0.2; Sfx.play('swing');
      const low = new Projectile('wave', bc + d * 30 - 13, this.arena.floorY - 26, d * (this.phase === 2 ? 560 : 470), 0); g.projectiles.push(low);
      if (this.slashesLeft % 2 === 0) { const hi = new Projectile('seed', bc + d * 30 - 7, this.y + 40, d * 520, 0); hi.skin = 'ember'; hi.grav = 0; hi.life = 2.5; g.projectiles.push(hi); }
      this.slashesLeft--;
      if (this.slashesLeft > 0) this.timer = 0.38; else { this.state = 'recover'; this.timer = 0.7; }
    }
    this.swingT = Math.max(0, (this.swingT || 0) - dt);
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, by = this.y + this.h, sq = this.squash * 6, walk = this.state === 'charge' ? Math.sin(this.anim * 16) * 6 : 0;
    const glow = p2 ? '#ff60ff' : '#c080ff';
    ctx.save(); ctx.translate(bc, by); ctx.scale(this.facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 46, 8);
    ctx.fillStyle = c('#3a0a14'); ctx.beginPath(); ctx.moveTo(-20, -112 + sq); ctx.quadraticCurveTo(-56, -60, -44 - Math.sin(t * 3) * 6, -4); ctx.lineTo(-30, -14); ctx.lineTo(-22, -2); ctx.lineTo(-12, -16); ctx.lineTo(8, -100 + sq); ctx.fill();   // cape
    const steel = (x, y, w, h, r) => { ctx.fillStyle = f ? '#ffffff' : lin(ctx, x, y, x + w, y, ['#3a3e4a', '#6a7080', '#1a1c24']); Draw.rr(ctx, x, y, w, h, r); ctx.fill(); };
    steel(-22, -52 + walk * 0.3, 18, 52, 5); steel(4, -52 - walk * 0.3, 18, 52, 5);   // legs
    steel(-28, -112 + sq, 56, 64, 12);                                             // chest
    ctx.fillStyle = c('#20222a'); Draw.rr(ctx, -30, -60 + sq, 60, 10, 4); ctx.fill();   // belt
    steel(-36, -116 + sq, 22, 18, 8); steel(14, -116 + sq, 22, 18, 8);              // shoulders
    steel(-20, -148 + sq, 40, 40, 12);                                             // helmet
    ctx.fillStyle = c('#8a1a2a'); Draw.poly(ctx, [-4, -148 + sq, 0, -168 + sq - Math.sin(t * 5) * 2, 10, -170 + sq, 6, -148 + sq]);   // plume
    if (!f) { setGlow(ctx, glow, 14); ctx.fillStyle = glow; Draw.rr(ctx, -12, -132 + sq, 30, 5, 2); ctx.fill(); clearGlow(ctx); }   // glowing visor
    // the big sword
    const sw = this.swingT > 0 ? -1.2 + (0.2 - this.swingT) * 9 : (this.state === 'charge' ? 0.3 : -0.4);
    ctx.save(); ctx.translate(26, -78 + sq); ctx.rotate(sw);
    ctx.fillStyle = c('#2a2a32'); ctx.fillRect(-3, -6, 6, 20); ctx.fillStyle = c('#c8a040'); ctx.fillRect(-12, -8, 24, 5);
    if (!f) setGlow(ctx, glow, 12); ctx.fillStyle = c(p2 ? '#f0d0ff' : '#d8d0f0'); Draw.poly(ctx, [-5, -8, 5, -8, 3, -96, 0, -106, -3, -96]); clearGlow(ctx);
    ctx.restore();
    steel(16, -86 + sq, 16, 14, 6);   // fist on the sword
    ctx.restore();
  }
}

// 4) THE PUMPKIN KING: a giant jack-o'-lantern with a burning grin, a golden crown and vine arms.
class PumpkinKingBoss extends MPBossBase {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.w = 120; this.h = 130; this.name = 'THE PUMPKIN KING';
    this.fx = ['#ffffff', '#ff8a1a', '#6a2a00'];
    this.moves = ['leap', 'roller', 'spit', 'rain', 'pillars', 'seedstorm', 'charge', 'seedstorm'];
    this.shotSkin = 'ember'; this.debrisSkin = 'corn'; this.rollSkin = 'boulder';
  }
  chooseAttack() { super.chooseAttack(); if (this.state === 'tele_seedstorm') { this.timer = 0.5; this.stormsLeft = this.phase === 2 ? 3 : 2; } }
  update(dt, g) {
    super.update(dt, g);
    if (this.state === 'tele_seedstorm' && this.timer <= 0) {   // SEED STORM: a fan of burning seeds aimed at you
      const p = g.player, bc = this.x + this.w / 2, sy = this.y + 50, a0 = Math.atan2(p.y + p.h / 2 - sy, p.x + p.w / 2 - bc), n = this.phase === 2 ? 9 : 7;
      this.facing = p.x + p.w / 2 < bc ? -1 : 1;
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.14, pr = new Projectile('seed', bc - 7, sy - 7, Math.cos(a) * 440, Math.sin(a) * 440); pr.skin = 'ember'; pr.grav = 200; g.projectiles.push(pr); }
      Sfx.play('spit'); this.stormsLeft--;
      if (this.stormsLeft > 0) this.timer = 0.5; else { this.state = 'recover'; this.timer = 0.7; }
    }
  }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), p2 = this.phase === 2;
    const bc = this.x + this.w / 2, by = this.y + this.h, sq = this.squash * 8, wob = Math.sin(this.anim * 3) * 3;
    const fire = p2 ? '#ff3a1a' : '#ffb020';
    ctx.save(); ctx.translate(bc, by); ctx.scale(this.facing, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, 0, 0, 58, 9);
    ctx.strokeStyle = c('#2a6a1a'); ctx.lineWidth = 9; ctx.lineCap = 'round';   // vine legs + arms
    ctx.beginPath(); ctx.moveTo(-20, -30); ctx.quadraticCurveTo(-30, -14, -24, 0); ctx.moveTo(20, -30); ctx.quadraticCurveTo(30, -14, 24, 0); ctx.stroke();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-44, -60 + sq); ctx.quadraticCurveTo(-74, -50 + wob, -70, -20); ctx.moveTo(44, -60 + sq); ctx.quadraticCurveTo(74, -70 - wob, 66, -96); ctx.stroke();
    ctx.fillStyle = c('#3a8a2a'); Draw.ell(ctx, -70, -18, 7, 5); Draw.ell(ctx, 66, -98, 7, 5);
    // the pumpkin head
    for (const [ox, w] of [[-34, 30], [34, 30], [-14, 32], [14, 32], [0, 30]]) { ctx.fillStyle = f ? '#ffffff' : lin(ctx, ox - w, -130, ox + w, -20, ['#ffb050', '#ff7a10', '#8a3000']); Draw.ell(ctx, ox, -72 + sq * 0.5, w, 52 - sq * 0.4); }
    ctx.fillStyle = c('#3a6a1a'); Draw.rr(ctx, -6, -138 + sq, 12, 18, 4); ctx.fill();   // stem
    ctx.fillStyle = c('#4aa02a'); Draw.ell(ctx, -22, -122 + sq, 16, 6, -0.3); Draw.ell(ctx, 22, -122 + sq, 16, 6, 0.3);   // leaf collar
    ctx.fillStyle = c('#ffd040'); Draw.poly(ctx, [-26, -128 + sq, -26, -150 + sq, -16, -140 + sq, -8, -156 + sq, 0, -142 + sq, 8, -156 + sq, 16, -140 + sq, 26, -150 + sq, 26, -128 + sq]);   // crown
    ctx.fillStyle = c('#ff3a6a'); Draw.circ(ctx, 0, -138 + sq, 3);
    if (!f) {   // the burning carved face
      setGlow(ctx, fire, 18); ctx.fillStyle = p2 ? '#ffe060' : '#ffd060';
      Draw.poly(ctx, [-36, -86 + sq, -14, -86 + sq, -24, -106 + sq]); Draw.poly(ctx, [14, -86 + sq, 36, -86 + sq, 24, -106 + sq]);   // eyes
      Draw.poly(ctx, [-6, -70 + sq, 6, -70 + sq, 0, -80 + sq]);   // nose
      ctx.beginPath(); ctx.moveTo(-40, -56 + sq); for (let i = 0; i <= 8; i++) ctx.lineTo(-40 + i * 10, -56 + sq + (i % 2 ? 9 : 0)); ctx.lineTo(40, -42 + sq); for (let i = 8; i >= 0; i--) ctx.lineTo(-40 + i * 10, -42 + sq + (i % 2 ? -7 : 0)); ctx.fill();   // jagged grin
      clearGlow(ctx);
    }
    ctx.restore();
  }
}

// ---------------- the network (PeerJS online, or a test mode on one computer) ----------------
const MPNet = {
  SLOTS: 5,
  loadLib() {
    return new Promise((res, rej) => {
      const P = window.Peer || (window.peerjs && window.peerjs.Peer);
      if (P) return res(P);
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
      s.onload = () => { const L = window.Peer || (window.peerjs && window.peerjs.Peer); L ? res(L) : rej(new Error('nolib')); };
      s.onerror = () => rej(new Error('nolib'));
      document.head.appendChild(s);
    });
  },
  wrapPeerConn(c, peers) {   // the same simple shape for both kinds of connection
    const h = { data: () => {}, close: () => {} }; let closed = false;
    c.on('data', (d) => h.data(d));
    const bye = () => { if (closed) return; closed = true; h.close(); };
    c.on('close', bye); c.on('error', bye);
    return {
      send: (m) => { try { if (c.open) c.send(m); } catch (e) { /* ignore */ } },
      onData: (fn) => (h.data = fn), onClose: (fn) => (h.close = fn),
      close: () => { closed = true; try { c.close(); } catch (e) { /* ignore */ } setTimeout(() => peers.forEach((p) => { try { p.destroy(); } catch (e) { /* ignore */ } }), 500); },
    };
  },
  // Find a random partner in this queue. Calls back with { conn, role: 'host' | 'guest' }.
  find(queue, onFound, onFail) {
    if (/mplocal/.test(location.search)) return this.findLocal(queue, onFound);
    let stop = false;
    const all = new Set(), kill = (p) => { try { p.destroy(); } catch (e) { /* ignore */ } all.delete(p); };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      let Peer;
      try { Peer = await this.loadLib(); } catch (e) { if (!stop) onFail('lib'); return; }
      const newPeer = (id) => new Promise((res, rej) => {
        let open = false; const p = id ? new Peer(id, { debug: 0 }) : new Peer({ debug: 0 }); all.add(p);
        const to = setTimeout(() => { if (!open) { kill(p); rej(new Error('timeout')); } }, 9000);
        p.on('open', () => { open = true; clearTimeout(to); res(p); });
        p.on('error', (e) => { if (!open) { clearTimeout(to); kill(p); rej(e); } });
      });
      const tryJoin = (me, slotId) => new Promise((res) => {
        let done = false; const c = me.connect(slotId, { reliable: true });
        const fin = (v) => { if (done) return; done = true; me.off('error', onErr); clearTimeout(to); res(v); };
        const onErr = (e) => { if (e && e.type === 'peer-unavailable' && String(e.message || '').includes(slotId)) fin(null); };
        me.on('error', onErr);
        const to = setTimeout(() => { try { c.close(); } catch (e) { /* ignore */ } fin(null); }, 4500);
        c.on('open', () => c.send({ t: 'join', v: MP.V }));
        c.on('data', (d) => { if (d && d.t === 'welcome') fin(c); else if (d && d.t === 'busy') { try { c.close(); } catch (e) { /* ignore */ } fin(null); } });
      });
      const scan = async (upTo) => {   // look for someone already waiting
        let me; try { me = await newPeer(); } catch (e) { return null; }
        for (let i = 1; i <= upTo && !stop; i++) { const c = await tryJoin(me, `${queue}-${i}`); if (c) return { c, me }; }
        kill(me); return null;
      };
      let fails = 0;
      while (!stop) {
        const found = await scan(this.SLOTS);
        if (stop) return;
        if (found) { onFound({ conn: this.wrapPeerConn(found.c, [found.me]), role: 'guest' }); return; }
        // nobody waiting: wait in the first free slot
        let host = null, slot = 0;
        for (let i = 1; i <= this.SLOTS && !stop; i++) { try { host = await newPeer(`${queue}-${i}`); slot = i; break; } catch (e) { if (!(e && e.type === 'unavailable-id')) { fails++; break; } } }
        if (stop) return;
        if (!host) { if (fails >= 3) { onFail('net'); return; } await sleep(2500); continue; }
        fails = 0;
        const got = await new Promise((res) => {
          let matched = false, done = false;
          const fin = (v) => { if (done) return; done = true; clearInterval(iv); clearTimeout(to); res(v); };
          host.on('connection', (c) => c.on('data', (d) => {
            if (!d || d.t !== 'join') return;
            if (matched || stop) { c.send({ t: 'busy' }); return; }
            matched = true; c.send({ t: 'welcome' }); fin({ conn: this.wrapPeerConn(c, [host]), role: 'host' });
          }));
          const iv = setInterval(async () => {   // two people waiting at once? the one in the higher slot goes and joins the other
            if (matched || stop || slot <= 1) return;
            const f2 = await scan(slot - 1);
            if (f2 && !matched && !stop) { matched = true; kill(host); fin({ conn: this.wrapPeerConn(f2.c, [f2.me]), role: 'guest' }); }
            else if (f2) { try { f2.c.close(); } catch (e) { /* ignore */ } kill(f2.me); }
          }, 7000);
          const to = setTimeout(() => fin(null), 30000);
          const chk = setInterval(() => { if (stop) { clearInterval(chk); fin(null); } }, 300);
        });
        if (got) { onFound(got); return; }
        kill(host);
      }
    })();
    return { cancel: () => { stop = true; all.forEach(kill); } };
  },
  // Test mode (?mplocal in the address): two tabs on the same computer find each other.
  findLocal(queue, onFound) {
    const bc = new BroadcastChannel('hh-mp-local'), me = Math.random().toString(36).slice(2);
    let paired = false;
    const conn = (other) => {
      const h = { data: () => {}, close: () => {} };
      bc.onmessage = (e) => { const m = e.data; if (m.to !== me || m.from !== other) return; if (m.k === 'm') h.data(m.d); if (m.k === 'bye') h.close(); };
      return { send: (d) => bc.postMessage({ k: 'm', to: me === other ? '' : other, from: me, d }), onData: (fn) => (h.data = fn), onClose: (fn) => (h.close = fn), close: () => { bc.postMessage({ k: 'bye', to: other, from: me }); setTimeout(() => bc.close(), 200); } };
    };
    bc.onmessage = (e) => {
      const m = e.data; if (paired || m.q !== queue) return;
      if (m.k === 'look' && m.from !== me && me < m.from) { paired = true; clearInterval(iv); bc.postMessage({ k: 'pair', q: queue, to: m.from, from: me }); onFound({ conn: conn(m.from), role: 'host' }); }
      if (m.k === 'pair' && m.to === me) { paired = true; clearInterval(iv); onFound({ conn: conn(m.from), role: 'guest' }); }
    };
    const iv = setInterval(() => bc.postMessage({ k: 'look', q: queue, from: me }), 400);
    return { cancel: () => { clearInterval(iv); paired = true; bc.close(); } };
  },
};

// ---------------- the match ----------------
const MP = {
  V: 1,
  BOSSES: {
    eclipse: { name: 'THE ECLIPSE', cls: () => EclipseBoss, theme: 60, blurb: 'A black sun with one giant eye. Solar flares, sun beams and a crushing dive.' },
    golem: { name: 'THE STORM GOLEM', cls: () => StormGolemBoss, theme: 30, blurb: 'A stone giant full of lightning. Pillars of light, rolling boulders and quakes.' },
    knight: { name: 'THE SHADOW KNIGHT', cls: () => ShadowKnightBoss, theme: 50, blurb: 'A cursed knight with a giant sword. Sword waves, teleports and charges.' },
    pumpkin: { name: 'THE PUMPKIN KING', cls: () => PumpkinKingBoss, theme: 10, blurb: 'A giant jack-o\'-lantern king. Seed storms, falling corn and leap slams.' },
  },
  PVP_HP: 20, COOP_LIVES: 3, WIN_PVP: 300, WIN_COOP: 600,
  finder: null, conn: null, active: false,

  // ---- menus ----
  open() {
    const grid = document.getElementById('mp-bosses'); grid.innerHTML = '';
    for (const [id, b] of Object.entries(this.BOSSES)) {
      const card = document.createElement('button'); card.className = 'mp-boss';
      card.innerHTML = `<canvas width="200" height="150"></canvas><b>${b.name}</b><span>${b.blurb}</span>`;
      card.addEventListener('click', () => { Sfx.play('click'); this.search('coop', id); });
      grid.appendChild(card);
      this.drawBossCard(card.querySelector('canvas'), id);
    }
    UI.show('mp');
  },
  drawBossCard(cv, id) {
    const x = cv.getContext('2d'), A = { x1: 0, x2: 200, floorY: 140, ceilY: 0 }, b = new (this.BOSSES[id].cls())(0, 0, A);
    b.state = 'idle'; b.facing = -1; const s = Math.min(1, 125 / (b.h + 40)); x.translate(100, 140); x.scale(s, s);
    b.x = -b.w / 2; b.y = -b.h; if (id === 'eclipse') b.y = -b.h - 10; b.draw(x, 1);
  },
  search(mode, bossId) {
    this.cancelSearch();
    this.mode = mode; this.bossId = bossId || null;
    document.getElementById('mp-wait-title').textContent = mode === 'pvp' ? '1v1 BATTLE' : `CO-OP: ${this.BOSSES[bossId].name}`;
    document.getElementById('mp-wait-msg').textContent = 'Looking for another player...';
    UI.show('mpwait');
    this.hideOffer(); this.startOfferTimer();   // after 30 seconds: offer to play with an AI
    const queue = `hallowheads-mp${this.V}-${mode === 'pvp' ? 'pvp' : 'coop-' + bossId}`;
    this.finder = MPNet.find(queue, (r) => { this.finder = null; this.connected(r); }, (why) => {
      this.finder = null;
      document.getElementById('mp-wait-msg').textContent = why === 'lib'
        ? "Couldn't load multiplayer. Check your internet (some school networks block it), then try again."
        : "Couldn't reach the multiplayer server. Check your internet (some school networks block it), then try again.";
    });
  },
  cancelSearch() { if (this.finder) { this.finder.cancel(); this.finder = null; } clearTimeout(this.offerT); this.hideOffer(); },
  // ---- nobody found after 30 seconds? offer an AI ----
  startOfferTimer() { clearTimeout(this.offerT); this.offerT = setTimeout(() => this.showOffer(), 30000); },
  showOffer() {
    if (!this.finder) return;
    document.getElementById('mp-ai-text').textContent = this.mode === 'pvp' ? 'Nobody found yet. Want to 1v1 an AI instead?' : 'Nobody found yet. Want to team up with an AI instead?';
    document.getElementById('mp-ai-yes').textContent = this.mode === 'pvp' ? 'Yes, fight an AI' : 'Yes, team up with an AI';
    document.getElementById('mp-ai-offer').classList.remove('hidden');
  },
  hideOffer() { const o = document.getElementById('mp-ai-offer'); if (o) o.classList.add('hidden'); },
  keepLooking() { this.hideOffer(); this.startOfferTimer(); },
  playAI() {
    const mode = this.mode, boss = this.bossId;
    this.cancelSearch(); this.mode = mode; this.bossId = boss;
    const pool = HEADS.filter((h) => h.price > 0 && !h.pocket && h.set !== 'sudie');
    this.bot = true; this.conn = null; this.role = 'host'; this.gotHi = true;
    this.remoteHead = pool.length ? pool[Math.floor(Math.random() * pool.length)].id : 'mask';
    this.begin();
  },
  connected({ conn, role }) {
    clearTimeout(this.offerT); this.hideOffer(); this.bot = false;
    this.conn = conn; this.role = role; this.gotHi = false; this.ended = false;
    conn.onData((d) => this.recv(d));
    conn.onClose(() => this.lost());
    document.getElementById('mp-wait-msg').textContent = 'Found a player! Getting ready...';
    conn.send({ t: 'hi', v: this.V, head: this.safeHead(Save.data.equipped) });
    this.hiTimer = setTimeout(() => { if (!this.gotHi) { this.cleanupConn(); document.getElementById('mp-wait-msg').textContent = 'That player left. Try again!'; } }, 8000);
  },
  safeHead(id) { return HEADS.some((h) => h.id === id) ? id : 'mask'; },   // made-up / fused heads show as the Hollow Mask to the other player
  send(m) { if (this.conn && !this.bot) this.conn.send(m); },

  // ---- starting the fight ----
  arenaDef() {
    const W = 32, H = 32, tiles = new Array(W * H).fill(T.EMPTY), set = (x, y, v) => (tiles[y * W + x] = v);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (y <= 14 || y >= 30 || x === 0 || x === W - 1) set(x, y, T.SOLID);
    for (const [a, b, y] of [[4, 8, 25], [23, 27, 25], [12, 19, 21]]) for (let x = a; x <= b; x++) set(x, y, T.ONEWAY);
    const theme = this.mode === 'pvp' ? 70 : this.BOSSES[this.bossId].theme;
    const A = { gateX: 0, triggerX: 1e9, x1: TILE, x2: (W - 1) * TILE, floorY: 30 * TILE, ceilY: 15 * TILE, camX: (W * TILE - VIEW_W) / 2, camY: 14 * TILE + 16, bossSpawn: { x: 18 * TILE, y: 16 * TILE }, mp: true };
    return { number: theme, w: W, h: H, tiles, spawn: { x: 4, y: 29 }, shards: [], bigShards: [], enemies: [], platforms: [], pads: [], droppers: [], chases: [], geysers: [], pendulums: [], firebars: [], checkpoints: [], finish: { x: -50, y: 29 }, decor: [], signs: [], arena: A, mp: true };
  },
  begin() {
    const def = this.arenaDef();
    LEVELS[9001] = () => def;
    Game.mp = this; this.active = true; this.ended = false;
    UI.show(null); Game.startLevel(9001, true); UI.show(null);
    Game.titleT = 0; Game.bossLock = true; Game.updateCamera(1, true);
    const A = def.arena, hostSide = this.role === 'host';
    const sx = hostSide ? A.x1 + 90 : A.x2 - 120, rx = hostSide ? A.x2 - 120 : A.x1 + 90, y = A.floorY - 40;
    const p = Game.player; p.x = sx; p.y = y; p.facing = hostSide ? 1 : -1; p.invuln = 3;
    this.spawnX = sx;
    this.remote = new Player(rx, y, this.remoteHead); this.remote.facing = hostSide ? -1 : 1; this.remote.hurt = () => false;
    this.rt = { x: rx, y };
    this.myHp = this.PVP_HP; this.theirHp = this.PVP_HP;
    this.myLives = this.COOP_LIVES; this.theirLives = this.COOP_LIVES; this.theirDead = false;
    this.respawnT = 0; this.sendT = 0; this.snapT = 0; this.lastRecv = performance.now();
    this.countdown = 3.2; this.bossSpawned = false; this.boss = null; this.endT = 0;
    this.targetT = 0; this.target = null; this.botInit = false;
    Sfx.stopMusic(); Sfx.startMusic('boss');
  },

  // ---- every frame (called from Game.step) ----
  step(dt, g) {
    if (!this.active) return;
    const p = g.player;
    if (this.endT > 0) { this.endT -= dt; if (this.endT <= 0) this.finish(); return; }
    // the countdown, then the boss drops in (the host makes it)
    if (this.countdown > 0) {
      const before = Math.ceil(this.countdown); this.countdown -= dt;
      if (Math.ceil(this.countdown) !== before && this.countdown > 0) Sfx.play('click');
      if (this.countdown <= 0) { Sfx.play('gate'); if (this.mode === 'coop' && this.role === 'host') this.spawnBoss(g); }
    }
    const r = this.remote;
    if (this.bot) this.botStep(dt, g);   // the AI player moves itself
    // smooth the other player toward where they really are
    else if (Math.abs(this.rt.x - r.x) > 220 || Math.abs(this.rt.y - r.y) > 220) { r.x = this.rt.x; r.y = this.rt.y; }
    else { r.x += (this.rt.x - r.x) * Math.min(1, dt * 16); r.y += (this.rt.y - r.y) * Math.min(1, dt * 16); }
    r.anim += dt;
    // send my player (15 times a second) and, as the co-op host, the boss (12 times a second)
    this.sendT -= dt;
    if (this.sendT <= 0) { this.sendT = 1 / 15; this.send({ t: 's', p: this.snap(p), hp: this.myHp, lives: this.myLives, dead: !!p.dead }); }
    if (this.mode === 'coop' && this.role === 'host' && g.boss) {
      this.snapT -= dt;
      if (this.snapT <= 0) { this.snapT = 1 / 12; this.send({ t: 'b', b: this.snap(g.boss), pr: g.projectiles.filter((q) => q.hostile && !q.dead).slice(0, 60).map((q) => this.snap(q)) }); }
    }
    // my shots: show them on the other player's screen too (only for looks there)
    for (const q of g.projectiles) if (!q.hostile && !q.net && !q.cosmetic && !q.synced) { q.synced = true; this.send({ t: 'shot', d: this.snap(q) }); }
    // 1v1: Phantom Dash and Emma's pounce hit the other player too
    if (this.mode === 'pvp' && !p.dead && !this.theirDead) {
      const pbox = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };
      if (p.phantomT > 0 && !p.phantomHits.has(r) && rectsOverlap(pbox, r)) { p.phantomHits.add(r); this.hitThem(1.5 * p.st.dmg, p.dashDir || p.facing); }
      if (p.pounceT > 0 && !p.pounceHits.has(r) && rectsOverlap(pbox, r)) { p.pounceHits.add(r); this.hitThem(2.5 * p.st.dmg, p.facing); }
    }
    // co-op: coming back after you get knocked out
    if (p.dead && this.mode === 'coop' && this.myLives > 0) {
      this.respawnT -= dt;
      if (this.respawnT <= 0) { g.player = new Player(this.spawnX, g.def.arena.floorY - 40, Save.data.equipped); g.player.invuln = 2; }
    }
    // the host decides when the whole team is out
    if (this.mode === 'coop' && this.role === 'host' && this.myLives <= 0 && p.dead && this.theirLives <= 0 && this.theirDead) { this.send({ t: 'lost' }); this.over('lost'); }
    // the other player stopped answering?
    if (!this.bot && performance.now() - this.lastRecv > 7000) this.lost();
  },
  snap(o) {   // copy just the simple values (numbers, words, true/false) of a player, boss or shot
    const r = {};
    for (const k in o) {
      if (k === 'arena' || k === 'g') continue;
      const v = o[k], ty = typeof v;
      if (ty === 'number') r[k] = Math.round(v * 100) / 100;
      else if (ty === 'string' || ty === 'boolean' || v === null) r[k] = v;
      else if (Array.isArray(v) && v.length <= 6 && v.every((x) => typeof x === 'string' || typeof x === 'number')) r[k] = v;
    }
    return r;
  },
  spawnBoss(g) {
    const A = g.def.arena, Cls = this.BOSSES[this.bossId].cls(), b = new Cls(A.bossSpawn.x - 60, A.bossSpawn.y, A);
    g.startBoss(b); b.maxHp = b.hp = 150; g.bossTitleT = 3.4; this.bossSpawned = true;
  },
  // The host runs the boss. It takes turns chasing each player (whoever is still standing).
  bossUpdate(b, dt, g) {
    const me = g.player, them = this.remote, themUp = !this.theirDead && this.theirLives > 0, meUp = !me.dead;
    this.targetT -= dt;
    if (this.targetT <= 0 || (this.target === 'them' && !themUp) || (this.target === 'me' && !meUp)) { this.targetT = 4 + Math.random() * 3; this.target = meUp && (!themUp || Math.random() < 0.5) ? 'me' : 'them'; }
    if (this.target === 'them' && themUp) { g.player = them; try { b.update(dt, g); } finally { g.player = me; } }
    else b.update(dt, g);
  },

  // ---- hitting the other player (1v1) ----
  slash(p, box, dmg, g) {
    if (this.mode !== 'pvp' || this.theirDead || p.hitSet.has(this.remote) || !rectsOverlap(box, this.remote)) return null;
    p.hitSet.add(this.remote); this.hitThem(dmg, p.attackDir === 'side' ? p.facing : (this.remote.x > p.x ? 1 : -1));
    return { x: this.remote.x + this.remote.w / 2, y: this.remote.y + this.remote.h / 2 };
  },
  spin(p, g) {
    const r = this.remote; if (this.mode !== 'pvp' || this.theirDead || p.spinHits && p.spinHits.has(r)) return;
    const dx = r.x + r.w / 2 - (p.x + p.w / 2), dy = r.y + r.h / 2 - (p.y + p.h / 2);
    if (dx * dx + dy * dy < 80 * 80) { if (p.spinHits) p.spinHits.add(r); this.hitThem(3 * p.st.dmg, Math.sign(dx) || 1); g.sparks(r.x + r.w / 2, r.y + r.h / 2, 10, 0); }
  },
  projHit(pr, g) {
    const r = this.remote;
    if (this.mode !== 'pvp' || this.theirDead || pr.hostile || pr.cosmetic || pr.net || pr.hitSet.has(r) || !rectsOverlap(pr, r)) return;
    pr.hitSet.add(r); this.hitThem((pr.dmg || 1) * g.player.st.dmg, Math.sign(pr.vx) || 1); g.sparks(r.x + r.w / 2, r.y + r.h / 2, 8, 0);
  },
  hitThem(dmg, dir) { if (this.bot) this.botHurt(dmg, dir); else this.send({ t: 'hit', d: Math.round(dmg * 10) / 10, k: dir }); Sfx.play('hit'); },
  takeHit(dmg, dir) {   // the other player hit ME (1v1)
    const g = Game, p = g.player;
    if (!this.active || this.ended || p.dead || p.invuln > 0 || this.countdown > 0) return;
    this.myHp = Math.max(0, this.myHp - dmg);
    p.invuln = 0.45; p.vx = (dir || 1) * 380; p.vy = -280; p.ctrlLock = 0.18;
    g.flashRed = 0.25; g.shake = Math.max(g.shake, 6); Sfx.play('bump');
    g.burst(p.x + p.w / 2, p.y + p.h / 2, 10, '#ff5a5a', 220);
    if (this.myHp <= 0) { this.knockout(g); this.send({ t: 'ko' }); this.over('lost'); }
  },
  knockout(g) {
    const p = g.player; p.dead = true; Sfx.play('die'); g.shake = 8; g.flashRed = 0.3;
    g.shatter(p.x + p.w / 2, p.y + p.h / 2, headById(p.head).accent, 8, p.y + p.h); g.smoke(p.x + p.w / 2, p.y + p.h / 2, 8);
  },
  // co-op: I got hit by the boss or its attacks
  localDied(g) {
    const p = g.player; if (p.dead || this.ended) return;
    if (this.mode === 'pvp') { p.invuln = 0.5; return; }   // (nothing else can hurt you in a 1v1)
    this.knockout(g);
    this.myLives = Math.max(0, this.myLives - 1); this.respawnT = 2.5;
    g.toast(this.myLives > 0 ? `You got knocked out! ${this.myLives} ${this.myLives === 1 ? 'life' : 'lives'} left` : 'You are OUT! Your teammate is still fighting...', 2.4);
  },
  bossDefeated(b) { if (this.role === 'host' && !this.ended) { this.send({ t: 'won' }); this.over('won'); } },

  // ---- messages from the other player ----
  recv(d) {
    if (!d || !d.t) return;
    this.lastRecv = performance.now();
    const g = Game;
    switch (d.t) {
      case 'hi':
        if (this.gotHi) return;
        if (d.v !== this.V) { this.cleanupConn(); document.getElementById('mp-wait-msg').textContent = 'That player has an older version of the game. Refresh and try again!'; return; }
        this.gotHi = true; clearTimeout(this.hiTimer); this.remoteHead = this.safeHead(d.head); this.begin(); break;
      case 's': {
        if (!this.active || !this.remote) return;
        const r = this.remote, P = d.p || {};
        for (const k in P) if (k !== 'x' && k !== 'y' && k !== 'head' && k !== 'anim') r[k] = P[k];
        r.head = this.safeHead(P.head);
        this.rt.x = P.x; this.rt.y = P.y;
        this.theirHp = d.hp; this.theirLives = d.lives; this.theirDead = !!d.dead;
        break;
      }
      case 'b': {   // co-op guest: the boss and its attacks, from the host
        if (!this.active || this.role !== 'guest' || this.ended) return;
        let b = this.boss;
        if (!b) {
          const A = g.def.arena, Cls = this.BOSSES[this.bossId].cls();
          b = this.boss = new Cls(A.bossSpawn.x, A.bossSpawn.y, A); b.remote = true;
          b.hurt = (dmg, gg) => {   // my hits go to the host's boss
            if (b.dying || b.state === 'intro' || b.hidden) return false;
            this.send({ t: 'bhit', d: Math.round(dmg * 10) / 10 }); b.flash = 0.1;
            gg.burst(b.x + b.w / 2 + rand(-20, 20), b.y + b.h / 2 + rand(-20, 20), 8, b.fx[1], 220); return true;
          };
          g.startBoss(b); g.bossTitleT = 3.4;
        }
        Object.assign(b, d.b);
        g.projectiles = g.projectiles.filter((q) => !q.net);
        for (const q of d.pr || []) { const pr = Object.assign(new Projectile(q.type, q.x, q.y, q.vx, q.vy), q); pr.net = true; pr.hitSet = new Set(); g.projectiles.push(pr); }
        break;
      }
      case 'bhit': if (this.active && this.role === 'host' && g.boss && !g.boss.dead) g.boss.hurt(d.d, g); break;
      case 'shot': {
        if (!this.active || !d.d) return;
        const q = d.d, pr = Object.assign(new Projectile(q.type, q.x, q.y, q.vx, q.vy), q);
        pr.cosmetic = true; pr.hostile = false; pr.harmless = true; pr.dmg = 0; pr.hitSet = new Set(); pr.synced = true; g.projectiles.push(pr);
        break;
      }
      case 'hit': this.takeHit(d.d, d.k); break;
      case 'ko': if (this.active && !this.ended) { g.burst(this.remote.x + this.remote.w / 2, this.remote.y + this.remote.h / 2, 30, '#ffd040', 320); this.theirDead = true; this.over('won'); } break;
      case 'won': if (this.active && !this.ended) this.over('won'); break;
      case 'lost': if (this.active && !this.ended) this.over('lost'); break;
      case 'bye': this.lost(); break;
    }
  },

  // ---- the end ----
  over(result) {
    if (this.ended) return;
    this.ended = true; this.result = result; this.endT = 2.6;
    const prize = result === 'won' ? Math.round((this.mode === 'pvp' ? this.WIN_PVP : this.WIN_COOP) * (this.bot ? 0.5 : 1)) : 0;   // half prize against / with an AI
    this.prize = prize;
    if (prize) { Save.data.shards += prize; Save.data.shardsEarned = (Save.data.shardsEarned || 0) + prize; Save.write(); }
    Sfx.stopMusic(); Sfx.play(result === 'won' ? 'victory' : 'die');
    Game.toast(result === 'won' ? (this.mode === 'pvp' ? 'YOU WIN THE BATTLE!' : 'TEAM VICTORY!') : (this.mode === 'pvp' ? 'You got knocked out!' : 'Your team was defeated...'), 2.6);
  },
  lost() {   // the other player left or the connection broke
    if (this.ended || !this.conn) { if (!this.active) this.cleanupConn(); return; }
    if (!this.active) { this.cleanupConn(); document.getElementById('mp-wait-msg').textContent = 'That player left. Try again!'; return; }
    this.ended = true; this.result = 'left'; this.prize = 0; this.finish();
  },
  leave() {   // I quit the match
    if (!this.active) { this.cleanupConn(); return; }
    this.send({ t: 'bye' }); this.ended = true; this.result = 'quit'; this.prize = 0; this.finish();
  },
  cleanupConn() { if (this.conn) { const c = this.conn; this.conn = null; setTimeout(() => c.close(), 300); } },
  finish() {
    this.active = false; this.cleanupConn();
    const wasBot = this.bot;
    Game.mp = null; Game.state = 'menu'; Game.world = null; Sfx.stopMusic();
    Art.applyTheme(themeForLevel(1)); Game.menuDummy = Game.makeDummy(Save.data.equipped); Save.write();
    const r = this.result, pvp = this.mode === 'pvp';
    const title = r === 'won' ? (pvp ? 'VICTORY!' : 'TEAM VICTORY!') : r === 'lost' ? (pvp ? 'DEFEATED' : 'YOUR TEAM FELL') : r === 'left' ? 'THE OTHER PLAYER LEFT' : 'YOU LEFT THE MATCH';
    const msg = r === 'won' ? `You won ${this.prize.toLocaleString()} tokens!${wasBot ? ' (half prize with an AI)' : ''}` : r === 'lost' ? (pvp ? 'So close! Try again.' : `${this.BOSSES[this.bossId].name} was too strong this time. Try again!`) : 'No tokens this time.';
    document.getElementById('mp-res-title').textContent = title;
    document.getElementById('mp-res-msg').textContent = msg;
    document.getElementById('mp-res-title').className = r === 'won' ? 'mp-win' : 'mp-lose';
    UI.refreshMenu(); UI.show('mpresult');
  },
  again() { this.bot = false; if (this.mode === 'pvp') this.search('pvp'); else this.search('coop', this.bossId); },

  // ---- the AI player (when nobody real was found) ----
  botStep(dt, g) {
    const r = this.remote, p = g.player, A = g.def.arena;
    if (!this.botInit) { this.botInit = true; this.botAtk = 1; this.botShot = 2; this.botRespawn = 0; this.botRetreat = 0; this.botShots = []; r.invuln = 0; }
    r.anim += dt;
    if (this.theirDead) {   // knocked out: comes back (co-op) if it has lives left
      if (this.mode === 'coop' && this.theirLives > 0 && (this.botRespawn -= dt) <= 0) { this.theirDead = false; r.dead = false; r.x = A.x2 - 140; r.y = A.floorY - 40; r.vx = r.vy = 0; r.invuln = 2; }
      return;
    }
    if (this.countdown > 0 || this.ended) { r.vx = 0; }
    r.invuln = Math.max(0, r.invuln - dt); r.attackT = Math.max(0, r.attackT - dt); r.ctrlLock = Math.max(0, (r.ctrlLock || 0) - dt);
    this.botAtk -= dt; this.botShot -= dt; this.botRetreat -= dt;
    const boss = g.boss && !g.boss.dead && !g.boss.dying && g.boss.state !== 'intro' && !g.boss.hidden ? g.boss : null;
    const hb = boss ? boss.hitbox() : null;
    const tgt = this.mode === 'pvp' ? { x: p.x + p.w / 2, y: p.y + p.h / 2, ok: !p.dead } : hb ? { x: hb.x + hb.w / 2, y: hb.y + hb.h / 2, ok: true } : { x: (A.x1 + A.x2) / 2 + 120, y: A.floorY - 30, ok: false };
    const rc = r.x + r.w / 2, ry = r.y + r.h / 2, dx = tgt.x - rc, adx = Math.abs(dx);
    // danger nearby? (a boss attack heading this way) -> jump it
    let danger = false;
    for (const q of g.projectiles) if (q.hostile && !q.harmless && Math.abs(q.x + q.w / 2 - rc) < 120 && Math.abs(q.y + q.h / 2 - ry) < 90 && Math.sign(q.vx || 0) === -Math.sign(q.x - rc || 1)) danger = true;
    let want = 0;
    if (!this.ended && this.countdown <= 0 && r.ctrlLock <= 0) {
      const keep = this.mode === 'pvp' ? 30 : (hb ? hb.w / 2 + 26 : 60);
      if (this.botRetreat > 0) want = -Math.sign(dx) || 1;
      else if (adx > keep) want = Math.sign(dx);
      r.vx = approach(r.vx, want * PHYS.RUN * (this.mode === 'pvp' ? 0.82 : 0.9), 2400 * dt);
      if (want) r.facing = want; else if (dx) r.facing = Math.sign(dx);
      if (r.onGround && (danger || (tgt.y < ry - 70 && adx < 160) || Math.random() < dt * 0.35)) { r.vy = -PHYS.JUMP; r.onGround = false; }
    }
    r.vy = Math.min(r.vy + PHYS.GRAV * dt, PHYS.MAXFALL);
    moveEntity(g.world, r, dt);
    if (this.ended || this.countdown > 0 || !tgt.ok) return;
    // slash
    const close = this.mode === 'pvp' ? adx < 50 && Math.abs(tgt.y - ry) < 50 : hb && rectsOverlap({ x: rc - 50, y: r.y - 10, w: 100, h: r.h + 20 }, hb);
    if (close && this.botAtk <= 0) {
      r.attackT = 0.14; r.attackDir = 'side'; r.facing = Math.sign(dx) || r.facing; Sfx.play('swing');
      this.botAtk = this.mode === 'pvp' ? rand(0.55, 0.95) : rand(0.4, 0.7);
      if (this.mode === 'pvp') { if (Math.random() < 0.8) this.takeHit(2, Math.sign(dx) || 1); if (Math.random() < 0.3) this.botRetreat = 0.5; }
      else if (boss) { boss.hurt(2, g); g.sparks(rc + r.facing * 30, ry, 8, 0); }
    }
    // magic shot (from far away)
    if (adx > 170 && this.botShot <= 0) {
      this.botShot = rand(1.6, 2.6);
      const pr = new Projectile('wisp', rc + r.facing * 14 - 9, ry - 8, r.facing * 560, 0);
      pr.cosmetic = true; pr.botShot = true; pr.hitSet = new Set(); g.projectiles.push(pr); Sfx.play('bolt');
    }
    for (const q of g.projectiles) if (q.botShot && !q.dead && !q.spent) {
      if (this.mode === 'pvp' && !p.dead && rectsOverlap(q, { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 })) { q.spent = true; q.dead = true; this.takeHit(1.5, Math.sign(q.vx) || 1); }
      else if (this.mode === 'coop' && boss && rectsOverlap(q, hb)) { q.spent = true; q.dead = true; boss.hurt(2.5, g); }
    }
    // co-op: the boss can knock the AI out too
    if (this.mode === 'coop' && r.invuln <= 0) {
      const box = { x: r.x + 3, y: r.y + 4, w: r.w - 6, h: r.h - 4 };
      let hurt = boss && !boss.noTouch && rectsOverlap(box, hb);
      for (const q of g.projectiles) if (!hurt && q.hostile && !q.harmless && !q.dead && rectsOverlap(box, q)) { hurt = true; if (q.type !== 'wave' && !q.persist) q.dead = true; }
      if (hurt) {
        this.theirDead = true; r.dead = true; this.theirLives = Math.max(0, this.theirLives - 1); this.botRespawn = 2.5;
        g.shatter(rc, ry, headById(r.head).accent, 8, r.y + r.h); g.smoke(rc, ry, 8); Sfx.play('die');
        g.toast(this.theirLives > 0 ? 'Your AI teammate got knocked out!' : 'Your AI teammate is OUT!', 1.8);
      }
    }
  },
  botHurt(dmg, dir) {   // I hit the AI (1v1)
    const r = this.remote; if (this.theirDead || r.invuln > 0 || this.ended || this.countdown > 0) return;
    this.theirHp = Math.max(0, this.theirHp - dmg); r.invuln = 0.45; r.vx = (dir || 1) * 380; r.vy = -280; r.ctrlLock = 0.22;
    Game.burst(r.x + r.w / 2, r.y + r.h / 2, 10, '#ff5a5a', 220);
    if (this.theirHp <= 0) { this.theirDead = true; r.dead = true; Game.burst(r.x + r.w / 2, r.y + r.h / 2, 30, '#ffd040', 320); this.over('won'); }
  },

  // ---- drawing (called from Game.render) ----
  drawWorld(ctx, t) {
    const r = this.remote; if (!r || !this.active) return;
    if (!this.theirDead) {
      drawPlayer(ctx, r, t);
      const tag = (this.bot ? 'AI ' : '') + (this.mode === 'pvp' ? 'RIVAL' : 'TEAMMATE'), col = this.mode === 'pvp' ? '#ff6a6a' : '#7dffb0';
      ctx.font = '900 11px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, r.x + r.w / 2 - 34, r.y - 34, 68, 16, 8); ctx.fill();
      ctx.fillStyle = col; ctx.fillText(tag, r.x + r.w / 2, r.y - 26);
    }
  },
  drawHUD(ctx) {
    if (!this.active) return;
    ctx.save(); ctx.textBaseline = 'middle';
    const bar = (x, label, frac, col, right) => {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, x, 16, 260, 40, 10); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = right ? 'right' : 'left'; ctx.fillText(label, right ? x + 250 : x + 10, 28);
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 10, 40, 240, 8);
      ctx.fillStyle = col; const w = 240 * Math.max(0, frac); ctx.fillRect(right ? x + 250 - w : x + 10, 40, w, 8);
    };
    if (this.mode === 'pvp') {
      bar(136, `YOU  ${Math.ceil(this.myHp)} / ${this.PVP_HP}`, this.myHp / this.PVP_HP, '#5ae08a', false);
      bar(VIEW_W - 276, `${this.bot ? 'AI RIVAL' : 'RIVAL'}  ${Math.ceil(this.theirHp)} / ${this.PVP_HP}`, this.theirHp / this.PVP_HP, '#ff5a5a', true);
    } else {
      const hearts = (n) => '♥'.repeat(Math.max(0, n)) + '♡'.repeat(Math.max(0, this.COOP_LIVES - n));
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, 136, 16, 200, 52, 10); ctx.fill(); Draw.rr(ctx, VIEW_W - 216, 16, 200, 52, 10); ctx.fill();
      ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText('YOU', 148, 30); ctx.textAlign = 'right'; ctx.fillText(this.bot ? 'AI TEAMMATE' : 'TEAMMATE', VIEW_W - 28, 30);
      ctx.font = '900 18px Nunito, sans-serif'; ctx.fillStyle = '#ff5a7a'; ctx.textAlign = 'left'; ctx.fillText(hearts(this.myLives), 148, 52); ctx.textAlign = 'right'; ctx.fillText(hearts(this.theirLives), VIEW_W - 28, 52);
      const p = Game.player;
      if (p.dead && this.myLives > 0 && !this.ended) { ctx.textAlign = 'center'; ctx.font = '900 20px Nunito, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(`Back in ${Math.max(0, this.respawnT).toFixed(1)}...`, VIEW_W / 2, VIEW_H / 2); }
      if (p.dead && this.myLives <= 0 && !this.ended) { ctx.textAlign = 'center'; ctx.font = '900 20px Nunito, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText("You're out! Cheer on your teammate!", VIEW_W / 2, VIEW_H / 2); }
    }
    if (this.countdown > 0) {
      const n = Math.ceil(this.countdown); ctx.textAlign = 'center';
      setGlow(ctx, '#ffd040', 20); ctx.fillStyle = '#fff'; ctx.font = '80px Creepster, Nunito, cursive';
      ctx.fillText(n > 3 ? '3' : String(n), VIEW_W / 2, VIEW_H / 2 - 40); clearGlow(ctx);
      ctx.font = '900 18px Nunito, sans-serif'; ctx.fillStyle = '#ffe8a0'; ctx.fillText(this.mode === 'pvp' ? 'Knock out your RIVAL to win!' : 'Beat the boss TOGETHER!', VIEW_W / 2, VIEW_H / 2 + 20);
    } else if (Game.time < 4.2 && this.countdown <= 0 && this.mode === 'pvp') {
      ctx.textAlign = 'center'; setGlow(ctx, '#ff5a3a', 20); ctx.fillStyle = '#fff'; ctx.font = '70px Creepster, Nunito, cursive'; ctx.fillText('FIGHT!', VIEW_W / 2, VIEW_H / 2 - 40); clearGlow(ctx);
    }
    ctx.restore();
  },
};
