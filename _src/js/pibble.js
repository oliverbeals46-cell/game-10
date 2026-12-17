// PIBBLE ESCAPE (Diego's Game Mode): 32 HARD parkour levels with a story, and a Pibble boss every 2nd level.
// Pibble is the meme baby French bulldog. Our own cartoon versions (drawn here, no copied pictures):
//   GEEBLE (the green alien Pibble with antennas and electric powers), PIBBLE (wash my belly!),
//   PROFESSOR PIBBLE, PIBBLE WASHINGTON, and the final boss PROFESSOR WASHINGTON PIBBLE.
// Level numbers 4001-4010 (saved as l4001 ... l4010).
const PIBBLE_FIRST = 4001, PIBBLE_COUNT = 40;   // 33–40: Chapter 2 (the Mega Update)
const PIBBLE_LEVELS = [
  { base: 62, story: 'You fell asleep and woke up in the PIBBLE DIMENSION. Everything smells like puppy shampoo. A sign says: "NO ESCAPE." We will see about that.' },
  { base: 64, boss: 'geeble', name: 'GEEBLE', title: 'The Alien Pibble', sign: 'GEEBLE is past this gate. He came from space, he has ELECTRIC powers, and he HATES blue. Watch for the green marks: that is where lightning strikes!',
    story: 'A green glow. Antennas. A tiny alien dog floated down from a UFO: GEEBLE. "Gneeb gnarp," he said, and the air crackled with electricity.' },
  { base: 71, story: 'Geeble is down, but his UFO left a trail of glowing goo. The jumps are getting bigger. Somewhere ahead, water is running...' },
  { base: 68, boss: 'pibble', name: 'PIBBLE', title: 'Wash My Belly', sign: 'PIBBLE is past this gate. He wants his belly washed and he will NOT stop asking. Pop his soap bubbles and jump the bath waves!',
    story: 'A giant bathtub. Bubbles everywhere. And in the middle, the original: PIBBLE. "I am Pibble. WASH MY BELLY." This was not going to be a normal bath.' },
  { base: 77, story: 'Pibble is clean (finally). The floors are slippery and the walls are covered in chalk math. Someone very smart lives here.' },
  { base: 74, boss: 'profpibble', name: 'PROFESSOR PIBBLE', title: 'Pop Quiz', sign: 'PROFESSOR PIBBLE is past this gate. He throws heavy books, flings chalk, and gives POP QUIZZES you have to jump over!',
    story: 'Glasses. A graduation cap. A bow tie. PROFESSOR PIBBLE pushed up his glasses: "Class is in session." He was holding the heaviest book you have ever seen.' },
  { base: 83, story: 'The Professor drops his chalk. Behind his classroom, a door opens onto an old battlefield with flags and drums. History is next.' },
  { base: 84, boss: 'washpibble', name: 'PIBBLE WASHINGTON', title: 'I Cannot Tell a Lie', sign: 'PIBBLE WASHINGTON is past this gate. He marches at you, throws feather pens, and makes it rain CHERRIES. He cannot tell a lie: he really is that strong.',
    story: 'A powdered wig. A blue coat with gold buttons. PIBBLE WASHINGTON saluted: "I cannot tell a lie... you are not getting past me."' },
  { base: 89, story: 'The last hallway of the Pibble Dimension. The exit portal is RIGHT THERE... but the floor is shaking. The two smartest Pibbles have teamed up.' },
  { base: 94, boss: 'profwash', name: 'PROF. WASHINGTON PIBBLE', title: 'The Final Pibble', sign: 'PROFESSOR WASHINGTON PIBBLE, the FINAL boss, is past this gate. He knows EVERY attack. Good luck... you will need it.',
    story: 'Wig AND graduation cap. Glasses AND gold buttons. PROFESSOR WASHINGTON PIBBLE, the final Pibble. "Your escape," he said, "ends HERE."' },
];
// ACT 2: THE PIBBLEVERSE. Every meme Pibble on the internet comes after you.
PIBBLE_LEVELS.push(
  { base: 66, story: 'You jumped through the portal... and landed somewhere WORSE: the PIBBLEVERSE, where every Pibble meme on the internet lives. And they all heard what you did to the Professor.' },
  { base: 72, boss: 'gmail', name: 'GMAIL', title: 'The Spotted Pibble', sign: 'GMAIL is past this gate. He is a white Pibble with black spots and he sends you MAIL. Lots of mail. Dodge the envelopes and the SPAM storm!', story: 'A white Pibble with black spots trotted up. "What kind of Pibble is this?" a robot voice asked. "This is GMAIL." He had a LOT of mail for you.' },
  { base: 75, story: 'Gmail\'s inbox is finally empty. The ground ahead looks like the palm of a hand. A really, really big hand.' },
  { base: 78, boss: 'handheld', name: 'HANDHELD PUPPER', title: 'The Tiny One', sign: 'HANDHELD PUPPER is past this gate. He is TINY, but he rides a GIANT HAND that slams, swipes and grabs. Watch where it lands!', story: 'The tiniest Pibble of all sat in the palm of a GIANT hand. He blinked. The hand made a fist.' },
  { base: 81, story: 'Past the hand, the floor gets wobbly. Somewhere ahead, somebody is yelling "STOP FIGHTING!!!"' },
  { base: 85, boss: 'tpose', name: 'T-POSE PUPPY', title: 'STOP FIGHTING!!!', sign: 'T-POSE PUPPY is past this gate. Pot belly, crossed eyes, arms out. He spins in a T-pose and yells STOP FIGHTING!!! Jump his belly bounces!', story: 'A pot-bellied puppy with crossed eyes floated up in a perfect T-pose. "STOP FIGHTING!!!" he yelled... and then started fighting.' },
  { base: 87, story: 'The T-Pose Puppy finally put his arms down. The next levels are full of goofy edited puppy pictures. One of them is smiling at you. Too much.' },
  { base: 88, boss: 'jotchua', name: 'JOTCHUA', title: 'The Goofy Pup', sign: 'JOTCHUA is past this gate. Big goofy mouth, chubby body, rolls like a ball and drops slobber from the sky. Do not let him catch you!', story: 'JOTCHUA, the goofiest edited puppy on the internet, opened his huge mouth and laughed. It echoed for a full minute.' },
  { base: 91, story: 'You hear soft music. Somebody is listening to a song with their eyes closed... while getting their belly washed.' },
  { base: 92, boss: 'earbuds', name: 'EARBUDS PIBBLE', title: 'Better in the Dark', sign: 'EARBUDS PIBBLE is past this gate. He fights to the beat: music notes fly at you and the bass line sweeps the floor. Jump on the beat!', story: 'Earbuds in, eyes closed, belly up. EARBUDS PIBBLE was vibing. When you stepped in front of him, the music got LOUDER.' },
  { base: 95, story: 'The song ends. Then a REMIX starts. Lasers. Fog machines. Somebody made a club out of the Pibble theme song.' },
  { base: 96, boss: 'djpibble', name: 'DJ PIBBLE', title: 'The New Pibble Theme', sign: 'DJ PIBBLE is past this gate. He spins records at you, drops the BASS (jump the shockwaves) and fires laser beams. Wash my belly, YEAH!', story: 'Headphones on, turntables spinning: DJ PIBBLE dropped the new Pibble theme. "WASH MY BELLAY, YEAHHH!" The whole floor shook.' },
  { base: 97, story: 'The club goes quiet. A Pibble in sunglasses is leaning on the wall. He does not look friendly.' },
  { base: 98, boss: 'sypau', name: 'SYPAU PIBBLE', title: 'Too Cool', sign: 'SYPAU PIBBLE is past this gate. Sunglasses, attitude, and boxes that just say SYPAU. Slash them before they hit you!', story: 'SYPAU PIBBLE pushed his sunglasses down, looked at you, and pushed them back up. Rude.' },
  { base: 99, story: 'Past the cool guy, a dark alley. A sign says "Pibble Mafia. Members only." You are not a member.' },
  { base: 101, boss: 'mafia', name: 'MAFIA PIBBLE', title: 'The Don', sign: 'MAFIA PIBBLE is past this gate. He throws stacks of cash, charges at you, and his "friends" (orbs) follow you around. Make him an offer he CAN refuse.', story: 'A fedora. A pinstripe suit. MAFIA PIBBLE stroked his chin. "Gmail, you naughty pibble, come back," he muttered. Then he saw you.' },
  { base: 102, story: 'The Don is down. Everything ahead has a question mark on it. Nobody knows what kind of Pibble lives here.' },
  { base: 104, boss: 'mystery', name: 'MYSTERY PIBBLE', title: 'What Kind of Pibble Is This?', sign: 'MYSTERY PIBBLE is past this gate. Nobody knows what kind of Pibble he is... because he uses EVERY Pibble\'s attacks. Expect anything!', story: '"What kind of Pibble is this?" Nobody knew. A purple Pibble with a question mark appeared, and changed shape every few seconds.' },
  { base: 105, story: 'Mystery solved. It gets cold. People online said Pibble was GONE... but something is floating in the dark ahead.' },
  { base: 106, boss: 'ghost', name: 'GHOST PIBBLE', title: 'Not Actually Gone', sign: 'GHOST PIBBLE is past this gate. The internet said Pibble was gone. It was just a rumor... but THIS one floats, teleports and fires spooky orbs.', story: '"R.I.P. Pibble," the sign said. "I\'M NOT GONE!" yelled a see-through Pibble, floating out of the wall. "IT WAS A RUMOR!"' },
  { base: 107, story: 'The rumor is over. One last hallway. At the end stands the Pibble that started it ALL, back when "pibble" just meant pit bull.' },
  { base: 110, boss: 'pitbull', name: 'PITBULL PIBBLE', title: 'The Original', sign: 'PITBULL PIBBLE, the FINAL boss of the Pibbleverse, is past this gate. BIG, strong and fast. He charges, slams, rolls and shakes the ground. This is it.', story: 'Before the French bulldogs, before the memes, there was the ORIGINAL pibble: a big strong pit bull. PITBULL PIBBLE cracked his neck. "Let\'s finish this."' },
  // ---- CHAPTER 2: PIBBLES IN SPACE ----
  { base: 100, story: 'CHAPTER 2. You thought it was over. Then a GIANT dog bone shaped spaceship lands in your backyard. The door opens. "Wash... our... bellies," it says.' },
  { base: 102, story: 'Inside the spaceship. Everything is made of chew toys. A sign says: "THE PIBBLE KING WANTS YOU."' },
  { base: 103, story: 'The ship takes off. Out the window: Earth getting smaller. And a Pibble in a SPACE SUIT floating outside.' },
  { base: 104, boss: 'astropibble', name: 'ASTRO PIBBLE', title: 'Space Dog', sign: 'ASTRO PIBBLE is past this gate. Space lasers, DJ records from space, and he teleports around. Houston, we have a Pibble.',
    story: 'ASTRO PIBBLE floats down from the ceiling in a tiny helmet. "One small step for dog... one GIANT bark for dogkind!"' },
  { base: 106, story: 'Astro Pibble zooms away. The ship lands on a planet made of DOG FOOD. It smells... interesting.' },
  { base: 107, story: 'Pibble Planet. Pibbles everywhere. Tiny ones, big ones, one wearing a hat. They all bow to a giant castle.' },
  { base: 108, story: 'The castle gates. Two guard Pibbles salute you. "The King will see you now."' },
  { base: 110, boss: 'kingpibble', name: 'KING PIBBLE', title: 'Ruler of Pibble Planet', sign: 'KING PIBBLE, the FINAL boss of Chapter 2, is past this gate. Treats, bones, cherries, books, zaps... he has EVERY Pibble attack. Long live the King!',
    story: 'A HUGE Pibble on a throne made of squeaky toys. A cape. A crown. "Finally. A hero worthy of washing the ROYAL BELLY."' },
);
const PIBBLE_END = 'King Pibble rolls off his throne... onto his back. The whole planet goes quiet. You wash the ROYAL BELLY. Every Pibble on the planet cheers, and they fly you home in the dog bone spaceship. CHAPTER 2: COMPLETE!';
const ringC = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
const ringE = (ctx, x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); };
function isPibble(n) { return n >= 4001 && n < 4041; }   // (plain numbers: other files ask this before this file has loaded)

