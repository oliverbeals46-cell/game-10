// SUDIE SPECTACULAR: 10 levels at school (white bricks, green lockers, the green-and-yellow SUDIE lion).
// Every 2nd level ends with one of your friends as the boss: Baby Phonk, Ben, Silas, Oliver, Lucy, Calvin, Besoo. Level 16: JEFFERY the giant, the final boss.
// It has its own button on the menu. Level numbers 3001–3022 (saved as l3001 ... l3022). Level 20: JAMES.
const SUDIE_FIRST = 3001, SUDIE_COUNT = 22;
const SUDIE_LEVELS = [
  { base: 5 },
  { base: 6, boss: 'editgod', name: 'BABY PHONK', title: 'Baby Phonk to Adult Phonk', sign: 'BABY PHONK is past this gate. He throws iPads, and his phonk is LOUD. Hit him hard enough and he grows up into ADULT PHONK!' },
  { base: 9 },
  { base: 8, boss: 'ben', name: 'BEN', sign: 'BEN is past this gate. Watch out for flying Rosie, Ralph and MJ... and his comics and pencils!' },
  { base: 12 },
  { base: 14, boss: 'silas', name: 'SILAS', sign: 'SILAS is past this gate. He swings a GIANT Taki sword and shoots out Emmas that bite!' },
  { base: 15 },
  { base: 18, boss: 'oliver', name: 'OLIVER', sign: 'OLIVER is past this gate. He boxes, and he throws fastballs SUPER fast. Good luck!' },
  { base: 17 },
  { base: 16, boss: 'lucy', name: 'LUCY', title: '5th Grade Trauma', sign: 'LUCY is past this gate. She is mean and SO annoying: taps, love bombs, pencil whacks and sticky notes. Good luck!' },
  { base: 19 },
  { base: 20, boss: 'calvin', name: 'CALVIN', title: 'Kindergarten Insults', sign: 'CALVIN is past this gate. He throws BOXES full of kindergarten insults. Slash them before they hit you!' },
  { base: 21 },
  { base: 22, boss: 'besoo', name: 'BESOO', title: 'Scream & Mog', sign: 'BESOO is past this gate. He SCREAMS so so so loud (jump the shockwaves!) and he MOGS you with his mog beam. Watch for the line!' },
  { base: 23 },
  { base: 26, boss: 'beni', name: 'BENI', title: 'Taki Roll', sign: 'BENI is past this gate. He throws TAKIS, makes it rain Takis, and ROLLS at you like a bowling ball. Jump over him!' },
  { base: 25 },
  { base: 27, boss: 'noah', name: 'NOAH', title: 'Checkmate', sign: 'NOAH is past this gate. He throws CHESS PIECES, CHROMEBOOKS, and... OLIVIA! (BOOM, OLIVIA!) Dodge her when she lands!' },
  { base: 28 },
  { base: 31, boss: 'james', name: 'JAMES', title: 'Boom, Caroline', sign: 'JAMES is past this gate. He throws CAROLINE (BOOM, CAROLINE!) and RIZZES you up: dodge the pink hearts or you go slow!' },
  { base: 30 },
  { base: 24, boss: 'jeffery', name: 'JEFFERY', title: 'The Giant', sign: 'JEFFERY, the FINAL boss, is past this gate. He is as tall as a SKYSCRAPER. Watch for his shadow: that is where he STOMPS. Jump the shockwaves!' },
];
const isSudie = (n) => n >= SUDIE_FIRST && n < SUDIE_FIRST + SUDIE_COUNT;

function buildSudieLevel(n) {
  const S = SUDIE_LEVELS[n - SUDIE_FIRST], k = S.base;
  // borrow a tested level layout. For a boss level, put the friend in that layout's boss arena for a moment.
  const saved = BOSSES[k];
  if (S.boss) BOSSES[k] = { id: S.boss, name: S.name, sign: S.sign }; else delete BOSSES[k];
  let def;
  try { def = generateLevel(k); } finally { if (saved) BOSSES[k] = saved; else delete BOSSES[k]; }
  const i = n - SUDIE_FIRST + 1;
  def.number = n; def.sudie = i; def.diffN = k; def.title = `Sudie ${i}`; def.levelName = S.title || '';
  def.chases = []; def.droppers = [];   // no chasing monsters or falling things in the hallways
  if (typeof schoolEnemies === 'function') schoolEnemies(def);   // paper balls, flying textbooks and pencil bugs (not graveyard monsters)
  def.decor = [];                       // no graveyard stuff (gravestones, dead trees) at school
  if (def.arena) def.arena.school = true; // the boss room is the school gym
  if (def.signs && def.signs.length) def.signs[0].text = i === 1 ? 'Welcome to SUDIE SPECTACULAR! 20 levels at school. Every 2nd level, one of your friends is the boss!' : S.boss ? `Sudie ${i}: a BOSS level! ${S.name} is waiting at the end.` : `Sudie ${i}: parkour time! Reach the portal.`;
  return def;
}
for (let n = SUDIE_FIRST; n < SUDIE_FIRST + SUDIE_COUNT; n++) LEVELS[n] = () => buildSudieLevel(n);

