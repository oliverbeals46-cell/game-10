// THE HAUNTED MANSION, finished: Levels 112–120, and the final boss at Level 120, THE WATCHER:
// a giant haunted portrait with ONE huge eye. It shoots eye beams, drops heavy picture frames and throws candles.
class WatcherBoss extends PibbleBoss {
  constructor(x, y, arena) {
    super(x, y, arena, {});
    this.name = 'THE WATCHER'; this.bossHp = 60; this.w = 130; this.h = 170; this.fx = ['#ffffff', '#c88aff', '#2a0a3a'];
    this.moves = ['stare', 'frames', 'leap', 'candles', 'stare', 'charge', 'frames', 'orbs'];
    this.custom = { stare: 4, frames: 1, candles: 3 }; this.gap = { stare: 0.22, candles: 0.3 };
    this.talk = { stare: ['I see you...', 'I have ALWAYS been watching.'], frames: ['Hang around a while.', 'Look at my collection!'], candles: ['Lights out!'], charge: ['GET OUT OF MY HOUSE!'] };
    this.mad = 'You will NEVER leave this mansion!';
  }
  act(st, g) {
    if (st === 'stare') { this.shoot(g, 'eyebolt', this.phase === 2 ? 560 : 460, 20, 20); Sfx.play('bolt'); return true; }
    if (st === 'frames') { this.drop(g, 'frame', this.phase === 2 ? 8 : 5); Sfx.play('rumble'); g.shake = 6; return true; }
    if (st === 'candles') { this.lob(g, 'candle', 16, 22); Sfx.play('spit'); return true; }
    return false;
  }
  draw(ctx, t) {
    const f = this.flash > 0, bc = this.x + this.w / 2, c = (col) => (f ? '#fff' : col), p = this.phase === 2;
    ctx.save(); ctx.translate(bc + ((this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0), this.y + this.h);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    if (this.hidden) ctx.globalAlpha = 0; else if (this.fade < 1) ctx.globalAlpha = this.fade;
    const bob = Math.sin(t * 2) * 6; ctx.translate(0, -10 + bob);
    // ghostly body + wispy tail
    ctx.fillStyle = f ? '#fff' : 'rgba(180,150,230,0.55)';
    ctx.beginPath(); ctx.moveTo(-50, -100); ctx.quadraticCurveTo(-58, -20, -30, 0);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(-22 + i * 18, 14 + Math.sin(t * 5 + i) * 6, -12 + i * 18, 0);
    ctx.quadraticCurveTo(58, -20, 50, -100); ctx.closePath(); ctx.fill();
    // ghostly arms holding candles
    for (const s of [-1, 1]) {
      ctx.strokeStyle = f ? '#fff' : 'rgba(200,170,240,0.7)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 44, -80); ctx.quadraticCurveTo(s * 74, -70 + Math.sin(t * 3 + s) * 6, s * 78, -96); ctx.stroke();
      ctx.fillStyle = c('#f0e8d0'); ctx.fillRect(s * 78 - 4, -116, 8, 20);
      setGlow(ctx, '#ffb040', 14); ctx.fillStyle = c('#ffd060'); Draw.ell(ctx, s * 78, -122 + Math.sin(t * 12 + s) * 1, 3.4, 6); clearGlow(ctx);
    }
    // the giant gold portrait frame
    const W = 104, H = 120, top = -200;
    ctx.fillStyle = c('#8a6a1a'); Draw.rr(ctx, -W / 2 - 8, top - 8, W + 16, H + 16, 6); ctx.fill();
    ctx.fillStyle = c('#ffd04a'); Draw.rr(ctx, -W / 2 - 4, top - 4, W + 8, H + 8, 4); ctx.fill();
    for (const [x, y] of [[-W / 2 - 4, top - 4], [W / 2 + 4, top - 4], [-W / 2 - 4, top + H + 4], [W / 2 + 4, top + H + 4]]) { ctx.fillStyle = c('#fff0a0'); Draw.circ(ctx, x, y, 6); }
    // the painting: a dark stormy background
    const g2 = ctx.createLinearGradient(0, top, 0, top + H); g2.addColorStop(0, c(p ? '#3a0a1a' : '#1a0a2a')); g2.addColorStop(1, c('#05020a'));
    ctx.fillStyle = g2; ctx.fillRect(-W / 2, top, W, H);
    // the ONE BIG EYE
    const ey = top + H / 2, tc = this.state.startsWith('tele') ? 1.15 : 1, blink = Math.sin(t * 0.9) > 0.97 ? 0.1 : 1;
    ctx.fillStyle = c('#f4eee8'); ctx.save(); ctx.translate(0, ey); ctx.scale(1, blink);
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.quadraticCurveTo(0, -38 * tc, 42, 0); ctx.quadraticCurveTo(0, 38 * tc, -42, 0); ctx.fill();
    ctx.strokeStyle = c('#b0405a'); ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-40 + k * 3, (k % 2 ? 3 : -3)); ctx.lineTo(-26 + k * 2, (k % 2 ? 8 : -8)); ctx.stroke(); }   // red veins
    const lx = clamp(((this.lookX || 0)), -14, 14);
    if (!f) setGlow(ctx, p ? '#ff2a4a' : '#b86aff', 16);
    ctx.fillStyle = c(p ? '#ff2a4a' : '#8a3aff'); Draw.circ(ctx, lx, 0, 18); clearGlow(ctx);
    ctx.fillStyle = c('#0a0010'); Draw.circ(ctx, lx, 0, 9 + Math.sin(t * 4) * 1.5);
    ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, lx + 5, -6, 3.5);
    ctx.restore();
    ctx.restore();
    if (this.lineT > 0 && !this.dying && !this.hidden) drawBubble(ctx, bc, this.y - 34, this.line);
  }
  update(dt, g) { super.update(dt, g); const p = g.player; if (p) this.lookX = clamp((p.x + p.w / 2 - (this.x + this.w / 2)) / 20, -14, 14) * this.facing; }
}
const MANSION_BOSS_CLASSES = { watcher: WatcherBoss };