function buildPibbleLevel(n) {
  const S = PIBBLE_LEVELS[n - PIBBLE_FIRST], k = Math.max(30, S.base - 20), saved = BOSSES[k];   // EASIER: easier layouts than before
  if (S.boss) BOSSES[k] = { id: S.boss, name: S.name, sign: S.sign }; else delete BOSSES[k];
  let def;
  try { def = generateLevel(k); } finally { if (saved) BOSSES[k] = saved; else delete BOSSES[k]; }
  const i = n - PIBBLE_FIRST + 1;
  def.number = n; def.pibble = i; def.diffN = k; def.title = `Pibble ${i}`; def.levelName = S.title || '';
  def.droppers = (def.droppers || []).filter((_, j) => j % 2);   // EASIER: half as much falling stuff
  def.chases = []; def.decor = [];   // no graveyard monsters or gravestones in the Pibble Dimension (the falling stuff stays: it's HARD)
  if (def.arena) def.arena.pibble = true;
  if (def.signs && def.signs.length) def.signs[0].text = i === 1 ? "PIBBLE ESCAPE (Diego's Game Mode). Parkour (a bit easier now). Every 2nd level, a Pibble is the boss. Escape if you can!" : S.boss ? `Pibble ${i}: BOSS level! ${S.name} is waiting at the end.` : `Pibble ${i}: hard parkour. Don't fall!`;
  return def;
}
for (let n = PIBBLE_FIRST; n < PIBBLE_FIRST + PIBBLE_COUNT; n++) LEVELS[n] = () => buildPibbleLevel(n);

// the Pibble Dimension: pink-and-purple sky full of soap bubbles
const PIBBLE_THEME = {
  pibble: true,
  sky: ['#2a1650', '#5a2a8a', '#c85aa8', '#ffb0c8'], star: '#ffffff', moon: [255, 240, 250],
  far: ['#6a3a9a', '#5a2a8a'], mid: ['#8a4aaa', '#6a3a9a'], near: ['#3a1a5a', '#2a1048'],
  castle: '#6a3a9a', windows: '#9aff6a', tree: '#3a1a5a', bgTree: '#5a2a8a',
  fog: [255, 200, 240], haze: [255, 210, 240],
  stone: [200, 170, 220], grass: ['#ff9ad0', '#e070b0', '#ffc0e0', '#a04a88', '#ff9ad0'], grassTop: ['#ffc0e0', '#a04a88'], moss: [200, 120, 200],
  leaves: ['#ffffff', '#ff9ad0', '#9adcff', '#c8a0ff'], dark: [30, 10, 50], ambient: 0.05,
  liquid: ['#d8f4ff', '#8ad0ff', '#3a8ad8', '#0a2a5a'], bubble: [220, 245, 255], fire: ['#ffffff', '#9aff6a', '#2a8a1a'], fireGlow: '#9aff6a',
  spike: ['#ffffff', '#ff9ad0', '#6a2a6a', 'rgba(255,150,220,0.4)'], crystal: '#9aff6a',
};
function drawPibbleBack(ctx, camX, camY, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#24124a'); g.addColorStop(0.5, '#6a2a8a'); g.addColorStop(1, '#ff9ac0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 60; i++) { const x = ((i * 157.3 - camX * 0.05) % VIEW_W + VIEW_W) % VIEW_W, y = (i * 71.7) % (VIEW_H * 0.55); Draw.circ(ctx, x, y, (i % 3) * 0.5 + 0.6 + Math.sin(t * 2 + i) * 0.3); }
  // a giant Pibble moon
  const mx = VIEW_W * 0.72 - camX * 0.02, my = 120;
  ctx.save(); ctx.globalAlpha = 0.9; ctx.translate(mx, my); ctx.scale(0.9, 0.9); drawPibbleFace(ctx, {}, t, false); ctx.restore();
  // floating soap bubbles (3 layers)
  for (let L = 0; L < 3; L++) {
    const sp = 0.15 + L * 0.2, r0 = 10 + L * 12;
    for (let i = 0; i < 9; i++) {
      const x = ((i * 331 + L * 97 - camX * sp) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
      const y = VIEW_H - ((t * (14 + L * 8) + i * 113 + L * 50) % (VIEW_H + 120)) + 60, r = r0 + (i % 3) * 5;
      ctx.strokeStyle = `rgba(255,255,255,${0.25 + L * 0.12})`; ctx.lineWidth = 1.5; ringC(ctx, x, y, r);
      ctx.fillStyle = `rgba(200,230,255,${0.06 + L * 0.04})`; Draw.circ(ctx, x, y, r);
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; Draw.circ(ctx, x - r * 0.35, y - r * 0.35, r * 0.18);
    }
  }
}
// the boss room: a giant bathroom with blue tiles and a rubber duck
function drawPibbleArena(ctx, x, y, w, h, t) {
  ctx.fillStyle = '#bfe6ff'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(80,140,200,0.45)'; ctx.lineWidth = 2;
  for (let i = 0; i <= w / 40; i++) Draw.line(ctx, x + i * 40, y, x + i * 40, y + h);
  for (let j = 0; j <= h / 40; j++) Draw.line(ctx, x, y + j * 40, x + w, y + j * 40);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y, w, h * 0.12);
  // rubber ducks on a shelf
  for (let k = 0; k < 3; k++) {
    const dx = x + w * (0.2 + k * 0.3), dy = y + h * 0.28;
    ctx.fillStyle = '#e8d0f0'; ctx.fillRect(dx - 40, dy + 14, 80, 6);
    ctx.fillStyle = '#ffd83a'; Draw.ell(ctx, dx, dy + 4, 16, 11); Draw.circ(ctx, dx + 9, dy - 9, 8);
    ctx.fillStyle = '#ff8a1a'; Draw.poly(ctx, [dx + 15, dy - 10, dx + 24, dy - 7, dx + 15, dy - 5]);
    ctx.fillStyle = '#1a1a1a'; Draw.circ(ctx, dx + 11, dy - 11, 1.6);
  }
  // bubbles rising
  for (let i = 0; i < 14; i++) {
    const bx = x + ((i * 97) % w), by = y + h - ((t * 40 + i * 61) % h), r = 4 + (i % 4) * 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2; ringC(ctx, bx, by, r);
  }
}

