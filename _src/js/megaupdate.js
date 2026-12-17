// THE MEGA UPDATE: new stuff for every part of the game at once.
//  - NEON PACK + SHADOW PACK: 20 new skins
//  - NIGHTMARE MODE for the main levels (tougher bosses, DOUBLE tokens)
//  - PALM BAY CHAPTER 2: 8 more levels and 2 new bosses (THE GREAT WHITE and THE NEON QUEEN)
//  - MULTIPLAYER: every Sudie Season 2 boss in co-op, plus the 2 new Palm Bay bosses

// ---------- NEON PACK + SHADOW PACK ----------
function megaHex(h) { const f = (n) => { const k = (n + h / 30) % 12, v = 0.6 - 0.4 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
var NEON_BASES = [['mask', 300], ['peeper', 180], ['banshee', 120], ['reaper', 280], ['mothman', 60], ['voidcrown', 330], ['krampus', 200], ['darksanta', 150], ['widowhead', 90], ['voideye', 30], ['lilgiggles', 250], ['scarecrow', 170]];
var SHADOW_BASES = ['peeper', 'banshee', 'reaper', 'mothman', 'eighteyes', 'plague', 'tictoc', 'voidcrown'];
(function () {
  const find = (id) => HEADS.find((h) => h.id === id);
  NEON_BASES.forEach(([id, hue], i) => {
    const b = find(id); if (!b) return;
    HEADS.push({ id: 'neon_' + id, set: 'neon', name: 'Neon ' + b.name.replace(/^The /, ''), price: 3000 + (i % 3) * 500, accent: megaHex(hue), perk: `${b.perk || 'Glows in the dark'}. GLOWS NEON`, stats: Object.assign({}, b.stats), neon: { base: id, hue } });
  });
  SHADOW_BASES.forEach((id, i) => {
    const b = find(id); if (!b) return;
    HEADS.push({ id: 'shadow_' + id, set: 'shadow', name: 'Shadow ' + b.name.replace(/^The /, ''), price: 6000, accent: '#8a3aff', perk: `${b.perk || 'Made of shadows'}. Made of pure SHADOW`, stats: Object.assign({}, b.stats, { dmg: Math.max(1.1, (b.stats && b.stats.dmg) || 1) }), shadow: { base: id } });
  });
  const at = HEAD_SETS.findIndex((s) => s.id === 'nightmare') + 1;
  HEAD_SETS.splice(at || HEAD_SETS.length, 0, { id: 'neon', name: '💡 Neon Pack' }, { id: 'shadow', name: '🌑 Shadow Pack' });
})();
function drawMegaHead(ctx, id, t, opts) {
  const h = HEADS.find((x) => x.id === id); if (!h) return;
  const flash = opts && opts.flash;
  if (h.neon) {
    ctx.save();
    if (!flash) ctx.filter = `hue-rotate(${h.neon.hue}deg) saturate(2.4) brightness(1.15)`;
    drawHead(ctx, h.neon.base, t, opts); ctx.restore();
    if (!flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 4); ctx.filter = `hue-rotate(${h.neon.hue}deg) saturate(3) blur(2px)`; drawHead(ctx, h.neon.base, t, opts); ctx.restore(); }
  } else if (h.shadow) {
    ctx.save();
    if (!flash) { ctx.filter = 'grayscale(1) brightness(0.35) contrast(1.4)'; }
    drawHead(ctx, h.shadow.base, t, opts); ctx.restore();
    if (!flash) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(150,60,255,0.5)';
      for (let k = 0; k < 6; k++) { const a = t * 2 + k; Draw.circ(ctx, Math.cos(a) * 14, -6 + Math.sin(a * 1.3) * 12 - ((t * 20 + k * 9) % 20), 1.6); }
      setGlow(ctx, '#b050ff', 10); ctx.fillStyle = '#d8a0ff'; Draw.circ(ctx, -4, -1, 1.6); Draw.circ(ctx, 5, -1, 1.6); clearGlow(ctx); ctx.restore();
    }
  }
}

