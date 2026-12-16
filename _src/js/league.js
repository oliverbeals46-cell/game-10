// THE HALLOW LEAGUE: our own made-up sports league. 8 original teams in each of 4 sports, and a star player
// skin for every team. (All invented: no real players, teams or logos.)
const LEAGUE = {
  football: { set: 'lg_football', name: 'Hallow Football League', price: 4000, teams: [
    ['Storm Rhinos', '#2a3a8a', '#ffd04a', 'Jax Ryder', 'QB', 3, 'buzz', 'A cannon arm: the Wisp Bolt recharges super fast', { boltCd: 0.65 }],
    ['Iron Moose', '#8a1a1a', '#1a1a1a', 'Tank Mason', 'RB', 1, 'flattop', 'Runs right through: dashes go way farther', { dash: 1.3 }],
    ['Neon Vipers', '#1a1a1a', '#7aff3a', 'Kip Swift', 'WR', 4, 'curly', 'Fastest legs in the league', { speed: 1.15 }],
    ['Frost Yetis', '#8ad8ff', '#ffffff', 'Bo Glacier', 'DE', 2, 'bald', 'A wall of ice: one free hit per checkpoint', { shield: 1 }],
    ['Desert Scorpions', '#d8a050', '#ff6a1a', 'Ace Dunmore', 'K', 0, 'long', 'Big leg: jumps higher', { jump: 1.1 }],
    ['Shadow Owls', '#4a2a7a', '#c0c0c8', 'Milo Vance', 'QB', 3, 'spiky', 'Sees the whole field: tokens are worth 1.2x', { cash: 1.2 }],
    ['Blaze Mustangs', '#ff5a1a', '#ffe0a0', 'Duke Bramble', 'LB', 5, 'afro', 'Bone-crushing tackles: hits harder', { dmg: 1.2 }],
    ['Tide Krakens', '#0a6a6a', '#e0f0ff', 'Rio Castell', 'S', 2, 'braids', 'Ball hawk: slashes come out faster', { atkCd: 0.75 }],
  ] },
  baseball: { set: 'lg_baseball', name: 'Hallow Baseball League', price: 4000, teams: [
    ['Comet Squirrels', '#1a2a6a', '#ff5a5a', 'Rocco Vale', 'P', 1, 'buzz', 'Throws 110 mph: the Wisp Bolt recharges super fast', { boltCd: 0.6 }],
    ['Lumber Beavers', '#6a3a1a', '#ffd04a', 'Hank Timbers', '1B', 4, 'flattop', 'Big bat: hits WAY harder', { dmg: 1.25 }],
    ['Rocket Possums', '#3a3a4a', '#ff3a8a', 'Zip Calloway', 'SS', 2, 'curly', 'Steals every base: runs faster', { speed: 1.14 }],
    ['Bolt Turtles', '#2a8a3a', '#f0f0a0', 'Shelly Brooks', 'C', 0, 'ponytail', 'Tough as a shell: one free hit per checkpoint', { shield: 1 }],
    ['Cactus Jackrabbits', '#3a8a5a', '#ffb070', 'Dusty Pike', 'CF', 3, 'long', 'Leaps at the wall: jumps higher', { jump: 1.12 }],
    ['Harbor Herons', '#1a5a8a', '#ffffff', 'Nico Marlow', 'RF', 5, 'spiky', 'Rocket arm from the outfield: dashes farther', { dash: 1.2 }],
    ['Volcano Toads', '#c82a1a', '#2a1a1a', 'Lava Okafor', '3B', 1, 'afro', 'Hot corner: slashes come out faster', { atkCd: 0.72 }],
    ['Galaxy Moths', '#5a2a8a', '#c8a8ff', 'Orbit Kane', 'P', 4, 'braids', 'Moonball curve: tokens are worth 1.2x', { cash: 1.2 }],
  ] },
  soccer: { set: 'lg_soccer', name: 'Hallow Soccer League', price: 4000, teams: [
    ['Cobalt Otters', '#1a4aba', '#ffffff', 'Luca Brisa', 'ST', 2, 'spiky', 'Never misses: hits harder', { dmg: 1.2 }],
    ['Saffron Kestrels', '#ffb02a', '#2a1a4a', 'Tomas Ferro', 'W', 3, 'long', 'Lightning on the wing: runs faster', { speed: 1.16 }],
    ['Emerald Badgers', '#1a8a4a', '#ffffff', 'Mateo Quill', 'MF', 1, 'curly', 'Runs all game: dashes go farther', { dash: 1.22 }],
    ['Ruby Stingrays', '#b81a3a', '#ffd04a', 'Kofi Amari', 'ST', 5, 'braids', 'Bicycle kicks: jumps higher', { jump: 1.12 }],
    ['Arctic Seals', '#e0f0ff', '#1a3a6a', 'Erik Snow', 'GK', 0, 'buzz', 'A brick-wall keeper: one free hit per checkpoint', { shield: 1 }],
    ['Golden Geckos', '#e8c83a', '#1a6a3a', 'Diego Sol', 'CAM', 2, 'ponytail', 'Magic passes: the Wisp Bolt recharges faster', { boltCd: 0.7 }],
    ['Midnight Bats', '#1a1a2a', '#8a5aff', 'Noor Hadid', 'DF', 4, 'bald', 'Clean tackles: slashes come out faster', { atkCd: 0.74 }],
    ['Lava Lizards', '#ff4a1a', '#1a1a1a', 'Pele Ruiz', 'W', 1, 'flattop', 'Golden touch: tokens are worth 1.2x', { cash: 1.2 }],
  ] },
  basketball: { set: 'lg_basketball', name: 'Hallow Basketball League', price: 4000, teams: [
    ['Sky Sharks', '#1a6aff', '#ffffff', 'Marcus Vey', 'C', 5, 'buzz', '7 feet tall: jumps SUPER high', { jump: 1.16 }],
    ['Neon Flamingos', '#ff5ac8', '#1a1a1a', 'Jaylen Frost', 'PG', 2, 'braids', 'Crazy handles: runs faster', { speed: 1.15 }],
    ['Polar Pandas', '#ffffff', '#1a1a1a', 'Tavi Okoro', 'PF', 4, 'afro', 'Posterizes everyone: hits harder', { dmg: 1.2 }],
    ['Turbo Ocelots', '#ffb02a', '#5a2a0a', 'Remy Blaze', 'SG', 1, 'flattop', 'Deep threes: the Wisp Bolt recharges faster', { boltCd: 0.68 }],
    ['Cosmo Camels', '#c8a06a', '#3a2a6a', 'Andre Moon', 'SF', 3, 'curly', 'Never tired: dashes go farther', { dash: 1.22 }],
    ['Magma Gorillas', '#5a1a1a', '#ff6a1a', 'Big Hugo', 'C', 0, 'bald', 'Blocks everything: one free hit per checkpoint', { shield: 1 }],
    ['Pixel Puffins', '#2a2a4a', '#5aff9a', 'Kai Lumen', 'PG', 2, 'spiky', 'Quick steals: slashes come out faster', { atkCd: 0.72 }],
    ['Jet Gazelles', '#2ac8c8', '#1a1a3a', 'Zane Arrow', 'SG', 5, 'long', 'Money from deep: tokens are worth 1.2x', { cash: 1.2 }],
  ] },
};
const SKIN_TONES = ['#f4d0b0', '#e8b890', '#d09a70', '#b07a50', '#8a5a3a', '#5a3a24'];

