// SUDIE SPECTACULAR SEASON 2: AFTER DARK. 24 more levels at school... at NIGHT.
// Every 2nd level is a boss: 6 brand-new school monsters, plus ROUND 2 rematches with Silas, Besoo, Noah and James.
// Level numbers 3101–3124 (saved as l3101 ... l3124). Boss rooms: cafeteria, gym, library, science lab, hallway, roof.
var SUDIE2_FIRST = 3101, SUDIE2_COUNT = 48;   // 1–24: Season 2. 25–36 (3125–3136): FIELD TRIP
var S2_LAST = 24;
var S2_CHAPTERS = [{ tab: 2, from: 1, to: 24, name: 'Season 2', big: 'SEASON 2' }, { tab: 3, from: 25, to: 36, name: 'Field Trip', big: 'FIELD TRIP' }, { tab: 4, from: 37, to: 48, name: 'Snow Day', big: 'SNOW DAY' }];
function s2Chapter(i) { return S2_CHAPTERS.find((c) => i >= c.from && i <= c.to) || S2_CHAPTERS[0]; }
function sudie2Label(i, big) { const c = s2Chapter(i), k = i - c.from + 1; return big ? `${c.big} - ${k}` : `${c.name} · ${k}`; }
function sudie2LabelOld(i, big) { return i > S2_LAST ? (big ? `FIELD TRIP - ${i - S2_LAST}` : `Field Trip · ${i - S2_LAST}`) : (big ? `SEASON 2 - ${i}` : `Season 2 · ${i}`); }
var SUDIE2_LEVELS = [
  { base: 33 },
  { base: 34, boss: 'meatloaf', name: 'MEATLOAF MONSTER', title: 'Mystery Meat', room: 'cafe', sign: 'The MEATLOAF MONSTER is in the cafeteria. It throws slop, flings lunch trays and dumps milk cartons from the ceiling. GROSS!' },
  { base: 36 },
  { base: 38, boss: 'silas2', name: 'SILAS 2.0', title: 'Taki Sword: Round 2', room: 'gym', sign: 'SILAS is BACK, and his Taki sword is even bigger. ROUND 2!' },
  { base: 39 },
  { base: 41, boss: 'coachbot', name: 'COACH-BOT 3000', title: 'Gym Class Hero', room: 'gym', sign: 'COACH-BOT 3000 runs the gym at night. DODGEBALLS, whistle blasts and laps. Drop and give him 20!' },
  { base: 43 },
  { base: 44, boss: 'shush', name: 'MISS SHUSH', title: 'Library Ghost', room: 'library', sign: 'MISS SHUSH haunts the library. She throws books and her SHHHH waves hurt. Do NOT be loud.' },
  { base: 46 },
  { base: 48, boss: 'besoo2', name: 'BESOO 2.0', title: 'Mega Scream', room: 'gym', sign: 'BESOO is BACK and LOUDER than ever. ROUND 2! Jump those shockwaves!' },
  { base: 49 },
  { base: 51, boss: 'erupto', name: 'ERUPTO', title: 'Science Fair Disaster', room: 'lab', sign: 'ERUPTO, the science fair volcano, came ALIVE. Lava rain, lava blobs and bubbling beakers!' },
  { base: 53 },
  { base: 54, boss: 'noah2', name: 'NOAH 2.0', title: 'Checkmate: Round 2', room: 'library', sign: 'NOAH is BACK with more chess pieces, more Chromebooks... and more OLIVIA. ROUND 2!' },
  { base: 56 },
  { base: 58, boss: 'hallmon', name: 'HALL MONITOR 9000', title: 'No Running!', room: 'hall', sign: 'HALL MONITOR 9000 guards the halls. Detention slips, red lasers and a siren. NO RUNNING IN THE HALLS!' },
  { base: 59 },
  { base: 61, boss: 'james2', name: 'JAMES 2.0', title: 'Boom, Caroline: Round 2', room: 'gym', sign: 'JAMES is BACK. More Caroline, more rizz. ROUND 2!' },
  { base: 63 },
  { base: 64, boss: 'thetest', name: 'THE TEST', title: 'Testing Week', room: 'class', sign: 'THE TEST is waiting. It drops the giant RESET TICKET bomb (MOVE when you see it!), throws ACP grenades and shoots test papers!' },
  { base: 65 },
  { base: 67, boss: 'douglas', name: 'MISS DOUGLAS', title: 'Pop Quiz', room: 'class', sign: 'MISS DOUGLAS is past this gate. HOMEWORK falls from the ceiling, POP QUIZZES fly at you, and she throws ACP grenades. Pencils out!' },
  { base: 68 },
  { base: 70, boss: 'nightprin', name: 'THE NIGHT PRINCIPAL', title: 'Final Bell', room: 'roof', sign: 'THE NIGHT PRINCIPAL, the FINAL boss of Season 2, is on the roof. Bells, detention slips and the LOUDSPEAKER. This is it!' },
  // ---- FIELD TRIP: the class goes to the museum (daytime) ----
  { base: 35, trip: true, bus: true },
  { base: 37, trip: true, bus: true },
  { base: 40, trip: true, bus: true },
  { base: 42, trip: true, boss: 'trex', name: 'T-REX BONES', title: 'Dinosaur Hall', room: 'museum', sign: 'T-REX BONES is past this gate. The dinosaur skeleton came ALIVE. Bone throws, ROARS and stomps that drop rocks!' },
  { base: 45, trip: true },
  { base: 47, trip: true },
  { base: 50, trip: true },
  { base: 52, trip: true, boss: 'mummy', name: 'THE MUMMY', title: 'Ancient Egypt Wing', room: 'museum', sign: 'THE MUMMY is past this gate. Bandage wraps slow you down, scarab beetles fly, and sand pours from the ceiling!' },
  { base: 55, trip: true },
  { base: 57, trip: true },
  { base: 60, trip: true, bus: true },
  { base: 64, trip: true, boss: 'schoolbus', name: 'THE BUS', title: 'Ride Home', room: 'parking', sign: 'THE BUS is past this gate: the school bus came alive and it does NOT want to drive you home. It CHARGES, honks, and throws backpacks. Jump over it!' },
  // ---- SNOW DAY: the schoolyard is buried in snow. SNOWBALL WAR! ----
  { base: 36, snow: true },
  { base: 38, snow: true },
  { base: 41, snow: true },
  { base: 44, snow: true, boss: 'frosty', name: 'FROSTY THE BULLY', title: 'King of the Snow Fort', room: 'snowyard', sign: 'FROSTY THE BULLY is past this gate: a GIANT snowman who rules the snow fort. Snowball barrages, ice slides and he rolls into a giant snowball!' },
  { base: 46, snow: true },
  { base: 49, snow: true },
  { base: 52, snow: true },
  { base: 55, snow: true, boss: 'yeti', name: 'THE YETI JANITOR', title: 'Do Not Track Snow Inside', room: 'snowyard', sign: 'THE YETI JANITOR is past this gate. He is FURIOUS that you tracked snow in. Mop swings, icicles and slippery puddles!' },
  { base: 58, snow: true },
  { base: 60, snow: true },
  { base: 62, snow: true },
  { base: 66, snow: true, boss: 'snowplow', name: 'THE SNOWPLOW', title: 'Plowed', sign: 'THE SNOWPLOW, the FINAL Snow Day boss, is past this gate. It plows snow walls at you, shoots ice chunks and CHARGES. Jump over it!', room: 'snowyard' },
];
var isSudie2 = (n) => n >= SUDIE2_FIRST && n < SUDIE2_FIRST + SUDIE2_COUNT;

function buildSudie2Level(n) {
  const i = n - SUDIE2_FIRST + 1, S = SUDIE2_LEVELS[i - 1], k = S.base;
  if (S.bus) return buildBusLevel(n, i, S);
  const saved = BOSSES[k];
  if (S.boss) BOSSES[k] = { id: S.boss, name: S.name, sign: S.sign }; else delete BOSSES[k];
  let def;
  try { def = generateLevel(k); } finally { if (saved) BOSSES[k] = saved; else delete BOSSES[k]; }
  def.number = n; def.sudie2 = i; def.trip = !!S.trip; def.snow = !!S.snow; def.diffN = k; def.title = sudie2Label(i); def.levelName = S.title || '';
  def.chases = []; def.droppers = []; def.decor = [];
  if (typeof schoolEnemies === 'function') schoolEnemies(def);   // paper balls, flying textbooks and pencil bugs (not graveyard monsters)
  if (def.arena) { def.arena.school = true; def.arena.room = S.room || 'gym'; def.arena.night = true; def.arena.trip = !!S.trip; def.arena.snow = !!S.snow; }
  if (def.signs && def.signs.length) def.signs[0].text = S.snow ? (i === 37 ? 'SNOW DAY!! School is OPEN but the whole schoolyard is buried in snow... and everyone is in a SNOWBALL WAR. 12 levels, 3 bosses!' : S.boss ? `Snow Day ${i - 36}: BOSS! ${S.name} is waiting.` : `Snow Day ${i - 36}: watch out for snowballs!`) : S.trip ? (i === S2_LAST + 1 ? 'FIELD TRIP! The whole class is on the BUS to the MUSEUM. 12 levels, 3 bosses. Hold on to the seats!' : S.bus ? `Field Trip ${i - S2_LAST}: on the BUS! Hop over the seats.` : S.boss ? `Field Trip ${i - S2_LAST}: BOSS! ${S.name} is waiting.` : `Field Trip ${i - S2_LAST}: keep up with the class!`) : i === 1 ? 'SUDIE SEASON 2: AFTER DARK. You got locked in the school at NIGHT. 24 levels, 12 bosses. Find the way out!' : S.boss ? `Season 2 · ${i}: BOSS! ${S.name} is waiting.` : `Season 2 · ${i}: the dark halls. Keep moving.`;
  return def;
}
for (let n = SUDIE2_FIRST; n < SUDIE2_FIRST + SUDIE2_COUNT; n++) LEVELS[n] = () => buildSudie2Level(n);

