// Tiny synthesized sound effects using the Web Audio API (no audio files needed).
const Sfx = (() => {
  let ctx = null, master = null, muted = false;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
      setTimeout(() => { for (const n in SONGS) loadSong(n); }, 800);   // get the boss songs ready ahead of time
    } catch (e) { ctx = null; }
  }

  function tone(freq, dur, type = 'square', vol = 0.3, slide = 0, delay = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  let noiseBuf = null;
  function noise(dur, vol = 0.3, freq = 1200, delay = 0) {
    if (!ctx || muted) return;
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.05);
  }

  // A goat scream: a buzzy voice with fast wobble (vibrato) and shaky volume (tremolo), filtered to sound
  // like a throat, that cracks and drops at the end. "MEEEEH-eh-eh!"
  let lastGoat = 0;
  function goat() {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    if (now - lastGoat < 0.25) return; // don't stack a dozen goats at once
    lastGoat = now;
    const dur = 0.75 + Math.random() * 0.25, base = 430 + Math.random() * 120;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(base, now);
    o.frequency.linearRampToValueAtTime(base * 1.35, now + 0.12);        // rises into the scream
    o.frequency.setValueAtTime(base * 1.3, now + dur * 0.7);
    o.frequency.exponentialRampToValueAtTime(base * 0.75, now + dur);    // cracks down at the end
    const vib = ctx.createOscillator(); vib.frequency.value = 17; const vibAmt = ctx.createGain(); vibAmt.gain.value = base * 0.09;
    vib.connect(vibAmt); vibAmt.connect(o.frequency);                    // the wobbly "eh-eh-eh"
    const trem = ctx.createOscillator(); trem.frequency.value = 11; const tremAmt = ctx.createGain(); tremAmt.gain.value = 0.35;
    const amp = ctx.createGain(); amp.gain.value = 0.6;
    trem.connect(tremAmt); tremAmt.connect(amp.gain);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 1100; f1.Q.value = 1.6;   // throat
    const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2600; f2.gain.value = 8; // nasal buzz
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now); env.gain.exponentialRampToValueAtTime(0.5, now + 0.04);
    env.gain.setValueAtTime(0.5, now + dur * 0.75); env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(f1); f1.connect(f2); f2.connect(amp); amp.connect(env); env.connect(master);
    for (const n of [o, vib, trem]) { n.start(now); n.stop(now + dur + 0.05); }
  }

  const lib = {
    jump() { tone(220, 0.14, 'triangle', 0.18, 380); noise(0.05, 0.08, 2500); },
    djump() { tone(330, 0.16, 'triangle', 0.16, 500); noise(0.12, 0.1, 4000); },
    scream() { goat(); },
    honk() { tone(330, 0.18, 'square', 0.18, -40); tone(415, 0.18, 'square', 0.12, -40, 0.02); },
    giggle() { [620, 700, 560, 680, 520].forEach((f, i) => tone(f, 0.08, 'triangle', 0.12, 80, i * 0.07)); },
    shot() { noise(0.06, 0.28, 2200); tone(160, 0.06, 'square', 0.12, -80); },
    aim() { tone(1800, 0.12, 'sine', 0.05, 0); },
    checkmate_tick() { tone(880, 0.12, 'triangle', 0.15); tone(660, 0.18, 'triangle', 0.12, 0, 0.1); },
    whistle() { tone(1400, 0.75, 'sine', 0.08, -900); },
    boom() { noise(0.7, 0.45, 160); tone(60, 0.6, 'square', 0.25, -30); noise(0.3, 0.2, 900); },
    farshot() { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) noise(0.05, 0.05, 1600, i * 0.11); },
    farboom() { noise(0.9, 0.12, 120); tone(50, 0.7, 'sine', 0.08, -20); },
    gobble() { [520, 680, 500, 700, 480].forEach((f, i) => tone(f, 0.07, 'square', 0.06, -120, i * 0.06)); },
    sad() { tone(440, 0.25, 'sine', 0.1, -120); tone(330, 0.35, 'sine', 0.08, -90, 0.2); },
    splat() { noise(0.18, 0.25, 600); tone(200, 0.12, 'sine', 0.12, -120); },
    beep() { tone(1600, 0.05, 'square', 0.05); },
    geyser() { noise(0.6, 0.25, 500); tone(120, 0.4, 'sawtooth', 0.08, 200); },
    rumble() { noise(0.4, 0.18, 180); },
    crash() { noise(0.35, 0.35, 260); tone(70, 0.3, 'square', 0.2, -30); },
    spin() { noise(0.25, 0.3, 2800); tone(500, 0.25, 'sine', 0.08, 600); },
    step() { noise(0.035, 0.07, 700 + Math.random() * 400); },
    pad() { tone(180, 0.35, 'sine', 0.3, 700); tone(360, 0.25, 'triangle', 0.12, 500, 0.03); },
    crumble() { noise(0.4, 0.3, 350); tone(90, 0.3, 'square', 0.12, -30); },
    checkpoint() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, 0, i * 0.08)); noise(0.3, 0.05, 6000, 0.1); },
    walljump() { tone(320, 0.1, 'square', 0.12, 300); noise(0.06, 0.15, 2000); },
    swing() { noise(0.1, 0.25, 3600); tone(900, 0.06, 'sine', 0.05, -500); },
    hit() { tone(170, 0.1, 'square', 0.25, -100); noise(0.07, 0.3, 900); },
    kill() { tone(400, 0.08, 'triangle', 0.25, -250); noise(0.15, 0.3, 600); },
    bump() { tone(200, 0.15, 'square', 0.15, -80); noise(0.08, 0.2, 700); },
    hurt() { tone(240, 0.35, 'sawtooth', 0.28, -190); noise(0.2, 0.25, 500); },
    shard() { tone(1320, 0.07, 'sine', 0.1); tone(1760, 0.1, 'sine', 0.07, 0, 0.04); },
    bigshard() { [880, 1108, 1320, 1760].forEach((f, i) => tone(f, 0.18, 'sine', 0.12, 0, i * 0.05)); },
    skitter() { noise(0.05, 0.08, 4500); },
    dash() { noise(0.16, 0.22, 1400); tone(180, 0.12, 'sine', 0.12, 200); },
    pogo() { tone(520, 0.09, 'square', 0.15, 400); },
    heal() { tone(440, 0.15, 'sine', 0.2, 0); tone(660, 0.2, 'sine', 0.2, 0, 0.12); tone(880, 0.3, 'sine', 0.2, 0, 0.24); },
    focus() { tone(220, 0.5, 'sine', 0.1, 220); },
    bench() { tone(523, 0.2, 'triangle', 0.2); tone(659, 0.2, 'triangle', 0.2, 0, 0.15); tone(784, 0.4, 'triangle', 0.2, 0, 0.3); },
    roar() { tone(90, 0.7, 'sawtooth', 0.35, -40); noise(0.7, 0.3, 300); },
    slam() { tone(70, 0.4, 'square', 0.35, -30); noise(0.35, 0.45, 200); },
    spit() { tone(300, 0.08, 'square', 0.15, -150); },
    gate() { tone(110, 0.5, 'square', 0.25, -40); noise(0.5, 0.3, 250); },
    bark() { tone(640, 0.09, 'square', 0.22, -330); noise(0.08, 0.2, 1400); tone(560, 0.11, 'square', 0.2, -300, 0.14); noise(0.09, 0.18, 1300, 0.14); },
    growl() { tone(105, 0.5, 'sawtooth', 0.12, 25); noise(0.45, 0.08, 380); },
    bolt() { tone(700, 0.25, 'sine', 0.2, -400); noise(0.2, 0.15, 2500); },
    die() { tone(300, 1.0, 'sawtooth', 0.25, -260); },
    victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.2, 0, i * 0.15)); },
    buy() { tone(784, 0.1, 'triangle', 0.2); tone(1046, 0.25, 'triangle', 0.2, 0, 0.1); },
    click() { tone(600, 0.04, 'square', 0.08); },
    deny() { tone(150, 0.15, 'square', 0.15); },
  };

  // ---------- music (boss fights only) ----------
  // A looping spooky theme built from a minor bass line, an organ arpeggio and a heartbeat drum.
  let music = null;
  function startMusic(name) {
    if (!ctx || music) return;
    const bus = ctx.createGain(); bus.gain.value = muted ? 0 : 0.5; bus.connect(master);
    if (SONGS[name]) {   // a boss with his own song (Baby Phonk, Ben)
      if (songBuf[name]) { playSong(name, bus); return; }
      loadSong(name);                                                // not ready yet: play backup music, and swap to the song once it loads
      if (name === 'chad') startChadSynth(bus); else { bus.disconnect(); startMusic('boss'); }
      music.name = name; music.wantSong = true;
      return;
    }
    if (typeof TUNES !== 'undefined' && TUNES[name]) { startTune(TUNES[name], bus, name); return; }   // the Jukebox songs (music.js)
    const bpm = 138, beat = 60 / bpm;
    const bass = [45, 45, 48, 45, 44, 44, 47, 44];          // A, C, G# (harmonic minor)
    const arp = [57, 60, 64, 63, 57, 60, 65, 64, 56, 59, 64, 62, 56, 59, 62, 65];
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    let next = ctx.currentTime + 0.1, step = 0;
    const note = (f, t, d, type, v) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05);
    };
    const kick = (t) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.25);
    };
    const timer = setInterval(() => {
      while (next < ctx.currentTime + 0.3) {
        const half = beat / 2;
        if (step % 4 === 0) note(mtof(bass[(step / 4) % bass.length] - 12), next, beat * 1.9, 'sawtooth', 0.16);
        note(mtof(arp[step % arp.length]), next, half * 0.9, 'square', 0.05);
        if (step % 8 === 0 || step % 8 === 1) kick(next);
        if (step % 32 === 28) noise(0.5, 0.12, 300, next - ctx.currentTime);
        next += half; step++;
      }
    }, 50);
    music = { bus, timer, name };
  }
  // EDIT GOD's theme: an original BRAZILIAN PHONK track: a distorted cowbell melody, a booming 808,
  // a funk drum beat with claps and fast hi-hats.
  // BOSS SONGS: real music files, played through the game's own sound system (works on iPads/phones once you've tapped once)
  const SONGS = { chad: 'music/edit-god-phonk.mp3', ben: 'music/ben-theme-v6.mp3' };   // chad = Baby Phonk ("Giga Chad Phonk x Slap House" by vineemusic, Pixabay); ben = Oliver's own recording
  const songBuf = {}, songLoading = {};
  function loadSong(name) {
    if (songBuf[name] || songLoading[name] || !ctx || !SONGS[name]) return;
    songLoading[name] = fetch((location.pathname.includes('/_src/') ? '../' : '') + SONGS[name]).then((r) => r.arrayBuffer())
      .then((data) => new Promise((ok, bad) => ctx.decodeAudioData(data, ok, bad)))
      .then((buf) => {
        songBuf[name] = buf;
        if (music && music.name === name && music.wantSong) {      // the fight already started: swap to the real song now
          clearInterval(music.timer); const old = music.bus; old.gain.setTargetAtTime(0, ctx.currentTime, 0.1); setTimeout(() => old.disconnect(), 600);
          music = null; const bus = ctx.createGain(); bus.gain.value = muted ? 0 : 0.5; bus.connect(master); playSong(name, bus);
        }
      })
      .catch(() => { songLoading[name] = null; });
  }
  function playSong(name, bus) {
    const src = ctx.createBufferSource(); src.buffer = songBuf[name]; src.loop = true;
    const g = ctx.createGain(); g.gain.value = 2.2; src.connect(g); g.connect(bus); src.start();
    music = { bus, timer: null, name, src };
  }
  function startChadSynth(bus) {
    const bpm = 128, s16 = 60 / bpm / 4, mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const drive = ctx.createWaveShaper(), curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(x * 4); }
    drive.curve = curve; const dg = ctx.createGain(); dg.gain.value = 0.55; drive.connect(dg); dg.connect(bus);   // distortion for the 808 + cowbell
    const bell = [69, 0, 72, 0, 69, 0, 71, 0, 72, 0, 74, 0, 72, 0, 71, 0, 69, 0, 72, 0, 76, 0, 74, 0, 72, 0, 71, 0, 69, 0, 67, 0];
    const roots = [33, 33, 29, 31];   // A, A, F, G (deep 808 notes)
    let next = ctx.currentTime + 0.1, step = 0;
    const cowbell = (m, t) => {   // two square waves a fifth-ish apart, quick decay
      for (const r of [1, 1.48]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = mtof(m) * r;
        g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g); g.connect(drive); o.start(t); o.stop(t + 0.2); }
    };
    const bass808 = (m, t, d) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(mtof(m) * 1.6, t); o.frequency.exponentialRampToValueAtTime(mtof(m), t + 0.06);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(drive); o.start(t); o.stop(t + d + 0.05); };
    const kick = (t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.22); };
    const timer = setInterval(() => {
      while (next < ctx.currentTime + 0.3) {
        const st = step % 16, bar = Math.floor(step / 16) % 4, d = next - ctx.currentTime;
        if (step >= 16) { const m = bell[step % 32]; if (m) cowbell(m, next); }                     // cowbell comes in after 1 bar
        if (st === 0 || st === 10) bass808(roots[bar], next, st === 0 ? s16 * 9 : s16 * 5.5);
        if ([0, 3, 7, 10, 14].includes(st)) kick(next);
        if (st === 4 || st === 12) { noise(0.16, 0.32, 1500, d); noise(0.1, 0.18, 2600, d + 0.012); }   // clap
        noise(0.03, st % 2 ? 0.05 : 0.09, 8000, d);                                                     // fast hi-hats
        if (bar === 3 && st >= 12) noise(0.03, 0.07, 8000, d + s16 / 2);                                // hi-hat roll
        next += s16; step++;
      }
    }, 40);
    music = { bus, timer, name: 'chad' };
  }
  // JUKEBOX SONGS: a little step sequencer. A song = bpm + a bass line, a lead melody, chords and a drum style (all original).
  function startTune(T, bus, name) {
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12), e8 = 60 / T.bpm / 2;
    let next = ctx.currentTime + 0.1, step = 0;
    const note = (f, t, d, type, v, det) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.05);
    };
    const nbuf = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate); { const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const hit = (t, d, v, f, hp) => { const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = nbuf; fl.type = hp ? 'highpass' : 'bandpass'; fl.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); src.connect(fl); fl.connect(g); g.connect(bus); src.start(t); src.stop(t + d + 0.02); };
    const kick = (t, v = 0.55) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.25); };
    const DR = {   // 16 eighth-notes = 2 bars. k = kick, s = snare, h = hat
      rock:  ['k', 'h', 's', 'h', 'k', 'k', 's', 'h', 'k', 'h', 's', 'h', 'k', 'k', 's', 'h'],
      dance: ['k', 'h', 'kh', 'h', 'ks', 'h', 'k', 'h', 'k', 'h', 'kh', 'h', 'ks', 'h', 'k', 'hh'],
      trap:  ['k', 'h', 'h', 'h', 's', 'h', 'k', 'hh', 'h', 'k', 'h', 'h', 's', 'hh', 'h', 'hh'],
      chill: ['k', '', 'h', '', 's', '', 'h', 'k', '', 'k', 'h', '', 's', '', 'h', ''],
      march: ['k', 's', 's', 'k', 's', 's', 'k', 's', 'k', 's', 's', 'k', 's', 's', 'ks', 's'],
      none:  [],
    };
    const drums = DR[T.drums] || [];
    const timer = setInterval(() => {
      while (next < ctx.currentTime + 0.3) {
        const L = T.lead[step % T.lead.length], B = T.bass[step % T.bass.length], D = drums.length ? drums[step % drums.length] : '';
        if (B != null) note(mtof(B), next, e8 * (T.bassLen || 1.8), T.bassType || 'sawtooth', T.bassVol || 0.15);
        if (L != null) { note(mtof(L), next, e8 * (T.leadLen || 0.9), T.leadType || 'square', T.leadVol || 0.05); if (T.echo) note(mtof(L), next + e8 * 1.5, e8 * 0.8, T.leadType || 'square', (T.leadVol || 0.05) * 0.35); }
        if (T.chords && step % 8 === 0) for (const m of T.chords[(step / 8) % T.chords.length]) note(mtof(m), next, e8 * 7.5, T.padType || 'triangle', T.padVol || 0.025, 6);
        if (D.includes('k')) kick(next); if (D.includes('s')) hit(next, 0.16, 0.3, 1800); if (D.includes('h')) hit(next, 0.04, 0.12, 7000, true);
        next += e8; step++;
      }
    }, 50);
    music = { bus, timer, name };
  }
  function stopMusic() {
    if (!music) return;
    if (music.src) { const src = music.src; setTimeout(() => { try { src.stop(); } catch (e) {} }, 1500); }
    clearInterval(music.timer);
    const b = music.bus; b.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
    setTimeout(() => b.disconnect(), 1500);
    music = null;
  }

  return {
    init,
    startMusic, stopMusic,
    play(name) { if (lib[name]) lib[name](); },
    toggle() { muted = !muted; if (music) music.bus.gain.value = muted ? 0 : 0.5; return muted; },
    get muted() { return muted; },
    get musicName() { return music ? music.name + (music.src ? ':song' : '') : ''; },

  };
})();
