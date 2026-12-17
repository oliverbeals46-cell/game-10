// ⭐ BONUS BOSS: MISS DOUGLAS (Oliver's teacher, who said yes to being a boss). A bonus level on the Sudie screen.
var DOUGLAS_P = {
  hw: (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(-10, -8, 20, 16); ctx.fillStyle = '#e0202a'; ctx.font = '900 5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('HOMEWORK', 0, -2); ctx.fillStyle = '#9ab8ff'; for (let k = 0; k < 3; k++) ctx.fillRect(-8, 1 + k * 2.4, 16, 0.8); },
  quiz: (ctx) => { ctx.fillStyle = '#fffbe0'; ctx.fillRect(-12, -8, 24, 16); ctx.fillStyle = '#2a2a6a'; ctx.font = '900 5px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('POP QUIZ', 0, -2); ctx.fillStyle = '#e0202a'; ctx.font = '900 7px sans-serif'; ctx.fillText('?', 0, 6); },
  acp: (ctx) => { ctx.fillStyle = '#3a5a2a'; Draw.ell(ctx, 0, 2, 9, 10); ctx.fillStyle = '#2a4a1e'; for (let k = -1; k <= 1; k++) ctx.fillRect(-9, k * 4, 18, 1); ctx.fillStyle = '#8a8a90'; ctx.fillRect(-3, -11, 6, 5); ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(5, -9, 3, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.font = '900 7px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ACP', 0, 5); },
};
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
    if (s === 'tele_hw') { const A = this.arena; const pr = new Projectile('seed', rand(A.x1 + 20, A.x2 - 40), A.ceilY + 4, 0, 40); pr.skin = 'note'; pr.paint = DOUGLAS_P.hw; pr.spin = 3; pr.grav = 640; pr.w = 20; pr.h = 18; g.projectiles.push(pr); this.n--; this.timer = 0.12; Sfx.play('spit'); }
    if (s === 'tele_quiz') { shot(DOUGLAS_P.quiz, this.phase === 2 ? 560 : 470, 24, 16, 6); this.n--; this.timer = 0.28; Sfx.play('spit'); }
    if (s === 'tele_acp') { const pc = p.x + p.w / 2; const pr = new Projectile('seed', bc - 10, this.y + 10, clamp((pc - bc) * rand(0.7, 1.2), -640, 640), rand(-760, -560)); pr.skin = 'note'; pr.paint = DOUGLAS_P.acp; pr.spin = 7; pr.grav = 1150; pr.w = 20; pr.h = 22; g.projectiles.push(pr); this.n--; this.timer = 0.34; Sfx.play('spit'); }
    if (this.n <= 0) { this.state = 'recover'; this.timer = 0.7; }
  }
}

var DOUGLAS_LEVEL = 3050;
var DOUGLAS_BOSS_CLASSES = { douglas: MissDouglasBoss };
LEVELS[DOUGLAS_LEVEL] = () => {
  const k = 31, saved = BOSSES[k];
  BOSSES[k] = { id: 'douglas', name: 'MISS DOUGLAS', sign: 'MISS DOUGLAS is past this gate. HOMEWORK falls from the ceiling, POP QUIZZES fly at you, and she throws ACP grenades. Pencils out!' };
  let def; try { def = generateLevel(k); } finally { if (saved) BOSSES[k] = saved; else delete BOSSES[k]; }
  def.number = DOUGLAS_LEVEL; def.diffN = 24; def.douglas = true; def.title = 'Bonus Boss: Miss Douglas'; def.levelName = 'Pop Quiz'; def.chases = []; def.droppers = []; def.decor = [];
  if (def.arena) def.arena.school = true;
  if (def.signs && def.signs.length) def.signs[0].text = 'BONUS BOSS! Miss Douglas is waiting at the end of the hall. Pencils out!';
  return def;
};
(function () {
  // her button on the Sudie screen
  const os = UI.openSudie;
  UI.openSudie = function () {
    const r = os.apply(this, arguments);
    try {
      const grid = document.getElementById('sudie-grid'); let b = document.getElementById('douglas-btn');
      if (!b) { b = document.createElement('button'); b.id = 'douglas-btn'; b.className = 'douglas-btn'; grid.parentNode.insertBefore(b, grid); b.addEventListener('click', () => { Sfx.play('click'); UI.show(null); Game.startLevel(DOUGLAS_LEVEL, true); UI.show(null); }); }
      b.innerHTML = `⭐ BONUS BOSS: MISS DOUGLAS ${(Save.data.levels || {})['l' + DOUGLAS_LEVEL] ? '✓' : ''}`;
    } catch (e) {}
    return r;
  };
  // back to the Sudie screen after her level
  const ex = Game.exitToLevels;
  Game.exitToLevels = function () { const dg = this.def && this.def.douglas; const r = ex.apply(this, arguments); if (dg) try { UI.openSudie(); } catch (e) {} return r; };
})();
