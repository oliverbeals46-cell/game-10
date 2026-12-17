// PALM BAY HEIST: a neon beach-city level series (our OWN city and characters, inspired by open-world crime games
// like the one everyone is waiting for, but with no real game's names, logos or people). 12 levels across rooftops,
// docks, the swamp and a skyscraper, with 3 bosses, a story, and the Palm Bay skin pack in the Heads Shop.
// Level numbers 5001-5012 (saved as l5001 ... l5012).
const HEIST_FIRST = 5001, HEIST_COUNT = 28;   // Chapter 1: 1–12. Chapter 2 (the Mega Update): 13–20
function isHeist(n) { return n >= 5001 && n < 5029; }   // (plain numbers: other files ask before this file loads)
const HEIST_LEVELS = [
  { base: 33, story: 'Palm Bay. Neon lights, palm trees, and a city that never sleeps. Somebody stole the city\'s Golden Flamingo, and you\'re the only one fast enough to get it back.' },
  { base: 36, story: 'Rooftop to rooftop under the pink sky. The thieves left a trail of gold glitter.' },
  { base: 37, story: 'The trail leads to a parking garage full of shiny cars. A security light sweeps the floor. Stay out of it.' },
  { base: 38, boss: 'drone', name: 'SECURITY DRONE', title: 'Eye in the Sky', sign: 'The SECURITY DRONE is past this gate. It sweeps the floor with its spotlight, drops alarm bombs and zaps you. Stay out of the light!',
    story: 'A buzzing sound. A drone with red and blue lights rises over the rooftop. "INTRUDER DETECTED."' },
  { base: 43, story: 'The drone is down. Its map points to the docks, where boats are loading something gold.' },
  { base: 46, story: 'The docks at sunset. Cranes, crates and seagulls. One of the crates is glowing gold.' },
  { base: 47, story: 'The boat got away into the swamp. You follow it through the mangroves. Something huge is splashing out there.' },
  { base: 48, boss: 'gator', name: 'THE GATOR KING', title: 'Swamp Royalty', sign: 'THE GATOR KING is past this gate. He charges, chomps, rolls and leaps out of the water. Jump his tail swipes!',
    story: 'A GIANT alligator wearing a gold crown rises from the water. He\'s guarding the boat. He does NOT want visitors.' },
  { base: 53, story: 'The Gator King sinks back into the swamp. On the boat: a business card. "THE KINGPIN. Top floor, Palm Tower."' },
  { base: 56, story: 'Downtown Palm Bay. Taxis, neon signs, and the tallest building in the city: Palm Tower.' },
  { base: 57, story: 'Up the side of Palm Tower, floor by floor. You can see the whole city from here.' },
  { base: 58, boss: 'kingpin', name: 'THE KINGPIN', title: 'Top Floor', sign: 'THE KINGPIN is past this gate. He throws stacks of cash, calls his drones, and charges at you. Get the Golden Flamingo back!',
    story: 'The top floor. A white suit, gold chains, sunglasses at night. THE KINGPIN is holding the Golden Flamingo. "You came all this way... for a FLAMINGO?"' },
  // ---- CHAPTER 2: THE NEON QUEEN ----
  { base: 59, story: 'CHAPTER 2. A week later, the Golden Flamingo is stolen AGAIN. This time the thieves left a glowing pink feather... and a ticket to a boat party.' },
  { base: 61, story: 'The beach at night. Lifeguard towers, tiki torches and a party boat out on the water. Something big is swimming under it.' },
  { base: 62, story: 'Across the pier, over the boats. A shark fin cuts through the water right next to you.' },
  { base: 63, boss: 'greatwhite', name: 'THE GREAT WHITE', title: 'Jaws of Palm Bay', sign: 'THE GREAT WHITE is past this gate. Torpedoes, falling ANCHORS and tidal waves (jump them!). He bites HARD.',
    story: 'A GIANT shark in a captain\'s hat leaps out of the bay. "Ahoy! This is MY boat party!"' },
  { base: 66, story: 'The shark is beaten. Its captain\'s log says: "Deliver the Flamingo to THE NEON QUEEN. Club Neon, midnight."' },
  { base: 68, story: 'The Neon District. Every sign blinks, every street hums with bass. Club Neon is at the very top.' },
  { base: 69, story: 'Up the giant neon signs, letter by letter. The music gets LOUDER.' },
  { base: 72, boss: 'neonqueen', name: 'THE NEON QUEEN', title: 'Club Neon', sign: 'THE NEON QUEEN is past this gate. Falling DISCO BALLS, laser shows and BASS DROPS. Dance or get dropped!',
    story: 'The dance floor lights up. A crown, neon shades and a microphone: THE NEON QUEEN. "You want the Flamingo? You have to DANCE for it."' },
  // ---- CHAPTER 3: PIRATES OF PALM BAY ----
  { base: 74, story: 'CHAPTER 3. A cannon BOOMS over the bay. A pirate ship sails into Palm Bay with a black flag... and a giant gold flamingo painted on it.' },
  { base: 76, story: 'The marina. Pirates are stealing every golden thing in the city: trophies, rings, even the gold paint off the taxis.' },
  { base: 77, story: 'Swing across the ship masts. Watch the cannonballs!' },
  { base: 78, boss: 'goldbeard', name: 'CAPTAIN GOLDBEARD', title: 'The Pirate Ship', sign: 'CAPTAIN GOLDBEARD is past this gate. CANNONBALLS, gold coins and his parrot dives at you. Arrr!',
    story: 'On the deck: a pirate with a beard made of solid GOLD. "Arrr! Every golden thing in Palm Bay belongs to Captain GOLDBEARD!"' },
  { base: 81, story: 'Goldbeard walks the plank. In his treasure map: a secret lab under the old lighthouse. "Project: FLAMINGO."' },
  { base: 82, story: 'The lighthouse. Its light is pink. That is not normal.' },
  { base: 84, story: 'Under the lighthouse: a secret lab. Blueprints of a GIANT robot... shaped like the Golden Flamingo.' },
  { base: 86, boss: 'roboflamingo', name: 'ROBO-FLAMINGO', title: 'Project Flamingo', sign: 'The ROBO-FLAMINGO, the FINAL boss of Chapter 3, is past this gate. Eye lasers, feather darts and a GIANT stomp. Take it down!',
    story: 'The lab doors open. A robot flamingo as tall as a building. Its eyes glow pink. "FLAMINGO PROTOCOL: ACTIVATED."' },
];
const HEIST_END = 'The ROBO-FLAMINGO sparks, wobbles... and falls into the bay with a HUGE splash. The real Golden Flamingo is safe, the pirates are gone, and the whole city throws a party on the beach. Palm Bay is saved for good. CHAPTER 3: COMPLETE!';

