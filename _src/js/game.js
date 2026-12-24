const BOSS_HP_BOOST = 1.5;   // all bosses: more health (+50%)
// Main game: state, loop, camera, obby obstacles, combat, HUD.
const VIEW_W = 960, VIEW_H = 540;
const STEP = 1 / 60;

const Game = {
  state: 'menu',
  t: 0, acc: 0, last: 0, k: 1,
  world: null,

  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.stage = document.getElementById('stage');
    this.resize();
    addEventListener('resize', () => this.resize());
    Art.init();
    this.menuDummy = this.makeDummy(Save.data.equipped);

    Input.onKey((e) => {
      if ((e.code === 'Escape' || e.code === 'KeyP') && !Cutscene.on) {   // (Esc during a cutscene just skips it)
        if (this.state === 'playing') this.pause();
        else if (this.state === 'paused') this.resume();
      }
      if (e.code === 'KeyT' && this.state === 'playing') this.teleportToBoss();
      if (e.code === 'KeyM') {
        const m = Sfx.toggle();
        if (this.world) this.toast(m ? 'Sound off' : 'Sound on', 1.2);
      }
    });

    this.last = performance.now();
    requestAnimationFrame((n) => this.loop(n));
  },

  resize() {
    const s = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
    this.stage.style.transform = `scale(${s})`;
    this.stage.style.left = `${(innerWidth - VIEW_W * s) / 2}px`;
    this.stage.style.top = `${(innerHeight - VIEW_H * s) / 2}px`;
    this.k = Math.max(1, Math.min(2.5, s * (window.devicePixelRatio || 1)));
    this.canvas.width = Math.round(VIEW_W * this.k);
    this.canvas.height = Math.round(VIEW_H * this.k);
  },

  makeDummy(head) {
    return { x: 0, y: 0, w: 20, h: 30, vx: 0, vy: 0, facing: -1, onGround: true, anim: 0, head, st: headStats(head),
      invuln: 0, hazardT: 0, landT: 0, dashT: 0, attackT: 0, dead: false };
  },

  /* ---------------- level lifecycle ---------------- */
  startLevel(n = this.levelNum || 1, fresh = false) {
    if (!LEVELS[n]) n = 1;
    if (fresh) Save.clearResume();
    this.levelNum = n;
    this.key = 'l' + n;
    const def = LEVELS[n]();
    this.def = def;
    Art.applyTheme(themeForLevel(def.number));
    this.world = new World(def);
    const s = def.spawn;
    this.spawnPoint = { x: s.x * TILE + 6, y: (s.y + 1) * TILE - 30 };
    this.checkpoint = { ...this.spawnPoint };
    this.player = new Player(this.checkpoint.x, this.checkpoint.y, Save.data.equipped);
    // Shards are rare now: only about 6 small ones (spread along the level) and 1 big one per level.
    const few = (list, k) => def.custom || list.length <= k ? list : Array.from({ length: k }, (_, i) => list[Math.floor((i + 0.5) * list.length / k)]);
    this.pickups = few(def.shards, 6).map(([x, y]) => new Shard(x * TILE + 16, y * TILE + 16));
    this.pickups.push(...few(def.bigShards || [], 1).map(([x, y]) => new Shard(x * TILE + 16, y * TILE + 16, { big: true })));
    this.pickups.forEach((s, i) => (s.id = i));
    this.shardTotal = this.pickups.reduce((n, s) => n + s.value, 0);
    this.taken = [];
    const D = difficultyForLevel(def.diffN || def.number);
    this.difficulty = D;
    this.enemies = def.enemies.map((e) => {
      if (e.type === 'petcritter' && typeof PetCritter !== 'undefined') return new PetCritter(e.x * TILE + 4, (e.y + 1) * TILE, e.head);   // Pet Campaign
      if (e.type === 'gasghost') { const s = new GasGhost(e.x * TILE + 4, (e.y + 1) * TILE); s.speedMul = 1; return s; }
      if (e.type === 'milpawn' || e.type === 'milknight' || e.type === 'milbishop') { const s = new ChessSoldier(e.type.slice(3), e.x * TILE + 4, (e.y + 1) * TILE); s.speedMul = (this.diff && this.diff.enemy) || 1; return s; }
      if (e.type === 'clown') return new CreepyClown(e.x * TILE + 4, (e.y + 1) * TILE);
      if (e.type === 'screamolive') return new ScreamingOlive(e.x * TILE + 4, (e.y + 1) * TILE);
      if (ENEMY_SKINS[e.type]) return makeSkinnedEnemy(e.type, e.x, e.y);
      if (e.type === 'bat') return new Bat(e.x * TILE, e.y * TILE);
      if (e.type === 'skitter') return new Skitter(e.x * TILE + 4, (e.y + 1) * TILE);
      if (e.type === 'snowskull') return new SnowSkull(e.x * TILE + 4, (e.y + 1) * TILE);
      if (e.type === 'icewisp') return new IceWisp(e.x * TILE, e.y * TILE);
      if (e.type === 'frostmite') return new FrostMite(e.x * TILE + 1, (e.y + 1) * TILE);
      return new Crawler(e.x * TILE + 1, (e.y + 1) * TILE);
    });
    this.enemies.forEach((e) => { e.speedMul = D.enemy; e.shards = 1; });   // monsters drop just 1 shard
    this.platforms = def.platforms.map((p) => new Platform(Object.assign({}, p, { period: (p.period || 4) / D.platform, phase: (p.phase || 0) / D.platform, crumble: 0.5 / D.platform })));
    this.pads = def.pads.map((p) => new JumpPad(p));
    this.droppers = (def.droppers || []).map((d) => new Dropper(d));
    this.chasers = (def.chases || []).map((c) => new Chaser(c));
    this.geysers = (def.geysers || []).map((q) => new Geyser(q));
    this.pendulums = (def.pendulums || []).map((q) => new Pendulum(q));
    this.firebars = def.firebars.map((f) => new FireBar(Object.assign({}, f, { speed: (f.speed || 1.6) * D.speed })));
    this.checkpoints = def.checkpoints.map((c, i) => ({ x: c.x * TILE + 16, y: (c.y + 1) * TILE, lit: false, n: i + 1 }));
    this.finish = { x: def.finish.x * TILE + 16, y: (def.finish.y + 1) * TILE };
    this.projectiles = []; this.particles = []; this.afterimages = []; this.toasts = [];
    this.boss = null; this.boss2 = null; this.maniaWave = 0; this.maniaNext = 0; this.maniaTitle = ''; this.bossStarted = false; this.bossDefeated = false; this.bossLock = false; this.bossTitleT = 0;
    this.finishT = 0; this.deathT = 0; this.titleT = 3.2; this.completed = false;
    this.stats = { shards: 0, deaths: 0, time: 0 };
    this.shake = 0; this.freeze = 0; this.flashRed = 0; this.time = 0; this.popups = []; this.lastShardSfx = 0;
    this.newUnlock = false;
    this.cam = { x: 0, y: 0 };
    // Continue where the player left off (they closed the tab mid-level)
    const r = Save.data.resume;
    if (r && r.level === n) {
      const cp = this.checkpoints[r.checkpoint - 1];
      if (cp) {
        for (const c of this.checkpoints) if (c.n <= r.checkpoint) c.lit = true;
        this.checkpoint = { x: cp.x - 10, y: cp.y - 30 };
        this.player.x = this.checkpoint.x; this.player.y = this.checkpoint.y;
      }
      this.stats.time = r.time || 0; this.stats.deaths = r.deaths || 0; this.stats.shards = r.shards || 0;
      this.taken = Array.isArray(r.taken) ? r.taken.slice() : [];
      const t = new Set(this.taken);
      this.pickups = this.pickups.filter((s) => !t.has(s.id));
      this.titleT = 0;
      this.toast(cp ? `Welcome back! Continuing from checkpoint ${r.checkpoint}` : 'Welcome back!', 2.6);
    }
    if (def.heist) Heist.reset(this);
    Cutscene.on = false; Cutscene.bars = 0; Cutscene.levelStart(this, !!(r && r.level === n));
    // Holiday bosses only give shards the FIRST time you beat them. After that you play just for fun.
    this.noShards = !!(def.holiday && (Save.data.holiday || {})[HOLIDAY[n].id]);
    if (this.noShards) { this.pickups = []; this.shardTotal = 0; }
    // Levels 101–110: fly over the whole level once so you can memorize it, then the lights go out
    this.dark = !!THEME.blackout;
    this.preview = this.dark && !(r && r.level === n) ? { t: 0, dur: Math.max(7, this.world.w * TILE / 900) } : null;
    if (this.preview) this.titleT = 0;
    this.updateCamera(1, true);
    this.state = 'playing';
    this.acc = 0;
    Sfx.stopMusic();
    if (document.activeElement) document.activeElement.blur();
  },

  pause() { if (this.mp) return; if (this.state !== 'playing') return; this.state = 'paused'; UI.show('pause'); },
  resume() { this.state = 'playing'; UI.show(null); this.last = performance.now(); if (document.activeElement) document.activeElement.blur(); },
  // Save mid-level progress so closing the tab never loses it.
  saveResume() {
    if (this.mp) return;   // multiplayer is never saved mid-match
    if (!this.world || this.completed || this.def.holiday || this.def.custom) return;
    const lit = this.checkpoints.filter((c) => c.lit).length;
    Save.setResume({ level: this.levelNum, checkpoint: lit, time: this.stats.time, deaths: this.stats.deaths, shards: this.stats.shards, taken: this.taken });
  },
  exitToLevels() { if (this.mp) { MP.leave(); return; } if (this.def && this.def.custom) { this.state = 'menu'; this.world = null; Sfx.stopMusic(); Art.applyTheme(themeForLevel(1)); this.menuDummy = this.makeDummy(Save.data.equipped); Maker.open(); return; } const sudie = this.def && this.def.sudie, pib = this.def && this.def.pibble, hst = this.def && this.def.heist; this.saveResume(); this.state = 'menu'; this.world = null; Sfx.stopMusic(); Save.write(); Art.applyTheme(themeForLevel(1)); this.menuDummy = this.makeDummy(Save.data.equipped); if (sudie) UI.openSudie(); else if (pib) openPibble(); else if (hst) openHeist(); else UI.openLevels(); },
  quitToMenu() { if (this.mp) { MP.leave(); return; } this.saveResume(); this.state = 'menu'; this.world = null; Art.applyTheme(themeForLevel(1)); Sfx.stopMusic(); Save.write(); this.menuDummy = this.makeDummy(Save.data.equipped); UI.refreshMenu(); UI.show('menu'); },

  /* ---------------- main loop ---------------- */
  loop(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.t += dt;
    if (this.state === 'playing') {
      this.acc += dt;
      let n = 0;
      while (this.acc >= STEP && n < 6 && this.state === 'playing' && this.world) { this.held = false; this.step(STEP); if (!this.held) Input.endStep(); this.acc -= STEP; n++; }   // (a key pressed during a hit-freeze is kept, not thrown away)
      if (n >= 6) this.acc = 0;
    } else {
      Input.endStep();
      this.acc = 0;
    }
    this.render(dt);
    requestAnimationFrame((n) => this.loop(n));
  },

  step(dt) {
    if (Cutscene.on) { Cutscene.step(dt); return; }   // story time: the game waits
    if (this.preview) { this.stepPreview(dt); return; }
    this.time += dt;
    this.titleT -= dt; this.flashRed -= dt; this.bossTitleT -= dt;
    this.shake = Math.max(0, this.shake - dt * 40);
    this.toasts.forEach((m) => (m.t -= dt));
    this.toasts = this.toasts.filter((m) => m.t > 0);
    if (this.freeze > 0) { this.freeze -= dt; this.held = true; return; }   // hit-freeze: the game pauses for a blink, but your jump press waits for it
    this.updateParticles(dt);
    if (this.def && this.def.heist) Heist.step(dt, this);   // Palm Bay: wanted stars and police drones
    if (this.mp) { MP.step(dt, this); if (!this.world) return; }   // MULTIPLAYER

    for (const pl of this.platforms) pl.update(dt, this);

    const p = this.player;
    if (p.dead && !this.mp) {
      this.deathT -= dt;
      if (this.deathT <= 0) this.respawn();
      return;
    }
    if (!this.completed) {
      this.stats.time += dt;
      this.questClock = (this.questClock || 0) + dt;   // "play for X minutes" quest
      if (this.questClock >= 60) { this.questClock -= 60; QUESTS.track('minutes'); }
    }
    // WW2 levels: a far-off battle keeps going in the background
    if (THEME.war && !this.bossLock) {
      this.warT = (this.warT || 0) - dt;
      if (this.warT <= 0) { this.warT = 0.6 + Math.random() * 1.6; Sfx.play(Math.random() < 0.2 ? 'farboom' : 'farshot'); }
    }

    // ride moving platforms
    const plat = p.platform;
    if (plat) {
      // walked off the edge? then let go, so you fall instead of floating in the air (the old floating glitch)
      const offEdge = p.x + p.w <= plat.x + 2 || p.x >= plat.x + plat.w - 2;
      if (!plat.active || plat.state === 'falling' || plat.state === 'gone' || offEdge) { p.platform = null; if (offEdge) p.onGround = false; }
      else {
        const svx = p.vx, svy = p.vy;
        p.vx = plat.dx / dt; p.vy = 0;
        moveEntity(this.world, p, dt);
        p.vx = svx; p.vy = svy;
        p.y = plat.y - p.h; p.onGround = true;
      }
    }

    if (!(this.mp && p.dead)) p.update(dt, this);
    if (p.dead && !this.mp) return;
    this.footsteps(p, dt);
    const pbox = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };

    for (const e of this.enemies) {
      if (e.dead) continue;
      if (Math.abs(e.x - p.x) > 1200) continue;
      e.update(dt, this);
      if (!e.dead && p.phantomT > 0 && !p.phantomHits.has(e) && rectsOverlap(pbox, e)) { p.phantomHits.add(e); e.hurt(1.5 * p.st.dmg, p.dashDir, this); }   // Phantom Dash (was 3)
      if (!e.dead && p.pounceT > 0 && !p.pounceHits.has(e) && rectsOverlap(pbox, e)) { p.pounceHits.add(e); e.hurt(3 * p.st.dmg, p.facing, this); this.sparks(e.x + e.w / 2, e.y + e.h / 2, 10, 0); }   // Emma's POUNCE
      if (!e.dead && rectsOverlap(pbox, e)) {
        if (p.st.eatAll && !p.dead) this.eat(e);   // Rosie can eat anything!
        else p.hurt(this, e.contact, e.x + e.w / 2);
      }
    }
    this.enemies = this.enemies.filter((e) => !e.dead);

    for (const pad of this.pads) pad.update(dt, this);
    for (const d of this.droppers) if (Math.abs(d.x - p.x) < 1100) d.update(dt, this);
    for (const c of this.chasers) c.update(dt, this);
    for (const q of this.geysers) if (Math.abs(q.cx - p.x) < 1100) q.update(dt, this);
    for (const q of this.pendulums) if (Math.abs(q.ax - p.x) < 1100) q.update(dt, this);
    for (const f of this.firebars) f.update(dt, this);

    const A = this.def.arena;
    if (A && !this.bossStarted && !this.bossDefeated && p.x > A.triggerX) {
      this.bossStarted = true;
      if (A.chess) { this.startBoss(new ChessKing(0, 0, A)); this.bossTitleT = 3.4; }
      else if (A.mania) { Sfx.play('gate'); Sfx.startMusic('boss'); this.startManiaWave(); }
      else {
      const Cls = bossClass(A.boss);
      this.startBoss(new Cls(A.bossSpawn.x, A.bossSpawn.y, A));
      this.bossTitleT = 3.4;
      }
    }
    // Boss Mania: a short breather between waves, then the next bosses drop in
    if (this.maniaNext > 0 && (this.maniaNext -= dt) <= 0) this.startManiaWave();
    if (p.chompCd > 0) p.chompCd -= dt;
    for (const b of this.bossList()) {
      if (b.remote) { /* multiplayer: this boss is run on the other player's game */ }
      else if (this.mp && MP.isHost) MP.bossUpdate(b, dt, this);
      else b.update(dt, this);
      if (p.phantomT > 0 && !p.phantomHits.has(b) && rectsOverlap(pbox, b.hitbox())) { p.phantomHits.add(b); b.hurt(1.5 * p.st.dmg, this); }
      if (p.pounceT > 0 && !p.pounceHits.has(b) && rectsOverlap(pbox, b.hitbox())) { p.pounceHits.add(b); b.hurt(2.5 * p.st.dmg, this); }
      if (b.friendly) { if (!b.dead && !b.dying && b.state !== 'intro' && rectsOverlap(pbox, b.hitbox())) b.tag(this); }
      else if (p.st.eatBoss && !b.dead && !b.dying && b.state !== 'intro' && !p.dead && rectsOverlap(pbox, b.hitbox())) {   // ROSIE EATS BOSSES: a giant CHOMP instead of getting hurt
        if (!(p.chompCd > 0)) {
          p.chompCd = 1.6; b.hurt(Math.max(3, b.maxHp * 0.12), this); this.shake = Math.max(this.shake, 10); Sfx.play('bark');
          this.ring(p.x + p.w / 2, p.y + p.h / 2, '#ffc830', 70); this.toast(['CHOMP!', 'NOM NOM NOM!', 'Rosie takes a BITE!'][Math.floor(Math.random() * 3)], 1);
        }
        const away = p.x + p.w / 2 < b.x + b.w / 2 ? -1 : 1; p.vx = away * 520; p.vy = -380; p.ctrlLock = 0.25;   // bounce back after the bite
      }
      else if (!b.noTouch && !b.dead && !b.dying && b.state !== 'intro' && rectsOverlap(pbox, b.hitbox())) p.hurt(this, 1, b.x + b.w / 2);
    }
    if ((this.boss && this.boss.dead) || (this.boss2 && this.boss2.dead)) {
      const alive = this.bossList().filter((b) => !b.dead);
      this.boss = alive[0] || null; this.boss2 = alive[1] || null;
    }

    for (const pr of this.projectiles) {
      pr.update(dt, this);
      if (pr.dead || pr.cosmetic) continue;   // (cosmetic = the other player's shot, just for looks)
      if (pr.hostile) {
        if (p.st.eatAll && !p.dead && !pr.harmless && pr.type !== 'wave' && !pr.persist && rectsOverlap(pbox, pr)) { pr.dead = true; this.eat(pr); continue; }
        if (!pr.harmless && rectsOverlap(pbox, pr) && p.hurt(this, 1, pr.x + pr.w / 2) && pr.type !== 'wave' && !pr.persist) { pr.dead = true; if (pr.rizz) { p.charmT = 1.6; this.toast('RIZZED! 😍 (you move slow for a sec)', 1.4); this.burst(p.x + p.w / 2, p.y, 10, '#ff6aa8', 180); } }
      } else {
        for (const e of this.enemies) {
          if (!e.dead && !pr.hitSet.has(e) && rectsOverlap(pr, e)) { pr.hitSet.add(e); e.hurt(pr.dmg * p.st.dmg, Math.sign(pr.vx), this); }
        }
        for (const b of this.bossList()) if (!pr.hitSet.has(b) && rectsOverlap(pr, b.hitbox())) {
          pr.hitSet.add(b); b.hurt(pr.dmg * p.st.dmg, this); this.freeze = 0.04;
        }
        if (this.mp) MP.projHit(pr, this);
      }
    }
    this.projectiles = this.projectiles.filter((pr) => !pr.dead);

    for (const c of this.pickups) c.update(dt, this);
    this.pickups = this.pickups.filter((c) => !c.dead);
    for (const q of this.popups) { q.t -= dt; q.y -= 30 * dt; }
    this.popups = this.popups.filter((q) => q.t > 0);

    // checkpoints: touch the pad to save your spot (health does NOT refill)
    for (const c of this.checkpoints) {
      if (!c.lit && Math.abs(p.x + p.w / 2 - c.x) < 26 && Math.abs(p.y + p.h - c.y) < 40) {
        for (const o of this.checkpoints) if (o.n < c.n) o.lit = true;
        c.lit = true;
        Cutscene.checkpoint(this, c.n);
        this.checkpoint = { x: c.x - 10, y: c.y - 30 };
        p.shield = p.st.shield;
        Sfx.play('checkpoint'); QUESTS.track('checkpoint');
        this.burst(c.x, c.y - 30, 26, '#7dffb0', 220);
        this.toast(`Checkpoint ${c.n} / ${this.checkpoints.length}!`, 2);
        this.saveResume();
      }
    }

    // finish portal
    if (!this.completed && Math.abs(p.x + p.w / 2 - this.finish.x) < 26 && p.y + p.h > this.finish.y - 100 && p.y < this.finish.y) this.levelComplete();
    if (this.finishT > 0) {
      this.finishT -= dt;
      if (this.finishT <= 0) this.showVictory();
    }

    this.updateCamera(dt);
  },

  footsteps(p, dt) {
    if (p.onGround && Math.abs(p.vx) > 60 && p.dashT <= 0) {
      this.stepT = (this.stepT || 0) - dt;
      if (this.stepT <= 0) { Sfx.play('step'); this.stepT = 0.26; if (Math.random() < 0.5) this.dust(p.x + p.w / 2, p.y + p.h, 1); }
    } else this.stepT = 0.05;
  },

  landOnPlatforms(p) {
    if (p.vy < 0 || p.dropT > 0) return;
    for (const pl of this.platforms) {
      if (pl.state === 'gone' || pl.state === 'falling') continue;
      if (p.x + p.w <= pl.x + 2 || p.x >= pl.x + pl.w - 2) continue;
      const prevTop = pl.y - pl.dy;
      if (p.prevBottom <= Math.max(pl.y, prevTop) + 3 && p.y + p.h >= pl.y) {
        p.y = pl.y - p.h; p.vy = 0; p.onGround = true; p.platform = pl;
        pl.stoodOn(p);
        return;
      }
    }
  },

  updateParticles(dt) {
    for (const q of this.particles) {
      q.life -= dt; q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      const drag = q.type === 'smoke' ? 0.94 : 0.98; q.vx *= drag; if (q.type === 'smoke') q.vy *= drag;
      if (q.rot !== undefined) q.rot += q.vr * dt;
      if (q.type === 'shard' && q.y > q.floor) { q.y = q.floor; q.vy *= -0.3; q.vx *= 0.6; q.vr *= 0.6; }
    }
    this.particles = this.particles.filter((q) => q.life > 0);
    if (this.particles.length > 700) this.particles.splice(0, this.particles.length - 700);
    for (const a of this.afterimages) a.life -= dt;
    this.afterimages = this.afterimages.filter((a) => a.life > 0);
  },

  updateCamera(dt, snap = false) {
    const p = this.player;
    let tx = p.x + p.w / 2 - VIEW_W / 2 + p.facing * 60;
    let ty = p.y + p.h / 2 - VIEW_H / 2 - 30;
    if (this.bossLock && this.def.arena) { tx = this.def.arena.camX; ty = this.def.arena.camY; }
    const maxX = this.world.w * TILE - VIEW_W, maxY = this.world.h * TILE - VIEW_H;
    tx = clamp(tx, 0, maxX); ty = clamp(ty, 0, maxY);
    if (snap) { this.cam.x = tx; this.cam.y = ty; return; }
    this.cam.x += (tx - this.cam.x) * Math.min(1, dt * 6);
    this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 5);
  },

  // The map flyover (Levels 101–110). Press ↑ or Space to skip it.
  stepPreview(dt) {
    const P = this.preview;
    P.t += dt;
    const maxX = this.world.w * TILE - VIEW_W;
    const k = Math.min(1, Math.max(0, (P.t - 0.8) / (P.dur - 1.6)));
    const e = k * k * (3 - 2 * k);
    const cx = e * maxX;
    // follow the path's height so you see the jumps
    let sg = 30;
    for (const s of this.def.route || []) { if (s.sx * TILE <= cx + VIEW_W / 2) sg = s.sg; else break; }
    const ty = clamp(sg * TILE - VIEW_H / 2 - 20, 0, this.world.h * TILE - VIEW_H);
    this.cam.x = cx; this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 3);
    if (P.t >= P.dur || Input.pressed('jump')) {
      this.preview = null; this.titleT = 2.6;
      Sfx.play('gate'); this.toast('Lights out! Remember the way...', 2.6);
      this.updateCamera(1, true);
    }
  },
  // The darkness: everything is black except a tiny light around you (and faint glows on checkpoints).
  drawDarkness(ctx, cam) {
    if (!this.dark || this.preview || this.bossLock || this.bossDefeated) return;
    if (!this.darkCv) { this.darkCv = document.createElement('canvas'); this.darkCv.width = VIEW_W; this.darkCv.height = VIEW_H; }
    const c = this.darkCv.getContext('2d'), p = this.player;
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, VIEW_W, VIEW_H);
    c.fillStyle = 'rgba(0,0,2,0.985)'; c.fillRect(0, 0, VIEW_W, VIEW_H);
    c.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r1, r2, a = 1) => {
      const g = c.createRadialGradient(x, y, r1, x, y, r2); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r2, 0, Math.PI * 2); c.fill();
    };
    const flick = Math.sin(this.t * 9) * 3 + Math.sin(this.t * 23) * 2;
    if (!p.dead) hole(p.x + p.w / 2 - cam.x, p.y + p.h / 2 - cam.y, 55, 115 + flick);
    for (const cp of this.checkpoints) hole(cp.x - cam.x, cp.y - 20 - cam.y, 4, 34, 0.7);
    for (const e of this.enemies) if (!e.dead && Math.abs(e.x - cam.x - VIEW_W / 2) < VIEW_W) hole(e.x + e.w / 2 - cam.x, e.y + e.h / 2 - cam.y, 3, 26, 0.75); // you can see monsters' glowing eyes
    hole(this.finish.x - cam.x, this.finish.y - 50 - cam.y, 10, 80, 0.8);
    ctx.drawImage(this.darkCv, 0, 0);
  },

  /* ---------------- combat ---------------- */
  resolvePlayerAttack(p) {
    const box = p.attackBox();
    const dmg = 2 * p.st.dmg;
    let hit = false, hitAt = null;
    for (const e of this.enemies) {
      if (e.dead || p.hitSet.has(e) || !rectsOverlap(box, e)) continue;
      p.hitSet.add(e);
      e.hurt(dmg, p.attackDir === 'side' ? p.facing : 0, this);
      hit = true; hitAt = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
    }
    for (const b of this.bossList()) if (!b.dying && !p.hitSet.has(b) && rectsOverlap(box, b.hitbox())) {
      p.hitSet.add(b);
      if (b.hurt(dmg, this)) { hit = true; const hb = b.hitbox(); hitAt = { x: clamp(p.x + p.w / 2 + p.facing * 30, hb.x, hb.x + hb.w), y: clamp(p.y + p.h / 2, hb.y, hb.y + hb.h) }; }
    }
    if (this.mp) { const h = MP.slash(p, box, dmg, this); if (h) { hit = true; hitAt = h; } }   // 1v1: slash the other player
    for (const pr of this.projectiles) {
      if (pr.hostile && pr.breakable && !pr.dead && rectsOverlap(box, pr)) {
        pr.dead = true; hit = true;
        this.burst(pr.x + pr.w / 2, pr.y + pr.h / 2, 8, '#f2e2b0', 200);
      }
    }
    if (hit) {
      if (hitAt) {
        const dir = p.attackDir === 'up' ? -Math.PI / 2 : p.attackDir === 'down' ? Math.PI / 2 : (p.facing > 0 ? 0 : Math.PI);
        this.sparks(hitAt.x, hitAt.y, 10, dir);
        this.ring(hitAt.x, hitAt.y, 'rgba(255,255,255,0.9)', 22);
      }
      this.freeze = Math.max(this.freeze, 0.045);
      this.shake = Math.max(this.shake, 4);
      Sfx.play('hit');
      if (p.attackDir === 'down') this.pogo(p);
      else if (p.attackDir === 'side') { p.vx = -p.facing * 200; p.ctrlLock = 0.08; }
    }
    if (p.attackDir === 'down' && !p.pogoDone && this.world.hazardBoxes(box).some((s) => rectsOverlap(box, s))) {
      this.pogo(p);
      this.burst(p.x + p.w / 2, p.y + p.h + 20, 8, '#ffffff', 180);
    }
  },

  // Spin Slash: hits every monster (and the boss) within reach all around you, once per spin.
  resolveSpin(p) {
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2, R = 62, dmg = 3 * p.st.dmg;
    const near = (o) => { const nx = clamp(cx, o.x, o.x + o.w), ny = clamp(cy, o.y, o.y + o.h); return (nx - cx) ** 2 + (ny - cy) ** 2 < R * R; };
    for (const e of this.enemies) if (!e.dead && !p.spinHits.has(e) && near(e)) { p.spinHits.add(e); e.hurt(dmg, Math.sign(e.x - p.x) || 1, this); this.sparks(e.x + e.w / 2, e.y + e.h / 2, 8, Math.atan2(e.y - p.y, e.x - p.x)); }
    for (const b of this.bossList()) if (!b.dying && !p.spinHits.has(b) && near(b.hitbox())) { p.spinHits.add(b); if (b.hurt(dmg, this)) { this.sparks(cx + p.facing * 40, cy, 12, 0); this.freeze = 0.05; } }
    for (const pr of this.projectiles) if (pr.hostile && pr.breakable && !pr.dead && near(pr)) { pr.dead = true; this.burst(pr.x + pr.w / 2, pr.y + pr.h / 2, 6, '#ffffff', 160); }
    if (this.mp) MP.spin(p, this);
  },

  pogo(p) {
    if (p.pogoDone) return;
    p.pogoDone = true;
    p.vy = -PHYS.POGO * p.st.pogo; p.canDash = true; p.jumping = false; p.airJumps = 1 + p.st.airJumps;
    Sfx.play('pogo');
  },

  eat(o) {   // Rosie gobbles it up
    const x = o.x + o.w / 2, y = o.y + o.h / 2;
    if (o.hurt && !o.dead) o.hurt(9999, 0, this);
    o.dead = true;
    this.burst(x, y, 10, '#f0c060', 180); Sfx.play('pogo');
    if ((this.eatToastT || 0) < this.time) { this.eatToastT = this.time + 4; this.toast(['CHOMP!', 'Yum!', 'Gulp!', 'Nom nom!'][Math.floor(Math.random() * 4)], 0.8); }
  },
  killEnemy(e) {
    e.dead = true;
    QUESTS.track('kill'); this.stats.kills = (this.stats.kills || 0) + 1;
    Sfx.play('kill');
    // the monster shatters into pieces, with a puff of ash and a shock ring
    const col = e.skin ? (e.skin.shell || e.skin.body || e.skin.skull)[1] : (ENEMY_COLORS[e.constructor.name] || (e instanceof ScreamingOlive ? '#6a8a2a' : e instanceof CreepyClown ? '#9a5aff' : e instanceof GasGhost ? '#c8e8c0' : e instanceof ChessSoldier ? (e.white ? '#e8e4dc' : '#2a2a32') : '#a99cc8'));
    this.shatter(e.x + e.w / 2, e.y + e.h / 2, col, 9, e.y + e.h);
    this.smoke(e.x + e.w / 2, e.y + e.h / 2, 7, 'rgba(60,50,80,0.5)');
    this.ring(e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 34);
    for (let i = 0; i < (e.shards ?? 3); i++) this.pickups.push(new Shard(e.x + e.w / 2, e.y, { drop: true }));
  },

  // Shards are collected in levels (and dropped by monsters). They buy heads in the shop.
  collectShard(s) {
    let val = (s.small ? s.value * this.player.st.shardMul : s.value) * this.player.st.cash;
    val *= 2;   // tokens: every token pickup is worth 2x (was 3x: too much)   // Pie Phantom: small shards worth 2; Cash: all shards x1.5
    this.shardCarry = (this.shardCarry || 0) + val; val = Math.floor(this.shardCarry + 1e-9); this.shardCarry -= val;   // only whole shards (the leftover half is kept for the next one)
    if (this.def.custom) val = 0;   // MY LEVELS: tokens are just for fun (no free tokens from homemade levels)
    Save.data.shards += val;
    Save.data.shardsEarned = (Save.data.shardsEarned || 0) + val;
    if (val > 0) QUESTS.track('tokens', val);
    this.stats.shards += s.value;
    if (s.id !== undefined) this.taken.push(s.id);
    if (s.big) { Sfx.play('bigshard'); this.popups.push({ x: s.x + s.w / 2, y: s.y - 6, t: 1, text: '+5 tokens' }); this.burst(s.x + s.w / 2, s.y + s.h / 2, 14, '#ffc830', 200); }
    else if (this.time - this.lastShardSfx > 0.05) { Sfx.play('shard'); this.lastShardSfx = this.time; }
    this.saveResume();
  },

  // Obby death: quick flash, then back to the last checkpoint. Health is infinite; only deaths are counted.
  playerDied() {
    if (this.mp) { MP.localDied(this); return; }
    const p = this.player;
    if (p.dead || this.completed) return;
    p.dead = true;
    this.stats.deaths++;
    this.deathT = 0.75;
    this.saveResume();
    Sfx.play('die');
    this.shake = 8; this.flashRed = 0.3;
    this.shatter(p.x + p.w / 2, p.y + p.h / 2, headById(p.head).accent, 8, p.y + p.h);
    this.shatter(p.x + p.w / 2, p.y + p.h / 2, '#2c2640', 8, p.y + p.h);
    this.smoke(p.x + p.w / 2, p.y + p.h / 2, 8);
    this.ring(p.x + p.w / 2, p.y + p.h / 2, headById(p.head).accent, 40);
  },

  respawn() {
    this.player = new Player(this.checkpoint.x, this.checkpoint.y, Save.data.equipped);
    this.player.invuln = 1;
    this.projectiles = [];
    for (const pl of this.platforms) if (pl.kind === 'crumble') { pl.state = 'solid'; pl.y = pl.y0; pl.shakeX = 0; }
    for (const d of this.droppers) d.reset();
    for (const c of this.chasers) if (c.state !== 'done') c.reset();
    if (this.boss && !this.bossDefeated) { this.boss = null; this.bossLock = false; this.world.gateClosed = false; Sfx.stopMusic(); }
    this.boss2 = null; this.maniaNext = 0; this.enemies = this.enemies.filter((e) => !e.summoned);   // Boss Mania: dying restarts the wave you were on (not the whole thing)
    if (this.def.arena && this.def.arena.mania && !this.bossDefeated) { this.bossLock = false; this.world.gateClosed = false; Sfx.stopMusic(); }
    if (!this.bossDefeated) this.bossStarted = false;
    this.updateCamera(1, true);
  },

  levelComplete() {
    this.completed = true;
    const p = this.player;
    p.invuln = 99;
    Sfx.play('victory');
    this.burst(this.finish.x, this.finish.y - 60, 60, '#c070ff', 420);
    this.burst(this.finish.x, this.finish.y - 60, 30, '#ffd84d', 320);
    this.toast('LEVEL COMPLETE!', 3);
    if (this.def.custom) { Save.data.resume = null; this.finishT = 1.8; return; }   // a homemade level: no unlocks or records
    try { Progress.addXP((this.def.arena ? 250 : 100) + (this.stats.shards || 0), 'level'); } catch (e) { /* */ }
    {   // MORE TOKENS: a token bonus for beating a level (big the first time, smaller on replays)
      const first = !Save.data.levels[this.key], n = Math.min(this.def.diffN || this.def.number || 1, 140), bonus = first ? 50 + n * 3 + (this.def.arena ? 100 : 0) : 10 + (this.def.arena ? 20 : 0);   // (lowered: it was too much)
      Save.data.shards += bonus; Save.data.shardsEarned = (Save.data.shardsEarned || 0) + bonus; this.levelBonus = bonus;
      setTimeout(() => { try { this.toast(`+${bonus} TOKENS for beating the level!`, 3); } catch (e) {} }, 900);
    }   // XP: beating a level (+ every token you grabbed)
    // new attacks unlock every 20 levels (Level 20, 40, ...)
    // ...but ONLY if you beat every level before this one too (no skipping ahead with a code)
    this.wasBeaten = !!Save.data.levels[this.key];
    Save.data.levels[this.key] = true;
    Save.data.attacks3 = Save.data.attacks3 || {};
    const atk = ATTACKS.find((a) => !a.secret && a.level === this.def.number && !Save.data.unlocks[a.id]);
    this.newUnlock = null;
    if (atk && chainBeaten(atk.level)) { this.newUnlock = atk; Save.data.unlocks[atk.id] = true; Save.data.attacks3[atk.id] = true; }
    else if (atk) this.toast(`No ${atk.name} yet! Beat EVERY level before ${atk.level} first (start with Level ${firstMissingLevel(atk.level)}).`, 5);
    const best = Save.data.best[this.key];
    this.newRecord = !best || this.stats.time < best;
    this.prevBest = best;
    if (this.newRecord) Save.data.best[this.key] = this.stats.time;
    Save.data.shardBest = Save.data.shardBest || {};
    Save.data.shardBest[this.key] = Math.max(Save.data.shardBest[this.key] || 0, this.stats.shards);
    Save.data.resume = null;
    // quests
    QUESTS.track('level');
    if (this.stats.deaths === 0) { QUESTS.track('nodeath'); QUESTS.track('streak'); } else QUESTS.resetKind('streak');
    if (this.stats.time < 75) QUESTS.track('fast');
    if (this.bossDefeated) { QUESTS.track('boss'); if (this.stats.deaths === 0) QUESTS.track('bossnodeath'); }
    if (this.shardTotal > 0 && this.stats.shards >= this.shardTotal) QUESTS.track('alltokens');
    if (!this.wasBeaten) QUESTS.track('newlevel');
    if ((this.stats.kills || 0) >= 15) QUESTS.track('killrun');
    QUESTS.track('headvariety', 1, Save.data.equipped);
    Save.write();
    this.finishT = 1.8;
  },

  showVictory() {
    if (this.def.custom) { this.state = 'menu'; Sfx.stopMusic(); const st = this.stats; setTimeout(() => { this.world = null; Art.applyTheme(themeForLevel(1)); this.menuDummy = this.makeDummy(Save.data.equipped); Maker.won(st); }, 0); return; }
    this.state = 'victory';
    UI.showVictory(this.stats, this.newUnlock, Save.data.best[this.key], this.newRecord);
  },

  // ---- boss support (bosses appear every 10–20 levels; Level 1 has none) ----
  bossList() { const L = []; if (this.boss) L.push(this.boss); if (this.boss2) L.push(this.boss2); return L; },
  // Ben's Boss Mania: wave after wave of bosses (sometimes two at once), then COOPA CHOOPA.
  startManiaWave() {
    const WAVES = this.maniaWaves(), H0 = HOLIDAY[this.def.number] || {};
    const A = this.def.arena, w = this.maniaWave, ids = WAVES[w], last = w === WAVES.length - 1;
    const spots = ids.length > 1 ? [(A.gateX + 21) * TILE, (A.gateX + 6) * TILE] : [A.bossSpawn.x];
    const made = ids.map((id, i) => {
      const b = this.toughen(new (bossClass(id))(spots[i], A.bossSpawn.y - i * 40, A));
      if (!last) b.maxHp = b.hp = Math.round(b.maxHp * (ids.length > 1 ? 0.45 : 0.6));   // shorter fights, so the whole run is not too long
      if (i === 1) b.timer += 1.2;                                                         // the second boss waits a moment before attacking
      return b;
    });
    this.boss = made[0]; this.boss2 = made[1] || null;
    this.bossLock = true; this.world.gateClosed = true; this.projectiles = [];
    this.maniaTitle = made.map((b) => b.name).join('  +  ');
    this.maniaSub = last ? (H0.finalTitle || 'FINAL BOSS') : `Wave ${w + 1} of ${WAVES.length}` + (ids.length > 1 ? ' · TWO AT ONCE!' : '');
    this.bossTitleT = 3.4;
    const tune = (made.find((b) => b.music) || {}).music || 'boss';   // Edit God brings his own epic music
    if (Sfx.musicName !== tune) { Sfx.stopMusic(); Sfx.startMusic(tune); }
    if (last) { Sfx.play('roar'); this.shake = 14; }
  },
  maniaWaves() { const H = HOLIDAY[this.def.number]; return (H && H.waves) || MANIA_WAVES; },
  // every boss gets more health (+50%)
  toughen(b) { if (b && b.maxHp > 1) b.maxHp = b.hp = Math.round(b.maxHp * BOSS_HP_BOOST); return b; },
  startBoss(boss) {
    this.boss = this.toughen(boss);
    this.bossLock = true;
    this.world.gateClosed = true;
    Sfx.play('gate');
    Sfx.stopMusic(); Sfx.startMusic(this.boss.music || 'boss');   // Edit God brings his own music
    Cutscene.bossStart(this);
  },
  spawnShockwaves(b) {
    const y = b.y + b.h - 26, cx = b.x + b.w / 2, sp = b.phase === 2 ? 420 : 340, ty = b.waveType || 'wave';
    for (const [ox, v] of [[-53, -sp], [27, sp]]) { const pr = new Projectile(ty, cx + ox, y, v, 0); pr.skin = b.waveSkin; this.projectiles.push(pr); }
  },
  spawnDebris(n) {
    const A = this.def.arena;
    for (let i = 0; i < n; i++) {
      const d = new Projectile('debris', rand(A.x1 + 20, A.x2 - 40), A.ceilY + 2, 0, 0);
      d.warn = 0.6 + i * 0.12; d.skin = this.boss ? this.boss.debrisSkin : null;
      this.projectiles.push(d);
    }
  },
  // Secret code only: jump right to the boss gate of this level (if it has a boss).
  teleportToBoss() {
    const A = this.def && this.def.arena;
    if (!Save.data.devUnlock || !A || this.bossStarted || this.bossDefeated || this.completed) return;
    for (const c of this.chasers) { c.state = 'done'; c.alpha = 0; }
    const x = (A.gateX - 3) * TILE, y = A.floorY;
    this.checkpoint = { x, y: y - 40 };
    for (const c of this.checkpoints) c.lit = true;
    const p = this.player;
    p.dead = false; p.x = x; p.y = y - p.h - 1; p.vx = p.vy = 0; p.invuln = 1; p.platform = null;
    this.projectiles = [];
    this.updateCamera(1, true);
    Sfx.play('bolt'); this.toast('Teleported to the boss!', 1.6);
    if (document.activeElement) document.activeElement.blur();
  },

  // Level 90: the fight is a real game of chess. You must checkmate the King to open the exit.
  startChess() {
    this.state = 'chess';
    ChessUI.open(() => this.chessWon());
  },
  chessWon() {
    UI.show(null); this.state = 'playing'; this.last = performance.now();
    if (document.activeElement) document.activeElement.blur();
    const b = this.boss;
    this.bossDefeated = true; this.bossLock = false; this.world.gateClosed = false; this.world.exitOpen = true; this.projectiles = [];
    this.toast('CHECKMATE! THE LIVING BOARD HAS FALLEN!', 3.5);
    this.shake = 16; Sfx.stopMusic(); Sfx.play('victory');
    if (b) { for (let i = 0; i < 4; i++) this.pickups.push(new Shard(b.x + b.w / 2, b.floor - 120, { drop: true, big: i < 1 })); this.smoke(b.x + b.w / 2, b.floor - 100, 30); }
    this.boss = null;
  },
  onBossDefeated(b) {
    if (this.mp) { MP.bossDefeated(b); return; }
    const A = this.def.arena;
    this.enemies = this.enemies.filter((e) => !e.summoned);   // monsters and pups a boss called in go away
    if (A && A.mania && this.maniaWave < this.maniaWaves().length - 1) {
      const other = this.bossList().find((o) => o !== b && !o.dead);
      this.shake = 10; Sfx.play('kill');
      if (other) { this.toast(`${b.name} HAS FALLEN! One more!`, 2.2); return; }
      this.maniaWave++; this.maniaNext = 2.6; this.projectiles = [];
      this.toast(`WAVE CLEARED! ${this.maniaWaves().length - this.maniaWave} to go...`, 2.4);
      if (!this.noShards) this.pickups.push(new Shard(b.x + b.w / 2, b.y + 30, { drop: true }));
      return;
    }
    this.bossDefeated = true;
    Cutscene.bossDown(this);
    this.bossLock = false; this.world.gateClosed = false; this.world.exitOpen = true; this.projectiles = [];
    const H0 = HOLIDAY[this.def.number];
    if (A && A.mania && H0) {
      this.toast(H0.winToast || 'BOSS MANIA BEATEN! COOPA CHOOPA HAS FALLEN!', 3.5);
      Save.data.holiday = Save.data.holiday || {};
      if (!Save.data.holiday[H0.id]) { Save.data.holiday[H0.id] = true; Save.data.shards += H0.reward; Save.data.shardsEarned = (Save.data.shardsEarned || 0) + H0.reward; this.toast(`Champion prize: +${H0.reward} tokens!`, 3.5); Save.write(); }
    } else if (b.friendly && H0) {
      this.toast('FUN METER FULL! You won! Happy Thanksgiving!', 3.5);
      Save.data.holiday = Save.data.holiday || {};
      if (!Save.data.holiday[H0.id]) { Save.data.holiday[H0.id] = true; Save.data.shards += H0.reward; Save.data.shardsEarned = (Save.data.shardsEarned || 0) + H0.reward; this.toast(`Holiday gift: +${H0.reward} tokens!`, 3.5); Save.write(); }
    } else this.toast(`${b.name} HAS FALLEN!`, 3);
    this.shake = 12;
    Sfx.stopMusic(); Sfx.play('victory');
    if (!this.noShards) for (let i = 0; i < 4; i++) this.pickups.push(new Shard(b.x + b.w / 2, b.y + 30, { drop: true, big: i < 1 }));   // bosses drop a few
  },

  // ---- effects ----
  burst(x, y, n, color, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = Math.random() * speed;
      const q = makeParticle(x, y, Math.cos(a) * s, Math.sin(a) * s - speed * 0.2, rand(0.3, 0.8), color, rand(1.5, 3.5));
      if (i % 3 === 0) q.type = 'spark';
      this.particles.push(q);
    }
  },
  sparks(x, y, n, dir, color = '#fff6d0') {
    for (let i = 0; i < n; i++) {
      const a = dir + rand(-0.9, 0.9), s = rand(180, 520);
      const q = makeParticle(x, y, Math.cos(a) * s, Math.sin(a) * s, rand(0.12, 0.3), color, rand(1, 2), 500);
      q.type = 'spark'; this.particles.push(q);
    }
  },
  ring(x, y, color, r = 30) { const q = makeParticle(x, y, 0, 0, 0.22, color, r, 0); q.type = 'ring'; this.particles.push(q); },
  smoke(x, y, n, color = 'rgba(110,95,130,0.45)') {
    for (let i = 0; i < n; i++) { const q = makeParticle(x + rand(-6, 6), y + rand(-4, 4), rand(-60, 60), rand(-70, -10), rand(0.5, 0.9), color, rand(4, 8), -20); q.type = 'smoke'; this.particles.push(q); }
  },
  shatter(x, y, color, n, floorY) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = rand(120, 340);
      const q = makeParticle(x, y, Math.cos(a) * s, Math.sin(a) * s - 180, rand(0.6, 1.0), color, rand(3, 6), 1300);
      q.type = 'shard'; q.rot = Math.random() * 6; q.vr = rand(-14, 14); q.floor = floorY - 2; this.particles.push(q);
    }
  },
  dust(x, y, n) {
    for (let i = 0; i < n; i++) {
      const q = makeParticle(x + rand(-8, 8), y - 2, rand(-80, 80), rand(-50, -10), rand(0.3, 0.55), THEME && THEME.snow ? 'rgba(230,245,255,0.55)' : 'rgba(120,105,140,0.5)', rand(3, 6), 60);
      q.type = 'smoke'; this.particles.push(q);
    }
  },
  toast(text, dur = 2.5) {
    if (this.toasts.some((m) => m.text === text)) return;
    this.toasts.push({ text, t: dur, max: dur });
  },

  /* ---------------- rendering ---------------- */
  render(dt) {
    const ctx = this.ctx;
    ctx.setTransform(this.k, 0, 0, this.k, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if (!this.world) { this.renderMenuScene(ctx, dt); return; }

    const sx = this.shake > 0 ? rand(-this.shake, this.shake) * 0.6 : 0;
    const sy = this.shake > 0 ? rand(-this.shake, this.shake) * 0.6 : 0;
    const cam = { x: this.cam.x + sx, y: this.cam.y + sy };
    const t = this.t;
    const p = this.player;

    drawBackground(ctx, cam.x, cam.y, t);

    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    const onScreen = (x, pad = 200) => x > cam.x - pad && x < cam.x + VIEW_W + pad;
    if (this.def.arena) drawArenaBackdrop(ctx, this.def.arena, t);
    for (const d of this.def.decor) if (onScreen(d.x * TILE)) drawDecor(ctx, d, t);
    for (const s of this.def.signs) if (onScreen(s.x * TILE)) drawSignPost(ctx, s);
    for (const c of this.checkpoints) if (onScreen(c.x)) drawCheckpoint(ctx, c, t);
    if (onScreen(this.finish.x)) drawPortal(ctx, this.finish, t);
    this.world.draw(ctx, cam, t, this.k);
    for (const pl of this.platforms) if (onScreen(pl.x)) pl.draw(ctx, t);
    for (const pad of this.pads) if (onScreen(pad.x)) pad.draw(ctx, t);
    for (const c of this.pickups) if (onScreen(c.x, 40)) c.draw(ctx, t);
    for (const e of this.enemies) if (onScreen(e.x)) e.draw(ctx, t);
    for (const b of this.bossList()) {
      if (b.hidden && b.portX !== undefined) { // the red mark where a teleporting boss will slam down
        ctx.strokeStyle = `rgba(255,40,30,${0.5 + Math.sin(t * 30) * 0.4})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(b.portX, this.def.arena.floorY - 3, 46, 8, 0, 0, Math.PI * 2); ctx.stroke();
      }
      if (!b.hidden) { ctx.save(); ctx.globalAlpha = b.fade === undefined ? 1 : Math.max(0.05, b.fade); b.draw(ctx, t); ctx.restore(); }
    }
    for (const a of this.afterimages) drawPlayer(ctx, Object.assign({}, p, a, { ghost: a.life * 1.2, attackT: 0, invuln: 0, flipT: 0 }), t);
    for (const d of this.droppers) if (onScreen(d.x)) d.draw(ctx, t);
    for (const q of this.geysers) if (onScreen(q.cx)) q.draw(ctx, t, this.time);
    for (const q of this.pendulums) if (onScreen(q.ax)) q.draw(ctx, t, this.time);
    drawPlayer(ctx, p, t);
    if (this.mp) MP.drawWorld(ctx, t);
    for (const c of this.chasers) c.draw(ctx, t);
    for (const f of this.firebars) if (onScreen(f.cx)) f.draw(ctx, t);
    for (const pr of this.projectiles) pr.draw(ctx, t);
    drawParticles(ctx, this.particles);
    ctx.restore();

    drawLighting(ctx, this.collectLights(cam), cam, THEME.ambient);
    this.drawDarkness(ctx, cam);

    // sign bubbles stay readable above the darkness
    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    for (const s of this.def.signs) {
      const sx2 = s.x * TILE + 16, sy2 = (s.y + 1) * TILE;
      if (Math.abs(p.x + p.w / 2 - sx2) < 70 && Math.abs(p.y + p.h - sy2) < 90) drawBubble(ctx, sx2, sy2 - 56, s.text, cam.x, cam.x + VIEW_W);
    }
    ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const q of this.popups) {
      ctx.globalAlpha = Math.min(1, q.t * 2);
      setGlow(ctx, '#5ae0ff', 8); ctx.fillStyle = '#d8fbff'; ctx.fillText(q.text, q.x, q.y); clearGlow(ctx);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    drawLeaves(ctx, dt, t);
    drawVignette(ctx);
    if (this.flashRed > 0) { ctx.fillStyle = `rgba(160,0,30,${this.flashRed * 0.6})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }

    this.drawHUD(ctx);
    this.drawOverlays(ctx);
    if (this.def && this.def.heist && !this.mp) Heist.hud(ctx, this);
    Cutscene.draw(ctx, performance.now() / 1000);
    if (this.preview) {
      const left = Math.max(0, Math.ceil(this.preview.dur - this.preview.t));
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; Draw.rr(ctx, VIEW_W / 2 - 230, 70, 460, 74, 14); ctx.fill();
      setGlow(ctx, '#9ab0ff', 14); ctx.fillStyle = '#e8ecff'; ctx.font = '38px Creepster, Nunito, cursive';
      ctx.fillText(`MEMORIZE THE MAP!  ${left}`, VIEW_W / 2, 100); clearGlow(ctx);
      ctx.fillStyle = '#b8c0e8'; ctx.font = '700 14px Nunito, sans-serif';
      ctx.fillText('The lights go out soon. Press ↑ or Space when you are ready.', VIEW_W / 2, 130);
      // progress along the level
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(VIEW_W / 2 - 200, VIEW_H - 40, 400, 6);
      ctx.fillStyle = '#9ab0ff'; ctx.fillRect(VIEW_W / 2 - 200, VIEW_H - 40, 400 * Math.min(1, this.preview.t / this.preview.dur), 6);
    }
  },

  collectLights(cam) {
    const L = [];
    const p = this.player;
    const inView = (x, y, r) => x > cam.x - r && x < cam.x + VIEW_W + r && y > cam.y - r && y < cam.y + VIEW_H + r;
    if (!p.dead) L.push({ x: p.x + p.w / 2, y: p.y + 4, r: 240 * p.st.light, i: 0.95, c: p.head === 'wick' ? 'rgba(255,170,60,0.22)' : 'rgba(255,220,180,0.06)' });
    L.push({ x: cam.x + THEME.moonX - (cam.x * 0.02) % 300, y: cam.y + THEME.moonY, r: 380, i: 0.5 });
    for (const c of this.checkpoints) if (inView(c.x, c.y, 200)) L.push({ x: c.x, y: c.y - 40, r: c.lit ? 200 : 90, i: c.lit ? 0.9 : 0.4, c: c.lit ? 'rgba(80,255,150,0.18)' : null });
    if (inView(this.finish.x, this.finish.y, 300)) L.push({ x: this.finish.x, y: this.finish.y - 60, r: 320, i: 1, c: 'rgba(190,90,255,0.35)' });
    for (const d of this.def.decor) if (d.type === 'shroom') { const x = d.x * TILE + 16, y = (d.y + 1) * TILE - 8; if (inView(x, y, 120)) L.push({ x, y, r: 110, i: 0.7, c: 'rgba(80,255,200,0.16)' }); }
    for (const f of this.firebars) if (inView(f.cx, f.cy, 200)) L.push({ x: f.cx, y: f.cy, r: 190, i: 0.9, c: THEME.snow ? 'rgba(60,170,255,0.3)' : 'rgba(255,110,20,0.3)' });
    for (const q of this.geysers) { const st = q.stateAt(this.time); if (st.s !== 'idle' && inView(q.cx, q.base, 200)) L.push({ x: q.cx, y: q.base - (st.s === 'erupt' ? 70 : 10), r: st.s === 'erupt' ? 200 : 80, i: 0.8, c: 'rgba(140,255,60,0.22)' }); }
    for (const d of this.droppers) if (d.style === 'chandelier' && d.state !== 'gone' && inView(d.x, d.y, 160)) L.push({ x: d.x + 10, y: d.y + d.h - 16, r: 150, i: 0.8, c: 'rgba(255,170,60,0.2)' });
    for (const c of this.chasers) if (c.state === 'chase' && c.style === 'ghost') L.push({ x: c.front - 80, y: c.floor - 160, r: 320, i: 0.9, c: 'rgba(180,210,255,0.22)' });
    for (const c of this.chasers) if (c.state === 'chase' && (c.style === 'fire' || c.style === 'void')) L.push({ x: c.front - 40, y: c.floor - 120, r: 360, i: 0.9, c: c.style === 'fire' ? 'rgba(255,100,20,0.3)' : 'rgba(160,60,255,0.2)' });
    for (const pad of this.pads) if (inView(pad.x, pad.y, 120)) L.push({ x: pad.x + 14, y: pad.y - 10, r: 100, i: 0.7, c: 'rgba(255,150,40,0.2)' });
    for (const lt of this.world.lavaTiles) {
      if (lt.tx % 2) continue;
      const x = lt.tx * TILE + 16, y = lt.ty * TILE;
      if (inView(x, y, 160)) L.push({ x, y, r: 150, i: 0.8, c: THEME.snow ? 'rgba(80,200,255,0.16)' : 'rgba(255,90,10,0.18)' });
    }
    for (const c of this.pickups) if (inView(c.x, c.y, 60)) L.push({ x: c.x + c.w / 2, y: c.y + c.h / 2, r: c.big ? 90 : 46, i: 0.6, c: c.big ? 'rgba(190,100,255,0.25)' : null });
    for (const pr of this.projectiles) if (pr.type === 'wisp' || pr.type === 'wave') L.push({ x: pr.x + pr.w / 2, y: pr.y + pr.h / 2, r: 130, i: 0.9, c: pr.type === 'wisp' ? 'rgba(80,230,255,0.3)' : 'rgba(255,110,20,0.3)' });
    if (this.boss) L.push({ x: this.boss.x + this.boss.w / 2, y: this.boss.y + 40, r: 280, i: 0.85, c: THEME.snow ? 'rgba(80,200,255,0.2)' : 'rgba(120,220,255,0.15)' });
    if (this.def.arena && inView(this.def.arena.x1 + 450, this.def.arena.floorY - 200, 600)) L.push({ x: this.def.arena.x1 + 450, y: this.def.arena.floorY - 220, r: 520, i: 0.55 });
    return L;
  },

  drawHUD(ctx) {
    if (this.mp) { MP.drawHUD(ctx); return; }
    const p = this.player;
    // shards (top-left): total you own, and how many you've grabbed in this level
    ctx.fillStyle = 'rgba(8,5,16,0.55)'; Draw.rr(ctx, 14, 14, 110, 34, 10); ctx.fill();
    drawShardIcon(ctx, 31, 31, this.t);
    ctx.font = '900 18px Nunito, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e8ecf8'; ctx.fillText(Save.data.shards, 46, 32);
    if (p.st.pounce) {   // Emma's bark meter
      const L = p.barkLoad || 0, full = L >= BARK_LOAD;
      const mx = VIEW_W / 2 - 70, my = 46;   // under the level label, away from the pause buttons
      ctx.fillStyle = 'rgba(8,5,16,0.55)'; Draw.rr(ctx, mx, my, 140, 30, 9); ctx.fill();
      ctx.font = '700 12px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = full ? '#ffc830' : L > 0 ? '#e0c890' : '#c8b8a0';
      ctx.fillText(full ? 'POUNCE ready! [V]' : L > 0 ? `Bark loading... ${Math.ceil(BARK_LOAD - L)}s` : 'Press V to load Bark', mx + 70, my + 11);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; Draw.rr(ctx, mx + 10, my + 20, 120, 5, 2.5); ctx.fill();
      ctx.fillStyle = full ? '#ffc830' : '#b08a50'; Draw.rr(ctx, mx + 10, my + 20, Math.max(5, 120 * L / BARK_LOAD), 5, 2.5); ctx.fill();
      ctx.textAlign = 'left';
    } else if (p.st.pkAtk) {   // Pocket Monster attack
      const ready = (p.pkCd || 0) <= 0, nm = { leaf: 'Leaf Spin', bubble: 'Bubble Blast', rock: 'Rock Toss', fire: 'Fire Blast', zap: 'Thunder Strike', ice: 'Ice Shards', star: 'Meteor Shower' }[p.st.pkAtk];
      ctx.font = '700 12px Nunito, sans-serif'; ctx.fillStyle = ready ? '#ffe070' : '#8a7a50';
      ctx.fillText(ready ? `${nm} ready [V]` : `${nm} recharging...`, 18, 62);
    } else if (Save.data.unlocks.wisp) {
      const ready = p.boltCd <= 0;
      ctx.font = '700 12px Nunito, sans-serif'; ctx.fillStyle = ready ? '#9ff4ff' : '#5a7a80';
      ctx.fillText(ready ? 'Wisp Bolt ready [V]' : 'Wisp Bolt recharging...', 18, 62);
    }

    // level + checkpoint label (top-center)
    const lit = this.checkpoints.filter((c) => c.lit).length;
    ctx.font = '700 12px Nunito, sans-serif'; ctx.textAlign = 'center';
    const label = this.def.custom ? `MY LEVEL: ${this.def.levelName}   ·   Checkpoint ${lit} / ${this.checkpoints.length}   ·   Tokens ${this.stats.shards} / ${this.shardTotal}` : this.def.holiday ? `${this.def.title}   ·   Tokens ${this.stats.shards} / ${this.shardTotal}` : `${this.def.sudie ? 'Sudie ' + this.def.sudie : this.def.pibble ? 'Pibble ' + this.def.pibble : this.def.heist ? 'Palm Bay ' + this.def.heist : this.def.douglas ? 'Bonus Boss: Miss Douglas' : this.def.camp ? this.def.camp.name + ' ' + this.def.camp.i : 'Level ' + this.def.number}   ·   Checkpoint ${lit} / ${this.checkpoints.length}   ·   Tokens ${this.stats.shards} / ${this.shardTotal}`;
    const lw = ctx.measureText(label).width + 24;
    ctx.fillStyle = 'rgba(8,5,16,0.55)'; Draw.rr(ctx, VIEW_W / 2 - lw / 2, 14, lw, 26, 9); ctx.fill();
    ctx.fillStyle = '#d8ccf0'; ctx.fillText(label, VIEW_W / 2, 28);

    // deaths, time and best time (top-right)
    const best = Save.data.best[this.key];
    const rw = 132, rx = VIEW_W - rw - 14;
    ctx.fillStyle = 'rgba(8,5,16,0.55)'; Draw.rr(ctx, rx, 14, rw, 62, 10); ctx.fill();
    ctx.save(); ctx.translate(rx + 16, 30); ctx.scale(0.55, 0.55); drawHead(ctx, 'bonesy', this.t, { glow: false }); ctx.restore();
    ctx.textAlign = 'left'; ctx.font = '900 14px Nunito, sans-serif'; ctx.fillStyle = '#f0e8ff';
    ctx.fillText(`${this.stats.deaths}`, rx + 30, 31);
    ctx.font = '700 10px Nunito, sans-serif'; ctx.fillStyle = '#a99cc8';
    ctx.fillText(this.stats.deaths === 1 ? 'death' : 'deaths', rx + 32 + ctx.measureText(String(this.stats.deaths)).width * 1.4, 32);
    ctx.textAlign = 'right'; ctx.font = '900 14px Nunito, sans-serif'; ctx.fillStyle = '#fff2dc';
    ctx.fillText(fmtTime(this.stats.time, true), rx + rw - 10, 31);
    ctx.font = '700 11px Nunito, sans-serif'; ctx.fillStyle = '#e8a0a0'; ctx.textAlign = 'left';
    ctx.fillText('Best', rx + 10, 58);
    ctx.textAlign = 'right'; ctx.fillStyle = best ? '#e8e0cc' : '#6a6080';
    ctx.fillText(best ? fmtTime(best, true) : '--:--.-', rx + rw - 10, 58);
  },

  drawOverlays(ctx) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const bars = this.bossList().filter((b) => (b.state !== 'intro' || b.landedIntro) && !b.dead);
    bars.forEach((b, i) => {
      const w = bars.length > 1 ? 380 : 520, x = bars.length > 1 ? (i === 0 ? VIEW_W / 2 + 20 : VIEW_W / 2 - 20 - w) : (VIEW_W - w) / 2, y = VIEW_H - 40;
      ctx.fillStyle = 'rgba(8,5,16,0.85)'; Draw.rr(ctx, x - 4, y - 4, w + 8, 18, 6); ctx.fill();
      ctx.fillStyle = '#2a0810'; ctx.fillRect(x, y, w, 10);
      const k = b.friendly ? 1 - b.hp / b.maxHp : b.hp / b.maxHp;   // friendly bosses fill a FUN METER instead
      ctx.fillStyle = b.friendly ? '#ffb030' : b.phase === 2 ? '#ff2a3a' : '#c8102e';
      ctx.fillRect(x, y, w * k, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, w * k, 3);
      ctx.fillStyle = '#e8e0cc'; ctx.font = '22px Creepster, Nunito, cursive';
      ctx.fillText(b.friendly ? `${b.name}  ·  FUN METER` : b.name, x + w / 2, y - 16);
      if (b.friendly && b.sad > 0) { // the SAD METER shows up next to the fun meter once you attack him
        const sw = 160, sx = x + w + 14, sy = y - 4;
        ctx.fillStyle = 'rgba(8,5,16,0.85)'; Draw.rr(ctx, sx - 4, sy, sw + 8, 18, 6); ctx.fill();
        ctx.fillStyle = '#0a1a2a'; ctx.fillRect(sx, sy + 4, sw, 10);
        ctx.fillStyle = '#4aa8ff'; ctx.fillRect(sx, sy + 4, sw * b.sad / 100, 10);
        ctx.fillStyle = '#bfe4ff'; ctx.font = '700 12px Nunito, sans-serif'; ctx.fillText(`SAD METER ${b.sad}%`, sx + sw / 2, sy - 8);
      }
    });
    if (this.bossTitleT > 0 && this.bossTitleT < 3) {
      const a = Math.min(1, this.bossTitleT, (3 - this.bossTitleT) * 2);
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = '#e8e0cc'; ctx.font = '64px Creepster, Nunito, cursive';
      setGlow(ctx, '#c8102e', 20);
      const mania = this.def.arena.mania;
      if (mania) ctx.font = (this.maniaTitle.length > 24 ? '40px' : '60px') + ' Creepster, Nunito, cursive';
      ctx.fillText(mania ? this.maniaTitle : this.def.arena.name, VIEW_W / 2, 180);
      clearGlow(ctx);
      ctx.fillStyle = mania && this.maniaSub === 'FINAL BOSS' ? '#ffd040' : '#c9b8f0'; ctx.font = mania ? '900 20px Nunito, sans-serif' : '700 15px Nunito, sans-serif';
      ctx.fillText(mania ? this.maniaSub : this.def.arena.mp ? 'Co-op Boss Fight' : this.def.custom ? 'Boss of your own level' : this.def.holiday ? 'Holiday Exclusive Boss' : this.def.sudie ? `Sudie Spectacular · Level ${this.def.sudie}` : this.def.pibble ? `Pibble Escape · Level ${this.def.pibble}` : this.def.heist ? `Palm Bay Heist · Level ${this.def.heist}` : this.def.camp ? `${this.def.camp.name} · Level ${this.def.camp.i}` : `Boss of Level ${this.def.number}`, VIEW_W / 2, 225);
      ctx.globalAlpha = 1;
    }
    if (this.titleT > 0) {
      const a = Math.min(1, this.titleT, (3.2 - this.titleT) * 2);
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = '#e8e0cc'; ctx.font = '64px Creepster, Nunito, cursive';
      setGlow(ctx, '#c8102e', 18);
      ctx.fillText(this.def.custom ? 'MY LEVEL' : this.def.sudie ? `SUDIE ${this.def.sudie}` : this.def.pibble ? `PIBBLE ${this.def.pibble}` : this.def.heist ? `PALM BAY ${this.def.heist}` : this.def.douglas ? 'MISS DOUGLAS' : this.def.camp ? `${this.def.camp.short} ${this.def.camp.i}` : `LEVEL ${this.def.number}`, VIEW_W / 2, 170);
      clearGlow(ctx);
      ctx.fillStyle = '#c9b8f0'; ctx.font = '700 15px Nunito, sans-serif';
      ctx.fillText(this.def.levelName ? `"${this.def.levelName}"` : this.def.arena ? 'A boss waits at the end...' : 'Reach the portal!', VIEW_W / 2, 215);
      clearGlow(ctx);
      ctx.globalAlpha = 1;
    }
    this.toasts.forEach((m, i) => {
      const a = Math.min(1, m.t * 3, (m.max - m.t) * 6);
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = '700 16px Nunito, sans-serif';
      const w = ctx.measureText(m.text).width + 30;
      ctx.fillStyle = 'rgba(10,6,20,0.85)'; Draw.rr(ctx, VIEW_W / 2 - w / 2, 236 + i * 38, w, 30, 10); ctx.fill();
      ctx.fillStyle = '#fff2dc'; ctx.fillText(m.text, VIEW_W / 2, 251 + i * 38);
      ctx.globalAlpha = 1;
    });
    if (this.player.dead) {
      const a = Math.max(0, Math.min(1, (0.75 - this.deathT) * 2.5));
      ctx.fillStyle = `rgba(5,2,10,${a * 0.6})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  },

  renderMenuScene(ctx, dt) {
    const t = this.t;
    // The menu scenery stands still (only fog, clouds and leaves drift), so nothing can jitter.
    const camX = 400;
    drawBackground(ctx, camX, 300, t);
    // ground strip
    const gg = ctx.createLinearGradient(0, 470, 0, 540);
    gg.addColorStop(0, '#2a2240'); gg.addColorStop(0.2, '#141020'); gg.addColorStop(1, '#07050c');
    ctx.fillStyle = gg; ctx.fillRect(0, 470, VIEW_W, 70);
    ctx.fillStyle = '#3e6448'; ctx.fillRect(0, 468, VIEW_W, 4);
    const MENU_DECOR = [
      { type: 'grave', px: 24, seed: 3 }, { type: 'tree', px: 455, seed: 1 }, { type: 'shroom', px: 330, seed: 5 },
      { type: 'grave', px: 560, seed: 2 }, { type: 'shroom', px: 830, seed: 7 }, { type: 'grave', px: 925, seed: 4 },
    ];
    for (const m of MENU_DECOR) drawDecor(ctx, Object.assign({ py: 470 }, m), t);
    const d = this.menuDummy;
    d.anim = t;
    ctx.save();
    ctx.translate(815, 470);   // (to the right of the menu buttons so you can see your character)
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; Draw.ell(ctx, 0, 0, 52, 9);
    ctx.scale(3.7, 3.7);
    d.x = -d.w / 2; d.y = -d.h;
    drawPlayer(ctx, d, t);
    ctx.restore();
    drawLighting(ctx, [
      { x: 815, y: 360, r: 340, i: 0.95, c: 'rgba(255,200,140,0.10)' },
      { x: THEME.moonX - (400 * 0.02) % 300, y: THEME.moonY - 6, r: 380, i: 0.5 },
    ], { x: 0, y: 0 }, 0.45);
    drawLeaves(ctx, dt, t);
    const sh = ctx.createLinearGradient(0, 0, 560, 0);
    sh.addColorStop(0, 'rgba(5,2,12,0.55)'); sh.addColorStop(1, 'rgba(5,2,12,0)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, 560, VIEW_H);
  },
};