// ---------- the night school look ----------
function drawNightTint(ctx, camX, camY, t) {
  ctx.fillStyle = 'rgba(8,12,40,0.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // moonlit windows high on the wall
  const wp = 520, wx = ((-camX * 0.3) % wp + wp) % wp;
  for (const x0 of [wx - wp, wx, wx + wp]) {
    const x = x0 + 330, y = 40 - camY * 0.3; if (x < -120 || x > VIEW_W + 120) continue;
    ctx.fillStyle = '#1a2a5a'; ctx.fillRect(x, y, 90, 70); ctx.fillStyle = 'rgba(190,210,255,0.85)'; ctx.fillRect(x + 4, y + 4, 82, 62);
    ctx.fillStyle = '#fffbe0'; Draw.circ(ctx, x + 62, y + 22, 10); ctx.fillStyle = 'rgba(190,210,255,0.85)'; Draw.circ(ctx, x + 57, y + 19, 9);
    ctx.fillStyle = '#1a2a5a'; ctx.fillRect(x + 43, y, 4, 70); ctx.fillRect(x, y + 33, 90, 4);
    ctx.fillStyle = 'rgba(160,190,255,0.08)'; Draw.poly(ctx, [x, y + 70, x + 90, y + 70, x + 170, VIEW_H, x + 40, VIEW_H]);
  }
  // glowing red EXIT signs
  const ep = 900, ex = ((-camX * 0.3) % ep + ep) % ep;
  for (const x0 of [ex - ep, ex, ex + ep]) {
    const x = x0 + 120, y = 200 - camY * 0.3; if (x < -80 || x > VIEW_W + 80) continue;
    setGlow(ctx, '#ff2a2a', 16); ctx.fillStyle = '#3a0000'; ctx.fillRect(x, y, 56, 22); ctx.fillStyle = '#ff3a3a';
    ctx.font = '900 14px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('EXIT', x + 28, y + 16); ctx.textAlign = 'left'; clearGlow(ctx);
  }
  // a flickering hallway light
  if (Math.sin(t * 13) + Math.sin(t * 7.3) > 1.4) { ctx.fillStyle = 'rgba(255,255,220,0.05)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
}

function drawSchoolRoom(ctx, x, y, w, h, t, room) {
  const brick = (col, line) => {
    ctx.fillStyle = col; ctx.fillRect(x, y, w, h); ctx.strokeStyle = line; ctx.lineWidth = 2;
    for (let r = 0; r * 26 < h; r++) { const yy = y + r * 26; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); for (let xx = x + (r % 2 ? 32 : 0); xx < x + w; xx += 64) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 26); ctx.stroke(); } }
  };
  if (room === 'gym') { drawSchoolGym(ctx, x, y, w, h, t); }
  else if (room === 'cafe') {
    brick('#f2e8d8', 'rgba(160,140,110,0.45)');
    ctx.fillStyle = '#2a8a4a'; ctx.fillRect(x, y + h - 70, w, 70);
    for (let i = 0; i * 40 < w; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#2a8a4a'; ctx.fillRect(x + i * 40, y + h - 70, 40, 10); }
    // menu board
    const mx = x + w / 2 - 120; ctx.fillStyle = '#5a3a1a'; ctx.fillRect(mx - 8, y + 30, 256, 130); ctx.fillStyle = '#1e3a2a'; ctx.fillRect(mx, y + 38, 240, 114);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 20px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText("TODAY'S LUNCH", mx + 120, y + 66);
    ctx.font = '700 15px Nunito, sans-serif'; ctx.fillStyle = '#ffe680'; ctx.fillText('Mystery Meatloaf', mx + 120, y + 92); ctx.fillText('Mashed Potatoes', mx + 120, y + 114); ctx.fillText('Chocolate Milk', mx + 120, y + 136); ctx.textAlign = 'left';
    // lunch tables
    for (let i = 0; i < 3; i++) { const tx = x + 60 + i * (w - 200) / 2; ctx.fillStyle = '#c8a070'; ctx.fillRect(tx, y + h - 120, 140, 12); ctx.fillStyle = '#8a8a90'; ctx.fillRect(tx + 10, y + h - 108, 6, 38); ctx.fillRect(tx + 124, y + h - 108, 6, 38); ctx.fillStyle = '#ffffff'; ctx.fillRect(tx + 30, y + h - 128, 22, 8); ctx.fillStyle = '#c84a2a'; ctx.fillRect(tx + 90, y + h - 134, 12, 14); }
  } else if (room === 'library') {
    ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x, y, w, h);
    const cols = ['#c83a3a', '#2a6ac8', '#2a8a4a', '#e8b030', '#8a3ac8', '#e86a2a', '#2aa8a8'];
    for (let s = 0; s * 70 < h - 60; s++) {
      const sy = y + 20 + s * 70; ctx.fillStyle = '#5a3a22'; ctx.fillRect(x, sy + 56, w, 8);
      let bx = x + 6, k = s * 3; while (bx < x + w - 10) { const bw = 10 + (k * 7) % 9, bh = 38 + (k * 13) % 16; ctx.fillStyle = cols[k % cols.length]; ctx.fillRect(bx, sy + 56 - bh, bw, bh); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(bx + 2, sy + 60 - bh, bw - 4, 2); bx += bw + 2; k++; }
    }
    ctx.fillStyle = '#ffffff'; ctx.font = '900 26px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#1e1208'; ctx.fillRect(x + w / 2 - 110, y + 6, 220, 40); ctx.fillStyle = '#ffe680'; ctx.fillText('QUIET PLEASE', x + w / 2, y + 36); ctx.textAlign = 'left';
  } else if (room === 'lab') {
    ctx.fillStyle = '#dfe8ea'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(120,140,150,0.4)'; ctx.lineWidth = 2; for (let xx = x; xx < x + w; xx += 48) { ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx, y + h); ctx.stroke(); } for (let yy = y; yy < y + h; yy += 48) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
    // periodic table poster
    const px = x + 40, py = y + 30; ctx.fillStyle = '#ffffff'; ctx.fillRect(px, py, 200, 110);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) if (!(r < 2 && c > 1 && c < 10)) { ctx.fillStyle = ['#ff9a9a', '#ffd27a', '#9ae0a0', '#9ac8ff', '#d4a8ff'][(r + c) % 5]; ctx.fillRect(px + 6 + c * 16, py + 8 + r * 16, 14, 14); }
    // beakers on the counter
    ctx.fillStyle = '#2a2a2e'; ctx.fillRect(x, y + h - 110, w, 14);
    for (let i = 0; i < 6; i++) { const bx = x + w - 340 + i * 52, col = ['#5aff7a', '#ff5ad8', '#5ad8ff'][i % 3]; setGlow(ctx, col, 10); ctx.fillStyle = col; ctx.fillRect(bx, y + h - 140 + Math.sin(t * 3 + i) * 2, 26, 30); clearGlow(ctx); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.strokeRect(bx, y + h - 148, 26, 38); }
    ctx.fillStyle = '#c8321e'; ctx.font = '900 22px Nunito, sans-serif'; ctx.fillText('SCIENCE FAIR', x + w / 2 - 70, y + 50);
  } else if (room === 'hall') {
    if (typeof drawSchoolBack === 'function') { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); drawSchoolBack(ctx, x, 0, t); ctx.restore(); }
    // a spinning red siren glow
    const a = t * 4; ctx.fillStyle = `rgba(255,40,40,${0.08 + 0.08 * Math.max(0, Math.sin(a))})`; ctx.fillRect(x, y, w, h);
  } else if (room === 'snowyard') {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); drawSnowYard(ctx, x, 0, t); ctx.restore();
  } else if (room === 'museum') {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x, y, w, h);
    for (let c = 0; c < 6; c++) { const cx = x + 30 + c * (w - 60) / 5; ctx.fillStyle = '#f4ecd8'; ctx.fillRect(cx - 14, y + 40, 28, h - 110); ctx.fillStyle = '#d0c4a8'; ctx.fillRect(cx - 18, y + 30, 36, 12); ctx.fillRect(cx - 18, y + h - 74, 36, 10); }   // columns
    ctx.fillStyle = '#8a1a1a'; ctx.fillRect(x + w / 2 - 150, y + 6, 300, 34); ctx.fillStyle = '#ffe8a0'; ctx.font = '900 20px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('CITY MUSEUM', x + w / 2, y + 30); ctx.textAlign = 'left';
    ctx.strokeStyle = '#c8b890'; ctx.lineWidth = 2; for (let k = 0; k < 7; k++) { const fx = x + 80 + k * (w - 160) / 6; ctx.fillStyle = '#5a3a1a'; ctx.fillRect(fx - 22, y + 90, 44, 56); ctx.fillStyle = ['#7a9ab8', '#c8a060', '#8ab87a', '#c87a6a'][k % 4]; ctx.fillRect(fx - 18, y + 94, 36, 48); }   // paintings
    ctx.fillStyle = '#b8a888'; ctx.fillRect(x, y + h - 64, w, 64); ctx.strokeStyle = '#a89878'; for (let xx = x; xx < x + w; xx += 60) Draw.line(ctx, xx, y + h - 64, xx, y + h);
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 4; k++) { const px = x + 40 + k * 60; ctx.moveTo(px, y + h - 100); ctx.quadraticCurveTo(px + 30, y + h - 86, px + 60, y + h - 100); } ctx.stroke();   // velvet rope
  } else if (room === 'parking') {
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ff9a5a'); g.addColorStop(1, '#ffd8a0'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);   // sunset
    setGlow(ctx, '#fff0a0', 30); ctx.fillStyle = '#fff4c0'; Draw.circ(ctx, x + w * 0.75, y + 110, 46); clearGlow(ctx);
    ctx.fillStyle = '#c8a888'; ctx.fillRect(x + 40, y + 120, 300, h - 190); ctx.fillStyle = '#e8d8c0'; for (let k = 0; k < 5; k++) ctx.fillRect(x + 60 + k * 56, y + 130, 18, h - 210);   // the museum
    ctx.fillStyle = '#4a4a52'; ctx.fillRect(x, y + h - 70, w, 70); ctx.fillStyle = '#ffd040'; for (let xx = x + 20; xx < x + w; xx += 90) ctx.fillRect(xx, y + h - 40, 50, 5);   // parking lines
  } else if (room === 'class') {
    brick('#eef0e6', 'rgba(150,150,140,0.45)');
    const bx = x + w / 2 - 210; ctx.fillStyle = '#8a6a3a'; ctx.fillRect(bx - 10, y + 26, 440, 170); ctx.fillStyle = '#1e3a2a'; ctx.fillRect(bx, y + 36, 420, 150);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 30px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TESTING WEEK', bx + 210, y + 80);
    ctx.font = '700 18px Nunito, sans-serif'; ctx.fillStyle = '#ffe680'; ctx.fillText('ACP today  ·  No talking  ·  Fill in the bubbles', bx + 210, y + 114); ctx.fillStyle = '#ffaaaa'; ctx.fillText('Homework due TOMORROW', bx + 210, y + 146); ctx.textAlign = 'left';
    ctx.fillStyle = '#c8c8c0'; ctx.fillRect(bx + 30, y + 186, 60, 6);
    for (let i = 0; i < 5; i++) { const dx = x + 30 + i * (w - 120) / 4; ctx.fillStyle = '#c8a070'; ctx.fillRect(dx, y + h - 110, 70, 10); ctx.fillStyle = '#5a5a66'; ctx.fillRect(dx + 8, y + h - 100, 5, 40); ctx.fillRect(dx + 57, y + h - 100, 5, 40); ctx.fillStyle = '#ffffff'; ctx.fillRect(dx + 20, y + h - 116, 26, 6); }
    ctx.fillStyle = '#ffffff'; Draw.circ(ctx, x + w - 70, y + 60, 26); ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + w - 70, y + 60, 26, 0, Math.PI * 2); ctx.stroke(); Draw.line(ctx, x + w - 70, y + 60, x + w - 70, y + 42); Draw.line(ctx, x + w - 70, y + 60, x + w - 56, y + 60);   // the clock: midnight
  } else if (room === 'roof') {
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#05081e'); g.addColorStop(1, '#2a1a4a'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 70; i++) { const sx = x + (i * 137) % w, sy = y + (i * 71) % (h * 0.6); ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 2 + i)})`; ctx.fillRect(sx, sy, 2, 2); }
    setGlow(ctx, '#fff4c0', 30); ctx.fillStyle = '#fff8dc'; Draw.circ(ctx, x + w - 140, y + 80, 44); clearGlow(ctx);
    for (let i = 0; i * 60 < w; i++) { const bh = 60 + (i * 37) % 120; ctx.fillStyle = '#0a0a1e'; ctx.fillRect(x + i * 60, y + h - 70 - bh, 56, bh); ctx.fillStyle = '#ffe680'; for (let k = 0; k < 6; k++) if ((i + k) % 3) ctx.fillRect(x + i * 60 + 8 + (k % 3) * 16, y + h - 60 - bh + Math.floor(k / 3) * 20, 8, 10); }
    ctx.fillStyle = '#4a4a52'; ctx.fillRect(x, y + h - 70, w, 70); ctx.fillStyle = '#5a5a62'; for (let xx = x; xx < x + w; xx += 80) ctx.fillRect(xx, y + h - 74, 60, 6);
  } else drawSchoolGym(ctx, x, y, w, h, t);
  if (room !== 'museum' && room !== 'parking' && room !== 'snowyard') { ctx.fillStyle = 'rgba(8,12,40,0.5)'; ctx.fillRect(x, y, w, h); }   // it's night (not on the field trip)
}

// ---------- the bosses ----------
class Sudie2Boss extends PibbleBoss {
  constructor(x, y, arena, h) { super(x, y, arena, {}); this.w = 96; this.h = h || 128; }
  shotP(g, paint, sp, w, h, aim, fall) { const pr = this.shoot(g, 'note', sp, w, h, aim); pr.paint = paint; pr.spin = fall || 0; return pr; }
  lobP(g, paint, w, h) { const pr = this.lob(g, 'rock', w, h); pr.paint = paint; return pr; }
  dropP(g, paint, n) { const before = g.projectiles.length; this.drop(g, 'rock', n); for (let i = before; i < g.projectiles.length; i++) g.projectiles[i].paint = paint; }
  draw(ctx, t) {
    const f = this.flash > 0, c = (col) => (f ? '#ffffff' : col), bc = this.x + this.w / 2, sq = this.squash || 0, s = this.h / 128;
    const shakeX = (this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * s * (1 + sq * 0.1), s * (1 - sq * 0.1));
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    if (this.hidden) ctx.globalAlpha = 0; else if (this.fade !== undefined && this.fade < 1) ctx.globalAlpha = this.fade;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 0, 0, 44, 7);
    this.body(ctx, t, c, f, this.state.startsWith('tele'), this.phase === 2);
    ctx.restore();
    if (this.lineT > 0 && !this.dying && !this.hidden) drawBubble(ctx, bc, this.y - 34, this.line);
  }
}
// eyes helper (x, y, size, angry)
function s2Eyes(ctx, c, x1, x2, y, r, mad, col) {
  for (const ex of [x1, x2]) { ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, ex, y, r, r * 1.1); ctx.fillStyle = c(col || '#1a1a1a'); Draw.circ(ctx, ex + r * 0.3, y + r * 0.1, r * 0.5); ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, ex + r * 0.45, y - r * 0.2, r * 0.18); }
  if (mad) { ctx.strokeStyle = c('#1a1a1a'); ctx.lineWidth = 3; for (const [ex, k] of [[x1, 1], [x2, -1]]) { ctx.beginPath(); ctx.moveTo(ex - r * 1.1, y - r * 1.3 - k * 3); ctx.lineTo(ex + r * 1.1, y - r * 1.3 + k * 3); ctx.stroke(); } }
}

