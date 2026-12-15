// CAMPAIGNS: a story you PLAY. Pick a campaign, watch the story scene, play the level, and the story keeps
// going level after level. Three campaigns: Hallow Heads (the main 111 levels), Sudie Spectacular, Pibble Escape.
// Your progress is your normal level progress, so "Continue" always takes you to the next level you haven't beaten.
const CAMPAIGN_ACTS = [   // the main game, in acts of 10 levels
  { from: 1, name: 'The Cursed Graveyard', intro: 'You wake up in a graveyard with no face, just a hollow mask. The gates are locked. Something is watching from the fog. The only way out is forward.', lines: ['The fog gets thicker. Keep moving.', 'Crows follow you from grave to grave.', 'Lanterns flicker on by themselves as you pass.'] },
  { from: 11, name: 'The Frozen Woods', intro: 'Past the graveyard, the trees are covered in ice. Your breath turns to frost. Somewhere a widow is weeping, and the snow is falling UP.', lines: ['The ice cracks under your feet.', 'Frozen spiders hang from the branches.', 'The cold whispers your name.'] },
  { from: 21, name: 'The Deep Below', intro: 'You fell through the ice into caves deeper than anyone has ever gone. Something huge is breathing down here.', lines: ['Stalactites drip in the dark.', 'Big footprints. Bigger than you.', 'A club scrapes stone in the distance.'] },
  { from: 31, name: 'The Clock Tower', intro: 'Ticking. Everywhere. You climb into a tower where every gear is alive and time moves wrong.', lines: ['The gears turn faster when you hurry.', 'A pendulum swings past your head.', 'TICK. TOCK. It knows you are here.'] },
  { from: 41, name: 'The Burning Cathedral', intro: 'The clock stopped and the floor dropped you into a cathedral on fire. Candles burn upside down. A saint with no face waits at the altar.', lines: ['Stained glass melts like candy.', 'The bells ring by themselves.', 'Fire follows your footsteps.'] },
  { from: 51, name: 'The Void', intro: 'Beyond the cathedral there is nothing. No ground, no sky. Just you, a few floating stones, and a crown in the dark.', lines: ['Stars blink out one by one.', 'The stones float a little farther apart.', 'The Void King is waiting at the bottom of everything.'] },
  { from: 61, name: 'The Long Climb', intro: 'The Void is gone. A crack of light far above. You start to climb, out of the dark and into a swamp full of poison bubbles.', lines: ['The bog gurgles and pops.', 'Something old stirs in the mud.', 'You can smell the Hag\'s brew from here.'] },
  { from: 71, name: 'The Carnival', intro: 'Carnival music plays in the middle of nowhere. The tents are striped, the rides are rusty, and somebody is laughing. A LOT.', lines: ['The carousel spins with no one on it.', 'Balloons float toward you... then pop.', 'HA HA HA. The laughing gets closer.'] },
  { from: 81, name: 'The Blood Moon', intro: 'The tents fold into darkness and the moon turns red. The ground below you becomes a giant chessboard.', lines: ['Pawns march in the moonlight.', 'The knights move in L shapes. Watch out.', 'The King is waiting for checkmate.'] },
  { from: 91, name: 'The War Fog', intro: 'Past the board, an old battlefield. Thick fog. Rusted metal. And the rumble of something heavy with nobody inside.', lines: ['Shells whistle overhead.', 'Treads in the mud. Fresh ones.', 'A red light glows in the fog.'] },
  { from: 101, name: 'The Lightless Land', intro: 'The sun came up... and then something ATE it. Every light in the world is gone. Only your mask still glows.', lines: ['You can barely see your own hands.', 'Something swallows the lanterns as you pass.', 'The Light Eater is hungry.'] },
  { from: 111, name: 'The Haunted Mansion', intro: 'The lights are back. Ahead, a huge mansion with a ghost butler at the door. "The master will see you now..."', lines: ['The halls go on forever.'] },
];
const SUDIE_INTRO = [
  'The bell rings and the doors of SUDIE slam shut behind you. Your friends are acting strange today. Get through the first hallway!',
  'Bass is shaking the lockers. BABY PHONK is in the gym, iPads spinning around him. He wants a battle.',
  'Comic pages and broken pencils are everywhere. Someone was here first. You hear a dog bark... then a cat?',
  'BEN is waiting with Rosie, Ralph and MJ, and a microphone. This is going to be loud.',
  'Takis dust covers the floor. It is spicy in the air. A giant orange shadow moves behind the door ahead.',
  'SILAS swings a GIANT Taki sword and Emmas come running. Hold your ground!',
  'The gym doors are open and baseballs roll across the floor. Somebody has been training.',
  'OLIVER. The boxer. The pitcher. Fastballs so fast they whistle. Good luck.',
  'Pink sticky notes on every locker: "go away", "lol", "you\'re annoying". You know who wrote them.',
  'LUCY: taps, love bombs, pencil whacks. The most ANNOYING fight of your life.',
  'The playground is empty and the swings move by themselves. Cardboard boxes are stacked by the next door.',
  'CALVIN has boxes full of kindergarten insults. "POOPY HEAD!" Slash them before they hit you!',
  'This hallway is SO quiet. Too quiet. Then: a scream so loud the windows rattle.',
  'BESOO screams, and then he MOGS. Jump the shockwaves and dodge the mog beam.',
  'Taki bags everywhere and the hallway smells SPICY. Somebody is snacking hard.',
  'BENI throws Takis, makes it rain Takis, and ROLLS at you like a bowling ball. Jump!',
  'The library is silent. Chess boards everywhere, and the Chromebook cart is EMPTY.',
  'NOAH throws chess pieces and Chromebooks. Slash them before they hit you!',
  'Pink hearts are taped to every locker. Somebody in this hallway has SERIOUS rizz.',
  'JAMES throws CAROLINE (BOOM, CAROLINE!) and rizzes you up. Dodge the pink hearts or you go slow!',
  'BOOM. BOOM. Footsteps as big as cars. The last hallway is cracked from end to end.',
  'JEFFERY. As tall as a skyscraper. Watch his shadow: that is where he stomps. This is the final boss.',
];
const SUDIE_FINALE = 'Jeffery sits down and the whole school shakes as he laughs. Every friend you fought comes out to cheer. You don\'t just go to Sudie anymore. You RUN Sudie.';