// ---------- drawing a Pibble (our own cartoon) ----------
// o: { green (Geeble), glasses, cap (graduation cap), wig, coat, bowtie, big }
function drawPibbleFace(ctx, o, t, f) {
  const fur = f ? '#ffffff' : o.fur || (o.green ? '#7ad84a' : '#fbf6f0'), furD = f ? '#ffffff' : o.furD || (o.green ? '#4a9a2a' : '#e8d8cc'), pink = f ? '#ffffff' : o.green ? '#c8ff9a' : '#ffb8c8';
  // bat ears
  for (const s of [-1, 1]) {
    ctx.fillStyle = furD; Draw.poly(ctx, [s * 14, -18, s * 40, -52, s * 34, -6]);
    ctx.fillStyle = fur; Draw.poly(ctx, [s * 15, -17, s * 37, -48, s * 31, -8]);
    ctx.fillStyle = pink; Draw.poly(ctx, [s * 19, -16, s * 34, -40, s * 29, -11]);
  }
  // round head
  ctx.fillStyle = furD; Draw.ell(ctx, 0, 2, 33, 29); ctx.fillStyle = fur; Draw.ell(ctx, 0, 0, 32, 28);
  if (o.spots && !f) { ctx.fillStyle = '#1a1a1a'; Draw.ell(ctx, -16, -12, 7, 5, 0.4); Draw.ell(ctx, 14, 14, 4, 3); }   // Gmail's black spots
  // wrinkle lines on the forehead
  ctx.strokeStyle = furD; ctx.lineWidth = 1.6; for (const y of [-16, -12]) { ctx.beginPath(); ctx.moveTo(-8, y); ctx.quadraticCurveTo(0, y - 3, 8, y); ctx.stroke(); }
  // big shiny eyes
  for (const s of [-1, 1]) {
    if (o.crossEyes) { ctx.fillStyle = '#ffffff'; Draw.ell(ctx, s * 13, -2, 8, 8.5); ctx.fillStyle = f ? '#fff' : '#1a1218'; Draw.circ(ctx, s * 13 - s * 4, -1, 4.2); continue; }
    ctx.fillStyle = f ? '#fff' : '#1a1218'; Draw.ell(ctx, s * 13, -2, 8, 8.5);
    ctx.fillStyle = '#ffffff'; Draw.circ(ctx, s * 13 - 3, -5, 2.8); Draw.circ(ctx, s * 13 + 2.5, 1, 1.3);
  }
  // squished snout, nose, little mouth
  ctx.fillStyle = f ? '#fff' : o.green ? '#9ae86a' : '#f2e6dc'; Draw.ell(ctx, 0, 12, 15, 10);
  ctx.fillStyle = f ? '#fff' : '#2a1a22'; Draw.ell(ctx, 0, 7, 6, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; Draw.ell(ctx, -1.6, 5.8, 1.8, 1);
  ctx.strokeStyle = f ? '#fff' : '#2a1a22'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, 14); ctx.quadraticCurveTo(-4, 18, -7, 15); ctx.moveTo(0, 14); ctx.quadraticCurveTo(4, 18, 7, 15); ctx.stroke();
  if (o.tongue) { ctx.fillStyle = f ? '#fff' : '#ff6a8a'; Draw.ell(ctx, 1.5, 19, 3.5, 4); }
  // blush
  ctx.fillStyle = f ? 'rgba(255,255,255,0)' : 'rgba(255,120,150,0.35)'; Draw.ell(ctx, -21, 8, 5, 3); Draw.ell(ctx, 21, 8, 5, 3);
  if (o.green) {   // GEEBLE: antennas with glowing balls
    for (const s of [-1, 1]) {
      ctx.strokeStyle = f ? '#fff' : '#4a9a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(s * 7, -26); ctx.quadraticCurveTo(s * 10, -44, s * 16, -52); ctx.stroke();
      setGlow(ctx, '#d8ff4a', 12); ctx.fillStyle = f ? '#fff' : '#e8ff6a'; Draw.circ(ctx, s * 16, -54, 5); clearGlow(ctx);
    }
  }
  if (o.glasses) {
    ctx.strokeStyle = f ? '#fff' : '#1a1a1a'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) ringC(ctx, s * 13, -2, 10);
    Draw.line(ctx, -3, -3, 3, -3);
    ctx.fillStyle = 'rgba(200,230,255,0.25)'; for (const s of [-1, 1]) Draw.circ(ctx, s * 13, -2, 9);
  }
  if (o.wig) {   // a white powdered wig: rolled curls on the sides
    ctx.fillStyle = f ? '#fff' : '#f4f2ee'; Draw.ell(ctx, 0, -24, 30, 11);
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { ctx.fillStyle = f ? '#fff' : '#f4f2ee'; Draw.ell(ctx, s * 31, -10 + k * 12, 9, 6); ctx.strokeStyle = '#c8c4bc'; ctx.lineWidth = 1.2; ringE(ctx, s * 31, -10 + k * 12, 9, 6); }
  }
  if (o.derp && !f) { ctx.fillStyle = '#3a0a14'; Draw.ell(ctx, 0, 19, 9, 6); ctx.fillStyle = '#ff6a8a'; Draw.ell(ctx, 0, 22, 6, 3); }   // big goofy open mouth
  if (o.shades) { ctx.fillStyle = f ? '#fff' : '#0c0c10'; Draw.rr(ctx, -24, -9, 19, 12, 4); ctx.fill(); Draw.rr(ctx, 5, -9, 19, 12, 4); ctx.fill(); ctx.fillRect(-6, -6, 12, 3); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-20, -7, 6, 2); ctx.fillRect(9, -7, 6, 2); }
  if (o.earbuds) { ctx.fillStyle = f ? '#fff' : '#ffffff'; for (const s of [-1, 1]) { Draw.circ(ctx, s * 30, 4, 4); ctx.fillRect(s * 30 - 1, 4, 2, 9); } }
  if (o.headphones) { ctx.strokeStyle = f ? '#fff' : '#1a1a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -4, 33, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = f ? '#fff' : '#ff3aa0'; for (const s of [-1, 1]) { Draw.rr(ctx, s * 33 - 7, -8, 14, 20, 5); ctx.fill(); } }
  if (o.fedora) { ctx.fillStyle = f ? '#fff' : '#1a1a20'; Draw.ell(ctx, 0, -25, 40, 6); Draw.rr(ctx, -22, -46, 44, 22, 8); ctx.fill(); ctx.fillStyle = f ? '#fff' : '#c8102e'; ctx.fillRect(-22, -30, 44, 5); }
  if (o.mystery && !f) { ctx.fillStyle = '#ffd23a'; ctx.font = '900 26px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', 0, -34 + Math.sin(t * 4) * 3); ctx.textAlign = 'left'; }
  if (o.cap) {   // graduation cap with a tassel
    const cy = o.wig ? -34 : -27;
    ctx.fillStyle = f ? '#fff' : '#1a1a2a'; ctx.fillRect(-14, cy - 2, 28, 9);
    Draw.poly(ctx, [-30, cy - 2, 0, cy - 12, 30, cy - 2, 0, cy + 8]);
    ctx.strokeStyle = f ? '#fff' : '#ffd23a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, cy - 2); ctx.lineTo(22, cy + 2); ctx.lineTo(22 + Math.sin(t * 4) * 2, cy + 14); ctx.stroke();
    ctx.fillStyle = f ? '#fff' : '#ffd23a'; Draw.circ(ctx, 22 + Math.sin(t * 4) * 2, cy + 15, 2.5);
  }
}
function drawPibbleDog(ctx, o, t, anim, f, moving) {
  if (o.hand) {   // HANDHELD PUPPER: a GIANT hand holding the tiny pibble
    ctx.fillStyle = f ? '#fff' : '#f0c8a8'; Draw.rr(ctx, -50, -24, 100, 30, 14); ctx.fill();
    ctx.fillStyle = f ? '#fff' : '#e0b090'; for (let k = 0; k < 4; k++) { Draw.rr(ctx, -44 + k * 22, -40, 18, 26, 9); ctx.fill(); }
    ctx.fillStyle = f ? '#fff' : '#f0c8a8'; Draw.rr(ctx, 40, -34, 22, 14, 7); ctx.fill();   // thumb
    ctx.save(); ctx.translate(0, -26); ctx.scale(0.62, 0.62);
  }
  const fur = f ? '#ffffff' : o.fur || (o.green ? '#7ad84a' : '#fbf6f0'), furD = f ? '#ffffff' : o.furD || (o.green ? '#4a9a2a' : '#e8d8cc'), pink = f ? '#ffffff' : o.belly || (o.green ? '#c8ff9a' : '#ffc8d4');
  const step = moving ? Math.sin(anim * 14) * 5 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 0, 0, 44, 7);
  // stubby legs
  ctx.fillStyle = furD;
  for (const [lx, ph] of [[-22, 1], [-10, -1], [12, 1], [24, -1]]) { ctx.fillStyle = furD; Draw.rr(ctx, lx - 5, -20 + ph * step * 0.3, 11, 20 - ph * step * 0.3, 5); ctx.fill(); ctx.fillStyle = fur; Draw.ell(ctx, lx + 0.5, -2, 7, 4); }
  // chubby body
  ctx.fillStyle = furD; Draw.ell(ctx, 0, -34, 38, 24); ctx.fillStyle = fur; Draw.ell(ctx, 0, -35, 37, 23);
  ctx.fillStyle = pink; Draw.ell(ctx, 4, -26, 22, 11);   // the famous belly
  // little curly tail
  ctx.strokeStyle = furD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-38, -46, 5, 0, Math.PI * 1.6); ctx.stroke();
  if (o.spots && !f) { ctx.fillStyle = '#1a1a1a'; Draw.ell(ctx, -14, -44, 9, 6, 0.3); Draw.ell(ctx, 10, -48, 6, 4); Draw.ell(ctx, -24, -30, 5, 4); }
  if (o.mystery && !f) { ctx.fillStyle = 'rgba(255,210,60,0.9)'; ctx.font = '900 22px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', 4, -18); ctx.textAlign = 'left'; }
  if (o.collar) { ctx.fillStyle = f ? '#fff' : '#c8102e'; Draw.rr(ctx, 12, -60, 26, 7, 3); ctx.fill(); ctx.fillStyle = f ? '#fff' : '#d8d8e0'; for (let k = 0; k < 4; k++) Draw.poly(ctx, [15 + k * 6, -60, 17 + k * 6, -66, 19 + k * 6, -60]); }
  if (o.pinstripe) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; for (let k = -30; k <= 30; k += 7) Draw.line(ctx, k, -56, k, -16); }
  if (o.coat) {   // blue colonial coat with gold buttons
    ctx.fillStyle = f ? '#fff' : '#1e3a8a'; ctx.beginPath(); ctx.ellipse(0, -36, 37.5, 22, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(30, -24); ctx.lineTo(-30, -24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = f ? '#fff' : '#c8102e'; ctx.fillRect(-36, -40, 72, 4);
    ctx.fillStyle = f ? '#fff' : '#ffd23a'; for (let k = 0; k < 4; k++) Draw.circ(ctx, 18 - k * 9, -48 + (k % 2), 2.4);
  }
  if (o.bowtie) { ctx.fillStyle = f ? '#fff' : '#c8102e'; Draw.poly(ctx, [26, -58, 18, -64, 18, -52]); Draw.poly(ctx, [26, -58, 34, -64, 34, -52]); Draw.circ(ctx, 26, -58, 2.5); }
  if (o.tpose) {   // T-POSE: front legs stretched straight out
    ctx.fillStyle = furD; for (const s of [-1, 1]) { Draw.rr(ctx, s > 0 ? 26 : -66, -56, 40, 11, 5); ctx.fill(); ctx.fillStyle = fur; Draw.circ(ctx, s * 64 + (s > 0 ? 2 : 0), -51, 7); ctx.fillStyle = furD; }
  }
  // head (on the front of the body)
  ctx.save(); ctx.translate(26, -66 + (moving ? Math.abs(step) * 0.2 : Math.sin(anim * 3) * 1.2)); drawPibbleFace(ctx, o, t, f); ctx.restore();
  if (o.hand) ctx.restore();
}

// ---------- the bosses ----------
class PibbleBoss extends GraveWarden {
  constructor(x, y, arena, look) {
    super(x, y, arena);
    this.look = look || {}; this.w = 110; this.h = 96;
    this.line = ''; this.lineT = 0; this.debrisSkin = null;
    this.shotType = 'seed'; this.shotSkin = 'soap'; this.rollSkin = 'pibroll';
  }
  say(text) { this.line = text; this.lineT = 2; }
  hurt(dmg, g) {
    const p1 = this.phase === 1, r = super.hurt(dmg, g);
    if (p1 && this.phase === 2) { g.toasts = g.toasts.filter((m) => !m.text.includes('Warden')); g.toast(`${this.name} is ANGRY now!`, 2.4); if (this.mad) this.say(this.mad); }
    return r;
  }
  shoot(g, skin, sp, w, h, aim = true) {   // a fast shot straight at you
    const p = g.player, bc = this.x + this.w / 2, sx = bc + this.facing * 50, sy = this.y + 26;
    const a = Math.atan2(p.y + p.h / 2 - sy, p.x + p.w / 2 - sx) + (aim ? 0 : rand(-0.25, 0.25));
    const pr = new Projectile('bullet', sx - w / 2, sy - h / 2, Math.cos(a) * sp, Math.sin(a) * sp); pr.skin = skin; pr.w = w; pr.h = h; pr.life = 3; g.projectiles.push(pr); return pr;
  }
  lob(g, skin, w = 18, h = 18) {   // a thing thrown high that lands near you (slash it!)
    const p = g.player, bc = this.x + this.w / 2, pc = p.x + p.w / 2;
    const pr = new Projectile('seed', bc - w / 2, this.y + 6, clamp((pc - bc) * rand(0.6, 1.3), -640, 640), rand(-760, -560)); pr.skin = skin; pr.w = w; pr.h = h; pr.grav = 1150; g.projectiles.push(pr); return pr;
  }
  drop(g, skin, n) {   // things fall from the ceiling (a little warning shadow first: they start slow)
    const A = this.arena;
    for (let i = 0; i < n; i++) { const pr = new Projectile('seed', rand(A.x1 + 20, A.x2 - 40), A.ceilY + 4, 0, 40); pr.skin = skin; pr.grav = 700 + i * 30; pr.w = 18; pr.h = 18; g.projectiles.push(pr); }
  }
  chooseAttack() {
    super.chooseAttack();
    const st = this.state.replace('tele_', '');
    if (this.talk && this.talk[st] && Math.random() < 0.7) { const L = this.talk[st]; this.say(L[Math.floor(Math.random() * L.length)]); }
    if (this.custom && this.custom[st]) { this.timer = 0.5 / this.spd; this.n = this.custom[st]; }
  }
  update(dt, g) {
    if (!this.tuned) { this.tuned = true; if (this.bossHp) this.maxHp = this.hp = this.bossHp; this.easy = typeof Game !== 'undefined' && Game.def && Game.def.pibble; if (this.easy) this.maxHp = this.hp = Math.round(this.maxHp * 0.72); }   // Pibble bosses: EASIER
    const was = this.state;
    super.update(dt, g);
    this.lineT -= dt;
    if (this.state === 'idle' && was !== 'idle') this.timer *= this.easy ? 1.25 : 0.8;   // Pibble: longer breaks (easier). Others: short breaks
    const st = this.state.startsWith('tele_') ? this.state.slice(5) : '';
    if (st && this.custom && this.custom[st] && this.timer <= 0) {
      const bc = this.x + this.w / 2, pcx = g.player.x + g.player.w / 2; this.facing = pcx < bc ? -1 : 1;
      const more = this.act(st, g);
      this.n--;
      if (this.n > 0 && more !== false) this.timer = this.gap ? this.gap[st] || 0.3 : 0.3; else { this.state = 'recover'; this.timer = 0.8; }
    }
  }
  act() { return false; }
  draw(ctx, t) {
    const f = this.flash > 0, bc = this.x + this.w / 2, sq = this.squash, s = this.h / 96;
    const shakeX = (this.state === 'roar' || this.dying) ? Math.sin(t * 60) * 2.5 : 0;
    ctx.save(); ctx.translate(bc + shakeX, this.y + this.h); ctx.scale(this.facing * s * (1 + sq * 0.12), s * (1 - sq * 0.12));
    if (this.dying) ctx.globalAlpha = Math.max(0.2, this.timer / 2.6);
    if (this.hidden) ctx.globalAlpha = 0; else if (this.fade < 1) ctx.globalAlpha = this.fade;
    const moving = Math.abs(this.vx) > 30 || !this.onGround;
    if (this.look.green && (this.state.startsWith('tele') || this.phase === 2)) {   // Geeble's electric aura
      ctx.strokeStyle = 'rgba(220,255,90,0.8)'; ctx.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const a = t * 7 + k * 1.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, -46 + Math.sin(a) * 34); ctx.lineTo(Math.cos(a + 0.2) * 56 + rand(-4, 4), -46 + Math.sin(a + 0.2) * 42); ctx.lineTo(Math.cos(a + 0.4) * 48, -46 + Math.sin(a + 0.4) * 36); ctx.stroke(); }
    }
    if (this.look.ghost) { ctx.globalAlpha *= 0.55 + Math.sin(t * 3) * 0.15; ctx.translate(0, -14 + Math.sin(t * 2) * 6); }
    if (this.look.big) ctx.scale(this.look.big, this.look.big);
    drawPibbleDog(ctx, Object.assign({ tongue: this.state.startsWith('tele') }, this.look), t, this.anim, f, moving);
    ctx.restore();
    if (this.lineT > 0 && !this.dying && !this.hidden) drawBubble(ctx, bc, this.y - 34, this.line);
  }
}