// ---------- NIGHTMARE MODE (main levels 1–120) ----------
var Nightmare = {
  on() { return !!Save.data.nightmare; },
  active(g) { return this.on() && g && g.def && !g.mp && g.def.number >= 1 && g.def.number <= 120 && !g.def.custom; },
};
(function () {
  const sb = Game.startBoss;
  Game.startBoss = function (boss) {
    const r = sb.apply(this, arguments);
    if (Nightmare.active(this) && boss) {
      const pump = () => { if (boss.maxHp > 1) { boss.maxHp = boss.hp = Math.round(boss.maxHp * 1.6); boss.spd = (boss.spd || 1) * 1.15; } };
      pump(); requestAnimationFrame(() => requestAnimationFrame(() => { if (boss.hp >= boss.maxHp * 0.95 && !boss.nmDone) { boss.nmDone = true; if (boss.maxHp < 60) pump(); } }));
      this.toast('😈 NIGHTMARE MODE: the boss is TOUGHER!', 2.4);
    }
    return r;
  };
  const cs = Game.collectShard;
  Game.collectShard = function (s) {
    if (!Nightmare.active(this)) return cs.apply(this, arguments);
    const v = s.value; s.value = v * 2; try { return cs.apply(this, arguments); } finally { s.value = v; }
  };
  const dh = Game.drawHUD;
  Game.drawHUD = function (ctx) {
    dh.apply(this, arguments);
    if (Nightmare.active(this)) { ctx.save(); ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center'; setGlow(ctx, '#ff2a2a', 10); ctx.fillStyle = '#ff5a5a'; ctx.fillText('😈 NIGHTMARE MODE · DOUBLE TOKENS', VIEW_W / 2, 58); clearGlow(ctx); ctx.restore(); }
  };
  const ol = UI.openLevels;
  UI.openLevels = function () {
    const r = ol.apply(this, arguments);
    try {
      const sc = document.getElementById('screen-levels'); let b = document.getElementById('nightmare-btn');
      if (!b) { b = document.createElement('button'); b.id = 'nightmare-btn'; b.className = 'nightmare-btn'; b.onclick = () => { Sfx.play('click'); Save.data.nightmare = !Save.data.nightmare; Save.write(); UI.openLevels(UI.levelPage); }; const tabs = document.getElementById('level-tabs'); tabs.parentNode.insertBefore(b, tabs); }
      b.classList.toggle('on', Nightmare.on());
      b.innerHTML = Nightmare.on() ? '😈 NIGHTMARE MODE: ON <small>(bosses 1.6× health and faster · DOUBLE tokens)</small>' : '😈 Nightmare Mode: off <small>(tap to turn on: tougher bosses, DOUBLE tokens)</small>';
      sc.classList.toggle('nightmare', Nightmare.on());
    } catch (e) { /* the button is extra */ }
    return r;
  };
})();

// ---------- PALM BAY CHAPTER 2: two new bosses ----------
// THE GREAT WHITE: a giant shark in a captain's hat who jumps out of the bay. Torpedoes, anchors and tidal waves.
class GreatWhiteBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 120); this.w = 150;
    this.name = 'THE GREAT WHITE'; this.bossHp = 46; this.fx = ['#ffffff', '#5ad8ff', '#0a3a5a'];
    this.moves = ['torpedo', 'anchor', 'charge', 'wave', 'leap', 'torpedo'];
    this.custom = { torpedo: 3, anchor: 1, wave: 3 }; this.gap = { torpedo: 0.35, wave: 0.4 };
    this.talk = { torpedo: ['TORPEDOES!', 'Fire!'], anchor: ['ANCHORS AWAY!'], wave: ['SURF\'S UP!', 'Tidal wave!'], charge: ['CHOMP CHOMP!'], leap: ['Here\'s the shark!'] };
    this.mad = 'NOBODY ESCAPES THE GREAT WHITE!';
  }
  act(st, g) {
    if (st === 'torpedo') { this.shotP(g, MEGA_P.torpedo, this.phase === 2 ? 560 : 470, 34, 12, true, 0); Sfx.play('spit'); }
    if (st === 'anchor') { this.dropP(g, MEGA_P.anchor, this.phase === 2 ? 8 : 6); g.shake = 8; Sfx.play('rumble'); }
    if (st === 'wave') { const pr = this.shotP(g, MEGA_P.wave, 380, 40, 30, false, 0); pr.vy = 0; pr.y = this.arena.floorY - 34; Sfx.play('bolt'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const sw = Math.sin(t * 6) * 6;
    ctx.fillStyle = c('#5a7a9a'); Draw.poly(ctx, [-70, -40, -96, -70 + sw, -92, -20 + sw * 0.5]);   // tail
    ctx.fillStyle = c('#6a8aaa'); Draw.ell(ctx, 0, -50, 74, 42);
    ctx.fillStyle = c('#f4f4f0'); Draw.ell(ctx, 10, -34, 60, 24);
    ctx.fillStyle = c('#5a7a9a'); Draw.poly(ctx, [-10, -88, 10, -126, 24, -86]);   // dorsal fin
    ctx.fillStyle = c('#4a6a8a'); Draw.poly(ctx, [0, -26, 20, 4, 30, -26]);
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = c('#3a5a7a'); ctx.lineWidth = 2; Draw.line(ctx, 22 + k * 7, -62, 20 + k * 7, -46); }   // gills
    ctx.fillStyle = c('#1a1a1a'); ctx.beginPath(); ctx.moveTo(30, -36); ctx.quadraticCurveTo(56, busy ? -4 : -24, 74, -40); ctx.quadraticCurveTo(56, -30, 30, -36); ctx.fill();
    ctx.fillStyle = c('#ffffff'); for (let k = 0; k < 6; k++) Draw.poly(ctx, [34 + k * 6.5, -36 + k * 0.6, 37 + k * 6.5, -29 + (busy ? 4 : 0), 40 + k * 6.5, -36 + k * 0.6]);
    ctx.fillStyle = c('#1a1a1a'); Draw.circ(ctx, 46, -60, 6); ctx.fillStyle = c(mad ? '#ff3a3a' : '#ffffff'); Draw.circ(ctx, 47.5, -61.5, 2);
    if (mad) { ctx.strokeStyle = c('#1a1a1a'); ctx.lineWidth = 3; Draw.line(ctx, 38, -72, 56, -66); }
    ctx.fillStyle = c('#f8f8f8'); Draw.rr(ctx, 16, -98, 44, 12, 3); ctx.fill(); ctx.fillStyle = c('#1a2a5a'); Draw.rr(ctx, 12, -88, 52, 6, 3); ctx.fill();   // captain's hat
    ctx.fillStyle = c('#ffd040'); Draw.circ(ctx, 38, -92, 4);
  }
}
// THE NEON QUEEN: the boss of Palm Bay's nightclubs. Disco balls, laser beams and sound waves.
class NeonQueenBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 136);
    this.name = 'THE NEON QUEEN'; this.bossHp = 56; this.fx = ['#ffffff', '#ff3ad8', '#3a0a5a'];
    this.moves = ['disco', 'lasers', 'bass', 'port', 'charge', 'lasers', 'disco'];
    this.custom = { disco: 1, lasers: 5, bass: 4 }; this.gap = { lasers: 0.16, bass: 0.3 };
    this.talk = { disco: ['DISCO FEVER!', 'Dance with me!'], lasers: ['LASER SHOW!', 'Lights... CAMERA...'], bass: ['DROP THE BASS!', 'Turn it UP!'], port: ['Now you see me...'] };
    this.mad = 'THE PARTY... IS... OVER!!';
  }
  act(st, g) {
    if (st === 'disco') { this.dropP(g, MEGA_P.disco, this.phase === 2 ? 10 : 7); g.shake = 6; Sfx.play('rumble'); }
    if (st === 'lasers') { this.shotP(g, MEGA_P.laser, this.phase === 2 ? 720 : 620, 34, 6, false, 0); Sfx.play('bolt'); }
    if (st === 'bass') { this.shotP(g, MEGA_P.bass, this.phase === 2 ? 420 : 360, 40, 30, true, 0); Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 8) * (Math.abs(this.vx) > 30 ? 5 : 0), hue = (t * 120) % 360;
    ctx.fillStyle = c('#1a0a2a'); ctx.fillRect(-16, -40 + step * 0.3, 10, 40); ctx.fillRect(6, -40 - step * 0.3, 10, 40);
    ctx.fillStyle = c('#c83ad8'); Draw.poly(ctx, [-30, -40, 30, -40, 22, -96, -22, -96]);   // sparkly dress
    if (!f) { ctx.fillStyle = `hsla(${hue},100%,70%,0.8)`; for (let k = 0; k < 10; k++) Draw.circ(ctx, -20 + (k * 13) % 40, -48 - (k * 17) % 44, 1.6); }
    ctx.fillStyle = c('#7a4a3a'); ctx.fillRect(-30, -92, 8, 36); ctx.fillRect(22, -92, 8, 36);
    ctx.fillStyle = c('#8a5a44'); Draw.ell(ctx, 0, -112, 18, 20);
    ctx.fillStyle = c('#ff3ad8'); ctx.beginPath(); ctx.ellipse(0, -124, 26, 16, 0, Math.PI, 0); ctx.fill(); Draw.ell(ctx, -20, -108, 8, 18); Draw.ell(ctx, 20, -108, 8, 18);   // big pink hair
    ctx.fillStyle = c(`hsl(${f ? 0 : hue},100%,60%)`); setGlow(ctx, `hsl(${hue},100%,60%)`, 10); Draw.rr(ctx, -16, -118, 32, 9, 4); ctx.fill(); clearGlow(ctx);   // neon shades
    ctx.fillStyle = c('#ffd040'); for (let k = -2; k <= 2; k++) Draw.poly(ctx, [k * 8 - 4, -138, k * 8, -150 + Math.abs(k) * 3, k * 8 + 4, -138]);   // crown
    ctx.fillStyle = c('#c8102e'); ctx.beginPath(); ctx.ellipse(0, -100, 6, busy ? 5 : 2.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(34, -70); ctx.fillStyle = c('#2a2a30'); ctx.fillRect(-3, 0, 6, 16); ctx.fillStyle = c('#c8c8d0'); Draw.circ(ctx, 0, -2, 6); ctx.restore();   // microphone
  }
}
var MEGA_P = {
  torpedo: (ctx) => { ctx.fillStyle = shade(ctx, 0, -3, 16, '#d8d8e0', '#7a7a88', '#2a2a30'); Draw.rr(ctx, -16, -5, 30, 10, 5); ctx.fill(); ctx.fillStyle = '#c8102e'; Draw.poly(ctx, [14, -5, 18, 0, 14, 5]); ctx.fillStyle = '#5a5a66'; Draw.poly(ctx, [-16, -5, -20, -9, -16, 0]); Draw.poly(ctx, [-16, 5, -20, 9, -16, 0]); },
  anchor: (ctx) => { ctx.strokeStyle = '#4a4a56'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 8); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(0, 14, 8, 4); ctx.moveTo(-6, -5); ctx.lineTo(6, -5); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -12, 3, 0, Math.PI * 2); ctx.stroke(); },
  wave: (ctx, t) => { ctx.fillStyle = 'rgba(90,200,255,0.85)'; ctx.beginPath(); ctx.moveTo(-20, 15); ctx.quadraticCurveTo(-18, -14, 6, -15); ctx.quadraticCurveTo(-6, -6, 2, 0); ctx.quadraticCurveTo(14, -4, 20, 15); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; Draw.ell(ctx, 2, -13, 6, 2.5); },
  disco: (ctx, t) => { ctx.fillStyle = '#c8c8d8'; Draw.circ(ctx, 0, 0, 10); for (let k = 0; k < 9; k++) { ctx.fillStyle = `hsl(${(t * 300 + k * 40) % 360},100%,75%)`; ctx.fillRect(-8 + (k % 3) * 6, -8 + Math.floor(k / 3) * 6, 4, 4); } },
  laser: (ctx, t) => { const hue = (t * 400) % 360; setGlow(ctx, `hsl(${hue},100%,60%)`, 14); ctx.fillStyle = `hsl(${hue},100%,60%)`; Draw.rr(ctx, -17, -3, 34, 6, 3); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-14, -1, 28, 2); clearGlow(ctx); },
  bass: (ctx, t) => { setGlow(ctx, '#ff3ad8', 12); ctx.strokeStyle = 'rgba(255,90,230,0.95)'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-14, 0, 8 + k * 8 + Math.sin(t * 18) * 2, -0.9, 0.9); ctx.stroke(); } clearGlow(ctx); },
};
Object.assign(HEIST_BOSS_CLASSES, { greatwhite: GreatWhiteBoss, neonqueen: NeonQueenBoss });

