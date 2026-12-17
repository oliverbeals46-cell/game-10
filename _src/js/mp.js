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

// ---------------- the network ----------------
// Messages go through free public MQTT servers over a secure web connection (wss), like Skull Run.
// Each player opens a "relay" with an id. Hosts use ids like hallowheads-mp2-pvp1-1 (a "slot").
// Test mode (?mplocal in the address): tabs on the same computer use a pretend relay instead.
// The "bus": post a message on a topic, everyone listening to that topic gets it.
// Online it uses free public MQTT servers over a secure web connection (wss, like a normal website),
// two at once so the game still works if one is down or blocked. Nothing to sign up for, no keys.
// Test mode (?mplocal): tabs on the same computer talk through a BroadcastChannel instead.
const MQTT_BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];   // 3 servers at once: if one is blocked, the others still work   // (the same free public servers Skull Run uses)
class MqttLink {   // one tiny MQTT 3.1.1 client (QoS 0 only)
  constructor(url, bus) { this.url = url; this.bus = bus; this.ok = false; this.pid = 1; this.subs = new Set(); this.acks = {}; this.connect(); }
  connect() {
    if (this.dead) return;
    let ws; try { ws = new WebSocket(this.url, 'mqtt'); } catch (e) { this.retry(); return; }
    this.ws = ws; ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0);
    ws.onopen = () => {
      const id = 'hh' + Math.random().toString(36).slice(2, 14);
      this.raw(0x10, [...this.str('MQTT'), 4, 0x02, 0, 40, ...this.str(id)]);   // CONNECT: clean session, keepalive 40 s
    };
    ws.onmessage = (e) => this.read(new Uint8Array(e.data));
    ws.onclose = () => { this.ok = false; clearInterval(this.pingT); if (this.ws === ws) this.retry(); };
    ws.onerror = () => { try { ws.close(); } catch (x) { /* ignore */ } };
  }
  retry() { if (!this.dead) setTimeout(() => this.connect(), 2000 + Math.random() * 1500); }
  close() { this.dead = true; clearInterval(this.pingT); try { this.ws.close(); } catch (e) { /* ignore */ } }
  str(s) { const b = new TextEncoder().encode(s); return [b.length >> 8, b.length & 255, ...b]; }
  raw(head, body) {
    const len = []; let n = body.length;
    do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; len.push(d); } while (n > 0);
    const out = new Uint8Array(1 + len.length + body.length); out[0] = head; out.set(len, 1); out.set(body, 1 + len.length);
    if (this.ws && this.ws.readyState === 1) this.ws.send(out);
  }
  sub(topic) { this.subs.add(topic); if (!this.ok) return; const id = this.pid = (this.pid % 65000) + 1; this.acks[id] = topic; this.raw(0x82, [id >> 8, id & 255, ...this.str(topic), 0]); }
  unsub(topic) { this.subs.delete(topic); if (!this.ok) return; const id = this.pid = (this.pid % 65000) + 1; this.raw(0xa2, [id >> 8, id & 255, ...this.str(topic)]); }
  pub(topic, bytes, retain) { if (this.ok) this.raw(retain ? 0x31 : 0x30, [...this.str(topic), ...bytes]); }   // (retain: the server keeps the last one for people who join later)
  read(chunk) {
    const b = new Uint8Array(this.buf.length + chunk.length); b.set(this.buf); b.set(chunk, this.buf.length); let i = 0;
    while (i < b.length) {
      let len = 0, mul = 1, j = i + 1, d;
      do { if (j >= b.length) { this.buf = b.slice(i); return; } d = b[j++]; len += (d & 127) * mul; mul *= 128; } while (d & 128);
      if (j + len > b.length) break;
      const h0 = b[i], type = h0 >> 4, body = b.subarray(j, j + len); i = j + len;
      if (type === 2) {   // CONNACK
        if (body[1] !== 0) { try { this.ws.close(); } catch (e) { /* ignore */ } continue; }
        this.ok = true; for (const t of [...this.subs]) this.sub(t);   // (re)subscribe to everything
        clearInterval(this.pingT); this.pingT = setInterval(() => this.raw(0xc0, []), 20000);
        this.bus.linkUp();
      } else if (type === 9) {   // SUBACK
        const id = (body[0] << 8) | body[1], t = this.acks[id]; delete this.acks[id]; if (t) this.bus.subbed(t);
      } else if (type === 3) {   // PUBLISH
        const tl = (body[0] << 8) | body[1], topic = new TextDecoder().decode(body.subarray(2, 2 + tl));
        let p = 2 + tl; if ((h0 >> 1) & 3) p += 2;
        this.bus.got(topic, body.subarray(p));
      }
    }
    this.buf = b.slice(i);
  }
}
const Bus = {
  local() { return /mplocal/.test(location.search); },
  handlers: {}, seen: new Set(), seenQ: [], waits: [], ackWaits: {},
  start() {
    if (this.on) return; this.on = true;
    if (this.local()) { this.bc = new BroadcastChannel('hh-bus'); this.bc.onmessage = (e) => this.deliver(e.data.t, e.data.m); this.up = true; return; }
    const q = new URLSearchParams(location.search).get('mqtt');   // (tests point this at a test server)
    this.links = (q ? q.split(',') : MQTT_BROKERS).map((u) => new MqttLink(u, this));
  },
  // wait until at least one server is connected (false after `ms`)
  ready(ms = 9000) {
    this.start(); if (this.up || (this.links && this.links.some((l) => l.ok))) return Promise.resolve(true);
    return new Promise((res) => { const w = (ok) => { clearTimeout(to); res(ok); }, to = setTimeout(() => { this.waits = this.waits.filter((x) => x !== w); res(false); }, ms); this.waits.push(w); });
  },
  linkUp() { const w = this.waits; this.waits = []; w.forEach((f) => f(true)); },
  subbed(t) { const w = this.ackWaits[t]; if (w) { delete this.ackWaits[t]; w(); } },
  // listen to a topic; resolves once a server has confirmed it
  sub(topic, fn) {
    this.start(); this.handlers[topic] = fn;
    if (this.bc) return Promise.resolve();
    return new Promise((res) => { const to = setTimeout(res, 2500); this.ackWaits[topic] = () => { clearTimeout(to); res(); }; this.links.forEach((l) => l.sub(topic)); });
  },
  unsub(topic) { delete this.handlers[topic]; if (this.links) this.links.forEach((l) => l.unsub(topic)); },
  pub(topic, obj, retain) {
    this.start(); const m = Object.assign({ mid: Math.random().toString(36).slice(2, 11) }, obj);
    if (this.bc) { this.bc.postMessage({ t: topic, m }); return; }
    const bytes = new TextEncoder().encode(JSON.stringify(m)); this.links.forEach((l) => l.pub(topic, bytes, retain));
  },
  got(topic, bytes) { let m; try { m = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { return; } this.deliver(topic, m); },
  deliver(topic, m) {
    if (!m || !m.mid || this.seen.has(m.mid)) return;   // the same message arrives once from each server
    this.seen.add(m.mid); this.seenQ.push(m.mid); if (this.seenQ.length > 3000) this.seen.delete(this.seenQ.shift());
    const h = this.handlers[topic]; if (h) h(m);
  },
};

class RelayBase {
  constructor() { this.handlers = new Set(); this.conns = {}; }
  _in(src, data) {
    if (data && data.__c === 'bye') { const c = this.conns[src]; if (c) { delete this.conns[src]; c._close(); } return; }
    const c = this.conns[src];
    if (c && !(data && data.__ctl)) { c._data(data); return; }
    this.handlers.forEach((h) => h(src, data));
  }
  onMsg(fn) { this.handlers.add(fn); return () => this.handlers.delete(fn); }
  conn(other) {   // a two-way link with one other player
    const c = { _data() {}, _close() {}, send: (d) => this.send(other, d), onData: (fn) => { c._data = fn; }, onClose: (fn) => { c._close = fn; }, close: () => { this.send(other, { __c: 'bye' }); delete this.conns[other]; } };
    this.conns[other] = c; return c;
  }
}
const Relay = {
  TOPIC: 'hallowheads7/',
  local() { return Bus.local(); },
  // open a relay with this id (null = a random one). Fails with { type: 'unavailable-id' } if someone online already has it.
  async open(id) {
    if (!(await Bus.ready())) throw new Error('net');
    const me = id || 'r' + Math.random().toString(36).slice(2, 14), topic = this.TOPIC + me, r = new RelayBase(), nonce = Math.random();
    let ok = false, lost = false;
    await Bus.sub(topic, (m) => {
      if (m.k === 'claim' && m.nonce !== nonce && (ok || (!lost && nonce < m.nonce))) Bus.pub(topic, { k: 'taken', nonce: m.nonce });
      else if (m.k === 'taken' && m.nonce === nonce && !ok) lost = true;
      else if (m.k === 'msg' && ok) r._in(m.src, m.data);
    });
    r.id = me;
    r.send = (dst, data) => { if (ok) Bus.pub(this.TOPIC + dst, { k: 'msg', src: me, data }); };
    r.destroy = () => { if (!ok) return; ok = false; Bus.unsub(topic); };
    if (id) {   // someone already using this id answers "taken"
      Bus.pub(topic, { k: 'claim', nonce });
      await new Promise((res) => setTimeout(res, Bus.bc ? 250 : 1200));
      if (lost) { Bus.unsub(topic); throw { type: 'unavailable-id' }; }
    }
    ok = true;
    return r;
  },
};
const MPNet = {
  SLOTS: 4,
  // Find a group in this queue. h = { joined(conn), hosting(), unhost(), guest(conn), fail(why) }. need = how many others.
  find(queue, need, h) {
    let stop = false, accepting = true;
    const opened = new Set(), kill = (r) => { try { r.destroy(); } catch (e) { /* ignore */ } opened.delete(r); };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      const openR = async (id) => { const r = await Relay.open(id); opened.add(r); if (stop) { kill(r); throw new Error('stop'); } return r; };
      let me;
      for (let k = 0; !me && !stop; k++) {   // can't reach the server yet? keep trying quietly
        try { me = await openR(null); } catch (e) { if (stop) return; if (k === 1) h.slow(); await sleep(2500); }
      }
      if (stop) return;
      // ask several slots at once; the first host that says "welcome" wins
      const tryJoin = (ids) => new Promise((res) => {
        const n = Math.random().toString(36).slice(2); let to = null, off = null, finished = false, left = ids.length;
        const fin = (slotId) => { if (finished) return; finished = true; clearTimeout(to); if (off) off(); if (slotId) { const c = me.conn(slotId); me.send(slotId, { t: 'joined', n, __ctl: 1 }); res(c); } else res(null); };
        off = me.onMsg((src, d) => { if (!ids.includes(src) || !d || d.n !== n) return; if (d.t === 'welcome') fin(src); else if (d.t === 'busy' && --left <= 0) fin(null); });
        to = setTimeout(() => fin(null), 1600);
        ids.forEach((id) => me.send(id, { t: 'join', n, v: MP.V, __ctl: 1 }));
      });
      const slots = (upto) => Array.from({ length: upto }, (_, i) => `${queue}-${i + 1}`);
      let firstTry = true;
      while (!stop) {
        if (!(h.hostOnly && firstTry)) {
          const tries = h.joinOnly ? 3 : 1;
          for (let k = 0; k < tries && !stop; k++) { const c = await tryJoin(slots(this.SLOTS)); if (c) { if (stop) return; h.joined(c); return; } }
          if (h.joinOnly) { if (!stop) h.fail('gone'); return; }
        }
        firstTry = false;
        if (stop) return;
        let host = null, slot = 0;
        for (let i = 1; i <= this.SLOTS && !stop; i++) {
          try { host = await openR(`${queue}-${i}`); slot = i; break; }
          catch (e) { if (!(e && e.type === 'unavailable-id')) break; }
        }
        if (stop) return;
        if (!host) { await sleep(2000); continue; }
        h.hosting();
        let guests = 0, scanning = false; const pend = {};
        const res = await new Promise((done) => {
          let iv = null, chk = null, rot = null;
          const clearAll = () => { clearInterval(iv); clearInterval(chk); clearTimeout(rot); off(); };
          const off = host.onMsg((src, d) => {
            if (!d) return;
            if (d.t === 'join') { if (!accepting || stop || guests >= need) { host.send(src, { t: 'busy', n: d.n, __ctl: 1 }); return; } pend[src] = d.n; host.send(src, { t: 'welcome', n: d.n, __ctl: 1 }); }
            else if (d.t === 'joined' && pend[src] === d.n) { delete pend[src]; if (!accepting || guests >= need) { host.send(src, { __c: 'bye' }); return; } guests++; h.guest(host.conn(src)); }
          });
          const merge = async () => {   // two empty hosts at once? the one in the higher slot joins the other
            if (guests > 0 || stop || slot <= 1 || scanning) return;
            scanning = true;
            const c = await tryJoin(slots(slot - 1));
            if (c && guests === 0 && !stop) { clearAll(); accepting = false; kill(host); h.unhost(); h.joined(c); scanning = false; done('joined'); return; }
            if (c) c.close();
            scanning = false;
          };
          setTimeout(merge, 500 + Math.random() * 400); iv = setInterval(merge, 1800 + Math.random() * 800);
          chk = setInterval(() => { if (stop) { clearAll(); done(null); } }, 300);
          if (!h.hostOnly) rot = setTimeout(() => { if (guests === 0 && !stop) { clearAll(); done('rotate'); } }, 30000);
        });
        if (res === 'rotate') { kill(host); h.unhost(); continue; }
        return;
      }
    })();
    return { cancel: () => { stop = true; opened.forEach(kill); }, stopAccepting: () => { accepting = false; } };
  },
};