// the school look: white brick walls, green lockers, green-and-yellow everything
const SUDIE_THEME = {
  school: true,
  sky: ['#e8e6e0', '#dedcd4', '#d4d2ca', '#c8c6be'], star: '#ffffff', moon: [255, 255, 255],
  far: ['#d0cec6', '#c4c2ba'], mid: ['#b8b6ae', '#a8a69e'], near: ['#2a5a3a', '#1e4a2e'],
  castle: '#c8c6be', windows: '#ffe680', tree: '#1e4a2e', bgTree: '#2a5a3a',
  fog: [255, 255, 255], haze: [255, 255, 240],
  stone: [150, 150, 146], grass: ['#3a8a4a', '#2a6a3a', '#4aa85a', '#1e4a2e', '#3a8a4a'], grassTop: ['#4aa85a', '#1e4a2e'], moss: [70, 140, 80],
  leaves: ['#ffd030', '#3a8a4a', '#ffffff', '#2a6a3a'], dark: [40, 44, 40], ambient: 0.08,   // bright: the school lights are on
  liquid: ['#fff2a0', '#ffd030', '#c89a10', '#4a3a04'], bubble: [255, 240, 160], fire: ['#ffffff', '#ffd030', '#c86a10'], fireGlow: '#ffd030',
  spike: ['#f0f0f0', '#a0a0a8', '#3a3a44', 'rgba(255,210,60,0.4)'], crystal: '#ffd030',
};