class GeebleBoss extends PibbleBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { green: true });
    this.name = 'GEEBLE'; this.bossHp = 32; this.fx = ['#ffffff', '#d8ff4a', '#2a6a0a'];
    this.moves = ['pillars', 'zap', 'orbs', 'port', 'leap', 'zap'];
    this.custom = { zap: 3 }; this.gap = { zap: 0.28 };
    this.talk = { zap: ['GNARP!', 'Gneeb gneeb!', 'ZZZAP!'], pillars: ['Lightning... from SPACE!'], port: ['*beep boop*', 'UFO BEAM!'], orbs: ['Gnarp gnarp gnarp'] };
    this.mad = 'GEEBLE IS SO MAD! GNARP!!';
  }
  update(dt, g) {
    if (!this.blueCheck) {   // Geeble HATES blue: if your head is blue he goes extra fast
      this.blueCheck = true; const h = HEADS.find((x) => x.id === Save.data.equipped), c = h && h.accent ? h.accent : '';
      const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c);
      if (m && parseInt(m[3], 16) > 170 && parseInt(m[1], 16) < 140) { this.hatesYou = true; setTimeout(() => { this.say('BLUE?! GEEBLE HATES BLUE!'); g.toast('Geeble HATES blue... he is FASTER!', 2.4); }, 2400); }
    }
    super.update(dt, g);
    if (this.hatesYou && this.state === 'idle') this.timer = Math.min(this.timer, 0.45);
  }
  act(st, g) { if (st === 'zap') { this.shoot(g, 'zap', this.phase === 2 ? 560 : 470, 30, 14); Sfx.play('bolt'); } }
}
class PibbleWashBoss extends PibbleBoss {   // the original Pibble
  constructor(x, y, arena) {
    super(x, y, arena, {});
    this.name = 'PIBBLE'; this.bossHp = 34; this.fx = ['#ffffff', '#9ad8ff', '#2a5a9a'];
    this.moves = ['bubbles', 'roller', 'splash', 'charge', 'orbs', 'bubbles'];
    this.custom = { bubbles: 5, splash: 1 }; this.gap = { bubbles: 0.18 };
    this.talk = { bubbles: ['WASH MY BELLY!', 'I am Pibble!', 'Clean my belly!'], roller: ['Belly roll!'], splash: ['BATH TIME!'], charge: ['Pibble zoomies!'], orbs: ['Bubble time!'] };
    this.mad = 'NOBODY WASHED MY BELLY!!';
  }
  act(st, g) {
    if (st === 'bubbles') { this.lob(g, 'soap', 22, 22); Sfx.play('spit'); }
    if (st === 'splash') { this.drop(g, 'drop', this.phase === 2 ? 9 : 6); g.shake = 8; Sfx.play('rumble'); }
  }
}
class ProfPibbleBoss extends PibbleBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { glasses: true, cap: true, bowtie: true });
    this.name = 'PROFESSOR PIBBLE'; this.bossHp = 36; this.fx = ['#ffffff', '#fff2a0', '#6a5a2a'];
    this.moves = ['books', 'chalk', 'sweep', 'pillars', 'leap', 'chalk'];
    this.custom = { books: 4, chalk: 4 }; this.gap = { books: 0.32, chalk: 0.2 };
    this.talk = { books: ['Read THIS!', 'Homework time!'], chalk: ['Pay attention!', 'Eyes up here!'], sweep: ['POP QUIZ! Jump!'], pillars: ['Stack of tests!'] };
    this.mad = 'DETENTION!!';
  }
  act(st, g) {
    if (st === 'books') { this.lob(g, 'book', 24, 20); Sfx.play('spit'); }
    if (st === 'chalk') { this.shoot(g, 'chalk', this.phase === 2 ? 600 : 500, 20, 8); Sfx.play('spit'); }
  }
}
class WashPibbleBoss extends PibbleBoss {
  constructor(x, y, arena) {
    super(x, y, arena, { wig: true, coat: true });
    this.name = 'PIBBLE WASHINGTON'; this.bossHp = 38; this.fx = ['#ffffff', '#ff6a7a', '#6a0a1a'];
    this.moves = ['cherries', 'quills', 'charge', 'leap', 'roller', 'quills'];
    this.custom = { cherries: 1, quills: 3 }; this.gap = { quills: 0.25 };
    this.talk = { cherries: ['CHERRY STORM!', 'From my cherry tree!'], quills: ['Sign THIS!', 'I cannot tell a lie!'], charge: ['MARCH!', 'FORWARD!'], leap: ['For freedom!'] };
    this.mad = 'I CANNOT TELL A LIE... I AM MAD!';
  }
  act(st, g) {
    if (st === 'cherries') { this.drop(g, 'cherry', this.phase === 2 ? 10 : 7); Sfx.play('rumble'); }
    if (st === 'quills') { const pr = this.shoot(g, 'quill', this.phase === 2 ? 620 : 520, 26, 8); pr.vy += rand(-60, 60); Sfx.play('spit'); }
  }
}
class ProfWashPibbleBoss extends PibbleBoss {   // the FINAL boss: every attack
  constructor(x, y, arena) {
    super(x, y, arena, { wig: true, cap: true, glasses: true, coat: true });
    this.name = 'PROF. WASHINGTON PIBBLE'; this.bossHp = 46; this.w = 130; this.h = 112; this.fx = ['#ffffff', '#ffd23a', '#5a3a0a'];
    this.moves = ['books', 'quills', 'cherries', 'zap', 'bubbles', 'sweep', 'pillars', 'charge', 'port'];
    this.custom = { books: 4, quills: 3, cherries: 1, zap: 3, bubbles: 4 }; this.gap = { books: 0.3, quills: 0.22, zap: 0.26, bubbles: 0.18 };
    this.talk = { books: ['Final exam!'], quills: ['Sign your surrender!'], cherries: ['CHERRIES!'], zap: ['I learned this from Geeble!'], bubbles: ['Wash... my... BELLY!'], sweep: ['POP QUIZ!'], port: ['Class dismissed... NOT!'] };
    this.mad = 'NO ONE ESCAPES THE PIBBLE DIMENSION!';
  }
  act(st, g) {
    if (st === 'books') { this.lob(g, 'book', 24, 20); Sfx.play('spit'); }
    if (st === 'quills') { this.shoot(g, 'quill', this.phase === 2 ? 640 : 540, 26, 8); Sfx.play('spit'); }
    if (st === 'cherries') { this.drop(g, 'cherry', this.phase === 2 ? 11 : 8); Sfx.play('rumble'); }
    if (st === 'zap') { this.shoot(g, 'zap', this.phase === 2 ? 580 : 490, 30, 14); Sfx.play('bolt'); }
    if (st === 'bubbles') { this.lob(g, 'soap', 22, 22); Sfx.play('spit'); }
  }
}
// ---- ACT 2 bosses (one class, set up from a table) ----
var PIB2P = {
  bone: (ctx) => { ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-10, -2.5, 20, 5); for (const x of [-10, 10]) for (const y of [-3, 3]) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill(); } },
  treat: (ctx) => { ctx.fillStyle = '#c8864a'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8a5a2a'; for (const [x, y] of [[-4, -1], [2, 2], [4, -2]]) { ctx.beginPath(); ctx.arc(x, y, 1.2, 0, Math.PI * 2); ctx.fill(); } },
};
const PIBBLE_ACTS = {   // what each attack does
  bones: (b, g) => { const pr = b.shoot(g, 'mail', b.phase === 2 ? 560 : 470, 26, 12); pr.paint = PIB2P.bone; pr.spin = 10; Sfx.play('spit'); },
  treats: (b, g) => { const n0 = g.projectiles.length; b.drop(g, 'drop', b.phase === 2 ? 11 : 8); for (let i = n0; i < g.projectiles.length; i++) { g.projectiles[i].paint = PIB2P.treat; g.projectiles[i].spin = 4; } g.shake = 6; Sfx.play('rumble'); },
  mail: (b, g) => { b.shoot(g, 'mail', b.phase === 2 ? 560 : 470, 24, 16); Sfx.play('spit'); },
  spam: (b, g) => { b.drop(g, 'mail', b.phase === 2 ? 10 : 7); Sfx.play('rumble'); },
  slime: (b, g) => { b.drop(g, 'drop', b.phase === 2 ? 10 : 7); Sfx.play('rumble'); },
  notes: (b, g) => { const pr = b.shoot(g, 'note2', b.phase === 2 ? 520 : 430, 18, 18, false); pr.vy -= 60; Sfx.play('spit'); },
  records: (b, g) => { b.shoot(g, 'record', b.phase === 2 ? 600 : 500, 24, 24); Sfx.play('spit'); },
  sypau: (b, g) => { const pr = b.shoot(g, 'insult', b.phase === 2 ? 470 : 400, 72, 26); pr.text = 'SYPAU'; Sfx.play('giggle'); },
  cash: (b, g) => { b.lob(g, 'cash', 24, 14); Sfx.play('spit'); },
  zap: (b, g) => { b.shoot(g, 'zap', b.phase === 2 ? 560 : 470, 30, 14); Sfx.play('bolt'); },
  books: (b, g) => { b.lob(g, 'book', 24, 20); Sfx.play('spit'); },
  bubbles: (b, g) => { b.lob(g, 'soap', 22, 22); Sfx.play('spit'); },
  cherries: (b, g) => { b.drop(g, 'cherry', b.phase === 2 ? 10 : 7); Sfx.play('rumble'); },
};
const PIBBLE2 = {
  astropibble: { name: 'ASTRO PIBBLE', hp: 46, look: { headphones: true, fur: '#f0f4ff', furD: '#b8c8e8' }, fx: ['#ffffff', '#8ad8ff', '#1a2a5a'], moves: ['zap', 'records', 'port', 'bones', 'zap', 'pillars'], custom: { zap: 4, records: 3, bones: 4 }, gap: { zap: 0.22, bones: 0.25 }, talk: { zap: ['SPACE LASER!', 'Pew pew!'], records: ['Space jams!'], bones: ['Moon bones!', 'Fetch THIS!'], port: ['*beam me up*'] }, mad: 'HOUSTON... I AM MAD!' },
  kingpibble: { name: 'KING PIBBLE', hp: 62, size: 1.3, look: { wig: true, coat: true, collar: true, big: 1.1, fur: '#fff0c8', furD: '#e0c890' }, fx: ['#ffffff', '#ffd040', '#5a3a0a'], moves: ['treats', 'bones', 'cherries', 'zap', 'charge', 'books', 'treats', 'leap'], custom: { treats: 1, bones: 5, cherries: 1, zap: 3, books: 3 }, gap: { bones: 0.2, zap: 0.25, books: 0.3 }, talk: { treats: ['ROYAL TREATS!', 'A gift from the King!'], bones: ['BONES FOR ALL!'], cherries: ['Royal cherries!'], zap: ['Royal lightning!'], books: ['Royal homework!'], charge: ['MAKE WAY FOR THE KING!'] }, mad: 'NOBODY DEFIES THE KING OF PIBBLES!!' },
  gmail:    { name: 'GMAIL', hp: 38, look: { spots: true }, fx: ['#ffffff', '#ff5a5a', '#5a0a0a'], moves: ['mail', 'spam', 'charge', 'leap', 'mail'], custom: { mail: 4, spam: 1 }, gap: { mail: 0.25 }, talk: { mail: ['You\'ve got MAIL!', 'New message!'], spam: ['SPAM STORM!', 'Inbox: 9999'], charge: ['This is GMAIL!'] }, mad: 'GMAIL IS FULL OF RAGE!' },
  handheld: { name: 'HANDHELD PUPPER', hp: 38, look: { hand: true }, fx: ['#ffffff', '#ffc8a0', '#6a3a1a'], moves: ['port', 'sweep', 'pillars', 'leap', 'port'], talk: { port: ['HAND SLAM!'], sweep: ['Swipe!'], pillars: ['Finger poke!'], leap: ['Up we go!'] }, mad: 'tiny but FURIOUS!' },
  tpose:    { name: 'T-POSE PUPPY', hp: 40, look: { tpose: true, crossEyes: true, belly: '#ffd0dc' }, fx: ['#ffffff', '#ffd0dc', '#6a2a3a'], moves: ['charge', 'leap', 'roller', 'sweep', 'charge'], talk: { charge: ['STOP FIGHTING!!!', 'T-POSE SPIN!'], leap: ['BELLY BOUNCE!'], sweep: ['STOP FIGHTING!!!'] }, mad: 'I SAID STOP FIGHTING!!!' },
  jotchua:  { name: 'JOTCHUA', hp: 40, look: { derp: true, fur: '#f0d8b8', furD: '#c8a888' }, fx: ['#ffffff', '#ffd08a', '#6a4a1a'], moves: ['roller', 'slime', 'leap', 'bubbles', 'roller'], custom: { slime: 1, bubbles: 4 }, gap: { bubbles: 0.2 }, talk: { roller: ['ROLLY POLLY!'], slime: ['SLOBBER RAIN!'], bubbles: ['Hehehehe'] }, mad: 'HAHAHA... NOT FUNNY!' },
  earbuds:  { name: 'EARBUDS PIBBLE', hp: 42, look: { earbuds: true }, fx: ['#ffffff', '#c89aff', '#3a1a6a'], moves: ['notes', 'sweep', 'notes', 'orbs', 'leap'], custom: { notes: 6 }, gap: { notes: 0.16 }, talk: { notes: ['Better in the dark...', 'La la la!'], sweep: ['Bass line!'], orbs: ['Feel the beat!'] }, mad: 'TURN IT UP!!' },
  djpibble: { name: 'DJ PIBBLE', hp: 44, look: { headphones: true }, fx: ['#ffffff', '#ff3aa0', '#5a0a3a'], moves: ['records', 'pillars', 'sweep', 'records', 'charge'], custom: { records: 4 }, gap: { records: 0.24 }, talk: { records: ['SPIN IT!', 'Next track!'], pillars: ['DROP THE BASS!'], sweep: ['LASERS!'], charge: ['WASH MY BELLAY, YEAH!'] }, mad: 'REMIX TIME!!' },
  sypau:    { name: 'SYPAU PIBBLE', hp: 44, look: { shades: true }, fx: ['#ffffff', '#5a5a6a', '#1a1a2a'], moves: ['sypau', 'charge', 'sypau', 'port', 'leap'], custom: { sypau: 4 }, gap: { sypau: 0.35 }, talk: { sypau: ['SYPAU.', 'Read it.'], charge: ['Move.'], port: ['Too cool.'] }, mad: 'ok now I\'m mad.' },
  mafia:    { name: 'MAFIA PIBBLE', hp: 46, look: { fedora: true, pinstripe: true, fur: '#e8e0d8' }, fx: ['#ffffff', '#5ac83a', '#0a3a0a'], moves: ['cash', 'orbs', 'charge', 'cash', 'leap'], custom: { cash: 5 }, gap: { cash: 0.2 }, talk: { cash: ['Take the money!', 'Make it rain!'], orbs: ['Get him, boys!'], charge: ['Gmail, come back!'] }, mad: 'NOBODY CROSSES THE DON!' },
  mystery:  { name: 'MYSTERY PIBBLE', hp: 46, look: { mystery: true, fur: '#c8a8f0', furD: '#8a6ac8' }, fx: ['#ffffff', '#ffd23a', '#5a3a0a'], moves: ['zap', 'mail', 'books', 'cherries', 'bubbles', 'notes', 'records', 'cash', 'sweep', 'port'], custom: { zap: 3, mail: 3, books: 3, cherries: 1, bubbles: 4, notes: 4, records: 3, cash: 4 }, gap: { zap: 0.26, mail: 0.25, books: 0.3, bubbles: 0.18, notes: 0.16, records: 0.24, cash: 0.2 }, talk: { zap: ['Am I Geeble?'], mail: ['Am I Gmail?'], books: ['Am I the Professor?'], records: ['Am I a DJ?'], port: ['What kind of Pibble is this?'] }, mad: 'WHAT KIND OF PIBBLE IS THIS?!' },
  ghost:    { name: 'GHOST PIBBLE', hp: 46, look: { ghost: true, fur: '#e8f4ff', furD: '#a8c8e8' }, fx: ['#ffffff', '#9ae0ff', '#1a3a5a'], moves: ['port', 'orbs', 'sweep', 'port', 'pillars'], talk: { port: ['Boo!', 'I\'m NOT gone!'], orbs: ['It was a RUMOR!'], sweep: ['Spooky!'] }, mad: 'STOP SAYING R.I.P.!!' },
  pitbull:  { name: 'PITBULL PIBBLE', hp: 54, size: 1.25, look: { fur: '#9a9aa8', furD: '#6a6a78', belly: '#e8d8d0', collar: true, big: 1.15 }, fx: ['#ffffff', '#ff6a3a', '#5a1a0a'], moves: ['charge', 'leap', 'pillars', 'roller', 'charge', 'sweep'], talk: { charge: ['RAAAH!', 'The ORIGINAL!'], leap: ['GROUND POUND!'], pillars: ['SHAKE!'], roller: ['Roll out!'] }, mad: 'I AM THE ORIGINAL PIBBLE!!' },
};
class Pibble2Boss extends PibbleBoss {
  constructor(x, y, arena, id) {
    const D = PIBBLE2[id];
    super(x, y, arena, Object.assign({}, D.look));
    this.name = D.name; this.bossHp = D.hp; this.fx = D.fx; this.moves = D.moves.slice();
    this.custom = D.custom || {}; this.gap = D.gap || {}; this.talk = D.talk || {}; this.mad = D.mad;
    if (D.size) { this.w = Math.round(this.w * D.size); this.h = Math.round(this.h * D.size); }
    if (id === 'ghost') this.noShadow = true;
  }
  act(st, g) { const f = PIBBLE_ACTS[st]; if (f) { f(this, g); return true; } return false; }
}
const PIBBLE_BOSS_CLASSES = { geeble: GeebleBoss, pibble: PibbleWashBoss, profpibble: ProfPibbleBoss, washpibble: WashPibbleBoss, profwash: ProfWashPibbleBoss };
for (const id of Object.keys(PIBBLE2)) PIBBLE_BOSS_CLASSES[id] = class extends Pibble2Boss { constructor(x, y, a) { super(x, y, a, id); } };