function buildHeistLevel(n) {
  const S = HEIST_LEVELS[n - HEIST_FIRST], k = S.base, saved = BOSSES[k];
  if (S.boss) BOSSES[k] = { id: S.boss, name: S.name, sign: S.sign }; else delete BOSSES[k];
  let def;
  try { def = generateLevel(k); } finally { if (saved) BOSSES[k] = saved; else delete BOSSES[k]; }
  const i = n - HEIST_FIRST + 1;
  def.number = n; def.heist = i; def.diffN = k; def.title = `Palm Bay ${i}`; def.levelName = S.title || '';
  def.chases = []; def.decor = [];
  if (def.arena) def.arena.heist = true;
  if (def.signs && def.signs.length) def.signs[0].text = i === 1 ? 'PALM BAY HEIST! Get back the Golden Flamingo. 28 levels, 7 bosses (Chapter 3: PIRATES is NEW!).' : S.boss ? `Palm Bay ${i}: BOSS level! ${S.name} is waiting.` : `Palm Bay ${i}: keep moving!`;
  return def;
}
for (let n = HEIST_FIRST; n < HEIST_FIRST + HEIST_COUNT; n++) LEVELS[n] = () => buildHeistLevel(n);

const HEIST_THEME = {
  heist: true,
  sky: ['#1a0a3a', '#5a1a6a', '#ff5a8a', '#ffb070'], star: '#ffffff', moon: [255, 220, 200],
  far: ['#3a1a5a', '#2a1048'], mid: ['#2a1048', '#1a0a30'], near: ['#140828', '#0c0418'],
  castle: '#2a1048', windows: '#ff5ac8', tree: '#0c0418', bgTree: '#2a1048',
  fog: [255, 140, 200], haze: [255, 170, 210],
  stone: [120, 110, 140], grass: ['#3a2a5a', '#2a1a48', '#5a3a7a', '#1a0a30', '#3a2a5a'], grassTop: ['#ff5ac8', '#2a1048'], moss: [120, 60, 160],
  leaves: ['#ff5ac8', '#5ae8ff', '#ffd23a', '#ff8a3a'], dark: [20, 10, 40], ambient: 0.05,
  liquid: ['#5ae8ff', '#2a9ad8', '#0a4a8a', '#04203a'], bubble: [160, 240, 255], fire: ['#ffffff', '#ff5ac8', '#8a1a6a'], fireGlow: '#ff5ac8',
  spike: ['#ffffff', '#5ae8ff', '#1a2a5a', 'rgba(90,232,255,0.4)'], crystal: '#5ae8ff',
};
// a neon city skyline at sunset with palm trees
function drawHeistBack(ctx, camX, camY, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#140830'); g.addColorStop(0.45, '#6a1a6a'); g.addColorStop(0.75, '#ff5a7a'); g.addColorStop(1, '#ffb070');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,240,200,0.9)'; ctx.beginPath(); ctx.arc(VIEW_W * 0.7, VIEW_H * 0.62, 70, Math.PI, 0); ctx.fill();   // the sun setting
  ctx.fillStyle = '#ff5a7a'; for (let i = 0; i < 5; i++) ctx.fillRect(VIEW_W * 0.7 - 70, VIEW_H * 0.62 - 54 + i * 12, 140, 3 + i);
  for (let L = 0; L < 2; L++) {   // two rows of buildings
    const sp = 0.08 + L * 0.12, base = VIEW_H * (0.72 + L * 0.06);
    for (let i = -1; i < 14; i++) {
      const w = 54 + ((i * 37 + L * 11) % 40), h = 90 + ((i * 53 + L * 29) % 150) - L * 30, x = ((i * 92 - camX * sp) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      ctx.fillStyle = L ? '#14082a' : '#2a1048'; ctx.fillRect(x, base - h, w, h + 200);
      for (let yy = base - h + 10; yy < base - 10; yy += 14) for (let xx = x + 8; xx < x + w - 8; xx += 12) if (((xx * 7 + yy * 3 + i) | 0) % 5 < 2) { ctx.fillStyle = (i + L) % 3 ? 'rgba(255,90,200,0.55)' : 'rgba(90,232,255,0.55)'; ctx.fillRect(xx, yy, 5, 6); }
    }
  }
  for (let i = 0; i < 7; i++) {   // palm trees
    const x = ((i * 170 - camX * 0.3) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100, by = VIEW_H * 0.86;
    ctx.strokeStyle = '#0a0414'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x + 14, by - 70, x + 6, by - 130); ctx.stroke();
    ctx.fillStyle = '#0a0414'; for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(x + 6, by - 130); ctx.rotate(-2.6 + k * 0.85 + Math.sin(t + i) * 0.05); ctx.beginPath(); ctx.ellipse(28, 0, 30, 6, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }
  // police-style light sweep in the sky (red/blue), every few seconds
  const a = (t * 0.6) % 6; if (a < 1.2) { ctx.fillStyle = `rgba(${a % 0.4 < 0.2 ? '255,60,80' : '60,120,255'},0.08)`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
}
// the boss room: a rooftop at night with a giant neon sign
function drawHeistArena(ctx, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1a0a3a'); g.addColorStop(1, '#5a1a5a');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 10; i++) { const bx = x + i * w / 10, bh = h * (0.3 + ((i * 37) % 40) / 100); ctx.fillStyle = '#14082a'; ctx.fillRect(bx, y + h - bh, w / 10 - 4, bh); }
  const glow = 0.75 + Math.sin(t * 4) * 0.2;
  ctx.save(); ctx.font = '900 46px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#ff5ac8'; ctx.shadowBlur = 24; ctx.fillStyle = `rgba(255,120,220,${glow})`; ctx.fillText('PALM BAY', x + w / 2, y + h * 0.3); ctx.restore();
  ctx.save(); ctx.font = '900 20px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#5ae8ff'; ctx.shadowBlur = 16; ctx.fillStyle = '#9af4ff'; ctx.fillText('★ HEIST ★', x + w / 2, y + h * 0.3 + 28); ctx.restore();
}

// ---------- the bosses (reuse the Pibble boss machinery: attacks, speech bubbles) ----------
class HeistBoss extends PibbleBoss {
  constructor(x, y, arena, kind) { super(x, y, arena, {}); this.kind = kind; }
  act(st, g) { const f = HEIST_ACTS[st]; if (f) { f(this, g); return true; } return false; }
  draw(ctx, t) {
    const f = this.flash > 0, bc = this.x + this.w / 2, sq = this.squash;
    ctx.save(); ctx.translate(bc + ((this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0), this.y + this.h); ctx.scale(this.facing * (1 + sq * 0.1), 1 - sq * 0.1);
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    if (this.hidden) ctx.globalAlpha = 0; else if (this.fade < 1) ctx.globalAlpha = this.fade;
    HEIST_DRAW[this.kind](ctx, this, t, f);
    ctx.restore();
    if (this.lineT > 0 && !this.dying && !this.hidden) drawBubble(ctx, bc, this.y - 24, this.line);
  }
}
const HEIST_ACTS = {
  zap: (b, g) => { b.shoot(g, 'zap', b.phase === 2 ? 560 : 470, 30, 14); Sfx.play('bolt'); },
  alarm: (b, g) => { b.drop(g, 'drop', b.phase === 2 ? 9 : 6); Sfx.play('rumble'); },
  cash: (b, g) => { b.lob(g, 'cash', 24, 14); Sfx.play('spit'); },
  chomp: (b, g) => { b.shoot(g, 'drop', b.phase === 2 ? 520 : 440, 22, 22); Sfx.play('spit'); },
};
const HEIST_DRAW = {
  drone(ctx, b, t, f) {   // a hovering security drone: four propellers, a camera eye, flashing red/blue lights
    const bob = Math.sin(t * 5) * 4; ctx.translate(0, -30 + bob);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; Draw.ell(ctx, 0, 30 - bob, 40, 6);
    ctx.fillStyle = f ? '#fff' : '#2a2e3a'; Draw.rr(ctx, -34, -46, 68, 26, 10); ctx.fill();
    ctx.strokeStyle = f ? '#fff' : '#4a4e5a'; ctx.lineWidth = 4; for (const s of [-1, 1]) { Draw.line(ctx, s * 30, -40, s * 52, -56); }
    for (const s of [-1, 1]) { ctx.fillStyle = 'rgba(200,220,255,0.5)'; Draw.ell(ctx, s * 54, -58, 18 * Math.abs(Math.sin(t * 40 + s)), 3); }
    ctx.fillStyle = f ? '#fff' : '#0a0a10'; Draw.circ(ctx, 12, -30, 9); ctx.fillStyle = f ? '#fff' : '#ff2a2a'; setGlow(ctx, '#ff2a2a', 12); Draw.circ(ctx, 13, -30, 4); clearGlow(ctx);
    const on = Math.floor(t * 6) % 2; ctx.fillStyle = on ? '#ff3a4a' : '#3a6aff'; setGlow(ctx, ctx.fillStyle, 14); Draw.circ(ctx, -22, -46, 4); ctx.fillStyle = on ? '#3a6aff' : '#ff3a4a'; Draw.circ(ctx, -8, -46, 4); clearGlow(ctx);
    if (b.state.startsWith('tele') || b.state === 'recover') { ctx.fillStyle = 'rgba(255,255,200,0.12)'; ctx.beginPath(); ctx.moveTo(6, -24); ctx.lineTo(-60, 40 - bob); ctx.lineTo(80, 40 - bob); ctx.closePath(); ctx.fill(); }   // spotlight
  },
  gator(ctx, b, t, f) {   // a GIANT alligator with a gold crown
    const step = Math.abs(b.vx) > 30 ? Math.sin(t * 14) * 4 : 0, G = f ? '#fff' : '#3a7a3a', GD = f ? '#fff' : '#245a24', open = b.state.startsWith('tele') ? 0.35 : 0.08;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 0, 0, 70, 8);
    ctx.fillStyle = GD; for (const [lx, p] of [[-40, 1], [-20, -1], [22, 1], [42, -1]]) { Draw.rr(ctx, lx - 6, -18 + p * step * 0.3, 13, 18, 5); ctx.fill(); }
    ctx.fillStyle = G; Draw.ell(ctx, -6, -34, 52, 22);
    ctx.fillStyle = GD; for (let k = 0; k < 7; k++) Draw.poly(ctx, [-44 + k * 12, -52, -38 + k * 12, -62, -32 + k * 12, -52]);   // back bumps
    ctx.fillStyle = G; ctx.beginPath(); ctx.moveTo(-54, -36); ctx.quadraticCurveTo(-96, -30 + Math.sin(t * 3) * 6, -100, -12); ctx.quadraticCurveTo(-80, -22, -52, -24); ctx.fill();   // tail
    ctx.save(); ctx.translate(40, -40);   // head with a big jaw
    ctx.fillStyle = G; Draw.rr(ctx, -4, -14, 56, 16, 7); ctx.fill();
    ctx.save(); ctx.rotate(open); ctx.fillStyle = GD; Draw.rr(ctx, -4, 0, 54, 12, 6); ctx.fill(); ctx.fillStyle = '#ff6a8a'; Draw.rr(ctx, 4, 1, 40, 5, 3); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffffff'; for (let k = 0; k < 7; k++) Draw.poly(ctx, [6 + k * 6.5, 2, 9 + k * 6.5, 7, 12 + k * 6.5, 2]);
    ctx.fillStyle = '#ffe680'; Draw.circ(ctx, 8, -14, 6); ctx.fillStyle = '#1a1a1a'; Draw.ell(ctx, 9, -14, 1.6, 4.5);
    ctx.fillStyle = f ? '#fff' : '#ffd23a'; Draw.poly(ctx, [-2, -18, 0, -32, 6, -24, 12, -34, 18, -24, 24, -32, 26, -18]); ctx.fillStyle = '#ff3a6a'; Draw.circ(ctx, 12, -26, 2);   // gold crown
    ctx.restore();
  },
  kingpin(ctx, b, t, f) {   // a big guy in a white suit, gold chains, sunglasses at night, slicked-back hair
    const bob = Math.sin(t * 3) * 1.2, S = f ? '#fff' : '#f4f2ec', skin = f ? '#fff' : '#d8a07a';
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 0, 0, 44, 8);
    ctx.fillStyle = f ? '#fff' : '#1a1a1a'; Draw.rr(ctx, -24, -8, 20, 8, 3); ctx.fill(); Draw.rr(ctx, 4, -8, 20, 8, 3); ctx.fill();   // shoes
    ctx.fillStyle = S; Draw.rr(ctx, -20, -54, 18, 48, 4); ctx.fill(); Draw.rr(ctx, 2, -54, 18, 48, 4); ctx.fill();               // legs
    Draw.rr(ctx, -34, -128 + bob, 68, 80, 18); ctx.fill();                                                                       // big jacket
    ctx.fillStyle = f ? '#fff' : '#ff5ac8'; Draw.poly(ctx, [-8, -126 + bob, 0, -96 + bob, 8, -126 + bob]);                      // pink shirt
    ctx.strokeStyle = f ? '#fff' : '#d8d4cc'; ctx.lineWidth = 2; Draw.line(ctx, -8, -126 + bob, -2, -70 + bob); Draw.line(ctx, 8, -126 + bob, 2, -70 + bob);   // lapels
    ctx.strokeStyle = f ? '#fff' : '#ffd23a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -124 + bob, 14, 0.4, Math.PI - 0.4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -124 + bob, 20, 0.5, Math.PI - 0.5); ctx.stroke();   // gold chains
    ctx.fillStyle = S; Draw.rr(ctx, -46, -122 + bob, 16, 50, 7); ctx.fill(); Draw.rr(ctx, 30, -122 + bob, 16, 50, 7); ctx.fill();   // arms
    ctx.fillStyle = skin; Draw.circ(ctx, -38, -68 + bob, 7); Draw.circ(ctx, 38, -68 + bob, 7);
    ctx.fillStyle = skin; Draw.ell(ctx, 0, -150 + bob, 22, 24);                                                                  // head
    ctx.fillStyle = f ? '#fff' : '#1a1410'; ctx.beginPath(); ctx.ellipse(0, -160 + bob, 22, 16, 0, Math.PI, Math.PI * 2); ctx.fill();   // slicked-back hair
    ctx.fillStyle = f ? '#fff' : '#0a0a10'; Draw.rr(ctx, -17, -156 + bob, 14, 8, 3); ctx.fill(); Draw.rr(ctx, 3, -156 + bob, 14, 8, 3); ctx.fill(); ctx.fillRect(-3, -154 + bob, 6, 2);   // shades
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-14, -154 + bob, 5, 2); ctx.fillRect(6, -154 + bob, 5, 2);
    ctx.strokeStyle = f ? '#fff' : '#6a3a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -140 + bob, 6, 0.3, Math.PI - 0.3); ctx.stroke();   // smirk
    if (b.state === 'tele_flamingo' || b.phase === 1) { ctx.save(); ctx.translate(40, -78 + bob); ctx.fillStyle = f ? '#fff' : '#ffd23a'; setGlow(ctx, '#ffd23a', 14); Draw.ell(ctx, 0, 0, 7, 9); ctx.fillRect(-1, -22, 3, 14); Draw.circ(ctx, 2, -24, 4); clearGlow(ctx); ctx.restore(); }   // the Golden Flamingo
  },
};
class DroneBoss extends HeistBoss {
  constructor(x, y, a) { super(x, y, a, 'drone'); this.name = 'SECURITY DRONE'; this.bossHp = 34; this.fx = ['#ffffff', '#ff3a4a', '#3a6aff']; this.w = 110; this.h = 90;
    this.moves = ['sweep', 'zap', 'alarm', 'port', 'orbs', 'zap']; this.custom = { zap: 3, alarm: 1 }; this.gap = { zap: 0.26 };
    this.talk = { sweep: ['SCANNING...'], zap: ['INTRUDER!', 'STOP RIGHT THERE.'], alarm: ['ALARM! ALARM!'], port: ['RELOCATING.'] }; this.mad = 'SYSTEM OVERLOAD!!'; }
}
class GatorBoss extends HeistBoss {
  constructor(x, y, a) { super(x, y, a, 'gator'); this.name = 'THE GATOR KING'; this.bossHp = 40; this.fx = ['#ffffff', '#7ae84a', '#1a4a0a']; this.w = 150; this.h = 80; this.rollSkin = 'boulder';
    this.moves = ['charge', 'chomp', 'leap', 'roller', 'charge', 'chomp']; this.custom = { chomp: 3 }; this.gap = { chomp: 0.3 };
    this.talk = { charge: ['GRRRAAAH!'], chomp: ['CHOMP CHOMP!'], leap: ['SPLASH!'] }; this.mad = 'NOBODY ROBS THE KING!'; }
}
class KingpinBoss extends HeistBoss {
  constructor(x, y, a) { super(x, y, a, 'kingpin'); this.name = 'THE KINGPIN'; this.bossHp = 48; this.fx = ['#ffffff', '#ffd23a', '#5a3a0a']; this.w = 100; this.h = 176;
    this.moves = ['cash', 'zap', 'charge', 'cash', 'orbs', 'alarm', 'leap']; this.custom = { cash: 5, zap: 3, alarm: 1 }; this.gap = { cash: 0.2, zap: 0.26 };
    this.talk = { cash: ['Make it RAIN!', 'Take the money!'], zap: ['Drones, get him!'], charge: ['Out of my tower!'], orbs: ['Boys!'] }; this.mad = 'You want the flamingo? COME GET IT!'; }
}
const HEIST_BOSS_CLASSES = { drone: DroneBoss, gator: GatorBoss, kingpin: KingpinBoss };

// ---------- the Palm Bay skin pack ----------
HEAD_SETS.splice(HEAD_SETS.findIndex((s) => s.id === 'jupiter'), 0, { id: 'heist', name: 'Palm Bay Pack' });
HEADS.push(
  { id: 'hs_shades', set: 'heist', name: 'Palm Bay Cool', price: 3000, accent: '#ff5ac8', perk: 'Aviator shades and a gold chain. Too cool: monsters move a bit slower', stats: { chaseSlow: 0.15 } },
  { id: 'hs_bandana', set: 'heist', name: 'Getaway Kid', price: 3500, accent: '#e0202a', perk: 'A red bandana and a beanie. Built for getaways: runs faster', stats: { speed: 1.12 } },
  { id: 'hs_neon', set: 'heist', name: 'Neon Mask', price: 4000, accent: '#5ae8ff', perk: 'A glowing neon party mask. Dashes go farther', stats: { dash: 1.25 } },
  { id: 'hs_tourist', set: 'heist', name: 'Beach Tourist', price: 2500, accent: '#ffd23a', perk: 'Straw hat and a sunburn. Tokens are worth 1.25x', stats: { cash: 1.25 } },
  { id: 'hs_kingpin', set: 'heist', name: 'The Kingpin', price: 8000, accent: '#ffd23a', perk: 'The Palm Bay boss himself: hits harder', stats: { dmg: 1.2 } },
);
let drawHeistHead = function (ctx, id, t, flash) {
  const c = (col) => (flash ? '#fff' : col), skin = c('#d8a07a');
  const face = () => { ctx.fillStyle = skin; Draw.ell(ctx, 0.5, 0, 10.5, 11.5); ctx.fillStyle = c(tint('#d8a07a', -0.1)); Draw.ell(ctx, -10.4, 1, 2, 3); Draw.ell(ctx, 11.4, 1, 2, 3); };
  const eyes = () => { ctx.fillStyle = c('#1a1410'); Draw.circ(ctx, -3.4, -0.5, 1.3); Draw.circ(ctx, 4.4, -0.5, 1.3); };
  const shades = () => { ctx.fillStyle = c('#0a0a10'); Draw.rr(ctx, -7.6, -2.6, 6.8, 4.4, 1.8); ctx.fill(); Draw.rr(ctx, 1.4, -2.6, 6.8, 4.4, 1.8); ctx.fill(); ctx.fillRect(-1, -1.8, 2.6, 1); ctx.fillStyle = 'rgba(255,90,200,0.6)'; ctx.fillRect(-6.6, -2, 2.2, 0.8); ctx.fillRect(2.4, -2, 2.2, 0.8); };
  const smile = () => { ctx.strokeStyle = c('#6a3a2a'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0.8, 4, 3, 0.3, Math.PI - 0.3); ctx.stroke(); };
  const chain = () => { ctx.strokeStyle = c('#ffd23a'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-7, 9); ctx.quadraticCurveTo(1, 15, 8, 9); ctx.stroke(); };
  if (id === 'hs_shades') { face(); ctx.fillStyle = c('#1a1410'); ctx.beginPath(); ctx.ellipse(0.5, -6, 11, 7, 0, Math.PI, Math.PI * 2); ctx.fill(); shades(); smile(); chain(); ctx.fillStyle = c('#ffd23a'); Draw.circ(ctx, -10.6, 4, 1); }
  else if (id === 'hs_bandana') { face(); eyes(); ctx.fillStyle = c('#2a2a34'); ctx.beginPath(); ctx.ellipse(0.5, -5, 11.4, 9, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-11, -6, 23, 3);   // beanie
    ctx.fillStyle = c('#d8202a'); ctx.beginPath(); ctx.moveTo(-10, 1.5); ctx.lineTo(11, 1.5); ctx.lineTo(0.5, 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (const [x, y] of [[-4, 4], [4, 4], [0.5, 7.5]]) Draw.circ(ctx, x, y, 0.7); }
  else if (id === 'hs_neon') { setGlow(ctx, '#5ae8ff', flash ? 0 : 10); ctx.fillStyle = c('#1a0a30'); Draw.ell(ctx, 0.5, 0, 11, 12); ctx.strokeStyle = c('#5ae8ff'); ctx.lineWidth = 1.4; Draw.ell(ctx, 0.5, 0, 11, 12); ctx.beginPath(); ctx.ellipse(0.5, 0, 10.5, 11.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = c('#ff5ac8'); setGlow(ctx, '#ff5ac8', flash ? 0 : 10); Draw.poly(ctx, [-7, -3, -1, -2, -2, 1, -7, 0.5]); Draw.poly(ctx, [8, -3, 2, -2, 3, 1, 8, 0.5]); ctx.strokeStyle = c('#ff5ac8'); ctx.beginPath(); ctx.moveTo(-4, 6); ctx.quadraticCurveTo(0.5, 9, 5, 6); ctx.stroke(); clearGlow(ctx); }
  else if (id === 'hs_tourist') { face(); ctx.fillStyle = 'rgba(255,90,90,0.35)'; Draw.ell(ctx, -5, 3, 3.5, 2.4); Draw.ell(ctx, 6, 3, 3.5, 2.4); Draw.ell(ctx, 0.8, 1.5, 2, 1.6); eyes(); smile();
    ctx.fillStyle = c('#e8c870'); Draw.ell(ctx, 0.5, -7, 17, 4); ctx.beginPath(); ctx.ellipse(0.5, -8, 10, 8, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillStyle = c('#ff5ac8'); ctx.fillRect(-9.5, -9.5, 20, 2.4); }
  else if (id === 'hs_kingpin') { face(); ctx.fillStyle = c('#1a1410'); ctx.beginPath(); ctx.ellipse(0.5, -6.5, 11, 6.5, 0, Math.PI, Math.PI * 2); ctx.fill(); shades(); ctx.strokeStyle = c('#6a3a2a'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-2, 5.5); ctx.quadraticCurveTo(2, 7, 5, 4.5); ctx.stroke(); chain(); ctx.strokeStyle = c('#ffd23a'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(1, 17, 9, 10); ctx.stroke(); }
};

// ---------- the Palm Bay screen ----------
function openHeist() {
  const grid = document.getElementById('heist-grid'); grid.innerHTML = '';
  const L = Save.data.levels || {};
  let done = 0; for (let i = 1; i <= HEIST_COUNT; i++) if (L['l' + (HEIST_FIRST + i - 1)]) done++;
  document.getElementById('heist-story').textContent = done >= HEIST_COUNT ? HEIST_END : HEIST_LEVELS[Math.min(done, HEIST_COUNT - 1)].story;
  for (let i = 1; i <= HEIST_COUNT; i++) {
    const n = HEIST_FIRST + i - 1, S = HEIST_LEVELS[i - 1], open = i === 1 || L['l' + (n - 1)] || Save.data.superCode, isDone = !!L['l' + n];
    const card = document.createElement('div'); card.className = 'heist-card' + (S.boss ? ' boss' : '') + (open ? '' : ' locked') + (isDone ? ' done' : '');
    card.innerHTML = `<div class="pib-num">${i}</div><div class="pib-name">${S.boss ? S.name : 'CITY RUN'}</div>` + (isDone ? '<div class="pib-star">&#9733;</div>' : '') + (open ? '' : '<div class="pib-lock">&#128274;</div>');
    if (open) card.onclick = () => { Sfx.play('click'); UI.show(null); Game.startLevel(n, true); UI.show(null); };
    grid.appendChild(card);
  }
  UI.show('heist');
}

// ---------- PALM BAY, GTA-STYLE: wanted stars, police drones, a minimap, a money counter, and your partner ----------
// WANTED LEVEL: the more you grab and the longer you take, the more stars you get (up to 5). With stars, police
// drones with red/blue lights swoop down at you. Reach a checkpoint to lose a star ("laying low").
const Heist = {
  reset(g) { this.wanted = 0; this.heat = 0; this.spawnT = 3; this.flash = 0; this.lastShards = 0; this.lastCp = 0; },
  step(dt, g) {
    if (!g.def || !g.def.heist || g.bossLock) return;
    if (this.wanted === undefined) this.reset(g);
    this.heat += dt * 0.035 + Math.max(0, g.stats.shards - this.lastShards) * 0.22;   // time and grabbed tokens raise the heat
    this.lastShards = g.stats.shards;
    const lit = g.checkpoints.filter((c) => c.lit).length;
    if (lit > this.lastCp) { this.lastCp = lit; if (this.wanted > 0) { this.heat = Math.max(0, this.heat - 1.2); g.toast('Laying low... lost a star!', 1.6); } }
    const w = Math.min(5, Math.floor(this.heat));
    if (w > this.wanted) { this.flash = 1.2; Sfx.play('aim'); if (w === 1) g.toast('★ WANTED! Police drones incoming!', 2); }
    this.wanted = w; this.flash = Math.max(0, this.flash - dt);
    if (this.wanted > 0 && (this.spawnT -= dt) <= 0) {   // a police drone dives at you
      this.spawnT = Math.max(1.4, 5.5 - this.wanted * 0.8);
      const p = g.player, x = p.x + p.w / 2 + (Math.random() < 0.5 ? -1 : 1) * rand(260, 380), y = g.cam.y + 20;
      const pr = new Projectile('orb', x, y, 0, 60); pr.col = ['#ffffff', '#ff3a4a', '#3a6aff']; pr.speed = 120 + this.wanted * 18; pr.delay = 0.5; pr.skin = 'policedrone'; pr.life = 6; g.projectiles.push(pr);
    }
  },
  hud(ctx, g) {
    if (!g.def || !g.def.heist || this.wanted === undefined) return;
    // wanted stars (top right, under the timer box)
    for (let i = 0; i < 5; i++) {
      const on = i < this.wanted, x = VIEW_W - 30 - (4 - i) * 22, y = 92;
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = on ? (this.flash > 0 && Math.floor(this.flash * 10) % 2 ? '#ffffff' : '#ffd23a') : 'rgba(255,255,255,0.18)'; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 9; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // money counter, big and green like a crime-game HUD
    ctx.save(); ctx.font = '900 22px Nunito, sans-serif'; ctx.textAlign = 'right'; ctx.lineWidth = 4; ctx.strokeStyle = '#0a2a0a'; const txt = '$' + (Save.data.shards * 10).toLocaleString();
    ctx.strokeText(txt, VIEW_W - 18, 124); ctx.fillStyle = '#7aff6a'; ctx.fillText(txt, VIEW_W - 18, 124); ctx.restore();
    // round minimap (bottom left): the level as a line, you as an arrow, checkpoints and the goal
    const mx = 62, my = VIEW_H - 62, r = 44;
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(20,30,40,0.78)'; ctx.fill(); ctx.clip();
    ctx.strokeStyle = 'rgba(120,200,255,0.18)'; ctx.lineWidth = 1; for (let k = -3; k <= 3; k++) { Draw.line(ctx, mx - r, my + k * 12, mx + r, my + k * 12); Draw.line(ctx, mx + k * 12, my - r, mx + k * 12, my + r); }
    const W = g.world.w * TILE, sc = 160 / W, px = g.player.x, ox = mx - px * sc;
    ctx.strokeStyle = '#ffd0f0'; ctx.lineWidth = 3; Draw.line(ctx, ox, my + 8, ox + W * sc, my + 8);
    for (const c of g.checkpoints) { ctx.fillStyle = c.lit ? '#7aff6a' : '#ffffff'; Draw.circ(ctx, ox + c.x * sc, my + 8, 3); }
    ctx.fillStyle = '#ffd23a'; Draw.circ(ctx, ox + g.finish.x * sc, my + 8, 4.5);
    if (this.wanted > 0) { ctx.fillStyle = Math.floor(performance.now() / 300) % 2 ? 'rgba(255,60,80,0.35)' : 'rgba(60,120,255,0.35)'; ctx.fillRect(mx - r, my - r, r * 2, r * 2); }
    ctx.restore();
    ctx.save(); ctx.translate(mx, my + 8); ctx.scale(g.player.facing || 1, 1); ctx.fillStyle = '#ffffff'; Draw.poly(ctx, [7, 0, -5, -5, -2, 0, -5, 5]); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.stroke();
  },
};
// police drone projectile look
(function () {
  const old = Projectile.prototype.draw;
  Projectile.prototype.draw = function (ctx, t) {
    if (this.skin !== 'policedrone') return old.call(this, ctx, t);
    const cx = this.x + this.w / 2, cy = this.y + this.h / 2, on = Math.floor(this.t * 8) % 2;
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = '#2a2e3a'; Draw.rr(ctx, -10, -4, 20, 8, 3); ctx.fill();
    ctx.fillStyle = 'rgba(200,220,255,0.5)'; Draw.ell(ctx, -12, -6, 6 * Math.abs(Math.sin(this.t * 40)), 1.5); Draw.ell(ctx, 12, -6, 6 * Math.abs(Math.cos(this.t * 40)), 1.5);
    setGlow(ctx, on ? '#ff3a4a' : '#3a6aff', 12); ctx.fillStyle = on ? '#ff3a4a' : '#3a6aff'; Draw.circ(ctx, -4, -4, 2.4); ctx.fillStyle = on ? '#3a6aff' : '#ff3a4a'; Draw.circ(ctx, 4, -4, 2.4); clearGlow(ctx);
    ctx.restore();
  };
})();

// more Palm Bay skins (our own designs in that crime-game style)
HEADS.push(
  { id: 'hs_driver', set: 'heist', name: 'Getaway Driver', price: 3500, accent: '#ff8a3a', perk: 'Aviators and a backwards cap. Runs faster', stats: { speed: 1.1 } },
  { id: 'hs_hoops', set: 'heist', name: 'Hoops & Bandana', price: 4000, accent: '#ff5ac8', perk: 'Gold hoop earrings and a bandana headband. Jumps higher', stats: { jump: 1.06 } },
  { id: 'hs_patrol', set: 'heist', name: 'Beach Patrol', price: 3000, accent: '#3a6aff', perk: 'Police-style cap and shades. Shrugs off one monster hit per checkpoint', stats: { shield: 1 } },
  { id: 'hs_biker', set: 'heist', name: 'Night Rider', price: 4500, accent: '#1a1a20', perk: 'A shiny motorcycle helmet. Dashes go farther', stats: { dash: 1.2 } },
  { id: 'hs_captain', set: 'heist', name: 'Swamp Captain', price: 3000, accent: '#6a8a3a', perk: 'Bucket hat and a beard. Tokens are worth 1.2x', stats: { cash: 1.2 } },
);
const _drawHeistHead1 = drawHeistHead;
drawHeistHead = function (ctx, id, t, flash) {
  const c = (col) => (flash ? '#fff' : col), skin = c(id === 'hs_hoops' ? '#c8885a' : id === 'hs_captain' ? '#e0b088' : '#d8a07a');
  const face = () => { ctx.fillStyle = skin; Draw.ell(ctx, 0.5, 0, 10.5, 11.5); Draw.ell(ctx, -10.4, 1, 2, 3); Draw.ell(ctx, 11.4, 1, 2, 3); };
  const eyes = () => { ctx.fillStyle = c('#1a1410'); Draw.circ(ctx, -3.4, -0.5, 1.3); Draw.circ(ctx, 4.4, -0.5, 1.3); };
  const aviators = (tintc) => { ctx.fillStyle = c(tintc); ctx.beginPath(); ctx.ellipse(-3.6, -0.6, 3.8, 3, 0, 0, Math.PI * 2); ctx.ellipse(4.6, -0.6, 3.8, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = c('#c8a040'); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(-3.6, -0.6, 3.8, 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(4.6, -0.6, 3.8, 3, 0, 0, Math.PI * 2); ctx.stroke(); Draw.line(ctx, 0.2, -1.4, 0.8, -1.4); };
  if (id === 'hs_driver') { face(); ctx.fillStyle = c('#ff8a3a'); ctx.beginPath(); ctx.ellipse(0.5, -6.5, 11, 7, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-14, -8, 8, 2.6); aviators('rgba(60,40,20,0.85)'); ctx.strokeStyle = c('#6a3a2a'); ctx.lineWidth = 0.8; Draw.line(ctx, 1, 5.5, 5, 5); ctx.strokeStyle = c('#e8d8a0'); ctx.lineWidth = 0.9; Draw.line(ctx, 4, 5.4, 9, 6.8); }
  else if (id === 'hs_hoops') { ctx.fillStyle = c('#1a1012'); Draw.ell(ctx, 0.5, 2, 12.5, 14); face(); eyes(); ctx.fillStyle = c('#1a1012'); ctx.beginPath(); ctx.ellipse(0.5, -6, 11, 6.5, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillStyle = c('#ff5ac8'); ctx.fillRect(-10.5, -7.5, 22, 3); ctx.strokeStyle = c('#ffd23a'); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-10.6, 6, 2.6, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(11.6, 6, 2.6, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = c('#b84a5a'); Draw.ell(ctx, 1, 5.4, 2.6, 1.2); }
  else if (id === 'hs_patrol') { face(); ctx.fillStyle = c('#1a2a5a'); ctx.beginPath(); ctx.ellipse(0.5, -6, 11.5, 7, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-12, -7, 25, 3); ctx.fillStyle = c('#0a1430'); Draw.ell(ctx, 3, -6, 10, 2.2); ctx.fillStyle = c('#ffd23a'); Draw.circ(ctx, 0.5, -10, 1.8); aviators('rgba(20,20,30,0.9)'); ctx.strokeStyle = c('#6a3a2a'); ctx.lineWidth = 0.8; Draw.line(ctx, -2, 5.5, 3.5, 5.5); }
  else if (id === 'hs_biker') { ctx.fillStyle = c('#14141a'); Draw.ell(ctx, 0.5, -0.5, 12.5, 13); ctx.fillStyle = c('#2a2a3a'); Draw.ell(ctx, 1, 0, 9, 7); ctx.fillStyle = 'rgba(255,90,200,0.55)'; Draw.ell(ctx, 1, 0, 8, 6); ctx.fillStyle = 'rgba(255,255,255,0.5)'; Draw.ell(ctx, -3, -3, 3, 1.2, -0.4); ctx.fillStyle = c('#ff5ac8'); ctx.fillRect(-11, -7, 23, 1.6); }
  else if (id === 'hs_captain') { face(); eyes(); ctx.fillStyle = c('#6a4a2a'); ctx.beginPath(); ctx.ellipse(0.5, 7, 9.5, 6, 0, 0, Math.PI); ctx.fill(); Draw.ell(ctx, 0.5, 4, 5, 1.6); ctx.fillStyle = c('#7a8a4a'); Draw.ell(ctx, 0.5, -6, 15, 3.5); ctx.beginPath(); ctx.ellipse(0.5, -7, 10, 7, 0, Math.PI, Math.PI * 2); ctx.fill(); }
  else _drawHeistHead1(ctx, id, t, flash);
};