// 1) MEATLOAF MONSTER: a giant wobbly lump of cafeteria meatloaf with gravy, a hairnet and a lunch tray
class MeatloafBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'MEATLOAF MONSTER'; this.bossHp = 34; this.fx = ['#ffffff', '#c8864a', '#4a2a10'];
    this.moves = ['slop', 'trays', 'charge', 'milk', 'leap', 'slop'];
    this.custom = { slop: 4, trays: 3, milk: 1 }; this.gap = { slop: 0.26, trays: 0.3 };
    this.talk = { slop: ['SLOP TIME!', 'Eat your LUNCH!', 'Mmm... mystery meat!'], trays: ['TRAY TOSS!', 'Return your trays!'], milk: ['MILK BREAK!', 'Chocolate or regular?'], charge: ['SECONDS!'] };
    this.mad = 'NOBODY EVER EATS ME!!';
  }
  act(st, g) {
    if (st === 'slop') { this.lobP(g, S2P.slop, 22, 18); Sfx.play('spit'); }
    if (st === 'trays') { this.shotP(g, S2P.tray, this.phase === 2 ? 540 : 450, 30, 10, true, 9); Sfx.play('spit'); }
    if (st === 'milk') { this.dropP(g, S2P.milk, this.phase === 2 ? 10 : 7); g.shake = 6; Sfx.play('rumble'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const wob = Math.sin(t * 5) * 3;
    ctx.fillStyle = c('#8a4a22'); ctx.beginPath(); ctx.moveTo(-46, 0); ctx.quadraticCurveTo(-54 - wob, -60, -36, -104); ctx.quadraticCurveTo(0, -128 + wob, 36, -104); ctx.quadraticCurveTo(54 + wob, -60, 46, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c('#a8602e'); for (const [lx, ly, lr] of [[-24, -40, 9], [18, -30, 11], [-8, -70, 8], [28, -66, 7], [-30, -16, 7]]) Draw.circ(ctx, lx, ly, lr);
    ctx.fillStyle = c('#6a3a10'); ctx.beginPath(); ctx.moveTo(-40, -96); ctx.quadraticCurveTo(0, -124, 40, -96); for (let k = 40; k >= -40; k -= 10) ctx.quadraticCurveTo(k - 5, -84 + (k % 20 ? 10 : 2), k - 10, -92); ctx.closePath(); ctx.fill();   // gravy
    ctx.strokeStyle = c('rgba(255,255,255,0.7)'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -112, 34, 12, 0, Math.PI, 0); ctx.stroke(); for (let k = -30; k <= 30; k += 10) Draw.line(ctx, k, -122, k * 1.05, -104);   // hairnet
    s2Eyes(ctx, c, -14, 14, -76, 8, mad || busy, '#2a8a2a');   // green pea pupils
    ctx.fillStyle = c('#3a1a08'); ctx.beginPath(); ctx.ellipse(0, -50, 18, busy ? 12 : 6, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = c('#ffffff'); ctx.fillRect(-10, -50, 6, 5); ctx.fillRect(4, -50, 6, 5);
    ctx.fillStyle = c('#c8c8d0'); Draw.rr(ctx, 30, -46, 36, 8, 2); ctx.fill(); ctx.fillStyle = c('#f8f0e0'); Draw.ell(ctx, 40, -50, 6, 3); ctx.fillStyle = c('#5aa84a'); Draw.ell(ctx, 54, -50, 5, 3);   // tray
  }
}
// 2) COACH-BOT 3000: a boxy gym robot with a cap, a whistle and a red tracksuit stripe
class CoachBotBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'COACH-BOT 3000'; this.bossHp = 36; this.fx = ['#ffffff', '#ff4a3a', '#3a3a44'];
    this.moves = ['dodge', 'whistle', 'charge', 'sweep', 'dodge', 'leap'];
    this.custom = { dodge: 4, whistle: 3 }; this.gap = { dodge: 0.3, whistle: 0.35 };
    this.talk = { dodge: ['DODGEBALL!', 'Heads up!', 'Two hands!'], whistle: ['*TWEEEET*', 'FOUL!'], charge: ['LAPS! GO GO GO!'], sweep: ['JUMPING JACKS!'], leap: ['Drop and give me 20!'] };
    this.mad = 'COACH-BOT... OVERTIME MODE!';
  }
  act(st, g) {
    if (st === 'dodge') { this.shotP(g, S2P.dodge, this.phase === 2 ? 560 : 470, 24, 24, true, 7); Sfx.play('spit'); }
    if (st === 'whistle') { const pr = this.shotP(g, S2P.ring, 380, 26, 26, false, 0); pr.vy *= 0.5; Sfx.play('bolt'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 9) * (Math.abs(this.vx) > 30 ? 6 : 0);
    ctx.fillStyle = c('#4a4a54'); ctx.fillRect(-26, -34 + step * 0.3, 16, 34); ctx.fillRect(10, -34 - step * 0.3, 16, 34);
    ctx.fillStyle = c('#7a7a88'); Draw.rr(ctx, -38, -84, 76, 52, 8); ctx.fill();
    ctx.fillStyle = c('#d8321e'); ctx.fillRect(-38, -64, 76, 8); ctx.save(); ctx.scale(this.facing, 1); ctx.fillStyle = c('#ffffff'); ctx.font = '900 13px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('3000', 0, -38); ctx.restore();
    ctx.fillStyle = c('#5a5a66'); ctx.fillRect(-52, -80, 14, 40); ctx.fillRect(38, -80, 14, 40);
    ctx.fillStyle = c('#9a9aa8'); Draw.rr(ctx, -30, -124, 60, 40, 8); ctx.fill();
    ctx.fillStyle = c('#d8321e'); Draw.rr(ctx, -34, -134, 68, 14, 6); ctx.fill(); ctx.fillRect(10, -124, 34, 6);   // cap
    setGlow(ctx, mad ? '#ff3a3a' : '#3affff', 12); ctx.fillStyle = c(mad ? '#ff3a3a' : '#3affff'); Draw.rr(ctx, -22, -112, 44, 12, 5); ctx.fill(); clearGlow(ctx);
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-12 + Math.sin(t * 3) * 8, -110, 8, 8);
    ctx.fillStyle = c('#2a2a30'); for (let k = -16; k <= 16; k += 8) ctx.fillRect(k - 2, -96, 4, busy ? 6 : 3);
    ctx.strokeStyle = c('#c8c8d0'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, -84); ctx.lineTo(0, -66); ctx.lineTo(10, -84); ctx.stroke();
    ctx.fillStyle = c('#e8e8f0'); Draw.rr(ctx, -6, -70, 14, 8, 3); ctx.fill();   // whistle
  }
}
// 3) MISS SHUSH: a ghost librarian floating around with a hair bun, glasses and a big book
class ShushBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'MISS SHUSH'; this.bossHp = 38; this.fx = ['#ffffff', '#b8c8ff', '#3a4a8a'];
    this.moves = ['books', 'shh', 'port', 'orbs', 'books', 'pillars'];
    this.custom = { books: 4, shh: 3 }; this.gap = { books: 0.28, shh: 0.45 };
    this.talk = { books: ['OVERDUE!', 'Read a book!', 'Late fees!'], shh: ['SHHHHHH!', 'QUIET!', 'Inside voices!'], port: ['*boo*'], orbs: ['Story time...'] };
    this.mad = 'THAT IS IT. NO MORE LIBRARY CARD!';
  }
  act(st, g) {
    if (st === 'books') { this.lobP(g, S2P.book, 22, 18); Sfx.play('spit'); }
    if (st === 'shh') { this.shotP(g, S2P.shh, this.phase === 2 ? 330 : 270, 44, 26, true, 0.0001); Sfx.play('bolt'); }
  }
  body(ctx, t, c, f, busy, mad) {
    ctx.translate(0, -16 + Math.sin(t * 2) * 6); ctx.globalAlpha *= 0.85;
    setGlow(ctx, '#9ab8ff', 18);
    ctx.fillStyle = c('#dfe8ff'); ctx.beginPath(); ctx.moveTo(-36, -70); ctx.quadraticCurveTo(-40, -128, 0, -128); ctx.quadraticCurveTo(40, -128, 36, -70); ctx.lineTo(38, -6);
    for (let k = 38; k > -38; k -= 12.6) ctx.quadraticCurveTo(k - 6, -18 + Math.sin(t * 6 + k) * 4, k - 12.6, -6); ctx.closePath(); ctx.fill(); clearGlow(ctx);
    ctx.fillStyle = c('#b8c4e8'); Draw.circ(ctx, 0, -132, 14);   // hair bun
    ctx.strokeStyle = c('#c8a030'); ctx.lineWidth = 2; Draw.line(ctx, -16, -140, 14, -126);   // pencil in the bun
    ctx.strokeStyle = c('#2a2a3a'); ctx.lineWidth = 2.5; for (const ex of [-12, 12]) { ctx.beginPath(); ctx.arc(ex, -96, 9, 0, Math.PI * 2); ctx.stroke(); } Draw.line(ctx, -3, -96, 3, -96);
    ctx.fillStyle = c(mad ? '#ff3a6a' : '#2a2a3a'); Draw.circ(ctx, -12, -96, 3.5); Draw.circ(ctx, 12, -96, 3.5);
    ctx.fillStyle = c('#2a2a3a'); if (busy) Draw.ell(ctx, 0, -76, 5, 6); else Draw.line(ctx, -6, -78, 6, -78);
    if (busy) { ctx.fillStyle = c('#dfe8ff'); ctx.fillRect(-2, -88, 4, 16); }   // finger: SHHH
    ctx.fillStyle = c('#7a2a2a'); ctx.fillRect(22, -66, 30, 38); ctx.fillStyle = c('#ffe680'); ctx.fillRect(25, -62, 24, 3); ctx.fillRect(25, -36, 24, 3);   // the big book
  }
}
// 4) ERUPTO: the science fair volcano that came alive (paper mache, goggles, a 1st-place ribbon)
class EruptoBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'ERUPTO'; this.bossHp = 40; this.fx = ['#ffffff', '#ff8a2a', '#6a1a04'];
    this.moves = ['erupt', 'lava', 'beaker', 'leap', 'sweep', 'erupt'];
    this.custom = { erupt: 1, lava: 4, beaker: 3 }; this.gap = { lava: 0.25, beaker: 0.3 };
    this.talk = { erupt: ['ERUPTION!!', 'BAKING SODA POWER!'], lava: ['Hot hot HOT!', 'Lava blob!'], beaker: ['Chemistry!', 'Do NOT drink this!'], leap: ['KA-BOOM!'] };
    this.mad = 'I WON FIRST PLACE AND I WILL WIN AGAIN!';
  }
  act(st, g) {
    if (st === 'erupt') { this.dropP(g, S2P.lava, this.phase === 2 ? 11 : 8); g.shake = 10; Sfx.play('rumble'); }
    if (st === 'lava') { this.lobP(g, S2P.lava, 20, 20); Sfx.play('spit'); }
    if (st === 'beaker') { this.shotP(g, S2P.beaker, this.phase === 2 ? 560 : 480, 16, 22, true, 6); Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    ctx.fillStyle = c('#7a5a3a'); Draw.poly(ctx, [-56, 0, 56, 0, 24, -106, -24, -106]);
    ctx.fillStyle = c('#5a3e26'); for (const [a, b] of [[-40, -30], [30, -50], [-20, -70], [10, -20]]) Draw.ell(ctx, a, b, 9, 5);
    setGlow(ctx, '#ff7a1a', mad || busy ? 24 : 10); ctx.fillStyle = c('#ff6a1a'); Draw.ell(ctx, 0, -106, 24, 7);
    ctx.fillStyle = c('#ffb02a'); for (let k = 0; k < 5; k++) { const lx = -18 + k * 9; Draw.ell(ctx, lx, -100 + (k % 2) * 14, 4, 10 + (k % 3) * 5); }
    if (busy || mad) { ctx.fillStyle = c('#ffd040'); for (let k = 0; k < 6; k++) Draw.circ(ctx, Math.sin(t * 9 + k) * 18, -118 - ((t * 120 + k * 22) % 40), 4); }
    clearGlow(ctx);
    ctx.fillStyle = c('#4ac8ff'); ctx.strokeStyle = c('#2a2a2a'); ctx.lineWidth = 3; for (const ex of [-14, 14]) { Draw.circ(ctx, ex, -70, 12); ctx.beginPath(); ctx.arc(ex, -70, 12, 0, Math.PI * 2); ctx.stroke(); }
    Draw.line(ctx, -26, -70, -40, -74); Draw.line(ctx, 26, -70, 40, -74); Draw.line(ctx, -2, -70, 2, -70);
    s2Eyes(ctx, c, -14, 14, -70, 6, mad);
    ctx.fillStyle = c('#2a0a04'); ctx.beginPath(); ctx.ellipse(0, -44, 16, busy ? 12 : 5, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = c('#2a6ad8'); Draw.circ(ctx, 34, -36, 10); ctx.fillStyle = c('#ffd040'); Draw.circ(ctx, 34, -36, 5); ctx.fillStyle = c('#2a6ad8'); Draw.poly(ctx, [28, -28, 32, -10, 35, -26]); Draw.poly(ctx, [36, -26, 40, -10, 42, -28]);   // 1st place ribbon
  }
}
// 5) HALL MONITOR 9000: a tall robot with an orange safety sash, a siren on its head and a clipboard
class HallMonBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena);
    this.name = 'HALL MONITOR 9000'; this.bossHp = 44; this.fx = ['#ffffff', '#ff3a3a', '#2a2a6a'];
    this.moves = ['slips', 'laser', 'charge', 'port', 'slips', 'sweep'];
    this.custom = { slips: 5, laser: 3 }; this.gap = { slips: 0.18, laser: 0.22 };
    this.talk = { slips: ['DETENTION!', 'HALL PASS?!', 'Name. Grade. NOW.'], laser: ['SCANNING...', 'RULE BREAKER DETECTED.'], charge: ['NO RUNNING!', 'WALK, DO NOT RUN!'], port: ['I see EVERYTHING.'] };
    this.mad = 'ALARM! ALARM! LOCKDOWN MODE!';
  }
  act(st, g) {
    if (st === 'slips') { this.shotP(g, S2P.slip, this.phase === 2 ? 470 : 400, 22, 14, false, 10); Sfx.play('spit'); }
    if (st === 'laser') { this.shotP(g, S2P.laser, this.phase === 2 ? 760 : 660, 34, 6, true, 0); Sfx.play('bolt'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 9) * (Math.abs(this.vx) > 30 ? 5 : 0);
    ctx.fillStyle = c('#3a3a6a'); ctx.fillRect(-18, -40 + step * 0.3, 12, 40); ctx.fillRect(6, -40 - step * 0.3, 12, 40);
    ctx.fillStyle = c('#5a6aa8'); Draw.rr(ctx, -30, -92, 60, 56, 8); ctx.fill();
    ctx.fillStyle = c('#ff8a1a'); Draw.poly(ctx, [-30, -92, -18, -92, 30, -44, 30, -36, 20, -36, -30, -84]);   // safety sash
    ctx.fillStyle = c('#ffe680'); Draw.poly(ctx, [-26, -90, -20, -90, 26, -42, 26, -40]);
    ctx.fillStyle = c('#c8a070'); ctx.fillRect(32, -78, 24, 32); ctx.fillStyle = c('#ffffff'); ctx.fillRect(35, -72, 18, 24); ctx.fillStyle = c('#8a8a8a'); ctx.fillRect(40, -80, 8, 5);   // clipboard
    ctx.fillStyle = c('#7a8ac8'); Draw.rr(ctx, -24, -126, 48, 34, 8); ctx.fill();
    ctx.fillStyle = c('#1a1a2a'); Draw.rr(ctx, -18, -118, 36, 16, 5); ctx.fill();
    setGlow(ctx, '#ff2a2a', 10); ctx.fillStyle = c('#ff3a3a'); const sx = Math.sin(t * 2.5) * 10; ctx.fillRect(-6 + sx, -114, 12, 8); clearGlow(ctx);
    const on = mad || busy || Math.sin(t * 8) > 0; setGlow(ctx, on ? '#ff2a2a' : '#2a6aff', 22); ctx.fillStyle = c(on ? '#ff3a3a' : '#3a6aff'); Draw.rr(ctx, -9, -140, 18, 14, 6); ctx.fill(); clearGlow(ctx);
  }
}
// 6) THE NIGHT PRINCIPAL: the FINAL boss. A giant shadowy principal with glowing eyes, a red tie and a school bell.
class NightPrincipalBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 176); this.w = 120;
    this.name = 'THE NIGHT PRINCIPAL'; this.bossHp = 56; this.fx = ['#ffffff', '#ffd040', '#1a1a3a'];
    this.moves = ['bell', 'slips', 'pa', 'charge', 'leap', 'pillars', 'orbs', 'pa'];
    this.custom = { bell: 4, slips: 1, pa: 5 }; this.gap = { bell: 0.3, pa: 0.16 };
    this.talk = { bell: ['THE BELL HAS RUNG!', 'CLASS IS IN SESSION!'], slips: ['DETENTION FOR EVERYONE!', 'Permanent record!'], pa: ['ATTENTION STUDENTS...', 'THIS IS YOUR PRINCIPAL SPEAKING!'], charge: ['TO MY OFFICE!'], leap: ['SCHOOL... IS... FOREVER!'] };
    this.mad = 'NOBODY LEAVES MY SCHOOL! NOBODY!!';
  }
  act(st, g) {
    if (st === 'bell') { this.shotP(g, S2P.bell, this.phase === 2 ? 560 : 470, 22, 22, true, 5); Sfx.play('spit'); }
    if (st === 'slips') { this.dropP(g, S2P.slip, this.phase === 2 ? 12 : 9); g.shake = 8; Sfx.play('rumble'); }
    if (st === 'pa') { const pr = this.shotP(g, S2P.pa, 360, 48, 24, false, 0); pr.vy *= 0.6; Sfx.play('bolt'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 7) * (Math.abs(this.vx) > 30 ? 6 : 0);
    ctx.fillStyle = c('#0a0a18'); ctx.fillRect(-22, -44 + step * 0.3, 16, 44); ctx.fillRect(6, -44 - step * 0.3, 16, 44);
    ctx.fillStyle = c('#14142a'); Draw.rr(ctx, -42, -110, 84, 70, 12); ctx.fill();
    ctx.fillStyle = c('#f0f0f8'); Draw.poly(ctx, [-12, -110, 12, -110, 0, -84]);
    ctx.fillStyle = c('#c8102e'); Draw.poly(ctx, [-5, -106, 5, -106, 8, -66, 0, -58, -8, -66]);   // red tie
    ctx.fillStyle = c('#0e0e20'); ctx.fillRect(-58, -106, 16, 58); ctx.fillRect(42, -106, 16, 58);
    ctx.fillStyle = c('#c8a040'); ctx.save(); ctx.translate(58, -46 + (busy ? Math.sin(t * 30) * 4 : 0)); Draw.poly(ctx, [-12, 0, 12, 0, 8, -18, -8, -18]); Draw.circ(ctx, 0, -20, 4); ctx.fillStyle = c('#8a6a20'); Draw.circ(ctx, 0, 2, 3); ctx.restore();   // the bell
    ctx.fillStyle = c('#1a1a34'); Draw.ell(ctx, 0, -140, 32, 34);
    ctx.fillStyle = c('#0a0a18'); ctx.beginPath(); ctx.ellipse(0, -160, 30, 16, 0, Math.PI, 0); ctx.fill();
    setGlow(ctx, '#ffd040', mad ? 26 : 16); ctx.fillStyle = c(mad ? '#ff5a2a' : '#ffe040');
    for (const k of [-1, 1]) Draw.poly(ctx, [k * 4, -146, k * 22, -150, k * 18, -138, k * 6, -140]);
    clearGlow(ctx);
    ctx.strokeStyle = c('#ffe040'); ctx.lineWidth = 3; ctx.beginPath(); if (busy) ctx.ellipse(0, -122, 12, 7, 0, 0, Math.PI * 2); else { ctx.moveTo(-12, -122); ctx.quadraticCurveTo(0, -116, 12, -122); } ctx.stroke();
    ctx.strokeStyle = c('rgba(255,255,255,0.5)'); ctx.lineWidth = 2; for (const ex of [-13, 13]) { ctx.beginPath(); ctx.rect(ex - 9, -150, 18, 12); ctx.stroke(); }   // glasses
  }
}