// the SUDIE crest: a gold lion head (sharp, angular, front-facing) on a navy shield with white stars,
// green leaves at the bottom and SUDIE across the top. (Our own drawing in the style of the school's logo.)
// Oliver's own crest picture (the lion part): images/sudie-crest.png. If it hasn't loaded yet, the drawn lion is used.
const SUDIE_CREST = (() => { try { const im = new Image(); im.src = (location.pathname.includes('/_src/') ? '../' : '') + 'images/sudie-crest.png'; return im; } catch (e) { return null; } })();
function drawSudieLion(ctx, x, y, s) {
  if (SUDIE_CREST && SUDIE_CREST.complete && SUDIE_CREST.naturalWidth) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const shield = (k) => { ctx.beginPath(); ctx.moveTo(-56 * k, -62 * k); ctx.lineTo(56 * k, -62 * k); ctx.lineTo(56 * k, 12 * k); ctx.quadraticCurveTo(54 * k, 52 * k, 0, 78 * k); ctx.quadraticCurveTo(-54 * k, 52 * k, -56 * k, 12 * k); ctx.closePath(); };
    ctx.fillStyle = '#f2c14e'; shield(1); ctx.fill();
    ctx.save(); shield(0.94); ctx.clip();
    ctx.fillStyle = '#1c2a5e'; ctx.fillRect(-60, -64, 120, 150);
    ctx.drawImage(SUDIE_CREST, -73, -32, 136, 136 * SUDIE_CREST.naturalHeight / SUDIE_CREST.naturalWidth);   // zoomed so only the navy, stars and lion show
    ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 19px Nunito, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SUDIE', 0, -38); ctx.textAlign = 'left';
    ctx.restore();
    return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const NAVY = '#1c2a5e', GOLD = '#f2c14e', GOLD2 = '#d9a334', GREEN = '#2a8a4a';
  // the shield
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(-56, -62); ctx.lineTo(56, -62); ctx.lineTo(56, 12); ctx.quadraticCurveTo(54, 52, 0, 78); ctx.quadraticCurveTo(-54, 52, -56, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = NAVY; ctx.beginPath(); ctx.moveTo(-52, -58); ctx.lineTo(52, -58); ctx.lineTo(52, 12); ctx.quadraticCurveTo(50, 48, 0, 73); ctx.quadraticCurveTo(-50, 48, -52, 12); ctx.closePath(); ctx.fill();
  // SUDIE across the top
  ctx.fillStyle = '#ffffff'; ctx.font = '900 19px Nunito, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SUDIE', 0, -38); ctx.textAlign = 'left';
  // white stars down both sides
  const star = (sx, sy, r) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = '#ffffff'; for (const k of [-1, 1]) { star(k * 40, -18, 6); star(k * 42, 0, 5); star(k * 38, 17, 4.2); }
  // the LION: an angular gold head, the mane in sharp pointed shapes falling to a point under the chin
  ctx.save(); ctx.translate(0, 8);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(10, -33); ctx.lineTo(18, -36); ctx.lineTo(22, -28); ctx.lineTo(29, -24); ctx.lineTo(28, -14); ctx.lineTo(33, -6); ctx.lineTo(28, 2); ctx.lineTo(31, 12);
  ctx.lineTo(23, 16); ctx.lineTo(22, 26); ctx.lineTo(12, 28); ctx.lineTo(7, 38); ctx.lineTo(0, 44); ctx.lineTo(-7, 38); ctx.lineTo(-12, 28); ctx.lineTo(-22, 26); ctx.lineTo(-23, 16); ctx.lineTo(-31, 12); ctx.lineTo(-28, 2); ctx.lineTo(-33, -6); ctx.lineTo(-28, -14); ctx.lineTo(-29, -24); ctx.lineTo(-22, -28); ctx.lineTo(-18, -36); ctx.lineTo(-10, -33); ctx.closePath(); ctx.fill();
  // thin navy wedges split the mane into sharp locks, radiating out from the face
  ctx.fillStyle = NAVY;
  for (const [a, r1, r2] of [[-2.3, 20, 34], [-1.9, 21, 35], [-1.2, 21, 35], [-0.8, 20, 34], [-0.3, 22, 32], [0.3, 22, 32], [0.75, 20, 33], [1.15, 20, 36], [1.95, 20, 36], [2.4, 20, 33], [2.85, 22, 32], [3.45, 22, 32]]) {
    const w = 0.07; Draw.poly(ctx, [Math.cos(a - w) * r1, Math.sin(a - w) * r1 - 2, Math.cos(a) * r2, Math.sin(a) * r2 - 2, Math.cos(a + w) * r1, Math.sin(a + w) * r1 - 2]);
  }
  // the FACE: a lighter gold shape inside the mane, outlined in navy
  const face = [[0, -26], [9, -24], [15, -18], [16, -6], [14, 6], [10, 16], [5, 24], [0, 27], [-5, 24], [-10, 16], [-14, 6], [-16, -6], [-15, -18], [-9, -24]];
  ctx.fillStyle = NAVY; ctx.beginPath(); face.forEach(([fx, fy], i) => (i ? ctx.lineTo(fx * 1.1, fy * 1.08) : ctx.moveTo(fx * 1.1, fy * 1.08))); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd56a'; ctx.beginPath(); face.forEach(([fx, fy], i) => (i ? ctx.lineTo(fx, fy) : ctx.moveTo(fx, fy))); ctx.closePath(); ctx.fill();
  ctx.fillStyle = NAVY;
  for (const k of [-1, 1]) {
    Draw.poly(ctx, [k * 2, -11, k * 13, -14, k * 14, -11, k * 4, -8]);              // heavy brow
    Draw.poly(ctx, [k * 4, -6, k * 12, -8.5, k * 10, -3.5]);                          // fierce eye
    Draw.poly(ctx, [k * 3, -1, k * 9, 2, k * 6, 10, k * 3.5, 6]);                     // side of the nose
    Draw.poly(ctx, [k * 9, 7, k * 13, 6, k * 9, 13]);                                  // whisker pad line
  }
  Draw.poly(ctx, [-6, 5, 6, 5, 4, 9, 0, 11, -4, 9]);                                    // broad nose
  Draw.poly(ctx, [-0.8, 11, 0.8, 11, 0.8, 14, -0.8, 14]); Draw.poly(ctx, [-6, 16, 0, 13.5, 6, 16, 0, 15]);   // mouth
  Draw.poly(ctx, [-2, 19, 2, 19, 0, 24]);                                                // chin
  Draw.poly(ctx, [-1, -24, 1, -24, 0.6, -14, -0.6, -14]);                                // forehead line
  // green leaves at the bottom
  ctx.fillStyle = GREEN;
  for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(k * (44 - i * 9), 44 + i * 7); ctx.rotate(k * (0.9 + i * 0.12)); Draw.ell(ctx, 0, 0, 3.4, 7.5); ctx.restore(); }
  ctx.restore();
}

