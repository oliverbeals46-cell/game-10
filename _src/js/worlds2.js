// HALLOW HEADS: BEYOND THE MANSION. Levels 121–140, after THE WATCHER.
// World 13 (121–130): THE SKY ABOVE. Floating ruins in a pink sunrise. Boss: THE STORM KING.
// World 14 (131–140): THE HOLLOW THRONE. A purple castle at the end of everything. Boss: THE HOLLOW KING (the FINAL final boss).
WORLDS.push(
  {
    id: 13, levels: [121, 130],
    look: 'Floating ruins above the clouds in a pink-and-gold sunrise.',
    enemies: ['Cloud Wisp', 'Sky Bat', 'Storm Skull'], boss: 'THE STORM KING (Level 130)',
    pal: {
      sky: ['#1a2a6a', '#4a5ab0', '#c08ad0', '#ffb898'], star: '#ffffff', moon: [255, 236, 200],
      far: ['#8a7ac8', '#7a6ab8'], mid: ['#6a5aa8', '#5a4a98'], near: ['#3a2a6a', '#2a1a5a'],
      castle: '#7a6ab8', windows: '#fff0a0', tree: '#2a1a5a', bgTree: '#4a3a88',
      fog: [255, 220, 240], haze: [255, 200, 220],
      stone: [150, 140, 180], grass: ['#8ad8a0', '#5ab878', '#a8f0b8', '#3a8a58', '#7ac890'], grassTop: ['#9ae8b0', '#3a8a58'], moss: [140, 220, 170],
      leaves: ['#ffffff', '#ffd8f0', '#fff0c0', '#d8e8ff'], dark: [20, 14, 40], ambient: 0.78,
    },
  },
  {
    id: 14, levels: [131, 140],
    look: 'The Hollow Throne: a giant purple castle at the end of the world, under a cracked green sky.',
    enemies: ['Throne Guard', 'Crown Bat', 'Hollow Knight'], boss: 'THE HOLLOW KING (Level 140, the FINAL boss)',
    pal: {
      sky: ['#04020a', '#140828', '#2a0a3a', '#0a2a1a'], star: '#c8ffd8', moon: [180, 255, 200],
      far: ['#2a0a3a', '#1c062a'], mid: ['#1c062a', '#12041c'], near: ['#0c0214', '#06010a'],
      castle: '#1c062a', windows: '#7aff9a', tree: '#0a0212', bgTree: '#1a0628',
      fog: [150, 255, 180], haze: [120, 60, 160],
      stone: [70, 44, 96], grass: ['#6a3a9a', '#4a2a7a', '#8a5ac8', '#2a1a4a', '#5a3a8a'], grassTop: ['#7a4aaa', '#2a1a4a'], moss: [120, 255, 150],
      leaves: ['#7aff9a', '#b07aff', '#3a1a5a', '#c8ffd8'], dark: [4, 1, 8], ambient: 0.5,
    },
  },
);
BOSSES[130] = { id: 'stormking', name: 'THE STORM KING', sign: 'THE STORM KING rules the sky past this gate. Lightning bolts, HAIL from the clouds and wind gusts that push you. Jump the gusts!' };
BOSSES[140] = { id: 'hollowking', name: 'THE HOLLOW KING', sign: 'THE HOLLOW KING sits on his throne past this gate. He is the king of EVERY monster in Hallow Heads. This is the FINAL boss. Good luck.' };
for (let n = 121; n <= 140; n++) LEVELS[n] = () => generateLevel(n);

class StormKingBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 150); this.w = 140;
    this.name = 'THE STORM KING'; this.bossHp = 58; this.fx = ['#ffffff', '#fff27a', '#3a4a8a'];
    this.moves = ['bolts', 'hail', 'gust', 'port', 'pillars', 'bolts', 'leap'];
    this.custom = { bolts: 4, hail: 1, gust: 3 }; this.gap = { bolts: 0.22, gust: 0.4 };
    this.talk = { bolts: ['LIGHTNING!', 'ZZZAP!', 'Feel the STORM!'], hail: ['HAIL STORM!', 'Ice from the sky!'], gust: ['WHOOOOSH!', 'Blown away!'], port: ['*thunder*'] };
    this.mad = 'THE SKY ITSELF IS ANGRY!!';
  }
  act(st, g) {
    if (st === 'bolts') { this.shotP(g, W2P.bolt, this.phase === 2 ? 680 : 580, 30, 14, true, 0); Sfx.play('bolt'); }
    if (st === 'hail') { this.dropP(g, W2P.hail, this.phase === 2 ? 12 : 9); g.shake = 7; Sfx.play('rumble'); }
    if (st === 'gust') { const pr = this.shotP(g, W2P.gust, 400, 44, 36, false, 0); pr.vy = 0; pr.y = this.arena.floorY - 40; Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    ctx.translate(0, -20 + Math.sin(t * 2) * 6);
    const puff = (x, y, r, col) => { ctx.fillStyle = c(col); Draw.circ(ctx, x, y, r); };
    for (const [x, y, r] of [[-50, -60, 30], [50, -60, 30], [-30, -90, 36], [30, -90, 36], [0, -110, 40], [0, -60, 44]]) puff(x, y, r, mad ? '#4a4a6a' : '#8a8ab8');
    for (const [x, y, r] of [[-26, -96, 18], [20, -112, 16], [-40, -64, 14]]) puff(x, y, r, mad ? '#6a6a8a' : '#b8b8e0');
    if (!f && (busy || mad)) { setGlow(ctx, '#fff27a', 16); ctx.strokeStyle = '#fff27a'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const x = -40 + k * 40 + Math.sin(t * 30 + k) * 4; ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x + 8, -10); ctx.lineTo(x - 4, -6); ctx.lineTo(x + 6, 14); ctx.stroke(); } clearGlow(ctx); }
    setGlow(ctx, '#fff27a', 12); ctx.fillStyle = c('#fff27a'); for (const k of [-1, 1]) Draw.poly(ctx, [k * 6, -86, k * 26, -92, k * 22, -78, k * 8, -80]); clearGlow(ctx);
    ctx.fillStyle = c('#2a2a4a'); ctx.beginPath(); if (busy) ctx.ellipse(0, -62, 14, 9, 0, 0, Math.PI * 2); else { ctx.moveTo(-14, -64); ctx.quadraticCurveTo(0, -56, 14, -64); ctx.lineTo(14, -62); ctx.quadraticCurveTo(0, -52, -14, -62); } ctx.fill();
    ctx.fillStyle = c('#ffd040'); Draw.poly(ctx, [-30, -140, 30, -140, 36, -168, 18, -150, 0, -172, -18, -150, -36, -168]);   // crown
    ctx.fillStyle = c('#5ad8ff'); Draw.circ(ctx, 0, -150, 5);
  }
}
class HollowKingBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 190); this.w = 130;
    this.name = 'THE HOLLOW KING'; this.bossHp = 72; this.fx = ['#ffffff', '#7aff9a', '#3a0a5a'];
    this.moves = ['souls', 'crowns', 'meteors', 'orbs', 'pillars', 'port', 'charge', 'souls', 'meteors'];
    this.custom = { souls: 6, crowns: 3, meteors: 1 }; this.gap = { souls: 0.16, crowns: 0.3 };
    this.talk = { souls: ['SOULS OF THE HOLLOW!', 'Every monster... answers to ME.'], crowns: ['Bow to the crown!', 'KNEEL!'], meteors: ['The sky FALLS!', 'END OF THE WORLD!'], port: ['I am everywhere.'], orbs: ['Darkness...'] };
    this.mad = 'YOU BEAT MY WARDEN, MY WIDOW, MY WATCHER... BUT NOT ME!!';
  }
  act(st, g) {
    if (st === 'souls') { this.shotP(g, W2P.soul, this.phase === 2 ? 540 : 460, 20, 20, this.n % 2 === 0, 0); Sfx.play('spit'); }
    if (st === 'crowns') { this.lobP(g, W2P.crown, 22, 18).spin = 8; Sfx.play('spit'); }
    if (st === 'meteors') { this.dropP(g, W2P.meteor, this.phase === 2 ? 12 : 9); g.shake = 12; Sfx.play('rumble'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 6) * (Math.abs(this.vx) > 30 ? 6 : 0);
    ctx.fillStyle = c('#3a0a5a'); Draw.poly(ctx, [-56, 0, 56, 0, 40, -130, -40, -130]);   // purple cape
    ctx.fillStyle = c('#5a1a8a'); Draw.poly(ctx, [-40, 0, 40, 0, 30, -120, -30, -120]);
    ctx.fillStyle = c('#e8e0d0'); ctx.fillRect(-16, -12 + step * 0.3, 10, 12); ctx.fillRect(6, -12 - step * 0.3, 10, 12);
    ctx.fillStyle = c('#c8a040'); for (let k = 0; k < 4; k++) Draw.circ(ctx, 0, -40 - k * 20, 3.5);   // gold buttons
    ctx.strokeStyle = c('#c8a040'); ctx.lineWidth = 5; Draw.line(ctx, 46, -10, 50, -130); setGlow(ctx, '#7aff9a', 16); ctx.fillStyle = c('#7aff9a'); Draw.circ(ctx, 50, -136, 10); clearGlow(ctx);   // scepter
    ctx.fillStyle = c('#f0e8d8'); Draw.ell(ctx, 0, -156, 30, 34);   // the HOLLOW MASK face
    ctx.fillStyle = c('#0a0410'); Draw.ell(ctx, -11, -160, 8, 11); Draw.ell(ctx, 11, -160, 8, 11);
    setGlow(ctx, '#7aff9a', mad ? 22 : 12); ctx.fillStyle = c('#7aff9a'); Draw.circ(ctx, -11, -158, 3); Draw.circ(ctx, 11, -158, 3); clearGlow(ctx);
    ctx.fillStyle = c('#0a0410'); ctx.beginPath(); ctx.ellipse(0, -138, busy ? 10 : 6, busy ? 8 : 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c('#ffd040'); Draw.poly(ctx, [-34, -180, 34, -180, 40, -212, 22, -192, 0, -218, -22, -192, -40, -212]);   // giant crown
    for (const [x, col] of [[-22, '#ff3a5a'], [0, '#7aff9a'], [22, '#5ad8ff']]) { ctx.fillStyle = c(col); Draw.circ(ctx, x, -190, 4); }
  }
}
var W2P = {
  bolt: (ctx, t) => { setGlow(ctx, '#fff27a', 14); ctx.strokeStyle = '#fff27a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-15, -2); ctx.lineTo(-5, 4); ctx.lineTo(0, -4); ctx.lineTo(8, 4); ctx.lineTo(15, -2); ctx.stroke(); clearGlow(ctx); },
  hail: (ctx) => { ctx.fillStyle = shade(ctx, -2, -2, 9, '#ffffff', '#b8e0ff', '#5a8ab8'); Draw.poly(ctx, [0, -9, 7, -3, 6, 6, -2, 9, -8, 2, -6, -6]); },
  gust: (ctx, t) => { ctx.strokeStyle = 'rgba(220,240,255,0.9)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); const y = -12 + k * 12; ctx.moveTo(-20, y); ctx.quadraticCurveTo(0, y - 8 + Math.sin(t * 20 + k) * 3, 16, y); ctx.arc(14, y - 5, 5, Math.PI / 2, -Math.PI); ctx.stroke(); } },
  soul: (ctx, t) => { setGlow(ctx, '#7aff9a', 14); ctx.fillStyle = 'rgba(140,255,170,0.85)'; Draw.circ(ctx, 0, 0, 8); ctx.beginPath(); ctx.moveTo(-6, 4); ctx.quadraticCurveTo(-14, 10 + Math.sin(t * 20) * 3, -18, 4); ctx.quadraticCurveTo(-12, 0, -6, -4); ctx.fill(); ctx.fillStyle = '#0a2a14'; Draw.circ(ctx, -2, -1, 1.5); Draw.circ(ctx, 3, -1, 1.5); clearGlow(ctx); },
  crown: (ctx) => { ctx.fillStyle = shade(ctx, 0, -2, 10, '#fff0a0', '#ffc830', '#7a5a04'); Draw.poly(ctx, [-11, 6, 11, 6, 12, -6, 6, 0, 0, -8, -6, 0, -12, -6]); ctx.fillStyle = '#ff3a5a'; Draw.circ(ctx, 0, 2, 2); },
  meteor: (ctx, t) => { setGlow(ctx, '#7aff9a', 16); ctx.fillStyle = 'rgba(120,255,160,0.35)'; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(0, -26); ctx.lineTo(8, -4); ctx.fill(); ctx.fillStyle = shade(ctx, -2, -2, 10, '#c8ffd8', '#5a3a8a', '#1a0a2a'); Draw.circ(ctx, 0, 0, 9); clearGlow(ctx); },
};
Object.assign(SUDIE2_BOSS_CLASSES, { stormking: StormKingBoss, hollowking: HollowKingBoss });
try { STORY_MAIN_BOSS.stormking = { intro: [['boss:stormking', 'You climbed out of the mansion... into MY sky.'], ['you', 'Is that a cloud with a CROWN?']], end: [['narr', 'The Storm King rains himself out. Through the clouds, a purple castle appears.'], ['you', 'There is MORE?']] };
  STORY_MAIN_BOSS.hollowking = { intro: [['boss:hollowking', 'So. You are the one who beat my monsters.'], ['you', 'Who ARE you?'], ['boss:hollowking', 'I am the HOLLOW KING. Every monster you ever fought... was MINE.']], end: [['boss:hollowking', 'Impossible... a little head... beat... the KING...'], ['narr', 'The Hollow Throne crumbles. Every monster in the world goes quiet. HALLOW HEADS: TRULY BEATEN.']] }; } catch (e) {}