// the Pibble bosses' attacks (drawn here so the main game code stays the same)
const PIBBLE_SKINS = { zap: 1, soap: 1, drop: 1, book: 1, chalk: 1, cherry: 1, quill: 1, pibroll: 1, mail: 1, note2: 1, record: 1, cash: 1 };
(function () {
  const old = Projectile.prototype.draw;
  Projectile.prototype.draw = function (ctx, t) {
    if (!PIBBLE_SKINS[this.skin]) return old.call(this, ctx, t);
    const cx = this.x + this.w / 2, cy = this.y + this.h / 2, s = this.skin;
    ctx.save(); ctx.translate(cx, cy);
    if (s === 'zap') {   // a crackling green lightning bolt
      ctx.rotate(Math.atan2(this.vy, this.vx)); setGlow(ctx, '#d8ff4a', 16);
      ctx.strokeStyle = '#f4ffb0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-16, 0);
      for (let k = 1; k <= 5; k++) ctx.lineTo(-16 + k * 6.4, (k % 2 ? -5 : 5) * (0.6 + Math.random() * 0.5)); ctx.stroke();
      ctx.strokeStyle = '#7ad84a'; ctx.lineWidth = 1.4; ctx.stroke(); clearGlow(ctx);
    } else if (s === 'soap') {   // a soap bubble
      ctx.fillStyle = 'rgba(200,235,255,0.35)'; Draw.circ(ctx, 0, 0, this.w / 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ringC(ctx, 0, 0, this.w / 2);
      ctx.strokeStyle = 'rgba(255,150,220,0.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, this.w / 2 - 3, 0.3, 1.6); ctx.stroke();
      ctx.fillStyle = '#ffffff'; Draw.circ(ctx, -this.w * 0.17, -this.w * 0.17, this.w * 0.1);
    } else if (s === 'drop') {   // a big water drop
      ctx.fillStyle = '#6ac0ff'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(9, 2, 7, 6); ctx.arc(0, 5, 7, 0, Math.PI); ctx.quadraticCurveTo(-9, 2, 0, -12); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; Draw.ell(ctx, -2.5, 3, 2, 3);
    } else if (s === 'book') {   // a heavy textbook
      ctx.rotate(this.t * 7); ctx.fillStyle = '#8a1a2a'; ctx.fillRect(-12, -9, 24, 18); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-10, 6, 21, 3); ctx.fillStyle = '#ffd23a'; ctx.fillRect(-6, -4, 12, 3); ctx.fillStyle = '#5a0a14'; ctx.fillRect(-12, -9, 3, 18);
    } else if (s === 'chalk') {
      ctx.rotate(Math.atan2(this.vy, this.vx) + this.t * 10); ctx.fillStyle = '#ffffff'; Draw.rr(ctx, -9, -3, 18, 6, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; for (let k = 1; k < 4; k++) Draw.circ(ctx, -9 - k * 5, Math.sin(k + this.t * 9) * 2, 2.2 - k * 0.4);
    } else if (s === 'cherry') {
      ctx.rotate(Math.sin(this.t * 5) * 0.3); ctx.strokeStyle = '#3a6a1a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(0, -12, 4, -12); ctx.moveTo(5, 0); ctx.quadraticCurveTo(4, -8, 4, -12); ctx.stroke();
      ctx.fillStyle = '#d8102a'; Draw.circ(ctx, -4, 2, 6); Draw.circ(ctx, 6, 3, 6); ctx.fillStyle = 'rgba(255,255,255,0.6)'; Draw.circ(ctx, -6, 0, 1.6); Draw.circ(ctx, 4, 1, 1.6);
    } else if (s === 'quill') {   // a feather pen
      ctx.rotate(Math.atan2(this.vy, this.vx)); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(0, -7, -14, -3); ctx.quadraticCurveTo(-4, 0, -14, 3); ctx.quadraticCurveTo(0, 7, 14, 0); ctx.fill();
      ctx.strokeStyle = '#8a8a9a'; ctx.lineWidth = 1; Draw.line(ctx, -14, 0, 14, 0); ctx.fillStyle = '#1a1a2a'; Draw.poly(ctx, [14, -1.5, 19, 0, 14, 1.5]);
    } else if (s === 'mail') {   // an envelope
      ctx.rotate(Math.sin(this.t * 8) * 0.3); ctx.fillStyle = '#ffffff'; ctx.fillRect(-11, -7, 22, 14); ctx.strokeStyle = '#d8202a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-11, -7); ctx.lineTo(0, 1); ctx.lineTo(11, -7); ctx.stroke();
      ctx.strokeStyle = '#2a6ad8'; ctx.lineWidth = 1; ctx.strokeRect(-11, -7, 22, 14);
    } else if (s === 'note2') {   // a music note
      ctx.rotate(Math.sin(this.t * 6) * 0.3); setGlow(ctx, '#c89aff', 10); ctx.fillStyle = '#e8d0ff'; Draw.ell(ctx, -3, 5, 5, 4, -0.4); ctx.fillRect(1, -9, 2.4, 14); Draw.poly(ctx, [3.4, -9, 10, -6, 10, -3, 3.4, -5]); clearGlow(ctx);
    } else if (s === 'record') {   // a spinning record
      ctx.rotate(this.t * 14); ctx.fillStyle = '#121216'; Draw.circ(ctx, 0, 0, 12); ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 1; for (const r of [5, 8, 10.5]) ringC(ctx, 0, 0, r); ctx.fillStyle = '#ff3aa0'; Draw.circ(ctx, 0, 0, 4); ctx.fillStyle = '#fff'; Draw.circ(ctx, 0, 0, 1);
    } else if (s === 'cash') {   // a stack of cash
      ctx.rotate(this.t * 6); ctx.fillStyle = '#3a9a3a'; ctx.fillRect(-12, -7, 24, 14); ctx.fillStyle = '#6ac86a'; ctx.fillRect(-10, -5, 20, 10); ctx.fillStyle = '#1e5a1e'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 0.5); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    } else if (s === 'pibroll') {   // Pibble rolling up into a fluffy ball
      ctx.rotate(this.rot || this.t * 10 * Math.sign(this.vx || 1)); ctx.fillStyle = '#e8d8cc'; Draw.circ(ctx, 0, 0, 23); ctx.fillStyle = '#fbf6f0'; Draw.circ(ctx, 0, 0, 21);
      ctx.fillStyle = '#ffc8d4'; Draw.ell(ctx, 0, 7, 12, 7); ctx.fillStyle = '#1a1218'; Draw.circ(ctx, -7, -6, 3.5); Draw.circ(ctx, 7, -6, 3.5); ctx.fillStyle = '#2a1a22'; Draw.ell(ctx, 0, 0, 3.5, 2.5);
    }
    ctx.restore();
  };
})();