// how each new projectile looks (drawn at its middle)
var S2P = {
  slop: (ctx) => { ctx.fillStyle = '#9a6a3a'; Draw.ell(ctx, 0, 0, 11, 8); ctx.fillStyle = '#c8945a'; Draw.circ(ctx, -3, -2, 4); ctx.fillStyle = '#5aa84a'; Draw.circ(ctx, 4, 2, 2.5); },
  tray: (ctx) => { ctx.fillStyle = '#c8c8d0'; Draw.rr(ctx, -15, -5, 30, 10, 2); ctx.fill(); ctx.fillStyle = '#f8f0e0'; Draw.ell(ctx, -5, -1, 5, 2.5); ctx.fillStyle = '#c84a2a'; Draw.ell(ctx, 7, -1, 4, 2.5); },
  milk: (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(-7, -6, 14, 16); ctx.fillStyle = '#2a6ad8'; Draw.poly(ctx, [-7, -6, 0, -12, 7, -6]); ctx.fillRect(-7, 0, 14, 4); },
  dodge: (ctx) => { ctx.fillStyle = shade(ctx, -3, -3, 12, '#ff8a7a', '#d8321e', '#5a0a04'); Draw.circ(ctx, 0, 0, 12); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 8, 0.3, 2.4); ctx.stroke(); },
  ring: (ctx, t) => { ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, 5 + k * 4 + Math.sin(t * 20) * 1.5, -0.8, 0.8); ctx.stroke(); } },
  book: (ctx) => { ctx.fillStyle = '#7a2a8a'; ctx.fillRect(-11, -8, 22, 16); ctx.fillStyle = '#fff8e0'; ctx.fillRect(-9, -6, 18, 3); ctx.fillStyle = '#ffd040'; ctx.fillRect(-11, -8, 3, 16); },
  shh: (ctx, t) => { setGlow(ctx, '#9ab8ff', 14); ctx.fillStyle = 'rgba(180,200,255,0.9)'; ctx.font = '900 20px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SHHH', Math.sin(t * 30) * 1.5, 0); clearGlow(ctx); },
  lava: (ctx, t) => { setGlow(ctx, '#ff7a1a', 14); ctx.fillStyle = '#ff6a1a'; Draw.circ(ctx, 0, 0, 10); ctx.fillStyle = '#ffd040'; Draw.circ(ctx, -3, -3, 4 + Math.sin(t * 20)); clearGlow(ctx); },
  beaker: (ctx) => { setGlow(ctx, '#5aff7a', 10); ctx.fillStyle = '#5aff7a'; ctx.fillRect(-7, -2, 14, 12); clearGlow(ctx); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.strokeRect(-7, -10, 14, 20); },
  slip: (ctx) => { ctx.fillStyle = '#ff8ac8'; ctx.fillRect(-11, -7, 22, 14); ctx.fillStyle = '#7a0a3a'; ctx.font = '900 5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('DETENTION', 0, 1); ctx.fillRect(-8, 3, 16, 1); },
  laser: (ctx) => { setGlow(ctx, '#ff2a2a', 14); ctx.fillStyle = '#ff3a3a'; Draw.rr(ctx, -17, -3, 34, 6, 3); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-14, -1, 28, 2); clearGlow(ctx); },
  bell: (ctx) => { ctx.fillStyle = shade(ctx, -2, -4, 12, '#fff0a0', '#c8a040', '#4a3a10'); Draw.poly(ctx, [-10, 8, 10, 8, 7, -8, -7, -8]); Draw.circ(ctx, 0, -9, 3); ctx.fillStyle = '#4a3a10'; Draw.circ(ctx, 0, 10, 3); },
  pa: (ctx, t) => { setGlow(ctx, '#ffd040', 12); ctx.strokeStyle = 'rgba(255,220,80,0.95)'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-14, 0, 8 + k * 8 + Math.sin(t * 18) * 2, -0.9, 0.9); ctx.stroke(); } clearGlow(ctx); },
};

// ROUND 2 rematches: the same friends, but tougher, faster and powered up
function s2Rematch(Base) {
  return class extends Base {
    update(dt, g) {
      const first = !this.tuned; super.update(dt, g);
      if (first) { this.maxHp = this.hp = Math.round(this.maxHp * 1.35); this.pauseMul = (this.pauseMul || 1) * 0.8; this.name = this.name.replace(/ 2\.0$/, '') + ' 2.0'; this.say('ROUND 2!'); }
    }
  };
}
var SUDIE2_BOSS_CLASSES = {
  meatloaf: MeatloafBoss, coachbot: CoachBotBoss, shush: ShushBoss, erupto: EruptoBoss, hallmon: HallMonBoss, nightprin: NightPrincipalBoss,
  silas2: s2Rematch(SilasBoss), besoo2: s2Rematch(BesooBoss), noah2: s2Rematch(NoahBoss), james2: s2Rematch(JamesBoss),
};

// SEASON 2 SKINS: a head made from each new boss drawing
Object.assign(SUDIE_SKIN, { sd2_meatloaf: 'meatloaf', sd2_coachbot: 'coachbot', sd2_shush: 'shush', sd2_erupto: 'erupto', sd2_hallmon: 'hallmon', sd2_nightprin: 'nightprin' });
HEADS.push(
  { id: 'sd2_meatloaf', set: 'sudie2', name: 'Meatloaf Monster', price: 6000, accent: '#a8602e', perk: 'Season 2 boss. So squishy: survives one monster hit per checkpoint', stats: { shield: 1 } },
  { id: 'sd2_coachbot', set: 'sudie2', name: 'Coach-Bot 3000', price: 6000, accent: '#d8321e', perk: 'Season 2 boss. Gym class hero: jumps higher and runs faster', stats: { jump: 1.08, speed: 1.06 } },
  { id: 'sd2_shush', set: 'sudie2', name: 'Miss Shush', price: 6000, accent: '#b8c8ff', perk: 'Season 2 boss. So quiet that chasing monsters slow down', stats: { chaseSlow: 0.3 } },
  { id: 'sd2_erupto', set: 'sudie2', name: 'Erupto', price: 6000, accent: '#ff6a1a', perk: 'Season 2 boss. Lava power: +20% damage', stats: { dmg: 1.2 } },
  { id: 'sd2_hallmon', set: 'sudie2', name: 'Hall Monitor 9000', price: 6000, accent: '#ff3a3a', perk: 'Season 2 boss. Scans everything: monsters drop more tokens', stats: { shardMul: 1.25 } },
  { id: 'sd2_nightprin', set: 'sudie2', name: 'The Night Principal', price: 10000, accent: '#ffe040', perk: 'The FINAL Season 2 boss. Faster slashes AND longer reach', stats: { atkCd: 0.88, reach: 1.2 } },
);
try { HEAD_SETS.splice(HEAD_SETS.findIndex((s) => s.id === 'sudie') + 1, 0, { id: 'sudie2', name: 'Sudie Season 2 Bosses' }); } catch (e) {}

var STORY_SUDIE2 = {
  intro: [null,
    [['narr', 'You fell asleep in the library. When you wake up... the whole school is DARK.'], ['you', 'Hello? Why are the doors LOCKED?'], ['narr', 'Somewhere far away, a school bell rings. At midnight.']],
    [['narr', 'Something smells... like the cafeteria.'], ['you', 'Is that MEATLOAF? Is it... moving?']],
    [['narr', 'Trays everywhere. Gravy on the walls.'], ['you', 'I am never eating school lunch again.']],
    [['narr', 'You hear a crunch. A very familiar crunch.'], ['you', 'Silas?! What are YOU doing here?']],
    [['narr', 'The gym lights flicker on by themselves.'], ['you', 'Okay. That is NOT normal.']],
    [['narr', '*TWEEEEEET*'], ['you', 'Who is blowing a whistle at midnight?!']],
    [['narr', 'Dodgeballs roll down the hallway by themselves.'], ['you', 'Nope. Nope nope nope.']],
    [['narr', 'The library. Books float off the shelves.'], ['you', 'Shhh... wait, why am I shushing?']],
    [['narr', 'A cold wind. A whisper: "your books are overdue..."'], ['you', 'I returned them! I promise!']],
    [['narr', 'The floor shakes. Then the windows shake. Then YOU shake.'], ['you', 'Besoo... I can hear you from here.']],
    [['narr', 'The science wing. Everything bubbles and glows.'], ['you', 'Who left the experiments on?']],
    [['narr', 'It is getting HOT in here.'], ['you', 'Was that volcano always that big?']],
    [['narr', 'A chess piece rolls past your feet.'], ['you', 'Noah. I know it is you.']],
    [['narr', 'Halfway out. The halls go on forever.'], ['you', 'There has to be an exit somewhere.']],
    [['narr', 'A red light sweeps across the floor.'], ['you', 'Is that... a SECURITY ROBOT?']],
    [['narr', 'NO RUNNING IN THE HALLS, says a speaker.'], ['you', 'Watch me.']],
    [['narr', 'Pink hearts float down the hallway.'], ['you', 'James. Of course.']],
    [['narr', 'The stairs to the roof. The bell rings again. Louder.'], ['you', 'Whoever is ringing that bell... I am coming.']],
    [['narr', 'A classroom door is open. On the board, in big letters: TESTING WEEK.'], ['you', 'No. No no no. Not TESTING WEEK.']],
    [['narr', 'Papers everywhere. Bubbles to fill in. A big red F floats past.'], ['you', 'I did NOT study for this.']],
    [['narr', 'You beat the test. But the classroom next door has its light on.'], ['you', 'Who is grading papers at midnight?']],
    [['narr', 'Miss Douglas is at her desk. She looks up over her glasses.'], ['boss:douglas', 'Oh good. You are just in time for the POP QUIZ.']],
    [['narr', 'The last hallway. The roof door is open. You can see the moon.'], ['you', 'Almost out. One more.']],
    [['narr', 'The roof. A HUGE shadow stands in front of the moon.'], ['you', 'Who... are you?'], ['boss:nightprin', 'I am the PRINCIPAL. And school... is NEVER... over.']],
    [['narr', 'FIELD TRIP DAY! The whole class gets on the bus to the City Museum.'], ['you', 'Finally. A day with NO tests.'], ['narr', 'The bus driver smiles. Kind of a weird smile.']],
    [['narr', 'The bus hits a HUGE bump. Backpacks fly everywhere.'], ['you', 'Hold on to the seats!']],
    [['narr', 'Almost there! Climb over the seats to the front of the bus.'], ['you', 'Then... a CRACK from inside the museum. Bones are not supposed to move.']],
    [['narr', 'The giant T-Rex skeleton turns its head... and looks right at you.'], ['you', 'Nope. NOPE.']],
    [['narr', 'The Hall of Science. Robots, rockets and a Tesla coil.'], ['you', 'Do NOT touch anything.']],
    [['narr', 'The space exhibit. A rocket rumbles all by itself.'], ['you', 'Who pressed the button?!']],
    [['narr', 'Down the stairs: ANCIENT EGYPT. It smells like dust and old bandages.'], ['you', 'This part of the museum is creepy.']],
    [['narr', 'A golden coffin creaks open...'], ['you', 'Please be empty. Please be empty.']],
    [['narr', 'The Mummy is beaten. The museum is closing. The bus is outside.'], ['you', 'Time to go home!']],
    [['narr', 'The gift shop. Everything is shaking.'], ['you', 'Why are the snow globes shaking?']],
    [['narr', 'Everyone gets on the bus to go home. The doors SLAM shut. The bus starts driving... with NO driver.'], ['you', 'Uh... where is the bus driver?!']],
    [['narr', 'The bus revs its engine. Its headlights glow red.'], ['boss:schoolbus', 'HONK HONK! NOBODY... GOES... HOME!']],
    [['narr', 'You wake up and look outside. SNOW. Everywhere. Like, up to the windows.'], ['you', 'SNOW DAY!!'], ['narr', 'Your phone buzzes: "school is still open lol". Oh no.']],
    [['narr', 'The schoolyard. A snowball flies past your head.'], ['you', 'Who threw that?!']],
    [['narr', 'Snow forts everywhere. Kids are throwing snowballs like it is a WAR.'], ['you', 'This is AWESOME.']],
    [['narr', 'The biggest snow fort of all. And on top: a GIANT snowman with a mean face.'], ['boss:frosty', 'THIS IS MY FORT. GET OFF MY SNOW!']],
    [['narr', 'Frosty is just a pile of snow now. You take his carrot nose as a trophy.'], ['you', 'Victory carrot.']],
    [['narr', 'The playground. The slide is ice. The swings are ice. EVERYTHING is ice.'], ['you', 'Careful... careful...']],
    [['narr', 'You run inside to warm up... with snow ALL over your boots.'], ['you', 'Uh oh. The floor.']],
    [['narr', 'A HUGE furry shape stands at the end of the hall holding a mop. It is NOT happy.'], ['boss:yeti', 'WHO. TRACKED. SNOW. IN.']],
    [['narr', 'The Yeti slips on his own puddle and goes down. You run back outside.'], ['you', 'Sorry about the floor!']],
    [['narr', 'The parking lot. The snow is getting DEEPER.'], ['you', 'I can barely walk!']],
    [['narr', 'You hear a rumble. Something big is plowing the parking lot.'], ['you', 'Finally, someone is clearing the snow!']],
    [['narr', 'Big orange lights. A giant plow. Headlights that look like ANGRY EYES.'], ['boss:snowplow', 'BEEP. BEEP. BEEP. PLOWING... EVERYTHING.']],
  ],
  boss: {
    meatloaf: { intro: [['boss:meatloaf', 'BLAAARGH! Have some LUNCH!'], ['you', 'Ew! You are SO gross!']], end: [['narr', 'The Meatloaf Monster melts into a puddle of gravy.'], ['you', 'I am getting pizza when I get out.']] },
    silas2: { intro: [['boss:silas2', 'I got a BIGGER Taki sword.'], ['you', 'Of course you did.']], end: [['boss:silas2', 'Okay okay. You win. Again.'], ['narr', 'He eats the sword. Again.']] },
    coachbot: { intro: [['boss:coachbot', 'STUDENT DETECTED. GYM CLASS: IN SESSION.'], ['you', 'It is MIDNIGHT!']], end: [['boss:coachbot', 'GOOD... HUSTLE... *bzzt*'], ['narr', 'Coach-Bot powers down. You get an A in gym.']] },
    shush: { intro: [['boss:shush', 'Shhhhhh... you are being... LOUD.'], ['you', 'I did not even say anything!']], end: [['boss:shush', 'Fine. You may... go. Quietly.'], ['narr', 'She fades into the bookshelves.']] },
    besoo2: { intro: [['boss:besoo2', 'AAAAAAAAAAAAHHHH!!!'], ['you', 'Why are you even LOUDER?!']], end: [['boss:besoo2', '...my throat hurts.'], ['you', 'GOOD.']] },
    erupto: { intro: [['boss:erupto', 'I AM ERUPTO! FIRST PLACE, BABY!'], ['you', 'You are a paper mache volcano!']], end: [['narr', 'Erupto fizzles out. Just baking soda left.'], ['you', 'Science is so cool.']] },
    noah2: { intro: [['boss:noah2', 'I have planned this for 40 moves.'], ['you', 'Please do not throw Olivia.'], ['boss:noah2', 'No promises.']], end: [['boss:noah2', '...Checkmate. On me.'], ['narr', 'Somewhere, Olivia yells "BOOM!"']] },
    hallmon: { intro: [['boss:hallmon', 'HALT. WHERE IS YOUR HALL PASS?'], ['you', 'I do not HAVE one!'], ['boss:hallmon', 'THEN... DETENTION.']], end: [['boss:hallmon', 'ERROR... ERROR... HALL PASS... ACCEPTED.'], ['narr', 'The red light goes dark.']] },
    james2: { intro: [['boss:james2', 'Round two. Caroline is ready.'], ['you', 'Caroline does NOT want to be thrown!']], end: [['boss:james2', 'Okay. You got rizz too.'], ['you', 'Thank you.']] },
    thetest: { intro: [['boss:thetest', 'YOU HAVE... 60 MINUTES. BEGIN.'], ['you', 'Is that a BOMB that says RESET TICKET?!']], end: [['narr', 'THE TEST crumples into a ball and rolls away.'], ['you', 'I PASSED!']] },
    douglas: { intro: [['boss:douglas', 'Pencils out. Eyes on your OWN paper.'], ['you', 'Miss Douglas, it is MIDNIGHT!'], ['boss:douglas', 'Then you better work FAST.']], end: [['boss:douglas', 'Okay... you passed. Good job.'], ['you', 'Can I go home now?'], ['boss:douglas', 'Do not forget your homework.']] },
    trex: { intro: [['boss:trex', 'RAAAAWR!!'], ['you', 'You are a SKELETON! You do not even have lungs!']], end: [['narr', 'The T-Rex falls apart into a big pile of bones.'], ['you', 'Somebody is going to have to put that back together.']] },
    mummy: { intro: [['boss:mummy', 'Mmmmmmmph!'], ['you', 'I cannot understand you through the bandages!']], end: [['narr', 'The Mummy unravels into a pile of bandages.'], ['you', 'Gross. But cool.']] },
    schoolbus: { intro: [['boss:schoolbus', 'HONK! ALL ABOARD... FOREVER!'], ['you', 'I just want to go HOME!']], end: [['narr', 'The bus sputters, coughs, and its headlights turn back to normal.'], ['boss:schoolbus', '...honk?'], ['narr', 'The bus drives you home. FIELD TRIP: COMPLETE!']] },
    frosty: { intro: [['boss:frosty', 'SNOWBALL FIGHT! You versus ME!'], ['you', 'You are made of snowballs!']], end: [['narr', 'Frosty melts into a puddle. His top hat floats on top.'], ['you', 'I am keeping the hat.']] },
    yeti: { intro: [['boss:yeti', 'I JUST MOPPED THIS FLOOR!'], ['you', 'It is just a little snow!']], end: [['boss:yeti', '...fine. But wipe your feet next time.'], ['you', 'I will! I promise!']] },
    snowplow: { intro: [['boss:snowplow', 'BEEP BEEP BEEP. TARGET: ONE KID.'], ['you', 'You are supposed to plow SNOW, not ME!']], end: [['narr', 'The Snowplow runs out of gas and stops with a sad beep.'], ['narr', 'School is cancelled after all. SNOW DAY: COMPLETE!']] },
    nightprin: { intro: [['boss:nightprin', 'ATTENTION STUDENT. YOU ARE OUT OF YOUR CLASSROOM.'], ['you', 'I just want to go HOME!'], ['boss:nightprin', 'NOBODY... LEAVES... MY SCHOOL!']], end: [['boss:nightprin', 'No... the bell... the final bell...'], ['narr', 'THE NIGHT PRINCIPAL fades away. The sun comes up. The doors unlock. SEASON 2: BEATEN!']] },
  },
};
var SUDIE2_END = 'THE NIGHT PRINCIPAL is gone. The sun comes up, every door in SUDIE unlocks, and you walk out the front doors. SEASON 2: AFTER DARK... BEATEN!';

