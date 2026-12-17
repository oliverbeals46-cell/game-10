// 🎄 THE CHRISTMAS BOSS (Holiday Exclusive): THE NUTCRACKER KING, a giant toy soldier come to life.
// Nuts, candy canes, exploding presents and a marching charge. Beat him for +2000 tokens and the NUTCRACKER skin.
HOLIDAY[1007] = { id: 'christmas', season: 'Christmas', icon: '🎄', title: 'Christmas: The Nutcracker King',
  blurb: 'A GIANT toy soldier came to life on Christmas Eve! He fires nuts, throws candy canes and drops exploding presents. Beat him for +2000 tokens and the NUTCRACKER skin!',
  winTitle: 'MERRY CHRISTMAS!', winText: 'The Nutcracker King cracks... and turns back into a little wooden toy under the tree. Merry Christmas!', reward: 2000, skin: 'nutcracker' };
LEVELS[1007] = () => {
  const d = buildHolidayLevel(1007); d.friendly = false; d.decor = [];
  Object.assign(d.arena, { boss: 'nutcracker', name: 'THE NUTCRACKER KING', cozy: false, school: true, night: true, room: 'xmas' });
  d.signs = [{ x: 4, y: 29, text: 'CHRISTMAS EVE. The giant toy soldier from the town square came ALIVE. Watch for nuts, candy canes and EXPLODING presents!' }];
  return d;
};
HOLIDAY_THEME[1007] = Object.assign({}, SUDIE_THEME, { xmas: true, stone: [150, 160, 182], grass: ['#ffffff', '#e8f0ff', '#f4f8ff', '#c8daf0', '#ffffff'], grassTop: ['#ffffff', '#c8daf0'], leaves: ['#ffffff', '#ff4a4a', '#ffffff', '#3ac87a'] });
function drawChristmasBack(ctx, camX, camY, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, '#0a1440'); g.addColorStop(1, '#2a3a7a'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let k = 0; k < 60; k++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(t * 2 + k)})`; ctx.fillRect((k * 197) % VIEW_W, (k * 61) % 260, 2, 2); }
  // houses with glowing windows and Christmas lights
  for (let k = -1; k < 7; k++) {
    const hx = k * 230 - ((camX * 0.25) % 230), hy = 300 - camY * 0.08;
    ctx.fillStyle = ['#7a2a2a', '#2a4a7a', '#5a3a2a'][((k % 3) + 3) % 3]; ctx.fillRect(hx, hy, 170, 140);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(hx - 14, hy); ctx.lineTo(hx + 85, hy - 70); ctx.lineTo(hx + 184, hy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd870'; ctx.fillRect(hx + 22, hy + 30, 34, 34); ctx.fillRect(hx + 114, hy + 30, 34, 34); ctx.fillStyle = '#5a3a1a'; ctx.fillRect(hx + 70, hy + 70, 30, 70);
    for (let i = 0; i < 9; i++) { const lx = hx - 10 + i * 24, ly = hy - 6 + Math.abs(i - 4) * -14 + 56 - 56; ctx.fillStyle = ['#ff3a3a', '#3aff7a', '#ffd040', '#5ab8ff'][(i + Math.floor(t * 3)) % 4]; setGlow(ctx, ctx.fillStyle, 8); Draw.circ(ctx, lx, hy + 2 - (i < 5 ? i : 8 - i) * 15, 3); clearGlow(ctx); }
  }
  // the big Christmas tree in the town square
  const tx = ((-camX * 0.18) % 1600 + 1600) % 1600 - 100, ty = 420 - camY * 0.08;
  ctx.fillStyle = '#1a6a3a'; for (let l = 0; l < 4; l++) { ctx.beginPath(); ctx.moveTo(tx, ty - 280 + l * 55); ctx.lineTo(tx - 50 - l * 22, ty - 190 + l * 55); ctx.lineTo(tx + 50 + l * 22, ty - 190 + l * 55); ctx.fill(); }
  for (let k = 0; k < 18; k++) { ctx.fillStyle = ['#ff3a3a', '#ffd040', '#5ab8ff', '#ff8ae8'][k % 4]; Draw.circ(ctx, tx + Math.sin(k * 2.3) * (20 + k * 4), ty - 250 + k * 10, 4); }
  setGlow(ctx, '#ffe040', 20); ctx.fillStyle = '#ffe040'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 16; ctx.lineTo(tx + Math.cos(a) * r, ty - 290 + Math.sin(a) * r); } ctx.fill(); clearGlow(ctx);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 0; k < 80; k++) { const x = ((k * 137 + t * 25 * (1 + (k % 3))) % (VIEW_W + 40)) - 20, y = ((k * 71 + t * 50 * (1 + (k % 2))) % (VIEW_H + 20)) - 10; ctx.beginPath(); ctx.arc(x, y, 1.5 + (k % 3), 0, Math.PI * 2); ctx.fill(); }
}
class NutcrackerBoss extends Sudie2Boss {
  constructor(x, y, arena) {
    super(x, y, arena, 180); this.w = 100;
    this.name = 'THE NUTCRACKER KING'; this.bossHp = 60; this.fx = ['#ffffff', '#ff3a3a', '#1a3a1a'];
    this.moves = ['nuts', 'canes', 'presents', 'charge', 'leap', 'nuts'];
    this.custom = { nuts: 5, canes: 3, presents: 1 }; this.gap = { nuts: 0.18, canes: 0.3 };
    this.talk = { nuts: ['CRACK! CRACK!', 'Have some NUTS!'], canes: ['CANDY CANES!', 'Sweet... and POINTY!'], presents: ['PRESENTS FOR EVERYONE!', 'Open them... if you dare!'], charge: ['MARCH! LEFT, RIGHT!'] };
    this.mad = 'NOBODY CRACKS THE NUTCRACKER!!';
  }
  act(st, g) {
    if (st === 'nuts') { this.shotP(g, XMAS_P.nut, this.phase === 2 ? 580 : 490, 16, 16, true, 8); Sfx.play('spit'); }
    if (st === 'canes') { this.lobP(g, XMAS_P.cane, 12, 22).spin = 9; Sfx.play('spit'); }
    if (st === 'presents') { this.dropP(g, XMAS_P.present, this.phase === 2 ? 11 : 8); g.shake = 7; Sfx.play('rumble'); }
  }
  body(ctx, t, c, f, busy, mad) {
    const step = Math.sin(this.anim * 8) * (Math.abs(this.vx) > 30 ? 6 : 0);
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-18, -12 + step * 0.3, 14, 12); ctx.fillRect(4, -12 - step * 0.3, 14, 12);   // boots
    ctx.fillStyle = c('#f4f4f4'); ctx.fillRect(-16, -54 + step * 0.3, 11, 44); ctx.fillRect(5, -54 - step * 0.3, 11, 44);   // white legs
    ctx.fillStyle = c('#c8102e'); Draw.rr(ctx, -26, -116, 52, 64, 6); ctx.fill();   // red coat
    ctx.fillStyle = c('#ffd040'); for (let k = 0; k < 4; k++) { ctx.fillRect(-26, -106 + k * 14, 52, 3); Draw.circ(ctx, 0, -100 + k * 14, 3); }
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-26, -62, 52, 8); ctx.fillStyle = c('#ffd040'); ctx.fillRect(-6, -62, 12, 8);
    ctx.fillStyle = c('#c8102e'); ctx.fillRect(-40, -114, 14, 44); ctx.fillRect(26, -114, 14, 44); ctx.fillStyle = c('#ffd040'); ctx.fillRect(-44, -118, 22, 6); ctx.fillRect(22, -118, 22, 6);   // arms + epaulettes
    ctx.fillStyle = c('#f8dcc0'); Draw.rr(ctx, -18, -150, 36, 36, 6); ctx.fill();   // wooden face
    ctx.fillStyle = c('#ffffff'); ctx.beginPath(); ctx.moveTo(-18, -128); ctx.quadraticCurveTo(0, -100, 18, -128); ctx.lineTo(18, -122); ctx.quadraticCurveTo(0, -108, -18, -122); ctx.fill();   // white beard
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-14, -126 + (busy ? 6 : 0), 28, 5);   // the big nutcracker jaw (it moves!)
    ctx.fillStyle = c('#ffffff'); for (let k = -12; k < 14; k += 5) ctx.fillRect(k, -126 + (busy ? 6 : 0), 3, 3);
    ctx.fillStyle = c('#1a1a1a'); Draw.circ(ctx, -7, -140, 3); Draw.circ(ctx, 7, -140, 3); if (mad) { ctx.fillStyle = c('#ff3a3a'); Draw.circ(ctx, -7, -140, 1.5); Draw.circ(ctx, 7, -140, 1.5); }
    ctx.fillStyle = c('#c84a4a'); Draw.circ(ctx, -11, -132, 3); Draw.circ(ctx, 11, -132, 3);   // rosy cheeks
    ctx.fillStyle = c('#1a1a1a'); Draw.rr(ctx, -20, -182, 40, 34, 4); ctx.fill(); ctx.fillStyle = c('#ffd040'); ctx.fillRect(-20, -156, 40, 5); Draw.poly(ctx, [-6, -178, 6, -178, 0, -168]);   // tall black hat with gold
    ctx.fillStyle = c('#c8102e'); Draw.circ(ctx, 0, -186, 6);
  }
}
var XMAS_P = {
  nut: (ctx) => { ctx.fillStyle = shade(ctx, -2, -2, 9, '#d8a870', '#8a5a2a', '#3a2008'); Draw.ell(ctx, 0, 0, 8, 7); ctx.strokeStyle = '#5a3a18'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -3, 6, 0); ctx.stroke(); },
  cane: (ctx) => { ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, -5); ctx.arc(-5, -5, 5, 0, Math.PI, true); ctx.stroke(); ctx.strokeStyle = '#e0202a'; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt'; },
  present: (ctx, t) => { const col = ['#e0202a', '#2a8a4a', '#2a6ad8'][Math.floor(Math.abs(ctx.getTransform().e) / 41) % 3]; ctx.fillStyle = col; ctx.fillRect(-9, -8, 18, 16); ctx.fillStyle = '#ffd040'; ctx.fillRect(-2, -8, 4, 16); ctx.fillRect(-9, -2, 18, 4); ctx.beginPath(); ctx.ellipse(-4, -10, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.ellipse(4, -10, 4, 2.5, 0.5, 0, Math.PI * 2); ctx.fill(); },
};
Object.assign(SUDIE2_BOSS_CLASSES, { nutcracker: NutcrackerBoss });
(function () {
  // the Christmas town backgrounds
  const dr = drawSchoolRoom;
  drawSchoolRoom = function (ctx, x, y, w, h, t, room) { if (room === 'xmas') { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); drawChristmasBack(ctx, x, 0, t); ctx.restore(); return; } return dr.apply(this, arguments); };
  // the Christmas reward
  const bd = Game.onBossDefeated;
  Game.onBossDefeated = function () {
    const r = bd.apply(this, arguments);
    try { const H = HOLIDAY[this.def && this.def.number]; if (this.bossDefeated && H && H.id === 'christmas') { const d = Save.data; d.holiday = d.holiday || {}; if (!d.holiday.christmas) { d.holiday.christmas = true; d.shards += H.reward; d.shardsEarned = (d.shardsEarned || 0) + H.reward; this.toast(`🎄 Christmas gift: +${H.reward} tokens!`, 3.5); } } } catch (e) {}
    return r;
  };
  // the "Christmas Boss: coming soon" card goes away (he's HERE!)
  const oh = UI.openHoliday;
  UI.openHoliday = function () { const r = oh.apply(this, arguments); try { document.querySelectorAll('#holiday-grid .holiday-card.soon').forEach((e) => e.remove()); } catch (x) {} return r; };
})();
if (HEADS.find((h) => h.id === 'nutcracker')) {} else HEADS.push({ id: 'nutcracker', set: 'christmas', name: 'The Nutcracker King', price: 0, gift: true, accent: '#c8102e', perk: 'Beat the Christmas Boss. CRACK: +20% damage and faster slashes', stats: { dmg: 1.2, atkCd: 0.9 }, bossSkin: 'nutcracker' });
SUDIE_SKIN.nutcracker = 'nutcracker'; S2_FACE.nutcracker = [-150, 0.85];
