// THE JUKEBOX: 10 brand-new original songs. Every mode gets its own song in the levels (not just the boss fights),
// and you can pick your favorite song to play everywhere. Songs are written as notes: "A4" = the A above middle C, "." = rest.
function tuneNotes(str) {
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  return str.trim().split(/\s+/).map((x) => { if (x === '.') return null; const m = /^([A-G])([#b]?)(\d)$/.exec(x); return m ? 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : null; });
}
const T_ = tuneNotes;
var TUNES = {
  graveyard: { title: 'Graveyard Groove', icon: '💀', blurb: 'Spooky but bouncy. The main levels.', bpm: 118, drums: 'rock', bassType: 'sawtooth', leadType: 'square',
    bass: T_('A2 . A2 A2 C3 . C3 . G2 . G2 G2 E2 . E2 .'),
    lead: T_('A4 . C5 . E5 . D5 C5 B4 . G4 . E4 . . . A4 . C5 . E5 . G5 . F5 E5 D5 . E5 . . .'),
    chords: [T_('A3 C4 E4'), T_('G3 B3 D4')] },
  school: { title: 'Hallway Hustle', icon: '🏫', blurb: 'Bright and fast. Sudie Season 1.', bpm: 140, drums: 'dance', leadType: 'square', bassType: 'square', bassVol: 0.09,
    bass: T_('C3 . C3 . A2 . A2 . F2 . F2 . G2 . G2 .'),
    lead: T_('E5 . G5 . C6 . G5 . A5 . F5 . C5 . D5 . E5 . G5 . E5 . D5 . C5 . . . D5 . E5 .'),
    chords: [T_('C4 E4 G4'), T_('A3 C4 E4'), T_('F3 A3 C4'), T_('G3 B3 D4')] },
  midnight: { title: 'Midnight Halls', icon: '🌙', blurb: 'Creepy and slow, with echo. Sudie Season 2.', bpm: 96, drums: 'trap', leadType: 'triangle', leadVol: 0.08, echo: true, bassType: 'sine', bassVol: 0.22,
    bass: T_('E2 . . . E2 . . . C2 . . . D2 . . .'),
    lead: T_('B4 . . G4 . . E4 . F#4 . G4 . . . . . B4 . . C5 . . B4 . A4 . G4 . F#4 . . .'),
    chords: [T_('E3 G3 B3'), T_('C3 E3 G3'), T_('D3 F#3 A3'), T_('B2 D#3 F#3')], padType: 'sine', padVol: 0.03 },
  pibble: { title: 'Pibble Bounce', icon: '🐶', blurb: 'Silly, happy and bouncy. Pibble Escape.', bpm: 152, drums: 'dance', leadType: 'square', leadVol: 0.05, bassType: 'triangle', bassVol: 0.2,
    bass: T_('F2 . C3 . F2 . C3 . Bb2 . F3 . C3 . G3 .'),
    lead: T_('A5 . F5 . C5 . F5 A5 G5 . E5 . C5 . . . Bb5 . A5 . G5 . F5 . E5 . G5 . F5 . . .'),
    chords: [T_('F4 A4 C5'), T_('Bb3 D4 F4'), T_('C4 E4 G4'), T_('F4 A4 C5')] },
  neon: { title: 'Neon Nights', icon: '🌴', blurb: 'Retro synthwave for the neon city. Palm Bay.', bpm: 108, drums: 'dance', leadType: 'sawtooth', leadVol: 0.045, echo: true, bassType: 'sawtooth', bassVol: 0.12,
    bass: T_('A2 A2 A3 A2 A2 A2 A3 A2 F2 F2 F3 F2 F2 F2 F3 F2 C3 C3 C4 C3 C3 C3 C4 C3 G2 G2 G3 G2 G2 G2 G3 G2'),
    lead: T_('E5 . . . A5 . G5 . E5 . . . . . D5 . C5 . . . E5 . D5 . C5 . . . G4 . . .'),
    chords: [T_('A3 C4 E4'), T_('F3 A3 C4'), T_('C4 E4 G4'), T_('G3 B3 D4')], padType: 'sawtooth', padVol: 0.018 },
  chill: { title: 'Chill Mode', icon: '😌', blurb: 'Slow and calm lo-fi. Nice for hard parkour.', bpm: 78, drums: 'chill', leadType: 'triangle', leadVol: 0.07, echo: true, bassType: 'sine', bassVol: 0.2, leadLen: 1.6,
    bass: T_('D2 . . . . . . . G2 . . . . . . . C2 . . . . . . . F2 . . . . . . .'),
    lead: T_('F4 . A4 . C5 . . . B4 . . A4 . . G4 . E4 . G4 . . . C5 . A4 . . . . . . .'),
    chords: [T_('D3 F3 A3 C4'), T_('G3 B3 D4 F4'), T_('C3 E3 G3 B3'), T_('F3 A3 C4 E4')], padType: 'sine', padVol: 0.035 },
  storm: { title: 'Storm Rider', icon: '⚡', blurb: 'Loud and fast. The later main worlds.', bpm: 162, drums: 'rock', leadType: 'sawtooth', leadVol: 0.04, bassType: 'square', bassVol: 0.1,
    bass: T_('D2 D2 D3 D2 D2 D2 D3 D2 Bb1 Bb1 Bb2 Bb1 C2 C2 C3 C2'),
    lead: T_('D5 . F5 . A5 . F5 . G5 . F5 . E5 . C5 . D5 . F5 . A5 . D6 . C6 . A5 . F5 . . .'),
    chords: [T_('D3 F3 A3'), T_('Bb2 D3 F3')] },
  throne: { title: 'The Hollow Throne', icon: '👑', blurb: 'An EPIC march. The final world.', bpm: 92, drums: 'march', leadType: 'square', leadVol: 0.05, bassType: 'sawtooth', bassVol: 0.17, leadLen: 1.4,
    bass: T_('C2 . . . C2 . . . Ab1 . . . Bb1 . . .'),
    lead: T_('G4 . . . C5 . . . Eb5 . D5 . C5 . . . Ab4 . . . C5 . . . Bb4 . Ab4 . G4 . . .'),
    chords: [T_('C3 Eb3 G3'), T_('Ab2 C3 Eb3'), T_('Bb2 D3 F3'), T_('G2 B2 D3')], padType: 'sawtooth', padVol: 0.02 },
  hype: { title: 'Speedrun Hype', icon: '🏃', blurb: 'SUPER fast. For going as fast as you can.', bpm: 176, drums: 'dance', leadType: 'square', leadVol: 0.045, bassType: 'sawtooth', bassVol: 0.11,
    bass: T_('E2 E3 E2 E3 E2 E3 E2 E3 C2 C3 C2 C3 D2 D3 D2 D3'),
    lead: T_('B4 E5 G5 B5 A5 G5 E5 . G5 . A5 . B5 . . . C6 B5 A5 G5 A5 . F#5 . G5 . E5 . . . . .'),
    chords: [T_('E3 G3 B3'), T_('C3 E3 G3')] },
  rush: { title: 'Boss Rush Mayhem', icon: '🔥', blurb: 'Heavy and scary. Boss Rush and Boss Mania.', bpm: 148, drums: 'trap', leadType: 'sawtooth', leadVol: 0.04, bassType: 'sawtooth', bassVol: 0.18,
    bass: T_('A1 . A1 . A1 A2 . A1 F1 . F1 . E1 . E2 .'),
    lead: T_('A4 . C5 . E5 . F5 . E5 . C5 . G#4 . . . A4 . C5 . E5 . A5 . G#5 . F5 . E5 . . .'),
    chords: [T_('A2 C3 E3'), T_('F2 A2 C3'), T_('E2 G#2 B2')] },
};
var Jukebox = {
  st() { const d = Save.data; if (!d.juke || typeof d.juke !== 'object') d.juke = { level: true, pick: 'auto', boss: false }; return d.juke; },
  auto(def) {
    if (!def) return 'graveyard';
    if (def.rush || (def.arena && def.arena.mania)) return 'rush';
    if (def.sudie2) return def.snow ? 'pibble' : def.trip ? 'school' : 'midnight'; if (def.sudie) return 'school'; if (def.pibble) return 'pibble'; if (def.heist) return 'neon'; if (def.camp) return def.camp.song;
    const n = def.number || 1; return n > 130 ? 'throne' : n > 60 ? 'storm' : 'graveyard';
  },
  song(def) { const S = this.st(); return S.pick !== 'auto' && TUNES[S.pick] ? S.pick : this.auto(def); },
  preview: null,
  menuSong() {   // music keeps playing on the menus (your picked song, or the main theme)
    try { const S = this.st(); if (!S.level || (Game.world && Game.state !== 'menu')) return; const id = S.pick !== 'auto' && TUNES[S.pick] ? S.pick : (Sfx.musicName && TUNES[Sfx.musicName] ? Sfx.musicName : 'graveyard'); if (Sfx.musicName !== id) { Sfx.stopMusic(); setTimeout(() => Sfx.startMusic(id), 80); } } catch (e) {}
  },
  open() {
    let el = document.getElementById('juke-pop');
    if (!el) { el = document.createElement('div'); el.id = 'juke-pop'; el.className = 'pets-pop'; document.body.appendChild(el); }
    const S = this.st();
    el.innerHTML = `<div class="pets-card juke-card"><h2>🎵 JUKEBOX</h2><p class="sub">10 new songs! Every mode has its own song now. Tap ▶ to listen, then pick the song you like playing to.</p>
      <div class="juke-opts"><button class="j-level">${S.level ? '✅' : '⬜'} Music in levels</button><button class="j-boss">${S.boss ? '✅' : '⬜'} My song in boss fights too</button><button class="j-auto ${S.pick === 'auto' ? 'on' : ''}">🎲 Auto (each mode has its own song)</button></div>
      <div class="juke-grid"></div><button class="pets-close">Close</button></div>`;
    const grid = el.querySelector('.juke-grid');
    for (const [id, T] of Object.entries(TUNES)) {
      const card = document.createElement('div'); card.className = 'juke-song' + (S.pick === id ? ' on' : '');
      card.innerHTML = `<span class="j-ico">${T.icon}</span><div><b>${T.title}</b><small>${T.blurb} · ${T.bpm} BPM</small></div>`;
      const pl = document.createElement('button'); pl.textContent = Sfx.musicName === id ? '■' : '▶'; pl.className = 'j-play';
      pl.onclick = () => { const on = Sfx.musicName === id; Sfx.stopMusic(); if (!on) setTimeout(() => Sfx.startMusic(id), 60); setTimeout(() => this.open(), 120); };
      const pk = document.createElement('button'); pk.textContent = S.pick === id ? 'Picked ✓' : 'Pick'; pk.className = 'j-pick';
      pk.onclick = () => { Sfx.play('click'); S.pick = id; Save.write(); this.open(); };
      card.appendChild(pl); card.appendChild(pk); grid.appendChild(card);
    }
    el.querySelector('.j-level').onclick = () => { S.level = !S.level; Save.write(); this.open(); };
    el.querySelector('.j-boss').onclick = () => { S.boss = !S.boss; Save.write(); this.open(); };
    el.querySelector('.j-auto').onclick = () => { S.pick = 'auto'; Save.write(); this.open(); };
    el.querySelector('.pets-close').onclick = () => { Sfx.play('click'); el.remove(); if (!Game.world) this.menuSong(); };
  },
};
// music in the levels (not just boss fights), and your picked song in boss fights if you want
(function () {
  const sl = Game.startLevel;
  Game.startLevel = function () {
    const r = sl.apply(this, arguments);
    try { if (!this.mp && Jukebox.st().level && this.def && !this.bossStarted) { const s = Jukebox.song(this.def); if (Sfx.musicName !== s) { Sfx.stopMusic(); Sfx.startMusic(s); } } } catch (e) {}
    return r;
  };
  const sm = Sfx.startMusic;
  Sfx.startMusic = function (name) {
    try { const S = Jukebox.st(); if (S.boss && S.pick !== 'auto' && TUNES[S.pick] && !TUNES[name] && typeof Game !== 'undefined' && Game.world) name = S.pick; } catch (e) {}
    return sm.call(this, name);
  };
  // back to the menu: the menu music starts again
  const ex = Game.exitToLevels;
  Game.exitToLevels = function () { const r = ex.apply(this, arguments); setTimeout(() => { if (!Game.world || Game.state === 'menu') Jukebox.menuSong(); }, 1700); return r; };
  // the first tap anywhere starts the menu music (browsers only allow sound after a tap)
  const first = () => { document.removeEventListener('pointerdown', first, true); setTimeout(() => { try { Sfx.init(); } catch (e) {} if (!Game.world) Jukebox.menuSong(); }, 300); };
  document.addEventListener('pointerdown', first, true);
  // after a boss is beaten, the level song comes back
  const bd = Game.onBossDefeated;
  Game.onBossDefeated = function () {
    const r = bd.apply(this, arguments);
    try { if (this.bossDefeated && !this.mp && Jukebox.st().level) { const s = Jukebox.song(this.def); setTimeout(() => { if (Game.world && Game.bossDefeated && !Sfx.musicName) Sfx.startMusic(s); }, 2600); } } catch (e) {}
    return r;
  };
})();

// the Jukebox button on the menu (hooked up here: the game code is scrambled)
(function () { const b = document.querySelector('.juke-btn'); if (b) b.addEventListener('click', (e) => { e.preventDefault(); try { Sfx.init(); Sfx.play('click'); } catch (x) {} Jukebox.open(); }); })();