// MISS DOUGLAS (Oliver's teacher, who said yes to being a boss): black curly hair pulled up into a curly ponytail, glasses,
// a purple cardigan and a teacher lanyard. She gives out HOMEWORK, POP QUIZZES and ACP grenades.
class MissDouglasBoss extends FriendBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { height: 124, build: 1.28, skin: '#5e3b26', hair: '#141010', hairStyle: 'benmullet', noMullet: true, tightSpikes: true, ponytail: true, blackGlasses: true, lanyard: '#2a6ad8',
      centerFace: true, eyes: '#1a0e08', brows: '#141010', lips: '#6a3a30', shirt: '#7a3a9a', pants: '#2a2a3a', shoes: '#1a1a1a', prop: 'pencil', fx: ['#ffffff', '#ffd040', '#4a2a6a'] });
    this.name = 'MISS DOUGLAS'; this.maxHp = this.hp = 42;
    this.moves = ['homework', 'quiz', 'acp', 'charge', 'homework', 'leap'];
  }
  chooseAttack() {
    const opts = this.moves.filter((a) => a !== this.last), a = opts[Math.floor(Math.random() * opts.length)]; this.last = a;
    const pick = (L) => L[Math.floor(Math.random() * L.length)];
    if (a === 'homework') { this.state = 'tele_hw'; this.timer = 0.45; this.n = this.phase === 2 ? 9 : 7; this.say(pick(['HOMEWORK!', 'Due TOMORROW!', 'Show your work!'])); }
    else if (a === 'quiz') { this.state = 'tele_quiz'; this.timer = 0.4; this.n = this.phase === 2 ? 5 : 4; this.say(pick(['POP QUIZ!', 'Pencils out!', 'No talking!'])); }
    else if (a === 'acp') { this.state = 'tele_acp'; this.timer = 0.5; this.n = this.phase === 2 ? 4 : 3; this.say(pick(['ACP TIME!', 'Testing week!', 'Eyes on your OWN paper!'])); }
    else super.chooseAttack();
  }
  update(dt, g) {
    super.update(dt, g);
    const s = this.state; if (!['tele_hw', 'tele_quiz', 'tele_acp'].includes(s) || this.timer > 0) return;
    const p = g.player, bc = this.x + this.w / 2; this.facing = p.x + p.w / 2 < bc ? -1 : 1;
    const shot = (paint, sp, w, h, spin) => { const sx = bc + this.facing * 40, sy = this.y + 40, a = Math.atan2(p.y + p.h / 2 - sy, p.x + p.w / 2 - sx); const pr = new Projectile('bullet', sx - w / 2, sy - h / 2, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = 'note'; pr.paint = paint; pr.spin = spin; pr.w = w; pr.h = h; pr.life = 3; g.projectiles.push(pr); };
    if (s === 'tele_hw') { const A = this.arena; const pr = new Projectile('seed', rand(A.x1 + 20, A.x2 - 40), A.ceilY + 4, 0, 40); pr.skin = 'note'; pr.paint = S2P.hw; pr.spin = 3; pr.grav = 640; pr.w = 20; pr.h = 18; g.projectiles.push(pr); this.n--; this.timer = 0.12; Sfx.play('spit'); }
    if (s === 'tele_quiz') { shot(S2P.quiz, this.phase === 2 ? 560 : 470, 24, 16, 6); this.n--; this.timer = 0.28; Sfx.play('spit'); }
    if (s === 'tele_acp') { const pc = p.x + p.w / 2; const pr = new Projectile('seed', bc - 10, this.y + 10, clamp((pc - bc) * rand(0.7, 1.2), -640, 640), rand(-760, -560)); pr.skin = 'note'; pr.paint = S2P.acp; pr.spin = 7; pr.grav = 1150; pr.w = 20; pr.h = 22; g.projectiles.push(pr); this.n--; this.timer = 0.34; Sfx.play('spit'); }
    if (this.n <= 0) { this.state = 'recover'; this.timer = 0.7; }
  }
}
// THE TEST: a giant walking test paper with a big red F. It drops the RESET TICKET bomb on you and throws ACP grenades.
class TheTestBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 150); this.w = 110;
    this.name = 'THE TEST'; this.bossHp = 50; this.fx = ['#ffffff', '#ff3a3a', '#2a2a6a'];
    this.moves = ['reset', 'acp', 'papers', 'sweep', 'charge', 'acp', 'papers'];
    this.custom = { reset: 1, acp: 3, papers: 5 }; this.gap = { acp: 0.32, papers: 0.2 };
    this.talk = { reset: ['RESET TICKET INCOMING!!', 'You have to do it ALL AGAIN!'], acp: ['ACP!', 'Fill in the bubbles!', 'No calculators!'], papers: ['Question 47!', 'TIME IS UP!', 'Pencils DOWN!'], charge: ['Read the directions!'] };
    this.mad = 'YOU WILL BE TESTED... FOREVER!';
  }
  act(st, g) {
    if (st === 'reset') {   // the giant RESET TICKET bomb falls right where you are standing
      const p = g.player, A = this.arena, pr = new Projectile('seed', clamp(p.x + p.w / 2 - 34, A.x1 + 10, A.x2 - 80), A.ceilY + 4, 0, 20);
      pr.skin = 'note'; pr.paint = S2P.reset; pr.spin = 0.0001; pr.grav = 520; pr.w = 68; pr.h = 68; pr.life = 5; g.projectiles.push(pr);
      g.toast('RESET TICKET INCOMING! MOVE!', 2); g.shake = 6; Sfx.play('rumble');
    }
    if (st === 'acp') { this.lobP(g, S2P.acp, 20, 22).spin = 7; Sfx.play('spit'); }
    if (st === 'papers') { this.shotP(g, S2P.quiz, this.phase === 2 ? 560 : 470, 24, 16, false, 6); Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 8) * (Math.abs(this.vx) > 30 ? 6 : 0);
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-22, -30 + step * 0.3, 10, 30); ctx.fillRect(12, -30 - step * 0.3, 10, 30);
    ctx.save(); ctx.rotate(Math.sin(t * 3) * 0.03);
    ctx.fillStyle = c('#fbfbf4'); ctx.fillRect(-48, -146, 96, 118);
    ctx.fillStyle = c('#e8e4d8'); Draw.poly(ctx, [30, -146, 48, -146, 48, -128]);
    ctx.save(); ctx.scale(this.facing, 1);
    ctx.fillStyle = c('#1a1a1a'); ctx.font = '900 15px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TEST', 0, -128);
    ctx.font = '700 7px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('NAME: ________', -42, -114);
    ctx.strokeStyle = c('#1a1a1a'); ctx.lineWidth = 1;
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(-26 + k * 14, -60 + r * 7, 2.6, 0, Math.PI * 2); ctx.stroke(); if ((r + k * 3) % 4 === 0) { ctx.fillStyle = c('#1a1a1a'); Draw.circ(ctx, -26 + k * 14, -60 + r * 7, 2.6); } }
    ctx.strokeStyle = c('#e0202a'); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(30, -54, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = c('#e0202a'); ctx.font = '900 22px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('F', 30, -46); ctx.textAlign = 'left';
    ctx.restore();
    s2Eyes(ctx, c, -16, 16, -96, 9, true, mad ? '#e0202a' : '#1a1a1a');
    ctx.fillStyle = c('#1a1a1a'); ctx.beginPath(); ctx.ellipse(0, -76, 16, busy ? 9 : 4, 0, Math.PI, 0, true); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(54, -80); ctx.rotate(busy ? Math.sin(t * 20) * 0.5 : -0.4);   // a pencil arm
    ctx.fillStyle = c('#ffc830'); ctx.fillRect(0, -4, 34, 8); ctx.fillStyle = c('#ff8aa0'); ctx.fillRect(-6, -4, 6, 8); ctx.fillStyle = c('#f0d0a0'); Draw.poly(ctx, [34, -4, 44, 0, 34, 4]); ctx.fillStyle = c('#1a1a1a'); Draw.poly(ctx, [41, -1.4, 44, 0, 41, 1.4]); ctx.restore();
  }
}
Object.assign(S2P, {
  hw: (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(-10, -8, 20, 16); ctx.fillStyle = '#e0202a'; ctx.font = '900 5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('HOMEWORK', 0, -2); ctx.fillStyle = '#9ab8ff'; for (let k = 0; k < 3; k++) ctx.fillRect(-8, 1 + k * 2.4, 16, 0.8); },
  quiz: (ctx) => { ctx.fillStyle = '#fffbe0'; ctx.fillRect(-12, -8, 24, 16); ctx.fillStyle = '#2a2a6a'; ctx.font = '900 5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('POP QUIZ', 0, -2); ctx.fillStyle = '#e0202a'; ctx.font = '900 7px sans-serif'; ctx.fillText('?', 0, 6); },
  acp: (ctx) => { ctx.fillStyle = '#3a5a2a'; Draw.ell(ctx, 0, 2, 9, 10); ctx.fillStyle = '#2a4a1e'; for (let k = -1; k <= 1; k++) ctx.fillRect(-9, k * 4, 18, 1); ctx.fillStyle = '#8a8a90'; ctx.fillRect(-3, -11, 6, 5); ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(5, -9, 3, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.font = '900 7px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ACP', 0, 5); },
  reset: (ctx, t) => {   // a GIANT cartoon bomb with the RESET TICKET label (flashing)
    ctx.fillStyle = shade(ctx, -10, -10, 40, '#7a7a88', '#3a3a44', '#0a0a10'); Draw.ell(ctx, 0, 4, 26, 32);
    ctx.fillStyle = '#2a2a30'; Draw.poly(ctx, [-14, -26, 14, -26, 20, -40, -20, -40]); Draw.poly(ctx, [-20, -40, -8, -40, -14, -48]); Draw.poly(ctx, [20, -40, 8, -40, 14, -48]);
    ctx.fillStyle = '#ffd030'; Draw.circ(ctx, 0, 4, 12); ctx.fillStyle = '#1a1a1a'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(0, 4); ctx.arc(0, 4, 11, k * 2.094 - 0.5, k * 2.094 + 0.5); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#ffd030'; Draw.circ(ctx, 0, 4, 3); ctx.fillStyle = '#1a1a1a'; Draw.circ(ctx, 0, 4, 2);
    const on = Math.sin(t * 16) > 0; ctx.fillStyle = on ? '#ff2a2a' : '#ffffff'; Draw.rr(ctx, -30, 18, 60, 14, 3); ctx.fill();
    ctx.fillStyle = on ? '#ffffff' : '#e0202a'; ctx.font = '900 9px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('RESET TICKET', 0, 28);
  },
});
Object.assign(SUDIE2_BOSS_CLASSES, { douglas: MissDouglasBoss, thetest: TheTestBoss });

// skins for the Season 2 monsters: drawn so the FACE is in the middle of the head
var S2_FACE = { meatloaf: [-78, 0.72], coachbot: [-108, 0.95], shush: [-112, 0.9], erupto: [-74, 0.72], hallmon: [-118, 1.0], nightprin: [-140, 0.85], thetest: [-96, 0.7] };
var s2SkinCache = {};
function drawS2Skin(ctx, id, flash) {
  const key = id.slice(4);
  if (!s2SkinCache[key]) {
    const K = 4, W = 80, H = 64, cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const x = cv.getContext('2d');
    const b = new SUDIE2_BOSS_CLASSES[key](0, 0, { x1: 0, x2: 2000, floorY: 400, ceilY: 0 });
    b.state = 'idle'; b.facing = 1; b.anim = 0; b.lineT = 0; b.flash = 0; b.vx = 0; b.onGround = true;
    const [fy, z] = S2_FACE[key], s = b.h / 128;
    x.scale(K, K); x.translate(W / 2, 32); x.scale(z / s, z / s); x.translate(0, -fy * s); b.x = -b.w / 2; b.y = -b.h; b.draw(x, 0);
    const white = document.createElement('canvas'); white.width = cv.width; white.height = cv.height; const wx = white.getContext('2d'); wx.drawImage(cv, 0, 0); wx.globalCompositeOperation = 'source-in'; wx.fillStyle = '#ffffff'; wx.fillRect(0, 0, cv.width, cv.height);
    s2SkinCache[key] = { cv, white };
  }
  const img = s2SkinCache[key]; ctx.drawImage(flash ? img.white : img.cv, -22, -19.5, 44, 35.2);
}
SUDIE_SKIN.sd2_douglas = 'douglas';
HEADS.push(
  { id: 'sd2_thetest', set: 'sudie2', name: 'The Test', price: 7000, accent: '#e0202a', perk: 'Season 2 boss. You studied: the Wisp Bolt recharges faster', stats: { boltCd: 0.8 } },
  { id: 'sd2_douglas', set: 'sudie2', name: 'Miss Douglas', price: 8000, accent: '#7a3a9a', perk: 'Season 2 boss. A teacher: faster slashes and +15% damage', stats: { atkCd: 0.9, dmg: 1.15 } },
);

// ======================= SUDIE EXTRAS (both seasons) =======================
// 1) SUDIE BOSS RUSH: every boss of a season, one after another (sometimes TWO at once). Uses the Boss Mania system.
Object.assign(HOLIDAY, {
  1003: { id: 'sudierush1', hide: true, season: 'Sudie Boss Rush', icon: '🦁', title: 'Sudie Boss Rush: Season 1', mania: true, arenaName: 'SUDIE BOSS RUSH',
    sign: 'SUDIE BOSS RUSH (Season 1)! Every Season 1 boss, one after another. Sometimes TWO at once! If you die, you restart the wave you were on. The last one is JEFFERY.',
    waves: [['editgod'], ['ben'], ['silas', 'oliver'], ['lucy'], ['calvin', 'besoo'], ['beni'], ['noah'], ['james'], ['jeffery']],
    winTitle: 'SEASON 1 BOSS RUSH BEATEN!', winToast: 'BOSS RUSH BEATEN! JEFFERY HAS FALLEN!', finalTitle: 'FINAL BOSS: THE GIANT', winText: 'You beat EVERY Season 1 boss in a row. Nobody at Sudie can stop you now!', reward: 1500 },
  1004: { id: 'sudierush2', hide: true, season: 'Sudie Boss Rush', icon: '🌙', title: 'Sudie Boss Rush: Season 2', mania: true, arenaName: 'AFTER DARK BOSS RUSH',
    sign: 'AFTER DARK BOSS RUSH (Season 2)! Every Season 2 boss, one after another. Sometimes TWO at once! The last one is THE NIGHT PRINCIPAL.',
    waves: [['meatloaf'], ['coachbot', 'shush'], ['erupto'], ['hallmon'], ['silas2', 'besoo2'], ['thetest'], ['douglas'], ['noah2', 'james2'], ['nightprin']],
    winTitle: 'SEASON 2 BOSS RUSH BEATEN!', winToast: 'BOSS RUSH BEATEN! THE NIGHT PRINCIPAL HAS FALLEN!', finalTitle: 'FINAL BOSS: THE NIGHT PRINCIPAL', winText: 'You beat EVERY Season 2 boss in a row, at midnight. LEGEND.', reward: 2500 },
});
for (const n of [1003, 1004]) {
  LEVELS[n] = () => { const d = buildHolidayLevel(n); d.decor = []; d.arena.school = true; if (n === 1004) { d.arena.night = true; d.arena.room = 'roof'; } d.rush = n === 1003 ? 1 : 2; return d; };
  HOLIDAY_THEME[n] = Object.assign({}, SUDIE_THEME, n === 1004 ? { night: true } : {});
}

// 2) GOLDEN HALL PASSES: one hidden in every Sudie level (both seasons, 46 in all). Collect them for prizes.
var HALL_PASS_PRIZES = [[10, 500], [20, 1000], [30, 1500], [40, 2000], [46, 3000, 'sd_goldlion']];
function hallPassTotal() { return SUDIE_COUNT + SUDIE2_COUNT; }
function hallPassCount() { return Object.keys(Save.data.hallPasses || {}).length; }
class HallPass {
  constructor(x, y, n) { this.x = x - 14; this.y = y - 10; this.w = 28; this.h = 20; this.n = n; this.t = 0; this.dead = false; this.id = 9999; this.value = 0; }
  update(dt, g) {
    this.t += dt; const p = g.player;
    if (p.dead || Math.abs(p.x + p.w / 2 - (this.x + 14)) > 26 || Math.abs(p.y + p.h / 2 - (this.y + 10)) > 30) return;
    this.dead = true; const d = Save.data; d.hallPasses = d.hallPasses || {}; d.hallPasses[this.n] = true;
    const k = hallPassCount(); g.toast(`🎫 GOLDEN HALL PASS! (${k} / ${hallPassTotal()})`, 2.6); Sfx.play('victory'); g.burst(this.x + 14, this.y + 10, 24, '#ffd040', 260);
    for (const [need, tok, skin] of HALL_PASS_PRIZES) if (k === need) {
      d.shards += tok; d.shardsEarned = (d.shardsEarned || 0) + tok; g.toast(`${need} Hall Passes: +${tok} tokens!`, 3.2);
      if (skin && !d.owned.includes(skin)) { d.owned.push(skin); g.toast('ALL 46! You unlocked the GOLDEN SUDIE LION skin!', 4); }
    }
    Save.write();
  }
  draw(ctx, t) {
    const x = this.x + 14, y = this.y + 10 + Math.sin(this.t * 3) * 4;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(this.t * 2) * 0.15);
    setGlow(ctx, '#ffd040', 18); ctx.fillStyle = '#ffd040'; Draw.rr(ctx, -15, -10, 30, 20, 3); ctx.fill(); clearGlow(ctx);
    ctx.fillStyle = '#c89a10'; ctx.fillRect(-15, -10, 30, 5); ctx.fillStyle = '#7a5a04'; ctx.font = '900 6px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('HALL PASS', 0, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(-12 + ((this.t * 30) % 30), -10, 3, 20);
    ctx.restore();
  }
}
// add it when a Sudie level starts (high up, a bit off the main path: you have to look for it)
(function () {
  const start = Game.startLevel;
  Game.startLevel = function (n, fresh) {
    const r = start.apply(this, arguments);
    try {
      const d = this.def;
      if (d && !this.mp && (d.sudie || d.sudie2) && !(Save.data.hallPasses || {})[d.number] && d.shards && d.shards.length) {
        const s = d.shards[Math.floor(d.shards.length * 0.62)];
        this.pickups.push(new HallPass(s[0] * TILE + 16, s[1] * TILE - 30, d.number));
      }
    } catch (e) { /* a missing hall pass never breaks a level */ }
    return r;
  };
  // 3) FLASHLIGHT: Season 2's halls are DARK. You only see what's near you.
  const dark = Game.drawDarkness;
  Game.drawDarkness = function (ctx, cam) {
    dark.call(this, ctx, cam);
    if (!this.def || !this.def.sudie2 || this.def.trip || this.def.snow || this.bossStarted || !this.player) return;
    const p = this.player, px = p.x + p.w / 2 - cam.x, py = p.y + p.h / 2 - cam.y, fl = Math.sin(performance.now() / 90) > 0.97 ? 0.9 : 1;
    const g = ctx.createRadialGradient(px, py, 90, px, py, 420 * fl);
    g.addColorStop(0, 'rgba(4,6,24,0)'); g.addColorStop(0.6, 'rgba(4,6,24,0.25)'); g.addColorStop(1, 'rgba(4,6,24,0.6)');
    ctx.fillStyle = 'rgba(255,250,210,0.05)'; ctx.beginPath(); ctx.arc(px, py, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  };
})();
// the GOLDEN SUDIE LION skin (only from collecting all 46 Hall Passes)
HEADS.push({ id: 'sd_goldlion', set: 'sudie2', name: 'Golden Sudie Lion', price: 0, gift: true, accent: '#ffd040', perk: 'Collect ALL 46 Golden Hall Passes. +20% damage, jumps higher, faster slashes', stats: { dmg: 1.2, jump: 1.08, atkCd: 0.9 } });
function drawGoldLion(ctx, t, flash) { ctx.save(); if (!flash) setGlow(ctx, '#ffd040', 14); ctx.scale(0.3, 0.3); drawSudieLion(ctx, 0, 0, 1); clearGlow(ctx); ctx.restore(); }

// ---------- FIELD TRIP BOSSES ----------
class TRexBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 160); this.w = 150;
    this.name = 'T-REX BONES'; this.bossHp = 44; this.fx = ['#ffffff', '#f4ecd8', '#5a4a3a'];
    this.moves = ['bones', 'stomp', 'charge', 'sweep', 'bones', 'leap'];
    this.custom = { bones: 4, stomp: 1 }; this.gap = { bones: 0.26 };
    this.talk = { bones: ['RAAWR!', 'Fetch!', '*rattle rattle*'], stomp: ['STOMP!', 'EXTINCTION!'], charge: ['RAAAAAWR!'], sweep: ['Tail whip!'] };
    this.mad = 'I WAS EXTINCT AND I AM STILL MAD!!';
  }
  act(st, g) {
    if (st === 'bones') { this.shotP(g, TRIP_P.bone, this.phase === 2 ? 560 : 470, 26, 12, true, 10); Sfx.play('spit'); }
    if (st === 'stomp') { this.dropP(g, TRIP_P.rock, this.phase === 2 ? 10 : 7); g.shake = 10; Sfx.play('rumble'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 7) * (Math.abs(this.vx) > 30 ? 8 : 0), B = c('#f4ecd8'), D = c('#5a4a3a');
    ctx.strokeStyle = B; ctx.lineWidth = 7; ctx.lineCap = 'round';
    Draw.line(ctx, -14, -60, -20 + step, 0); Draw.line(ctx, 14, -60, 18 - step, 0);   // legs
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-20, -70); ctx.quadraticCurveTo(-70, -60 + Math.sin(t * 3) * 6, -100, -40); ctx.stroke();   // tail
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-24, -72); ctx.quadraticCurveTo(10, -96, 34, -110); ctx.stroke();   // spine
    ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const xx = -16 + k * 8; ctx.beginPath(); ctx.arc(xx, -70 - k * 4, 12, 0.3, 2.8); ctx.stroke(); }   // ribs
    ctx.lineWidth = 3; Draw.line(ctx, 24, -96, 34, -80); Draw.line(ctx, 34, -80, 40, -84);   // tiny arms
    ctx.save(); ctx.translate(46, -124); ctx.rotate(busy ? -0.25 : 0);
    ctx.fillStyle = B; Draw.rr(ctx, -16, -16, 52, 26, 10); ctx.fill();
    ctx.fillStyle = B; ctx.save(); ctx.translate(0, busy ? 14 : 8); Draw.rr(ctx, -8, 0, 44, 10, 4); ctx.fill(); ctx.restore();   // jaw
    ctx.fillStyle = D; Draw.ell(ctx, 6, -6, 6, 5); Draw.ell(ctx, 30, -8, 3, 2);
    ctx.fillStyle = c(mad ? '#ff3a3a' : '#ffd040'); Draw.circ(ctx, 6, -6, 2);
    ctx.fillStyle = B; for (let k = 0; k < 7; k++) { Draw.poly(ctx, [0 + k * 5, 10, 2.5 + k * 5, 16, 5 + k * 5, 10]); }
    ctx.restore();
    ctx.lineCap = 'butt';
  }
}
class MummyBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 132);
    this.name = 'THE MUMMY'; this.bossHp = 48; this.fx = ['#ffffff', '#ffd27a', '#5a4a2a'];
    this.moves = ['wraps', 'scarabs', 'sand', 'port', 'charge', 'wraps'];
    this.custom = { wraps: 3, scarabs: 4, sand: 1 }; this.gap = { wraps: 0.35, scarabs: 0.22 };
    this.talk = { wraps: ['Mmmmph!', 'MMMPH MMPH!'], scarabs: ['*click click click*'], sand: ['Mmmmmmmmph!!'], port: ['...'] };
    this.mad = 'MMMMMMMMMPH!!!';
  }
  act(st, g) {
    if (st === 'wraps') { this.shotP(g, TRIP_P.wrap, this.phase === 2 ? 460 : 380, 34, 10, true, 0); Sfx.play('spit'); }
    if (st === 'scarabs') { this.lobP(g, TRIP_P.scarab, 18, 14).spin = 6; Sfx.play('spit'); }
    if (st === 'sand') { this.dropP(g, TRIP_P.sand, this.phase === 2 ? 12 : 9); g.shake = 6; Sfx.play('rumble'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 6) * (Math.abs(this.vx) > 30 ? 5 : 0), W = c('#e8dcb8'), L = c('#b8a880');
    ctx.fillStyle = W; ctx.fillRect(-18, -46 + step * 0.3, 14, 46); ctx.fillRect(4, -46 - step * 0.3, 14, 46);
    Draw.rr(ctx, -30, -100, 60, 58, 10); ctx.fill();
    ctx.save(); ctx.translate(-30, -92); ctx.rotate(busy ? -0.2 : 0.1); Draw.rr(ctx, -40, -4, 44, 12, 5); ctx.fill(); ctx.restore();   // arms out in front
    ctx.save(); ctx.translate(30, -92); ctx.rotate(busy ? 0.2 : -0.1); Draw.rr(ctx, -4, -4, 44, 12, 5); ctx.fill(); ctx.restore();
    Draw.ell(ctx, 0, -116, 24, 26);
    ctx.strokeStyle = L; ctx.lineWidth = 2; for (let k = 0; k < 10; k++) { const yy = -136 + k * 10; Draw.line(ctx, -26, yy + (k % 2 ? 3 : -3), 26, yy + (k % 2 ? -3 : 3)); }
    for (let k = 0; k < 4; k++) Draw.line(ctx, -30, -96 + k * 14, 30, -92 + k * 14 + (k % 2 ? 4 : -4));
    ctx.fillStyle = c('#1a1206'); ctx.fillRect(-16, -124, 32, 10);
    setGlow(ctx, '#7aff9a', mad ? 16 : 8); ctx.fillStyle = c('#7aff9a'); Draw.circ(ctx, -8, -119, 3); Draw.circ(ctx, 8, -119, 3); clearGlow(ctx);
    ctx.fillStyle = W; const fl = Math.sin(t * 5) * 6; Draw.poly(ctx, [24, -70, 34 + fl, -40, 28, -66]);   // a loose bandage flapping
  }
}
class SchoolBusBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 120); this.w = 220;
    this.name = 'THE BUS'; this.bossHp = 56; this.fx = ['#ffffff', '#ffd040', '#3a2a04'];
    this.moves = ['charge', 'honk', 'packs', 'charge', 'exhaust', 'leap'];
    this.custom = { honk: 3, packs: 1, exhaust: 4 }; this.gap = { honk: 0.4, exhaust: 0.2 };
    this.talk = { honk: ['HONK HONK!', 'BEEP BEEP!'], packs: ['FORGOT YOUR BACKPACKS!'], exhaust: ['*cough cough*', 'VROOM!'], charge: ['NEXT STOP: YOU!', 'VROOOOM!'] };
    this.mad = 'I AM OUT OF GAS... AND OUT OF PATIENCE!';
  }
  act(st, g) {
    if (st === 'honk') { this.shotP(g, TRIP_P.honk, 400, 40, 26, true, 0); Sfx.play('bolt'); }
    if (st === 'packs') { this.dropP(g, TRIP_P.pack, this.phase === 2 ? 10 : 7); g.shake = 6; Sfx.play('rumble'); }
    if (st === 'exhaust') { const pr = this.shotP(g, TRIP_P.smoke, 300, 26, 26, false, 0); pr.vx = -pr.vx; Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const vib = Math.sin(t * 40) * (busy ? 1.5 : 0.5);
    ctx.translate(0, vib);
    ctx.fillStyle = c('#ffc820'); Draw.rr(ctx, -110, -112, 220, 92, 12); ctx.fill();
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-110, -60, 220, 6); ctx.fillRect(-110, -44, 220, 4);
    ctx.fillStyle = c('#a8d8f0'); for (let k = 0; k < 5; k++) Draw.rr(ctx, -100 + k * 34, -104, 28, 26, 3), ctx.fill();   // windows
    ctx.fillStyle = c('#a8d8f0'); Draw.rr(ctx, 76, -104, 28, 38, 3); ctx.fill();   // windshield
    ctx.fillStyle = c('#1a1a1a'); for (const wx of [-70, 66]) { Draw.circ(ctx, wx, -18, 18); ctx.fillStyle = c('#8a8a90'); Draw.circ(ctx, wx, -18, 8); ctx.fillStyle = c('#1a1a1a'); }
    setGlow(ctx, mad ? '#ff2a2a' : '#fff4a0', 16); ctx.fillStyle = c(mad ? '#ff3a3a' : '#fff4a0'); Draw.circ(ctx, 104, -40, 7); clearGlow(ctx);   // angry headlight eye
    ctx.fillStyle = c('#1a1a1a'); ctx.save(); ctx.scale(this.facing, 1); ctx.font = '900 12px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = c('#1a1a1a'); ctx.fillText('SCHOOL BUS', -10 * this.facing, -66); ctx.restore();
    ctx.fillStyle = c('#c8102e'); Draw.rr(ctx, -118, -92, 10, 10, 2); ctx.fill();   // stop sign
    ctx.fillStyle = c('#c8c8d0'); Draw.rr(ctx, 92, -30, 22, 10, 3); ctx.fill();   // bumper grin
    ctx.fillStyle = c('#1a1a1a'); for (let k = 0; k < 4; k++) ctx.fillRect(95 + k * 5, -28, 2, 6);
  }
}
var TRIP_P = {
  bone: (ctx) => { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-10, -2.5, 20, 5); for (const x of [-10, 10]) for (const y of [-3, 3]) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill(); } },
  rock: (ctx) => { ctx.fillStyle = shade(ctx, -2, -2, 10, '#c8b8a0', '#7a6a58', '#2a221c'); Draw.poly(ctx, [-9, -4, -3, -9, 6, -7, 9, 2, 3, 9, -7, 6]); },
  wrap: (ctx, t) => { ctx.strokeStyle = '#e8dcb8'; ctx.lineWidth = 5; ctx.beginPath(); for (let k = -16; k <= 16; k += 4) ctx.lineTo(k, Math.sin(t * 20 + k) * 3); ctx.stroke(); },
  scarab: (ctx) => { ctx.fillStyle = '#2a7a8a'; Draw.ell(ctx, 0, 0, 8, 6); ctx.fillStyle = '#1a4a5a'; ctx.fillRect(-0.5, -6, 1, 12); ctx.fillStyle = '#1a1a1a'; Draw.circ(ctx, 8, 0, 3); },
  sand: (ctx) => { ctx.fillStyle = '#e8c878'; for (let k = 0; k < 6; k++) Draw.circ(ctx, Math.sin(k * 2) * 5, Math.cos(k * 3) * 6, 2.4); },
  honk: (ctx, t) => { ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-14, 0, 8 + k * 8 + Math.sin(t * 18) * 2, -0.9, 0.9); ctx.stroke(); } ctx.fillStyle = '#1a1a1a'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('HONK', 6, 3); },
  pack: (ctx) => { ctx.fillStyle = ['#c8102e', '#2a6ad8', '#3ac87a'][Math.floor(Math.abs(ctx.getTransform().e) / 37) % 3]; Draw.rr(ctx, -9, -10, 18, 20, 5); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; Draw.rr(ctx, -6, 0, 12, 8, 3); ctx.fill(); },
  smoke: (ctx, t) => { ctx.fillStyle = 'rgba(90,90,100,0.75)'; for (let k = 0; k < 4; k++) Draw.circ(ctx, Math.sin(k * 2 + t * 3) * 6, Math.cos(k * 3) * 5, 8); },
};
Object.assign(SUDIE2_BOSS_CLASSES, { trex: TRexBoss, mummy: MummyBoss, schoolbus: SchoolBusBoss });
Object.assign(S2_FACE, { trex: [-128, 0.6], mummy: [-118, 0.9], schoolbus: [-70, 0.4] });
HEADS.push(
  { id: 'sd2_trex', set: 'sudie2', name: 'T-Rex Bones', price: 6500, accent: '#f4ecd8', perk: 'Field Trip boss. Big bite: +20% damage and longer reach', stats: { dmg: 1.2, reach: 1.15 } },
  { id: 'sd2_mummy', set: 'sudie2', name: 'The Mummy', price: 6500, accent: '#e8dcb8', perk: 'Field Trip boss. All wrapped up: survives one hit per checkpoint', stats: { shield: 1 } },
  { id: 'sd2_schoolbus', set: 'sudie2', name: 'The Bus', price: 9000, accent: '#ffc820', perk: 'The FINAL Field Trip boss. VROOM: faster running and longer dashes', stats: { speed: 1.12, dash: 1.2 } },
);