// its attacks
(function () {
  const old = Projectile.prototype.draw;
  Projectile.prototype.draw = function (ctx, t) {
    const s = this.skin;
    if (s !== 'eyebolt' && s !== 'frame' && s !== 'candle') return old.call(this, ctx, t);
    const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
    ctx.save(); ctx.translate(cx, cy);
    if (s === 'eyebolt') { setGlow(ctx, '#b86aff', 16); ctx.fillStyle = '#c88aff'; Draw.circ(ctx, 0, 0, 10); ctx.fillStyle = '#fff'; Draw.circ(ctx, 0, 0, 5); ctx.fillStyle = '#2a0a3a'; Draw.circ(ctx, 0, 0, 2.6); clearGlow(ctx); }
    else if (s === 'frame') { ctx.rotate(Math.sin(this.t * 6) * 0.2); ctx.fillStyle = '#c8901a'; ctx.fillRect(-11, -13, 22, 26); ctx.fillStyle = '#3a2a4a'; ctx.fillRect(-7, -9, 14, 18); ctx.fillStyle = '#f0e8e0'; Draw.ell(ctx, 0, -2, 3.4, 4.4); ctx.fillStyle = '#2a1a1a'; Draw.circ(ctx, -1.2, -3, 0.8); Draw.circ(ctx, 1.4, -3, 0.8); }
    else { ctx.rotate(this.t * 7); ctx.fillStyle = '#f0e8d0'; ctx.fillRect(-4, -8, 8, 16); setGlow(ctx, '#ffb040', 12); ctx.fillStyle = '#ffd060'; Draw.ell(ctx, 0, -12, 3, 5); clearGlow(ctx); }
    ctx.restore();
  };
})();

// Levels 112–120 (Level 120 ends in THE WATCHER's gallery)
BOSSES[120] = { id: 'watcher', name: 'THE WATCHER', sign: 'THE WATCHER waits in the gallery past this gate. It is the eye that has been watching you this whole time. Dodge its eye beams, the falling frames and the candles. This is the FINAL boss!' };
for (let n = 112; n <= 120; n++) LEVELS[n] = () => generateLevel(n);
WORLDS[WORLDS.length - 1].boss = 'THE WATCHER (Level 120)';