// ---------------- the match ----------------
const MP = {
  V: 5,
  BOSSES: {
    rush5: { name: 'MEGA BOSS RUSH', rush: true, n: 5, group: 'rush', cls: () => MP.BOSSES[MP.curBoss || 'eclipse'].cls(), theme: 52, blurb: '5 bosses in a row! +1 life after each one. Beat all 5: +3,000 tokens!' },
    rush: { name: 'BOSS RUSH', rush: true, group: 'rush', cls: () => MP.BOSSES[MP.curBoss || 'eclipse'].cls(), theme: 60, blurb: '3 random bosses in a row. +1 life after each one. Beat all 3: +1,500 tokens!' },
    eclipse: { name: 'THE ECLIPSE', cls: () => EclipseBoss, theme: 60, blurb: 'A black sun with one giant eye. Solar flares, sun beams and a crushing dive.' },
    golem: { name: 'THE STORM GOLEM', cls: () => StormGolemBoss, theme: 30, blurb: 'A stone giant full of lightning. Pillars of light, rolling boulders and quakes.' },
    knight: { name: 'THE SHADOW KNIGHT', cls: () => ShadowKnightBoss, theme: 50, blurb: 'A cursed knight with a giant sword. Sword waves, teleports and charges.' },
    pumpkin: { name: 'THE PUMPKIN KING', cls: () => PumpkinKingBoss, theme: 10, blurb: 'A giant jack-o\'-lantern king. Seed storms, falling corn and leap slams.' },
  },
  PVP_SIZES: [1, 2, 3, 4], COOP_SIZES: [2, 3, 4, 5], FFA_SIZES: [3, 4, 5, 6], WIN_FFA: 500, WIN_RUSH: 1500,
  GROUPS: [['mp', '⚡ Multiplayer Bosses'], ['story', '💀 Story Bosses'], ['sudie', '🏫 Sudie Friends'], ['pibble', '🐶 Pibble'], ['heist', '🌴 Palm Bay'], ['rush', '🔥 Boss Rush']],
  EMOTES: ['👍', '😂', 'GG', '😮', '❤️', '👋', '😡', '🔥', '💀', '😎', '🤡', '🙏'],
  ITEMS: { heal: { icon: '❤️', name: 'HEALTH' }, speed: { icon: '⚡', name: 'SPEED BOOST' }, power: { icon: '💪', name: 'POWER UP' }, shield: { icon: '🛡️', name: 'SHIELD' } },
  CHALLENGES: [['play', 3, 'Play 3 matches'], ['winb', 1, 'Win a team battle'], ['winf', 1, 'Win a free-for-all'], ['boss', 2, 'Beat 2 co-op bosses'], ['emote', 5, 'Use 5 emotes'],
    ['item', 4, 'Grab 4 power-ups'], ['rush', 1, 'Win a Boss Rush'], ['ko', 3, 'Knock out 3 players'], ['win', 2, 'Win 2 matches']],
  CH_PRIZE: 300,
  // every boss from the rest of the game can be fought in co-op too
  addBosses() {
    if (this.moreBosses) return; this.moreBosses = true;
    for (const k of ['eclipse', 'golem', 'knight', 'pumpkin']) this.BOSSES[k].group = 'mp';
    const add = (id, name, theme, group, blurb) => { if (!this.BOSSES[id]) this.BOSSES[id] = { name, cls: () => bossClass(id), theme, group, blurb }; };
    add('warden', 'THE GRAVE WARDEN', 10, 'story', 'The very first boss. Scythe swings, leaps and graveyard magic.');
    add('widow', 'THE FROZEN WIDOW', 20, 'story', 'Icicles from the ceiling, ice spit and a freezing leap.');
    add('troll', 'THE TROLL', 30, 'story', 'A huge club, boulders and ground-shaking stomps.');
    add('clock', 'THE GRANDFATHER CLOCK', 40, 'story', 'Swinging pendulums and gears. Watch the time!');
    add('saint', 'THE HOLLOW SAINT', 50, 'story', 'Holy fire, burning light and falling candles.');
    add('voidking', 'THE VOID KING', 60, 'story', 'Black holes, void beams and teleports.');
    add('hag', 'THE MIRE HAG', 70, 'story', 'Poison potions, swamp bubbles and curses.');
    add('giggles', 'MR. GIGGLES', 80, 'story', 'The killer clown. Juggling pins and creepy laughs.');
    add('tank', 'THE IRON BEAST', 100, 'story', 'A haunted tank. Cannon shells and crushing treads.');
    add('watcher', 'THE WATCHER', 120, 'story', 'The FINAL boss: a haunted portrait with one giant eye. Eye beams, falling frames and candles.');
    add('ben', 'BEN', 3001, 'sudie', 'Flying Rosie, Ralph and MJ, plus comics and pencils.');
    add('oliver', 'OLIVER', 3001, 'sudie', 'Boxing punches and super-fast fastballs.');
    add('besoo', 'BESOO', 3001, 'sudie', 'A scream so loud it makes shockwaves, and the mog beam.');
    add('beni', 'BENI', 3001, 'sudie', 'Takis, Taki rain, and he ROLLS at you.');
    add('noah', 'NOAH', 3001, 'sudie', 'Chess pieces, Chromebooks and BOOM, OLIVIA!');
    add('james', 'JAMES', 3001, 'sudie', 'BOOM, CAROLINE! And rizz hearts that slow you down.');
    add('jeffery', 'JEFFERY', 3001, 'sudie', 'As tall as a skyscraper. Watch his shadow!');
    add('geeble', 'GEEBLE', 4001, 'pibble', 'The first Pibble boss. Weird, wobbly and annoying.');
    add('djpibble', 'DJ PIBBLE', 4001, 'pibble', 'Drops the beat... and bass waves.');
    add('mafia', 'MAFIA PIBBLE', 4001, 'pibble', 'A pibble with a plan. Watch your back.');
    add('pitbull', 'PITBULL PIBBLE', 4001, 'pibble', 'The final Pibble boss. Big, loud and strong.');
    add('drone', 'SECURITY DRONE', 5001, 'heist', 'Lasers, alarms and searchlights.');
    add('gator', 'THE GATOR KING', 5001, 'heist', 'The king of the swamp. Chomps and tail swipes.');
    add('kingpin', 'THE KINGPIN', 5001, 'heist', 'The boss of Palm Bay. Money rain and goons.');
    for (const [id, b] of Object.entries(this.BOSSES)) { try { if (!b.rush) b.cls(); } catch (e) { delete this.BOSSES[id]; } }   // (skip any that don't exist)
  },
  // ---------- stats + ranks ----------
  RANKS: [[0, '🥉 Bronze', 0], [5, '🥈 Silver', 500], [15, '🥇 Gold', 1500], [30, '💎 Diamond', 3000], [60, '👑 Legend', 6000]],
  stats() { const d = Save.data; d.mpStats = d.mpStats || { games: 0, wins: 0, coop: 0, battles: 0, ffa: 0, rush: 0, beaten: {} }; return d.mpStats; },
  // ---------- daily challenges (3 new ones every day) ----------
  daily() {
    const S = this.stats(), day = new Date().toDateString();
    if (!S.ch || S.ch.day !== day) {
      let seed = 0; for (const c of day) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
      const pool = this.CHALLENGES.map((c) => c[0]), pick = [];
      while (pick.length < 3) { seed = (seed * 1103515245 + 12345) >>> 0; const k = pool.splice(seed % pool.length, 1)[0]; pick.push(k); }
      S.ch = { day, list: pick.map((k) => ({ k, n: 0, done: false })) };
    }
    return S.ch;
  },
  track(k, amt = 1) {
    const ch = this.daily();
    for (const c of ch.list) if (c.k === k && !c.done) {
      const def = this.CHALLENGES.find((x) => x[0] === k); c.n += amt;
      if (c.n >= def[1]) { c.done = true; Save.data.shards += this.CH_PRIZE; try { Game.toast(`✅ CHALLENGE DONE: ${def[2]}! +${this.CH_PRIZE} tokens`, 2.6); } catch (e) { /* */ } }
    }
    Save.write();
  },
  rank(w) { let r = this.RANKS[0]; for (const x of this.RANKS) if (w >= x[0]) r = x; return r; },
  record(result) {
    const S = this.stats(), before = this.rank(S.wins);
    S.games++;
    if (result === 'won') {
      S.wins++;
      if (this.mode === 'coop') { if (this.isRush()) S.rush++; else { S.coop++; S.beaten[this.bossId] = true; } }
      else if (this.koth) S.koth = (S.koth || 0) + 1; else if (this.ffa) S.ffa++; else S.battles++;
    }
    // win streak bonus: +100 tokens per win in a row (up to +500)
    if (result === 'won') { S.streak = (S.streak || 0) + 1; this.streakBonus = Math.min(5, S.streak - 1) * 100; Save.data.shards += this.streakBonus; } else { S.streak = 0; this.streakBonus = 0; }
    this.track('play'); if (result === 'won') { this.track('win'); if (this.mode === 'coop') { if (this.isRush()) this.track('rush'); else this.track('boss'); } else this.track(this.ffa ? 'winf' : 'winb'); }
    const after = this.rank(S.wins);
    if (after !== before) { Save.data.shards += after[2]; this.rankUp = `RANK UP: ${after[1]}! +${after[2].toLocaleString()} tokens`; } else this.rankUp = '';
    // rank skins: Gold, Diamond and Legend each unlock an exclusive skin
    // (rank skins are gifts from the game maker only)
    Save.write();
  },
  PVP_HP: 20, COOP_LIVES: 3, WIN_PVP: 300, WIN_COOP: 600, BOSS_HP_PER_PLAYER: 75,
  finder: null, conn: null, active: false,

  // ---------- menus ----------
  open() {
    this.addBosses();
    const pv = document.getElementById('mp-pvp-sizes'); pv.innerHTML = '';
    for (const n of this.PVP_SIZES) {
      const b = document.createElement('button'); b.className = 'mp-size'; b.innerHTML = `<b>${n}v${n}</b>`;
      b.addEventListener('click', () => { Sfx.play('click'); this.search('pvp', null, n); }); pv.appendChild(b);
    }
    const fv = document.getElementById('mp-ffa-sizes'); fv.innerHTML = '';
    for (const n of this.FFA_SIZES) {
      const b = document.createElement('button'); b.className = 'mp-size ffa'; b.innerHTML = `<b>${n}</b><small>players</small>`;
      b.addEventListener('click', () => { Sfx.play('click'); this.search('pvp', null, n, { ffa: true }); }); fv.appendChild(b);
    }
    const kv = document.getElementById('mp-koth-sizes'); kv.innerHTML = '';
    for (const n of [2, 3, 4, 5, 6]) {
      const b = document.createElement('button'); b.className = 'mp-size koth'; b.innerHTML = `<b>${n}</b><small>players</small>`;
      b.addEventListener('click', () => { Sfx.play('click'); this.search('pvp', null, n, { koth: true }); }); kv.appendChild(b);
    }
    const cv = document.getElementById('mp-coins-sizes'); cv.innerHTML = '';
    for (const n of [2, 3, 4, 5, 6]) {
      const b = document.createElement('button'); b.className = 'mp-size coins'; b.innerHTML = `<b>${n}</b><small>players</small>`;
      b.addEventListener('click', () => { Sfx.play('click'); this.search('pvp', null, n, { coins: true }); }); cv.appendChild(b);
    }
    const tv = document.getElementById('mp-tag-sizes'); tv.innerHTML = '';
    for (const n of [2, 3, 4, 5, 6]) {
      const b = document.createElement('button'); b.className = 'mp-size tag'; b.innerHTML = `<b>${n}</b><small>players</small>`;
      b.addEventListener('click', () => { Sfx.play('click'); this.search('pvp', null, n, { tag: true }); }); tv.appendChild(b);
    }
    const hb = document.getElementById('mp-hard'); hb.textContent = this.hardPick ? '😈 HARD MODE: ON (boss x2 HP, prize x2)' : '😇 Hard Mode: off (click for x2 boss HP and x2 prize)'; hb.classList.toggle('on', !!this.hardPick);
    hb.onclick = () => { Sfx.play('click'); this.hardPick = !this.hardPick; this.open(); };
    const S = this.stats(), R = this.rank(S.wins), next = this.RANKS.find((x) => x[0] > S.wins), all = Object.keys(this.BOSSES).filter((k) => !this.BOSSES[k].rush).length;
    const ch = this.daily();
    document.getElementById('mp-daily').innerHTML = '<b>📅 DAILY CHALLENGES</b> ' + ch.list.map((c) => { const d = this.CHALLENGES.find((x) => x[0] === c.k); return `<span class="mp-ch${c.done ? ' done' : ''}">${c.done ? '✅' : '⬜'} ${d[2]} <small>${Math.min(c.n, d[1])}/${d[1]} · +${this.CH_PRIZE}</small></span>`; }).join('');
    document.getElementById('mp-stats').innerHTML = `<b>${R[1]}</b> · 🔥 Win streak: ${S.streak || 0} · ${S.wins} wins in ${S.games} games · Bosses beaten together: <b>${Object.keys(S.beaten).length} / ${all}</b> · Boss Rushes won: ${S.rush}${next ? ` · <small>${next[0] - S.wins} more wins for ${next[1]} (+${next[2].toLocaleString()} tokens)</small>` : ''}`;
    const tabs = document.getElementById('mp-tabs'); tabs.innerHTML = '';
    this.tab = this.tab || 'mp';
    for (const [g, label] of this.GROUPS) {
      const b = document.createElement('button'); b.className = 'mp-tab' + (g === this.tab ? ' on' : ''); b.textContent = label;
      b.addEventListener('click', () => { Sfx.play('click'); this.tab = g; this.open(); }); tabs.appendChild(b);
    }
    const grid = document.getElementById('mp-bosses'); grid.innerHTML = '';
    for (const [id, bo] of Object.entries(this.BOSSES)) {
      if ((bo.group || 'mp') !== this.tab) continue;
      const card = document.createElement('div'); card.className = 'mp-boss';
      card.innerHTML = `<canvas width="200" height="130"></canvas><b>${bo.name}${S.beaten[id] ? ' ✅' : ''}</b><span>${bo.blurb}</span><small class="mp-pick">Players:</small><div class="mp-boss-sizes"></div>`;
      const row = card.querySelector('.mp-boss-sizes');
      for (const n of this.COOP_SIZES) {
        const b = document.createElement('button'); b.textContent = String(n); b.title = `${n} players vs ${bo.name}`;
        b.addEventListener('click', () => { Sfx.play('click'); this.search('coop', id, n, { hard: !!this.hardPick }); }); row.appendChild(b);
      }
      grid.appendChild(card);
      this.drawBossCard(card.querySelector('canvas'), id);
    }
    UI.show('mp');
  },
  drawBossCard(cv, id) {
    if (id === 'rush') {   // three bosses lined up
      const x = cv.getContext('2d'), A = { x1: 0, x2: 200, floorY: 124, ceilY: 0 };
      ['golem', 'warden', 'knight'].forEach((k, i) => { try { const b = new (this.BOSSES[k].cls())(0, 0, A); b.state = 'idle'; b.facing = -1; x.save(); x.translate(40 + i * 60, 124); const s = Math.min(0.55, 70 / (b.h + 30)); x.scale(s, s); b.x = -b.w / 2; b.y = -b.h; b.draw(x, 1); x.restore(); } catch (e) { /* */ } });
      x.font = '900 22px Nunito, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffb02a'; x.fillText('x3', 100, 28); return;
    }
    const x = cv.getContext('2d'), A = { x1: 0, x2: 200, floorY: 124, ceilY: 0 }, b = new (this.BOSSES[id].cls())(0, 0, A);
    b.state = 'idle'; b.facing = -1; const s = Math.min(1, 110 / (b.h + 40)); x.translate(100, 124); x.scale(s, s);
    b.x = -b.w / 2; b.y = -b.h; if (id === 'eclipse') b.y = -b.h - 10; b.draw(x, 1);
  },
  matchName() { return this.tag ? `${this.total}-PLAYER TAG` : this.coins ? `${this.total}-PLAYER COIN RUSH` : this.koth ? `${this.total}-PLAYER KING OF THE HILL` : this.mode === 'coop' && this.hard ? `😈 HARD: ${this.total} PLAYERS vs ${this.BOSSES[this.bossId].name}` : this.ffa ? `${this.total}-PLAYER FREE-FOR-ALL` : this.mode === 'pvp' ? `${this.teamSize}v${this.teamSize} BATTLE` : `${this.total} PLAYERS vs ${this.BOSSES[this.bossId].name}`; },
  setWait(msg) { const el = document.getElementById('mp-wait-msg'); if (el) el.textContent = msg; },

  // ---------- finding a group ----------
  search(mode, bossId, n, opts = {}) {
    this.cancelSearch(); this.resetLobby(); this.addBosses();
    this.mode = mode; this.bossId = bossId || null; this.opts = opts; this.koth = !!opts.koth || !!opts.coins || !!opts.tag; this.coins = !!opts.coins; this.tag = !!opts.tag; this.coinList = []; this.ffa = !!opts.ffa || this.koth; this.hard = !!opts.hard; this.curBoss = null; this.rushList = null; this.kScores = {};
    this.private = !!opts.private;   // a friends-only room (from an invite)
    this.teamSize = mode === 'pvp' ? (this.ffa ? 1 : n) : 0; this.total = mode === 'pvp' && !this.ffa ? n * 2 : n;
    document.getElementById('mp-wait-title').textContent = this.matchName();
    this.setWait('Looking for other players...');
    UI.show('mpwait');
    this.hideOffer(); if (!opts.room) this.startOfferTimer();
    const queue = opts.room ? `hallowheads-mp${this.V}-room-${opts.room}` : `hallowheads-mp${this.V}-${this.tag ? 'tag' + n : this.coins ? 'coins' + n : this.koth ? 'koth' + n : this.ffa ? 'ffa' + n : mode === 'pvp' ? 'pvp' + n : 'coop-' + bossId + '-' + n + (this.hard ? '-hard' : '')}`;
    if (opts.invited) this.setWait('Joining your friend...');
    this.finder = MPNet.find(queue, this.total - 1, {
      hostOnly: !!opts.private, joinOnly: !!opts.invited,
      hosting: () => {
        this.isHost = true; this.lobbyStatus();
        if (opts.private) this.showOffer();
        if (opts.onHosting) opts.onHosting();
      },
      unhost: () => { this.isHost = false; this.guests = {}; },
      guest: (conn) => this.addGuest(conn),
      joined: (conn) => this.joinedHost(conn),
      slow: () => this.setWait('Still connecting... hang on!'),
      fail: (why) => { if (why === 'gone') { this.cancelSearch(); this.setWait('That invite has ended. Ask your friend to invite you again!'); return; } this.setWait(why === 'lib' ? "Couldn't load multiplayer. Check your internet (some school networks block it), then try again." : "Couldn't reach the multiplayer server. Check your internet (some school networks block it), then try again."); },
    });
  },
  resetLobby() { this.isHost = false; this.guests = {}; this.guestOrder = []; this.conn = null; this.me = null; this.bot = false; this.ended = false; this.active = false; this.started = false; },
  cancelSearch() {
    clearTimeout(this.offerT); this.hideOffer();
    if (this.finder) { this.finder.cancel(); this.finder = null; }
    if (!this.active) { if (this.conn) { try { this.conn.send({ t: 'bye' }); this.conn.close(); } catch (e) { /* ignore */ } } for (const g of Object.values(this.guests || {})) { try { g.conn.send({ t: 'bye' }); g.conn.close(); } catch (e) { /* ignore */ } } this.conn = null; this.guests = {}; }
  },
  lobbyStatus() {
    const have = 1 + Object.keys(this.guests).length;
    if (!this.private) this.setWait(`Found ${have} / ${this.total} players. Looking for more...`);
    else { this.setWait(`${have} / ${this.total} players here. Waiting for friends...`); this.showOffer(); }
    for (const g of Object.values(this.guests)) g.conn.send({ t: 'lobby', have, need: this.total });
  },
  // HOST: someone joined my group
  addGuest(conn) {
    const id = 'p' + (++this.nextId || (this.nextId = 2));
    const g = { id, conn, head: 'mask', ready: false, last: performance.now() };
    this.guests[id] = g; this.guestOrder.push(id);
    conn.onData((d) => this.fromGuest(g, d));
    conn.onClose(() => this.guestLeft(g));
    conn.send({ t: 'id', id, v: this.V });
  },
  guestLeft(g) {
    if (!this.guests[g.id]) return;
    delete this.guests[g.id]; this.guestOrder = this.guestOrder.filter((x) => x !== g.id);
    if (!this.active) { this.lobbyStatus(); return; }
    const o = this.others[g.id]; if (o && !o.out) { o.out = true; o.dead = true; o.lives = 0; o.hp = 0; Game.toast('A player left the match.', 2); this.broadcast({ t: 'out', id: g.id }); }
  },
  // GUEST: I joined someone's group
  joinedHost(conn) {
    clearTimeout(this.offerT); this.hideOffer();
    this.isHost = false; this.conn = conn; this.lastRecv = performance.now();
    conn.onData((d) => this.recv(d));
    conn.onClose(() => this.hostGone());
    conn.send({ t: 'hi', v: this.V, head: this.safeHead(Save.data.equipped) });
    this.setWait('Joined a group! Waiting for more players...');
  },
  hostGone() {
    if (this.active && !this.ended) { this.ended = true; this.result = 'left'; this.prize = 0; this.finish(); return; }
    if (!this.active && UI && document.getElementById('screen-mpwait') && !document.getElementById('screen-mpwait').classList.contains('hidden')) {
      this.setWait('The group fell apart. Looking again...');
      const m = this.mode, b = this.bossId, n = this.mode === 'pvp' && !this.ffa ? this.teamSize : this.total;
      setTimeout(() => this.search(m, b, n), 800);
    }
  },
  safeHead(id) { return HEADS.some((h) => h.id === id) ? id : 'mask'; },

  // ---------- nobody (or not enough people) after 30 seconds: offer AI ----------
  startOfferTimer() { clearTimeout(this.offerT); this.offerT = setTimeout(() => this.showOffer(), 30000); },
  showOffer() {
    if (this.active || (this.conn && !this.isHost)) return;   // players who joined someone wait for their host
    const missing = this.total - 1 - Object.keys(this.guests || {}).length;
    if (this.private) {
      document.getElementById('mp-ai-text').textContent = missing > 0 ? `Start now? The ${missing} empty spot${missing === 1 ? '' : 's'} will be AIs.` : 'Everyone is here!';
      document.getElementById('mp-ai-yes').textContent = 'Start now';
      document.getElementById('mp-ai-offer').classList.remove('hidden');
      return;
    }
    document.getElementById('mp-ai-text').textContent = this.mode === 'pvp'
      ? (missing === this.total - 1 ? 'Nobody found yet. Want to fight AIs instead?' : `Still ${missing} spot${missing === 1 ? '' : 's'} empty. Fill them with AIs and start?`)
      : (missing === this.total - 1 ? 'Nobody found yet. Want to team up with AIs instead?' : `Still ${missing} spot${missing === 1 ? '' : 's'} empty. Fill them with AIs and start?`);
    document.getElementById('mp-ai-yes').textContent = 'Yes, use AIs';
    document.getElementById('mp-ai-offer').classList.remove('hidden');
  },
  hideOffer() { const o = document.getElementById('mp-ai-offer'); if (o) o.classList.add('hidden'); },
  keepLooking() { this.hideOffer(); this.startOfferTimer(); },
  playAI() {
    if (this.conn && !this.isHost) return;
    this.hideOffer(); clearTimeout(this.offerT);
    this.isHost = true; this.startMatch();
  },

  // ---------- HOST: start the match ----------
  startMatch() {
    if (this.started) return;
    this.started = true;
    if (this.finder) this.finder.stopAccepting();
    const humans = [{ id: 'p1', head: this.safeHead(Save.data.equipped), bot: false }, ...this.guestOrder.map((id) => ({ id, head: this.guests[id].head, bot: false }))];
    const pool = HEADS.filter((h) => h.price > 0 && !h.pocket && h.set !== 'sudie');
    const list = humans.slice(0, this.total);
    for (let i = 1; list.length < this.total; i++) list.push({ id: 'b' + i, head: pool.length ? pool[Math.floor(Math.random() * pool.length)].id : 'mask', bot: true });
    // teams: people take turns, so real players are spread over both teams
    list.forEach((p, i) => (p.team = this.ffa ? 'T' + i : this.mode === 'pvp' ? (i % 2 ? 'B' : 'A') : 'A'));
    this.me = 'p1'; this.layout = Math.floor(Math.random() * 5);
    for (const g of Object.values(this.guests)) g.conn.send({ t: 'start', roster: list, you: g.id, ffa: this.ffa, koth: this.koth, coins: this.coins, tag: this.tag, layout: this.layout });
    this.begin(list);
  },

  // ---------- building the arena ----------
  arenaDef() {
    const W = 32, H = 32, tiles = new Array(W * H).fill(T.EMPTY), set = (x, y, v) => (tiles[y * W + x] = v);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (y <= 14 || y >= 30 || x === 0 || x === W - 1) set(x, y, T.SOLID);
    // battle arenas come in 5 layouts (co-op boss fights keep the classic one)
    const LAYOUTS = [[[4, 8, 25], [23, 27, 25], [12, 19, 21]], [[3, 7, 26], [11, 14, 23], [17, 20, 23], [24, 28, 26], [13, 18, 19]],
      [[2, 6, 22], [25, 29, 22], [8, 23, 26], [12, 19, 18]], [[5, 9, 27], [22, 26, 27], [9, 13, 23], [18, 22, 23], [14, 17, 19], [3, 5, 19], [26, 28, 19]],
      [[2, 29, 24], [6, 10, 20], [21, 25, 20], [14, 17, 17]]];
    const L = this.mode === 'pvp' && !this.koth ? LAYOUTS[(this.layout || 0) % LAYOUTS.length] : LAYOUTS[0];   // (King of the Hill: the hill is the middle platform)
    for (const [a, b, y] of L) for (let x = a; x <= b; x++) set(x, y, T.ONEWAY);
    const theme = this.mode === 'pvp' ? [70, 60, 30, 92, 5001][(this.layout || 0) % 5] : this.BOSSES[this.bossId].theme;
    const A = { gateX: 0, triggerX: 1e9, x1: TILE, x2: (W - 1) * TILE, floorY: 30 * TILE, ceilY: 15 * TILE, camX: (W * TILE - VIEW_W) / 2, camY: 14 * TILE + 16, bossSpawn: { x: 18 * TILE, y: 16 * TILE }, mp: true, name: this.mode === 'pvp' ? 'BATTLE!' : this.BOSSES[this.bossId].name };
    this.boss = null;
    return { number: theme, w: W, h: H, tiles, spawn: { x: 4, y: 29 }, shards: [], bigShards: [], enemies: [], platforms: [], pads: [], droppers: [], chases: [], geysers: [], pendulums: [], firebars: [], checkpoints: [], finish: { x: -50, y: 29 }, decor: [], signs: [], arena: A, mp: true };
  },
  spawnSpot(id) {
    const A = Game.def.arena, r = this.roster.find((p) => p.id === id), team = this.roster.filter((p) => p.team === r.team), k = team.indexOf(r);
    if (this.ffa) { const i = this.roster.indexOf(r), n = this.roster.length, x = A.x1 + 60 + (A.x2 - A.x1 - 150) * (n > 1 ? i / (n - 1) : 0.5); return { x, y: A.floorY - 40, face: x < (A.x1 + A.x2) / 2 ? 1 : -1 }; }
    const left = this.mode === 'coop' || r.team === 'A';
    return { x: left ? A.x1 + 60 + k * 56 : A.x2 - 90 - k * 56, y: A.floorY - 40, face: left ? 1 : -1 };
  },
  begin(roster) {
    this.roster = roster; this.bot = roster.some((p) => p.bot);
    const def = this.arenaDef();
    LEVELS[9001] = () => def;
    Game.mp = this; this.active = true; this.ended = false;
    clearTimeout(this.offerT); this.hideOffer();
    this.myEmo = null; this.bindEmotes(); document.getElementById('mp-emotes').classList.remove('hidden');
    UI.show(null); Game.startLevel(9001, true); UI.show(null);
    Game.titleT = 0; Game.bossLock = true; Game.updateCamera(1, true);
    const mine = roster.find((p) => p.id === this.me);
    this.myTeam = mine.team;
    const sp = this.spawnSpot(this.me), p = Game.player; p.x = sp.x; p.y = sp.y; p.facing = sp.face; p.invuln = 3;
    this.others = {};
    for (const r of roster) if (r.id !== this.me) {
      const s = this.spawnSpot(r.id), pup = new Player(s.x, s.y, this.safeHead(r.head));
      pup.facing = s.face; pup.hurt = () => false;
      this.others[r.id] = { id: r.id, team: r.team, bot: r.bot, pup, rt: { x: s.x, y: s.y }, hp: this.PVP_HP, lives: this.COOP_LIVES, dead: false, out: false, ai: null, botNo: r.bot ? +r.id.slice(1) : 0 };
    }
    this.myHp = this.PVP_HP; this.myLives = this.COOP_LIVES; this.out = false;
    this.respawnT = 0; this.sendT = 0; this.snapT = 0; this.lastRecv = performance.now();
    this.countdown = 3.2; this.endT = 0; this.targetT = 0; this.target = null;
    this.items = []; this.itemT = 6; this.itemN = 0; this.fightT = 0; this.suddenDeath = false; this.buffs = {};
    Sfx.stopMusic(); Sfx.startMusic('boss');
  },
  // ---------- POWER-UPS (the host drops them, whoever touches one first gets it) ----------
  stepItems(dt, g) {
    this.fightT += dt;
    if (this.mode === 'pvp' && !this.koth && !this.suddenDeath && this.fightT > 90) { this.suddenDeath = true; g.toast('⚠️ SUDDEN DEATH! DOUBLE DAMAGE!', 3); g.shake = 12; Sfx.play('roar'); }
    for (const k in this.buffs) { this.buffs[k] -= dt; if (this.buffs[k] <= 0) { delete this.buffs[k]; this.applyBuffs(g); } }
    if (this.isHost) {
      this.itemT -= dt;
      if (this.itemT <= 0 && this.items.length < 3) {
        this.itemT = 7 + Math.random() * 5;
        const A = g.def.arena, kinds = Object.keys(this.ITEMS), k = kinds[Math.floor(Math.random() * kinds.length)];
        const spots = [], W = g.world;
        for (let x = 2; x < W.w - 2; x++) for (let y = 16; y < 30; y++) { const t = W.get(x, y), up = W.get(x, y - 1); if ((t === T.SOLID || t === T.ONEWAY) && up === T.EMPTY) spots.push([x, y]); }
        const s = spots[Math.floor(Math.random() * spots.length)] || [16, 30];
        this.items.push({ id: ++this.itemN, k, x: s[0] * TILE + 4, y: (s[1] - 1) * TILE + 4 });
        this.broadcast({ t: 'items', items: this.items });
      }
      // AIs grab power-ups too
      for (const o of Object.values(this.others)) if (o.bot && !o.dead && !o.out) for (const it of this.items) if (rectsOverlap(o.pup, { x: it.x, y: it.y, w: 24, h: 24 })) { this.give(o.id, it.id); break; }
    }
    const p = g.player;
    if (!p.dead && !this.out) for (const it of this.items) if (!it.asked && rectsOverlap(p, { x: it.x, y: it.y, w: 24, h: 24 })) { it.asked = true; if (this.isHost) this.give(this.me, it.id); else this.conn.send({ t: 'take', id: it.id }); }
  },
  // ---------- KING OF THE HILL ----------
  hill(g) { return { x: 12 * TILE, y: 16 * TILE, w: 8 * TILE, h: 5 * TILE }; },
  KOTH_WIN: 30,
  COIN_WIN: 20,
  TAG_WIN: 30,
  // ---------- TAG: one player is IT (holding a ticking bomb). Touch someone to pass it. Everyone who is NOT it scores. ----------
  tagBody(id) { return id === this.me ? Game.player : (this.others[id] || {}).pup; },
  stepTag(dt, g) {
    const ids = [this.me, ...Object.keys(this.others)];
    if (!this.kOn || !ids.includes(this.kOn)) { this.kOn = ids[Math.floor(Math.random() * ids.length)]; this.tagCool = 2; }
    this.tagCool = (this.tagCool || 0) - dt;
    for (const id of ids) { const dead = id === this.me ? g.player.dead : (this.others[id] || {}).dead; if (id !== this.kOn && !dead) this.kScores[id] = (this.kScores[id] || 0) + dt; }
    const it = this.tagBody(this.kOn), itDead = this.kOn === this.me ? g.player.dead : (this.others[this.kOn] || {}).dead;
    if (it && !itDead && this.tagCool <= 0) for (const id of ids) {
      if (id === this.kOn) continue; const b = this.tagBody(id), dead = id === this.me ? g.player.dead : (this.others[id] || {}).dead;
      if (b && !dead && rectsOverlap(it, b)) { this.kOn = id; this.tagCool = 1.5; g.shake = 6; Sfx.play('bolt'); this.broadcast({ t: 'koth', s: this.kScores, on: this.kOn }); break; }
    }
    this.kSendT = (this.kSendT || 0) - dt;
    if (this.kSendT <= 0) { this.kSendT = 0.2; this.broadcast({ t: 'koth', s: this.kScores, on: this.kOn }); }
    const win = Object.keys(this.kScores).find((id) => this.kScores[id] >= this.TAG_WIN);
    if (win) { const team = win === this.me ? this.myTeam : (this.others[win] || {}).team; this.broadcast({ t: 'end', win: team }); this.over(team === this.myTeam ? 'won' : 'lost'); }
  },
  drawTag(ctx, t) {
    const b = this.kOn && this.tagBody(this.kOn); if (!b) return;
    const x = b.x + b.w / 2, y = b.y - 30 + Math.sin(t * 8) * 3, me = this.kOn === this.me;
    ctx.save(); setGlow(ctx, '#ff3a3a', 18);
    ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8a060'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 6, y - 8); ctx.quadraticCurveTo(x + 12, y - 16, x + 8, y - 20); ctx.stroke();
    ctx.fillStyle = Math.sin(t * 20) > 0 ? '#ffd040' : '#ff3a1a'; ctx.beginPath(); ctx.arc(x + 8, y - 21, 3.5, 0, Math.PI * 2); ctx.fill();
    clearGlow(ctx); ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = me ? '#ff5a5a' : '#ffd040'; ctx.fillText(me ? 'YOU\'RE IT!' : 'IT!', x, y - 30);
    ctx.restore();
  },
  // ---------- COIN RUSH: tokens pop up all over the arena. Grab them! Knocked out = you drop a few. ----------
  stepCoins(dt, g) {
    const A = g.def.arena, L = this.coinList;
    this.coinT = (this.coinT || 0) - dt;
    if (this.coinT <= 0 && L.length < 6 + this.total) {
      this.coinT = 0.7; const big = Math.random() < 0.15, h = Math.random() < 0.55 ? 0 : 60 + Math.random() * Math.max(40, (A.floorY - A.ceilY) - 170);
      L.push({ i: (this.coinN = (this.coinN || 0) + 1), x: Math.round(A.x1 + 50 + Math.random() * (A.x2 - A.x1 - 100)), y: Math.round(A.floorY - 26 - h), v: big ? 3 : 1 });
    }
    const grab = (id, box) => { for (let k = L.length - 1; k >= 0; k--) { const c = L[k]; if (Math.abs(box.x + box.w / 2 - c.x) < 26 && Math.abs(box.y + box.h / 2 - c.y) < 34) { this.kScores[id] = (this.kScores[id] || 0) + c.v; L.splice(k, 1); if (id === this.me) { Sfx.play('shard'); g.burst(c.x, c.y, 10, '#ffd040', 160); } } } };
    if (!g.player.dead) grab(this.me, g.player);
    for (const o of Object.values(this.others)) if (!o.dead && o.pup) grab(o.id, o.pup);
    // knocked out: drop a third of your tokens
    const alive = (id, dead) => { const was = this.coinDead || (this.coinDead = {}); if (dead && !was[id]) { const k = Math.floor((this.kScores[id] || 0) / 3); if (k > 0) { this.kScores[id] -= k; const who = id === this.me ? g.player : (this.others[id] || {}).pup; for (let i = 0; i < Math.min(k, 6); i++) L.push({ i: ++this.coinN, x: Math.round((who ? who.x : A.x1 + 200) + (Math.random() - 0.5) * 160), y: Math.round(A.floorY - 26 - Math.random() * 60), v: i < k - 5 ? Math.ceil(k / 6) : 1 }); } } was[id] = dead; };
    alive(this.me, g.player.dead); for (const o of Object.values(this.others)) alive(o.id, !!o.dead);
    this.kSendT = (this.kSendT || 0) - dt;
    if (this.kSendT <= 0) { this.kSendT = 0.2; this.broadcast({ t: 'koth', s: this.kScores, on: null, c: L }); }
    const win = Object.keys(this.kScores).find((id) => this.kScores[id] >= this.COIN_WIN);
    if (win) { const team = win === this.me ? this.myTeam : (this.others[win] || {}).team; this.broadcast({ t: 'end', win: team }); this.over(team === this.myTeam ? 'won' : 'lost'); }
  },
  drawCoins(ctx, t) {
    for (const c of this.coinList || []) { const bob = Math.sin(t * 4 + c.i) * 4; setGlow(ctx, '#ffd040', 12); drawToken(ctx, c.x, c.y + bob, c.v > 1 ? 18 : 13, true, t + c.i); clearGlow(ctx); }
  },
  stepKoth(dt, g) {
    const p = g.player;
    if (p.dead && this.kRespawn > 0) { this.kRespawn -= dt; if (this.kRespawn <= 0) { const s = this.spawnSpot(this.me); g.player = new Player(s.x, s.y, Save.data.equipped); g.player.invuln = 2; this.myHp = this.PVP_HP; } }
    if (!this.isHost) return;
    if (this.coins) { this.stepCoins(dt, g); return; }
    if (this.tag) { this.stepTag(dt, g); return; }
    const H = this.hill(g), on = [];
    if (!g.player.dead && rectsOverlap(g.player, H)) on.push(this.me);
    for (const o of Object.values(this.others)) if (!o.dead && rectsOverlap(o.pup, H)) on.push(o.id);
    this.kOn = on.length === 1 ? on[0] : on.length > 1 ? 'contested' : null;
    if (on.length === 1) { this.kScores[on[0]] = (this.kScores[on[0]] || 0) + dt; }
    this.kSendT = (this.kSendT || 0) - dt;
    if (this.kSendT <= 0) { this.kSendT = 0.25; this.broadcast({ t: 'koth', s: this.kScores, on: this.kOn }); }
    const win = Object.keys(this.kScores).find((id) => this.kScores[id] >= this.KOTH_WIN);
    if (win) { const team = win === this.me ? this.myTeam : (this.others[win] || {}).team; this.broadcast({ t: 'end', win: team }); this.over(team === this.myTeam ? 'won' : 'lost'); }
  },
  drawHill(ctx, t) {
    if (this.coins) { this.drawCoins(ctx, t); return; }
    if (this.tag) { this.drawTag(ctx, t); return; }
    const H = this.hill(Game), col = this.kOn === 'contested' ? '#ff5a5a' : this.kOn ? (this.kOn === this.me ? '#5ae08a' : '#ffb02a') : '#ffd040';
    ctx.save(); ctx.globalAlpha = 0.18 + Math.sin(t * 4) * 0.05; ctx.fillStyle = col; ctx.fillRect(H.x, H.y, H.w, H.h);
    ctx.globalAlpha = 0.9; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.lineDashOffset = -t * 30; ctx.strokeRect(H.x, H.y, H.w, H.h); ctx.setLineDash([]);
    ctx.font = '900 16px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(this.kOn === 'contested' ? '⚔️ CONTESTED!' : '👑 THE HILL', H.x + H.w / 2, H.y + H.h + 26);
    ctx.restore();
  },
  drawKothHUD(ctx) {
    const list = [[this.me, 'YOU'], ...Object.values(this.others).map((o) => [o.id, this.label(o)])].map(([id, n]) => [n, this.kScores[id] || 0, id === this.me]).sort((a, b) => b[1] - a[1]);
    const x = VIEW_W / 2 - 130, h = 26 + list.length * 16, WIN = this.tag ? this.TAG_WIN : this.coins ? this.COIN_WIN : this.KOTH_WIN;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; Draw.rr(ctx, x, 30, 260, h, 10); ctx.fill();
    ctx.font = '900 12px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd040'; ctx.fillText(this.tag ? `💣 TAG: ${this.kOn === this.me ? 'YOU ARE IT! Tag someone!' : 'Run from the BOMB!'} First to ${WIN}` : this.coins ? `🪙 COIN RUSH: first to ${WIN} tokens` : `👑 KING OF THE HILL: first to ${WIN}`, VIEW_W / 2, 42);
    list.forEach(([n, s, me], i) => {
      const y = 58 + i * 16; ctx.textAlign = 'left'; ctx.font = `${me ? 900 : 700} 11px Nunito, sans-serif`; ctx.fillStyle = '#fff'; ctx.fillText(n, x + 10, y);
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 70, y - 4, 150, 7); ctx.fillStyle = me ? '#5ae08a' : '#ffb02a'; ctx.fillRect(x + 70, y - 4, 150 * Math.min(1, s / WIN), 7);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(Math.floor(s), x + 250, y);
    });
  },
  give(who, id) {   // HOST: this player got that power-up
    const it = this.items.find((x) => x.id === id); if (!it) return;
    this.items = this.items.filter((x) => x !== it);
    const m = { t: 'got', who, k: it.k, items: this.items };
    this.broadcast(m); this.recv(m);
    const o = this.others[who]; if (o && o.bot) { if (it.k === 'heal') { if (this.mode === 'pvp') o.hp = Math.min(this.PVP_HP, o.hp + 8); else o.lives = Math.min(this.COOP_LIVES, o.lives + 1); } }
  },
  gotItem(d, g) {
    this.items = d.items || [];
    const o = this.others[d.who], I = this.ITEMS[d.k]; if (!I) return;
    if (o) { g.burst(o.pup.x + o.pup.w / 2, o.pup.y, 12, '#ffd040', 200); return; }
    if (d.who !== this.me) return;
    this.track('item'); Sfx.play('bigshard'); g.toast(`${I.icon} ${I.name}!`, 1.6); g.burst(g.player.x + g.player.w / 2, g.player.y, 16, '#ffd040', 240);
    if (d.k === 'heal') { if (this.mode === 'pvp') this.myHp = Math.min(this.PVP_HP, this.myHp + 8); else this.myLives = Math.min(this.COOP_LIVES, this.myLives + 1); }
    if (d.k === 'speed') { this.buffs.speed = 7; this.applyBuffs(g); }
    if (d.k === 'power') { this.buffs.power = 7; this.applyBuffs(g); }
    if (d.k === 'shield') { g.player.invuln = Math.max(g.player.invuln, 5); }
  },
  applyBuffs(g) {
    const p = g.player; if (!p) return;
    if (!p.baseSt) p.baseSt = p.st;
    p.st = Object.assign({}, p.baseSt, { speed: p.baseSt.speed * (this.buffs.speed ? 1.35 : 1), dmg: p.baseSt.dmg * (this.buffs.power ? 2 : 1) });
  },
  drawItems(ctx, t) {
    for (const it of this.items || []) {
      const I = this.ITEMS[it.k], y = it.y + Math.sin(t * 4 + it.id) * 4;
      ctx.save(); setGlow(ctx, '#ffd040', 14); ctx.fillStyle = 'rgba(40,20,70,0.85)'; Draw.circ(ctx, it.x + 12, y + 12, 15); clearGlow(ctx);
      ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x + 12, y + 12, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(I.icon, it.x + 12, y + 13); ctx.restore();
    }
  },
  emote(i) {
    if (!this.active || this.ended && this.endT <= 0) return;
    if ((this.emoCd || 0) > performance.now()) return; this.emoCd = performance.now() + 900;
    this.myEmo = { e: i, t: 2.4 }; Sfx.play('click'); this.track('emote');
    this.send({ t: 'emo', id: this.me, e: i });
  },
  bindEmotes() {
    if (this.emoBound) return; this.emoBound = true;
    addEventListener('keydown', (e) => { if (!this.active) return; const keys = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'], i = keys.indexOf(e.code); if (i >= 0) this.emote(i); });
    const bar = document.getElementById('mp-emotes');
    bar.innerHTML = this.EMOTES.map((x, i) => `<button data-emo="${i}" title="Key ${'1234567890-='[i]}">${x}<small>${'1234567890-='[i]}</small></button>`).join('');
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-emo]'); if (b) { this.emote(+b.dataset.emo); b.blur(); } });
  },
  drawEmote(ctx, r, emo) {   // ANIMATED emotes: they pop in, float up, and each one moves its own way
    if (!emo || emo.t <= 0) return;
    const age = 2.4 - emo.t, a = Math.min(1, emo.t * 3), x = r.x + r.w / 2, y = r.y - 48 - age * 10;
    const pop = age < 0.3 ? 1 + Math.sin(age / 0.3 * Math.PI) * 0.45 : 1;   // pops in big, then settles
    const E = this.EMOTES[emo.e];
    let rot = 0, sc = pop, dx = 0, dy = 0;
    switch (E) {
      case '😂': rot = Math.sin(age * 14) * 0.25; dy = Math.abs(Math.sin(age * 14)) * -3; break;          // shaking with laughter
      case '❤️': sc *= 1 + Math.max(0, Math.sin(age * 9)) * 0.25; break;                                 // heartbeat
      case '😡': dx = Math.sin(age * 40) * 2.2; break;                                                     // shaking mad
      case '🔥': sc *= 1 + Math.sin(age * 20) * 0.08; dy = Math.sin(age * 20) * -1.5; break;              // flickering
      case '💀': rot = age * 6; break;                                                                    // spinning skull
      case '👋': rot = Math.sin(age * 12) * 0.5; break;                                                    // waving
      case '👍': dy = -Math.abs(Math.sin(age * 6)) * 6; break;                                             // bouncing
      case 'GG': sc *= 1 + Math.sin(age * 5) * 0.12; break;                                                // pulsing
      case '😮': sc *= 1 + Math.min(age, 0.6) * 0.3; break;                                                // gasp: grows
      case '😎': dx = Math.sin(age * 4) * 4; rot = Math.sin(age * 4) * 0.1; break;                         // cool sway
      case '🤡': rot = Math.sin(age * 8) * 0.3; dy = -Math.abs(Math.sin(age * 8)) * 4; break;             // silly bounce
      case '🙏': sc *= 1 + Math.sin(age * 3) * 0.06; dy = Math.sin(age * 3) * 2; break;                    // gentle bob
    }
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x + dx, y + dy);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.save(); ctx.scale(pop, pop); Draw.rr(ctx, -22, -16, 44, 30, 12); ctx.fill(); ctx.beginPath(); ctx.moveTo(-5, 13); ctx.lineTo(5, 13); ctx.lineTo(0, 20); ctx.fill(); ctx.restore();
    ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.font = '900 19px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a1a4a'; ctx.fillText(E, 0, 0);
    ctx.restore();
    // little extras flying off some emotes
    if (E === '❤️' || E === '🔥' || E === '😂') {
      ctx.save(); ctx.globalAlpha = a * 0.8; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      for (let i = 0; i < 3; i++) { const k = (age * 1.5 + i / 3) % 1; ctx.fillText(E === '😂' ? '💧' : E, x + Math.sin(i * 2.1 + age * 3) * 18, y - 14 - k * 26); }
      ctx.restore();
    }
  },
  label(o) {   // what a player is called on screen
    if (o.bot) return `AI ${o.botNo}`;
    return 'P' + o.id.slice(1);
  },
  isEnemy(o) { return this.mode === 'pvp' && o.team !== this.myTeam; },

  // ---------- sending ----------
  send(m) {   // guests send to the host; the host sends to everybody
    if (this.isHost) this.broadcast(m); else if (this.conn) this.conn.send(m);
  },
  broadcast(m, except) { for (const g of Object.values(this.guests || {})) if (g.id !== except) g.conn.send(m); },
  sendTo(id, m) { if (this.isHost) { const g = this.guests[id]; if (g) g.conn.send(m); } else if (this.conn) this.conn.send(Object.assign({ to: id }, m)); },

  // ---------- every frame (called from Game.step) ----------
  step(dt, g) {
    if (!this.active) return;
    const p = g.player;
    if (this.endT > 0) { this.endT -= dt; if (this.endT <= 0) this.finish(); return; }
    if (this.countdown > 0) {
      const before = Math.ceil(this.countdown); this.countdown -= dt;
      if (Math.ceil(this.countdown) !== before && this.countdown > 0) Sfx.play('click');
      if (this.countdown <= 0) { Sfx.play('gate'); if (this.mode === 'coop' && this.isHost) this.spawnBoss(g); }
    }
    if (this.myEmo) this.myEmo.t -= dt;
    if (this.countdown <= 0 && !this.ended) this.stepItems(dt, g);
    if (this.koth && !this.ended && this.countdown <= 0) this.stepKoth(dt, g);
    for (const o of Object.values(this.others)) {
      const r = o.pup;
      if (o.emo) o.emo.t -= dt;
      if (o.bot && this.isHost && !o.emo && Math.random() < dt * 0.04) { o.emo = { e: Math.floor(Math.random() * this.EMOTES.length), t: 2.4 }; this.broadcast({ t: 'emo', id: o.id, e: o.emo.e }); }   // AIs emote sometimes too
      if (o.bot && this.isHost) this.botStep(o, dt, g);
      else {
        if (Math.abs(o.rt.x - r.x) > 220 || Math.abs(o.rt.y - r.y) > 220) { r.x = o.rt.x; r.y = o.rt.y; }
        else { r.x += (o.rt.x - r.x) * Math.min(1, dt * 16); r.y += (o.rt.y - r.y) * Math.min(1, dt * 16); }
        r.anim += dt;
      }
    }
    // send my player (and, as host, the AIs) 15 times a second
    this.sendT -= dt;
    if (this.sendT <= 0) {
      this.sendT = 1 / 15;
      const mineMsg = { t: 's', id: this.me, p: this.snap(p), hp: this.myHp, lives: this.myLives, dead: !!p.dead, out: this.out };
      this.send(mineMsg);
      if (this.isHost) for (const o of Object.values(this.others)) if (o.bot) this.broadcast({ t: 's', id: o.id, p: this.snap(o.pup), hp: o.hp, lives: o.lives, dead: o.dead, out: o.out });
    }
    if (this.mode === 'coop' && this.isHost && g.boss) {
      this.snapT -= dt;
      if (this.snapT <= 0) { this.snapT = 1 / 12; this.broadcast({ t: 'b', k: this.curBoss, n: g.def.arena.name, b: this.snap(g.boss), pr: g.projectiles.filter((q) => q.hostile && !q.dead).slice(0, 60).map((q) => this.snap(q)) }); }
    }
    for (const q of g.projectiles) if (!q.hostile && !q.net && !q.cosmetic && !q.synced) { q.synced = true; this.send({ t: 'shot', from: this.me, d: this.snap(q) }); }
    // battles: Phantom Dash and Emma's pounce hit enemies too
    if (this.mode === 'pvp' && !p.dead) {
      const pbox = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };
      for (const o of Object.values(this.others)) {
        if (!this.isEnemy(o) || o.dead) continue;
        if (p.phantomT > 0 && !p.phantomHits.has(o.pup) && rectsOverlap(pbox, o.pup)) { p.phantomHits.add(o.pup); this.hitPlayer(o.id, 1.5 * p.st.dmg, p.dashDir || p.facing); }
        if (p.pounceT > 0 && !p.pounceHits.has(o.pup) && rectsOverlap(pbox, o.pup)) { p.pounceHits.add(o.pup); this.hitPlayer(o.id, 2.5 * p.st.dmg, p.facing); }
      }
    }
    // co-op: coming back after getting knocked out
    if (p.dead && this.mode === 'coop' && this.myLives > 0) {
      this.respawnT -= dt;
      if (this.respawnT <= 0) { const s = this.spawnSpot(this.me); g.player = new Player(s.x, s.y, Save.data.equipped); g.player.invuln = 2; }
    }
    if (this.isHost) this.checkEnd();
    if (!this.isHost && performance.now() - this.lastRecv > 7000) this.hostGone();
    if (this.isHost) for (const gu of Object.values(this.guests)) if (performance.now() - gu.last > 7000) { gu.conn.close(); this.guestLeft(gu); }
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
    if (this.isRush()) {
      if (!this.rushList) { const ids = Object.keys(this.BOSSES).filter((k) => !this.BOSSES[k].rush && k !== 'jeffery'); this.rushList = []; while (this.rushList.length < this.rushN() && ids.length) this.rushList.push(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]); this.rushI = 0; }
      this.curBoss = this.rushList[this.rushI];
      g.def.arena.name = `${this.BOSSES[this.curBoss].name}  (${this.rushI + 1}/${this.rushN()})`;
    } else this.curBoss = this.bossId;
    const A = g.def.arena, Cls = this.BOSSES[this.curBoss].cls(), b = new Cls(A.bossSpawn.x - 60, A.bossSpawn.y, A);
    g.startBoss(b); b.maxHp = b.hp = Math.round(this.BOSS_HP_PER_PLAYER * this.total * (this.isRush() ? 0.7 : 1) * (this.hard ? 2 : 1)); g.bossTitleT = 3.4;
  },
  isRush() { return !!(this.bossId && this.BOSSES[this.bossId] && this.BOSSES[this.bossId].rush); },
  rushN() { return (this.BOSSES[this.bossId] && this.BOSSES[this.bossId].n) || 3; },
  nextRush(g) {   // boss rush: on to the next boss, and everybody gets a life back
    this.rushI++;
    this.broadcast({ t: 'rush', i: this.rushI });
    this.rushHeal(g);
    g.boss = null; g.bossDefeated = false; g.projectiles = g.projectiles.filter((q) => !q.hostile);
    setTimeout(() => { if (this.active && !this.ended) this.spawnBoss(g); }, 2600);
  },
  rushHeal(g) {
    this.myLives = Math.min(this.COOP_LIVES, this.myLives + 1); if (this.out && this.myLives > 0) this.out = false;
    if (this.isHost) for (const o of Object.values(this.others)) if (o.bot) { o.lives = Math.min(this.COOP_LIVES, o.lives + 1); if (o.lives > 0) o.out = false; }
    g.toast(`BOSS ${this.rushI} DOWN! Next boss coming... (+1 life)`, 2.6); Sfx.play('victory');
  },
  // HOST: the boss takes turns chasing different players
  bossUpdate(b, dt, g) {
    const me = g.player, up = [];
    if (!me.dead) up.push('me');
    for (const o of Object.values(this.others)) if (!o.dead && !o.out) up.push(o.id);
    this.targetT -= dt;
    if (this.targetT <= 0 || !up.includes(this.target)) { this.targetT = 4 + Math.random() * 3; this.target = up.length ? up[Math.floor(Math.random() * up.length)] : 'me'; }
    const o = this.others[this.target];
    if (o) { g.player = o.pup; try { b.update(dt, g); } finally { g.player = me; } }
    else b.update(dt, g);
  },
  // HOST: is the match over?
  checkEnd() {
    if (this.ended || this.countdown > 0) return;
    if (this.koth) return;
    if (this.mode === 'pvp') {
      const alive = {};
      if (!this.out) alive[this.myTeam] = (alive[this.myTeam] || 0) + 1;
      for (const o of Object.values(this.others)) if (!o.out) alive[o.team] = (alive[o.team] || 0) + 1;
      const left = Object.keys(alive);
      if (left.length <= 1) { const win = left[0] || null; this.broadcast({ t: 'end', win }); this.over(win && this.myTeam === win ? 'won' : 'lost'); }
    } else {
      let anyone = !this.out || (Game.player && !Game.player.dead) || this.myLives > 0;
      for (const o of Object.values(this.others)) if (!o.out) anyone = true;
      if (!anyone) { this.broadcast({ t: 'end', win: null }); this.over('lost'); }
    }
  },

  // ---------- hitting other players (battles) ----------
  hitPlayer(id, dmg, dir) {
    const o = this.others[id]; if (!o || o.dead || o.out) return;
    if (this.suddenDeath) dmg *= 2;   // SUDDEN DEATH: double damage
    dmg = Math.round(dmg * 10) / 10;
    if (o.hp - dmg <= 0) this.track('ko');
    if (o.bot) { if (this.isHost) this.botHurt(o, dmg, dir); else this.conn.send({ t: 'hit', to: id, d: dmg, k: dir }); }
    else this.sendTo(id, { t: 'hit', to: id, d: dmg, k: dir });
    Sfx.play('hit');
  },
  slash(p, box, dmg, g) {
    if (this.mode !== 'pvp') return null;
    let at = null;
    for (const o of Object.values(this.others)) {
      if (!this.isEnemy(o) || o.dead || p.hitSet.has(o.pup) || !rectsOverlap(box, o.pup)) continue;
      p.hitSet.add(o.pup); this.hitPlayer(o.id, dmg, p.attackDir === 'side' ? p.facing : (o.pup.x > p.x ? 1 : -1));
      at = { x: o.pup.x + o.pup.w / 2, y: o.pup.y + o.pup.h / 2 };
    }
    return at;
  },
  spin(p, g) {
    if (this.mode !== 'pvp') return;
    for (const o of Object.values(this.others)) {
      const r = o.pup; if (!this.isEnemy(o) || o.dead || (p.spinHits && p.spinHits.has(r))) continue;
      const dx = r.x + r.w / 2 - (p.x + p.w / 2), dy = r.y + r.h / 2 - (p.y + p.h / 2);
      if (dx * dx + dy * dy < 80 * 80) { if (p.spinHits) p.spinHits.add(r); this.hitPlayer(o.id, 3 * p.st.dmg, Math.sign(dx) || 1); g.sparks(r.x + r.w / 2, r.y + r.h / 2, 10, 0); }
    }
  },
  projHit(pr, g) {
    if (this.mode !== 'pvp' || pr.hostile || pr.cosmetic || pr.net) return;
    for (const o of Object.values(this.others)) {
      const r = o.pup; if (!this.isEnemy(o) || o.dead || pr.hitSet.has(r) || !rectsOverlap(pr, r)) continue;
      pr.hitSet.add(r); this.hitPlayer(o.id, (pr.dmg || 1) * g.player.st.dmg, Math.sign(pr.vx) || 1); g.sparks(r.x + r.w / 2, r.y + r.h / 2, 8, 0);
    }
  },
  takeHit(dmg, dir) {   // someone hit ME (battles)
    const g = Game, p = g.player;
    if (!this.active || this.ended || p.dead || p.invuln > 0 || this.countdown > 0) return;
    this.myHp = Math.max(0, this.myHp - dmg);
    p.invuln = 0.45; p.vx = (dir || 1) * 380; p.vy = -280; p.ctrlLock = 0.18;
    g.flashRed = 0.25; g.shake = Math.max(g.shake, 6); Sfx.play('bump');
    g.burst(p.x + p.w / 2, p.y + p.h / 2, 10, '#ff5a5a', 220);
    if (this.myHp <= 0 && this.koth) { this.knockout(g); this.kRespawn = 3; g.toast('Knocked off! Back in 3...', 1.6); return; }   // King of the Hill: you come back
    if (this.myHp <= 0) {
      this.knockout(g); this.out = true;
      this.send({ t: 'out', id: this.me });
      g.toast(this.teamSize > 1 ? "You're knocked out! Cheer on your team!" : 'You got knocked out!', 2.4);
    }
  },
  knockout(g) {
    const p = g.player; p.dead = true; Sfx.play('die'); g.shake = 8; g.flashRed = 0.3;
    g.shatter(p.x + p.w / 2, p.y + p.h / 2, headById(p.head).accent, 8, p.y + p.h); g.smoke(p.x + p.w / 2, p.y + p.h / 2, 8);
  },
  localDied(g) {   // the boss or its attacks got ME (co-op)
    const p = g.player; if (p.dead || this.ended) return;
    if (this.mode === 'pvp') { p.invuln = 0.5; return; }
    this.knockout(g);
    this.myLives = Math.max(0, this.myLives - 1); this.respawnT = 2.5;
    if (this.myLives <= 0) this.out = true;
    g.toast(this.myLives > 0 ? `You got knocked out! ${this.myLives} ${this.myLives === 1 ? 'life' : 'lives'} left` : 'You are OUT! Your team is still fighting...', 2.4);
  },
  bossDefeated(b) {
    if (!this.isHost || this.ended) return;
    if (this.isRush() && this.rushI < this.rushN() - 1) { this.nextRush(Game); return; }
    this.broadcast({ t: 'end', win: 'A' }); this.over('won');
  },

  // ---------- messages ----------
  fromGuest(gu, d) {   // HOST: a message from one of my players
    if (!d || !d.t) return;
    gu.last = performance.now();
    switch (d.t) {
      case 'hi':
        if (d.v !== this.V) { gu.conn.send({ t: 'old' }); setTimeout(() => gu.conn.close(), 300); this.guestLeft(gu); return; }
        gu.head = this.safeHead(d.head); gu.ready = true;
        this.lobbyStatus();
        if (Object.keys(this.guests).length >= this.total - 1 && Object.values(this.guests).every((x) => x.ready)) this.startMatch();
        return;
      case 's': d.id = gu.id; this.recv(d); this.broadcast(d, gu.id); return;
      case 'shot': d.from = gu.id; this.recv(d); this.broadcast(d, gu.id); return;
      case 'out': d.id = gu.id; this.recv(d); this.broadcast(d, gu.id); return;
      case 'hit': if (d.to === this.me) this.takeHit(d.d, d.k); else { const o = this.others[d.to]; if (o && o.bot) this.botHurt(o, d.d, d.k); else this.sendTo(d.to, d); } return;
      case 'bhit': if (this.active && Game.boss && !Game.boss.dead) Game.boss.hurt(d.d, Game); return;
      case 'emo': d.id = gu.id; this.recv(d); this.broadcast(d, gu.id); return;
      case 'take': this.give(gu.id, d.id); return;
      case 'bye': gu.conn.close(); this.guestLeft(gu); return;
    }
  },
  recv(d) {
    if (!d || !d.t) return;
    this.lastRecv = performance.now();
    const g = Game;
    switch (d.t) {
      case 'id': this.me = d.id; if (d.v !== this.V) { this.setWait('Your game is out of date. Refresh the page and try again!'); } return;
      case 'old': this.setWait('That group has a newer version of the game. Refresh the page and try again!'); return;
      case 'lobby': if (!this.active) this.setWait(`Joined a group! ${d.have} / ${d.need} players. Waiting for more...`); return;
      case 'start':
        if (this.active) return;
        if (this.finder) { /* keep my connection; stop looking */ }
        this.me = d.you; this.started = true; this.ffa = !!d.ffa; this.koth = !!d.koth; this.coins = !!d.coins; this.tag = !!d.tag; this.layout = d.layout || 0; this.begin(d.roster); return;
      case 's': {
        if (!this.active) return;
        const o = this.others[d.id]; if (!o) return;
        const r = o.pup, P = d.p || {};
        for (const k in P) if (k !== 'x' && k !== 'y' && k !== 'head' && k !== 'anim') r[k] = P[k];
        r.head = this.safeHead(P.head); o.rt.x = P.x; o.rt.y = P.y;
        o.hp = d.hp; o.lives = d.lives; o.dead = !!d.dead; o.out = !!d.out;
        return;
      }
      case 'out': { const o = this.others[d.id]; if (o && !o.out) g.toast(`💥 ${this.label(o)} is OUT!`, 1.6); if (o) { o.out = true; o.dead = true; o.hp = 0; g.burst(o.pup.x + o.pup.w / 2, o.pup.y + o.pup.h / 2, 24, '#ffd040', 300); } return; }
      case 'b': {   // co-op: the boss and its attacks, from the host
        if (!this.active || this.isHost || this.ended) return;
        if (d.k && this.BOSSES[d.k]) this.curBoss = d.k; if (d.n) g.def.arena.name = d.n;
        let b = this.boss;
        if (!b || b !== g.boss || !(b instanceof this.BOSSES[this.bossId].cls())) {   // (a boss left over from an EARLIER match made the new one invisible)
          const A = g.def.arena, Cls = this.BOSSES[this.bossId].cls();
          b = this.boss = new Cls(A.bossSpawn.x, A.bossSpawn.y, A); b.remote = true;
          b.hurt = (dmg, gg) => {
            if (b.dying || b.state === 'intro' || b.hidden) return false;
            this.conn.send({ t: 'bhit', d: Math.round(dmg * 10) / 10 }); b.flash = 0.1;
            gg.burst(b.x + b.w / 2 + rand(-20, 20), b.y + b.h / 2 + rand(-20, 20), 8, b.fx[1], 220); return true;
          };
          g.startBoss(b); g.bossTitleT = 3.4;
        }
        Object.assign(b, d.b);
        g.projectiles = g.projectiles.filter((q) => !q.net);
        for (const q of d.pr || []) { const pr = Object.assign(new Projectile(q.type, q.x, q.y, q.vx, q.vy), q); pr.net = true; pr.hitSet = new Set(); g.projectiles.push(pr); }
        return;
      }
      case 'shot': {
        if (!this.active || !d.d || d.from === this.me) return;
        const q = d.d, pr = Object.assign(new Projectile(q.type, q.x, q.y, q.vx, q.vy), q);
        pr.cosmetic = true; pr.hostile = false; pr.harmless = true; pr.dmg = 0; pr.hitSet = new Set(); pr.synced = true; g.projectiles.push(pr);
        return;
      }
      case 'hit': if (!d.to || d.to === this.me) this.takeHit(d.d, d.k); return;
      case 'rush': if (this.active && !this.ended) { this.rushI = d.i; this.rushHeal(g); this.boss = null; g.boss = null; g.bossDefeated = false; } return;
      case 'koth': if (this.active) { this.kScores = d.s || {}; this.kOn = d.on; if (d.c) this.coinList = d.c; } return;
      case 'items': if (this.active) this.items = d.items || []; return;
      case 'got': if (this.active) this.gotItem(d, g); return;
      case 'emo': { const o = this.others[d.id]; if (o && d.e >= 0 && d.e < this.EMOTES.length) o.emo = { e: d.e, t: 2.4 }; return; }
      case 'end': if (this.active && !this.ended) this.over(d.win === null ? 'lost' : (d.win === this.myTeam ? 'won' : 'lost')); return;
      case 'bye': this.hostGone(); return;
    }
  },

  // ---------- AI players (run by the host) ----------
  botStep(o, dt, g) {
    const r = o.pup, A = g.def.arena;
    if (!o.ai) { o.ai = { atk: 1 + Math.random(), shot: 2 + Math.random() * 2, respawn: 0, retreat: 0 }; r.invuln = 0; }
    const ai = o.ai;
    r.anim += dt;
    if (o.dead) {
      if (this.koth && (ai.respawn -= dt) <= 0) { const s = this.spawnSpot(o.id); o.dead = false; r.dead = false; o.hp = this.PVP_HP; r.x = s.x; r.y = s.y; r.vx = r.vy = 0; r.invuln = 2; }
      if (this.mode === 'coop' && o.lives > 0 && (ai.respawn -= dt) <= 0) { const s = this.spawnSpot(o.id); o.dead = false; r.dead = false; r.x = s.x; r.y = s.y; r.vx = r.vy = 0; r.invuln = 2; }
      return;
    }
    r.invuln = Math.max(0, r.invuln - dt); r.attackT = Math.max(0, r.attackT - dt); r.ctrlLock = Math.max(0, (r.ctrlLock || 0) - dt);
    ai.atk -= dt; ai.shot -= dt; ai.retreat -= dt;
    const boss = g.boss && !g.boss.dead && !g.boss.dying && g.boss.state !== 'intro' && !g.boss.hidden ? g.boss : null;
    const hb = boss ? boss.hitbox() : null;
    // who to go after: the nearest enemy (battles) or the boss (co-op)
    let tgt = null;
    if (this.mode === 'pvp') {
      const cands = [];
      if (!g.player.dead && this.myTeam !== o.team) cands.push({ id: this.me, x: g.player.x + g.player.w / 2, y: g.player.y + g.player.h / 2 });
      for (const e of Object.values(this.others)) if (e.team !== o.team && !e.dead && !e.out) cands.push({ id: e.id, x: e.pup.x + e.pup.w / 2, y: e.pup.y + e.pup.h / 2 });
      let best = 1e9; for (const c of cands) { const d = Math.abs(c.x - (r.x + r.w / 2)) + Math.abs(c.y - (r.y + r.h / 2)) * 0.5; if (d < best) { best = d; tgt = c; } }
    } else if (hb) tgt = { id: 'boss', x: hb.x + hb.w / 2, y: hb.y + hb.h / 2 };
    if (this.tag && this.kOn && this.kOn !== o.id) {   // TAG: run AWAY from whoever is IT (bots that are IT chase the nearest player)
      const it = this.tagBody(this.kOn); if (it) { tgt = { id: this.kOn, x: it.x + it.w / 2, y: it.y + it.h / 2 }; if (Math.abs(tgt.x - (r.x + r.w / 2)) < 260) ai.retreat = 0.3; }
    }
    const rc = r.x + r.w / 2, ry = r.y + r.h / 2;
    const tx = tgt ? tgt.x : (A.x1 + A.x2) / 2 + (o.botNo % 2 ? 140 : -140), ty = tgt ? tgt.y : ry, dx = tx - rc, adx = Math.abs(dx);
    let danger = false;
    for (const q of g.projectiles) if (q.hostile && !q.harmless && Math.abs(q.x + q.w / 2 - rc) < 120 && Math.abs(q.y + q.h / 2 - ry) < 90) danger = true;
    if (!this.ended && this.countdown <= 0 && r.ctrlLock <= 0) {
      const keep = this.mode === 'pvp' ? 30 : (hb ? hb.w / 2 + 26 : 60);
      let want = 0;
      if (ai.retreat > 0) want = -Math.sign(dx) || 1; else if (adx > keep) want = Math.sign(dx);
      r.vx = approach(r.vx, want * PHYS.RUN * (this.mode === 'pvp' ? 0.82 : 0.9), 2400 * dt);
      if (want) r.facing = want; else if (dx) r.facing = Math.sign(dx);
      if (r.onGround && (danger || (ty < ry - 70 && adx < 160) || Math.random() < dt * 0.35)) { r.vy = -PHYS.JUMP; r.onGround = false; }
    } else r.vx = approach(r.vx, 0, 2400 * dt);
    r.vy = Math.min(r.vy + PHYS.GRAV * dt, PHYS.MAXFALL);
    moveEntity(g.world, r, dt);
    if (this.ended || this.countdown > 0 || !tgt) return;
    const close = this.mode === 'pvp' ? adx < 50 && Math.abs(ty - ry) < 50 : rectsOverlap({ x: rc - 50, y: r.y - 10, w: 100, h: r.h + 20 }, hb);
    if (close && ai.atk <= 0) {
      r.attackT = 0.14; r.attackDir = 'side'; r.facing = Math.sign(dx) || r.facing; Sfx.play('swing');
      ai.atk = this.mode === 'pvp' ? rand(0.55, 0.95) : rand(0.4, 0.7);
      if (this.mode === 'pvp') { if (Math.random() < 0.8) this.botHitsPlayer(tgt.id, 2, Math.sign(dx) || 1); if (Math.random() < 0.3) ai.retreat = 0.5; }
      else { boss.hurt(2, g); g.sparks(rc + r.facing * 30, ry, 8, 0); }
    }
    if (adx > 170 && ai.shot <= 0) {   // a magic shot from far away
      ai.shot = rand(1.6, 2.6);
      const pr = new Projectile('wisp', rc + r.facing * 14 - 9, ry - 8, r.facing * 560, 0);
      pr.cosmetic = true; pr.botShot = o.id; pr.botTeam = o.team; pr.hitSet = new Set(); g.projectiles.push(pr); Sfx.play('bolt');
      this.broadcast({ t: 'shot', from: o.id, d: this.snap(pr) });
    }
    for (const q of g.projectiles) if (q.botShot === o.id && !q.dead && !q.spent) {
      if (this.mode === 'pvp') {
        const p = g.player;
        if (o.team !== this.myTeam && !p.dead && rectsOverlap(q, { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 })) { q.spent = q.dead = true; this.takeHit(1.5, Math.sign(q.vx) || 1); continue; }
        for (const e of Object.values(this.others)) if (e.team !== o.team && !e.dead && !e.out && rectsOverlap(q, e.pup)) { q.spent = q.dead = true; this.botHitsPlayer(e.id, 1.5, Math.sign(q.vx) || 1); break; }
      } else if (boss && rectsOverlap(q, hb)) { q.spent = q.dead = true; boss.hurt(2.5, g); }
    }
    if (this.mode === 'coop' && r.invuln <= 0) {   // the boss can knock AIs out too
      const box = { x: r.x + 3, y: r.y + 4, w: r.w - 6, h: r.h - 4 };
      let hurt = boss && !boss.noTouch && rectsOverlap(box, hb);
      for (const q of g.projectiles) if (!hurt && q.hostile && !q.harmless && !q.dead && rectsOverlap(box, q)) { hurt = true; if (q.type !== 'wave' && !q.persist) q.dead = true; }
      if (hurt) {
        o.dead = true; r.dead = true; o.lives = Math.max(0, o.lives - 1); ai.respawn = 2.5; if (o.lives <= 0) o.out = true;
        g.shatter(rc, ry, headById(r.head).accent, 8, r.y + r.h); g.smoke(rc, ry, 8); Sfx.play('die');
      }
    }
  },
  botHitsPlayer(id, dmg, dir) {   // an AI hits someone (host only)
    if (this.suddenDeath) dmg *= 2;
    if (id === this.me) { this.takeHit(dmg, dir); return; }
    const o = this.others[id]; if (!o) return;
    if (o.bot) this.botHurt(o, dmg, dir); else this.sendTo(id, { t: 'hit', to: id, d: dmg, k: dir });
  },
  botHurt(o, dmg, dir) {   // an AI gets hit (host only)
    const r = o.pup; if (o.dead || o.out || r.invuln > 0 || this.ended || this.countdown > 0) return;
    o.hp = Math.max(0, o.hp - dmg); r.invuln = 0.45; r.vx = (dir || 1) * 380; r.vy = -280; r.ctrlLock = 0.22;
    Game.burst(r.x + r.w / 2, r.y + r.h / 2, 10, '#ff5a5a', 220);
    if (o.hp <= 0 && this.koth) { o.dead = true; r.dead = true; o.ai.respawn = 3; Game.burst(r.x + r.w / 2, r.y + r.h / 2, 20, '#ffd040', 260); return; }
    if (o.hp <= 0) { Game.toast(`💥 ${this.label(o)} is OUT!`, 1.6); o.dead = o.out = true; r.dead = true; Game.burst(r.x + r.w / 2, r.y + r.h / 2, 30, '#ffd040', 320); this.broadcast({ t: 'out', id: o.id }); }
  },

  // ---------- the end ----------
  over(result) {
    if (this.ended) return;
    this.ended = true; this.result = result; this.endT = 2.6;
    const prize = result === 'won' ? Math.round((this.hard ? 2 : 1) * (this.koth ? 400 : this.ffa ? this.WIN_FFA : this.mode === 'pvp' ? this.WIN_PVP : this.bossId === 'rush5' ? 3000 : this.isRush() ? this.WIN_RUSH : this.WIN_COOP) * (this.bot ? 0.5 : 1)) : 0;
    this.record(result);
    try { Progress.addXP(result === 'won' ? 150 : 40, 'mp'); } catch (e) { /* */ }   // half prize when AIs played
    this.prize = prize;
    if (prize) { Save.data.shards += prize; Save.data.shardsEarned = (Save.data.shardsEarned || 0) + prize; Save.write(); }
    Sfx.stopMusic(); Sfx.play(result === 'won' ? 'victory' : 'die');
    Game.toast(result === 'won' ? (this.mode === 'pvp' ? 'YOUR TEAM WINS!' : 'TEAM VICTORY!') : (this.mode === 'pvp' ? 'Your team got knocked out!' : 'Your team was defeated...'), 2.6);
    if ((this.teamSize === 1 || this.ffa) && result === 'won') Game.toasts[Game.toasts.length - 1].text = this.ffa ? 'LAST ONE STANDING! YOU WIN!' : 'YOU WIN THE BATTLE!';
  },
  leave() {
    if (!this.active) { this.cancelSearch(); return; }
    if (this.isHost) this.broadcast({ t: 'bye' }); else if (this.conn) this.conn.send({ t: 'bye' });
    this.ended = true; this.result = 'quit'; this.prize = 0; this.finish();
  },
  closeAll() {
    const c = this.conn, gs = Object.values(this.guests || {}), f = this.finder;
    this.conn = null; this.guests = {}; this.finder = null;
    setTimeout(() => { if (c) c.close(); gs.forEach((x) => x.conn.close()); if (f) f.cancel(); }, 300);
  },
  finish() {
    if (!Game.mp) return;
    this.active = false; const wasBot = this.bot; this.closeAll();
    Game.mp = null; Game.state = 'menu'; Game.world = null; Sfx.stopMusic();
    { const bar = document.getElementById('mp-emotes'); if (bar) bar.classList.add('hidden'); }
    Art.applyTheme(themeForLevel(1)); Game.menuDummy = Game.makeDummy(Save.data.equipped); Save.write();
    const r = this.result, pvp = this.mode === 'pvp';
    const title = r === 'won' ? (pvp ? 'VICTORY!' : 'TEAM VICTORY!') : r === 'lost' ? (pvp ? 'DEFEATED' : 'YOUR TEAM FELL') : r === 'left' ? 'THE HOST LEFT' : 'YOU LEFT THE MATCH';
    const msg = r === 'won' ? `You won ${this.prize.toLocaleString()} tokens!${wasBot ? ' (half prize when AIs play)' : ''}` : r === 'lost' ? (pvp ? 'So close! Try again.' : `${this.BOSSES[this.bossId].name} was too strong this time. Try again!`) : 'No tokens this time.';
    document.getElementById('mp-res-title').textContent = title;
    document.getElementById('mp-res-msg').textContent = msg + (r === 'won' && this.streakBonus ? `  🔥 Win streak bonus: +${this.streakBonus}!` : '') + (this.rankUp && r === 'won' ? `  🎉 ${this.rankUp}` : '');
    document.getElementById('mp-res-title').className = r === 'won' ? 'mp-win' : 'mp-lose';
    UI.refreshMenu(); UI.show('mpresult');
  },
  again() { const n = this.mode === 'pvp' && !this.ffa ? this.teamSize : this.total; this.search(this.mode, this.bossId, n, { ffa: this.ffa && !this.koth, koth: this.koth && !this.coins && !this.tag, coins: this.coins, tag: this.tag, hard: this.hard }); },   // (play again = a normal public search)
  cleanupConn() { this.closeAll(); },

  // ---------- drawing (called from Game.render) ----------
  drawWorld(ctx, t) {
    if (!this.active) return;
    if (this.koth) this.drawHill(ctx, t);
    this.drawItems(ctx, t);
    for (const o of Object.values(this.others)) {
      if (o.dead || o.out) continue;
      const r = o.pup; r.mine = false; drawPlayer(ctx, r, t);   // (other players don't get YOUR accessories)
      const enemy = this.isEnemy(o), col = enemy ? '#ff6a6a' : '#7dffb0', tag = this.label(o);
      ctx.font = '900 11px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, r.x + r.w / 2 - 26, r.y - 34, 52, 16, 8); ctx.fill();
      ctx.fillStyle = col; ctx.fillText(tag, r.x + r.w / 2, r.y - 26);
      this.drawEmote(ctx, r, o.emo);
      if (this.mode === 'pvp') { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(r.x + r.w / 2 - 18, r.y - 14, 36, 4); ctx.fillStyle = col; ctx.fillRect(r.x + r.w / 2 - 18, r.y - 14, 36 * Math.max(0, o.hp / this.PVP_HP), 4); }
    }
  },
  drawHUD(ctx) {
    if (!this.active) return;
    if (Game.player) { ctx.save(); ctx.translate(-Game.cam.x, -Game.cam.y); this.drawEmote(ctx, Game.player, this.myEmo); ctx.restore(); }
    ctx.save(); ctx.textBaseline = 'middle';
    const others = Object.values(this.others);
    if (this.mode === 'pvp') {
      const mine = [{ name: 'YOU', hp: this.myHp, out: this.out, me: true }, ...others.filter((o) => !this.isEnemy(o)).map((o) => ({ name: this.label(o), hp: o.hp, out: o.out }))];
      const theirs = others.filter((o) => this.isEnemy(o)).map((o) => ({ name: this.label(o), hp: o.hp, out: o.out }));
      const panel = (x, title, list, col, right) => {
        const h = 26 + list.length * 18;
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, x, 16, 240, h, 10); ctx.fill();
        ctx.fillStyle = col; ctx.font = '900 12px Nunito, sans-serif'; ctx.textAlign = right ? 'right' : 'left'; ctx.fillText(title, right ? x + 230 : x + 10, 28);
        list.forEach((m, i) => {
          const y = 46 + i * 18;
          ctx.fillStyle = m.out ? '#777' : '#fff'; ctx.font = `${m.me ? 900 : 700} 11px Nunito, sans-serif`; ctx.textAlign = 'left'; ctx.fillText(m.out ? `${m.name} (out)` : m.name, x + 10, y);
          ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 80, y - 3, 150, 7);
          ctx.fillStyle = m.out ? '#555' : col; ctx.fillRect(x + 80, y - 3, 150 * Math.max(0, m.hp / this.PVP_HP), 7);
        });
      };
      panel(136, this.teamSize === 1 ? 'YOU' : 'YOUR TEAM', mine, '#5ae08a', false);
      panel(VIEW_W - 256, this.ffa ? 'EVERYONE ELSE' : this.teamSize === 1 ? 'RIVAL' : 'ENEMY TEAM', theirs, '#ff5a5a', true);
    } else {
      const hearts = (n) => '♥'.repeat(Math.max(0, n)) + '♡'.repeat(Math.max(0, this.COOP_LIVES - n));
      const list = [{ name: 'YOU', lives: this.myLives, me: true }, ...others.map((o) => ({ name: this.label(o), lives: o.lives }))];
      const h = 18 + list.length * 20;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, 136, 16, 190, h, 10); ctx.fill();
      list.forEach((m, i) => {
        const y = 30 + i * 20;
        ctx.font = `${m.me ? 900 : 700} 12px Nunito, sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = m.lives > 0 ? '#fff' : '#777'; ctx.fillText(m.name, 148, y);
        ctx.font = '900 15px Nunito, sans-serif'; ctx.fillStyle = '#ff5a7a'; ctx.fillText(hearts(m.lives), 210, y);
      });
      const p = Game.player;
      if (p.dead && this.myLives > 0 && !this.ended) { ctx.textAlign = 'center'; ctx.font = '900 20px Nunito, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(`Back in ${Math.max(0, this.respawnT).toFixed(1)}...`, VIEW_W / 2, VIEW_H / 2); }
      if (p.dead && this.myLives <= 0 && !this.ended) { ctx.textAlign = 'center'; ctx.font = '900 20px Nunito, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText("You're out! Cheer on your team!", VIEW_W / 2, VIEW_H / 2); }
    }
    if (this.mode === 'pvp' && this.out && !this.ended) { ctx.textAlign = 'center'; ctx.font = '900 20px Nunito, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText("You're knocked out! Cheer on your team!", VIEW_W / 2, VIEW_H / 2); }
    { const bs = Object.entries(this.buffs || {}); if (bs.length) { ctx.textAlign = 'left'; ctx.font = '900 14px Nunito, sans-serif'; bs.forEach(([k, v], i) => { ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, 20, VIEW_H - 90 - i * 26, 150, 22, 8); ctx.fill(); ctx.fillStyle = '#ffd040'; ctx.fillText(`${this.ITEMS[k].icon} ${this.ITEMS[k].name} ${v.toFixed(0)}s`, 28, VIEW_H - 79 - i * 26); }); } }
    if (this.koth) this.drawKothHUD(ctx);
    if (this.suddenDeath && !this.ended && !this.koth) { ctx.textAlign = 'center'; ctx.font = '900 14px Nunito, sans-serif'; ctx.fillStyle = '#ff5a5a'; ctx.fillText('⚠️ SUDDEN DEATH: DOUBLE DAMAGE', VIEW_W / 2, 20); }
    if (this.countdown > 0) {
      const n = Math.ceil(this.countdown); ctx.textAlign = 'center';
      setGlow(ctx, '#ffd040', 20); ctx.fillStyle = '#fff'; ctx.font = '80px Creepster, Nunito, cursive';
      ctx.fillText(n > 3 ? '3' : String(n), VIEW_W / 2, VIEW_H / 2 - 40); clearGlow(ctx);
      ctx.font = '900 18px Nunito, sans-serif'; ctx.fillStyle = '#ffe8a0'; ctx.fillText(this.tag ? `TAG! Whoever has the BOMB is IT. Touch someone to pass it! Not IT = points. First to ${this.TAG_WIN}!` : this.coins ? `Grab the TOKENS! First to ${this.COIN_WIN} wins. Get knocked out and you lose some!` : this.koth ? `Stand on THE HILL alone to score. First to ${this.KOTH_WIN} wins!` : this.ffa ? 'EVERYONE vs EVERYONE! Be the last one standing!' : this.isRush() ? `${this.rushN()} BOSSES IN A ROW! Beat them all TOGETHER!` : this.mode === 'pvp' ? (this.teamSize === 1 ? 'Knock out your RIVAL to win!' : 'Knock out the whole ENEMY TEAM to win!') : 'Beat the boss TOGETHER!', VIEW_W / 2, VIEW_H / 2 + 20);
    } else if (Game.time < 4.2 && this.mode === 'pvp') {
      ctx.textAlign = 'center'; setGlow(ctx, '#ff5a3a', 20); ctx.fillStyle = '#fff'; ctx.font = '70px Creepster, Nunito, cursive'; ctx.fillText('FIGHT!', VIEW_W / 2, VIEW_H / 2 - 40); clearGlow(ctx);
    }
    ctx.restore();
  },
};