// INSIDE THE SCHOOL BUS: green seats, the windows with the world zooming past, handrails, the aisle
function drawBusInside(ctx, camX, camY, t) {
  ctx.fillStyle = '#e8e4d8'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const wy = 70 - camY * 0.08, wh = 150, sp = 210, ox = ((camX * 0.3) % sp + sp) % sp;
  // the windows, with the outside world going by FAST
  for (let i = -1; i < VIEW_W / sp + 2; i++) {
    const x = i * sp - ox + 20;
    ctx.save(); ctx.beginPath(); Draw.rr(ctx, x, wy, sp - 40, wh, 14); ctx.clip();
    const g = ctx.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#6ab8ff'); g.addColorStop(1, '#c8e8ff'); ctx.fillStyle = g; ctx.fillRect(x, wy, sp, wh);
    const scroll = t * 420 + camX * 0.6;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 0; k < 3; k++) { const cx = ((k * 260 - scroll * 0.15) % 700 + 700) % 700 - 100; Draw.ell(ctx, x + (cx % (sp)), wy + 30 + k * 12, 26, 9); }
    ctx.fillStyle = '#5aa84a'; ctx.fillRect(x, wy + wh - 40, sp, 40);
    for (let k = 0; k < 6; k++) { const tx = x + (((k * 97 - scroll) % 300) + 300) % 300 - 40; ctx.fillStyle = '#7a4a2a'; ctx.fillRect(tx + 8, wy + wh - 70, 6, 34); ctx.fillStyle = '#2a8a3a'; Draw.circ(ctx, tx + 11, wy + wh - 78, 16); }   // trees zooming by
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; Draw.poly(ctx, [x, wy, x + 40, wy, x, wy + 60]);
    ctx.restore();
    ctx.strokeStyle = '#9a9890'; ctx.lineWidth = 6; ctx.beginPath(); Draw.rr(ctx, x, wy, sp - 40, wh, 14); ctx.stroke();
    ctx.fillStyle = '#9a9890'; ctx.fillRect(x, wy + 70, sp - 40, 5);
  }
  // the handrail along the ceiling
  ctx.fillStyle = '#b8b8c0'; ctx.fillRect(0, 30 - camY * 0.08, VIEW_W, 6);
  // rows of green bus seats (far away, faded: the REAL seats are the ones you jump on)
  ctx.save(); ctx.globalAlpha = 0.3;
  const sy = 250 - camY * 0.08, sw = 150, so = ((camX * 0.3) % sw + sw) % sw;
  for (let i = -1; i < VIEW_W / sw + 2; i++) {
    const x = i * sw - so;
    ctx.fillStyle = '#1e6a3a'; Draw.rr(ctx, x + 10, sy, 26, 130, 8); ctx.fill();                              // seat back
    ctx.fillStyle = '#2a8a4a'; Draw.rr(ctx, x + 14, sy + 6, 18, 118, 6); ctx.fill();
    ctx.fillStyle = '#2a8a4a'; Draw.rr(ctx, x + 30, sy + 92, 100, 26, 8); ctx.fill();                         // the bench
    ctx.fillStyle = '#c8c8d0'; ctx.fillRect(x + 8, sy - 6, 30, 6);                                             // the metal top bar
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x + 30, sy + 118, 100, 8);
    if ((i + Math.floor(camX * 0.3 / sw)) % 3 === 0) { ctx.fillStyle = ['#c8102e', '#2a6ad8', '#ff8a1a'][Math.abs(i) % 3]; Draw.rr(ctx, x + 70, sy + 66, 28, 30, 6); ctx.fill(); }   // a backpack on the seat
  }
  ctx.restore();
  ctx.fillStyle = '#5a5a62'; ctx.fillRect(0, sy + 130, VIEW_W, VIEW_H);   // the aisle floor
  ctx.fillStyle = '#4a4a52'; for (let x = -((camX * 0.3) % 40); x < VIEW_W; x += 40) ctx.fillRect(x, sy + 130, 2, VIEW_H);
  // bumpy ride!
  if (Math.sin(t * 1.7) > 0.97) { ctx.fillStyle = 'rgba(0,0,0,0.04)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
}