// the school hallway background (used instead of the night sky)
function drawSchoolBack(ctx, camX, camY, t) {
  // white brick wall
  ctx.fillStyle = '#ecebe6'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const bw = 64, bh = 26, ox = (camX * 0.3) % (bw * 2), oy = (camY * 0.3) % (bh * 2);
  ctx.strokeStyle = 'rgba(150,148,140,0.55)'; ctx.lineWidth = 2;
  for (let row = -2; row < VIEW_H / bh + 2; row++) {
    const y = row * bh - oy, shift = row % 2 ? bw / 2 : 0;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
    for (let c = -2; c < VIEW_W / bw + 3; c++) { const x = c * bw - ox + shift; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + bh); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H * 0.35);
  // ceiling lights
  for (let i = -1; i < VIEW_W / 360 + 2; i++) {
    const x = i * 360 - (camX * 0.3) % 360 + 80;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 0, 160, 10); ctx.fillStyle = 'rgba(255,255,230,0.25)'; Draw.poly(ctx, [x - 30, 10, x + 190, 10, x + 230, 120, x - 70, 120]);
  }
  // green-and-yellow stripe along the wall
  const sy = 250 - camY * 0.3;
  ctx.fillStyle = '#2a8a4a'; ctx.fillRect(0, sy, VIEW_W, 14); ctx.fillStyle = '#ffd030'; ctx.fillRect(0, sy + 14, VIEW_W, 6);
  // the SUDIE lion, every so often
  const lp = 1400, lx = ((-camX * 0.3) % lp + lp) % lp;
  for (const x of [lx - lp, lx, lx + lp]) if (x > -150 && x < VIEW_W + 150) drawSudieLion(ctx, x + 200, 120 - camY * 0.3, 1.25);
  // a long row of green lockers
  const ly = 290 - camY * 0.3, lw = 46, lo = (camX * 0.3) % lw;
  for (let i = -1; i < VIEW_W / lw + 2; i++) {
    const x = i * lw - lo;
    ctx.fillStyle = i % 2 ? '#2a7a42' : '#2e8448'; ctx.fillRect(x, ly, lw - 3, 190);
    ctx.fillStyle = '#226a38'; ctx.fillRect(x + lw - 3, ly, 3, 190);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let v = 0; v < 4; v++) ctx.fillRect(x + 10, ly + 14 + v * 6, lw - 23, 2.5);   // vents
    ctx.fillStyle = '#c8c8c0'; ctx.fillRect(x + lw - 13, ly + 80, 4, 16);                                                // handle
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, ly, 5, 190);
  }
  ctx.fillStyle = '#1e5a30'; ctx.fillRect(0, ly - 6, VIEW_W, 6);
}

// the boss room: the school GYM (white bricks, banners, a giant SUDIE lion and two basketball hoops)
function drawSchoolGym(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#efeee8'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(150,148,140,0.5)'; ctx.lineWidth = 2;
  for (let r = 0; r * 26 < h; r++) { const yy = y + r * 26; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); for (let xx = x + (r % 2 ? 32 : 0); xx < x + w; xx += 64) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 26); ctx.stroke(); } }
  ctx.fillStyle = '#2a8a4a'; ctx.fillRect(x, y + h - 90, w, 60); ctx.fillStyle = '#ffd030'; ctx.fillRect(x, y + h - 30, w, 8);   // green wall pad + yellow stripe
  for (let i = 0; i < 4; i++) {   // hanging green-and-yellow banners
    const bx = x + 60 + i * (w - 120) / 3;
    ctx.fillStyle = i % 2 ? '#ffd030' : '#2a8a4a'; Draw.poly(ctx, [bx - 22, y + 10, bx + 22, y + 10, bx + 22, y + 80, bx, y + 96, bx - 22, y + 80]);
    ctx.fillStyle = i % 2 ? '#2a8a4a' : '#ffd030'; ctx.font = '900 16px Nunito, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('S', bx, y + 56); ctx.textAlign = 'left';
  }
  for (const hx of [x + 70, x + w - 70]) {   // basketball hoops
    ctx.fillStyle = '#ffffff'; ctx.fillRect(hx - 30, y + 120, 60, 40); ctx.strokeStyle = '#d8321e'; ctx.lineWidth = 3; ctx.strokeRect(hx - 30, y + 120, 60, 40); ctx.strokeRect(hx - 12, y + 136, 24, 18);
    ctx.strokeStyle = '#ff7a1a'; ctx.beginPath(); ctx.ellipse(hx, y + 162, 14, 4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; for (let k = -12; k <= 12; k += 6) Draw.line(ctx, hx + k, y + 163, hx + k * 0.6, y + 182);
  }
  drawSudieLion(ctx, x + w / 2, y + h * 0.36, 1.9);   // the giant crest in the middle
}