// ---------- MULTIPLAYER: the new bosses in co-op ----------
(function () {
  try { MP.GROUPS.splice(MP.GROUPS.findIndex((g) => g[0] === 'pibble'), 0, ['sudie2', '🌙 Sudie Season 2 + Field Trip']); } catch (e) {}
  const ab = MP.addBosses;
  MP.addBosses = function () {
    const first = !this.moreBosses; ab.apply(this, arguments); if (!first) return;
    const add = (id, name, theme, group, blurb) => { if (!this.BOSSES[id]) this.BOSSES[id] = { name, cls: () => bossClass(id), theme, group, blurb }; };
    add('meatloaf', 'MEATLOAF MONSTER', 3101, 'sudie2', 'Slop, flying lunch trays and milk cartons from the ceiling.');
    add('coachbot', 'COACH-BOT 3000', 3101, 'sudie2', 'Dodgeballs, whistle blasts and LAPS.');
    add('shush', 'MISS SHUSH', 3101, 'sudie2', 'The library ghost. Books and SHHHH waves.');
    add('erupto', 'ERUPTO', 3101, 'sudie2', 'The science fair volcano. Lava rain!');
    add('hallmon', 'HALL MONITOR 9000', 3101, 'sudie2', 'Detention slips and red lasers. NO RUNNING!');
    add('thetest', 'THE TEST', 3101, 'sudie2', 'The RESET TICKET bomb, ACP grenades and test papers.');
    add('douglas', 'MISS DOUGLAS', 3101, 'sudie2', 'Homework, pop quizzes and ACP grenades. Pencils out!');
    add('nightprin', 'THE NIGHT PRINCIPAL', 3101, 'sudie2', 'The Season 2 final boss. Bells, slips and the loudspeaker.');
    add('greatwhite', 'THE GREAT WHITE', 5001, 'heist', 'A giant shark captain. Torpedoes, anchors and tidal waves.');
    add('neonqueen', 'THE NEON QUEEN', 5001, 'heist', 'Disco balls, laser shows and bass drops.');
    add('trex', 'T-REX BONES', 3125, 'sudie2', 'Field Trip: the dinosaur skeleton came alive. Bones and stomps!');
    add('mummy', 'THE MUMMY', 3125, 'sudie2', 'Field Trip: bandage wraps, scarab beetles and falling sand.');
    add('schoolbus', 'THE BUS', 3125, 'sudie2', 'Field Trip final boss: the school bus came alive. VROOM!');
    add('frosty', 'FROSTY THE BULLY', 3137, 'sudie2', 'Snow Day: a giant snowman. SNOWBALL WAR!');
    add('yeti', 'THE YETI JANITOR', 3137, 'sudie2', 'Snow Day: mop slaps, icicles and puddles.');
    add('snowplow', 'THE SNOWPLOW', 3137, 'sudie2', 'Snow Day final boss: plows snow walls at you.');
    add('stormking', 'THE STORM KING', 121, 'story', 'Lightning bolts, hail and wind gusts. King of the sky.');
    add('hollowking', 'THE HOLLOW KING', 131, 'story', 'The FINAL boss of Hallow Heads. Souls, crowns and meteors.');
    add('astropibble', 'ASTRO PIBBLE', 4001, 'pibble', 'Space lasers, records and moon bones.');
    add('kingpibble', 'KING PIBBLE', 4001, 'pibble', 'The ruler of Pibble Planet. Every Pibble attack at once!');
    add('silas2', 'SILAS 2.0', 3101, 'sudie2', 'ROUND 2: a bigger Taki sword.');
    add('besoo2', 'BESOO 2.0', 3101, 'sudie2', 'ROUND 2: an even LOUDER scream.');
    for (const [id, b] of Object.entries(this.BOSSES)) { try { if (!b.rush) b.cls(); } catch (e) { delete this.BOSSES[id]; } }
  };
})();