// ====== BUS LEVELS: the whole level IS the school bus. Run down the aisle, jump over the seats, climb the luggage racks.
// Watch out for spilled thumbtacks, sticky juice puddles and bouncing backpacks. (Tiles: floor below, roof above, seats in between.)
function buildBusLevel(n, i, S) {
  const k = i - S2_LAST, W = 150 + k * 12, H = 22, FL = 17, RF = 4, tiles = new Array(W * H).fill(T.EMPTY);
  const set = (x, y, v) => { if (x >= 0 && x < W && y >= 0 && y < H) tiles[y * W + x] = v; };
  const fill = (x1, y1, x2, y2, v = T.SOLID) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) set(x, y, v); };
  fill(0, FL, W - 1, H - 1); fill(0, 0, W - 1, RF - 1); fill(0, 0, 0, H - 1); fill(W - 1, 0, W - 1, H - 1);
  const L = { shards: [], bigShards: [], enemies: [], platforms: [], pads: [], firebars: [], signs: [], decor: [], checkpoints: [], route: [], droppers: [], chases: [], geysers: [], pendulums: [] };
  let seed = n * 7919; const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  let x = 10, row = 0;
  while (x < W - 16) {
    const kind = row < 2 ? 'seat' : ['seat', 'seat', 'tall', 'rack', 'tacks', 'juice', 'seat', 'stack'][Math.floor(rnd() * 8)];
    if (kind === 'seat' || kind === 'tall') {   // a bus seat: a low cushion and a tall back to jump over
      const back = kind === 'tall' ? 4 : 3; fill(x, FL - 2, x + 2, FL - 1); fill(x + 3, FL - back, x + 3, FL - 1);
      L.shards.push([x + 1, FL - 3]); x += 8 + Math.floor(rnd() * 3);
    } else if (kind === 'rack') {   // climb the seats onto the luggage rack, run along it over a row of tacks
      fill(x, FL - 2, x + 2, FL - 1); fill(x + 3, FL - 3, x + 3, FL - 1);
      fill(x + 4, FL - 6, x + 14, FL - 6, T.ONEWAY); fill(x + 5, FL - 1, x + 13, FL - 1, T.SPIKE); fill(x + 14, FL - 2, x + 16, FL - 1);
      L.shards.push([x + 7, FL - 7], [x + 11, FL - 7]); if (rnd() < 0.5) L.bigShards.push([x + 9, FL - 8]); x += 20;
    } else if (kind === 'tacks') {   // spilled thumbtacks in the aisle: jump them
      const len = 2 + Math.floor(rnd() * 2) + (k > 2 ? 1 : 0); fill(x, FL - 1, x + len - 1, FL - 1, T.SPIKE); L.shards.push([x + Math.floor(len / 2), FL - 4]); x += len + 6;
    } else if (kind === 'juice') {   // a spilled juice puddle (sticky and deadly!) with a seat to jump from
      fill(x, FL - 2, x + 2, FL - 1); fill(x + 3, FL - 3, x + 3, FL - 1); fill(x + 4, FL, x + 6 + (k > 2 ? 1 : 0), FL, T.LAVA); x += 12;
    } else if (kind === 'stack') {   // backpacks piled up: stairs up and down
      fill(x, FL - 1, x + 1, FL - 1); fill(x + 2, FL - 2, x + 3, FL - 1); fill(x + 4, FL - 3, x + 5, FL - 1); fill(x + 6, FL - 2, x + 7, FL - 1); L.shards.push([x + 4, FL - 5]); x += 12;
    }
    row++;
    if (row % 6 === 0 && x < W - 30) { L.checkpoints.push({ x: x - 3, y: FL - 1 }); fill(x - 5, FL - 1, x, FL - 1, T.EMPTY); }
  }
  for (let xx = 1; xx < W - 1; xx++) if (tiles[(FL - 1) * W + xx] === T.LAVA) set(xx, FL - 1, T.EMPTY);
  const fx = W - 6; fill(fx - 4, RF, W - 2, FL - 1, T.EMPTY); fill(fx - 4, FL, W - 2, FL);
  return Object.assign({
    number: n, sudie2: i, trip: true, bus: true, diffN: S.base, title: sudie2Label(i), levelName: k === 4 ? 'The Runaway Bus' : 'Bus Ride',
    w: W, h: H, tiles, spawn: { x: 3, y: FL - 1 }, finish: { x: fx, y: FL - 1 }, arena: null,
  }, L, {
    signs: [{ x: 5, y: FL - 1, text: k === 1 ? 'FIELD TRIP! You are ON THE BUS to the museum. Jump over the seats, climb the luggage racks... and watch out for spilled tacks and juice!' : k === 4 ? 'The bus is driving by ITSELF! Get to the front and find a way out!' : `Field Trip ${k}: still on the bus. Hop over the seats to the front!` }],
  });
}
// how the bus tiles look: a cream roof, green vinyl seats, a rubber floor
function paintBusTile(ctx, W, tx, ty, px, py) {
  const up = W.get(tx, ty - 1), dn = W.get(tx, ty + 1), roof = ty < 5, floor = !roof && dn === T.SOLID && W.get(tx, ty + 2) === T.SOLID && ty >= W.h - 6;
  if (roof) {
    ctx.fillStyle = '#e8e4d8'; ctx.fillRect(px, py, TILE, TILE);
    if (dn !== T.SOLID) { ctx.fillStyle = '#c8c4b8'; ctx.fillRect(px, py + TILE - 6, TILE, 6); if (tx % 6 === 0) { ctx.fillStyle = '#fffbe0'; ctx.fillRect(px + 4, py + TILE - 4, TILE - 8, 4); } }
    if (tx % 3 === 0) { ctx.fillStyle = '#b8b4a8'; ctx.beginPath(); ctx.arc(px + 16, py + 10, 2, 0, Math.PI * 2); ctx.fill(); }   // rivets
  } else if (floor || ty >= W.h - 5) {
    ctx.fillStyle = '#4a4a52'; ctx.fillRect(px, py, TILE, TILE);
    if (up !== T.SOLID) { ctx.fillStyle = '#5a5a64'; ctx.fillRect(px, py, TILE, 8); ctx.fillStyle = '#3a3a42'; for (let k = 3; k < TILE; k += 8) ctx.fillRect(px + k, py + 2, 4, 3); }   // ridged rubber aisle
  } else {   // a SEAT (green vinyl with stitching)
    ctx.fillStyle = '#2a8a4a'; ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#1e6a3a'; ctx.fillRect(px, py + TILE - 4, TILE, 4);
    if (up !== T.SOLID) { ctx.fillStyle = '#3aa85a'; ctx.fillRect(px, py, TILE, 7); ctx.fillStyle = '#c8c8d0'; if (W.get(tx - 1, ty) !== T.SOLID || W.get(tx + 1, ty) !== T.SOLID) ctx.fillRect(px, py, TILE, 3); }
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeRect(px + 4, py + 9, TILE - 8, TILE - 16); ctx.setLineDash([]);
  }
}

