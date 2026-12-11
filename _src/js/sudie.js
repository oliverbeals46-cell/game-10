// SUDIE SPECTACULAR: 10 levels at school (white bricks, green lockers, the green-and-yellow SUDIE lion).
// Every 2nd level ends with one of your friends as the boss: Baby Phonk, Ben, Silas, then Oliver.
// It has its own button on the menu. Level numbers 3001–3010 (saved as l3001 ... l3010).
const SUDIE_FIRST = 3001, SUDIE_COUNT = 10;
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
  { base: 19 },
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
  def.decor = [];                       // no graveyard stuff (gravestones, dead trees) at school
  if (def.arena) def.arena.school = true; // the boss room is the school gym
  if (def.signs && def.signs.length) def.signs[0].text = i === 1 ? 'Welcome to SUDIE SPECTACULAR! 10 levels at school. Every 2nd level, one of your friends is the boss!' : S.boss ? `Sudie ${i}: a BOSS level! ${S.name} is waiting at the end.` : `Sudie ${i}: parkour time! Reach the portal.`;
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

// the SUDIE lion: a real-looking lion head in green and yellow (a flowing mane, a strong face), over a SUDIE banner
function drawSudieLion(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const G1 = '#14522c', G2 = '#1e6e3a', G3 = '#2e8f4c', Y1 = '#ffd84a', Y2 = '#f2b824', Y3 = '#c88a10';
  // the MANE: long flowing pointed locks all around, darker at the back, lighter in front
  const lock = (ang, len, w, col, hi, bend = 0.5) => {   // a flowing lock of mane that curves as it goes out
    ctx.save(); ctx.rotate(ang);
    const tx = w * bend * 2.2, r = w * 0.55;   // a thick lock with a soft, rounded tip (fluffy, not spiky)
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 1.1, len * 0.5, tx - r * 1.3, len * 0.75, tx - r, len - r * 0.4); ctx.arc(tx, len - r * 0.4, r, Math.PI, 0, true); ctx.bezierCurveTo(tx + r * 0.6, len * 0.6, w * 1.15, len * 0.35, w, 0); ctx.closePath(); ctx.fill();
    if (hi) { ctx.strokeStyle = hi; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(0, len * 0.45, w * bend * 1.5, len * 0.7, w * bend * 2.6, len * 0.92); ctx.stroke(); }
    ctx.restore();
  };
  // a big round mane, fuller and longer under the chin, with locks swirling the same way
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, down = Math.max(0, Math.sin(a + Math.PI / 2)); lock(a, 38 + down * 14 + (i % 2) * 4, 14, G1, null, 0.55); }
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2 + 0.12, down = Math.max(0, Math.sin(a + Math.PI / 2)); lock(a, 32 + down * 12 + (i % 3) * 2, 13, G2, G3, 0.5); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2, down = Math.max(0, Math.sin(a + Math.PI / 2)); lock(a, 27 + down * 10, 11, G3, Y2, 0.45); }
  ctx.fillStyle = G2; Draw.ell(ctx, 0, 4, 31, 33);
  // ears
  for (const sx of [-1, 1]) { ctx.fillStyle = Y2; Draw.ell(ctx, sx * 19, -24, 7, 8, sx * 0.4); ctx.fillStyle = G1; Draw.ell(ctx, sx * 19, -23, 3.5, 4.5, sx * 0.4); }
  // the FACE: broad forehead and cheeks, narrowing into a big muzzle
  ctx.fillStyle = lin(ctx, 0, -26, 0, 30, [Y1, Y2, Y3]);
  ctx.beginPath(); ctx.moveTo(0, -27); ctx.bezierCurveTo(17, -27, 25, -14, 23, 2); ctx.bezierCurveTo(22, 14, 15, 22, 9, 28); ctx.quadraticCurveTo(0, 33, -9, 28); ctx.bezierCurveTo(-15, 22, -22, 14, -23, 2); ctx.bezierCurveTo(-25, -14, -17, -27, 0, -27); ctx.fill();
  ctx.fillStyle = 'rgba(30,110,58,0.28)';   // green shading: down the nose bridge and under the cheekbones
  Draw.poly(ctx, [-5, -18, 5, -18, 6, 4, -6, 4]); Draw.poly(ctx, [-22, 2, -12, 6, -10, 18, -16, 20]); Draw.poly(ctx, [22, 2, 12, 6, 10, 18, 16, 20]);
  ctx.strokeStyle = 'rgba(20,82,44,0.5)'; ctx.lineWidth = 1.1;   // forehead lines
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 3, -24); ctx.quadraticCurveTo(k * 6, -17, k * 4.5, -11); ctx.stroke(); }
  // strong brow ridge and narrow, fierce eyes
  ctx.fillStyle = G1; for (const k of [-1, 1]) Draw.poly(ctx, [k * 3, -12, k * 17, -13, k * 18, -10, k * 4, -8]);
  for (const k of [-1, 1]) {
    ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.moveTo(k * 5, -6); ctx.quadraticCurveTo(k * 11, -10.5, k * 16, -7.5); ctx.quadraticCurveTo(k * 11, -3.5, k * 5, -6); ctx.fill();
    ctx.fillStyle = G2; Draw.circ(ctx, k * 10.5, -6.8, 2.3); ctx.fillStyle = '#0a1a10'; Draw.ell(ctx, k * 10.5, -6.8, 0.9, 2); ctx.fillStyle = '#fff'; Draw.circ(ctx, k * 11.2, -7.6, 0.6);
    ctx.strokeStyle = G1; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(k * 4.5, -6.2); ctx.quadraticCurveTo(k * 11, -11, k * 16.5, -7.4); ctx.stroke();
  }
  // muzzle: two puffy whisker pads, a broad nose, a mouth and chin
  ctx.fillStyle = Y1; Draw.ell(ctx, -6.5, 14, 8, 6.5); Draw.ell(ctx, 6.5, 14, 8, 6.5); Draw.ell(ctx, 0, 24, 6, 4);
  ctx.fillStyle = 'rgba(20,82,44,0.6)'; for (const [wx, wy] of [[-9, 13], [-6, 15], [-10, 17], [-4, 12.5], [9, 13], [6, 15], [10, 17], [4, 12.5]]) Draw.circ(ctx, wx, wy, 0.7);   // whisker dots
  ctx.fillStyle = G1; ctx.beginPath(); ctx.moveTo(-7, 4); ctx.quadraticCurveTo(0, 2, 7, 4); ctx.quadraticCurveTo(6, 9, 0, 11); ctx.quadraticCurveTo(-6, 9, -7, 4); ctx.fill();   // broad nose
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; Draw.ell(ctx, -2, 5, 2.4, 1);
  ctx.strokeStyle = G1; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, 16); ctx.moveTo(-8, 19); ctx.quadraticCurveTo(-3, 18, 0, 16); ctx.quadraticCurveTo(3, 18, 8, 19); ctx.stroke();
  // the banner
  ctx.fillStyle = G1; Draw.rr(ctx, -50, 46, 100, 28, 6); ctx.fill();
  ctx.fillStyle = Y1; Draw.rr(ctx, -47, 49, 94, 22, 4); ctx.fill();
  ctx.fillStyle = G1; ctx.font = '900 19px Nunito, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SUDIE', 0, 67); ctx.textAlign = 'left';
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
  for (const x of [lx - lp, lx, lx + lp]) if (x > -150 && x < VIEW_W + 150) drawSudieLion(ctx, x + 200, 140 - camY * 0.3, 1.0);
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
  drawSudieLion(ctx, x + w / 2, y + h * 0.42, 1.6);   // the giant lion in the middle
}
