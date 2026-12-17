// THE SPORTS ARENA: 4 playable sports mini-games starring your equipped skin.
//  🏀 Hoops (hold SPACE / mouse for power, let go to shoot)   ⚾ Home Run Derby (swing at the right time)
//  ⚽ Penalty Shootout (aim, then kick past the goalie)       🏈 Field Goal (aim, then power, beat the wind)
// Tokens for your score (up to 1,500 a day from the Arena).
const Arena = {
  W: 960, H: 540, DAILY_MAX: 1500,
  GAMES: {
    hoops: { icon: '🏀', name: 'Hoops', how: 'Hold SPACE (or the mouse) to power up, let go to shoot. 45 seconds. Far shots = 3 points!' },
    derby: { icon: '⚾', name: 'Home Run Derby', how: 'Press SPACE (or click) to swing when the ball reaches you. 10 pitches. Perfect timing = HOME RUN!' },
    penalty: { icon: '⚽', name: 'Penalty Shootout', how: 'Press SPACE to stop the aim arrow, then SPACE again to pick power. Beat the goalie! 10 kicks.' },
    fieldgoal: { icon: '🏈', name: 'Field Goal', how: 'Press SPACE to lock your aim, then SPACE to pick power. Watch the wind! 10 kicks, each one farther.' },
  },
  open() {
    const S = this.stats();
    document.getElementById('arena-menu').classList.remove('hidden'); document.getElementById('arena-play').classList.add('hidden');
    document.getElementById('arena-cards').innerHTML = Object.entries(this.GAMES).map(([id, g]) => `<button class="arena-card" data-arena="${id}"><span>${g.icon}</span><b>${g.name}</b><small>${g.how}</small><em>Best: ${S.best[id] || 0}</em></button>`).join('');
    document.getElementById('arena-today').textContent = `Tokens from the Arena today: ${S.today.n} / ${this.DAILY_MAX}`;
    if (!this.bound) {
      this.bound = true;
      document.getElementById('arena-cards').addEventListener('click', (e) => { const b = e.target.closest('[data-arena]'); if (b) { Sfx.play('click'); this.start(b.dataset.arena); } });
      const cv = document.getElementById('arena-canvas');
      const down = () => { if (this.on) this.press(true); }, up = () => { if (this.on) this.press(false); };
      cv.addEventListener('pointerdown', (e) => { e.preventDefault(); down(); }); addEventListener('pointerup', up);
      addEventListener('keydown', (e) => { if (!this.on) return; if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } if (e.code === 'Escape') this.quit(); });
      addEventListener('keyup', (e) => { if (this.on && (e.code === 'Space' || e.code === 'Enter')) up(); });
    }
    UI.show('arena');
  },
  stats() {
    const d = Save.data; d.arena = d.arena || { best: {}, today: { day: '', n: 0 } };
    const day = new Date().toDateString(); if (d.arena.today.day !== day) d.arena.today = { day, n: 0 };
    return d.arena;
  },
  start(id) {
    this.id = id; this.g = { score: 0, t: 0, msg: '', msgT: 0, done: false, parts: [] };
    document.getElementById('arena-menu').classList.add('hidden'); document.getElementById('arena-play').classList.remove('hidden');
    document.getElementById('arena-title').textContent = `${this.GAMES[id].icon} ${this.GAMES[id].name}`;
    document.getElementById('arena-how').textContent = this.GAMES[id].how;
    this[`init_${id}`](this.g);
    this.on = true; this.last = performance.now(); Sfx.stopMusic();
    const loop = (now) => { if (!this.on) return; const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.step(dt); this.draw(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    if (document.activeElement) document.activeElement.blur();
  },
  quit() { this.on = false; this.open(); },
  press(down) { const f = this[`press_${this.id}`]; if (f && !this.g.done) f.call(this, this.g, down); },
  say(text, t = 1.3) { this.g.msg = text; this.g.msgT = t; },
  burst(x, y, col, n = 18) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 220; this.g.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.8, col }); } },
  step(dt) {
    const g = this.g; g.t += dt; g.msgT -= dt;
    for (const p of g.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.life -= dt; }
    g.parts = g.parts.filter((p) => p.life > 0);
    if (!g.done) this[`step_${this.id}`](g, dt);
  },
  finish(text) {
    const g = this.g; if (g.done) return; g.done = true;
    const S = this.stats(), best = S.best[this.id] || 0, newBest = g.score > best;
    if (newBest) S.best[this.id] = g.score;
    const earn = Math.max(0, Math.min(this.DAILY_MAX - S.today.n, Math.round(g.score * ({ hoops: 6, derby: 30, penalty: 25, fieldgoal: 30 })[this.id])));
    S.today.n += earn; Save.data.shards += earn; Save.data.shardsEarned = (Save.data.shardsEarned || 0) + earn; Save.write();
    try { Progress.addXP(30 + g.score * 5, 'arena'); } catch (e) { /* */ }
    g.end = `${text}  Score: ${g.score}${newBest ? '  🎉 NEW BEST!' : ''}  +${earn} tokens${S.today.n >= this.DAILY_MAX ? ' (daily Arena max reached)' : ''}`;
    Sfx.play(g.score > 0 ? 'victory' : 'die');
  },

  // ---------- drawing helpers ----------
  player(ctx, x, y, s, pose = 0, face = 1) {   // the REAL Hallow Heads character, wearing your skin
    if (!this.hero || this.hero.head !== (Save.data.equipped || 'mask')) { this.hero = new Player(0, 0, Save.data.equipped || 'mask'); this.hero.onGround = true; }
    const p = this.hero; p.facing = face; p.vx = 0; p.anim = this.g.t; p.attackT = pose > 0.6 ? 0.1 : 0; p.attackDir = 'side';
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, x, y + 2, 22 * s / 2, 6 * s / 2); ctx.translate(x, y); ctx.scale(s, s);
    p.x = -p.w / 2; p.y = -p.h; drawPlayer(ctx, p, this.g.t); ctx.restore();
  },
  shadow(ctx, x, y, r) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; Draw.ell(ctx, x, y, r, r * 0.3); },
  trail(ctx, pts, col, r) { pts.forEach((q, i) => { ctx.globalAlpha = (i / pts.length) * 0.5; ctx.fillStyle = col; Draw.circ(ctx, q[0], q[1], r * (i / pts.length)); }); ctx.globalAlpha = 1; },
  lights(ctx, xs, y) {   // stadium floodlights
    for (const x of xs) {
      const g = ctx.createRadialGradient(x, y, 4, x, y, 220); g.addColorStop(0, 'rgba(255,255,230,0.5)'); g.addColorStop(1, 'rgba(255,255,230,0)'); ctx.fillStyle = g; ctx.fillRect(x - 220, y - 220, 440, 440);
      ctx.fillStyle = '#3a3a4a'; ctx.fillRect(x - 2, y, 4, 60); ctx.fillStyle = '#fffbe0'; Draw.rr(ctx, x - 26, y - 12, 52, 18, 4); ctx.fill();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) Draw.circ(ctx, x - 18 + i * 12, y - 3, 4);
    }
  },
  stars(ctx, h) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 60; i++) Draw.circ(ctx, (i * 151) % this.W, (i * 89) % h, (i % 3) * 0.5 + 0.5); },
  meter(ctx, x, y, w, v, label, good) {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; Draw.rr(ctx, x - 2, y - 2, w + 4, 18, 6); ctx.fill();
    if (good) { ctx.fillStyle = 'rgba(90,255,140,0.35)'; ctx.fillRect(x + good[0] * w, y, (good[1] - good[0]) * w, 14); }
    const gr = ctx.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#5aff8a'); gr.addColorStop(0.6, '#ffd04a'); gr.addColorStop(1, '#ff4a4a');
    ctx.fillStyle = gr; ctx.fillRect(x, y, w * v, 14);
    ctx.fillStyle = '#fff'; ctx.font = '800 12px Nunito, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(label, x, y - 6);
  },
  draw() {
    const cv = document.getElementById('arena-canvas'), ctx = cv.getContext('2d'), g = this.g;
    ctx.clearRect(0, 0, this.W, this.H);
    this[`draw_${this.id}`](ctx, g);
    for (const p of g.parts) { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col; Draw.circ(ctx, p.x, p.y, 3.5); } ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, 12, 12, 220, 40, 10); ctx.fill();
    ctx.fillStyle = '#ffd04a'; ctx.font = '900 22px Nunito, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(`SCORE ${g.score}`, 24, 32);
    if (g.info) { ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, this.W - 232, 12, 220, 40, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.font = '900 18px Nunito, sans-serif'; ctx.fillText(g.info, this.W - 24, 32); }
    if (g.msgT > 0) { ctx.textAlign = 'center'; ctx.font = '900 44px Nunito, sans-serif'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a0a2a'; ctx.lineWidth = 6; ctx.strokeText(g.msg, this.W / 2, 120); ctx.fillText(g.msg, this.W / 2, 120); }
    if (g.done) {
      ctx.fillStyle = 'rgba(10,5,20,0.75)'; ctx.fillRect(0, 0, this.W, this.H);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffd04a'; ctx.font = '900 40px Nunito, sans-serif'; ctx.fillText('GAME OVER', this.W / 2, this.H / 2 - 40);
      ctx.fillStyle = '#fff'; ctx.font = '800 18px Nunito, sans-serif'; ctx.fillText(g.end, this.W / 2, this.H / 2 + 6);
      ctx.fillStyle = '#c9b8f0'; ctx.font = '700 15px Nunito, sans-serif'; ctx.fillText('Press "Play again" or "Back" below', this.W / 2, this.H / 2 + 40);
    }
    ctx.textBaseline = 'alphabetic';
  },
  sky(ctx, a, b) { const gr = ctx.createLinearGradient(0, 0, 0, this.H); gr.addColorStop(0, a); gr.addColorStop(1, b); ctx.fillStyle = gr; ctx.fillRect(0, 0, this.W, this.H); },
  crowd(ctx, y, rows = 3, h = 120) {   // stands full of fans: bodies, heads, waving arms, camera flashes
    const gr = ctx.createLinearGradient(0, y - 10, 0, y + h); gr.addColorStop(0, '#1a1428'); gr.addColorStop(1, '#2a2238'); ctx.fillStyle = gr; ctx.fillRect(0, y - 10, this.W, h);
    for (let r = 0; r < rows; r++) for (let i = 0; i < 34; i++) {
      const x = i * 29 + (r % 2) * 14 + 6, yy = y + r * 30 + 18 + Math.max(0, Math.sin(this.g.t * 5 + i * 1.7 + r)) * -4, k = (i * 7 + r * 3) % 6;
      ctx.fillStyle = ['#ff5a5a', '#5a8aff', '#ffd04a', '#5aff8a', '#ff8ad8', '#ffffff'][k]; Draw.rr(ctx, x - 9, yy - 4, 18, 18, 6); ctx.fill();
      ctx.fillStyle = ['#f4d0b0', '#d09a70', '#8a5a3a', '#e8b890'][(i + r) % 4]; Draw.circ(ctx, x, yy - 10, 7);
      if ((i + r) % 4 === 0) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 3; ctx.lineCap = 'round'; const w = Math.sin(this.g.t * 8 + i) * 4; Draw.line(ctx, x - 7, yy - 2, x - 12, yy - 16 + w); Draw.line(ctx, x + 7, yy - 2, x + 12, yy - 16 - w); }
    }
    if (Math.random() < 0.3) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; Draw.circ(ctx, Math.random() * this.W, y + Math.random() * rows * 30, 3 + Math.random() * 3); }   // camera flashes
    ctx.fillStyle = '#0e0a18'; ctx.fillRect(0, y + h - 14, this.W, 14);
  },

  // ================= 🏀 HOOPS =================
  init_hoops(g) { g.time = 45; g.power = 0; g.charging = false; g.ball = null; this.newHoop(g); },
  newHoop(g) {
    g.hx = 620 + Math.random() * 260; g.hy = 180 + Math.random() * 140; g.far = g.hx > 780;
    // the exact power for a perfect swish: found by FLYING the ball with the same physics the game uses
    // (shown as the green zone on the meter, so the green zone is always right)
    // (the best shot drops through the middle and stays as FAR as possible from the rim and the backboard)
    let best = 0.5, bestScore = -1e9;
    const rims = [[g.hx - 31, g.hy], [g.hx + 23, g.hy]], bl = g.hx + 18;
    for (let i = 0; i <= 500; i++) {
      const pw = i / 500, sp = 380 + pw * 620; let x = 150, y = 380, vx = Math.cos(-0.95) * sp, vy = Math.sin(-0.95) * sp, clear = 1e9; const h = 1 / 240;
      for (let k = 0; k < 2400; k++) {
        const py = y; vy += 900 * h; x += vx * h; y += vy * h;
        for (const [rx, ry] of rims) clear = Math.min(clear, Math.hypot(x - rx, y - ry));
        if (x + 12 > bl && y > g.hy - 75 && y < g.hy + 25) clear = Math.min(clear, 0);
        if (vy > 0 && py < g.hy && y >= g.hy) { const sc = x > g.hx - 27 && x < g.hx + 19 ? clear - Math.abs(x - (g.hx - 4)) * 0.3 : -1e6 - Math.abs(x - (g.hx - 4)); if (sc > bestScore) { bestScore = sc; best = pw; } break; }
        if (y > 600 || x > 1200) break;
      }
    }
    g.need = best;
  },
  press_hoops(g, down) {
    if (g.ball || g.ret) return;
    if (down) { g.charging = true; g.power = 0; g.dir = 1; }
    else if (g.charging) {
      g.charging = false;
      // let go in the GREEN = a perfect shot. Close to the green = pulled most of the way to perfect.
      const off = g.power - g.need; let pw = g.power;
      if (Math.abs(off) <= 0.06) pw = g.need; else if (Math.abs(off) <= 0.14) pw = g.need + off * 0.4;
      const sp = 380 + pw * 620, a = -0.95;
      g.ball = { x: 150, y: 380, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, scored: false }; Sfx.play('swing');
    }
  },
  step_hoops(g, dt) {
    g.time -= dt; g.info = `⏱ ${Math.max(0, g.time).toFixed(0)}s`;
    if (g.charging) { g.power += g.dir * dt * 0.95; if (g.power > 1) { g.power = 1; g.dir = -1; } if (g.power < 0) { g.power = 0; g.dir = 1; } }
    const b = g.ball;
    if (b) {
      // real physics in small steps: the BACKBOARD and the RIM bounce the ball (bank shots work!)
      const R = 12, steps = 4, h = dt / steps;
      for (let s = 0; s < steps && g.ball; s++) {
        const py = b.y; b.vy += 900 * h; b.x += b.vx * h; b.y += b.vy * h; b.age = (b.age || 0) + h;
        // backboard: a glass plate at hx+18..hx+28, from hy-70 to hy+20
        const bl = g.hx + 18, bt = g.hy - 70, bb = g.hy + 20;
        if (b.vx > 0 && b.x + R > bl && b.x < bl + 10 && b.y > bt - R * 0.5 && b.y < bb + R * 0.5) { b.x = bl - R; b.vx = -b.vx * 0.62; b.vy *= 0.9; b.bank = true; Sfx.play('bump'); g.shakeT = 0.12; }
        // the rim: two hard points (front + back) the ball bounces off
        for (const [rx, ry] of [[g.hx - 31, g.hy], [g.hx + 23, g.hy]]) {
          const dx = b.x - rx, dy = b.y - ry, d = Math.hypot(dx, dy);
          if (d < R + 3 && d > 0) {
            const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
            if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; b.vx *= 0.85; b.vy *= 0.85; b.rim = (b.rim || 0) + 1; if (b.rim < 6) Sfx.play('bump'); }
            b.x = rx + nx * (R + 3); b.y = ry + ny * (R + 3);
          }
        }
        // through the hoop (going down, between the rim points)
        if (!b.scored && b.vy > 0 && py < g.hy && b.y >= g.hy && b.x > g.hx - 31 + 4 && b.x < g.hx + 23 - 4) {
          b.scored = true; const pts = g.far ? 3 : 2; g.score += pts;
          this.say(b.bank ? 'BANK SHOT!' : b.rim ? (pts === 3 ? 'THREE!' : 'IN!') : pts === 3 ? 'THREE! SWISH!' : 'SWISH!'); this.burst(g.hx - 4, g.hy + 10, '#ffd04a'); Sfx.play('bigshard');
        }
        // the floor
        if (b.y + R > 470) { b.y = 470 - R; b.vy = -Math.abs(b.vy) * 0.55; b.vx *= 0.8; if (Math.abs(b.vy) > 80) Sfx.play('bump'); }
      }
      // the ball comes RIGHT BACK to you (a quick bounce pass) as soon as the shot is over
      const done = g.ball && ((b.scored && b.y > g.hy + 50) || b.y > this.H + 40 || b.x > this.W + 40 || b.x < -40 || b.age > 2.6 || (!b.scored && b.y > g.hy + 40 && b.vy > 0 && (b.x > g.hx + 30 || b.age > 1.4)) || (b.y + R >= 469 && b.age > 0.8));
      if (done) { if (!b.scored) this.say(b.rim ? 'RIMMED OUT!' : 'MISS', 0.8); g.ret = { x: Math.max(20, Math.min(this.W - 20, b.x)), y: Math.min(460, b.y), t: 0, made: b.scored }; g.ball = null; }
    }
    if (g.ret) { g.ret.t += dt / 0.4; if (g.ret.t >= 1) { if (g.ret.made) this.newHoop(g); g.ret = null; } }   // the pass back takes 0.4 seconds
    if (g.time <= 0 && !g.ball && !g.ret) this.finish(g.score >= 20 ? 'ON FIRE!' : 'Nice shooting!');
  },
  draw_hoops(ctx, g) {
    this.sky(ctx, '#0a0614', '#1a1030'); this.lights(ctx, [160, 480, 800], 26); this.crowd(ctx, 150, 4, 150);
    ctx.fillStyle = '#0e0a18'; ctx.fillRect(0, 296, this.W, 140);
    ctx.fillStyle = '#2a2a3a'; Draw.rr(ctx, 380, 300, 200, 60, 8); ctx.fill(); ctx.fillStyle = '#ffd04a'; ctx.font = '900 26px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`🏀 ${g.score}`, 480, 330); ctx.textBaseline = 'alphabetic';   // jumbotron
    // the glossy wooden court
    const fl = ctx.createLinearGradient(0, 430, 0, this.H); fl.addColorStop(0, '#e0a050'); fl.addColorStop(1, '#a8682a'); ctx.fillStyle = fl; ctx.fillRect(0, 430, this.W, 110);
    ctx.strokeStyle = 'rgba(90,50,20,0.35)'; ctx.lineWidth = 1; for (let x = 0; x < this.W; x += 48) Draw.line(ctx, x, 430, x - 30, this.H);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, 432, this.W, 6);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(this.W - 30, 470, 300, 50, 0, Math.PI * 0.95, Math.PI * 1.5); ctx.stroke();
    // the hoop: pole, glass backboard, orange square, rim, swishing net
    ctx.fillStyle = '#3a3a4a'; ctx.fillRect(g.hx + 60, g.hy - 20, 10, 470 - g.hy); ctx.fillRect(g.hx + 26, g.hy - 30, 40, 6);
    ctx.fillStyle = 'rgba(200,230,255,0.35)'; ctx.fillRect(g.hx + 18, g.hy - 70, 10, 90); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.strokeRect(g.hx + 18, g.hy - 70, 10, 90);
    ctx.strokeStyle = '#ff5a1a'; ctx.lineWidth = 2; ctx.strokeRect(g.hx + 20, g.hy - 30, 6, 26);
    const sw = g.ball && g.ball.scored ? Math.sin(g.t * 30) * 3 : 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4;
    for (let i = 0; i <= 6; i++) { const x1 = g.hx - 30 + i * 8.6, x2 = g.hx - 22 + i * 6 + sw; Draw.line(ctx, x1, g.hy, x2, g.hy + 30); }
    for (const y of [10, 20]) Draw.line(ctx, g.hx - 27 + y * 0.2, g.hy + y, g.hx + 18 - y * 0.2, g.hy + y);
    ctx.strokeStyle = '#ff5a1a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(g.hx - 4, g.hy, 27, 5, 0, 0, Math.PI * 2); ctx.stroke();
    if (g.far) { ctx.fillStyle = '#ffd04a'; ctx.font = '900 16px Nunito'; ctx.textAlign = 'center'; ctx.fillText('3 POINTER!', g.hx, g.hy - 84); }
    this.player(ctx, 130, 470, 2.4, g.charging ? 1 : 0.2);
    const b = g.ball; let bx = b ? b.x : 150, by = b ? b.y : 380;
    if (g.ret) { const k = Math.min(1, g.ret.t), e = 1 - (1 - k) * (1 - k); bx = g.ret.x + (150 - g.ret.x) * e; by = g.ret.y + (380 - g.ret.y) * e - Math.sin(k * Math.PI) * 60 + (k < 0.5 ? Math.abs(Math.sin(k * Math.PI * 2)) * 0 : 0); }   // the bounce pass back to you
    if (b) { b.tr = b.tr || []; b.tr.push([bx, by]); if (b.tr.length > 10) b.tr.shift(); this.trail(ctx, b.tr, '#ff8a2a', 11); this.shadow(ctx, bx, 470, 10); }
    ctx.save(); ctx.translate(bx, by); ctx.rotate(g.t * (b || g.ret ? 8 : 0)); const bg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 13); bg.addColorStop(0, '#ffb060'); bg.addColorStop(1, '#d8601a'); ctx.fillStyle = bg; Draw.circ(ctx, 0, 0, 12);
    ctx.strokeStyle = '#3a1a08'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke(); Draw.line(ctx, -12, 0, 12, 0); Draw.line(ctx, 0, -12, 0, 12); ctx.restore();
    if (g.charging) this.meter(ctx, 80, 500, 220, g.power, 'POWER: let go in the GREEN = perfect shot!', [g.need - 0.06, g.need + 0.06]);
  },

  // ================= ⚾ HOME RUN DERBY =================
  init_derby(g) { g.pitches = 10; g.ball = null; g.wait = 1.2; g.swing = 0; g.hit = null; },
  press_derby(g, down) {
    if (!down || g.swing > 0) return; g.swing = 0.25; Sfx.play('swing');
    const b = g.ball; if (!b || b.hitDone) return;
    const off = b.x - 250;   // the sweet spot is right in front of the plate
    const a = Math.abs(off);
    if (a < 22) { b.hitDone = true; g.hit = { x: b.x, y: b.y, vx: 900 + Math.random() * 300, vy: -620 - Math.random() * 120, hr: a < 9 }; }
    else if (a < 45) { b.hitDone = true; g.hit = { x: b.x, y: b.y, vx: 600, vy: -260, hr: false }; }
  },
  step_derby(g, dt) {
    g.info = `⚾ ${g.pitches} left`; g.swing -= dt;
    if (!g.ball && !g.hit) { g.wait -= dt; if (g.wait <= 0) { if (g.pitches <= 0) { this.finish(g.score >= 6 ? 'DERBY CHAMP!' : 'Good swings!'); return; } g.pitches--; g.ball = { x: 780, y: 330, v: 420 + Math.random() * 260 + (10 - g.pitches) * 20, hitDone: false }; } }
    const b = g.ball;
    if (b && !b.hitDone) { b.x -= b.v * dt; b.y += Math.sin(g.t * 9) * 0.3; if (b.x < 170) { this.say('STRIKE!', 0.8); g.ball = null; g.wait = 1; Sfx.play('deny'); } }
    const h = g.hit;
    if (h) { h.vy += 700 * dt; h.x += h.vx * dt; h.y += h.vy * dt;
      if (h.x > this.W + 30 || h.y > 470) {
        if (h.hr && h.x > this.W) { g.score++; this.say('HOME RUN!!', 1.2); this.burst(this.W - 60, 160, '#ffd04a', 30); Sfx.play('victory'); }
        else this.say(h.hr ? 'Off the wall!' : 'Base hit!', 0.9);
        g.hit = null; g.ball = null; g.wait = 1.1;
      } }
  },
  draw_derby(ctx, g) {
    this.sky(ctx, '#0a1030', '#2a3a6a'); this.stars(ctx, 120); this.lights(ctx, [120, 840], 40);
    this.crowd(ctx, 110, 3, 110);
    // outfield wall with a HOME RUN zone
    ctx.fillStyle = '#1a5a2a'; ctx.fillRect(0, 214, this.W, 46); ctx.fillStyle = '#ffd04a'; ctx.fillRect(0, 212, this.W, 4);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 13px Nunito'; ctx.textAlign = 'center'; for (const [x, d] of [[120, 330], [480, 400], [840, 330]]) ctx.fillText(d, x, 244);
    ctx.fillStyle = 'rgba(255,208,74,0.2)'; ctx.fillRect(this.W - 130, 140, 130, 120); ctx.fillStyle = '#ffd04a'; ctx.font = '900 18px Nunito'; ctx.fillText('HOME RUN ➜', this.W - 70, 200);
    // striped grass + dirt infield with bases
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#2e8a3a' : '#34963f'; ctx.fillRect(0, 260 + i * 35, this.W, 35); }
    ctx.fillStyle = '#c8905a'; ctx.beginPath(); ctx.moveTo(250, 450); ctx.lineTo(560, 330); ctx.lineTo(870, 450); ctx.lineTo(560, 540); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#34963f'; ctx.beginPath(); ctx.moveTo(330, 450); ctx.lineTo(560, 370); ctx.lineTo(790, 450); ctx.lineTo(560, 520); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; for (const [x, y] of [[560, 332], [868, 448], [560, 538]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; Draw.line(ctx, 250, 450, 0, 545); Draw.line(ctx, 250, 450, this.W, 300);
    ctx.fillStyle = '#d8a06a'; Draw.ell(ctx, 800, 430, 46, 14); ctx.fillStyle = '#fff'; ctx.fillRect(792, 426, 16, 4);   // the mound
    // the pitcher: a big robot pitcher with a glowing eye
    ctx.fillStyle = '#5a5a70'; Draw.rr(ctx, 784, 366, 32, 58, 8); ctx.fill(); ctx.fillStyle = '#3a3a4a'; ctx.fillRect(788, 420, 10, 10); ctx.fillRect(802, 420, 10, 10);
    ctx.fillStyle = '#8a8aa0'; Draw.circ(ctx, 800, 352, 16); setGlow(ctx, '#ff3a3a', 10); ctx.fillStyle = '#ff3a3a'; Draw.rr(ctx, 788, 346, 24, 6, 3); ctx.fill(); clearGlow(ctx);
    ctx.fillStyle = '#1a2a6a'; ctx.beginPath(); ctx.ellipse(800, 342, 17, 7, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(784, 341, 26, 3);
    ctx.fillStyle = '#fff'; Draw.poly(ctx, [238, 446, 262, 446, 262, 452, 250, 460, 238, 452]);   // home plate
    this.player(ctx, 214, 446, 2.3, 0.4);
    ctx.save(); ctx.translate(228, 404); ctx.rotate(g.swing > 0 ? -2.4 + (0.25 - g.swing) * 14 : -2.4); const bt = ctx.createLinearGradient(-4, 0, 6, 0); bt.addColorStop(0, '#e8b87a'); bt.addColorStop(1, '#a8743a'); ctx.fillStyle = bt; Draw.rr(ctx, -4, -76, 10, 78, 5); ctx.fill(); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(-3, -8, 8, 10); ctx.restore();
    const ball = (x, y) => { ctx.fillStyle = '#fff'; Draw.circ(ctx, x, y, 8); ctx.strokeStyle = '#d0202a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x - 3, y, 6, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 3, y, 6, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); };
    const b = g.ball; if (b && !b.hitDone) { b.tr = b.tr || []; b.tr.push([b.x, b.y]); if (b.tr.length > 8) b.tr.shift(); this.trail(ctx, b.tr, '#ffffff', 8); this.shadow(ctx, b.x, 450, 7); ball(b.x, b.y); }
    if (g.hit) { const h = g.hit; h.tr = h.tr || []; h.tr.push([h.x, h.y]); if (h.tr.length > 14) h.tr.shift(); this.trail(ctx, h.tr, h.hr ? '#ffd04a' : '#ffffff', 9); ball(h.x, h.y); }
    ctx.strokeStyle = 'rgba(255,255,90,0.5)'; ctx.setLineDash([4, 4]); ctx.strokeRect(228, 360, 44, 74); ctx.setLineDash([]);
  },

  // ================= ⚽ PENALTY SHOOTOUT =================
  init_penalty(g) { g.kicks = 10; g.phase = 'aim'; g.aim = 0; g.adir = 1; g.pow = 0; g.pdir = 1; g.ball = null; g.keeper = 480; g.kdir = 1; },
  press_penalty(g, down) {
    if (!down) return;
    if (g.phase === 'aim') { g.phase = 'power'; Sfx.play('click'); }
    else if (g.phase === 'power') {
      g.phase = 'fly'; const tx = 480 + g.aim * 230, ty = 150 + (1 - g.pow) * 110 + (g.pow > 0.92 ? -90 : 0);
      g.ball = { x: 480, y: 450, tx, ty, t: 0 }; g.dive = 480 + (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * 160); Sfx.play('swing');
    }
  },
  step_penalty(g, dt) {
    g.info = `⚽ ${g.kicks} kicks left`;
    if (g.phase === 'aim') { g.aim += g.adir * dt * 1.6; if (Math.abs(g.aim) > 1) { g.aim = Math.sign(g.aim); g.adir *= -1; } g.keeper += g.kdir * dt * 120; if (Math.abs(g.keeper - 480) > 60) g.kdir *= -1; }
    if (g.phase === 'power') { g.pow += g.pdir * dt * 1.5; if (g.pow > 1) { g.pow = 1; g.pdir = -1; } if (g.pow < 0) { g.pow = 0; g.pdir = 1; } }
    if (g.phase === 'fly') {
      const b = g.ball; b.t += dt * 1.8; const k = Math.min(1, b.t);
      b.x = 480 + (b.tx - 480) * k; b.y = 450 + (b.ty - 450) * k - Math.sin(k * Math.PI) * 40;
      g.keeper += (g.dive - g.keeper) * Math.min(1, dt * 5);
      if (k >= 1) {
        const inGoal = Math.abs(b.tx - 480) < 220 && b.ty > 140, saved = Math.abs(b.tx - g.keeper) < 52 && b.ty > 160;
        if (!inGoal) { this.say(b.ty <= 140 ? 'OVER THE BAR!' : 'WIDE!', 1); Sfx.play('deny'); }
        else if (saved) { this.say('SAVED!', 1); Sfx.play('bump'); }
        else { g.score++; this.say('GOOOAL!', 1.2); this.burst(b.x, b.y, '#5aff8a', 30); Sfx.play('victory'); }
        g.kicks--; g.phase = 'wait'; g.waitT = 1.2;
      }
    }
    if (g.phase === 'wait') { g.waitT -= dt; if (g.waitT <= 0) { if (g.kicks <= 0) this.finish(g.score >= 7 ? 'WORLD CLASS!' : 'Good shooting!'); else { g.phase = 'aim'; g.pow = 0; g.ball = null; g.keeper = 480; } } }
  },
  draw_penalty(ctx, g) {
    this.sky(ctx, '#0a1030', '#1a2a5a'); this.lights(ctx, [100, 860], 16); this.crowd(ctx, 40, 3, 100);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 128, this.W, 10); ctx.fillStyle = '#1a3a8a'; for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#1a3a8a' : '#c8202a'; ctx.fillRect(i * 120, 128, 120, 10); }   // ad boards
    // grass with perspective stripes
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#2a8a3a' : '#33994a'; const y0 = 138 + i * i * 5, y1 = 138 + (i + 1) * (i + 1) * 5; ctx.fillRect(0, y0, this.W, y1 - y0); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, 290); ctx.lineTo(810, 290); ctx.lineTo(880, 380); ctx.lineTo(80, 380); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#fff'; Draw.ell(ctx, 480, 452, 7, 3);   // penalty spot
    // the goal: back net in perspective, then posts
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(258, 272); ctx.lineTo(290, 150); ctx.lineTo(670, 150); ctx.lineTo(702, 272); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; for (let i = 0; i <= 22; i++) { const x = 260 + i * 20; Draw.line(ctx, x, 140, 290 + i * 17.3, 152); Draw.line(ctx, x, 140, x, 270); } for (let y = 150; y <= 270; y += 15) Draw.line(ctx, 260, y, 700, y);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(258, 274); ctx.lineTo(258, 138); ctx.lineTo(702, 138); ctx.lineTo(702, 274); ctx.stroke(); ctx.lineCap = 'butt';
    // the keeper: jersey, gloves, shadow
    const kx = g.keeper, dv = g.phase === 'fly' ? clamp((g.dive - 480) / 200, -1, 1) : 0;
    this.shadow(ctx, kx, 272, 26);
    ctx.save(); ctx.translate(kx, 262); ctx.rotate(dv * 0.9);
    ctx.fillStyle = '#1a1a2a'; ctx.fillRect(-14, -12, 10, 14); ctx.fillRect(4, -12, 10, 14);
    ctx.fillStyle = '#ffb02a'; Draw.rr(ctx, -18, -62, 36, 52, 8); ctx.fill(); ctx.fillStyle = '#1a1a2a'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'center'; ctx.fillText('1', 0, -30);
    ctx.fillStyle = '#d09a70'; Draw.circ(ctx, 0, -74, 14); ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(0, -80, 14, 9, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a1a1a'; Draw.circ(ctx, -5, -74, 2); Draw.circ(ctx, 5, -74, 2);
    const arm = Math.sin(g.t * 6) * 6; ctx.strokeStyle = '#ffb02a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; Draw.line(ctx, -16, -54, -32, -70 + arm); Draw.line(ctx, 16, -54, 32, -70 - arm);
    ctx.fillStyle = '#5aff8a'; Draw.circ(ctx, -34, -72 + arm, 8); Draw.circ(ctx, 34, -72 - arm, 8); ctx.restore();
    this.player(ctx, 420, 500, 2.2, 0.1);
    const b = g.ball, bx = b ? b.x : 480, by = b ? b.y : 450, br = b ? 12 - Math.min(1, b.t) * 5 : 12;
    if (b) { b.tr = b.tr || []; b.tr.push([bx, by]); if (b.tr.length > 10) b.tr.shift(); this.trail(ctx, b.tr, '#ffffff', br); }
    this.shadow(ctx, bx, b ? 452 - Math.min(1, b.t) * 180 : 458, br);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(g.t * (b ? 10 : 0)); ctx.fillStyle = '#ffffff'; Draw.circ(ctx, 0, 0, br); ctx.fillStyle = '#1a1a1a';
    for (const [x, y] of [[0, 0], [br * 0.6, -br * 0.5], [-br * 0.6, -br * 0.5], [0, br * 0.7]]) Draw.circ(ctx, x, y, br * 0.28); ctx.restore();
    if (g.phase === 'aim') { const tx = 480 + g.aim * 230; ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); Draw.line(ctx, 480, 440, tx, 210); ctx.setLineDash([]); setGlow(ctx, '#ffd04a', 12); ctx.fillStyle = '#ffd04a'; Draw.circ(ctx, tx, 210, 9); clearGlow(ctx); }
    if (g.phase === 'power') this.meter(ctx, 380, 515, 200, g.pow, 'POWER (too much = over the bar!)', [0.25, 0.85]);
  },

  // ================= 🏈 FIELD GOAL =================
  init_fieldgoal(g) { g.kick = 0; g.phase = 'aim'; g.aim = 0; g.adir = 1; g.pow = 0; g.pdir = 1; this.newFG(g); },
  newFG(g) { g.dist = 20 + g.kick * 5; g.wind = Math.round((Math.random() * 2 - 1) * (4 + g.kick * 1.4)); g.phase = 'aim'; g.pow = 0; g.ball = null; },
  press_fieldgoal(g, down) {
    if (!down) return;
    if (g.phase === 'aim') { g.phase = 'power'; Sfx.play('click'); }
    else if (g.phase === 'power') { g.phase = 'fly'; g.ball = { t: 0, side: g.aim * 1.4 + g.wind * 0.05, reach: g.pow * 70 }; Sfx.play('swing'); }
  },
  step_fieldgoal(g, dt) {
    g.info = `🏈 Kick ${Math.min(10, g.kick + 1)}/10 · ${g.dist} yds`;
    if (g.phase === 'aim') { g.aim += g.adir * dt * 1.4; if (Math.abs(g.aim) > 1) { g.aim = Math.sign(g.aim); g.adir *= -1; } }
    if (g.phase === 'power') { g.pow += g.pdir * dt * 1.3; if (g.pow > 1) { g.pow = 1; g.pdir = -1; } if (g.pow < 0) { g.pow = 0; g.pdir = 1; } }
    if (g.phase === 'fly') {
      const b = g.ball; b.t += dt * 0.9;
      if (b.t >= 1) {
        const good = Math.abs(b.side) < 0.45 && b.reach >= g.dist;
        if (good) { g.score++; this.say("IT'S GOOD!", 1.2); this.burst(480, 150, '#ffd04a', 30); Sfx.play('victory'); }
        else { this.say(b.reach < g.dist ? 'SHORT!' : 'NO GOOD!', 1); Sfx.play('deny'); }
        g.kick++; g.phase = 'wait'; g.waitT = 1.3;
      }
    }
    if (g.phase === 'wait') { g.waitT -= dt; if (g.waitT <= 0) { if (g.kick >= 10) this.finish(g.score >= 7 ? 'MONEY KICKER!' : 'Good kicking!'); else this.newFG(g); } }
  },
  draw_fieldgoal(ctx, g) {
    this.sky(ctx, '#05081a', '#1a2550'); this.stars(ctx, 60); this.lights(ctx, [90, 870], 30); this.crowd(ctx, 60, 3, 100);
    // the field in perspective: stripes, yard lines and numbers, an end zone
    ctx.fillStyle = '#1a6a2a'; ctx.fillRect(0, 160, this.W, 380);
    for (let i = 0; i < 10; i++) { const y0 = 160 + i * i * 4, y1 = 160 + (i + 1) * (i + 1) * 4; ctx.fillStyle = i % 2 ? '#2a7a2a' : '#30883a'; const w0 = 300 + i * i * 6; ctx.beginPath(); ctx.moveTo(480 - w0, y0); ctx.lineTo(480 + w0, y0); ctx.lineTo(480 + w0 + 40, y1); ctx.lineTo(480 - w0 - 40, y1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1 + i * 0.25; Draw.line(ctx, 480 - w0, y0, 480 + w0, y0);
      if (i > 2 && i < 9) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = `900 ${8 + i * 2}px Nunito`; ctx.textAlign = 'center'; ctx.fillText(String(Math.max(10, 50 - (i - 3) * 10)), 480 - w0 + 40, y0 + 14); } }
    ctx.fillStyle = '#8a1a2a'; ctx.beginPath(); ctx.moveTo(180, 160); ctx.lineTo(780, 160); ctx.lineTo(800, 175); ctx.lineTo(160, 175); ctx.closePath(); ctx.fill();   // end zone
    // the uprights (smaller for longer kicks), glowing
    const s = Math.max(0.45, 1 - (g.dist - 20) / 80), w = 120 * s;
    setGlow(ctx, '#ffd04a', 14); ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 6 * s + 2; ctx.lineCap = 'round';
    Draw.line(ctx, 480, 270, 480, 200); Draw.line(ctx, 480 - w, 200, 480 + w, 200); Draw.line(ctx, 480 - w, 200, 480 - w, 50); Draw.line(ctx, 480 + w, 200, 480 + w, 50); clearGlow(ctx); ctx.lineCap = 'butt';
    // wind flags on top
    for (const x of [480 - w, 480 + w]) { ctx.fillStyle = '#ff3a3a'; const wv = Math.sin(g.t * 8) * 2, len = 6 + Math.abs(g.wind) * 1.6, d = Math.sign(g.wind) || 1; ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x + d * len, 54 + wv); ctx.lineTo(x, 60); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; Draw.rr(ctx, 400, 290, 160, 30, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 17px Nunito'; ctx.textAlign = 'center'; ctx.fillText(`WIND ${g.wind > 0 ? '→' : g.wind < 0 ? '←' : '•'} ${Math.abs(g.wind)} mph`, 480, 311);
    ctx.fillStyle = '#ff8a1a'; Draw.poly(ctx, [474, 462, 486, 462, 480, 450]);   // kicking tee
    this.player(ctx, 420, 480, 2.2, 0.1);
    const b = g.ball, fb = (x, y, r, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const gr = ctx.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, '#b0683a'); gr.addColorStop(1, '#6a3418'); ctx.fillStyle = gr; Draw.ell(ctx, 0, 0, r * 1.6, r); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, r / 5); Draw.line(ctx, -r * 0.5, -r * 0.3, r * 0.5, -r * 0.3); ctx.restore(); };
    if (b) { const k = Math.min(1, b.t), x = 480 + b.side * w * k * 1.6, y = 450 - (450 - (b.reach >= g.dist ? 130 : 230)) * k - Math.sin(k * Math.PI) * 120, r = 8 * (1 - k * 0.6);
      b.tr = b.tr || []; b.tr.push([x, y]); if (b.tr.length > 10) b.tr.shift(); this.trail(ctx, b.tr, '#ffd8a0', r); fb(x, y, r, g.t * 12); }
    else fb(480, 446, 8, -0.4);
    if (g.phase === 'aim') { const tx = 480 + g.aim * w * 1.6; ctx.strokeStyle = '#5aff8a'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); Draw.line(ctx, 480, 440, tx, 150); ctx.setLineDash([]); setGlow(ctx, '#5aff8a', 10); ctx.fillStyle = '#5aff8a'; Draw.circ(ctx, tx, 150, 8); clearGlow(ctx); }
    if (g.phase === 'power') this.meter(ctx, 380, 515, 200, g.pow, `POWER (need ${g.dist} yds)`, [g.dist / 70, 1]);
  },
};