// ---------- SNOW DAY: the snowy schoolyard + 3 bosses ----------
function drawSnowYard(ctx, camX, camY, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, '#9ac8f0'); g.addColorStop(1, '#e8f4ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // the school in the distance, covered in snow
  const sx = ((-camX * 0.15) % 1400 + 1400) % 1400 - 200, sy = 160 - camY * 0.08;
  ctx.fillStyle = '#d8d4cc'; ctx.fillRect(sx, sy, 520, 170); ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 10, sy - 14, 540, 18);
  ctx.fillStyle = '#2a8a4a'; ctx.fillRect(sx, sy + 70, 520, 10); ctx.fillStyle = '#ffd030'; ctx.fillRect(sx, sy + 80, 520, 4);
  ctx.fillStyle = '#8ab8e0'; for (let k = 0; k < 6; k++) ctx.fillRect(sx + 30 + k * 82, sy + 20, 46, 40);
  try { drawSudieLion(ctx, sx + 260, sy + 130, 0.7); } catch (e) {}
  // snowy hills and pine trees
  ctx.fillStyle = '#f4f8ff'; for (let k = -1; k < 5; k++) { const hx = k * 420 - ((camX * 0.3) % 420); ctx.beginPath(); ctx.ellipse(hx + 210, 380 - camY * 0.08, 260, 80, 0, Math.PI, 0); ctx.fill(); }
  for (let k = -1; k < 9; k++) { const tx = k * 190 - ((camX * 0.4) % 190), ty = 330 - camY * 0.1; ctx.fillStyle = '#2a5a3a'; for (let l = 0; l < 3; l++) { ctx.beginPath(); ctx.moveTo(tx, ty - 70 + l * 22); ctx.lineTo(tx - 24 + l * 2, ty - 30 + l * 22); ctx.lineTo(tx + 24 - l * 2, ty - 30 + l * 22); ctx.fill(); } ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(tx, ty - 72); ctx.lineTo(tx - 9, ty - 56); ctx.lineTo(tx + 9, ty - 56); ctx.fill(); }
  // falling snow
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 0; k < 90; k++) { const x = ((k * 137 + t * 30 * (1 + (k % 3))) % (VIEW_W + 40)) - 20 + Math.sin(t + k) * 8, y = ((k * 71 + t * 60 * (1 + (k % 2))) % (VIEW_H + 20)) - 10; ctx.beginPath(); ctx.arc(x, y, 1.5 + (k % 3), 0, Math.PI * 2); ctx.fill(); }
}
class FrostyBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 150); this.w = 110;
    this.name = 'FROSTY THE BULLY'; this.bossHp = 50; this.fx = ['#ffffff', '#bfe8ff', '#3a6a9a'];
    this.moves = ['snowballs', 'barrage', 'charge', 'leap', 'snowballs', 'sweep'];
    this.custom = { snowballs: 5, barrage: 1 }; this.gap = { snowballs: 0.2 };
    this.talk = { snowballs: ['SNOWBALL!', 'Eat snow!', 'Bullseye!'], barrage: ['SNOWBALL STORM!'], charge: ['BIG SNOWBALL ROLL!'], leap: ['SNOW STOMP!'] };
    this.mad = 'NOBODY WRECKS MY FORT!!';
  }
  act(st, g) {
    if (st === 'snowballs') { this.lobP(g, SNOW_P.ball, 18, 18); Sfx.play('spit'); }
    if (st === 'barrage') { this.dropP(g, SNOW_P.ball, this.phase === 2 ? 13 : 10); g.shake = 6; Sfx.play('rumble'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const W = c('#f4f8ff'), sh = c('#c8daf0');
    for (const [y, r] of [[-30, 34], [-84, 27], [-126, 20]]) { ctx.fillStyle = W; Draw.circ(ctx, 0, y, r); ctx.fillStyle = sh; Draw.ell(ctx, r * 0.3, y + r * 0.4, r * 0.6, r * 0.35); }
    ctx.fillStyle = c('#1a1a1a'); for (const y of [-92, -80, -68]) Draw.circ(ctx, 0, y, 3);
    ctx.strokeStyle = c('#6a3a1a'); ctx.lineWidth = 4; Draw.line(ctx, 24, -88, 50, busy ? -118 : -100); Draw.line(ctx, -24, -88, -48, -102);   // stick arms
    ctx.fillStyle = c('#c8102e'); ctx.fillRect(-20, -110, 40, 8); ctx.fillRect(10, -110, 8, 26);   // scarf
    ctx.fillStyle = c('#1a1a1a'); Draw.circ(ctx, -7, -130, 3); Draw.circ(ctx, 7, -130, 3);
    if (mad || busy) { ctx.strokeStyle = c('#1a1a1a'); ctx.lineWidth = 2.5; Draw.line(ctx, -12, -138, -3, -134); Draw.line(ctx, 12, -138, 3, -134); }
    ctx.fillStyle = c('#ff8a1a'); Draw.poly(ctx, [0, -126, 22, -122, 0, -119]);   // carrot nose
    ctx.fillStyle = c('#1a1a1a'); for (let k = -2; k <= 2; k++) Draw.circ(ctx, k * 4, -114 + Math.abs(k), 1.4);
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-16, -148, 32, 4); ctx.fillRect(-11, -170, 22, 22);   // top hat
  }
}
class YetiBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 160); this.w = 120;
    this.name = 'THE YETI JANITOR'; this.bossHp = 56; this.fx = ['#ffffff', '#a8e8ff', '#2a4a6a'];
    this.moves = ['mop', 'icicles', 'puddle', 'charge', 'leap', 'mop'];
    this.custom = { mop: 3, icicles: 1, puddle: 3 }; this.gap = { mop: 0.3, puddle: 0.35 };
    this.talk = { mop: ['MOP SLAP!', 'CLEAN THIS!'], icicles: ['ICICLES!', 'Look UP!'], puddle: ['WET FLOOR!', 'Slippery!'], charge: ['GRAAAAH!'] };
    this.mad = 'NOW I HAVE TO MOP THE WHOLE SCHOOL!!';
  }
  act(st, g) {
    if (st === 'mop') { this.shotP(g, SNOW_P.water, this.phase === 2 ? 520 : 440, 30, 14, true, 0); Sfx.play('spit'); }
    if (st === 'icicles') { this.dropP(g, SNOW_P.icicle, this.phase === 2 ? 12 : 9); g.shake = 6; Sfx.play('rumble'); }
    if (st === 'puddle') { const pr = this.shotP(g, SNOW_P.puddle, 330, 40, 12, false, 0); pr.vy = 0; pr.y = this.arena.floorY - 12; Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 6) * (Math.abs(this.vx) > 30 ? 6 : 0), F = c('#eef4ff'), Fd = c('#c8d8ee');
    ctx.fillStyle = Fd; Draw.rr(ctx, -30, -40 + step * 0.3, 22, 40, 8); ctx.fill(); Draw.rr(ctx, 8, -40 - step * 0.3, 22, 40, 8); ctx.fill();
    ctx.fillStyle = F; Draw.ell(ctx, 0, -84, 46, 52);
    for (let k = 0; k < 10; k++) { const a = k * 0.63; Draw.circ(ctx, Math.cos(a) * 44, -84 + Math.sin(a) * 48, 8); }
    ctx.fillStyle = c('#5a9ac8'); Draw.ell(ctx, 0, -116, 22, 18);   // blue face
    ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -8, -120, 5); Draw.circ(ctx, 8, -120, 5); ctx.fillStyle = c(mad ? '#c8102e' : '#1a1a1a'); Draw.circ(ctx, -7, -120, 2.5); Draw.circ(ctx, 9, -120, 2.5);
    ctx.strokeStyle = c('#1a2a4a'); ctx.lineWidth = 3; Draw.line(ctx, -15, -130, -3, -126); Draw.line(ctx, 15, -130, 3, -126);
    ctx.fillStyle = c('#1a2a4a'); ctx.beginPath(); ctx.ellipse(0, -106, 10, busy ? 7 : 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c('#ffffff'); Draw.poly(ctx, [-7, -108, -4, -102, -1, -108]); Draw.poly(ctx, [1, -108, 4, -102, 7, -108]);
    ctx.fillStyle = c('#3a6ac8'); Draw.rr(ctx, -30, -76, 60, 34, 6); ctx.fill(); ctx.fillStyle = c('#ffd040'); ctx.fillRect(-26, -72, 14, 10);   // janitor overalls + name tag
    ctx.save(); ctx.translate(44, -80); ctx.rotate(busy ? Math.sin(t * 16) * 0.8 : 0.3); ctx.fillStyle = c('#8a5a2a'); ctx.fillRect(-3, -60, 6, 70); ctx.fillStyle = c('#c8c8b8'); for (let k = -3; k <= 3; k++) Draw.ell(ctx, k * 3, 14, 2.5, 10); ctx.restore();   // the mop
  }
}
class SnowplowBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 130); this.w = 220;
    this.name = 'THE SNOWPLOW'; this.bossHp = 64; this.fx = ['#ffffff', '#ff9a1a', '#3a2a04'];
    this.moves = ['charge', 'wall', 'ice', 'charge', 'leap', 'ice'];
    this.custom = { wall: 2, ice: 4 }; this.gap = { wall: 0.6, ice: 0.22 };
    this.talk = { wall: ['SNOW WALL!', 'PLOWING!'], ice: ['ICE CHUNKS!'], charge: ['BEEP BEEP BEEP!', 'COMING THROUGH!'] };
    this.mad = 'WARNING: PLOW MODE: MAXIMUM!';
  }
  act(st, g) {
    if (st === 'wall') { const pr = this.shotP(g, SNOW_P.wall, 360, 40, 46, false, 0); pr.vy = 0; pr.y = this.arena.floorY - 46; Sfx.play('rumble'); }
    if (st === 'ice') { this.lobP(g, SNOW_P.chunk, 20, 18).spin = 6; Sfx.play('spit'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const vib = Math.sin(t * 40) * (busy ? 1.5 : 0.5); ctx.translate(0, vib);
    ctx.fillStyle = c('#ff8a1a'); Draw.rr(ctx, -100, -100, 150, 74, 10); ctx.fill();
    ctx.fillStyle = c('#a8d8f0'); Draw.rr(ctx, -10, -126, 60, 40, 6); ctx.fill(); ctx.fillStyle = c('#ff8a1a'); ctx.fillRect(-14, -130, 68, 6);
    const on = Math.sin(t * 10) > 0; setGlow(ctx, '#ffb02a', on ? 16 : 4); ctx.fillStyle = c(on ? '#ffd040' : '#c87a1a'); Draw.rr(ctx, 6, -140, 16, 10, 4); ctx.fill(); clearGlow(ctx);   // the flashing light
    ctx.fillStyle = c('#1a1a1a'); for (const wx of [-70, 20]) { Draw.circ(ctx, wx, -22, 22); ctx.fillStyle = c('#5a5a62'); Draw.circ(ctx, wx, -22, 9); ctx.fillStyle = c('#1a1a1a'); }
    ctx.fillStyle = c('#c8c8d0'); ctx.beginPath(); ctx.moveTo(50, -96); ctx.quadraticCurveTo(100, -60, 70, 0); ctx.lineTo(56, 0); ctx.quadraticCurveTo(76, -50, 46, -80); ctx.closePath(); ctx.fill();   // the giant plow blade
    ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, 74, -6, 26, 10); Draw.ell(ctx, 84, -24, 14, 10);   // snow on the blade
    setGlow(ctx, mad ? '#ff2a2a' : '#fff4a0', 14); ctx.fillStyle = c(mad ? '#ff3a3a' : '#fff4a0'); Draw.circ(ctx, 44, -60, 7); clearGlow(ctx);   // angry headlight
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-92, -72, 130, 6);
  }
}
var SNOW_P = {
  ball: (ctx) => { ctx.fillStyle = shade(ctx, -3, -3, 10, '#ffffff', '#e0ecff', '#9ab8d8'); Draw.circ(ctx, 0, 0, 9); },
  water: (ctx, t) => { ctx.fillStyle = 'rgba(120,200,255,0.85)'; for (let k = -2; k <= 2; k++) Draw.circ(ctx, k * 6, Math.sin(t * 20 + k) * 3, 4); },
  icicle: (ctx) => { ctx.fillStyle = '#bfe8ff'; Draw.poly(ctx, [-6, -10, 6, -10, 0, 12]); ctx.fillStyle = '#ffffff'; Draw.poly(ctx, [-3, -10, 0, -10, -1, 4]); },
  puddle: (ctx, t) => { ctx.fillStyle = 'rgba(140,210,255,0.85)'; ctx.beginPath(); ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-8, 0, 6, 1.5); },
  wall: (ctx) => { ctx.fillStyle = '#ffffff'; Draw.rr(ctx, -20, -23, 40, 46, 10); ctx.fill(); ctx.fillStyle = '#d8e8f8'; Draw.circ(ctx, -8, -10, 6); Draw.circ(ctx, 8, 6, 7); },
  chunk: (ctx) => { ctx.fillStyle = shade(ctx, -2, -2, 10, '#ffffff', '#a8d8f0', '#4a7aa8'); Draw.poly(ctx, [-9, -4, -3, -9, 7, -6, 9, 3, 2, 9, -7, 6]); },
};
Object.assign(SUDIE2_BOSS_CLASSES, { frosty: FrostyBoss, yeti: YetiBoss, snowplow: SnowplowBoss });
Object.assign(S2_FACE, { frosty: [-128, 0.8], yeti: [-112, 0.7], snowplow: [-80, 0.4] });
HEADS.push(
  { id: 'sd2_frosty', set: 'sudie2', name: 'Frosty the Bully', price: 7000, accent: '#e8f4ff', perk: 'Snow Day boss. Ice cold: chasing monsters slow down, +15% damage', stats: { chaseSlow: 0.3, dmg: 1.15 } },
  { id: 'sd2_yeti', set: 'sudie2', name: 'The Yeti Janitor', price: 7000, accent: '#5a9ac8', perk: 'Snow Day boss. Big and furry: survives one hit per checkpoint, +10% damage', stats: { shield: 1, dmg: 1.1 } },
  { id: 'sd2_snowplow', set: 'sudie2', name: 'The Snowplow', price: 9500, accent: '#ff8a1a', perk: 'The FINAL Snow Day boss. Plows through: longer dashes and +20% damage', stats: { dash: 1.25, dmg: 1.2 } },
);

function schoolEnemies(def) {
  const BAT = /bat|wisp|eye|ghoul|lantern|crow|balloon|candle|ghost/, SK = /skull|imp|tock|jack|skitter|doll|olive/;
  for (const e of def.enemies || []) { const t = String(e.type), base = (ENEMY_SKINS[t] && ENEMY_SKINS[t].base) || (BAT.test(t) ? 'bat' : SK.test(t) ? 'skitter' : 'crawler'); e.type = base === 'bat' ? 'flyingbook' : base === 'skitter' ? 'paperball' : 'pencilbug'; }
}
