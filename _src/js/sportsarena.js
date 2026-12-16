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
  player(ctx, x, y, s, pose = 0) {   // your skin on a little athlete body
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#2a2a3a'; ctx.fillRect(-6, 10, 5, 16); ctx.fillRect(2, 10, 5, 16);
    ctx.fillStyle = '#5a8aff'; Draw.rr(ctx, -9, -6, 19, 18, 4); ctx.fill();
    ctx.strokeStyle = '#e0a880'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-14, 6 - pose * 14); ctx.moveTo(9, -2); ctx.lineTo(15, 6 - pose * 16); ctx.stroke();
    ctx.translate(0, -18); drawHead(ctx, Save.data.equipped || 'mask', this.g.t, {});
    ctx.restore();
  },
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
  crowd(ctx, y) { for (let i = 0; i < 70; i++) { const x = (i * 37) % this.W, yy = y + (i % 3) * 14 + Math.sin(this.g.t * 6 + i) * 2; ctx.fillStyle = ['#ff5a5a', '#5a8aff', '#ffd04a', '#5aff8a', '#ff8ad8'][i % 5]; Draw.circ(ctx, x, yy, 7); ctx.fillStyle = '#e0a880'; Draw.circ(ctx, x, yy - 10, 5); } },

  // ================= 🏀 HOOPS =================
  init_hoops(g) { g.time = 45; g.power = 0; g.charging = false; g.ball = null; this.newHoop(g); },
  newHoop(g) {
    g.hx = 620 + Math.random() * 260; g.hy = 180 + Math.random() * 140; g.far = g.hx > 780;
    // the exact power for a swish (shown as a green zone on the meter)
    const a = -0.95, dx = g.hx - 4 - 150, dy = g.hy - 380, v2 = 900 * dx * dx / (2 * Math.cos(a) ** 2 * (dy - Math.tan(a) * dx));
    g.need = Math.max(0.05, Math.min(0.95, (Math.sqrt(Math.max(1, v2)) - 380) / 620));
  },
  press_hoops(g, down) {
    if (g.ball) return;
    if (down) { g.charging = true; g.power = 0; g.dir = 1; }
    else if (g.charging) {
      g.charging = false; const sp = 380 + g.power * 620, a = -0.95;
      g.ball = { x: 150, y: 380, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, scored: false }; Sfx.play('swing');
    }
  },
  step_hoops(g, dt) {
    g.time -= dt; g.info = `⏱ ${Math.max(0, g.time).toFixed(0)}s`;
    if (g.charging) { g.power += g.dir * dt * 1.4; if (g.power > 1) { g.power = 1; g.dir = -1; } if (g.power < 0) { g.power = 0; g.dir = 1; } }
    const b = g.ball;
    if (b) {
      const py = b.y; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (!b.scored && b.vy > 0 && py < g.hy && b.y >= g.hy && Math.abs(b.x - (g.hx - 4)) < 24) {   // SWISH
        b.scored = true; const pts = g.far ? 3 : 2; g.score += pts; this.say(pts === 3 ? 'THREE!' : 'SWISH!'); this.burst(g.hx, g.hy, '#ffd04a'); Sfx.play('bigshard');
      }
      if (b.y > this.H + 40 || b.x > this.W + 40 || b.x < -40) { if (!b.scored) this.say('MISS', 0.7); else this.newHoop(g); g.ball = null; }
    }
    if (g.time <= 0 && !g.ball) this.finish(g.score >= 20 ? 'ON FIRE!' : 'Nice shooting!');
  },
  draw_hoops(ctx, g) {
    this.sky(ctx, '#2a1a4a', '#0a0614'); this.crowd(ctx, 230);
    ctx.fillStyle = '#c8803a'; ctx.fillRect(0, 430, this.W, 110); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(this.W - 40, 480, 220, Math.PI, Math.PI * 1.5); ctx.stroke();
    // the hoop
    ctx.fillStyle = '#eee'; ctx.fillRect(g.hx + 22, g.hy - 60, 8, 70); ctx.fillRect(g.hx + 26, g.hy + 10, 6, 430 - g.hy - 10);
    ctx.strokeStyle = '#ff5a1a'; ctx.lineWidth = 4; Draw.line(ctx, g.hx - 30, g.hy, g.hx + 22, g.hy);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5; for (let i = 0; i < 5; i++) Draw.line(ctx, g.hx - 28 + i * 12, g.hy, g.hx - 22 + i * 8, g.hy + 26);
    if (g.far) { ctx.fillStyle = '#ffd04a'; ctx.font = '900 14px Nunito'; ctx.textAlign = 'center'; ctx.fillText('3 PTS', g.hx, g.hy - 70); }
    this.player(ctx, 130, 400, 2.2, g.charging ? 1 : 0.2);
    const b = g.ball; ctx.fillStyle = '#ff8a2a'; Draw.circ(ctx, b ? b.x : 150, b ? b.y : 360, 11); ctx.strokeStyle = '#3a1a08'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(b ? b.x : 150, b ? b.y : 360, 11, 0, Math.PI * 2); ctx.stroke();
    if (g.charging) this.meter(ctx, 80, 470, 200, g.power, 'POWER: let go in the GREEN!', [g.need - 0.04, g.need + 0.04]);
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
    this.sky(ctx, '#3a6aba', '#a8d8ff');
    ctx.fillStyle = '#2a5a2a'; ctx.fillRect(this.W - 120, 150, 120, 320); ctx.fillStyle = '#ffd04a'; ctx.font = '900 16px Nunito'; ctx.textAlign = 'center'; ctx.fillText('HOME RUN', this.W - 60, 140);
    this.crowd(ctx, 175);
    ctx.fillStyle = '#3aa84a'; ctx.fillRect(0, 400, this.W, 140); ctx.fillStyle = '#c8905a'; ctx.beginPath(); ctx.ellipse(500, 440, 420, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; Draw.poly(ctx, [240, 430, 262, 430, 262, 440, 251, 448, 240, 440]);   // home plate
    ctx.fillStyle = '#c8905a'; Draw.circ(ctx, 800, 420, 30);   // the mound
    // the pitcher (a little robot pitcher)
    ctx.fillStyle = '#8a8aa0'; Draw.rr(ctx, 786, 330, 28, 60, 8); ctx.fill(); ctx.fillStyle = '#ff5a5a'; Draw.circ(ctx, 800, 322, 14); ctx.fillStyle = '#fff'; Draw.circ(ctx, 795, 320, 3); Draw.circ(ctx, 805, 320, 3);
    // you with the bat
    this.player(ctx, 210, 380, 2.2, 0.4);
    ctx.save(); ctx.translate(232, 350); ctx.rotate(g.swing > 0 ? -2.4 + (0.25 - g.swing) * 14 : -2.4); ctx.fillStyle = '#c8904a'; Draw.rr(ctx, -4, -70, 9, 72, 4); ctx.fill(); ctx.restore();
    const b = g.ball; if (b && !b.hitDone) { ctx.fillStyle = '#fff'; Draw.circ(ctx, b.x, b.y, 8); ctx.strokeStyle = '#d0202a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0.5, 2.5); ctx.stroke(); }
    if (g.hit) { ctx.fillStyle = '#fff'; Draw.circ(ctx, g.hit.x, g.hit.y, 8); }
    ctx.strokeStyle = 'rgba(255,255,90,0.6)'; ctx.setLineDash([4, 4]); ctx.strokeRect(228, 300, 44, 70); ctx.setLineDash([]);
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
    this.sky(ctx, '#1a2a5a', '#3a5aaa'); this.crowd(ctx, 60);
    ctx.fillStyle = '#2a8a3a'; ctx.fillRect(0, 130, this.W, 410); for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#2a8a3a' : '#30963f'; ctx.fillRect(0, 130 + i * 52, this.W, 52); }
    // the goal + net
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; for (let x = 260; x <= 700; x += 20) Draw.line(ctx, x, 140, x, 270); for (let y = 140; y <= 270; y += 20) Draw.line(ctx, 260, y, 700, y);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(258, 272); ctx.lineTo(258, 138); ctx.lineTo(702, 138); ctx.lineTo(702, 272); ctx.stroke();
    // the goalie (a big gloved robot keeper)
    const kx = g.keeper; ctx.fillStyle = '#ffb02a'; Draw.rr(ctx, kx - 18, 200, 36, 60, 8); ctx.fill(); ctx.fillStyle = '#3a3a4a'; Draw.circ(ctx, kx, 190, 16); ctx.fillStyle = '#5aff8a'; Draw.circ(ctx, kx - 5, 188, 3); Draw.circ(ctx, kx + 5, 188, 3);
    ctx.fillStyle = '#fff'; Draw.circ(ctx, kx - 30, 210 + Math.sin(g.t * 6) * 6, 10); Draw.circ(ctx, kx + 30, 210 - Math.sin(g.t * 6) * 6, 10);
    this.player(ctx, 420, 470, 2, 0.1);
    const b = g.ball; ctx.fillStyle = '#fff'; Draw.circ(ctx, b ? b.x : 480, b ? b.y : 450, b ? 12 - Math.min(1, b.t) * 4 : 12); ctx.fillStyle = '#1a1a1a'; Draw.circ(ctx, b ? b.x : 480, b ? b.y : 450, 4);
    if (g.phase === 'aim') { const tx = 480 + g.aim * 230; ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); Draw.line(ctx, 480, 440, tx, 210); ctx.setLineDash([]); ctx.fillStyle = '#ffd04a'; Draw.circ(ctx, tx, 210, 8); }
    if (g.phase === 'power') this.meter(ctx, 380, 505, 200, g.pow, 'POWER (too much = over the bar!)', [0.25, 0.85]);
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
    this.sky(ctx, '#0a1030', '#2a3a6a'); this.crowd(ctx, 70);
    ctx.fillStyle = '#2a7a2a'; ctx.fillRect(0, 150, this.W, 390);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { const y = 170 + i * i * 9; Draw.line(ctx, 480 - (200 + i * 70), y, 480 + (200 + i * 70), y); }
    // the uprights (they look smaller for longer kicks)
    const s = Math.max(0.45, 1 - (g.dist - 20) / 80), w = 120 * s;
    ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = 6 * s + 2; Draw.line(ctx, 480, 260, 480, 200); Draw.line(ctx, 480 - w, 200, 480 + w, 200); Draw.line(ctx, 480 - w, 200, 480 - w, 60); Draw.line(ctx, 480 + w, 200, 480 + w, 60);
    // wind flag
    ctx.fillStyle = '#fff'; ctx.font = '900 18px Nunito'; ctx.textAlign = 'center'; ctx.fillText(`WIND ${g.wind > 0 ? '→' : g.wind < 0 ? '←' : ''} ${Math.abs(g.wind)} mph`, 480, 300);
    this.player(ctx, 420, 470, 2, 0.1);
    const b = g.ball;
    if (b) { const k = Math.min(1, b.t), x = 480 + b.side * w * k * 1.6, y = 450 - (450 - (b.reach >= g.dist ? 130 : 230)) * k - Math.sin(k * Math.PI) * 120; ctx.save(); ctx.translate(x, y); ctx.rotate(g.t * 10); ctx.fillStyle = '#8a4a2a'; Draw.ell(ctx, 0, 0, 12 * (1 - k * 0.6), 7 * (1 - k * 0.6)); ctx.restore(); }
    else { ctx.fillStyle = '#8a4a2a'; Draw.ell(ctx, 480, 450, 12, 7); }
    if (g.phase === 'aim') { const tx = 480 + g.aim * w * 1.6; ctx.strokeStyle = '#5aff8a'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); Draw.line(ctx, 480, 440, tx, 150); ctx.setLineDash([]); }
    if (g.phase === 'power') this.meter(ctx, 380, 505, 200, g.pow, `POWER (need ${g.dist} yds)`, [g.dist / 70, 1]);
  },
};