(function () {
  const sets = [];
  for (const [sport, L] of Object.entries(LEAGUE)) {
    sets.push({ id: L.set, name: L.name });
    L.teams.forEach((t, i) => {
      const [team, c1, c2, player, pos, tone, hair, perk, stats] = t;
      HEADS.push({ id: `lg_${sport}_${i}`, set: L.set, name: player, price: L.price, accent: c1, perk: `${pos} for the ${team}. ${perk}`, stats, league: { sport, team, c1, c2, tone: SKIN_TONES[tone], hair, num: (i * 7 + 3) % 99 } });
    });
  }
  const at = HEAD_SETS.findIndex((s) => s.id === 'sports');
  HEAD_SETS.splice(at >= 0 ? at + 1 : HEAD_SETS.length, 0, ...sets);
})();

function drawLeagueHead(ctx, h, t, flash) {
  const L = h.league, c = (col) => (flash ? '#fff' : col), skin = c(L.tone), dark = c(tint(L.tone, -0.45));
  const eyes = (y = 1) => { ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, -3.4, y, 2.3, 2.5); Draw.ell(ctx, 4.4, y, 2.3, 2.5); ctx.fillStyle = c('#1a1410'); Draw.circ(ctx, -3, y + 0.3, 1.25); Draw.circ(ctx, 4.8, y + 0.3, 1.25); };
  const brows = (y = -2.6) => { ctx.fillStyle = dark; ctx.fillRect(-5.6, y, 4.4, 1.1); ctx.fillRect(2.4, y, 4.4, 1.1); };
  const smile = (y = 7) => { ctx.strokeStyle = dark; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0.8, y - 1.5, 3, 0.3, Math.PI - 0.3); ctx.stroke(); };
  const collar = () => { ctx.fillStyle = c(L.c1); Draw.rr(ctx, -9, 9.5, 19, 4.5, 2); ctx.fill(); ctx.fillStyle = c(L.c2); ctx.fillRect(-9, 9.5, 19, 1.2); ctx.fillStyle = c(L.c2); ctx.font = '900 4px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(L.num), 0.5, 12.4); };
  const face = () => { ctx.fillStyle = skin; Draw.ell(ctx, 0.5, 0, 10.5, 11.5); ctx.fillStyle = c(tint(L.tone, -0.12)); Draw.ell(ctx, -10.4, 1, 2, 3); Draw.ell(ctx, 11.4, 1, 2, 3); };
  const HC = c(L.hair === 'long' || L.hair === 'ponytail' ? '#3a2414' : '#1a1410');
  const hair = () => {
    ctx.fillStyle = HC;
    switch (L.hair) {
      case 'buzz': ctx.globalAlpha *= 0.8; ctx.beginPath(); ctx.ellipse(0.5, -4, 10.8, 8, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.globalAlpha /= 0.8; break;
      case 'flattop': ctx.fillRect(-9.5, -15, 20, 9); ctx.beginPath(); ctx.ellipse(0.5, -6, 10.8, 3, 0, Math.PI, Math.PI * 2); ctx.fill(); break;
      case 'afro': Draw.circ(ctx, 0.5, -8, 13); break;
      case 'curly': for (let k = 0; k < 9; k++) Draw.circ(ctx, -9 + k * 2.4, -8 - Math.sin(k) * 2, 3.4); break;
      case 'spiky': for (let k = 0; k < 6; k++) Draw.poly(ctx, [-10 + k * 4, -5, -8 + k * 4, -15 - (k % 2) * 2, -5.5 + k * 4, -5]); ctx.beginPath(); ctx.ellipse(0.5, -5, 11, 5, 0, Math.PI, Math.PI * 2); ctx.fill(); break;
      case 'long': ctx.beginPath(); ctx.ellipse(0.5, -5, 11.4, 8.4, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-11.5, -5, 4, 15); ctx.fillRect(8.5, -5, 4, 15); break;
      case 'ponytail': ctx.beginPath(); ctx.ellipse(0.5, -5, 11.2, 8, 0, Math.PI, Math.PI * 2); ctx.fill(); Draw.ell(ctx, -12, -2, 3, 6, 0.4); break;
      case 'braids': ctx.beginPath(); ctx.ellipse(0.5, -5, 11, 7.6, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.strokeStyle = c('#3a2a1a'); ctx.lineWidth = 0.7; for (let k = -8; k <= 8; k += 3) Draw.line(ctx, k, -12, k + 1, -5); break;
      case 'bald': ctx.fillStyle = 'rgba(255,255,255,0.25)'; Draw.ell(ctx, -3, -8, 3.4, 1.6, -0.3); break;
    }
  };
  const sport = L.sport;
  if (sport === 'football') {
    ctx.fillStyle = c(L.c1); ctx.beginPath(); ctx.ellipse(0.5, -2, 12.4, 12.6, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.fillRect(-11.9, -2, 24.8, 8);
    ctx.fillStyle = c(L.c2); ctx.fillRect(-1, -14.4, 3, 12); Draw.circ(ctx, -9, -1, 2.4);   // stripe + side logo dot
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; Draw.ell(ctx, -5, -9, 4, 2, -0.5);
    ctx.fillStyle = skin; Draw.rr(ctx, -6.5, -2.5, 14, 12, 4); ctx.fill(); eyes(1.5); brows(-0.8);
    ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-5.8, 4.2, 3.8, 1); ctx.fillRect(3, 4.2, 3.8, 1);   // eye black
    ctx.strokeStyle = c(L.c2 === '#ffffff' ? '#c8c8d0' : L.c2); ctx.lineWidth = 1.3; for (const y of [5.5, 8.5]) Draw.line(ctx, -8, y, 9, y); Draw.line(ctx, 0.5, 4.5, 0.5, 10.5); Draw.line(ctx, -8, 3, -8, 10.5); Draw.line(ctx, 9, 3, 9, 10.5);
    collar();
  } else if (sport === 'baseball') {
    face(); hair(); eyes(1); brows(); smile(8); collar();
    ctx.fillStyle = c(L.c1); ctx.beginPath(); ctx.ellipse(0.5, -4.5, 11.2, 8.6, 0, Math.PI, Math.PI * 2); ctx.fill();
    Draw.rr(ctx, -2, -6.2, 16, 2.8, 1.4); ctx.fill();   // brim
    ctx.fillStyle = c(L.c2); Draw.circ(ctx, 0.5, -13, 1.1); ctx.font = '900 6px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h.league.team[0], 0.5, -8.6);
  } else if (sport === 'basketball') {
    face(); hair(); eyes(1); brows(); smile(7.5); collar();
    ctx.fillStyle = c(L.c1); ctx.fillRect(-10.6, -6.6, 22.2, 3.2); ctx.fillStyle = c(L.c2); ctx.fillRect(-10.6, -6.6, 22.2, 0.8);   // headband
    if (!flash) { ctx.fillStyle = 'rgba(160,220,255,0.7)'; Draw.ell(ctx, 9.5, -1, 0.8, 1.4); }
  } else {   // soccer
    face(); hair(); eyes(1); brows(); smile(7.5); collar();
    if (L.hair === 'long' || L.hair === 'ponytail') { ctx.fillStyle = c(L.c1); ctx.fillRect(-10.6, -7.4, 22.2, 1.6); }   // hair band
    if (h.perk.startsWith('GK')) { ctx.fillStyle = c(L.c2); Draw.ell(ctx, -12, 6, 3, 3.4); Draw.ell(ctx, 13, 6, 3, 3.4); }   // keeper gloves
  }
}