// ---------- PALM BAY CHAPTER 3: PIRATES ----------
class GoldbeardBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 140);
    this.name = 'CAPTAIN GOLDBEARD'; this.bossHp = 58; this.fx = ['#ffffff', '#ffd040', '#5a3a0a'];
    this.moves = ['cannon', 'coins', 'parrot', 'charge', 'leap', 'cannon'];
    this.custom = { cannon: 3, coins: 1, parrot: 3 }; this.gap = { cannon: 0.45, parrot: 0.3 };
    this.talk = { cannon: ['FIRE THE CANNONS!', 'BOOM!'], coins: ['GOLD RAIN!', 'Me treasure!'], parrot: ['Polly, ATTACK!', 'SQUAWK!'], charge: ['ARRRR!'], leap: ['Walk the plank!'] };
    this.mad = 'ARRR! NOBODY STEALS FROM GOLDBEARD!!';
  }
  act(st, g) {
    if (st === 'cannon') { this.lobP(g, PIRATE_P.ball, 22, 22); g.shake = 4; Sfx.play('rumble'); }
    if (st === 'coins') { this.dropP(g, PIRATE_P.coin, this.phase === 2 ? 12 : 9); Sfx.play('rumble'); }
    if (st === 'parrot') { this.shotP(g, PIRATE_P.parrot, this.phase === 2 ? 560 : 470, 26, 18, true, 0); Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 7) * (Math.abs(this.vx) > 30 ? 6 : 0);
    ctx.fillStyle = c('#2a1a10'); ctx.fillRect(-18, -40 + step * 0.3, 14, 40); ctx.fillStyle = c('#8a5a2a'); ctx.fillRect(6, -40 - step * 0.3, 8, 40);   // a peg leg!
    ctx.fillStyle = c('#a8101e'); Draw.rr(ctx, -30, -96, 60, 60, 10); ctx.fill();
    ctx.fillStyle = c('#ffd040'); for (let k = 0; k < 4; k++) Draw.circ(ctx, -4, -86 + k * 13, 3);
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-30, -48, 60, 8); ctx.fillStyle = c('#ffd040'); ctx.fillRect(-6, -48, 12, 8);
    ctx.fillStyle = c('#c8865a'); Draw.ell(ctx, 0, -112, 20, 20);
    ctx.fillStyle = c('#ffd040'); setGlow(ctx, '#ffd040', 8); ctx.beginPath(); ctx.moveTo(-20, -112); ctx.quadraticCurveTo(-22, -84, 0, -76 + Math.sin(t * 4) * 2); ctx.quadraticCurveTo(22, -84, 20, -112); ctx.quadraticCurveTo(0, -100, -20, -112); ctx.fill(); clearGlow(ctx);   // the golden beard
    ctx.fillStyle = c('#1a1a1a'); Draw.circ(ctx, 7, -118, 3); ctx.fillRect(-14, -122, 10, 7); Draw.line(ctx, -20, -126, 14, -120);   // eye patch
    ctx.fillStyle = c('#1a1a1a'); ctx.beginPath(); ctx.moveTo(-32, -126); ctx.quadraticCurveTo(0, -160, 32, -126); ctx.lineTo(24, -132); ctx.quadraticCurveTo(0, -140, -24, -132); ctx.closePath(); ctx.fill();   // pirate hat
    ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, 0, -138, 4);
    if (!busy) { ctx.save(); ctx.translate(28, -100 + Math.sin(t * 3) * 2); drawParrot(ctx, c); ctx.restore(); }   // Polly on his shoulder
    ctx.strokeStyle = c('#c8c8d0'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-34, -70); ctx.quadraticCurveTo(-56, -90, -46, -110); ctx.stroke();   // cutlass
  }
}
function drawParrot(ctx, c) { ctx.fillStyle = c('#3ac83a'); Draw.ell(ctx, 0, 0, 7, 10); ctx.fillStyle = c('#ff3a3a'); Draw.circ(ctx, 2, -9, 5); ctx.fillStyle = c('#ffd040'); Draw.poly(ctx, [6, -9, 11, -7, 6, -6]); ctx.fillStyle = c('#1a1a1a'); Draw.circ(ctx, 3, -10, 1.2); ctx.fillStyle = c('#2a8aff'); Draw.poly(ctx, [-4, 4, -9, 16, 0, 8]); }
class RoboFlamingoBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 200); this.w = 120;
    this.name = 'ROBO-FLAMINGO'; this.bossHp = 70; this.fx = ['#ffffff', '#ff5ab8', '#5a0a3a'];
    this.moves = ['lasers', 'feathers', 'stomp', 'charge', 'leap', 'lasers', 'feathers'];
    this.custom = { lasers: 5, feathers: 4, stomp: 1 }; this.gap = { lasers: 0.16, feathers: 0.22 };
    this.talk = { lasers: ['TARGET LOCKED.', 'PINK LASERS: ON.'], feathers: ['FEATHER DARTS.', 'FWOOSH.'], stomp: ['FLAMINGO STOMP!!'], charge: ['FLAMINGO PROTOCOL.'] };
    this.mad = 'WARNING. WARNING. FLAMINGO: ANGRY.';
  }
  act(st, g) {
    if (st === 'lasers') { this.shotP(g, PIRATE_P.laser, this.phase === 2 ? 760 : 660, 34, 6, true, 0); Sfx.play('bolt'); }
    if (st === 'feathers') { this.shotP(g, PIRATE_P.feather, this.phase === 2 ? 560 : 480, 26, 10, false, 0); Sfx.play('spit'); }
    if (st === 'stomp') { this.dropP(g, PIRATE_P.bolt, this.phase === 2 ? 12 : 9); g.shake = 14; Sfx.play('rumble'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 5) * (Math.abs(this.vx) > 30 ? 10 : 0);
    ctx.strokeStyle = c('#8a8a96'); ctx.lineWidth = 6; Draw.line(ctx, -6, -100, -10 + step, 0); Draw.line(ctx, 6, -100, 0, -60); Draw.line(ctx, 0, -60, 14 - step, 0);   // robot legs (one bent like a flamingo)
    ctx.fillStyle = c('#c8c8d0'); Draw.circ(ctx, 0, -60, 6);
    ctx.fillStyle = c('#ff5ab8'); Draw.ell(ctx, 0, -120, 40, 26);   // pink metal body
    ctx.fillStyle = c('#e83a98'); Draw.poly(ctx, [-40, -124, -62, -110 + Math.sin(t * 4) * 4, -36, -108]);   // tail
    ctx.strokeStyle = c('#c8c8d0'); ctx.lineWidth = 1.5; for (let k = -24; k <= 24; k += 12) Draw.line(ctx, k, -142, k, -98);   // metal plates
    ctx.strokeStyle = c('#ff5ab8'); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(24, -132); ctx.quadraticCurveTo(46, -170, 26, -186); ctx.stroke();   // S-shaped neck
    ctx.fillStyle = c('#ff5ab8'); Draw.circ(ctx, 28, -190, 13);
    ctx.fillStyle = c('#1a1a1a'); Draw.poly(ctx, [36, -192, 56, -184, 52, -176, 38, -184]); ctx.fillStyle = c('#f0f0f0'); Draw.poly(ctx, [36, -192, 48, -188, 38, -186]);   // beak
    setGlow(ctx, '#ff2aa0', mad || busy ? 20 : 10); ctx.fillStyle = c(mad ? '#ff2a2a' : '#ffe0f0'); Draw.circ(ctx, 30, -194, 4); clearGlow(ctx);
    ctx.fillStyle = c('#ffd040'); Draw.rr(ctx, -12, -146, 24, 10, 3); ctx.fill(); ctx.fillStyle = c('#1a1a1a'); ctx.font = '900 7px sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.scale(this.facing, 1); ctx.fillText('MK-1', 0, -139); ctx.restore();
  }
}
var PIRATE_P = {
  ball: (ctx) => { ctx.fillStyle = shade(ctx, -3, -3, 12, '#6a6a76', '#2a2a30', '#0a0a10'); Draw.circ(ctx, 0, 0, 10); ctx.fillStyle = '#ff8a1a'; Draw.circ(ctx, 6, -7, 2); },
  coin: (ctx) => { ctx.fillStyle = '#ffd040'; Draw.circ(ctx, 0, 0, 7); ctx.fillStyle = '#c89a10'; Draw.circ(ctx, 0, 0, 4); ctx.fillStyle = '#ffe880'; ctx.font = '900 6px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('$', 0, 2); },
  parrot: (ctx, t) => { ctx.save(); ctx.rotate(Math.sin(t * 20) * 0.2); drawParrot(ctx, (x) => x); ctx.restore(); },
  laser: (ctx, t) => { setGlow(ctx, '#ff2aa0', 14); ctx.fillStyle = '#ff5ab8'; Draw.rr(ctx, -17, -3, 34, 6, 3); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-14, -1, 28, 2); clearGlow(ctx); },
  feather: (ctx) => { ctx.fillStyle = '#ff8ad0'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#c84a98'; ctx.lineWidth = 1; Draw.line(ctx, -13, 0, 13, 0); },
  bolt: (ctx) => { ctx.fillStyle = '#a8a8b4'; ctx.fillRect(-3, -8, 6, 14); ctx.fillStyle = '#c8c8d0'; ctx.fillRect(-6, -10, 12, 4); },
};
Object.assign(HEIST_BOSS_CLASSES, { goldbeard: GoldbeardBoss, roboflamingo: RoboFlamingoBoss });