// the Pibble locker screen
function openPibble() {
  const grid = document.getElementById('pibble-grid'); grid.innerHTML = '';
  const L = Save.data.levels || {};
  let done = 0; for (let i = 1; i <= PIBBLE_COUNT; i++) if (L['l' + (PIBBLE_FIRST + i - 1)]) done++;
  document.getElementById('pibble-story').textContent = done >= PIBBLE_COUNT ? PIBBLE_END : (PIBBLE_LEVELS[Math.min(done, PIBBLE_COUNT - 1)].story);
  for (let i = 1; i <= PIBBLE_COUNT; i++) {
    const n = PIBBLE_FIRST + i - 1, S = PIBBLE_LEVELS[i - 1], open = i === 1 || L['l' + (n - 1)] || Save.data.superCode, isDone = !!L['l' + n];
    const card = document.createElement('div'); card.className = 'pib-card' + (S.boss ? ' boss' : '') + (open ? '' : ' locked') + (isDone ? ' done' : '');
    card.innerHTML = `<div class="pib-num">${i}</div>` + (S.boss ? `<canvas width="96" height="80"></canvas><div class="pib-name">${S.name}</div>` : '<div class="pib-name parkour">HARD PARKOUR</div>') +
      (isDone ? '<div class="pib-star">&#9733;</div>' : '') + (open ? '' : '<div class="pib-lock">&#128274;</div>');
    if (open) card.onclick = () => { Sfx.play('click'); UI.show(null); Game.startLevel(n, true); UI.show(null); };
    grid.appendChild(card);
    if (S.boss) { try { const c = card.querySelector('canvas').getContext('2d'), B = new PIBBLE_BOSS_CLASSES[S.boss](0, 0, { x1: 0, x2: 9, floorY: 0, ceilY: 0 }); c.translate(48, 52); c.scale(0.9, 0.9); drawPibbleFace(c, B.look, 0, false); } catch (e) { /* decoration only */ } }
  }
  UI.show('pibble');
}