const Campaign = {
  modes: {
    main: { name: 'Hallow Heads', first: 1, get count() { let c = 0; while (LEVELS[c + 1]) c++; return Math.min(c, PLANNED_LEVELS); }, cls: 'camp-main' },
    sudie: { name: 'Sudie Spectacular', first: SUDIE_FIRST, count: SUDIE_COUNT, cls: 'camp-sudie' },
    pibble: { name: 'Pibble Escape', first: PIBBLE_FIRST, count: PIBBLE_COUNT, cls: 'camp-pibble' },
    heist: { name: 'Palm Bay Heist', first: HEIST_FIRST, count: HEIST_COUNT, cls: 'camp-heist' },
  },
  active: null,
  // the next chapter you haven't beaten (1-based), or count+1 when it's all done
  nextChapter(mode) { const M = this.modes[mode], L = Save.data.levels || {}; for (let i = 1; i <= M.count; i++) if (!L['l' + (M.first + i - 1)]) return i; return M.count + 1; },
  open() {
    const box = document.getElementById('camp-list'); box.innerHTML = '';
    for (const [id, M] of Object.entries(this.modes)) {
      const nx = this.nextChapter(id), done = nx > M.count, pct = Math.round(((nx - 1) / M.count) * 100);
      const b = document.createElement('button'); b.className = 'camp-card ' + M.cls;
      b.innerHTML = `<b>${M.name}</b><span>${done ? 'Campaign COMPLETE!' : nx === 1 ? `${M.count} chapters · Start the story` : `Chapter ${nx} of ${M.count}`}</span><i style="width:${pct}%"></i><em>${done ? 'Watch the ending' : nx === 1 ? 'Start' : 'Continue'}</em>`;
      b.addEventListener('click', () => { Sfx.play('click'); if (nx > M.count) this.scene(id, nx); else this.play(id, nx); });
      box.appendChild(b);
    }
    UI.show('campaign');
  },
  // the story for chapter i of a campaign
  text(mode, i) {
    const M = this.modes[mode], n = M.first + i - 1;
    if (mode === 'sudie') { const S = SUDIE_LEVELS[i - 1]; return { title: S.boss ? `${S.name}${S.title ? ': ' + S.title : ''}` : `Hallway ${i}`, text: SUDIE_INTRO[i - 1], boss: S.boss }; }
    if (mode === 'heist') { const S = HEIST_LEVELS[i - 1]; return { title: S.boss ? `${S.name}: ${S.title}` : `Palm Bay, part ${i}`, text: S.story, boss: S.boss }; }
    if (mode === 'pibble') { const S = PIBBLE_LEVELS[i - 1]; return { title: S.boss ? `${S.name}: ${S.title}` : `The Escape, part ${i}`, text: S.story, boss: S.boss, pibble: true }; }
    let act = CAMPAIGN_ACTS[0]; for (const a of CAMPAIGN_ACTS) if (n >= a.from) act = a;
    const B = BOSSES[n];
    if (B) return { title: `${act.name}: ${B.name}`, text: B.sign, boss: B.chess ? null : B.id };
    if (n === act.from) return { title: act.name, text: act.intro };
    return { title: levelName(n) || act.name, text: act.lines[(n - act.from) % act.lines.length] };
  },
  scene(mode, i) {
    const M = this.modes[mode], el = (id) => document.getElementById(id);
    this.active = mode;
    const card = el('screen-scene'); card.className = 'screen panel ' + M.cls;
    const play = el('scene-play');
    if (i > M.count) {   // the ending
      el('scene-chapter').textContent = `${M.name}: THE END`;
      el('scene-title').textContent = 'You did it!';
      el('scene-text').textContent = mode === 'sudie' ? SUDIE_FINALE : mode === 'pibble' ? PIBBLE_END : mode === 'heist' ? HEIST_END : 'The ghost butler bows. "The master is... impressed." The mansion doors open onto a sunrise. Your hollow mask finally feels like YOUR face. (More chapters coming soon!)';
      play.textContent = 'Replay from Chapter 1'; play.onclick = () => { Sfx.play('click'); this.scene(mode, 1); };
      this.art(null); UI.show('scene'); return;
    }
    const T = this.text(mode, i);
    el('scene-chapter').textContent = `${M.name} · Chapter ${i} of ${M.count}`;
    el('scene-title').textContent = T.title; el('scene-text').textContent = T.text;
    play.textContent = T.boss ? 'FIGHT!' : 'Play';
    play.onclick = () => { Sfx.play('click'); this.play(mode, i); };
    this.art(T); UI.show('scene');
  },
  art(T) {   // the boss's face on the story card
    const cv = document.getElementById('scene-art'), c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
    cv.style.display = T && T.boss ? '' : 'none'; if (!T || !T.boss) return;
    try {
      if (T.pibble) { const B = new PIBBLE_BOSS_CLASSES[T.boss](0, 0, { x1: 0, x2: 9, floorY: 0, ceilY: 0 }); c.save(); c.translate(70, 80); c.scale(1.5, 1.5); drawPibbleFace(c, B.look, 0, false); c.restore(); return; }
      const A = { x1: 0, x2: 2000, floorY: 400, ceilY: 0 }, B = new (bossClass(T.boss))(0, 0, A); B.state = 'idle'; B.facing = 1; B.x = 0; B.y = 200 - B.h; B.lineT = 0;
      const k = 2.6 * 128 / B.h; c.save(); c.translate(70, 84); c.scale(k, k); c.translate(-(B.x + B.w / 2), -(B.y + B.h - 124 * B.h / 128)); B.draw(c, 0); c.restore();
    } catch (e) { cv.style.display = 'none'; }
  },
  play(mode, i) { const M = this.modes[mode]; this.active = mode; UI.show(null); Game.startLevel(M.first + i - 1, true); UI.show(null); },
  // after a win: in a campaign, the Next button goes to the next story scene
  victory() {
    const nb = document.getElementById('btn-next'); if (!this.active) return;
    const M = this.modes[this.active], i = Game.levelNum - M.first + 1;
    if (i < 1 || i > M.count) { this.active = null; return; }
    nb.disabled = false; nb.classList.remove('hidden');
    nb.textContent = i >= M.count ? 'The Ending' : 'Continue Story ▶';
  },
  next() { const M = this.modes[this.active], i = Game.levelNum - M.first + 1; if (i + 1 > M.count) this.scene(this.active, i + 1); else this.play(this.active, i + 1); },
};