// PIBBLE SKINS: a skin for every Pibble boss (their real Pibble face). Bought with tokens in the shop.
var PIBBLE_SKIN_IDS = ['pibble', 'geeble', 'profpibble', 'washpibble', 'profwash', ...Object.keys(PIBBLE2)];
(function () {
  const perks = [['Belly washed: +10% speed', { speed: 1.1 }], ['Electric: faster slashes', { atkCd: 0.88 }], ['Smart: the Wisp Bolt recharges faster', { boltCd: 0.8 }], ['Honest: survives one hit per checkpoint', { shield: 1 }],
    ['Jumps higher', { jump: 1.08 }], ['+15% damage', { dmg: 1.15 }], ['Longer dash', { dash: 1.15 }], ['Monsters drop more tokens', { shardMul: 1.2 }]];
  PIBBLE_SKIN_IDS.forEach((id, i) => {
    const B = PIBBLE_BOSS_CLASSES[id]; let name = id, look = {};
    try { const b = new B(0, 0, { x1: 0, x2: 9, floorY: 0, ceilY: 0 }); name = b.name; look = b.look; } catch (e) {}
    const final = id === 'profwash' || id === 'pitbull', [perk, stats] = perks[i % perks.length];
    HEADS.push({ id: 'pb_' + id, set: 'pibbleskins', name: name.replace(/\b\w+/g, (w) => w[0] + w.slice(1).toLowerCase()), price: final ? 9000 : 4500, accent: look.green ? '#7ad84a' : look.fur || '#ffb8c8', perk: `A Pibble Escape boss. ${perk}`, stats, pibLook: look });
  });
  try { HEAD_SETS.splice(HEAD_SETS.findIndex((s) => s.id === 'sudie') + 1, 0, { id: 'pibbleskins', name: 'Pibble Skins' }); } catch (e) {}
})();
function drawPibbleSkin(ctx, id, t, flash) {
  const h = HEADS.find((x) => x.id === id); if (!h) return;
  ctx.save(); ctx.translate(-1, 6); ctx.scale(0.36, 0.36); drawPibbleFace(ctx, h.pibLook || {}, t, flash); ctx.restore();
}
