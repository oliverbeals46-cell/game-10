// The playable "heads" — all creepy, no Halloween. Every head sits on the same hooded body.
// Health is infinite — heads only change how you move or fight.
// All art is drawn with canvas paths and gradients, so there are no image files.
const HEADS = [
  { id: 'mask',     name: 'Hollow Mask',   price: 0,   accent: '#d8d0c8', perk: 'Balanced. Always watching.', stats: {} },
  { id: 'bonesy',   name: 'Bonesy',        price: 1000, accent: '#e8e2d0', perk: 'Springy bones: bounces higher off down-slashes', stats: { pogo: 1.25 } },
  { id: 'shade',    name: 'The Shade',     price: 1000, accent: '#7aa0c0', perk: 'Longer dash that recharges faster', stats: { dash: 1.35, dashCd: 0.6 } },
  { id: 'stitches', name: 'Stitches',      price: 1000, accent: '#b08a50', perk: 'Jumps higher and runs faster', stats: { jump: 1.08, speed: 1.1 } },
  { id: 'fang',     name: 'Count Fang',    price: 1100, accent: '#d0213b', perk: 'Wisp Bolt recharges twice as fast', stats: { boltCd: 0.5 } },
  { id: 'wrapz',    name: 'Wrapz',         price: 1200, accent: '#7cf4ff', perk: 'Floaty: hold jump to fall slowly', stats: { floaty: 0.3 } },
  { id: 'rotter',   name: 'The Rotter',    price: 1300, accent: '#8aa070', perk: '+50% attack damage', stats: { dmg: 1.5 } },
  { id: 'wick',     name: 'Wick',          price: 1500, accent: '#ffb347', perk: 'Much longer slash reach', stats: { reach: 1.35 } },

  // ---- CHRISTMAS (creepy holiday heads; on sale Nov 20 – Jan 6, yours forever once bought) ----
  { id: 'snowman',   set: 'christmas', name: 'Frostbite',      price: 1150, accent: '#e8f6ff', perk: 'TRIPLE jump: two jumps in the air', stats: { airJumps: 1 } },
  { id: 'krampus',   set: 'christmas', name: 'Krampus',        price: 1250, accent: '#a0201e', perk: 'Spin Slash recharges twice as fast', stats: { spinCd: 0.5 } },
  { id: 'ginger',    set: 'christmas', name: 'Gingerdead',     price: 1300, accent: '#c87838', perk: 'Token magnet: pulls in tokens from far away', stats: { magnet: 3 } },
  { id: 'elf',       set: 'christmas', name: 'Wicked Elf',     price: 1300, accent: '#2a9a3a', perk: 'Quick hands: slashes much faster', stats: { atkCd: 0.55 } },
  { id: 'nutcracker',set: 'christmas', name: 'Nutcracker',     price: 1400, accent: '#c8102e', perk: 'Iron jaw: survives one monster hit per checkpoint', stats: { shield: 1 } },
  { id: 'rudolph',   set: 'christmas', name: 'Rudolph Skull',  price: 1450, accent: '#ff3a2a', perk: 'Glowing nose lights up the dark much farther', stats: { light: 1.7 } },
  { id: 'ornament',  set: 'christmas', name: 'Cracked Bauble', price: 1500, accent: '#d4af37', perk: 'Two dashes in the air', stats: { airDashes: 1 } },
  { id: 'darksanta', set: 'christmas', name: 'Dark Santa',     price: 1650, accent: '#8a0a14', perk: 'Chasers move 15% slower behind you', stats: { chaseSlow: 0.15 } },

  // ---- THANKSGIVING (creepy harvest heads; on sale all of November, yours forever once bought) ----
  { id: 'turkey',    set: 'thanksgiving', name: 'Turkey Terror',   price: 1150, accent: '#a0522d', perk: 'Bounce mushrooms launch you much higher', stats: { pad: 1.2 } },
  { id: 'pilgrim',   set: 'thanksgiving', name: 'Pilgrim Skull',   price: 1250, accent: '#2a2a2a', perk: 'Falling hazards wait twice as long before dropping', stats: { dropDelay: 2 } },
  { id: 'pie',       set: 'thanksgiving', name: 'Pie Phantom',     price: 1300, accent: '#d88a3a', perk: 'Every small token is worth 2', stats: { shardMul: 2 } },
  { id: 'cornhusk',  set: 'thanksgiving', name: 'Corn Husk',       price: 1300, accent: '#e8c860', perk: 'Ledge grace: you can still jump a moment after running off an edge', stats: { coyote: 2.5 } },
  { id: 'cranberry', set: 'thanksgiving', name: 'Cranberry Blob',  price: 1400, accent: '#b0123a', perk: 'Squishy: monsters cannot hurt you while you dash', stats: { dashSafe: 1 } },
  { id: 'scarecrow', set: 'thanksgiving', name: 'Harvest Crow',    price: 1450, accent: '#c8a050', perk: 'Crumbling stones take twice as long to fall', stats: { crumbleSlow: 2 } },
  { id: 'cornucopia',set: 'thanksgiving', name: 'Horn of Plenty',  price: 1500, accent: '#b8803a', perk: 'Wisp Bolt fires two bolts at once', stats: { doubleBolt: 1 } },
  { id: 'gravy',     set: 'thanksgiving', name: 'Gravy Ghoul',     price: 1650, accent: '#8a5a2a', perk: 'Much higher double jump', stats: { airJumpPow: 1.3 } },

  // ---- NIGHTMARE COLLECTION (always on sale) ----
  { id: 'peeper',    set: 'nightmare', name: 'The Peeper',     price: 1000,  accent: '#ff3a3a', perk: 'One giant eye: sees much farther in the dark', stats: { light: 1.5 } },
  { id: 'banshee',   set: 'nightmare', name: 'Banshee',        price: 1050,  accent: '#c8f0ff', perk: 'Wisp Bolt recharges faster', stats: { boltCd: 0.7 } },
  { id: 'tictoc',    set: 'nightmare', name: 'Tick Tock',      price: 1100, accent: '#e8c060', perk: 'Crumbling stones fall slower, and you run a bit faster', stats: { crumbleSlow: 1.6, speed: 1.05 } },
  { id: 'eighteyes', set: 'nightmare', name: 'Eight-Eyes',     price: 1200, accent: '#9a3aff', perk: 'Sticky feet: jump late off edges and fall a little slower', stats: { coyote: 2, floaty: 0.65 } },
  { id: 'plague',    set: 'nightmare', name: 'Plague Doctor',  price: 1300, accent: '#7a8a5a', perk: 'Chasers are slower and falling hazards wait longer', stats: { chaseSlow: 0.1, dropDelay: 1.5 } },
  { id: 'reaper',    set: 'nightmare', name: 'The Reaper',     price: 1350, accent: '#6a6a7a', perk: '+25% damage and faster slashes', stats: { dmg: 1.25, atkCd: 0.8 } },
  { id: 'mothman',   set: 'nightmare', name: 'Moth Man',       price: 1450, accent: '#ff5a3a', perk: 'Longer dashes, and two dashes in the air', stats: { dash: 1.2, airDashes: 1 } },
  { id: 'voidcrown', set: 'nightmare', name: 'Void Crown',     price: 1600, accent: '#c890ff', perk: 'TRIPLE jump and a little higher jumps', stats: { airJumps: 1, jump: 1.05 } },

  // ---- WORLD COLLECTION (always on sale): one head from each world you have explored ----
  { id: 'olive',     set: 'world', name: 'Screaming Olive', price: 1000, accent: '#8aa83a', perk: 'Screams like a GOAT every time you jump, and runs faster', stats: { speed: 1.1, goat: 1 } },
  { id: 'lilgiggles',set: 'world', name: "Lil' Giggles",    price: 1100, accent: '#ff5a8a', perk: 'Bounce mushrooms launch you higher and Spin Slash recharges faster', stats: { pad: 1.15, spinCd: 0.7 } },
  { id: 'armypawn',  set: 'world', name: 'Army Pawn',       price: 1150, accent: '#6a7a3a', perk: '+15% damage and longer dashes', stats: { dmg: 1.15, dash: 1.15 } },
  { id: 'gasmask',   set: 'world', name: 'Gas Mask',        price: 1250, accent: '#aaff6a', perk: 'Chasers are slower behind you', stats: { chaseSlow: 0.12 } },
  { id: 'trollface', set: 'world', name: 'Troll Face',      price: 1300, accent: '#7aa060', perk: '+40% damage', stats: { dmg: 1.4 } },
  { id: 'widowhead', set: 'world', name: 'Frost Widow',     price: 1400, accent: '#9fe8ff', perk: 'Floaty and a little higher jumps', stats: { floaty: 0.5, jump: 1.04 } },
  { id: 'voideye',   set: 'world', name: 'Void Eye',        price: 1500, accent: '#b060ff', perk: 'Wisp Bolt fires TWO bolts and recharges faster', stats: { doubleBolt: 1, boltCd: 0.8 } },
  { id: 'eaterhead', set: 'world', name: 'Light Eater',     price: 1600, accent: '#9ab0ff', perk: 'Huge light in the dark, and a token magnet', stats: { light: 2, magnet: 2.5 } },

  // ---- DOG COLLECTION ----
  { id: 'ralph',     set: 'dogs', name: 'Ralph',           price: 200000, accent: '#a0663a', perk: 'A super hyper puppy! Runs 2x FASTER and can always Spin Slash', stats: { speed: 2, spinAlways: 1 } },
  // ---- JUPITER CREW: cartoon streamers in space helmets ----
  { id: 'speed',     set: 'jupiter', name: 'IShowSpeed',      price: 2300, accent: '#e8202a', perk: 'SIUUU! Runs 1.5x faster with longer dashes', stats: { speed: 1.5, dash: 1.2 } },
  { id: 'caseoh',    set: 'jupiter', name: 'CaseOh',          price: 200000, accent: '#7ac8ff', perk: 'Has a MACHINE GUN! Hold the bolt key (L or V) to spray shots. Also shrugs off one monster hit per checkpoint', stats: { shield: 1, minigun: 1 } },
  { id: 'kreek',     set: 'jupiter', name: 'KreekCraft',      price: 2300, accent: '#e8402a', perk: 'King of Roblox obbys: TRIPLE jump', stats: { airJumps: 1 } },
  { id: 'joeb',      set: 'jupiter', name: 'Joe Bartolozzi',  price: 2300, accent: '#9aa0a8', perk: 'Super strong: +30% damage and faster slashes', stats: { dmg: 1.3, atkCd: 0.85 } },
  { id: 'cash',      set: 'dogs', name: 'Cash',            price: 1000, accent: '#e8903a', perk: 'A Shiba Inu who loves money: every token is worth 1.5x', stats: { cash: 1.5 } },
  { id: 'totem',     set: 'dogs', name: 'Pet Totem Pole',  price: 0, code: true, accent: '#a8703a', perk: 'MJ, Rosie and Ralph stacked up in a totem pole! Secret code only. Has all 3 powers: nine lives, eats anything, runs fast', stats: { shield: 1, eatAll: 1, speed: 1.3, jump: 1.05 } },
  { id: 'mj',        set: 'dogs', name: 'MJ',              price: 200000, accent: '#5ab8ff', perk: 'GANGSTER MJ: shades, a gold chain and a WATER GUN (hold L or V to squirt). Nine lives: survives one monster hit per checkpoint, and jumps higher', stats: { shield: 1, jump: 1.08, squirt: 1 } },
  { id: 'octokey',   set: 'jupiter', name: 'Octo-Key',        price: 1000, accent: '#b060ff', perk: 'A purple space octopus shaped like a key: floaty tentacle jumps, and its big eye sees far in the dark', stats: { floaty: 0.55, light: 1.8 } },
  { id: 'rosie',     set: 'dogs', name: 'Rosie',           price: 200000, accent: '#e8b04a', perk: 'A golden retriever who can EAT ANYTHING, even BOSSES: run into a boss and she takes a giant CHOMP out of it instead of getting hurt. Monsters and shots get gobbled up too', stats: { eatAll: 1, eatBoss: 1 } },
  { id: 'founder', set: 'gift', name: 'OG Founder', price: 0, gift: true, accent: '#b86aff', perk: 'SUPER EXCLUSIVE! Only given out by the game maker. A gold-crowned OG skull with glowing purple eyes: faster, stronger, and one free hit.', stats: { speed: 1.1, dmg: 1.2, shield: 1 } },
  { id: 'sp_basketball', set: 'sports', name: 'Basketball Head', price: 2000, accent: '#ff8a2a', perk: 'A bouncy basketball: jumps higher', stats: { jump: 1.08 } },
  { id: 'sp_soccerball', set: 'sports', name: 'Soccer Ball Head', price: 2000, accent: '#f0f0f0', perk: 'A rolling soccer ball: runs faster', stats: { speed: 1.08 } },
  { id: 'sp_baseball', set: 'sports', name: 'Baseball Head', price: 2000, accent: '#e8e0d0', perk: 'A fastball: the Wisp Bolt recharges faster', stats: { boltCd: 0.8 } },
  { id: 'sp_football', set: 'sports', name: 'Football Head', price: 2000, accent: '#8a4a2a', perk: 'A spiral pass: dashes go farther', stats: { dash: 1.15 } },
  { id: 'sp_qb', set: 'sports', name: 'Quarterback', price: 3500, accent: '#2a5aff', perk: 'A football helmet with a facemask: one free hit per checkpoint', stats: { shield: 1 } },
  { id: 'sp_slugger', set: 'sports', name: 'Slugger', price: 3500, accent: '#e0202a', perk: 'A batting helmet and eye black: hits harder', stats: { dmg: 1.15 } },
  { id: 'sp_striker', set: 'sports', name: 'Striker', price: 3500, accent: '#2ac85a', perk: 'A headband and fast feet: runs faster', stats: { speed: 1.1 } },
  { id: 'sp_hooper', set: 'sports', name: 'Hooper', price: 3500, accent: '#ff6a1a', perk: 'A headband and big hops: jumps higher', stats: { jump: 1.1 } },
  { id: 'sp_goldenqb', set: 'sports', name: 'Golden QB', price: 9000, accent: '#ffd04a', perk: 'LEGEND: a glowing gold helmet. One free hit AND long dashes', stats: { shield: 1, dash: 1.2 } },
  { id: 'sp_hrking', set: 'sports', name: 'Home Run King', price: 9000, accent: '#ffd04a', perk: 'LEGEND: a crowned batting helmet. Hits WAY harder', stats: { dmg: 1.3 } },
  { id: 'sp_goldenboot', set: 'sports', name: 'Golden Boot', price: 9000, accent: '#ffe04a', perk: 'LEGEND: golden hair and the captain band. Super fast', stats: { speed: 1.18 } },
  { id: 'sp_dunkking', set: 'sports', name: 'Slam Dunk King', price: 9000, accent: '#ff5a1a', perk: 'LEGEND: a flaming headband. Jumps SUPER high', stats: { jump: 1.15 } },
  { id: 'mp_gold', set: 'mprank', name: 'Gold Champion', price: 0, gift: true, mprank: 'Gold', accent: '#ffd04a', perk: 'EXCLUSIVE! Only from the game maker. A golden skull with a laurel: hits harder.', stats: { dmg: 1.15 } },
  { id: 'mp_diamond', set: 'mprank', name: 'Diamond Warrior', price: 0, gift: true, mprank: 'Diamond', accent: '#7ae8ff', perk: 'EXCLUSIVE! Only from the game maker. A crystal helmet: faster and one free hit.', stats: { speed: 1.1, shield: 1 } },
  { id: 'mp_legend', set: 'mprank', name: 'Multiplayer Legend', price: 0, gift: true, mprank: 'Legend', accent: '#ff5aff', perk: 'EXCLUSIVE! Only from the game maker. A glowing crowned legend: faster, stronger, higher.', stats: { speed: 1.12, dmg: 1.25, jump: 1.06, shield: 1 } },
  { id: 'auroraskull', set: 'streak', name: 'Aurora Skull', price: 0, gift: true, streak: 75, accent: '#7affc8', perk: 'EXCLUSIVE! Only from the game maker. A skull glowing with northern lights: jumps higher.', stats: { jump: 1.08 } },
  { id: 'goldphoenix', set: 'streak', name: 'Golden Phoenix', price: 0, gift: true, streak: 100, accent: '#ffb02a', perk: 'EXCLUSIVE! Only from the game maker. A fiery golden bird: survives one monster hit per checkpoint and runs faster.', stats: { shield: 1, speed: 1.1 } },
  { id: 'cosmicmask', set: 'streak', name: 'Cosmic Mask', price: 0, gift: true, streak: 150, accent: '#8a6aff', perk: 'EXCLUSIVE! Only from the game maker. A mask full of stars: hold jump to float, dashes go farther.', stats: { floaty: 0.5, dash: 1.2 } },
  { id: 'diamondking', set: 'streak', name: 'Diamond King', price: 0, gift: true, streak: 200, accent: '#9af4ff', perk: 'EXCLUSIVE! Only from the game maker. A crowned diamond head: hits harder and tokens are worth 1.5x.', stats: { dmg: 1.25, cash: 1.5 } },
  { id: 'eternalflame', set: 'streak', name: 'Eternal Flame', price: 0, gift: true, streak: 365, accent: '#ff5a2a', perk: 'EXCLUSIVE! Only from the game maker. A living flame: faster, higher, stronger, and shrugs off a hit.', stats: { speed: 1.15, jump: 1.08, dmg: 1.25, shield: 1 } },
  { id: 'frostwisp', set: 'streak', name: 'Frost Wisp', price: 0, gift: true, streak: 50, accent: '#3ab0ff', perk: 'EXCLUSIVE! Only from the game maker. A glowing Ice Wisp: hold jump to float down slowly.', stats: { floaty: 0.45 } },
  { id: 'emma',      set: 'dogs', name: 'Emma',            price: 5000, accent: '#c8a070', perk: 'A wild 2-year-old pup! Press L or V to load her BARK (5 sec), then press again to POUNCE!', stats: { pounce: 1 } },
  // POCKET MONSTERS: only from the Pocket Monster Pack (2,000 tokens). Each has its own attack on L / V.
  { id: 'pk_sprout',    set: 'pocket', pocket: 'Common',    name: 'Sproutle',  price: 0, accent: '#6ad86a', perk: 'COMMON grass monster. Press L or V: LEAF SPIN! Throws 3 spinning leaves', stats: { pkAtk: 'leaf' } },
  { id: 'pk_bubbop',    set: 'pocket', pocket: 'Common',    name: 'Bubbop',    price: 0, accent: '#5ac0ff', perk: 'COMMON water monster. Press L or V: BUBBLE BLAST! A big floaty bubble', stats: { pkAtk: 'bubble' } },
  { id: 'pk_pebblo',    set: 'pocket', pocket: 'Common',    name: 'Pebblo',    price: 0, accent: '#a8a49a', perk: 'COMMON rock monster. Press L or V: ROCK TOSS! Lobs a heavy rock', stats: { pkAtk: 'rock' } },
  { id: 'pk_embit',     set: 'pocket', pocket: 'Rare',      name: 'Embit',     price: 0, accent: '#ff7a2a', perk: 'RARE fire monster. Press L or V: FIRE BLAST! A fast fireball', stats: { pkAtk: 'fire' } },
  { id: 'pk_zappit',    set: 'pocket', pocket: 'Rare',      name: 'Zappit',    price: 0, accent: '#7a6aff', perk: 'RARE electric monster. Press L or V: THUNDER STRIKE! Lightning hits the closest monster', stats: { pkAtk: 'zap' } },
  { id: 'pk_frosthoot', set: 'pocket', pocket: 'Epic',      name: 'Frosthoot', price: 0, accent: '#9ae4ff', perk: 'EPIC ice owl. Press L or V: ICE SHARDS! Two shards that fly through monsters', stats: { pkAtk: 'ice' } },
  { id: 'pk_starwyrm',  set: 'pocket', pocket: 'Legendary', name: 'Starwyrm',  price: 0, accent: '#ffd040', perk: 'LEGENDARY star dragon. Press L or V: METEOR SHOWER! Stars rain down in front of you', stats: { pkAtk: 'star' } },
  // SUDIE SPECTACULAR boss skins: buy them with tokens (pricey!)
  { id: 'sd_phonk',   set: 'sudie', name: 'Baby Phonk', price: 5000, accent: '#c83aff', perk: 'The Sudie 2 boss. Edits so fast: faster slashes', stats: { atkCd: 0.88 } },
  { id: 'sd_ben',     set: 'sudie', name: 'Ben',        price: 5000, accent: '#ffc830', perk: 'The Sudie 4 boss. A showman: jumps higher', stats: { jump: 1.07 } },
  { id: 'sd_silas',   set: 'sudie', name: 'Silas',      price: 5000, accent: '#ff8a3a', perk: 'The Sudie 6 boss. Taki power: +15% damage', stats: { dmg: 1.15 } },
  { id: 'sd_oliver',  set: 'sudie', name: 'Oliver',     price: 5000, accent: '#ff5a4a', perk: 'The Sudie 8 boss. Boxer and pitcher: faster slashes and a longer dash', stats: { atkCd: 0.9, dash: 1.12 } },
  { id: 'sd_lucy',    set: 'sudie', name: 'Lucy',       price: 5000, accent: '#ff4aa0', perk: 'The Sudie 10 boss. So annoying, monsters drop more tokens', stats: { shardMul: 1.2 } },
  { id: 'sd_calvin',  set: 'sudie', name: 'Calvin',     price: 5000, accent: '#ffe060', perk: 'The Sudie 12 boss. Always grinning: survives one monster hit per checkpoint', stats: { shield: 1 } },
  { id: 'sd_besoo',   set: 'sudie', name: 'Besoo',      price: 5000, accent: '#c8a8ff', perk: 'The Sudie 14 boss. So loud that chasing monsters slow down', stats: { chaseSlow: 0.25 } },
  { id: 'sd_beni',    set: 'sudie', name: 'Beni',       price: 5000, accent: '#a8a6a0', perk: 'The Sudie 16 boss. Rolls with it: dashes go farther', stats: { dash: 1.2 } },
  { id: 'sd_noah',    set: 'sudie', name: 'Noah',       price: 5000, accent: '#f2f0ec', perk: 'The Sudie 18 boss. Thinks ahead like a chess player: the Wisp Bolt recharges faster', stats: { boltCd: 0.8 } },
  { id: 'sd_james',   set: 'sudie', name: 'James',      price: 5000, accent: '#acacae', perk: 'The Sudie 20 boss. So much rizz that monsters freeze up: they hit you less (one free hit per checkpoint)', stats: { shield: 1 } },
  { id: 'sd_jeffery', set: 'sudie', name: 'Jeffery',    price: 7500, accent: '#9aa0a8', perk: 'The FINAL Sudie boss (22). A giant: your slashes reach farther', stats: { reach: 1.25 } },
  { id: 'archie',    set: 'dogs', name: 'Archie',          price: 3000, accent: '#7ad0ff', perk: 'A full-blood Siberian Husky! Born to pull sleds: runs faster and dashes farther', stats: { speed: 1.15, dash: 1.25 } },
];


// Shop pages. Seasonal pages can only be BOUGHT during their season; once owned, a head is yours forever.
const HEAD_SETS = [
  { id: 'creepy', name: 'Creepy Collection' },
  { id: 'christmas', name: 'Christmas', season: 'Nov 20 – Jan 6' },
  { id: 'thanksgiving', name: 'Thanksgiving', season: 'November' },
  { id: 'nightmare', name: 'Nightmare Collection' },
  { id: 'world', name: 'World Collection' },
  { id: 'dogs', name: 'Pet Collection' },
  { id: 'pocket', name: 'Pocket Monsters' },
  { id: 'sudie', name: 'Sudie Bosses' },                // skins of every Sudie boss (bought with tokens)            // only from the Pocket Monster Pack
  { id: 'sports', name: 'Sports Pack' },
  { id: 'jupiter', name: 'Jupiter Crew' },
  { id: 'streak', name: 'Streak Rewards' },
  { id: 'mprank', name: 'Multiplayer Ranks' },
  { id: 'gift', name: 'Exclusive Gifts' },                 // only given out by the game maker (admin panel)              // won by ranking up in multiplayer              // won by claiming the daily reward many days in a row
  { id: 'skullrun', name: 'Skull Run', secret: true },   // only shows after the Collab code
];
function setOnSale(setId, date = new Date()) {
  const m = date.getMonth(), d = date.getDate();
  if (setId === 'christmas') return (m === 10 && d >= 20) || m === 11 || (m === 0 && d <= 6);
  if (setId === 'thanksgiving') return m === 10;
  return true;
}

// ---- MAKE YOUR OWN heads (rare prize from Mystery Packs). Saved in Save.data.custom ----
const MAKER = {
  shapes: [['round', 'Round'], ['skull', 'Skull'], ['box', 'Boxy'], ['ghost', 'Ghost'], ['tall', 'Tall']],
  colors: ['#e8e2d0', '#8aa83a', '#c8323c', '#3a6ad8', '#9a3aff', '#ff9a3a', '#3a3a4a', '#7cf4ff', '#ff6ab0', '#d4af37'],
  eyes: [['round', 'Round'], ['angry', 'Angry'], ['x', 'X X'], ['cyclops', 'One Eye'], ['three', 'Three Eyes'], ['hollow', 'Hollow']],
  eyeColors: ['#ff3a3a', '#ffd040', '#7cf4ff', '#aaff6a', '#ffffff', '#c890ff'],
  mouths: [['grin', 'Grin'], ['stitch', 'Stitched'], ['fangs', 'Fangs'], ['scream', 'Scream'], ['zigzag', 'Zigzag'], ['none', 'None']],
  hats: [['none', 'None'], ['horns', 'Horns'], ['crown', 'Crown'], ['tophat', 'Top Hat'], ['antennae', 'Antennae'], ['halo', 'Halo']],
  powers: [['none', 'None', {}], ['fast', 'Fast Feet', { speed: 1.08 }], ['jump', 'Big Jump', { jump: 1.05 }],
    ['dash', 'Long Dash', { dash: 1.2 }], ['strong', 'Strong', { dmg: 1.2 }], ['floaty', 'Floaty', { floaty: 0.6 }]],
};
// (Make-Your-Own was replaced by Fusion. Heads people already made still work and stay theirs.)
function customHead(id) {
  const d = typeof Save !== 'undefined' && Save.data;
  if (!d) return null;
  return (Array.isArray(d.fused) && d.fused.find((c) => c.id === id)) || (Array.isArray(d.custom) && d.custom.find((c) => c.id === id)) || null;
}

// ---- FUSION: a rare Fusion Token (from Mystery Packs) combines two of your heads into a brand new one ----
// Every fusion of the same two heads comes out different: a new way of splitting them, a new colour tint,
// a swapped base head and a new name, so no two fusions look alike.
const FUSE_STYLES = ['split', 'top', 'diag', 'core', 'band', 'checker'];
const FUSE_TINTS = ['#ff3a3a', '#3affd0', '#ffd040', '#9a3aff', '#3a8aff', '#ff6ad0', '#aaff3a', '#ff8a2a', '#ffffff', '#00e0ff'];
const FUSE_TITLES = ['', 'Cursed', 'Twin', 'Mega', 'Shadow', 'Rotten', 'Feral', 'Ancient', 'Toxic', 'Hollow', 'Ghastly', 'Frenzied'];
function makeFusion(aId, bId) {
  const d = Save.data;
  d.fuseCount = d.fuseCount || {};
  const key = [aId, bId].sort().join('+');
  const n = d.fuseCount[key] || 0;   // how many times this pair was already fused
  d.fuseCount[key] = n + 1;
  const A = headById(aId), B = headById(bId);
  const rnd = Math.random;
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  // cycle through styles and tints so repeat fusions never match, plus a random start for variety
  const off = d.fuseCount[key + '#'] !== undefined ? d.fuseCount[key + '#'] : (d.fuseCount[key + '#'] = Math.floor(rnd() * 60));
  const style = FUSE_STYLES[(off + n) % FUSE_STYLES.length];
  const tint = FUSE_TINTS[(off * 7 + n * 3) % FUSE_TINTS.length];
  const swap = (n + off) % 2 === 1;
  // name: start of one head's name + end of the other's
  const w1 = (swap ? B : A).name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean);
  const w2 = (swap ? A : B).name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean);
  const first = w1.length > 1 && rnd() < 0.5 ? w1[1] : w1[0], last = w2[w2.length - 1];
  const cut1 = Math.max(2, Math.round(first.length * (0.45 + rnd() * 0.25)));
  const cut2 = Math.min(last.length - 2, Math.round(last.length * (0.3 + rnd() * 0.25)));
  let word = first.slice(0, cut1) + last.slice(Math.max(0, cut2)).toLowerCase();
  word = word[0].toUpperCase() + word.slice(1);
  const title = n === 0 ? '' : FUSE_TITLES[1 + ((off + n) % (FUSE_TITLES.length - 1))];
  // powers: both heads' powers; if both change the same thing, one is picked at random
  const stats = Object.assign({}, A.stats);
  for (const [k, v] of Object.entries(B.stats)) if (!(k in stats) || rnd() < 0.5) stats[k] = v;
  return {
    id: 'fz' + Date.now().toString(36) + Math.floor(rnd() * 1000), fuse: 1, a: aId, b: bId, swap, style, tint,
    name: (title ? title + ' ' : '') + word, gen: n + 1,
    cut: (rnd() - 0.5) * 6, ang: (rnd() - 0.5) * 1.4 + (rnd() < 0.5 ? 0 : Math.PI), r: 5.5 + rnd() * 3,
    tintA: 0.18 + rnd() * 0.17, size: 0.94 + rnd() * 0.14, tilt: (rnd() - 0.5) * 0.25, stats,
  };
}
// ---- A fusion is ONE brand new head: it takes its colours from both heads,
// then gets its own new shape, eyes, mouth, pattern and hat/ears. ----
const FZ = {
  shapes: ['round', 'skull', 'box', 'ghost', 'tall', 'wide', 'egg', 'blob'],
  eyes: ['round', 'angry', 'x', 'cyclops', 'three', 'hollow', 'puppy', 'sleepy', 'spiral'],
  mouths: ['grin', 'stitch', 'fangs', 'scream', 'zigzag', 'none', 'tongue', 'teeth'],
  tops: ['none', 'horns', 'floppy', 'cat', 'crown', 'tophat', 'antennae', 'halo', 'spikes', 'antlers', 'sprout', 'flame', 'beanie', 'wizard'],
  patterns: ['none', 'cracks', 'stripes', 'spots', 'stitches', 'freckles', 'bandit', 'swirl'],
};
const fzColorCache = {};
function fzColors(id) {   // the 2 main colours a head is drawn with (read straight from its picture)
  if (fzColorCache[id]) return fzColorCache[id];
  const out = ['#a0a0a0', '#606060'];
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 56;
    const x = cv.getContext('2d'); x.translate(28, 28); x.scale(2, 2); drawHead(x, id, 0, { glow: false });
    const px = x.getImageData(0, 0, 56, 56).data, count = {};
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 220) continue;
      const r = px[i], g = px[i + 1], b = px[i + 2];
      if (r + g + b < 70) continue;   // skip the black outlines and shadows
      const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
      const c = count[k] || (count[k] = [0, 0, 0, 0]); c[0]++; c[1] += r; c[2] += g; c[3] += b;
    }
    const list = Object.values(count).sort((a, b) => b[0] - a[0]).map((c) => [c[1] / c[0], c[2] / c[0], c[3] / c[0]]);
    const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    if (list[0]) {
      out[0] = hex(list[0]);
      const second = list.find((c) => Math.abs(c[0] - list[0][0]) + Math.abs(c[1] - list[0][1]) + Math.abs(c[2] - list[0][2]) > 90);
      out[1] = hex(second || list[0].map((v) => v * 0.55));
    }
  } catch (e) { /* no canvas: keep grey */ }
  return (fzColorCache[id] = out);
}
function fzMix(a, b, k) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
  return '#' + [16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('');
}
function fzBright(hex) {   // make an eye colour bright enough to glow
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, m = Math.max(r, g, b, 1), k = 255 / m;
  return '#' + [r, g, b].map((v) => Math.min(255, Math.round(v * k * 0.9 + 25)).toString(16).padStart(2, '0')).join('');
}
// picks every part of the new head. Each fusion gets its own random seed, so no two come out the same.
function fusionParts(f) {
  let sd = 0; for (const ch of String(f.id)) sd = (sd * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const [a1, a2] = fzColors(f.a), [b1, b2] = fzColors(f.b);
  const mixK = 0.3 + rnd() * 0.4;
  f.body = fzMix(a1, b1, mixK);                       // a brand new colour made from both heads
  f.second = rnd() < 0.5 ? fzMix(a2, b1, 0.35) : fzMix(b2, a1, 0.35);
  f.eye = fzBright(pick([a2, b2, a1, b1, f.tint || '#ff3a3a']));
  f.shape = pick(FZ.shapes); f.eyes = pick(FZ.eyes); f.mouth = pick(FZ.mouths);
  f.top = pick(FZ.tops); f.pattern = pick(FZ.patterns);
  // ears only when one of the heads really has ears (like the dogs), and then they often keep them
  if (fzHasEars(f.a) || fzHasEars(f.b)) {
    if (rnd() < 0.6) {
      const pointy = (id) => POINTY_EARS.includes(id) || (customHead(id) && customHead(id).top === 'cat');
      const floppy = (id) => ['ralph', 'rosie', 'emma'].includes(id) || (customHead(id) && customHead(id).top === 'floppy');
      const opts = [];
      if (pointy(f.a) || pointy(f.b)) opts.push('cat');
      if (floppy(f.a) || floppy(f.b)) opts.push('floppy');
      f.top = opts.length ? pick(opts) : 'floppy';
    }
  }
  f.size = 0.95 + rnd() * 0.12; f.tilt = (rnd() - 0.5) * 0.16;
  f.tint = f.eye; f.v = 2;
}
const FZ_EARS = ['floppy', 'cat'];
const EAR_HEADS = ['ralph', 'rosie', 'emma', 'cash', 'mj', 'archie'];   // heads that really have ears
const POINTY_EARS = ['cash', 'mj', 'archie'];                 // ... and these have pointy ones
function fzHasEars(id) {
  if (EAR_HEADS.includes(id)) return true;
  const c = customHead(id);
  return !!(c && c.fuse && (FZ_EARS.includes(c.top) || ((c.v || 0) < 2 && (fzHasEars(c.a) || fzHasEars(c.b)))));
}
function fzEarTypes(id) {   // which kind of ears a head really has: [] / ['floppy'] / ['cat']
  if (['ralph', 'rosie', 'emma'].includes(id)) return ['floppy'];
  if (POINTY_EARS.includes(id)) return ['cat'];
  const c = customHead(id);
  if (c && c.fuse) {
    if (FZ_EARS.includes(c.top)) return [c.top];
    if ((c.v || 0) < 2) return [...fzEarTypes(c.a), ...fzEarTypes(c.b)];
  }
  return [];
}
function fzFixEars(f) {   // no random ears, and the right KIND of ears (dogs: floppy, cats/shibas: pointy)
  if (FZ_EARS.includes(f.top)) {
    const ok = [...new Set([...fzEarTypes(f.a), ...fzEarTypes(f.b)])];
    if (!ok.includes(f.top)) {
      let h = 0; for (const ch of String(f.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const noEars = FZ.tops.filter((x) => !FZ_EARS.includes(x));
      f.top = ok.length ? ok[h % ok.length] : noEars[h % noEars.length];
    }
  }
  f.v = 3;
}
function fzShapePath(ctx, shape, t) {
  ctx.beginPath();
  switch (shape) {
    case 'skull': ctx.arc(0, -2, 11, 0, Math.PI * 2); ctx.moveTo(7.5, 5); ctx.arcTo(7.5, 12, 0, 12, 3); ctx.arcTo(-6.5, 12, -6.5, 4, 3); ctx.lineTo(-6.5, 5); break;
    case 'box': Draw.rr(ctx, -10.5, -11, 21, 21, 4); return;
    case 'tall': ctx.ellipse(0, -3, 9, 14, 0, 0, Math.PI * 2); break;
    case 'wide': ctx.ellipse(0, 0, 13.5, 10, 0, 0, Math.PI * 2); break;
    case 'egg': ctx.ellipse(0, -1.5, 10.5, 12.5, 0, 0, Math.PI * 2); break;
    case 'blob': for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, r = 11 + Math.sin(a * 5 + t * 2) * 1.1; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.95); } break;
    case 'ghost':
      ctx.arc(0, -2, 11, Math.PI, 0);
      for (let i = 0; i <= 4; i++) ctx.lineTo(11 - i * 5.5, 10 + (i % 2 ? -3 : 0) + Math.sin(t * 4 + i) * 1.2);
      break;
    default: ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
  }
  ctx.closePath();
}
function drawNewFusion(ctx, f, t, flash, glowOn) {
  const W = '#ffffff', c = (col) => (flash ? W : col), dark = '#0a0610';
  const G = (col, b) => { if (glowOn) setGlow(ctx, col, b); };
  const body = f.body, sec = f.second, ec = f.eye;
  ctx.save(); ctx.rotate(f.tilt || 0); ctx.scale(f.size || 1, f.size || 1);
  // things behind the head
  if (f.top === 'horns') { ctx.fillStyle = c(tint(sec, -0.3)); Draw.poly(ctx, [-9, -6, -5, -9, -12, -19]); Draw.poly(ctx, [7, -9, 11, -6, 14, -19]); }
  if (f.top === 'antlers') { ctx.strokeStyle = c('#8a5a2a'); ctx.lineWidth = 1.8; for (const s of [-1, 1]) { const bx = s < 0 ? -5 : 7; Draw.line(ctx, bx, -9, bx + s * 4, -20); Draw.line(ctx, bx + s * 2, -14, bx + s * 7, -16); Draw.line(ctx, bx + s * 3, -18, bx + s * 1, -23); } }
  if (f.top === 'antennae') { ctx.strokeStyle = c(tint(body, -0.4)); ctx.lineWidth = 1.2; Draw.line(ctx, -3, -9, -7, -19); Draw.line(ctx, 5, -9, 9, -19); ctx.fillStyle = c(ec); G(ec, 8); Draw.circ(ctx, -7, -19, 1.8); Draw.circ(ctx, 9, -19, 1.8); clearGlow(ctx); }
  if (f.top === 'cat') { ctx.fillStyle = c(tint(body, -0.15)); Draw.poly(ctx, [-10, -4, -3, -9, -10, -17]); Draw.poly(ctx, [5, -9, 11, -4, 12, -17]); ctx.fillStyle = c(tint(sec, 0.3)); Draw.poly(ctx, [-8.5, -6, -5, -8.5, -9, -13.5]); Draw.poly(ctx, [7, -8.5, 10, -6, 10.5, -13.5]); }
  if (f.top === 'flame') { const fl = Math.sin(t * 10) * 1.5; ctx.fillStyle = c('#ff7a1a'); G('#ff5a00', 12); Draw.poly(ctx, [-8, -6, -5, -18 - fl, -1, -11, 2, -22 + fl, 5, -11, 9, -17 - fl, 9, -6]); ctx.fillStyle = c('#ffd040'); Draw.poly(ctx, [-4, -7, -1, -14, 2, -16 + fl, 4, -9, 6, -7]); clearGlow(ctx); }
  // the head itself, in its new colour
  ctx.fillStyle = flash ? W : shade(ctx, 0, -1, 12, tint(body, 0.45), body, tint(body, -0.6));
  fzShapePath(ctx, f.shape, t); ctx.fill();
  // a pattern in the second colour, kept inside the head
  if (f.pattern !== 'none' && !flash) {
    ctx.save(); fzShapePath(ctx, f.shape, t); ctx.clip();
    ctx.fillStyle = sec; ctx.strokeStyle = sec;
    switch (f.pattern) {
      case 'stripes': for (let i = -16; i < 16; i += 6) { ctx.save(); ctx.translate(i, 0); ctx.rotate(0.5); ctx.fillRect(-1.3, -18, 2.6, 36); ctx.restore(); } break;
      case 'spots': for (const [x, y, r] of [[-6, -6, 2.6], [6, -8, 2], [-8, 4, 2.2], [8, 3, 1.8], [0, 8, 1.6]]) Draw.circ(ctx, x, y, r); break;
      case 'cracks': ctx.lineWidth = 1; ctx.strokeStyle = tint(body, -0.55); ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(-4, -7); ctx.lineTo(-1, -4); ctx.lineTo(-3, 0); ctx.moveTo(8, -9); ctx.lineTo(6, -5); ctx.lineTo(9, -2); ctx.stroke(); break;
      case 'stitches': ctx.lineWidth = 1; ctx.strokeStyle = tint(sec, -0.3); ctx.beginPath(); ctx.moveTo(-11, -6); ctx.quadraticCurveTo(0, -11, 11, -5); ctx.stroke(); for (let i = -8; i <= 8; i += 3) Draw.line(ctx, i, -10 + Math.abs(i) * 0.35, i, -6 + Math.abs(i) * 0.35); break;
      case 'freckles': for (const [x, y] of [[-6, 2], [-4, 3.5], [-7, 4], [7, 2], [9, 3.5], [6, 4]]) Draw.circ(ctx, x, y, 0.9); break;
      case 'bandit': ctx.fillRect(-14, -5, 28, 6.5); break;
      case 'swirl': ctx.lineWidth = 1.6; ctx.beginPath(); for (let a = 0; a < 14; a += 0.2) ctx.lineTo(-5 + Math.cos(a) * a * 0.55, -6 + Math.sin(a) * a * 0.55); ctx.stroke(); break;
    }
    ctx.restore();
  }
  if (f.top === 'floppy') { const flap = Math.sin(t * 6) * 0.15; ctx.fillStyle = c(tint(sec, -0.2)); Draw.ell(ctx, -10, 3, 4, 8.5, 0.35 + flap); Draw.ell(ctx, 9.5, 3, 4, 8.5, -0.35 - flap); }
  // eyes
  const eye = (x, y, r) => {
    if (f.eyes === 'x') { ctx.strokeStyle = c(ec); ctx.lineWidth = 1.6; G(ec, 8); Draw.line(ctx, x - r, y - r, x + r, y + r); Draw.line(ctx, x - r, y + r, x + r, y - r); clearGlow(ctx); return; }
    if (f.eyes === 'puppy') { ctx.fillStyle = c(dark); Draw.circ(ctx, x, y, r * 1.05); ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, x + r * 0.3, y - r * 0.35, r * 0.38); return; }
    if (f.eyes === 'sleepy') { ctx.fillStyle = c(dark); Draw.ell(ctx, x, y, r, r * 0.9); ctx.fillStyle = c(ec); G(ec, 8); Draw.circ(ctx, x + 0.4, y + 0.6, r * 0.45); clearGlow(ctx); ctx.fillStyle = c(tint(body, -0.25)); ctx.fillRect(x - r - 0.5, y - r - 0.5, 2 * r + 1, r + 0.3); return; }
    if (f.eyes === 'spiral') { ctx.fillStyle = c('#fffaf0'); Draw.circ(ctx, x, y, r * 1.05); ctx.strokeStyle = c(ec); ctx.lineWidth = 0.8; ctx.beginPath(); for (let a = 0; a < 11; a += 0.3) ctx.lineTo(x + Math.cos(a + t * 3) * a * 0.24, y + Math.sin(a + t * 3) * a * 0.24); ctx.stroke(); return; }
    ctx.fillStyle = c(dark); Draw.ell(ctx, x, y, r, f.eyes === 'hollow' ? r * 1.35 : r);
    ctx.fillStyle = c(ec); G(ec, 9); Draw.circ(ctx, x + 0.4, y, f.eyes === 'hollow' ? r * 0.3 : r * 0.5); clearGlow(ctx);
  };
  if (f.eyes === 'cyclops') {
    ctx.fillStyle = c('#fffaf0'); Draw.circ(ctx, 1, -2, 5.2);
    ctx.fillStyle = c(ec); G(ec, 8); Draw.circ(ctx, 2 + Math.sin(t) * 0.8, -2, 2.8); clearGlow(ctx);
    ctx.fillStyle = c(dark); Draw.circ(ctx, 2 + Math.sin(t) * 0.8, -2, 1.3);
  } else if (f.eyes === 'three') { eye(-3.5, -1, 2.3); eye(5, -1, 2.3); eye(0.8, -6.5, 2); }
  else {
    eye(-3.5, -1, 2.9); eye(5, -1, 2.9);
    if (f.eyes === 'angry') { ctx.fillStyle = c(tint(body, -0.7)); Draw.poly(ctx, [-7, -6, -0.5, -3.5, -7, -3.5]); Draw.poly(ctx, [9, -6, 2.5, -3.5, 9, -3.5]); }
  }
  // mouth
  ctx.strokeStyle = c(dark); ctx.fillStyle = c(dark); ctx.lineWidth = 1.2;
  switch (f.mouth) {
    case 'grin': ctx.beginPath(); ctx.arc(1, 3, 5, 0.3, Math.PI - 0.3); ctx.stroke(); break;
    case 'stitch': Draw.line(ctx, -4, 6, 6, 6); for (let i = -3; i <= 5; i += 2) Draw.line(ctx, i, 4.5, i, 7.5); break;
    case 'fangs': Draw.ell(ctx, 1, 6, 5, 2); ctx.fillStyle = c('#fffaf0'); Draw.poly(ctx, [-2.5, 4.5, -0.5, 4.5, -1.5, 8.5]); Draw.poly(ctx, [2.5, 4.5, 4.5, 4.5, 3.5, 8.5]); break;
    case 'scream': Draw.ell(ctx, 1, 6, 2.8, 3.8 + Math.sin(t * 6) * 0.6); break;
    case 'zigzag': ctx.beginPath(); ctx.moveTo(-5, 6); for (let i = 1; i <= 6; i++) ctx.lineTo(-5 + i * 2, i % 2 ? 4 : 7); ctx.stroke(); break;
    case 'tongue': ctx.beginPath(); ctx.arc(1, 4, 4, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.fillStyle = c('#ff6a8a'); Draw.ell(ctx, 2, 8.5 + Math.sin(t * 8) * 0.5, 1.8, 2.6); break;
    case 'teeth': Draw.rr(ctx, -4, 4, 10, 4.5, 2); ctx.fill(); ctx.fillStyle = c('#fffaf0'); for (let i = -3; i < 6; i += 2.2) ctx.fillRect(i, 4.2, 1.5, 1.8); break;
  }
  // hats on top
  if (f.top === 'crown') { ctx.fillStyle = c('#ffd040'); G('#ffb000', 6); Draw.poly(ctx, [-7, -9, 9, -9, 9, -17, 5, -12, 1, -18, -3, -12, -7, -17]); clearGlow(ctx); }
  if (f.top === 'tophat') { ctx.fillStyle = c('#141018'); Draw.rr(ctx, -10, -12, 21, 3, 1); ctx.fill(); Draw.rr(ctx, -6, -24, 13, 13, 1); ctx.fill(); ctx.fillStyle = c(sec); ctx.fillRect(-6, -15, 13, 2.5); }
  if (f.top === 'halo') { ctx.strokeStyle = c('#ffe880'); ctx.lineWidth = 1.8; G('#ffd040', 10); ctx.beginPath(); ctx.ellipse(1, -17, 8, 2.5, 0, 0, Math.PI * 2); ctx.stroke(); clearGlow(ctx); }
  if (f.top === 'spikes') { ctx.fillStyle = c(sec); Draw.poly(ctx, [-6, -8, -3, -17, 0, -9, 2, -19, 4, -9, 7, -16, 8, -7]); }
  if (f.top === 'sprout') { ctx.strokeStyle = c('#3a7a2a'); ctx.lineWidth = 1.4; Draw.line(ctx, 1, -10, 1, -17); ctx.fillStyle = c('#6ac83a'); Draw.ell(ctx, -2.5, -17, 3.5, 1.8, -0.4); Draw.ell(ctx, 4.5, -18, 3.5, 1.8, 0.4); }
  if (f.top === 'beanie') { ctx.fillStyle = c(sec); ctx.beginPath(); ctx.arc(0, -6, 11.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = c(tint(sec, -0.3)); ctx.fillRect(-12, -7.5, 24, 3); ctx.fillStyle = c(tint(sec, 0.4)); Draw.circ(ctx, 0, -18, 3); }
  if (f.top === 'wizard') { ctx.fillStyle = c(tint(sec, -0.35)); Draw.poly(ctx, [-12, -7, 13, -7, 4, -12, 8, -27, -3, -12]); ctx.fillStyle = c('#ffd040'); Draw.circ(ctx, 2, -16, 1.2); Draw.circ(ctx, 5, -21, 0.9); }
  ctx.restore();
}
// Dec 11, 2026: REAL fusions (like Pokemon fusions). One head gives the SHAPE and FACE, the other head
// gives its COLOURS (painted onto that shape, keeping all the shading) and its EARS / HORNS / HAT / HAIR,
// which grow out from behind. Each fusion is mixed its own way, so no two come out the same.
const FZ_BOX = 72, FZ_SCALE = 4, FZ_CX = 36, FZ_CY = 40;   // drawing area around a head (in head units)
const fzCache = {};
function fzRender(id, sx = 1, sy = 1) {   // draws one head big, off screen, and reads its pixels
  const n = FZ_BOX * FZ_SCALE, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const x = cv.getContext('2d'); x.translate(FZ_CX * FZ_SCALE, FZ_CY * FZ_SCALE); x.scale(FZ_SCALE * sx, FZ_SCALE * sy);
  drawHead(x, id, 0, { noShadow: true });
  return x.getImageData(0, 0, n, n);
}
function fzMainColors(px) {   // the 2 colours a head is mostly made of (outlines and tiny details skipped)
  const count = {};
  for (let i = 0; i < px.length; i += 16) {
    if (px[i + 3] < 220) continue;
    const r = px[i], g = px[i + 1], b = px[i + 2];
    if (r + g + b < 60) continue;
    const k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const c = count[k] || (count[k] = [0, 0, 0, 0]); c[0]++; c[1] += r; c[2] += g; c[3] += b;
  }
  const list = Object.values(count).sort((a, b) => b[0] - a[0]).map((c) => [c[1] / c[0], c[2] / c[0], c[3] / c[0]]);
  const far = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]);
  const one = list[0] || [160, 160, 160];
  const two = list.find((c) => far(c, one) > 90) || one.map((v) => v * 0.55);
  return [one, two];
}
function fzBodySize(px, n) {   // width and height of a head's main body (tall hats/horns above it don't count)
  let x0 = n, x1 = 0, y0 = n, y1 = 0;
  const top = (FZ_CY - 15) * FZ_SCALE, bot = (FZ_CY + 15) * FZ_SCALE;
  for (let y = top; y < bot; y++) for (let x = 0; x < n; x++) if (px[(y * n + x) * 4 + 3] > 120) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 > x0 ? [x1 - x0, y1 - y0] : [100, 100];
}
function fzEdgeDist(mask, n) {   // how far (in pixels) each pixel is from the outside of the head
  const D = new Float32Array(n * n); const BIG = 1e6;
  for (let i = 0; i < n * n; i++) D[i] = mask[i] ? BIG : 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; if (!D[i]) continue;
    let v = D[i]; if (x > 0) v = Math.min(v, D[i - 1] + 1); if (y > 0) { v = Math.min(v, D[i - n] + 1); if (x > 0) v = Math.min(v, D[i - n - 1] + 1.414); if (x < n - 1) v = Math.min(v, D[i - n + 1] + 1.414); } D[i] = x === 0 || y === 0 ? 0 : v; }
  for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) { const i = y * n + x; if (!D[i]) continue;
    let v = D[i]; if (x < n - 1) v = Math.min(v, D[i + 1] + 1); if (y < n - 1) { v = Math.min(v, D[i + n] + 1); if (x < n - 1) v = Math.min(v, D[i + n + 1] + 1.414); if (x > 0) v = Math.min(v, D[i + n - 1] + 1.414); } D[i] = x === n - 1 || y === n - 1 ? 0 : v; }
  return D;
}
const fzLum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] + 1;
function fzBuild(f) {
  const shapeId = f.swap ? f.b : f.a, colourId = f.swap ? f.a : f.b;
  const C = fzRender(colourId), S0 = fzRender(shapeId), n = C.width;
  // the new shape: stretched part of the way toward the other head's size
  let h0 = 0; for (const ch of String(f.id)) h0 = (h0 * 31 + ch.charCodeAt(0)) >>> 0;
  const [sw, sh] = fzBodySize(S0.data, n), [cw, ch2] = fzBodySize(C.data, n), pull = 0.45 + ((h0 >> 7) % 4) * 0.08;
  const clampS = (v) => Math.max(0.82, Math.min(1.22, v));
  const sx = clampS(1 + (cw / sw - 1) * pull), sy = clampS(1 + (ch2 / sh - 1) * pull);
  const S = (Math.abs(sx - 1) > 0.02 || Math.abs(sy - 1) > 0.02) ? fzRender(shapeId, sx, sy) : S0;
  const sp = S.data, cp = C.data;
  const takeFace = f.face === true;   // face swap turned OFF (it looked too glitchy)
  const [s1, s2] = fzMainColors(sp), [c1, c2] = fzMainColors(cp);
  // how much of the colour head's paint goes on (different for every fusion)
  const h = h0;
  const mix = [1, 0.9, 0.8, 0.95, 0.85][h % 5];
  const crossed = (h >> 3) % 3 === 0;   // sometimes the colours swap places (main <-> second colour)
  const t1 = crossed ? c2 : c1, t2 = crossed ? c1 : c2;
  const out = new ImageData(n, n), o = out.data;
  // shape-head pixels that are part of the body: is a pixel "mostly a main colour" (gets repainted)?
  const near = (r, g, b, m) => Math.abs(r - m[0]) + Math.abs(g - m[1]) + Math.abs(b - m[2]);
  const inS = new Uint8Array(n * n);
  for (let i = 0, j = 0; i < sp.length; i += 4, j++) if (sp[i + 3] > 120) inS[j] = 1;
  // grow the shape a little so the other head only shows where it really sticks out (ears, horns, hats, hair)
  const grow = new Uint8Array(n * n), R = 3 * FZ_SCALE;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inS[y * n + x]) {
    if (x > 0 && x < n - 1 && y > 0 && y < n - 1 && inS[y * n + x - 1] && inS[y * n + x + 1] && inS[(y - 1) * n + x] && inS[(y + 1) * n + x]) { grow[y * n + x] = 1; continue; }
    for (let dy = -R; dy <= R; dy += 2) for (let dx = -R; dx <= R; dx += 2) {
      const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && dx * dx + dy * dy <= R * R) grow[Y * n + X] = 1;
    }
  }
  for (let i = 0, j = 0; i < sp.length; i += 4, j++) {
    if (sp[i + 3] > 0) {
      // the shape head, repainted in the other head's colours (outlines, eyes, teeth stay as they are)
      const r = sp[i], g = sp[i + 1], b = sp[i + 2];
      const d1 = near(r, g, b, s1), d2 = near(r, g, b, s2), dmin = Math.min(d1, d2);
      let R2 = r, G2 = g, B2 = b;
      if (r + g + b > 50 && dmin < 170) {
        const src = d1 <= d2 ? s1 : s2, dst = d1 <= d2 ? t1 : t2;
        const k = Math.min(1.9, fzLum([r, g, b]) / fzLum(src));          // keep the shading
        const w = mix * (1 - dmin / 170 * 0.5);
        R2 = r * (1 - w) + Math.min(255, dst[0] * k) * w; G2 = g * (1 - w) + Math.min(255, dst[1] * k) * w; B2 = b * (1 - w) + Math.min(255, dst[2] * k) * w;
      }
      // where the shape head is see-through at its edge, the other head's extras can show behind it
      const a = sp[i + 3] / 255, under = !grow[j] && cp[i + 3] > 0 ? cp[i + 3] / 255 : 0;
      const A = a + under * (1 - a);
      o[i] = (R2 * a + cp[i] * under * (1 - a)) / (A || 1); o[i + 1] = (G2 * a + cp[i + 1] * under * (1 - a)) / (A || 1); o[i + 2] = (B2 * a + cp[i + 2] * under * (1 - a)) / (A || 1); o[i + 3] = A * 255;
    } else if (!grow[j] && cp[i + 3] > 0) {
      // the colour head's ears / horns / hat / hair, sticking out from behind
      o[i] = cp[i]; o[i + 1] = cp[i + 1]; o[i + 2] = cp[i + 2]; o[i + 3] = cp[i + 3];
    }
  }
  if (takeFace) {
    const inC = new Uint8Array(n * n);
    for (let i = 0, j = 0; i < cp.length; i += 4, j++) if (cp[i + 3] > 120) inC[j] = 1;
    const dS = fzEdgeDist(inS, n), dC = fzEdgeDist(inC, n), E = 2.6 * FZ_SCALE;
    const detail = (p, i, m1, m2) => { const r = p[i], g = p[i + 1], b = p[i + 2]; return r + g + b < 60 || Math.min(near(r, g, b, m1), near(r, g, b, m2)) >= 130; };
    // a) paint over this head's own face with its new skin colour (taken from the skin just around it)
    const skin = [0, 0, 0]; let cnt = 0;
    for (let i = 0, j = 0; i < sp.length; i += 4, j++) if (dS[j] > E && !detail(sp, i, s1, s2) && near(sp[i], sp[i + 1], sp[i + 2], s1) < near(sp[i], sp[i + 1], sp[i + 2], s2)) { skin[0] += o[i]; skin[1] += o[i + 1]; skin[2] += o[i + 2]; cnt++; }
    if (cnt) { skin[0] /= cnt; skin[1] /= cnt; skin[2] /= cnt; } else { skin[0] = t1[0]; skin[1] = t1[1]; skin[2] = t1[2]; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const j = y * n + x, i = j * 4;
      if (dS[j] > E && detail(sp, i, s1, s2)) { const sh2 = 1.12 - (y / n) * 0.3; o[i] = Math.min(255, skin[0] * sh2); o[i + 1] = Math.min(255, skin[1] * sh2); o[i + 2] = Math.min(255, skin[2] * sh2); }
    }
    // b) the other head's face (eyes, mouth, markings) goes on, wherever it lands inside the new head
    for (let j = 0; j < n * n; j++) {
      const i = j * 4;
      if (inS[j] && dS[j] > E * 0.6 && dC[j] > E && cp[i + 3] > 120 && detail(cp, i, c1, c2)) { o[i] = cp[i]; o[i + 1] = cp[i + 1]; o[i + 2] = cp[i + 2]; o[i + 3] = 255; }
    }
  }
  const cv = document.createElement('canvas'); cv.width = cv.height = n; cv.getContext('2d').putImageData(out, 0, 0);
  const white = document.createElement('canvas'); white.width = white.height = n;   // all-white copy for the hurt flash
  const wx = white.getContext('2d'); wx.drawImage(cv, 0, 0); wx.globalCompositeOperation = 'source-in'; wx.fillStyle = '#ffffff'; wx.fillRect(0, 0, n, n);
  return { cv, white };
}
function drawFusedHead(ctx, f, t, opts) {
  let img = fzCache[f.id];
  if (!img) { try { img = fzCache[f.id] = fzBuild(f); } catch (e) { img = null; } }
  if (!img) return;
  ctx.save();
  ctx.translate(0, Math.sin(t * 2.2 + (f.cut || 0)) * 0.35);   // a tiny bob so it still feels alive
  ctx.drawImage(opts.flash ? img.white : img.cv, -FZ_CX, -FZ_CY, FZ_BOX, FZ_BOX);
  ctx.restore();
}

// PHOTO MASKS: a photo YOU uploaded, worn as a round mask. It lives only in your own save on your own
// device: other players never see it (their game doesn't have the photo, so they see the Hollow Mask).
// To make one global, Oliver checks it and adds it to the game himself.
// ACCESSORIES for photo masks and the boss maker. Drawn in "head space" (the head is about 24 wide, centered at 0).
const ACCESSORIES = [['crown', '👑 Crown'], ['shades', '🕶️ Shades'], ['cap', '🧢 Cap'], ['tophat', '🎩 Top hat'], ['horns', '😈 Horns'], ['halo', '😇 Halo'],
  ['headphones', '🎧 Headphones'], ['chain', '⛓️ Gold chain'], ['mustache', '👨 Mustache'], ['bandana', '🧣 Bandana'], ['earrings', '💍 Earrings'], ['partyhat', '🥳 Party hat']];
function drawAccessories(ctx, list, flash) {
  if (!Array.isArray(list)) return;
  const c = (col) => (flash ? '#fff' : col), has = (k) => list.includes(k);
  ctx.save(); ctx.lineCap = 'round';
  if (has('halo')) { ctx.strokeStyle = c('#ffe680'); ctx.lineWidth = 1.6; if (!flash) setGlow(ctx, '#ffe680', 8); ctx.beginPath(); ctx.ellipse(0.5, -15, 8, 2.4, 0, 0, Math.PI * 2); ctx.stroke(); clearGlow(ctx); }
  if (has('horns')) { ctx.fillStyle = c('#c8202a'); Draw.poly(ctx, [-8, -8, -11, -17, -4, -10]); Draw.poly(ctx, [9, -8, 12, -17, 5, -10]); }
  if (has('headphones')) { ctx.strokeStyle = c('#1a1a2a'); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0.5, -1, 12.5, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.fillStyle = c('#ff3aa0'); Draw.rr(ctx, -14, -3, 5, 9, 2); ctx.fill(); Draw.rr(ctx, 10, -3, 5, 9, 2); ctx.fill(); }
  if (has('bandana')) { ctx.fillStyle = c('#d8202a'); ctx.beginPath(); ctx.moveTo(-10.5, 2); ctx.lineTo(11.5, 2); ctx.lineTo(0.5, 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (const [x, y] of [[-4, 4.5], [5, 4.5], [0.5, 8]]) Draw.circ(ctx, x, y, 0.7); }
  if (has('mustache')) { ctx.fillStyle = c('#2a1a10'); ctx.beginPath(); ctx.moveTo(0.5, 4); ctx.quadraticCurveTo(-4, 2.6, -7, 5.6); ctx.quadraticCurveTo(-3, 5.2, 0.5, 5.4); ctx.quadraticCurveTo(4, 5.2, 8, 5.6); ctx.quadraticCurveTo(5, 2.6, 0.5, 4); ctx.fill(); }
  if (has('shades')) { ctx.fillStyle = c('#0a0a10'); Draw.rr(ctx, -8, -3, 7, 4.6, 1.8); ctx.fill(); Draw.rr(ctx, 1.6, -3, 7, 4.6, 1.8); ctx.fill(); ctx.fillRect(-1.2, -2, 3, 1); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-7, -2.4, 2.2, 0.8); ctx.fillRect(2.6, -2.4, 2.2, 0.8); }
  if (has('earrings')) { ctx.strokeStyle = c('#ffd23a'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(-10.6, 5, 2.2, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(11.6, 5, 2.2, 0, Math.PI * 2); ctx.stroke(); }
  if (has('chain')) { ctx.strokeStyle = c('#ffd23a'); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(0.5, 17, 9, 10); ctx.stroke(); ctx.fillStyle = c('#ffd23a'); Draw.circ(ctx, 0.5, 14.2, 2); }
  if (has('cap')) { ctx.fillStyle = c('#2a6ad8'); ctx.beginPath(); ctx.ellipse(0.5, -7, 11.5, 7, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-11, -8, 23, 2.6); ctx.fillStyle = c('#1a4aa8'); Draw.ell(ctx, 6, -7, 10, 2); }
  if (has('tophat')) { ctx.fillStyle = c('#14141a'); Draw.ell(ctx, 0.5, -10, 13, 2.6); ctx.fillRect(-7, -24, 15, 14); ctx.fillStyle = c('#c8202a'); ctx.fillRect(-7, -13.5, 15, 2.4); }
  if (has('partyhat')) { ctx.fillStyle = c('#ff5ac8'); Draw.poly(ctx, [-6, -10, 7, -10, 0.5, -26]); ctx.fillStyle = c('#ffd23a'); Draw.circ(ctx, 0.5, -26, 2); ctx.fillStyle = c('#5ae8ff'); Draw.circ(ctx, -1.6, -15, 1.1); Draw.circ(ctx, 2.6, -19, 1.1); }
  if (has('crown')) { ctx.fillStyle = c('#ffd23a'); Draw.poly(ctx, [-8, -9, -9, -19, -4, -14, 0.5, -21, 5, -14, 10, -19, 9, -9]); ctx.fillStyle = c('#e0202a'); Draw.circ(ctx, 0.5, -13, 1.5); }
  ctx.restore();
}
// the SPORTS PACK (all our own designs: no real players or team logos)
function drawSportsHead(ctx, id, t, flash) {
  const c = (col) => (flash ? '#fff' : col), skin = c('#e0a880');
  const eyes = (y = 0) => { ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, -3.4, y, 2.4, 2.6); Draw.ell(ctx, 4.4, y, 2.4, 2.6); ctx.fillStyle = c('#1a1410'); Draw.circ(ctx, -3, y + 0.3, 1.3); Draw.circ(ctx, 4.8, y + 0.3, 1.3); };
  const smile = (y = 5) => { ctx.strokeStyle = c('#3a1a10'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0.8, y - 1.5, 3, 0.3, Math.PI - 0.3); ctx.stroke(); };
  const face = () => { ctx.fillStyle = skin; Draw.ell(ctx, 0.5, 0, 10.5, 11.5); };
  const band = (col) => { ctx.fillStyle = c(col); ctx.fillRect(-10.5, -7, 22, 3.4); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-10.5, -7, 22, 0.8); };
  const hair = (col) => { ctx.fillStyle = c(col); ctx.beginPath(); ctx.ellipse(0.5, -5, 11.2, 8, 0, Math.PI, Math.PI * 2); ctx.fill(); };
  const helmet = (col, stripe) => {
    ctx.fillStyle = c(col); ctx.beginPath(); ctx.ellipse(0.5, -2, 12.4, 12.6, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.fillRect(-11.9, -2, 24.8, 7);
    ctx.fillStyle = c(stripe); ctx.fillRect(-1, -14.4, 3, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; Draw.ell(ctx, -5, -9, 4, 2, -0.5);
    ctx.fillStyle = skin; Draw.rr(ctx, -6.5, -2, 14, 12, 4); ctx.fill(); eyes(1.5);
    ctx.strokeStyle = c('#c8c8d0'); ctx.lineWidth = 1.4; for (const y of [5, 8]) Draw.line(ctx, -8, y, 9, y); Draw.line(ctx, 0.5, 4, 0.5, 10); Draw.line(ctx, -8, 3, -8, 10); Draw.line(ctx, 9, 3, 9, 10);   // facemask
  };
  const battingHelmet = (col) => {
    face(); eyes(1); ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-6, 3.6, 4, 1.2); ctx.fillRect(3, 3.6, 4, 1.2);   // eye black
    smile(8);
    ctx.fillStyle = c(col); ctx.beginPath(); ctx.ellipse(0.5, -3, 11.6, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
    Draw.rr(ctx, -4, -4.4, 17, 3, 1.4); ctx.fill();   // brim
    Draw.ell(ctx, -10, 0, 3.4, 5);                     // ear flap
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; Draw.ell(ctx, -3, -9, 4, 1.8, -0.3);
  };
  switch (id) {
    case 'sp_basketball': {
      ctx.fillStyle = c('#ff8a2a'); Draw.circ(ctx, 0.5, 0, 11.5);
      ctx.strokeStyle = c('#2a1408'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0.5, 0, 11.5, 0, Math.PI * 2); ctx.stroke();
      Draw.line(ctx, -11, 0, 12, 0); Draw.line(ctx, 0.5, -11.5, 0.5, 11.5);
      ctx.beginPath(); ctx.arc(-14, 0, 10, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(15, 0, 10, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
      eyes(-3); smile(5); break;
    }
    case 'sp_soccerball': {
      ctx.fillStyle = c('#f6f6f6'); Draw.circ(ctx, 0.5, 0, 11.5);
      ctx.fillStyle = c('#1a1a1a'); const pent = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); };
      pent(0.5, -8, 3.2); pent(-8.5, 3, 2.8); pent(9.5, 3, 2.8); pent(-4, 9.4, 2.4); pent(5, 9.4, 2.4);
      ctx.strokeStyle = c('#1a1a1a'); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(0.5, 0, 11.5, 0, Math.PI * 2); ctx.stroke();
      eyes(-1); smile(5); break;
    }
    case 'sp_baseball': {
      ctx.fillStyle = c('#f4efe4'); Draw.circ(ctx, 0.5, 0, 11.5);
      ctx.strokeStyle = c('#d0202a'); ctx.lineWidth = 0.9;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(0.5 + s * 16, 0, 10, Math.PI / 2 + s * Math.PI / 2 - 0.9, Math.PI / 2 + s * Math.PI / 2 + 0.9); ctx.stroke();
        for (let k = -3; k <= 3; k++) { const a = Math.PI / 2 + s * Math.PI / 2 + k * 0.25, x = 0.5 + s * 16 + Math.cos(a) * 10, y = Math.sin(a) * 10; Draw.line(ctx, x - 1.2, y - 0.8, x + 1.2, y + 0.8); } }
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(0.5, 0, 11.5, 0, Math.PI * 2); ctx.stroke();
      eyes(-1); smile(5); break;
    }
    case 'sp_football': {
      ctx.fillStyle = c('#8a4a2a'); Draw.ell(ctx, 0.5, 0, 13, 10);
      ctx.strokeStyle = c('#f0f0f0'); ctx.lineWidth = 1.4; Draw.line(ctx, -9, -5.6, -9, 5.6); Draw.line(ctx, 10, -5.6, 10, 5.6);
      Draw.line(ctx, -4, -8.6, 5, -8.6); ctx.lineWidth = 1; for (let i = -3; i <= 4; i += 1.75) Draw.line(ctx, i, -10, i, -7.2);   // laces
      eyes(0); smile(6); break;
    }
    case 'sp_qb': helmet('#2a5aff', '#ffffff'); break;
    case 'sp_goldenqb': if (!flash) setGlow(ctx, '#ffd04a', 14); helmet('#ffc83a', '#ffffff'); clearGlow(ctx); ctx.fillStyle = c('#fff8c0'); for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1; Draw.circ(ctx, Math.cos(a) * 15, Math.sin(a) * 15 - 2, 0.8); } break;
    case 'sp_slugger': battingHelmet('#d0202a'); break;
    case 'sp_hrking': battingHelmet('#1a2a6a'); ctx.fillStyle = c('#ffd04a'); Draw.poly(ctx, [-7, -11, -8, -18, -3.5, -14, 0.5, -20, 4.5, -14, 9, -18, 8, -11]); ctx.fillStyle = c('#ff3a5a'); Draw.circ(ctx, 0.5, -13.5, 1.3); break;
    case 'sp_striker': { face(); hair('#3a2414'); ctx.fillStyle = c('#3a2414'); Draw.poly(ctx, [-9, -6, -2, -13, 6, -14, 11, -8, 4, -10]); band('#2ac85a'); eyes(1); smile(7); break; }
    case 'sp_goldenboot': {
      face(); ctx.fillStyle = c('#ffd84a'); ctx.beginPath(); ctx.ellipse(0.5, -5, 11.4, 8.4, 0, Math.PI, Math.PI * 2); ctx.fill();
      for (let k = 0; k < 5; k++) Draw.poly(ctx, [-9 + k * 4.4, -8, -7 + k * 4.4, -16 - (k % 2) * 2, -4.5 + k * 4.4, -8]);   // spiky gold hair
      eyes(1); smile(7); ctx.fillStyle = c('#ffffff'); ctx.font = '900 6px Nunito, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = c('#2a2a2a'); Draw.rr(ctx, -12, 6, 6, 5, 1.2); ctx.fill(); ctx.fillStyle = c('#ffd04a'); ctx.fillText('C', -9, 10.2);   // captain band
      if (!flash) { ctx.fillStyle = 'rgba(255,230,120,0.8)'; for (let k = 0; k < 3; k++) { const a = t * 2.5 + k * 2.1; Draw.circ(ctx, Math.cos(a) * 15, Math.sin(a) * 14 - 3, 0.8); } }
      break;
    }
    case 'sp_hooper': { face(); hair('#1a1410'); band('#ff6a1a'); eyes(1); smile(7); ctx.fillStyle = 'rgba(160,220,255,0.7)'; Draw.ell(ctx, 9, -1, 0.9, 1.5); break; }
    case 'sp_dunkking': {
      if (!flash) { for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#ffb02a' : '#ff4a1a'; const x = -9 + k * 4.4, h = 8 + Math.sin(t * 10 + k) * 2.5; Draw.poly(ctx, [x - 2.4, -8, x, -8 - h, x + 2.4, -8]); } }   // flames
      face(); hair('#1a1410'); band('#ff3a1a'); ctx.fillStyle = c('#ffd04a'); Draw.circ(ctx, 0.5, -5.3, 1.3); eyes(1); smile(7); break;
    }
  }
}
// the multiplayer RANK skins
function drawRankHead(ctx, id, t, flash) {
  const c = (col) => (flash ? '#fff' : col);
  if (id === 'mp_gold') {
    if (!flash) setGlow(ctx, '#ffd04a', 12); ctx.fillStyle = c('#ffd04a'); Draw.ell(ctx, 0.5, -1, 10.5, 11); clearGlow(ctx);
    ctx.fillStyle = c('#b8860b'); Draw.ell(ctx, -3.6, -1, 2.8, 3.2); Draw.ell(ctx, 4.6, -1, 2.8, 3.2); Draw.poly(ctx, [0.5, 2.5, -1, 5, 2, 5]);
    ctx.fillStyle = c('#fff8d0'); for (let i = 0; i < 5; i++) ctx.fillRect(-4 + i * 2, 7, 1.4, 2.2);
    ctx.fillStyle = c('#3aa84a'); for (let k = 0; k < 5; k++) { Draw.ell(ctx, -9 + k * 1.2, -8 + k * 1.6, 2.4, 1.2, -0.8 + k * 0.3); Draw.ell(ctx, 10 - k * 1.2, -8 + k * 1.6, 2.4, 1.2, 0.8 - k * 0.3); }   // laurel
  } else if (id === 'mp_diamond') {
    if (!flash) setGlow(ctx, '#7ae8ff', 14); ctx.fillStyle = c('#bff6ff'); Draw.poly(ctx, [0.5, -14, 11, -4, 9, 9, -8, 9, -10, -4]); clearGlow(ctx);
    ctx.fillStyle = c('#2a6a8a'); Draw.rr(ctx, -7, -2, 15, 5, 2); ctx.fill();   // visor
    ctx.fillStyle = c('#9affff'); Draw.rr(ctx, -5, -1, 4, 2, 1); ctx.fill(); Draw.rr(ctx, 2, -1, 4, 2, 1); ctx.fill();
    ctx.strokeStyle = c('#5ab8d8'); ctx.lineWidth = 0.6; Draw.line(ctx, 0.5, -14, 0.5, -2); Draw.line(ctx, -10, -4, 11, -4);
  } else if (id === 'founder') {   // OG FOUNDER: black-and-gold skull, glowing purple eyes, a gold crown with "OG"
    const g = ctx.createLinearGradient(-10, -12, 10, 12); g.addColorStop(0, c('#2a2238')); g.addColorStop(1, c('#0e0a16'));
    ctx.fillStyle = g; Draw.ell(ctx, 0.5, -1, 10.5, 11);
    ctx.strokeStyle = c('#ffd04a'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0.5, -1, 10.5, 11, 0, 0, Math.PI * 2); ctx.stroke();
    if (!flash) setGlow(ctx, '#b86aff', 12); ctx.fillStyle = c('#c88aff'); Draw.ell(ctx, -3.6, -1, 2.8, 3.2); Draw.ell(ctx, 4.6, -1, 2.8, 3.2); clearGlow(ctx);
    ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -3.6, -1.4, 0.9); Draw.circ(ctx, 4.6, -1.4, 0.9);
    ctx.fillStyle = c('#ffd04a'); Draw.poly(ctx, [0.5, 2.6, -1, 5, 2, 5]); for (let i = 0; i < 5; i++) ctx.fillRect(-4 + i * 2, 7, 1.4, 2.2);
    ctx.fillStyle = c('#ffd04a'); Draw.poly(ctx, [-8, -9, -9, -17, -4.5, -13, 0.5, -19, 5.5, -13, 10, -17, 9, -9]);
    ctx.fillStyle = c('#1a0a2a'); ctx.font = '900 5px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OG', 0.5, -12);
    if (!flash) { ctx.fillStyle = 'rgba(200,140,255,0.8)'; for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1; Draw.circ(ctx, Math.cos(a) * 14, Math.sin(a) * 14 - 2, 0.9); } }   // sparkles orbiting
  } else if (id === 'mp_legend') {
    if (!flash) setGlow(ctx, '#ff5aff', 16); const g = ctx.createLinearGradient(-10, -10, 10, 10); g.addColorStop(0, c('#ff5aff')); g.addColorStop(1, c('#5a8aff'));
    ctx.fillStyle = g; Draw.ell(ctx, 0.5, 0, 10.5, 11); clearGlow(ctx);
    ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, -3.6, 0, 2.6, 2.2); Draw.ell(ctx, 4.6, 0, 2.6, 2.2);
    ctx.fillStyle = c('#1a0a2a'); Draw.circ(ctx, -3.4, 0.2, 1.2); Draw.circ(ctx, 4.8, 0.2, 1.2);
    ctx.fillStyle = c('#ffd04a'); Draw.poly(ctx, [-8, -8, -9, -17, -4, -12, 0.5, -19 + Math.sin(t * 4), 5, -12, 10, -17, 9, -8]);   // crown
    ctx.fillStyle = c('#ff3a5a'); Draw.circ(ctx, 0.5, -11, 1.4);
  }
}
// the long-streak skins
function drawStreakHead(ctx, id, t, flash) {
  const c = (col) => (flash ? '#fff' : col);
  if (id === 'auroraskull') {
    const g = ctx.createLinearGradient(-11, -12, 11, 12); g.addColorStop(0, c('#7affc8')); g.addColorStop(0.5, c('#5ac8ff')); g.addColorStop(1, c('#c87aff'));
    if (!flash) setGlow(ctx, '#7affc8', 12); ctx.fillStyle = g; Draw.ell(ctx, 0.5, -1, 10.5, 11); clearGlow(ctx);
    ctx.fillStyle = c('#0a1a2a'); Draw.ell(ctx, -3.6, -1, 3, 3.4); Draw.ell(ctx, 4.6, -1, 3, 3.4); Draw.poly(ctx, [0.5, 2.5, -1, 5, 2, 5]);
    ctx.fillStyle = c('#ffffff'); for (let i = 0; i < 5; i++) ctx.fillRect(-4 + i * 2, 7, 1.4, 2.4);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.7; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-10, -6 + k * 3); ctx.quadraticCurveTo(0, -10 + k * 3 + Math.sin(t * 2 + k) * 2, 11, -6 + k * 3); ctx.stroke(); }
  } else if (id === 'goldphoenix') {
    ctx.fillStyle = c('#ff5a1a'); for (let k = 0; k < 5; k++) { const a = -2.4 + k * 0.45; Draw.poly(ctx, [0, -6, Math.cos(a) * 18, Math.sin(a) * 18 - 4 + Math.sin(t * 6 + k), Math.cos(a + 0.2) * 10, Math.sin(a + 0.2) * 10 - 4]); }   // flame crest
    if (!flash) setGlow(ctx, '#ffb02a', 12); ctx.fillStyle = c('#ffc83a'); Draw.ell(ctx, 0.5, 0, 10, 10.5); clearGlow(ctx);
    ctx.fillStyle = c('#ff8a1a'); Draw.poly(ctx, [6, 1, 15, 3, 6, 5]);   // beak
    ctx.fillStyle = c('#1a0a04'); Draw.circ(ctx, 2.5, -2, 1.6); ctx.fillStyle = '#fff'; Draw.circ(ctx, 3, -2.5, 0.5);
  } else if (id === 'cosmicmask') {
    ctx.fillStyle = c('#140a3a'); Draw.ell(ctx, 0.5, 0, 10.5, 11.5); ctx.strokeStyle = c('#8a6aff'); ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0.5, 0, 10.5, 11.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const a = i * 2.4, r = (i * 7) % 9; Draw.circ(ctx, Math.cos(a) * r + 0.5, Math.sin(a) * r, i % 4 === 0 ? 0.9 : 0.45); }
    if (!flash) setGlow(ctx, '#c8aaff', 10); ctx.fillStyle = c('#e8dcff'); Draw.ell(ctx, -3.6, -1, 2.6, 1.6, -0.2); Draw.ell(ctx, 4.6, -1, 2.6, 1.6, 0.2); clearGlow(ctx);
  } else if (id === 'diamondking') {
    if (!flash) setGlow(ctx, '#9af4ff', 12); ctx.fillStyle = c('#bff8ff'); Draw.poly(ctx, [0.5, -10, 10, -2, 6, 10, -5, 10, -9, -2]); clearGlow(ctx);
    ctx.strokeStyle = c('#5ab8d8'); ctx.lineWidth = 0.6; for (const [a, b, x, y] of [[0.5, -10, -2, 10], [0.5, -10, 3, 10], [-9, -2, 10, -2]]) Draw.line(ctx, a, b, x, y);
    ctx.fillStyle = c('#0a2a3a'); Draw.circ(ctx, -2.6, 1, 1.4); Draw.circ(ctx, 3.6, 1, 1.4);
    ctx.fillStyle = c('#ffd23a'); Draw.poly(ctx, [-6, -9, -7, -16, -3, -12, 0.5, -18, 4, -12, 8, -16, 7, -9]);
  } else if (id === 'eternalflame') {
    if (!flash) setGlow(ctx, '#ff5a2a', 16);
    for (const [col, s] of [['#ff3a1a', 1.1], ['#ff8a1a', 0.85], ['#ffd23a', 0.6]]) { ctx.fillStyle = c(col); ctx.beginPath(); ctx.moveTo(0.5, -18 * s + Math.sin(t * 8) * 1.5); ctx.quadraticCurveTo(12 * s, -4 * s, 8 * s, 9 * s); ctx.quadraticCurveTo(0.5, 14 * s, -7 * s, 9 * s); ctx.quadraticCurveTo(-11 * s, -4 * s, 0.5, -18 * s + Math.sin(t * 8) * 1.5); ctx.fill(); }
    clearGlow(ctx); ctx.fillStyle = c('#2a0a04'); Draw.ell(ctx, -2.6, 2, 1.4, 2); Draw.ell(ctx, 3.6, 2, 1.4, 2);
  }
}
const PHOTO_IMGS = {};
function drawPhotoMask(ctx, c, flash) {
  let im = PHOTO_IMGS[c.id];
  if (!im) { im = PHOTO_IMGS[c.id] = new Image(); im.src = c.photo; }
  ctx.save(); ctx.beginPath(); ctx.arc(0.5, -0.5, 11.5, 0, Math.PI * 2); ctx.fillStyle = '#2a1a3a'; ctx.fill(); ctx.clip();
  if (im.complete && im.naturalWidth && !flash) ctx.drawImage(im, -11, -12, 23, 23); else if (flash) { ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = flash ? '#fff' : '#ffd23a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0.5, -0.5, 11.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; Draw.ell(ctx, -4, -6, 3.5, 2, -0.5);
  drawAccessories(ctx, c.acc, flash);
}
function customAsHead(c) {
  if (c.photo) return { id: c.id, set: 'mine', name: c.name, price: 0, accent: '#ffd23a', custom: c, stats: {}, perk: 'Your own PHOTO MASK! Only you can see it. (Want it in everyone\'s game? Show Oliver.)' };
  if (c.fuse) {
    const A = headById(c.a), B = headById(c.b);
    return { id: c.id, set: 'mine', name: c.name, price: 0, accent: c.tint, fused: c, stats: c.stats || {},
      perk: `Fusion of ${A.name} + ${B.name}: has both their powers!` };
  }
  const pw = MAKER.powers.find((p) => p[0] === c.power) || MAKER.powers[0];
  return { id: c.id, set: 'mine', name: c.name, price: 0, accent: c.color, custom: c,
    perk: 'Made by you!' + (pw[0] === 'none' ? '' : ' Power: ' + pw[1]), stats: pw[2] };
}
function headById(id) {
  const h = HEADS.find((x) => x.id === id);
  if (h) return h;
  const c = customHead(id);
  return c ? customAsHead(c) : HEADS[0];
}
// ---- Pocket Monster drawing helpers ----
function pkEyes(ctx, c, dark, k = 1) {   // big shiny cartoon eyes
  ctx.fillStyle = c(dark); Draw.ell(ctx, -3.4, -1.4, 1.9 * k, 2.3 * k); Draw.ell(ctx, 5.4, -1.4, 1.9 * k, 2.3 * k);
  ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -2.8, -2.3, 0.75 * k); Draw.circ(ctx, 6, -2.3, 0.75 * k); Draw.circ(ctx, -3.9, -0.4, 0.35); Draw.circ(ctx, 4.9, -0.4, 0.35);
}
function pkCheeks(ctx, c, col) { ctx.globalAlpha = 0.55; ctx.fillStyle = c(col); Draw.ell(ctx, -6.6, 2.6, 1.8, 1.1); Draw.ell(ctx, 8.6, 2.6, 1.8, 1.1); ctx.globalAlpha = 1; }
function pkOlive(ctx, c, x, y) {   // the olive freckle every Pocket Monster has under its eye
  ctx.fillStyle = c('#6f7f2a'); Draw.ell(ctx, x, y, 1.15, 0.85, -0.3);
  ctx.fillStyle = c('#a8b850'); Draw.ell(ctx, x - 0.35, y - 0.25, 0.4, 0.25, -0.3);
  ctx.fillStyle = c('#d8402a'); Draw.circ(ctx, x + 0.45, y + 0.1, 0.32);
}
// mix a #rrggbb colour toward white (amt > 0) or black (amt < 0)
function tint(hex, amt) {
  const n = parseInt(hex.slice(1), 16), to = amt > 0 ? 255 : 0, a = Math.abs(amt);
  const ch = (v) => Math.round(v + (to - v) * a);
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
function drawCustomHead(ctx, h, t, flash, glowOn) {
  const W = '#ffffff';
  const c = (col) => (flash ? W : col);
  const G = (col, b) => { if (glowOn) setGlow(ctx, col, b); };
  const S = (cx, cy, r) => (flash ? W : shade(ctx, cx, cy, r, tint(h.color, 0.45), h.color, tint(h.color, -0.6)));
  const ec = h.eyeColor, dark = '#0a0610';
  // hats that sit behind the head
  if (h.hat === 'horns') { ctx.fillStyle = c('#8a0a14'); Draw.poly(ctx, [-9, -6, -5, -9, -12, -18]); Draw.poly(ctx, [7, -9, 11, -6, 14, -18]); }
  if (h.hat === 'antennae') {
    ctx.strokeStyle = c(tint(h.color, -0.4)); ctx.lineWidth = 1.2;
    Draw.line(ctx, -3, -9, -7, -19); Draw.line(ctx, 5, -9, 9, -19);
    ctx.fillStyle = c(ec); G(ec, 8); Draw.circ(ctx, -7, -19, 1.8); Draw.circ(ctx, 9, -19, 1.8); clearGlow(ctx);
  }
  // head shape
  ctx.fillStyle = S(0, -1, 12);
  switch (h.shape) {
    case 'skull': Draw.circ(ctx, 0, -2, 11); Draw.rr(ctx, -6.5, 4, 14, 8, 3); ctx.fill(); break;
    case 'box': Draw.rr(ctx, -10.5, -11, 21, 21, 4); ctx.fill(); break;
    case 'tall': Draw.ell(ctx, 0, -3, 9, 14); break;
    case 'ghost': {
      ctx.beginPath(); ctx.arc(0, -2, 11, Math.PI, 0);
      for (let i = 0; i <= 4; i++) ctx.lineTo(11 - i * 5.5, 10 + (i % 2 ? -3 : 0) + Math.sin(t * 4 + i) * 1.2);
      ctx.closePath(); ctx.fill(); break;
    }
    default: Draw.circ(ctx, 0, 0, 11.5);
  }
  // eyes
  const eye = (x, y, r) => {
    if (h.eyes === 'x') { ctx.strokeStyle = c(ec); ctx.lineWidth = 1.6; G(ec, 8); Draw.line(ctx, x - r, y - r, x + r, y + r); Draw.line(ctx, x - r, y + r, x + r, y - r); clearGlow(ctx); return; }
    ctx.fillStyle = c(dark); Draw.ell(ctx, x, y, r, h.eyes === 'hollow' ? r * 1.35 : r);
    ctx.fillStyle = c(ec); G(ec, 9); Draw.circ(ctx, x + 0.4, y, h.eyes === 'hollow' ? r * 0.3 : r * 0.5); clearGlow(ctx);
  };
  if (h.eyes === 'cyclops') {
    ctx.fillStyle = c('#fffaf0'); Draw.circ(ctx, 1, -2, 5.2);
    ctx.fillStyle = c(ec); G(ec, 8); Draw.circ(ctx, 2 + Math.sin(t) * 0.8, -2, 2.8); clearGlow(ctx);
    ctx.fillStyle = c(dark); Draw.circ(ctx, 2 + Math.sin(t) * 0.8, -2, 1.3);
  } else if (h.eyes === 'three') {
    eye(-3.5, -1, 2.3); eye(5, -1, 2.3); eye(0.8, -6.5, 2);
  } else {
    eye(-3.5, -1, 2.9); eye(5, -1, 2.9);
    if (h.eyes === 'angry') { ctx.fillStyle = c(tint(h.color, -0.7)); Draw.poly(ctx, [-7, -6, -0.5, -3.5, -7, -3.5]); Draw.poly(ctx, [9, -6, 2.5, -3.5, 9, -3.5]); }
  }
  // mouth
  ctx.strokeStyle = c(dark); ctx.fillStyle = c(dark); ctx.lineWidth = 1.2;
  switch (h.mouth) {
    case 'grin': ctx.beginPath(); ctx.arc(1, 3, 5, 0.3, Math.PI - 0.3); ctx.stroke(); break;
    case 'stitch': Draw.line(ctx, -4, 6, 6, 6); for (let i = -3; i <= 5; i += 2) Draw.line(ctx, i, 4.5, i, 7.5); break;
    case 'fangs': Draw.ell(ctx, 1, 6, 5, 2); ctx.fillStyle = c('#fffaf0'); Draw.poly(ctx, [-2.5, 4.5, -0.5, 4.5, -1.5, 8.5]); Draw.poly(ctx, [2.5, 4.5, 4.5, 4.5, 3.5, 8.5]); break;
    case 'scream': Draw.ell(ctx, 1, 6, 2.8, 3.8 + Math.sin(t * 6) * 0.6); break;
    case 'zigzag': ctx.beginPath(); ctx.moveTo(-5, 6); for (let i = 1; i <= 6; i++) ctx.lineTo(-5 + i * 2, i % 2 ? 4 : 7); ctx.stroke(); break;
  }
  // hats on top
  if (h.hat === 'crown') { ctx.fillStyle = c('#ffd040'); G('#ffb000', 6); Draw.poly(ctx, [-7, -9, 9, -9, 9, -17, 5, -12, 1, -18, -3, -12, -7, -17]); clearGlow(ctx); }
  if (h.hat === 'tophat') { ctx.fillStyle = c('#141018'); Draw.rr(ctx, -10, -12, 21, 3, 1); ctx.fill(); Draw.rr(ctx, -6, -24, 13, 13, 1); ctx.fill(); ctx.fillStyle = c('#c8102e'); ctx.fillRect(-6, -15, 13, 2.5); }
  if (h.hat === 'halo') { ctx.strokeStyle = c('#ffe880'); ctx.lineWidth = 1.8; G('#ffd040', 10); ctx.beginPath(); ctx.ellipse(1, -17, 8, 2.5, 0, 0, Math.PI * 2); ctx.stroke(); clearGlow(ctx); }
}
function headStats(id) {
  return Object.assign({ dmg: 1, speed: 1, jump: 1, dash: 1, dashCd: 1, reach: 1, pogo: 1, boltCd: 1, floaty: 1,
    airJumps: 0, spinCd: 1, magnet: 1, atkCd: 1, shield: 0, light: 1, airDashes: 0, chaseSlow: 0, pad: 1, dropDelay: 1,
    shardMul: 1, coyote: 1, dashSafe: 0, crumbleSlow: 1, doubleBolt: 0, airJumpPow: 1, goat: 0, spinAlways: 0, eatAll: 0, eatBoss: 0, minigun: 0, squirt: 0, cash: 1, pounce: 0 }, headById(id).stats);
}

const Draw = {
  rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
  ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); },
  circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); },
  poly(ctx, p) {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath(); ctx.fill();
  },
  line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); },
};

function setGlow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
function clearGlow(ctx) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

// Radial "sphere" shading: light from the upper-left, shadow at the lower-right.
function shade(ctx, cx, cy, r, light, mid, dark) {
  const g = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r * 1.25);
  g.addColorStop(0, light); g.addColorStop(0.5, mid); g.addColorStop(1, dark);
  return g;
}
function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

/**
 * Draw a head centred at (0,0), facing right, roughly 26px wide.
 * opts: { flash: bool (draw all white), glow: bool }
 */
function drawHead(ctx, id, t, opts = {}) {
  const flash = !!opts.flash;
  const glowOn = opts.glow !== false && !flash;
  const W = '#ffffff';
  const S = (light, mid, dark, cx = 0, cy = 0, r = 12) => (flash ? W : shade(ctx, cx, cy, r, light, mid, dark));
  const c = (col) => (flash ? W : col);
  const G = (col, b) => { if (glowOn) setGlow(ctx, col, b); };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // soft contact shadow under every head (sits on the shoulders)
  if (!flash && !opts.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; Draw.ell(ctx, 1, 11, 10, 3); }

  if (typeof id === 'string' && id.startsWith('sr_')) { drawSkullrun(ctx, id, t, flash); ctx.restore(); return; }
  if (typeof id === 'string' && id.startsWith('hs_') && typeof HEIST_COUNT !== 'undefined') { drawHeistHead(ctx, id, t, flash); ctx.restore(); return; }   // Palm Bay Pack
  const mine = customHead(id);
  if (!mine && typeof id === 'string' && id.startsWith('pm_')) id = 'mask';   // someone else's photo mask: you only see the Hollow Mask
  if (mine) {
    if (mine.photo) drawPhotoMask(ctx, mine, flash);
    else if (mine.fuse) drawFusedHead(ctx, mine, t, { flash, glow: opts.glow });
    else drawCustomHead(ctx, mine, t, flash, glowOn);
    ctx.restore(); return;
  }
  if (id === 'totem') {   // the PET TOTEM POLE: Ralph on the bottom, Rosie in the middle, MJ on top, on a carved wooden pole with wings
    ctx.fillStyle = flash ? '#fff' : '#8a5a2a'; Draw.rr(ctx, -5, -44, 10, 54, 3); ctx.fill();
    ctx.fillStyle = flash ? '#fff' : '#c8202a'; Draw.poly(ctx, [-5, -30, -22, -36, -18, -28, -24, -24, -5, -22]); ctx.fillStyle = flash ? '#fff' : '#2a8ad8'; Draw.poly(ctx, [5, -30, 22, -36, 18, -28, 24, -24, 5, -22]);   // painted wings
    for (const [pet, y] of [['ralph', 3], ['rosie', -15], ['mj', -33]]) { ctx.save(); ctx.translate(0, y); ctx.scale(0.78, 0.78); drawHead(ctx, pet, t, Object.assign({}, opts, { noShadow: true })); ctx.restore(); }
    ctx.restore(); return;
  }
  if (id === 'nutcracker' && typeof drawS2Skin === 'function') { drawS2Skin(ctx, 'sd2_nutcracker', flash); ctx.restore(); return; }
  if ((String(id).startsWith('an_') || String(id).startsWith('em_')) && typeof drawPack2Head === 'function') { drawPack2Head(ctx, id, t, flash); ctx.restore(); return; }
  if (String(id).startsWith('my_') && typeof drawMythicHead === 'function') { drawMythicHead(ctx, id, t, opts); ctx.restore(); return; }
  if (String(id).startsWith('pass_') && typeof drawPassHead === 'function') { drawPassHead(ctx, id, t, opts); ctx.restore(); return; }
  if ((String(id).startsWith('gold_') || String(id).startsWith('galaxy_')) && typeof drawStoreHead === 'function') { drawStoreHead(ctx, id, t, opts); ctx.restore(); return; }
  if ((String(id).startsWith('neon_') || String(id).startsWith('shadow_')) && typeof drawMegaHead === 'function') { drawMegaHead(ctx, id, t, opts); ctx.restore(); return; }
  if (id === 'sd_goldlion' && typeof drawGoldLion === 'function') { drawGoldLion(ctx, t, flash); ctx.restore(); return; }
  if (String(id).startsWith('pb_') && typeof drawPibbleSkin === 'function') { drawPibbleSkin(ctx, id, t, flash); ctx.restore(); return; }
  if (String(id).startsWith('sd2_')) { if (id === 'sd2_douglas') drawSudieSkin(ctx, id, flash); else drawS2Skin(ctx, id, flash); ctx.restore(); return; }
  if (String(id).startsWith('lg_')) { const lh = HEADS.find((x) => x.id === id); if (lh) drawLeagueHead(ctx, lh, t, flash); ctx.restore(); return; }
  if (String(id).startsWith('sp_')) { drawSportsHead(ctx, id, t, flash); ctx.restore(); return; }
  if (['mp_gold', 'mp_diamond', 'mp_legend', 'founder'].includes(id)) { drawRankHead(ctx, id, t, flash); ctx.restore(); return; }
  if (['auroraskull', 'goldphoenix', 'cosmicmask', 'diamondking', 'eternalflame'].includes(id)) { drawStreakHead(ctx, id, t, flash); ctx.restore(); return; }
  switch (id) {
    case 'mask': {
      // hood/hair behind the mask
      ctx.fillStyle = S('#3a3448', '#1a1624', '#050408', 0, -2, 14); Draw.ell(ctx, 0, -1, 12.5, 13.5);
      // cracked porcelain face
      ctx.fillStyle = S('#ffffff', '#e6e0d8', '#7e786c', 0, 0, 11); Draw.ell(ctx, 1.2, 1, 9.4, 11.4);
      ctx.strokeStyle = c('#5e584c'); ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(6, -10); ctx.lineTo(3.5, -5.5); ctx.lineTo(6.5, -2.5); ctx.lineTo(5, 1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(-3.5, 8); ctx.stroke();
      // empty black eyes with dripping black tears
      ctx.fillStyle = c('#040205');
      Draw.ell(ctx, -2.4, -1, 2.6, 3.5); Draw.ell(ctx, 5.2, -1, 2.6, 3.5);
      const drip = 1.5 + Math.sin(t * 1.5) * 1;
      ctx.fillRect(-3, 1.5, 1.2, 4 + drip); ctx.fillRect(4.8, 1.5, 1, 2.5 + drip * 0.6);
      Draw.circ(ctx, -2.4, 5.5 + drip, 0.9);
      ctx.fillStyle = c('#ffffff'); G('#ffffff', 6);
      Draw.circ(ctx, -2.2, -1.2, 0.55); Draw.circ(ctx, 5.4, -1.2, 0.55);
      clearGlow(ctx);
      // thin stitched smile
      ctx.strokeStyle = c('#3a2a2a'); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(1.5, 3.5, 4.5, 0.35, Math.PI - 0.35); ctx.stroke();
      break;
    }
    case 'bonesy': {
      ctx.fillStyle = S('#ffffff', '#e6dfcc', '#7d735e', 0, -2, 12); Draw.circ(ctx, 0, -2, 12);
      ctx.fillStyle = S('#f4efe2', '#d8cfb8', '#7d735e', 0, 8, 8); Draw.rr(ctx, -7, 4, 15, 8, 3); ctx.fill();
      // cheekbone shadows
      ctx.fillStyle = c('rgba(90,80,60,0.35)'); Draw.ell(ctx, -6.5, 5, 3.5, 1.8); Draw.ell(ctx, 8.5, 5, 3.5, 1.8);
      // crack
      ctx.strokeStyle = c('#6e6553'); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-3, -13.5); ctx.lineTo(-1, -9.5); ctx.lineTo(-4, -6.5); ctx.lineTo(-3, -5); ctx.stroke();
      // sockets with depth
      ctx.fillStyle = flash ? W : shade(ctx, -3, -1, 5, '#3a2a3a', '#120a14', '#000');
      Draw.ell(ctx, -3, -1, 3.9, 4.5);
      ctx.fillStyle = flash ? W : shade(ctx, 6.5, -1, 5, '#3a2a3a', '#120a14', '#000');
      Draw.ell(ctx, 6.5, -1, 3.9, 4.5);
      ctx.fillStyle = c('#1a1014'); Draw.poly(ctx, [1.7, 3.8, 3.5, 3.8, 2.6, 1]);
      ctx.fillStyle = c('#ff4a4a'); G('#ff2020', 10);
      Draw.circ(ctx, -2.2, -0.5, 1.4); Draw.circ(ctx, 7.2, -0.5, 1.4);
      clearGlow(ctx);
      // individual teeth
      for (let i = 0; i < 5; i++) {
        const x = -5.5 + i * 2.7;
        ctx.fillStyle = c('#fffaf0'); Draw.rr(ctx, x, 6.6, 2.3, 3.6, 0.8); ctx.fill();
        ctx.fillStyle = c('rgba(80,70,55,0.5)'); ctx.fillRect(x + 1.7, 7, 0.6, 3);
      }
      break;
    }
    case 'shade': {
      const wob = Math.sin(t * 4);
      G('#5a7a96', 14);
      ctx.fillStyle = flash ? W : lin(ctx, 0, -13, 0, 12, ['rgba(70,78,100,0.97)', 'rgba(36,38,54,0.95)', 'rgba(14,14,22,0.75)']);
      ctx.beginPath();
      ctx.moveTo(-12, 10); ctx.lineTo(-12, -1); ctx.arc(0, -2, 12, Math.PI, 0); ctx.lineTo(12, 10);
      const rag = [9, 13, 7, 12, 8, 14, 9];
      for (let i = 0; i < rag.length; i++) ctx.lineTo(12 - (i + 1) * (24 / (rag.length + 1)), rag[i] + (i % 2 ? wob : -wob) * 1.5);
      ctx.closePath(); ctx.fill();
      clearGlow(ctx);
      // empty void where a face should be
      ctx.fillStyle = flash ? W : shade(ctx, 1.5, 0, 9, '#0c0a12', '#050408', '#000000'); Draw.ell(ctx, 1.5, 0.5, 7.5, 9);
      ctx.strokeStyle = c('rgba(120,130,160,0.35)'); ctx.lineWidth = 0.7;
      Draw.line(ctx, -7, -8, -4, 6); Draw.line(ctx, 9, -8, 7, 7);
      ctx.fillStyle = c('#cfe8ff'); G('#8ac8ff', 12);
      Draw.ell(ctx, -1.2, -1, 1.5, 0.8, 0.25); Draw.ell(ctx, 4.6, -1, 1.5, 0.8, -0.25);
      break;
    }
    case 'stitches': {
      // burlap sack head with a twisted top
      ctx.fillStyle = S('#d2b282', '#9a7c4e', '#3a2a14', 0, 0, 13);
      ctx.beginPath();
      ctx.moveTo(-11, 10); ctx.quadraticCurveTo(-13, -6, -5, -11); ctx.quadraticCurveTo(-1, -16, 2, -17);
      ctx.quadraticCurveTo(3, -13, 6, -11); ctx.quadraticCurveTo(13, -6, 11, 10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c('rgba(60,40,20,0.28)'); ctx.lineWidth = 0.6;
      for (let i = -10; i <= 10; i += 2.5) { Draw.line(ctx, i, -10, i + 1, 10); Draw.line(ctx, -11, i, 11, i + 0.5); }
      // rope around the neck
      ctx.fillStyle = flash ? W : lin(ctx, 0, 8, 0, 12, ['#8a6a3a', '#4a3418']); ctx.fillRect(-11, 8, 22, 3.5);
      ctx.strokeStyle = c('#3a2810'); ctx.lineWidth = 0.6;
      for (let x = -10; x < 11; x += 2) Draw.line(ctx, x, 8, x + 1.5, 11.5);
      // one button eye, one X-stitched eye
      ctx.fillStyle = flash ? W : shade(ctx, -3, -1, 3, '#4a4450', '#18161c', '#000'); Draw.circ(ctx, -3, -1, 2.8);
      ctx.fillStyle = c('#6a6470'); for (const [dx, dy] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) Draw.circ(ctx, -3 + dx, -1 + dy, 0.4);
      ctx.strokeStyle = c('#120c08'); ctx.lineWidth = 1.2;
      Draw.line(ctx, 3.5, -3.5, 7.5, 0.5); Draw.line(ctx, 7.5, -3.5, 3.5, 0.5);
      // long stitched mouth
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-7, 5); ctx.quadraticCurveTo(1, 7.5, 8, 4.5); ctx.stroke();
      for (let x = -6; x <= 7; x += 2.2) Draw.line(ctx, x, 4.2 + Math.abs(x) * 0.05, x + 0.4, 7.4);
      break;
    }
    case 'fang': {
      // collar
      ctx.fillStyle = flash ? W : lin(ctx, -16, 2, -10, 14, ['#c01a30', '#6a0a16']);
      Draw.poly(ctx, [-4, 8, -16, 2, -13, 14]);
      ctx.fillStyle = flash ? W : lin(ctx, 16, 2, 10, 14, ['#c01a30', '#6a0a16']);
      Draw.poly(ctx, [4, 8, 16, 2, 13, 14]);
      ctx.fillStyle = c('#2a0408');
      Draw.poly(ctx, [-4, 9, -12, 5, -11, 13]);
      Draw.poly(ctx, [4, 9, 12, 5, 11, 13]);
      // face
      ctx.fillStyle = S('#ffffff', '#d6ccef', '#6e6290', 0, 0, 12); Draw.ell(ctx, 0, 0, 10, 12);
      ctx.fillStyle = c('rgba(90,60,120,0.3)'); Draw.ell(ctx, -5, 4, 3, 2); Draw.ell(ctx, 7, 4, 3, 2);
      // hair with widow's peak and sheen
      ctx.fillStyle = flash ? W : lin(ctx, -8, -13, 8, -2, ['#3a3350', '#14101c', '#050308']);
      ctx.beginPath();
      ctx.moveTo(-10.5, 2); ctx.quadraticCurveTo(-12, -13, 0, -13);
      ctx.quadraticCurveTo(12, -13, 10.5, 2);
      ctx.quadraticCurveTo(9, -5, 6, -6); ctx.lineTo(1.5, -3); ctx.lineTo(-3, -6);
      ctx.quadraticCurveTo(-8, -5, -10.5, 2); ctx.closePath(); ctx.fill();
      if (!flash) { ctx.strokeStyle = 'rgba(160,150,200,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(-1, -4, 8, -2.6, -1.6); ctx.stroke(); }
      // eyes
      ctx.fillStyle = c('#ff2244'); G('#ff0030', 10);
      Draw.ell(ctx, -3, 0.5, 2.2, 1.6); Draw.ell(ctx, 6, 0.5, 2.2, 1.6);
      clearGlow(ctx);
      ctx.fillStyle = c('#2a0008'); Draw.circ(ctx, -2.6, 0.5, 0.7); Draw.circ(ctx, 6.4, 0.5, 0.7);
      ctx.strokeStyle = c('#14101c'); ctx.lineWidth = 1.3;
      Draw.line(ctx, -6, -2.5, -0.5, -1); Draw.line(ctx, 3.5, -1, 8.5, -2.5);
      // mouth + fangs
      ctx.strokeStyle = c('#5a1020'); ctx.lineWidth = 1;
      Draw.line(ctx, -3, 6, 6, 6);
      ctx.fillStyle = c('#ffffff');
      Draw.poly(ctx, [-2, 6, 0, 6, -1, 9]); Draw.poly(ctx, [3, 6, 5, 6, 4, 9]);
      ctx.fillStyle = c('#b0001a'); Draw.circ(ctx, 4, 9.6, 0.6);
      break;
    }
    case 'wrapz': {
      ctx.strokeStyle = flash ? W : lin(ctx, -9, 5, -20, 5, ['#d8c9a3', '#9e8c62']); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-9, 5);
      ctx.quadraticCurveTo(-15, 7 + Math.sin(t * 6) * 2, -20, 4 + Math.sin(t * 6 + 1) * 3); ctx.stroke();
      ctx.fillStyle = S('#fff4d8', '#d2c296', '#5e5236', 0, 0, 12); Draw.circ(ctx, 0, 0, 12);
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.clip();
      const rows = [-9, -5.5, 4, 7.5, 11];
      rows.forEach((y, i) => {
        const tilt = i % 2 ? 1.5 : -1.5;
        ctx.strokeStyle = c('rgba(80,64,36,0.6)'); ctx.lineWidth = 1.4;
        Draw.line(ctx, -13, y + tilt, 13, y - tilt);
        ctx.strokeStyle = c('rgba(255,250,230,0.6)'); ctx.lineWidth = 0.6;
        Draw.line(ctx, -13, y + tilt - 1, 13, y - tilt - 1);
      });
      ctx.fillStyle = flash ? W : lin(ctx, 0, -2.5, 0, 2, ['#0a0604', '#2a2116', '#0a0604']); ctx.fillRect(-13, -2.5, 26, 4.5);
      ctx.restore();
      ctx.fillStyle = c('#7cf4ff'); G('#2ee6ff', 12);
      Draw.circ(ctx, 5.5, -0.3, 1.9);
      ctx.globalAlpha = 0.45; Draw.circ(ctx, -3, -0.3, 1.4); ctx.globalAlpha = 1;
      break;
    }
    case 'rotter': {
      // thin hair strands
      ctx.strokeStyle = c('#1a1a16'); ctx.lineWidth = 0.8;
      for (let i = -6; i <= 6; i += 3) Draw.line(ctx, i, -11, i - 2 + Math.sin(t * 2 + i) * 0.6, -15);
      // decayed skin
      ctx.fillStyle = S('#b4c4a4', '#6e7e62', '#222a1c', 0, -1, 13); Draw.ell(ctx, 0, -1, 11, 12);
      ctx.fillStyle = c('rgba(60,30,40,0.4)'); Draw.ell(ctx, -6, -6, 2.5, 1.6); Draw.ell(ctx, 7, 6, 2, 1.4); Draw.ell(ctx, -7, 4, 1.6, 2.2);
      // sunken eye with a tiny glow
      ctx.fillStyle = flash ? W : shade(ctx, -3, -1, 4, '#2a1a1a', '#0a0606', '#000'); Draw.ell(ctx, -3, -1, 3, 3.6);
      ctx.fillStyle = c('#e8ff6a'); G('#c8ff3a', 8); Draw.circ(ctx, -2.6, -0.6, 0.7); clearGlow(ctx);
      // bulging eye with red veins
      ctx.fillStyle = flash ? W : shade(ctx, 5.5, -1.5, 4, '#ffffff', '#e8e0d0', '#9a8a7a'); Draw.circ(ctx, 5.5, -1.5, 3.4);
      ctx.strokeStyle = c('rgba(180,20,30,0.7)'); ctx.lineWidth = 0.5;
      Draw.line(ctx, 2.4, -1, 4.5, -1.2); Draw.line(ctx, 8.6, -2.5, 6.6, -1.8); Draw.line(ctx, 5, 1.6, 5.3, 0);
      ctx.fillStyle = c('#0a0606'); Draw.circ(ctx, 6.4, -1.2, 1);
      // torn mouth showing teeth
      ctx.fillStyle = c('#2a0a0e'); Draw.rr(ctx, -5, 4.5, 12, 4.5, 1.5); ctx.fill();
      ctx.fillStyle = c('#5a1a1e'); Draw.ell(ctx, 7, 6.5, 2.5, 2.4);
      ctx.fillStyle = c('#e8dcc0');
      for (const [x, h] of [[-4, 2], [-2, 1.6], [0, 2.2], [2, 1.4], [4, 2]]) ctx.fillRect(x, 4.5, 1.4, h);
      break;
    }
    case 'wick': {
      const fl = Math.sin(t * 14) * 0.8 + Math.sin(t * 23) * 0.5;
      G('#ffae2a', 18);
      ctx.fillStyle = flash ? W : lin(ctx, 0, -12, 0, -25, ['#ff5a00', '#ff9a1a', '#ffcc40']);
      ctx.beginPath(); ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(-5, -17, fl, -25); ctx.quadraticCurveTo(5, -17, 0, -12); ctx.fill();
      ctx.fillStyle = c('#fff8d0');
      ctx.beginPath(); ctx.moveTo(0, -12.5);
      ctx.quadraticCurveTo(-2.5, -16, fl * 0.6, -20); ctx.quadraticCurveTo(2.5, -16, 0, -12.5); ctx.fill();
      clearGlow(ctx);
      ctx.strokeStyle = c('#222'); ctx.lineWidth = 1.2; Draw.line(ctx, 0, -10, 0, -13);
      ctx.fillStyle = flash ? W : lin(ctx, -10, 0, 10, 0, ['#fff6e0', '#efe0bc', '#b8a47a']);
      Draw.rr(ctx, -10, -10, 20, 22, 3); ctx.fill();
      // warm glow from the flame on the top
      if (!flash) { ctx.fillStyle = 'rgba(255,190,90,0.35)'; Draw.ell(ctx, 0, -8, 10, 4); }
      ctx.fillStyle = c('#fff9ea'); Draw.ell(ctx, 0, -10, 10, 2.4);
      Draw.ell(ctx, -7, -6, 2, 4.5); Draw.ell(ctx, 6, -5, 1.8, 6); Draw.ell(ctx, 1, -7, 1.6, 3);
      ctx.fillStyle = c('rgba(120,96,60,0.35)'); ctx.fillRect(-10, 9, 20, 3);
      ctx.fillStyle = c('#2a1608'); Draw.ell(ctx, -3, 1, 2.3, 3); Draw.ell(ctx, 5, 1, 2.3, 3);
      ctx.fillStyle = c('#ffb347'); G('#ff8a1a', 9);
      Draw.circ(ctx, -3, 1.5, 1); Draw.circ(ctx, 5, 1.5, 1);
      clearGlow(ctx);
      ctx.strokeStyle = c('#2a1608'); ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(1, 5.5, 2.5, 0.2, Math.PI - 0.2); ctx.stroke();
      break;
    }
    // ================= CHRISTMAS =================
    case 'snowman': {
      ctx.fillStyle = flash ? W : lin(ctx, 0, -20, 0, -12, ['#2a2a30', '#0a0a10']); ctx.fillRect(-7, -22, 14, 10); ctx.fillRect(-11, -13, 22, 3);
      ctx.fillStyle = c('#a0201e'); ctx.fillRect(-7, -15, 14, 2);
      ctx.fillStyle = S('#ffffff', '#e0ecf4', '#7a8a9a', 0, 1, 12); Draw.circ(ctx, 0, 1, 11.5);
      ctx.fillStyle = c('#111'); for (const [ex, ey] of [[-3.5, -2], [5, -2]]) Draw.circ(ctx, ex, ey, 1.8);
      ctx.fillStyle = c('#ff3a2a'); G('#ff0000', 8); Draw.circ(ctx, -3.5, -2, 0.6); Draw.circ(ctx, 5, -2, 0.6); clearGlow(ctx);
      ctx.fillStyle = c('#ff8a1a'); Draw.poly(ctx, [0, 0, 0, 3, 11, 2]);
      ctx.fillStyle = c('#111'); for (let i = 0; i < 6; i++) Draw.circ(ctx, -5 + i * 2.2, 6 + Math.sin(i * 0.9) * 1.2, 0.9);
      break;
    }
    case 'krampus': {
      ctx.fillStyle = flash ? W : lin(ctx, 0, -20, 0, -6, ['#e8dcc0', '#6a5a3a']);
      ctx.beginPath(); ctx.moveTo(-6, -8); ctx.quadraticCurveTo(-16, -14, -12, -24); ctx.quadraticCurveTo(-11, -15, -3, -10); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6, -8); ctx.quadraticCurveTo(16, -14, 12, -24); ctx.quadraticCurveTo(11, -15, 3, -10); ctx.fill();
      ctx.fillStyle = S('#5a3a2a', '#2a1810', '#000', 0, 0, 13); Draw.ell(ctx, 0, 0, 11, 12);
      ctx.fillStyle = c('#1a0e08'); for (let i = -10; i <= 10; i += 3) Draw.poly(ctx, [i - 2, 6, i + 2, 6, i, 13]);
      ctx.fillStyle = c('#ffcc30'); G('#ff8a00', 10); Draw.ell(ctx, -3.5, -2, 2.4, 1.6); Draw.ell(ctx, 5, -2, 2.4, 1.6); clearGlow(ctx);
      ctx.fillStyle = c('#c0203a'); ctx.beginPath(); ctx.moveTo(-1, 5); ctx.quadraticCurveTo(2, 14, -2, 17); ctx.quadraticCurveTo(4, 14, 3, 5); ctx.fill();
      ctx.fillStyle = c('#fff'); Draw.poly(ctx, [-4, 4, -2, 4, -3, 7]); Draw.poly(ctx, [4, 4, 6, 4, 5, 7]);
      break;
    }
    case 'ginger': {
      ctx.save(); ctx.beginPath(); ctx.rect(-20, -20, 40, 40); ctx.arc(10, -8, 5, 0, Math.PI * 2); ctx.clip('evenodd'); // bite taken out
      ctx.fillStyle = S('#e09050', '#b0642a', '#4a2408', 0, 0, 13); Draw.circ(ctx, 0, 0, 11.5);
      ctx.restore();
      ctx.strokeStyle = c('#ffffff'); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, 9.5, 2.6, 5.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(1, 4, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
      for (let x = -3; x <= 5; x += 2) Draw.line(ctx, x, 6.5, x, 8.5);
      ctx.fillStyle = c('#1a0a04'); Draw.circ(ctx, -3, -2, 1.8); Draw.circ(ctx, 5, -2, 1.8);
      ctx.fillStyle = c('#ff3a3a'); G('#ff0000', 6); Draw.circ(ctx, -3, -2, 0.7); Draw.circ(ctx, 5, -2, 0.7); clearGlow(ctx);
      ctx.fillStyle = c('#2a9a3a'); Draw.circ(ctx, -1, -9, 1.3); ctx.fillStyle = c('#c0203a'); Draw.circ(ctx, 2, -9.5, 1.3);
      break;
    }
    case 'elf': {
      ctx.fillStyle = flash ? W : lin(ctx, 0, -26, 0, -8, ['#3aba4a', '#1a6a2a']);
      ctx.beginPath(); ctx.moveTo(-10, -7); ctx.quadraticCurveTo(0, -18, 12, -28 + Math.sin(t * 3)); ctx.quadraticCurveTo(6, -14, 10, -7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c('#ffd040'); Draw.circ(ctx, 12, -28 + Math.sin(t * 3), 2.2);
      ctx.fillStyle = S('#f8dcc8', '#d0a088', '#6a3a2a', 0, 1, 12);
      Draw.poly(ctx, [-9, -1, -17, -8, -10, 4]); Draw.poly(ctx, [9, -1, 17, -8, 10, 4]);
      Draw.ell(ctx, 0, 1, 10, 11);
      ctx.fillStyle = c('#c0203a'); ctx.fillRect(-10, -8, 20, 3);
      ctx.fillStyle = c('#1a0a04'); Draw.ell(ctx, -3.5, 0, 2.2, 1.4); Draw.ell(ctx, 5, 0, 2.2, 1.4);
      ctx.fillStyle = c('#7aff6a'); G('#3aff3a', 6); Draw.circ(ctx, -3.2, 0, 0.7); Draw.circ(ctx, 5.3, 0, 0.7); clearGlow(ctx);
      ctx.strokeStyle = c('#5a1a1a'); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(1, 3, 6, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.fillStyle = c('#fff'); for (let x = -3; x <= 5; x += 2) Draw.poly(ctx, [x, 8, x + 1.5, 8, x + 0.75, 9.8]);
      break;
    }
    case 'nutcracker': {
      ctx.fillStyle = flash ? W : lin(ctx, 0, -26, 0, -10, ['#2a2a3a', '#0a0a14']); Draw.rr(ctx, -9, -26, 18, 16, 3); ctx.fill();
      ctx.fillStyle = c('#d4af37'); ctx.fillRect(-9, -13, 18, 2.5); Draw.circ(ctx, 0, -20, 2.5);
      ctx.fillStyle = S('#f8e0c8', '#d0a888', '#6a4a3a', 0, 0, 12); Draw.rr(ctx, -9, -11, 18, 16, 3); ctx.fill();
      ctx.fillStyle = c('#ffffff'); Draw.rr(ctx, -10, 4, 20, 9, 3); ctx.fill(); // beard
      ctx.fillStyle = c('#1a0a04'); Draw.rr(ctx, -6, 2, 13, 5 + Math.abs(Math.sin(t * 4)) * 2, 1); ctx.fill(); // big jaw
      ctx.fillStyle = c('#fff'); for (let x = -5; x <= 5; x += 2.5) ctx.fillRect(x, 2, 1.6, 2);
      ctx.fillStyle = c('#111'); Draw.circ(ctx, -3.5, -5, 1.6); Draw.circ(ctx, 4.5, -5, 1.6);
      ctx.fillStyle = c('#c8102e'); Draw.circ(ctx, -6, -1, 1.6); Draw.circ(ctx, 7, -1, 1.6);
      ctx.strokeStyle = c('#111'); ctx.lineWidth = 1.2; Draw.line(ctx, -6, -8, -1, -7); Draw.line(ctx, 2, -7, 7, -8);
      break;
    }
    case 'rudolph': {
      ctx.strokeStyle = c('#c8b8a0'); ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 5, -9); ctx.lineTo(sd * 10, -20); ctx.lineTo(sd * 15, -24); ctx.moveTo(sd * 9, -17); ctx.lineTo(sd * 15, -17); ctx.moveTo(sd * 10, -20); ctx.lineTo(sd * 7, -26); ctx.stroke(); }
      ctx.fillStyle = S('#fffaf0', '#d8d0b8', '#5a5240', 0, -1, 12); Draw.ell(ctx, 0, -1, 10, 11);
      Draw.rr(ctx, -4, 4, 13, 8, 3); ctx.fill();
      ctx.fillStyle = c('#0a0608'); Draw.ell(ctx, -3, -3, 2.8, 3.4); Draw.ell(ctx, 5, -3, 2.8, 3.4);
      ctx.fillStyle = c('#ff3a2a'); G('#ff2000', 18); Draw.circ(ctx, 9, 6, 3.6); clearGlow(ctx);
      ctx.fillStyle = c('rgba(255,255,255,0.6)'); Draw.circ(ctx, 8, 5, 1);
      break;
    }
    case 'ornament': {
      ctx.fillStyle = flash ? W : lin(ctx, -3, -16, 3, -11, ['#f0e0a0', '#8a7a30']); ctx.fillRect(-3, -15, 6, 4);
      ctx.strokeStyle = c('#d4af37'); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, -17, 2.5, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = S('#ff6a6a', '#b0102a', '#2a0006', 0, 0, 13); Draw.circ(ctx, 0, 0, 11.5);
      ctx.strokeStyle = c('#d4af37'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 3, 0, 0, Math.PI * 2); ctx.stroke();
      // crack with a ghost peeking out
      ctx.fillStyle = c('#0a0004'); Draw.poly(ctx, [-2, -6, 6, -9, 9, -2, 4, 3, -1, 1]);
      ctx.fillStyle = c('#e8f0ff'); G('#b9a7ff', 10); Draw.ell(ctx, 4, -3, 3.5, 3); clearGlow(ctx);
      ctx.fillStyle = c('#0a0004'); Draw.circ(ctx, 3, -3.5, 0.8); Draw.circ(ctx, 5.5, -3.5, 0.8);
      if (!flash) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; Draw.ell(ctx, -5, -6, 2.5, 1.5, -0.6); }
      break;
    }
    case 'darksanta': {
      ctx.fillStyle = flash ? W : lin(ctx, 0, -22, 0, -6, ['#c0102a', '#5a0010']);
      ctx.beginPath(); ctx.moveTo(-11, -6); ctx.quadraticCurveTo(0, -18, 10, -24 + Math.sin(t * 3)); ctx.quadraticCurveTo(8, -14, 11, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c('#f0f0f0'); Draw.rr(ctx, -12, -8, 24, 4, 2); ctx.fill(); Draw.circ(ctx, 10, -24 + Math.sin(t * 3), 2.5);
      ctx.fillStyle = S('#4a3a3a', '#1a1010', '#000', 0, 0, 12); Draw.ell(ctx, 0, 0, 10, 9);
      ctx.fillStyle = c('#e8e8e8'); ctx.beginPath(); ctx.moveTo(-11, 2); ctx.quadraticCurveTo(-10, 16, 0, 18); ctx.quadraticCurveTo(10, 16, 11, 2); ctx.quadraticCurveTo(0, 8, -11, 2); ctx.fill();
      ctx.fillStyle = c('#000'); Draw.ell(ctx, -3.5, -1, 2.5, 2); Draw.ell(ctx, 5, -1, 2.5, 2);
      ctx.fillStyle = c('#ff2020'); G('#ff0000', 10); Draw.circ(ctx, -3.5, -1, 0.9); Draw.circ(ctx, 5, -1, 0.9); clearGlow(ctx);
      break;
    }
    // ================= THANKSGIVING =================
    case 'turkey': {
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.38; ctx.fillStyle = c(['#8a3a1a', '#c8701a', '#e0a040', '#6a2a10'][i % 4]); Draw.ell(ctx, -3 + Math.cos(a) * 12, -4 + Math.sin(a) * 12, 3.5, 7, a + Math.PI / 2); }
      ctx.fillStyle = S('#9a6a4a', '#5a3a22', '#1a0e06', 2, 0, 11); Draw.ell(ctx, 2, 0, 9, 10);
      ctx.fillStyle = c('#ffc040'); Draw.poly(ctx, [8, 0, 15, 2, 8, 4]);
      ctx.fillStyle = c('#c0102a'); ctx.beginPath(); ctx.moveTo(9, 4); ctx.quadraticCurveTo(12, 10 + Math.sin(t * 5), 9, 12); ctx.quadraticCurveTo(7, 8, 9, 4); ctx.fill();
      ctx.fillStyle = c('#ff2a2a'); G('#ff0000', 8); Draw.circ(ctx, 4, -3, 1.7); clearGlow(ctx);
      ctx.fillStyle = c('#000'); Draw.circ(ctx, 4.3, -3, 0.6);
      break;
    }
    case 'pilgrim': {
      ctx.fillStyle = flash ? W : lin(ctx, 0, -24, 0, -9, ['#2a2a2a', '#000']); ctx.fillRect(-7, -24, 14, 13); ctx.fillRect(-13, -12, 26, 3);
      ctx.fillStyle = c('#d4af37'); Draw.rr(ctx, -3, -17, 6, 5, 1); ctx.fill(); ctx.fillStyle = c('#000'); ctx.fillRect(-1.5, -16, 3, 3);
      ctx.fillStyle = S('#fffaf0', '#d8d0b8', '#5a5240', 0, 0, 12); Draw.ell(ctx, 0, 0, 10, 10);
      Draw.rr(ctx, -6, 4, 13, 8, 3); ctx.fill();
      ctx.fillStyle = c('#ffffff'); Draw.poly(ctx, [-10, 10, 10, 10, 6, 15, -6, 15]); // collar
      ctx.fillStyle = c('#0a0608'); Draw.ell(ctx, -3, -1, 2.8, 3.2); Draw.ell(ctx, 5, -1, 2.8, 3.2);
      ctx.fillStyle = c('#ffb040'); G('#ff8a00', 8); Draw.circ(ctx, -2.6, -0.6, 0.8); Draw.circ(ctx, 5.4, -0.6, 0.8); clearGlow(ctx);
      break;
    }
    case 'pie': {
      ctx.fillStyle = S('#f0c070', '#c8803a', '#5a3008', 0, 0, 13); Draw.poly(ctx, [-12, 8, 12, 8, 0, -14]);
      ctx.fillStyle = c('#e08a2a'); Draw.poly(ctx, [-8, 5, 8, 5, 0, -8]);
      ctx.fillStyle = flash ? W : lin(ctx, 0, 6, 0, 12, ['#e0a050', '#8a5020']); ctx.fillRect(-12, 7, 24, 5);
      ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, 0, -10, 4, 2.5);
      ctx.fillStyle = c('#2a0e04'); Draw.circ(ctx, -3, -1, 1.6); Draw.circ(ctx, 4, -1, 1.6);
      ctx.fillStyle = c('#ffe060'); G('#ff8a00', 6); Draw.circ(ctx, -3, -1, 0.6); Draw.circ(ctx, 4, -1, 0.6); clearGlow(ctx);
      ctx.strokeStyle = c('#2a0e04'); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0.5, 2, 3, 0.2, Math.PI - 0.2); ctx.stroke();
      break;
    }
    case 'cornhusk': {
      ctx.fillStyle = flash ? W : lin(ctx, -12, 0, 12, 0, ['#f0d890', '#c8a050', '#7a5a20']);
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 4, -16); ctx.quadraticCurveTo(i * 7, -2, i * 5, 12); ctx.lineTo(i * 5 + 3, 12); ctx.quadraticCurveTo(i * 7 + 3, -2, i * 4 + 3, -16); ctx.fill(); }
      ctx.fillStyle = S('#f8e8b0', '#d8b860', '#6a4a10', 0, 0, 11); Draw.ell(ctx, 1, 0, 8, 10);
      ctx.fillStyle = c('#c8a050'); ctx.fillRect(-9, 6, 20, 2.5);
      ctx.fillStyle = c('#2a1a08'); Draw.circ(ctx, -2, -2, 1.8); Draw.circ(ctx, 5, -2, 1.8);
      ctx.fillStyle = c('#6a4a2a'); for (const [dx, dy] of [[-0.7, -0.7], [0.7, 0.7]]) { Draw.circ(ctx, -2 + dx, -2 + dy, 0.4); Draw.circ(ctx, 5 + dx, -2 + dy, 0.4); }
      ctx.strokeStyle = c('#2a1a08'); ctx.lineWidth = 0.9; Draw.line(ctx, -2, 3, 5, 3);
      for (let x = -1; x <= 4; x += 1.6) Draw.line(ctx, x, 2, x, 4);
      break;
    }
    case 'cranberry': {
      const wob = Math.sin(t * 6) * 0.8;
      ctx.fillStyle = flash ? W : lin(ctx, -10, 0, 10, 0, ['#ff4a6a', '#b0123a', '#4a0014']);
      ctx.beginPath(); ctx.moveTo(-10 - wob, 10); ctx.lineTo(-10 + wob, -9); ctx.quadraticCurveTo(0, -13, 10 - wob, -9); ctx.lineTo(10 + wob, 10); ctx.quadraticCurveTo(0, 12, -10 - wob, 10); ctx.fill();
      ctx.strokeStyle = c('rgba(80,0,20,0.5)'); ctx.lineWidth = 1; for (const y of [-4, 2, 8]) Draw.line(ctx, -10, y, 10, y);
      if (!flash) { ctx.fillStyle = 'rgba(255,200,210,0.6)'; Draw.ell(ctx, -5, -6, 2, 4, 0.2); }
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -3, -1, 2.4); Draw.circ(ctx, 5, -1, 2.4);
      ctx.fillStyle = c('#000'); Draw.circ(ctx, -2.5, -0.5, 1.1); Draw.circ(ctx, 5.5, -0.5, 1.1);
      ctx.strokeStyle = c('#4a0014'); ctx.beginPath(); ctx.arc(1, 4, 3, 0.2, Math.PI - 0.2); ctx.stroke();
      break;
    }
    case 'scarecrow': {
      ctx.fillStyle = flash ? W : lin(ctx, 0, -16, 0, -8, ['#e8c870', '#a07a30']);
      Draw.ell(ctx, 0, -9, 16, 3.5); ctx.beginPath(); ctx.moveTo(-8, -10); ctx.quadraticCurveTo(-7, -20, 0, -20); ctx.quadraticCurveTo(7, -20, 8, -10); ctx.fill();
      ctx.fillStyle = c('#8a2a1a'); ctx.fillRect(-8, -12.5, 16, 2.5);
      ctx.fillStyle = S('#d8b87a', '#a08040', '#3a2a10', 0, 1, 12); Draw.ell(ctx, 0, 1, 10, 10);
      ctx.strokeStyle = c('#e8c860'); ctx.lineWidth = 1; for (let i = -9; i <= 9; i += 3) Draw.line(ctx, i, 9, i + (i % 2) * 2, 14);
      ctx.fillStyle = c('#0a0604'); Draw.poly(ctx, [-6, -3, -1, -3, -3.5, 1]); Draw.poly(ctx, [2, -3, 7, -3, 4.5, 1]);
      ctx.fillStyle = c('#ffd040'); G('#ff9a00', 8); Draw.circ(ctx, -3.5, -2, 0.8); Draw.circ(ctx, 4.5, -2, 0.8); clearGlow(ctx);
      ctx.strokeStyle = c('#0a0604'); ctx.lineWidth = 1; Draw.line(ctx, -5, 5, 6, 5); for (let x = -4; x <= 5; x += 2) Draw.line(ctx, x, 4, x, 6);
      // a tiny crow on the hat brim
      ctx.fillStyle = c('#111'); Draw.ell(ctx, 12, -12, 3, 2.2); Draw.circ(ctx, 14, -14, 1.6); ctx.fillStyle = c('#ffb040'); Draw.poly(ctx, [15, -14, 17.5, -13.5, 15, -13]);
      break;
    }
    case 'cornucopia': {
      ctx.fillStyle = flash ? W : lin(ctx, -12, 0, 12, 0, ['#e0b060', '#a8742a', '#4a2a08']);
      ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-10, -14, 0, -12); ctx.lineTo(11, -10); ctx.quadraticCurveTo(14, 0, 11, 10); ctx.lineTo(0, 11); ctx.quadraticCurveTo(-10, 10, -14, -6); ctx.fill();
      ctx.strokeStyle = c('rgba(60,30,4,0.5)'); ctx.lineWidth = 1; for (let i = -8; i <= 8; i += 4) Draw.line(ctx, i, -11, i + 2, 10);
      ctx.fillStyle = c('#c0203a'); Draw.circ(ctx, 10, -6, 3); ctx.fillStyle = c('#7a2aa0'); Draw.circ(ctx, 12, 0, 2.6); ctx.fillStyle = c('#e8c040'); Draw.circ(ctx, 10, 6, 2.8);
      ctx.fillStyle = c('#1a0a04'); Draw.ell(ctx, -3, -1, 2.4, 3); Draw.ell(ctx, 4, -1, 2.4, 3);
      ctx.fillStyle = c('#7aff6a'); G('#3aff3a', 8); Draw.circ(ctx, -3, -1, 0.9); Draw.circ(ctx, 4, -1, 0.9); clearGlow(ctx);
      break;
    }
    // ---------------- NIGHTMARE COLLECTION ----------------
    case 'peeper': { // one huge bloodshot eyeball
      ctx.fillStyle = S('#ffffff', '#f0e8e0', '#8a7a70', -2, -3, 13); Draw.circ(ctx, 0, 0, 12);
      if (!flash) { ctx.strokeStyle = 'rgba(200,20,30,0.7)'; ctx.lineWidth = 0.8; for (const a of [0.3, 1.2, 2.4, 3.6, 4.7, 5.6]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); ctx.quadraticCurveTo(Math.cos(a + 0.3) * 8, Math.sin(a + 0.3) * 8, Math.cos(a) * 6, Math.sin(a) * 6); ctx.stroke(); } }
      const lx = Math.sin(t * 0.8) * 2;
      ctx.fillStyle = S('#ff8a8a', '#c8102e', '#4a0008', lx + 3, 0, 7); Draw.circ(ctx, 3 + lx, 0, 6);
      ctx.fillStyle = c('#000'); Draw.circ(ctx, 3.5 + lx, 0, 3);
      ctx.fillStyle = c('#ffffff'); G('#ffffff', 6); Draw.circ(ctx, 2 + lx, -2, 1); clearGlow(ctx);
      break;
    }
    case 'banshee': { // a pale wailing ghost with long flowing hair
      ctx.fillStyle = flash ? W : lin(ctx, 0, -14, 0, 16, ['#e8f8ff', '#a8c8d8', 'rgba(120,160,180,0)']);
      ctx.beginPath(); ctx.moveTo(-12, 14); ctx.quadraticCurveTo(-14, -14, 0, -14); ctx.quadraticCurveTo(14, -14, 12, 14);
      for (let i = 0; i < 5; i++) ctx.lineTo(12 - i * 6, 14 - (i % 2) * 5 + Math.sin(t * 4 + i) * 1.5); ctx.fill();
      ctx.fillStyle = S('#ffffff', '#e0eef4', '#8aa8b8', 1, 0, 10); Draw.ell(ctx, 1, 0, 8, 10);
      ctx.fillStyle = c('#0a1018'); Draw.ell(ctx, -2.5, -2, 2.2, 3); Draw.ell(ctx, 4.5, -2, 2.2, 3);
      ctx.fillStyle = c('#0a1018'); Draw.ell(ctx, 1, 5, 2.5, 3.5 + Math.abs(Math.sin(t * 3)) * 1.2); // wailing mouth
      ctx.fillStyle = c('#c8f0ff'); G('#7ae0ff', 8); Draw.circ(ctx, -2.5, -2, 0.7); Draw.circ(ctx, 4.5, -2, 0.7); clearGlow(ctx);
      break;
    }
    case 'tictoc': { // a cracked clock face with a ticking hand
      ctx.fillStyle = S('#e8c060', '#a07a20', '#3a2808', 0, 0, 13); Draw.circ(ctx, 0, 0, 12);
      ctx.fillStyle = S('#fffaf0', '#e8e0cc', '#8a8070', 0, 0, 10); Draw.circ(ctx, 0, 0, 9.5);
      ctx.fillStyle = c('#2a2010'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; Draw.circ(ctx, Math.cos(a) * 7.5, Math.sin(a) * 7.5, i % 3 ? 0.5 : 0.9); }
      ctx.strokeStyle = c('#2a2010'); ctx.lineWidth = 1.4; const ha = Math.floor(t) * (Math.PI / 30) - Math.PI / 2;
      Draw.line(ctx, 0, 0, Math.cos(ha) * 7, Math.sin(ha) * 7); Draw.line(ctx, 0, 0, 3, -3);
      ctx.strokeStyle = c('#5a4a30'); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(-8, -5); ctx.lineTo(-4, -1); ctx.lineTo(-6, 3); ctx.stroke();
      ctx.fillStyle = c('#ff2a1a'); G('#ff0000', 8); Draw.circ(ctx, -3, -3, 1); Draw.circ(ctx, 3.5, -3, 1); clearGlow(ctx);
      break;
    }
    case 'eighteyes': { // a hairy spider head with eight glowing eyes
      ctx.strokeStyle = c('#2a1a3a'); ctx.lineWidth = 1.6;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s * 7, 2 + i * 3); ctx.quadraticCurveTo(s * 14, -4 + i * 4, s * 15, 8 + i * 3 + Math.sin(t * 6 + i) * 1); ctx.stroke(); }
      ctx.fillStyle = S('#4a3a5a', '#24182e', '#08040c', -2, -2, 12); Draw.ell(ctx, 0, 0, 10.5, 11);
      if (!flash) { ctx.strokeStyle = 'rgba(120,90,140,0.5)'; ctx.lineWidth = 0.6; for (let i = 0; i < 14; i++) { const a = i * 0.45; Draw.line(ctx, Math.cos(a) * 9, Math.sin(a) * 10, Math.cos(a) * 12, Math.sin(a) * 13); } }
      ctx.fillStyle = c('#c070ff'); G('#9a3aff', 8);
      for (const [ex, ey, r] of [[-3, -4, 1.8], [3, -4, 1.8], [-6, -1, 1.2], [6, -1, 1.2], [-2, 0, 1], [2, 0, 1], [-4.5, 2.5, 0.8], [4.5, 2.5, 0.8]]) Draw.circ(ctx, ex + 1, ey, r);
      clearGlow(ctx);
      ctx.fillStyle = c('#e8e0f0'); Draw.poly(ctx, [-2, 6, -0.5, 6, -1.2, 10]); Draw.poly(ctx, [2.5, 6, 4, 6, 3.2, 10]); // fangs
      break;
    }
    case 'plague': { // plague doctor: wide hat, round goggles, long beak
      ctx.fillStyle = S('#4a4a3a', '#22221a', '#080806', 0, -4, 13); Draw.ell(ctx, 0, -1, 11, 12);
      ctx.fillStyle = S('#d8d0b0', '#a09870', '#3a3420', 10, 4, 10); ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(14, 2, 19, 10); ctx.quadraticCurveTo(10, 8, 3, 7); ctx.fill();
      ctx.fillStyle = c('#1a1a14'); Draw.ell(ctx, 0, -11, 15, 3); ctx.fillRect(-7, -22, 14, 11);
      ctx.fillStyle = c('#3a3a2a'); ctx.fillRect(-7, -14, 14, 2.5);
      ctx.fillStyle = c('#6a5a2a'); Draw.circ(ctx, -3, -3, 3.6); Draw.circ(ctx, 4, -3, 3.6);
      ctx.fillStyle = c('#c8ff8a'); G('#8aff3a', 8); Draw.circ(ctx, -3, -3, 2.4); Draw.circ(ctx, 4, -3, 2.4); clearGlow(ctx);
      break;
    }
    case 'reaper': { // a dark hood with a skull deep inside
      ctx.fillStyle = S('#4a4a58', '#22222c', '#050508', -3, -5, 15); ctx.beginPath(); ctx.moveTo(-13, 13); ctx.quadraticCurveTo(-15, -14, 2, -16); ctx.quadraticCurveTo(15, -12, 13, 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c('#050508'); Draw.ell(ctx, 1, 1, 8.5, 10);
      ctx.fillStyle = S('#f0ece0', '#c8c0b0', '#5a5448', 1, 0, 8); Draw.ell(ctx, 1.5, 0, 6, 7); Draw.rr(ctx, -2, 4, 7, 5, 2); ctx.fill();
      ctx.fillStyle = c('#050508'); Draw.circ(ctx, -1, -1, 1.8); Draw.circ(ctx, 4, -1, 1.8); Draw.poly(ctx, [1.5, 2, 0.5, 4, 2.5, 4]);
      ctx.fillStyle = c('#7ae8ff'); G('#3ad8ff', 8); Draw.circ(ctx, -1, -1, 0.7); Draw.circ(ctx, 4, -1, 0.7); clearGlow(ctx);
      ctx.strokeStyle = c('#050508'); ctx.lineWidth = 0.6; for (let x = -1; x <= 4; x += 1.4) Draw.line(ctx, x, 6, x, 8.5);
      break;
    }
    case 'mothman': { // big fuzzy moth head with huge glowing red eyes and antennae
      ctx.strokeStyle = c('#3a2a1a'); ctx.lineWidth = 1.2;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 3, -10); ctx.quadraticCurveTo(s * 8, -20, s * 12 + Math.sin(t * 3) * 1, -22); ctx.stroke();
        if (!flash) for (let k = 0; k < 5; k++) Draw.line(ctx, s * (5 + k * 1.4), -14 - k * 1.5, s * (6 + k * 1.4), -12 - k * 1.5); }
      ctx.fillStyle = S('#8a7a6a', '#4a3e32', '#14100c', 0, -2, 13); Draw.ell(ctx, 0, 0, 11, 11.5);
      if (!flash) { ctx.fillStyle = 'rgba(220,200,170,0.25)'; Draw.ell(ctx, 0, 7, 8, 4); }
      ctx.fillStyle = c('#ff2a1a'); G('#ff2a1a', 14); Draw.ell(ctx, -4, -2, 4, 5); Draw.ell(ctx, 5, -2, 4, 5); clearGlow(ctx);
      ctx.fillStyle = c('#ffb0a0'); Draw.circ(ctx, -5, -4, 1); Draw.circ(ctx, 4, -4, 1);
      break;
    }
    case 'voidcrown': { // a hollow purple skull wearing a floating crown of void crystals
      ctx.fillStyle = S('#3a1a5a', '#1a0a2e', '#05010a', 0, 0, 13); Draw.ell(ctx, 0, 0, 10.5, 11.5);
      ctx.fillStyle = c('#c890ff'); G('#a050ff', 12);
      Draw.ell(ctx, -3, -1, 2.6, 3.2); Draw.ell(ctx, 5, -1, 2.6, 3.2); Draw.poly(ctx, [1, 3, -0.5, 6, 2.5, 6]);
      const fl = Math.sin(t * 2) * 1.5;
      for (const [cx2, hh] of [[-8, 4], [-4, 6], [0, 8], [4, 6], [8, 4]]) Draw.poly(ctx, [cx2 - 2, -10 + fl, cx2 + 2, -10 + fl, cx2, -10 - hh + fl]);
      clearGlow(ctx);
      ctx.fillStyle = c('#f0e0ff'); Draw.circ(ctx, -3, -1, 0.8); Draw.circ(ctx, 5, -1, 0.8);
      break;
    }
    // ---------------- WORLD COLLECTION ----------------
    case 'olive': { // a screaming green olive (from the Olive Grove)
      ctx.fillStyle = c('#4a3a1a'); ctx.fillRect(-1, -16, 2.4, 5); ctx.fillStyle = c('#7a9a5a'); Draw.ell(ctx, 4, -15, 4, 1.8, -0.4);
      drawOlive(ctx, 0, 0, 11, 12, t, { flash, scream: Math.sin(t * 2) > 0.6 });
      break;
    }
    case 'lilgiggles': { // a little creepy clown (from the carnival)
      if (!flash) { ctx.fillStyle = '#ff5a8a'; Draw.circ(ctx, -10, -6, 5); Draw.circ(ctx, 11, -6, 5); ctx.fillStyle = '#5ac8ff'; Draw.circ(ctx, -7, -11, 4); Draw.circ(ctx, 8, -11, 4); }
      drawClownFace(ctx, 0, 0, 10.5, t, { flash, laugh: Math.sin(t * 3) > 0.3 });
      ctx.fillStyle = c('#1a1a1a'); ctx.fillRect(-5, -19, 10, 8); ctx.fillRect(-8, -12, 16, 2.5); ctx.fillStyle = c('#c8102e'); ctx.fillRect(-5, -14, 10, 2);
      break;
    }
    case 'armypawn': { // a chess pawn in an army helmet (from the chess hall)
      ctx.fillStyle = S('#ffffff', '#d8d4cc', '#7a766e', -2, 0, 12); Draw.circ(ctx, 0, 1, 10);
      ctx.fillStyle = c('#4a5a2a'); ctx.fillRect(-9, 7, 18, 3); ctx.fillStyle = c('#2e3a16'); ctx.fillRect(-6, 7, 3, 3); ctx.fillRect(2, 8, 4, 2);
      ctx.fillStyle = S('#6a7a3a', '#3e4a1e', '#141a08', -2, -8, 10); ctx.beginPath(); ctx.arc(0, -4, 11, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillRect(-13, -5, 26, 3);
      ctx.fillStyle = c('#1a1a10'); Draw.circ(ctx, -3, 1, 1.6); Draw.circ(ctx, 4, 1, 1.6);
      ctx.strokeStyle = c('#1a1a10'); ctx.lineWidth = 1; Draw.line(ctx, -2, 5, 4, 5);
      break;
    }
    case 'gasmask': { // a soldier ghost's gas mask (from the battlefield)
      ctx.fillStyle = S('#6a6a4a', '#3a3a26', '#121208', -2, -8, 12); ctx.beginPath(); ctx.arc(0, -3, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillRect(-14, -4, 28, 3);
      ctx.fillStyle = S('#8a8a78', '#4a4a3c', '#16160e', 0, 2, 11); Draw.ell(ctx, 1, 3, 9.5, 9);
      ctx.fillStyle = c('#2a2a22'); Draw.circ(ctx, 6, 9, 4.5); ctx.fillRect(2, 8, 4, 6);
      ctx.fillStyle = c('#5a5a4a'); for (let k = -1; k <= 1; k++) ctx.fillRect(4 + k * 1.8, 7.5, 1, 3);
      ctx.fillStyle = c('#d8ffb0'); G('#aaff6a', 10); Draw.circ(ctx, -2.5, 1, 2.6); Draw.circ(ctx, 5, 1, 2.6); clearGlow(ctx);
      break;
    }
    case 'trollface': { // a grumpy cave troll (from the caves)
      ctx.fillStyle = S('#9ac080', '#5a7a4a', '#1a2a12', -3, -3, 14); Draw.ell(ctx, 0, 0, 12, 12);
      ctx.fillStyle = c('#7a9a62'); Draw.ell(ctx, 2, 3, 5, 4); // big nose
      ctx.fillStyle = c('#3a4a2a'); Draw.poly(ctx, [-8, -6, -1, -4, -8, -3]); Draw.poly(ctx, [10, -6, 3, -4, 10, -3]); // angry brows
      ctx.fillStyle = c('#ffd040'); G('#ffa000', 6); Draw.circ(ctx, -4, -2, 1.6); Draw.circ(ctx, 6, -2, 1.6); clearGlow(ctx);
      ctx.fillStyle = c('#2a1a0a'); Draw.ell(ctx, 1, 8, 6, 2.2);
      ctx.fillStyle = c('#fffaf0'); Draw.poly(ctx, [-4, 7, -2, 7, -3, 3]); Draw.poly(ctx, [4, 7, 6, 7, 5, 3]); // tusks
      break;
    }
    case 'widowhead': { // an icy spider with frost crystals (from the frozen woods)
      ctx.strokeStyle = c('#7ac8e8'); ctx.lineWidth = 1.5;
      for (const s2 of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s2 * 7, 2 + i * 3); ctx.quadraticCurveTo(s2 * 14, -6 + i * 4, s2 * 15, 8 + i * 3); ctx.stroke(); }
      ctx.fillStyle = S('#ffffff', '#9fe8ff', '#2a6aa0', -2, -2, 12); Draw.ell(ctx, 0, 0, 10, 10.5);
      ctx.fillStyle = c('#ffffff'); G('#9fe8ff', 10); for (const [cx2, h] of [[-5, 6], [0, 9], [5, 6]]) Draw.poly(ctx, [cx2 - 2, -8, cx2 + 2, -8, cx2, -8 - h]); clearGlow(ctx);
      ctx.fillStyle = c('#1a3a5a'); for (const [ex, ey] of [[-3, -1], [4, -1], [-1, 2], [2, 2]]) Draw.circ(ctx, ex, ey, 1.5);
      break;
    }
    case 'voideye': { // a floating void eyeball with a dark crown (from the void)
      ctx.fillStyle = S('#f0e0ff', '#a080e0', '#2a1060', -3, -3, 13); Draw.circ(ctx, 0, 0, 11.5);
      ctx.fillStyle = c('#7a3ad8'); Draw.ell(ctx, 1, 0, 7, 8);
      ctx.fillStyle = c('#08001a'); Draw.ell(ctx, 1 + Math.sin(t) * 1.5, 0, 2.5, 6);
      ctx.fillStyle = c('#ffffff'); G('#d080ff', 10); Draw.circ(ctx, -2, -3, 1.4); clearGlow(ctx);
      ctx.fillStyle = c('#3a0a8a'); for (const [cx2, h] of [[-6, 5], [0, 7], [6, 5]]) Draw.poly(ctx, [cx2 - 2.5, -10, cx2 + 2.5, -10, cx2, -10 - h]);
      break;
    }
    case 'eaterhead': { // the Light Eater's grinning shadow face, with stolen lights inside
      ctx.fillStyle = flash ? W : lin(ctx, 0, -14, 0, 14, ['#1a1a28', '#08080e', '#14141e']); Draw.ell(ctx, 0, 0, 11.5, 13);
      if (!flash) for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.6; ctx.fillStyle = i % 2 ? '#ffe8a0' : '#c8d4ff'; Draw.circ(ctx, Math.cos(a) * 6, 4 + Math.sin(a) * 4, 1); }
      ctx.fillStyle = c('#f0f0ff'); G('#ffffff', 10); Draw.ell(ctx, -3.5, -4, 2.4, 3.2); Draw.ell(ctx, 4.5, -4, 2.4, 3.2); clearGlow(ctx);
      ctx.strokeStyle = c('#d8d8f0'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0.5, 1, 6, 0.25, Math.PI - 0.25); ctx.stroke();
      for (let i = -2; i <= 2; i++) Draw.line(ctx, 0.5 + i * 2.2, 5.5 - Math.abs(i) * 0.6, 0.5 + i * 2.2, 3.5);
      break;
    }
    case 'speed': case 'caseoh': case 'kreek': case 'joeb': { // a streamer in an Odyssey 9 space helmet
      const sp = id === 'speed', kr = id === 'kreek', jb = id === 'joeb';
      // helmet back + rim
      ctx.fillStyle = S('#ffffff', '#d8dde8', '#6a7080', -3, -4, 15); Draw.circ(ctx, 0, -1, 13.5);
      ctx.fillStyle = c('#1a2236'); Draw.circ(ctx, 1, -1, 11);   // dark inside of the helmet
      // the face (with ears, a nose and eyebrows so it looks more like a real person)
      const skin = sp ? '#6a3e22' : kr ? '#f2cdb0' : jb ? '#eebc9c' : '#d09878', skinD = tint(skin, -0.35);
      ctx.fillStyle = c(skinD); Draw.ell(ctx, -6.3, 0.5, 1.6, 2.4); Draw.ell(ctx, 9.3, 0.5, 1.6, 2.4);   // ears
      ctx.fillStyle = S(tint(skin, 0.3), skin, tint(skin, -0.5), -2, -2, 10); Draw.ell(ctx, 1.5, 0.3, sp ? 7.6 : 8.2, sp ? 8.8 : 8.6);
      const brow = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillRect(-1.8, -0.5, 3.6, 1.1); ctx.restore(); };
      if (kr) {
        // KreekCraft: red-and-black beanie with braided ear flaps, orange-blonde bangs over one eye, headphones, red plaid
        ctx.fillStyle = c('#1a1418'); Draw.ell(ctx, -6.4, 4, 2.2, 4.2); Draw.ell(ctx, 9.4, 4, 2.2, 4.2);   // ear flaps
        ctx.strokeStyle = c('#1a1418'); ctx.lineWidth = 1.2; Draw.line(ctx, -6.4, 8, -6.6, 11); Draw.line(ctx, 9.4, 8, 9.6, 11);   // braids
        ctx.fillStyle = c('#e8202a'); Draw.circ(ctx, -6.6, 11, 0.9); Draw.circ(ctx, 9.6, 11, 0.9);
        ctx.fillStyle = c('#4aa8e8'); Draw.circ(ctx, 5.2, -0.6, 1.25); ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, 5.2, -0.6, 1.9, 1.4); ctx.fillStyle = c('#3a8ad8'); Draw.circ(ctx, 5.4, -0.6, 1.05); ctx.fillStyle = c('#0e0a08'); Draw.circ(ctx, 5.5, -0.6, 0.5);
        ctx.fillStyle = c('#8a5a3a'); brow(5, -3, -0.1);
        ctx.fillStyle = c(tint(skin, -0.18)); Draw.ell(ctx, 2.6, 1.8, 1.6, 1.2);   // nose
        ctx.strokeStyle = c('#a0504a'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0.5, 5); ctx.quadraticCurveTo(3, 6.3, 5.5, 4.4); ctx.stroke();   // little smirk
        // the big swoopy bangs
        ctx.fillStyle = S('#ffd070', '#e8a03a', '#9a5a1a', -2, -4, 9);
        ctx.beginPath(); ctx.moveTo(-6.5, -4); ctx.quadraticCurveTo(0, -8, 8.5, -4.5); ctx.quadraticCurveTo(6, -2.5, 3.2, -2.6);
        ctx.quadraticCurveTo(1.5, 1, 0.5, 4); ctx.quadraticCurveTo(-1.5, 1.5, -3.5, 3.5); ctx.quadraticCurveTo(-4.5, 0, -6.5, -1); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = c('#b06a20'); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(4, -5); ctx.quadraticCurveTo(1, -2, 0.6, 2.5); ctx.moveTo(1, -5.5); ctx.quadraticCurveTo(-1.5, -2, -2.8, 2); ctx.stroke();
        // beanie
        ctx.fillStyle = c('#1a1418'); ctx.beginPath(); ctx.arc(1.5, -3.6, 8.4, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = c('#c8202a'); ctx.fillRect(-6.9, -6.4, 16.8, 1.6); ctx.fillRect(-5.2, -9.2, 13.4, 1.2);
        ctx.fillStyle = c('#2a242a'); ctx.fillRect(-7, -4.4, 17, 1.4);
        // headphones over the beanie
        ctx.strokeStyle = c('#202026'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(1.5, -2.5, 9.6, Math.PI * 1.03, Math.PI * 1.97); ctx.stroke();
        ctx.fillStyle = c('#202026'); Draw.rr(ctx, -9.6, -3, 3, 5, 1.2); ctx.fill(); Draw.rr(ctx, 9.6, -3, 3, 5, 1.2); ctx.fill();
        // red plaid flannel collar
        ctx.fillStyle = c('#c8202a'); Draw.rr(ctx, -6, 8.4, 15, 3.2, 1.5); ctx.fill();
        ctx.fillStyle = c('#1a1418'); ctx.fillRect(-1, 8.4, 4, 3.2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; for (let k = -5; k < 9; k += 2.4) ctx.fillRect(k, 8.4, 0.8, 3.2);
      } else if (jb) {
        // Joe Bartolozzi: short light-brown hair, strong brows, big headphones, grey tank top and a chain
        ctx.fillStyle = S('#b0845a', '#8a6238', '#3a2410', -2, -6, 9);
        ctx.beginPath(); ctx.moveTo(-6.6, -1.5); ctx.quadraticCurveTo(-7, -10, 1.5, -10); ctx.quadraticCurveTo(10, -10, 9.6, -1.5);
        ctx.lineTo(8.6, -4); ctx.lineTo(6, -5.2); ctx.lineTo(4.5, -3.8); ctx.lineTo(2, -5.4); ctx.lineTo(0, -4); ctx.lineTo(-2.5, -5.2); ctx.lineTo(-5.4, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = c('#6a4424'); brow(-1.4, -3, 0.15); brow(5, -3, -0.15);
        ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, -1.4, -0.9, 1.5, 1); Draw.ell(ctx, 5, -0.9, 1.5, 1);
        ctx.fillStyle = c('#4a6a7a'); Draw.circ(ctx, -1.1, -0.7, 0.8); Draw.circ(ctx, 5.3, -0.7, 0.8);
        ctx.fillStyle = c(tint(skin, 0.25)); ctx.fillRect(-2.9, -1.95, 3, 0.6); ctx.fillRect(3.5, -1.95, 3, 0.6);   // heavy eyelids
        ctx.fillStyle = c(tint(skin, -0.2)); Draw.ell(ctx, 2, 1.9, 1.7, 1.3);   // nose
        ctx.fillStyle = 'rgba(220,90,80,0.25)'; Draw.circ(ctx, -3, 2.4, 1.6); Draw.circ(ctx, 7, 2.4, 1.6);   // rosy cheeks
        ctx.fillStyle = c('#7a3030'); Draw.ell(ctx, 2, 5, 2.2, 0.9 + Math.max(0, Math.sin(t * 4)) * 0.7);   // talking
        ctx.strokeStyle = c('#18181c'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(1.5, -2, 9.6, Math.PI * 1.03, Math.PI * 1.97); ctx.stroke();
        ctx.fillStyle = c('#18181c'); Draw.rr(ctx, -9.8, -4, 3.6, 7, 1.4); ctx.fill(); Draw.rr(ctx, 9.4, -4, 3.6, 7, 1.4); ctx.fill();   // big headphones
        ctx.fillStyle = c('#8a8e96'); Draw.rr(ctx, -6, 8.4, 15, 3.2, 1.5); ctx.fill();    // grey tank top
        ctx.fillStyle = c(skin); ctx.fillRect(-2, 8.4, 7, 3.2);
        ctx.strokeStyle = c('#d8d8e0'); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(1.5, 7.4, 3.6, 0.3, Math.PI - 0.3); ctx.stroke();   // chain
      } else if (sp) {
        // short lined-up haircut with a sharp hairline
        ctx.fillStyle = c('#0e0806'); ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-6, -9.5, 1.5, -9.6); ctx.quadraticCurveTo(9, -9.5, 9, -2);
        ctx.lineTo(8, -4.2); ctx.lineTo(-5, -4.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (let k = -3; k <= 6; k += 2.2) ctx.fillRect(k, -8.4, 1, 0.6);   // waves
        const yell = Math.sin(t * 5) > 0.2;   // always shouting SIUUU
        ctx.fillStyle = c('#0e0806'); brow(-1.4, yell ? -3.6 : -3.1, yell ? -0.25 : 0.05); brow(4.9, yell ? -3.6 : -3.1, yell ? 0.25 : -0.05);
        ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, -1.4, -1, 1.7, yell ? 2 : 1.4); Draw.ell(ctx, 4.9, -1, 1.7, yell ? 2 : 1.4);
        ctx.fillStyle = c('#1a0e06'); Draw.circ(ctx, -1.1, -0.9, 0.9); Draw.circ(ctx, 5.2, -0.9, 0.9);
        ctx.fillStyle = c(tint(skin, -0.25)); Draw.ell(ctx, 2, 1.8, 1.8, 1.1);   // nose
        ctx.fillStyle = c('#0e0806'); ctx.fillRect(0, 3, 4, 0.7);                // thin mustache
        ctx.fillStyle = c('#2a0a0a'); Draw.ell(ctx, 2, 5.2, yell ? 2.8 : 2.2, yell ? 2.6 : 1);
        if (yell) { ctx.fillStyle = c('#ffffff'); ctx.fillRect(0.2, 3.1, 3.6, 0.9); }
        ctx.fillStyle = c('#e8202a'); Draw.rr(ctx, -6, 8.4, 15, 3.2, 1.5); ctx.fill();   // red jersey collar
        ctx.fillStyle = c('#1a8a3a'); ctx.fillRect(-1, 8.4, 4, 3.2);
      } else {
        // messy dark hair, a big full beard and mustache, and his gaming headset
        ctx.fillStyle = c('#2a1a10'); ctx.beginPath(); ctx.moveTo(-6.8, -1); ctx.quadraticCurveTo(-7.5, -10, 1.5, -10); ctx.quadraticCurveTo(10.5, -10, 9.8, -1);
        ctx.lineTo(8.6, -4.5); ctx.lineTo(5, -6); ctx.lineTo(2, -4.6); ctx.lineTo(-1.5, -6); ctx.lineTo(-5.5, -4.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = c('#2a1a10'); ctx.beginPath(); ctx.moveTo(-6.6, -0.5); ctx.quadraticCurveTo(-6.4, 10.5, 1.5, 10.6); ctx.quadraticCurveTo(9.4, 10.5, 9.6, -0.5);
        ctx.quadraticCurveTo(6, 3.4, 1.5, 2.6); ctx.quadraticCurveTo(-3, 3.4, -6.6, -0.5); ctx.fill();   // beard
        ctx.fillStyle = c(skin); Draw.ell(ctx, 2, 5.2, 2.6, 1.3);                       // mouth area
        ctx.fillStyle = c('#2a1a10'); Draw.ell(ctx, 2, 3.4, 3.6, 1.2);                  // mustache
        ctx.strokeStyle = c('#5a1a1a'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(2, 4.6, 1.8, 0.4, Math.PI - 0.4); ctx.stroke();   // smile
        ctx.fillStyle = c('#2a1a10'); brow(-1.4, -3.4, 0.1); brow(5, -3.4, -0.1);
        ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, -1.4, -1.2, 1.5, 1.2); Draw.ell(ctx, 5, -1.2, 1.5, 1.2);
        ctx.fillStyle = c('#2a1608'); Draw.circ(ctx, -1.2, -1.1, 0.85); Draw.circ(ctx, 5.2, -1.1, 0.85);
        ctx.fillStyle = c(tint(skin, -0.2)); Draw.ell(ctx, 2, 1.2, 1.7, 1.3);   // nose
        ctx.strokeStyle = c('#1c222c'); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(1.5, -1.5, 9.4, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
        ctx.fillStyle = c('#1c222c'); Draw.rr(ctx, -9, -3.8, 3.4, 6.2, 1.2); ctx.fill(); Draw.rr(ctx, 8.6, -3.8, 3.4, 6.2, 1.2); ctx.fill();   // headset
        ctx.fillStyle = c('#3aff6a'); Draw.circ(ctx, 10.3, 1.4, 0.6);
      }
      // glass shine and the mission patch
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; Draw.ell(ctx, -4, -6, 3, 5, 0.5);
      ctx.strokeStyle = c('#a8b0c0'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(1, -1, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = c('#e88a2a'); Draw.circ(ctx, -9.5, 7, 2.6); ctx.fillStyle = c('#ffd040'); ctx.font = '900 3px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('9', -9.5, 8);
      break;
    }
    case 'octokey': { // a purple key: the round top is an octopus with one big eye, tentacles at the bottom, the key blade on top
      // key blade sticking up, with teeth
      ctx.fillStyle = S('#d8b0ff', '#9a5ae0', '#3a1468', -2, -18, 8); ctx.fillRect(-1.8, -23, 3.6, 13);
      ctx.fillRect(1.8, -22, 3.4, 2.2); ctx.fillRect(1.8, -17.5, 2.4, 2.2);
      // tentacles (wiggling)
      for (let i = 0; i < 5; i++) {
        const bx = -7 + i * 3.6, w = Math.sin(t * 4 + i * 1.3) * 2.2;
        ctx.strokeStyle = c(i % 2 ? '#7a3ac8' : '#8a48d8'); ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(bx, 3); ctx.quadraticCurveTo(bx + w, 8, bx + w * 0.4 + (i - 2) * 1.2, 12.5); ctx.stroke();
        ctx.fillStyle = c('#e0b8ff'); Draw.circ(ctx, bx + w * 0.7, 7.5, 0.6); Draw.circ(ctx, bx + w * 0.45 + (i - 2) * 0.9, 10.5, 0.5);   // suckers
      }
      // the round octopus head (the key's bow)
      ctx.fillStyle = S('#c890ff', '#8a40d8', '#2a0a58', -3, -5, 12); Draw.circ(ctx, 0, -2, 10);
      ctx.fillStyle = c('#a868f0'); Draw.circ(ctx, -6, -7, 1.3); Draw.circ(ctx, 6.5, 2, 1); Draw.circ(ctx, -7, 2.5, 0.9);   // spots
      // ONE BIG EYE where the key's hole would be
      ctx.fillStyle = c('#2a0a48'); Draw.circ(ctx, 0.5, -2, 6.6);
      ctx.fillStyle = c('#fffaf0'); Draw.circ(ctx, 0.5, -2, 5.8);
      const look = Math.sin(t * 0.9) * 1.2;
      ctx.fillStyle = c('#ffd040'); G('#ffb000', 6); Draw.circ(ctx, 1.8 + look, -2, 3.3); clearGlow(ctx);
      ctx.fillStyle = c('#0a0410'); Draw.ell(ctx, 1.9 + look, -2, 1.1, 2.8);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, 0.3 + look, -3.6, 0.9);
      if (Math.sin(t * 1.7) > 0.97) { ctx.fillStyle = c('#8a40d8'); Draw.circ(ctx, 0.5, -2, 6); }   // blink
      break;
    }
    case 'cash': { // a Shiba Inu: fox-orange fur, cream cheeks, pointy ears and a happy smile
      ctx.fillStyle = S('#f0a050', '#d87a2a', '#5a2a08', -3, -4, 14);
      Draw.poly(ctx, [-10, -2, -8, -16, -2, -8]); Draw.poly(ctx, [4, -8, 10, -16, 11, -2]);          // pointy ears
      ctx.fillStyle = c('#f8e0c0'); Draw.poly(ctx, [-8.4, -5, -7.6, -12.5, -4, -8]); Draw.poly(ctx, [6, -8, 9.4, -12.5, 9.6, -5]);
      ctx.fillStyle = S('#f0a050', '#d87a2a', '#5a2a08', -3, -4, 14); Draw.ell(ctx, 0.5, -0.5, 11, 10);
      ctx.fillStyle = c('#fbe8cc'); Draw.ell(ctx, -5, 3.2, 3.2, 3); Draw.ell(ctx, 6.6, 3.2, 3.2, 3); Draw.ell(ctx, 1, 4.6, 5, 4.4);   // cream cheeks + muzzle (not too puffy)
      ctx.fillStyle = c('#fbe8cc'); Draw.ell(ctx, -3.5, -5.2, 1.4, 0.9); Draw.ell(ctx, 5, -5.2, 1.4, 0.9);   // little eyebrow dots
      ctx.fillStyle = c('#1a0e08'); Draw.ell(ctx, -3.5, -2, 1.5, 1.8); Draw.ell(ctx, 5, -2, 1.5, 1.8);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -3, -2.6, 0.55); Draw.circ(ctx, 5.5, -2.6, 0.55);
      ctx.fillStyle = c('#1a0e08'); Draw.ell(ctx, 1.5, 2.2, 2.2, 1.5);                                  // nose
      ctx.strokeStyle = c('#1a0e08'); ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(1.5, 3.6); ctx.lineTo(1.5, 4.8); ctx.moveTo(-2, 5); ctx.quadraticCurveTo(1.5, 7.8, 5, 5); ctx.stroke();   // shiba smile
      if (Math.sin(t * 2) > 0.5) { ctx.fillStyle = c('#ff8a9a'); Draw.ell(ctx, 1.5, 7, 1.4, 1.6); }
      break;
    }
    // ---------- POCKET MONSTERS (every one has an olive freckle under its eye) ----------
    case 'pk_sprout': { // Sproutle: a round mint-green bunny blob with leaf ears and a sprout on top
      const wig = Math.sin(t * 3) * 0.12;
      ctx.fillStyle = c('#3aa83a'); Draw.ell(ctx, -6, -12, 3, 7, -0.35 + wig); Draw.ell(ctx, 7, -12, 3, 7, 0.35 - wig);   // leaf ears
      ctx.strokeStyle = c('#1e6a1e'); ctx.lineWidth = 0.6; Draw.line(ctx, -6, -6, -8.2, -17.5); Draw.line(ctx, 7, -6, 9.2, -17.5);
      ctx.fillStyle = S('#b8f8b0', '#6ad86a', '#1e6a1e', -3, -4, 13); Draw.ell(ctx, 0.5, 0, 11, 10.2);
      ctx.strokeStyle = c('#2a8a2a'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0.5, -10); ctx.quadraticCurveTo(0, -14, 1.5, -15.5); ctx.stroke();   // sprout
      ctx.fillStyle = c('#4ac84a'); Draw.ell(ctx, -1, -15.6, 2.2, 1.1, -0.5); Draw.ell(ctx, 3.6, -15.8, 2.2, 1.1, 0.5);
      ctx.fillStyle = c('#eafff0'); Draw.ell(ctx, 1, 4.5, 6, 4);                                         // pale tummy-face
      pkEyes(ctx, c, '#1a2a1a'); pkCheeks(ctx, c, '#ff9ab8'); pkOlive(ctx, c, -3.4, 1.9);
      ctx.strokeStyle = c('#1a2a1a'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-0.6, 4); ctx.quadraticCurveTo(1, 5.6, 2.6, 4); ctx.stroke();
      break;
    }
    case 'pk_bubbop': { // Bubbop: a sky-blue water-drop critter with a fin and floating bubbles
      ctx.fillStyle = c('#2a80c8'); Draw.poly(ctx, [-2, -9, 3, -18, 6, -8]);                            // fin
      ctx.fillStyle = S('#c8f0ff', '#5ac0ff', '#1a5a9a', -3, -5, 14);
      ctx.beginPath(); ctx.moveTo(0.5, -14); ctx.bezierCurveTo(8, -6, 12, -2, 11.5, 2); ctx.bezierCurveTo(11, 10, -10, 10, -10.5, 2); ctx.bezierCurveTo(-11, -2, -7, -6, 0.5, -14); ctx.fill();
      ctx.fillStyle = c('#e8faff'); Draw.ell(ctx, 0.5, 5, 6.5, 3.6);
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; Draw.ell(ctx, -5, -4, 1.6, 2.6, -0.4);
      pkEyes(ctx, c, '#0a1a3a'); pkOlive(ctx, c, -3.4, 1.9);
      ctx.fillStyle = c('#0a1a3a'); Draw.ell(ctx, 1, 4.6, 1.6, 1.1);                                    // little "o" mouth
      ctx.fillStyle = c('#ff8aa8'); Draw.ell(ctx, 1, 5, 0.9, 0.6);
      if (!flash) { ctx.strokeStyle = 'rgba(200,240,255,0.8)'; ctx.lineWidth = 0.5; for (const [x, s] of [[12, 0], [14, 1.3]]) { const y = -6 - ((t * 6 + s * 7) % 12); ctx.beginPath(); ctx.arc(x, y, 1.2 + s * 0.3, 0, Math.PI * 2); ctx.stroke(); } }
      break;
    }
    case 'pk_pebblo': { // Pebblo: a lumpy gray stone with moss on top and tough little eyes
      ctx.fillStyle = S('#d8d4c8', '#a8a49a', '#3a3830', -3, -5, 14);
      Draw.poly(ctx, [-10, -4, -7, -10, 0, -12, 7, -10.5, 11, -4, 11.5, 4, 7, 9.5, -5, 10, -10.5, 5]);
      ctx.fillStyle = c('#5a9a3a'); Draw.ell(ctx, -1, -10.6, 6, 2.2); Draw.ell(ctx, 4.5, -10, 3, 1.6);   // moss
      ctx.strokeStyle = c('#5a5850'); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(6, -3); ctx.lineTo(8, -1); ctx.moveTo(-8, 4); ctx.lineTo(-6, 6); ctx.stroke();   // cracks
      ctx.fillStyle = c('#3a3830'); ctx.fillRect(-5.6, -4.4, 4.4, 1); ctx.fillRect(3.4, -4.4, 4.4, 1);   // tough brows
      pkEyes(ctx, c, '#1a1814', 0.85); pkOlive(ctx, c, -3.4, 1.9);
      ctx.strokeStyle = c('#1a1814'); ctx.lineWidth = 0.9; Draw.line(ctx, -1.2, 5, 3.4, 5);
      break;
    }
    case 'pk_embit': { // Embit: an orange-red fire cub with round ears and a flickering flame tuft
      const fl = Math.sin(t * 14) * 0.8;
      G('#ff8a1a', 10); ctx.fillStyle = c('#ffb020'); Draw.poly(ctx, [-5, -9, -3, -15 - fl, 0, -11, 1, -19 + fl, 3, -11, 5.5, -16 - fl, 6.5, -9]);
      ctx.fillStyle = c('#fff0a0'); Draw.poly(ctx, [-1.5, -9, 1, -15 + fl, 3.5, -9]); clearGlow(ctx);   // flame tuft
      ctx.fillStyle = S('#ffb070', '#ff6a2a', '#7a1a08', -3, -4, 13); Draw.circ(ctx, -8, -8, 3.4); Draw.circ(ctx, 9, -8, 3.4);
      Draw.ell(ctx, 0.5, 0, 11, 10);
      ctx.fillStyle = c('#4a1408'); Draw.circ(ctx, -8, -8, 1.6); Draw.circ(ctx, 9, -8, 1.6);
      ctx.fillStyle = c('#ffe8c8'); Draw.ell(ctx, 1, 4.4, 5.6, 4.2);                                      // cream muzzle
      pkEyes(ctx, c, '#2a0a04'); pkOlive(ctx, c, -3.4, 1.9);
      ctx.fillStyle = c('#2a0a04'); Draw.ell(ctx, 1, 2.6, 1.5, 1);
      ctx.strokeStyle = c('#2a0a04'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1.6, 4.6); ctx.quadraticCurveTo(1, 6.6, 3.6, 4.6); ctx.stroke();
      break;
    }
    case 'pk_zappit': { // Zappit: a violet orb critter with a zig-zag antenna that sparks, and cyan stripes
      ctx.strokeStyle = c('#4a3ab0'); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(1, -9); ctx.lineTo(-1, -13); ctx.lineTo(3, -14); ctx.lineTo(0.5, -19); ctx.stroke();   // zig-zag antenna
      if (!flash && Math.sin(t * 9) > 0.2) { G('#3affff', 10); ctx.fillStyle = '#c8ffff'; Draw.circ(ctx, 0.5, -19.5, 1.8); clearGlow(ctx); }
      ctx.fillStyle = S('#c8b8ff', '#7a6aff', '#20145a', -3, -4, 13); Draw.ell(ctx, 0.5, 0, 11, 10.4);
      ctx.fillStyle = c('#3ae8ff'); Draw.poly(ctx, [-10.6, -2, -7, -3.6, -6.6, -1.4]); Draw.poly(ctx, [11.6, -2, 8, -3.6, 7.6, -1.4]);   // cyan stripes
      ctx.fillStyle = c('#ece6ff'); Draw.ell(ctx, 1, 4.6, 5.4, 3.8);
      pkEyes(ctx, c, '#120a3a'); pkOlive(ctx, c, -3.4, 1.9);
      ctx.strokeStyle = c('#120a3a'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1.4, 4.2); ctx.lineTo(0, 5.4); ctx.lineTo(1.2, 4.4); ctx.lineTo(2.4, 5.4); ctx.lineTo(3.6, 4.2); ctx.stroke();   // zig-zag grin
      break;
    }
    case 'pk_frosthoot': { // Frosthoot: a pale icy owl with crystal ear tufts, big gold eyes and a tiny beak
      ctx.fillStyle = c('#c8f4ff'); G('#7ae0ff', 8); Draw.poly(ctx, [-9, -6, -11, -17, -4, -9]); Draw.poly(ctx, [10, -6, 12, -17, 5, -9]); clearGlow(ctx);   // ice-crystal tufts
      ctx.fillStyle = S('#ffffff', '#9ae4ff', '#2a6a9a', -3, -4, 13); Draw.ell(ctx, 0.5, 0, 11.5, 10.5);
      ctx.fillStyle = c('#f4fcff'); Draw.ell(ctx, -3.6, -0.6, 4.6, 4.4); Draw.ell(ctx, 5.6, -0.6, 4.6, 4.4);   // white owl face discs
      ctx.fillStyle = c('#ffd040'); Draw.circ(ctx, -3.6, -0.8, 2.8); Draw.circ(ctx, 5.6, -0.8, 2.8);         // gold eyes
      ctx.fillStyle = c('#0a1a2a'); Draw.circ(ctx, -3.5, -0.7, 1.6); Draw.circ(ctx, 5.7, -0.7, 1.6);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -2.9, -1.5, 0.6); Draw.circ(ctx, 6.3, -1.5, 0.6);
      ctx.fillStyle = c('#e8a030'); Draw.poly(ctx, [0, 3, 2, 3, 1, 5.6]);                                     // little beak
      pkOlive(ctx, c, -3.6, 4.4);
      ctx.fillStyle = c('#7ac8e8'); for (const [x, y] of [[-4, 7], [0, 8], [4, 7.6], [7.4, 6.4]]) Draw.poly(ctx, [x - 1, y, x + 1, y, x, y + 1.6]);   // frosty chest feathers
      break;
    }
    case 'pk_starwyrm': { // Starwyrm: a LEGENDARY cosmic dragon: deep purple, golden horns, star sparkles
      ctx.fillStyle = S('#fff0a0', '#ffc830', '#7a4a00', 0, -12, 8);                                         // golden swept-back horns
      ctx.beginPath(); ctx.moveTo(-6, -7); ctx.quadraticCurveTo(-12, -13, -11, -20); ctx.quadraticCurveTo(-8, -13, -3, -9); ctx.fill();
      ctx.beginPath(); ctx.moveTo(7, -7); ctx.quadraticCurveTo(13, -13, 12, -20); ctx.quadraticCurveTo(9, -13, 4, -9); ctx.fill();
      ctx.fillStyle = c('#7a3ad8'); Draw.poly(ctx, [-2, -10, 0.5, -15, 3, -10]);                              // crest
      G('#9a6aff', 10); ctx.fillStyle = S('#8a6ae8', '#3a1a8a', '#0a0428', -3, -4, 14); Draw.ell(ctx, 0.5, -0.5, 11.2, 10.2); clearGlow(ctx);
      ctx.fillStyle = S('#9a7af0', '#4a2a9a', '#10063a', 2, 4, 8); Draw.ell(ctx, 2, 4.8, 7, 4.6);              // snout
      ctx.fillStyle = c('#0a0428'); Draw.ell(ctx, 0, 4.6, 0.7, 0.5); Draw.ell(ctx, 4, 4.6, 0.7, 0.5);         // nostrils
      if (!flash) { ctx.fillStyle = '#ffffff'; for (const [x, y, s] of [[-7, -5, 0], [8, 2, 1.7], [-6, 4, 3.1], [5, -7, 4.4]]) { const k = 0.5 + 0.5 * Math.sin(t * 4 + s); ctx.globalAlpha = 0.4 + k * 0.6; Draw.poly(ctx, [x, y - 1.4 * k - 0.4, x + 0.4, y, x, y + 1.4 * k + 0.4, x - 0.4, y]); Draw.poly(ctx, [x - 1.4 * k - 0.4, y, x, y - 0.4, x + 1.4 * k + 0.4, y, x, y + 0.4]); } ctx.globalAlpha = 1; }
      G('#ffc830', 8); ctx.fillStyle = c('#ffd040'); Draw.ell(ctx, -3.6, -1.6, 2.2, 1.9); Draw.ell(ctx, 5.4, -1.6, 2.2, 1.9); clearGlow(ctx);   // friendly glowing gold eyes
      ctx.fillStyle = c('#1a0a00'); Draw.ell(ctx, -3.5, -1.5, 1, 1.4); Draw.ell(ctx, 5.5, -1.5, 1, 1.4);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -3, -2.3, 0.5); Draw.circ(ctx, 6, -2.3, 0.5);
      pkOlive(ctx, c, -3.6, 1.4);
      ctx.strokeStyle = c('#0a0428'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1.4, 7); ctx.quadraticCurveTo(2, 8.6, 5.4, 7); ctx.stroke();
      break;
    }
    case 'sd_phonk': case 'sd_ben': case 'sd_silas': case 'sd_oliver': case 'sd_lucy': case 'sd_calvin': case 'sd_besoo': case 'sd_beni': case 'sd_noah': case 'sd_james': case 'sd_jeffery': drawSudieSkin(ctx, id, flash); break;
    case 'archie': { // a full-blood Siberian Husky: gray-and-white coat, white face mask, dark forehead stripe, friendly blue eyes
      const GRAY = () => S('#8e98a4', '#5c6672', '#1c2028', -3, -5, 14);
      ctx.fillStyle = GRAY(); Draw.poly(ctx, [-10.5, -1, -8.5, -17, -1.5, -8.5]); Draw.poly(ctx, [3.5, -8.5, 10.5, -17, 11.5, -1]);   // tall pointy ears
      ctx.fillStyle = c('#f2e4e4'); Draw.poly(ctx, [-8.8, -4.5, -8, -13.5, -3.8, -8.4]); Draw.poly(ctx, [5.8, -8.4, 9.8, -13.5, 9.9, -4.5]);
      ctx.fillStyle = GRAY(); Draw.ell(ctx, 0.5, -0.5, 11.2, 10.2);                                   // head
      ctx.fillStyle = c('#f6f8fa');                                                                  // the white husky mask
      Draw.ell(ctx, 1, 4, 9.6, 6.4); Draw.ell(ctx, -3.6, -1.2, 3.6, 3.4); Draw.ell(ctx, 5.6, -1.2, 3.6, 3.4);
      Draw.ell(ctx, -3.4, -5.6, 1.9, 1.1); Draw.ell(ctx, 5.4, -5.6, 1.9, 1.1);                        // white eyebrow spots
      ctx.fillStyle = c('#5c6672'); Draw.poly(ctx, [-1.6, -10.6, 3.6, -10.6, 1.9, -3.4, 0.1, -3.4]);  // dark stripe down the forehead
      // friendly eyes: soft blue, big dark pupils, shiny (no glow, no dark rings)
      ctx.fillStyle = c('#4aa8e8'); Draw.ell(ctx, -3.4, -1.2, 1.9, 2.1); Draw.ell(ctx, 5.4, -1.2, 1.9, 2.1);
      ctx.fillStyle = c('#0e1218'); Draw.ell(ctx, -3.3, -1.1, 1.25, 1.45); Draw.ell(ctx, 5.5, -1.1, 1.25, 1.45);
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -2.7, -1.9, 0.65); Draw.circ(ctx, 6.1, -1.9, 0.65); Draw.circ(ctx, -3.8, -0.5, 0.3); Draw.circ(ctx, 5, -0.5, 0.3);
      ctx.fillStyle = c('#14181e'); Draw.ell(ctx, 1, 2.6, 2.3, 1.6);                                  // nose
      ctx.fillStyle = c('#ffffff'); Draw.ell(ctx, 0.3, 2.1, 0.7, 0.4);
      // happy open mouth with his tongue out
      ctx.fillStyle = c('#3a1a20'); ctx.beginPath(); ctx.moveTo(-2.4, 5); ctx.quadraticCurveTo(1, 9.6, 4.4, 5); ctx.quadraticCurveTo(1, 6.2, -2.4, 5); ctx.fill();
      const lick = Math.sin(t * 6) * 0.35;   // a BIG pink tongue hanging out
      ctx.fillStyle = c('#ff6f8e'); Draw.ell(ctx, 1, 9 + lick, 2.4, 3.3);
      ctx.fillStyle = c('#ff9ab0'); Draw.ell(ctx, 0.4, 8.4 + lick, 1.1, 1.9);
      ctx.strokeStyle = c('#e0506e'); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(1, 7 + lick); ctx.lineTo(1, 10.6 + lick); ctx.stroke();
      ctx.fillStyle = c('#8e98a4'); for (const [x, y] of [[-4.6, 4.2], [-5.4, 5.4], [-4.4, 6.3], [6.6, 4.2], [7.4, 5.4], [6.4, 6.3]]) Draw.circ(ctx, x, y, 0.3);   // whisker dots
      ctx.strokeStyle = c('#2a3038'); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(1, 4); ctx.lineTo(1, 5.4); ctx.stroke();
      break;
    }
    case 'mj': { // a black cat with a white stripe down her face
      ctx.fillStyle = S('#3a3640', '#1a181e', '#000000', -3, -4, 14);
      Draw.poly(ctx, [-10, -1, -8, -16, -2, -8]); Draw.poly(ctx, [4, -8, 10, -16, 11, -1]);          // pointy ears
      ctx.fillStyle = c('#c87a8a'); Draw.poly(ctx, [-8.4, -4.5, -7.6, -12.5, -4, -8]); Draw.poly(ctx, [6, -8, 9.4, -12.5, 9.6, -4.5]);
      ctx.fillStyle = S('#3a3640', '#1a181e', '#000000', -3, -4, 14); Draw.ell(ctx, 0.5, -0.5, 11, 10);
      ctx.fillStyle = c('#f4f4f4'); ctx.beginPath(); ctx.moveTo(0.2, -10.4); ctx.lineTo(2.4, -10.4); ctx.lineTo(2.6, 1); ctx.lineTo(4.6, 4); ctx.lineTo(-1.6, 4); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill();   // white stripe
      ctx.fillStyle = c('#5ab8ff'); G('#2a8aff', 6); Draw.ell(ctx, -3.4, -1.5, 1.6, 1.45); Draw.ell(ctx, 6.2, -1.5, 1.6, 1.45); clearGlow(ctx);   // small blue eyes
      const blink = Math.sin(t * 1.3) > 0.97;
      ctx.fillStyle = c('#000000'); Draw.ell(ctx, -3.3, -1.5, 0.45, blink ? 0.25 : 1.3); Draw.ell(ctx, 6.3, -1.5, 0.45, blink ? 0.25 : 1.3);   // slit pupils
      ctx.fillStyle = c('#ff9aaa'); Draw.poly(ctx, [0.2, 2.6, 3, 2.6, 1.6, 4]);                         // pink nose
      ctx.strokeStyle = c('#f4f4f4'); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(1.6, 4); ctx.quadraticCurveTo(0, 6, -1, 5); ctx.moveTo(1.6, 4); ctx.quadraticCurveTo(3, 6, 4.4, 5); ctx.stroke();
      ctx.strokeStyle = 'rgba(240,240,240,0.7)'; ctx.lineWidth = 0.5;
      for (const [y, d] of [[3.5, -0.5], [5, 0], [6.5, 0.5]]) { Draw.line(ctx, -2.5, y, -12, y + d * 3); Draw.line(ctx, 5.5, y, 14, y + d * 3); }   // whiskers
      // GANGSTER: black shades with a shine, and a big gold chain
      ctx.fillStyle = c('#0c0c10'); Draw.rr(ctx, -7, -3.6, 6.6, 4.2, 1.4); ctx.fill(); Draw.rr(ctx, 3, -3.6, 6.6, 4.2, 1.4); ctx.fill(); ctx.fillRect(-1, -3, 4.5, 1.1);
      ctx.strokeStyle = c('#0c0c10'); ctx.lineWidth = 0.9; Draw.line(ctx, -7, -2.6, -10.4, -3.6); Draw.line(ctx, 9.6, -2.6, 11.6, -3.6);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-6, -3, 2.2, 0.8); ctx.fillRect(4, -3, 2.2, 0.8);
      ctx.strokeStyle = c('#f2c33a'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, 7); ctx.quadraticCurveTo(1, 15.5, 10, 7); ctx.stroke();
      ctx.strokeStyle = c('#a8780a'); ctx.lineWidth = 0.5; for (let k = 0; k < 9; k++) { const u = k / 8, x = -8 + u * 18, y = 7 + Math.sin(u * Math.PI) * 4.3; Draw.line(ctx, x - 0.6, y - 0.5, x + 0.6, y + 0.5); }
      ctx.fillStyle = c('#ffd84a'); G('#ffd84a', 6); Draw.circ(ctx, 1, 12.2, 2.3); clearGlow(ctx); ctx.fillStyle = c('#a8780a'); ctx.font = '900 2.6px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('$', 1, 13.2); ctx.textAlign = 'left';
      break;
    }
    case 'ralph': { // a brown puppy with big floppy ears that flap when he runs
      const flap = Math.sin(t * 14) * 0.35;
      ctx.fillStyle = S('#c08050', '#8a5230', '#2a1408', -3, -4, 14); Draw.ell(ctx, 0, -1, 11, 10.5);
      ctx.fillStyle = S('#7a4626', '#5a3018', '#1a0a04', 0, 0, 10);
      Draw.ell(ctx, -10, 3, 4, 8.5, 0.35 + flap); Draw.ell(ctx, 9, 3, 4, 8.5, -0.35 - flap);   // floppy ears
      ctx.fillStyle = c('#a86c40'); Draw.ell(ctx, 3, 5, 6.5, 4.8);                             // brown muzzle
      ctx.fillStyle = c('#1a0e08'); Draw.circ(ctx, -3.5, -1.5, 2.4); Draw.circ(ctx, 5, -1.5, 2.4); // big puppy eyes
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -2.8, -2.3, 0.9); Draw.circ(ctx, 5.7, -2.3, 0.9);
      ctx.fillStyle = c('#1a0e08'); Draw.ell(ctx, 4, 2.6, 2.6, 1.8);                               // nose
      ctx.fillStyle = c('#ff6a8a'); Draw.ell(ctx, 4.5, 9.5 + Math.sin(t * 12) * 0.8, 2, 3);     // tongue out (so hyper)
      break;
    }
    case 'frostwisp': { // EXCLUSIVE 50-day streak skin: the flying blue Ice Wisp from Levels 11–20
      const fl = Math.sin(t * 10) * 1.6;
      setGlow(ctx, '#3ab0ff', 14);
      ctx.fillStyle = flash ? '#fff' : lin(ctx, 0, -14, 0, 11, ['#ffffff', '#7ad8ff', 'rgba(30,90,180,0.35)']);
      ctx.beginPath(); ctx.moveTo(-11, 5);
      ctx.quadraticCurveTo(-14, -7, -3, -15 + fl); ctx.quadraticCurveTo(1, -8, 6, -14 - fl);
      ctx.quadraticCurveTo(15, -4, 11, 6); ctx.quadraticCurveTo(0, 13, -11, 5); ctx.fill();
      clearGlow(ctx);
      ctx.fillStyle = c('#0a1a30'); Draw.ell(ctx, -3, -1, 2.3, 3.2); Draw.ell(ctx, 4, -1, 2.3, 3.2);
      ctx.fillStyle = '#ffffff'; Draw.circ(ctx, -2.5, -1.8, 0.8); Draw.circ(ctx, 4.5, -1.8, 0.8);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';   // little snow sparkles
      for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; Draw.circ(ctx, Math.cos(a) * 13, -4 + Math.sin(a * 1.3) * 7, 0.9); }
      break;
    }
    case 'emma': { // a wild, scruffy 2-year-old pup: wiry tan-and-gray fur, dark floppy ears, a gray-white beard and a red collar
      const flap = Math.sin(t * 6) * 0.12;
      ctx.fillStyle = c('#c8202a'); Draw.rr(ctx, -9, 8.5, 19, 3.2, 1.4); ctx.fill();                 // red collar
      ctx.fillStyle = S('#c8a878', '#9a7a50', '#2a1a0a', -3, -4, 14); Draw.ell(ctx, 0, -1, 11, 10.5);  // wiry tan head
      ctx.fillStyle = c('#8a8478'); Draw.ell(ctx, -4, -6, 4, 2.6, -0.4); Draw.ell(ctx, 5, -6.5, 3.2, 2.2, 0.3); Draw.ell(ctx, -7, 1, 2.6, 3.4);   // gray brindle patches
      ctx.fillStyle = c('#a8885c');                                                                   // scruffy tufts on top of her head
      Draw.poly(ctx, [-7.5, -7.5, -6.6, -11, -4, -9]); Draw.poly(ctx, [-4.5, -9.4, -2.6, -12, -0.5, -10]); Draw.poly(ctx, [-0.5, -10.2, 1.6, -12.4, 3.2, -10]); Draw.poly(ctx, [3, -9.8, 5.6, -11.6, 6.8, -8.6]);
      ctx.fillStyle = S('#4a2e1a', '#2e1a0c', '#0a0402', 0, 0, 10);
      Draw.ell(ctx, -10, 1, 3.8, 7.5, 0.4 + flap); Draw.ell(ctx, 9.5, 1, 3.8, 7.5, -0.4 - flap);     // dark brown floppy ears
      ctx.fillStyle = S('#f0f0ec', '#c8c8c4', '#6a6a68', 3, 3, 9);                                      // shaggy gray-white beard
      Draw.poly(ctx, [-4, 2, -3.5, 7, -2.5, 10.5, -1, 8.5, 0.5, 12, 2, 9.5, 3.5, 12.5, 5, 9.5, 6.5, 12, 8, 9, 9.5, 10.5, 10, 6, 9.5, 2, 5, 0, 0, 0.5]);
      ctx.fillStyle = c('#1a0e08'); Draw.circ(ctx, -3.5, -2, 2.3); Draw.circ(ctx, 5, -2, 2.3);        // big bright puppy eyes
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -2.8, -2.8, 0.9); Draw.circ(ctx, 5.7, -2.8, 0.9); Draw.circ(ctx, -4.1, -1.3, 0.4); Draw.circ(ctx, 4.4, -1.3, 0.4);
      ctx.strokeStyle = c('#d8c098'); ctx.lineWidth = 0.7; Draw.line(ctx, -5.4, -5.2, -2, -5); Draw.line(ctx, 3.4, -5, 6.6, -5.2);   // soft tan eyebrows
      ctx.fillStyle = c('#0a0604'); Draw.ell(ctx, 5, 2.2, 2.6, 1.9);                                  // big black nose
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, 4.2, 1.6, 0.5);
      break;
    }
    case 'rosie': { // a golden retriever with soft feathery ears
      ctx.fillStyle = S('#f0c060', '#d09a3a', '#4a2a08', -3, -4, 14); Draw.ell(ctx, 0, -1, 11, 10.5);
      ctx.fillStyle = S('#e0a84a', '#b47a26', '#3a1e04', 0, 0, 10);
      Draw.ell(ctx, -10.5, 2, 4.5, 8, 0.25); Draw.ell(ctx, 9.5, 2, 4.5, 8, -0.25);              // soft ears
      ctx.fillStyle = c('#f8dca0'); Draw.ell(ctx, 3, 5, 6.5, 5);                                 // muzzle
      ctx.fillStyle = c('#1a0e08'); Draw.circ(ctx, -3.5, -2, 2); Draw.circ(ctx, 5, -2, 2);       // kind eyes
      ctx.fillStyle = c('#ffffff'); Draw.circ(ctx, -2.9, -2.7, 0.7); Draw.circ(ctx, 5.6, -2.7, 0.7);
      ctx.fillStyle = c('#1a0e08'); Draw.ell(ctx, 4, 2.4, 2.6, 1.8);                              // nose
      ctx.strokeStyle = c('#1a0e08'); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(4, 5.5, 3.2, 0.3, Math.PI - 0.3); ctx.stroke(); // happy smile
      const chomp = Math.sin(t * 3) > 0.7;
      if (chomp) { ctx.fillStyle = c('#7a1a1a'); Draw.ell(ctx, 4, 8, 3.2, 1.8); }
      break;
    }
    case 'gravy': {
      ctx.fillStyle = S('#f8f4ec', '#d8d0c0', '#6a6050', 0, 2, 13); Draw.ell(ctx, 0, 3, 12, 8);
      ctx.fillStyle = c('#f0ece0'); Draw.poly(ctx, [9, 0, 16, -3, 11, 4]);
      ctx.fillStyle = flash ? W : lin(ctx, 0, -6, 0, 2, ['#a8723a', '#5a3410']); Draw.ell(ctx, 0, -2, 10, 4);
      ctx.fillStyle = c('#7a4a1a'); for (const [dx, l] of [[-7, 6], [-1, 9], [6, 5]]) { Draw.rr(ctx, dx, 4, 2.4, l + Math.sin(t * 3 + dx) * 1.5, 1.2); ctx.fill(); }
      ctx.strokeStyle = c('#d8d0c0'); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(-12, 3, 4, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = c('#2a1404'); Draw.circ(ctx, -3, -3, 1.8); Draw.circ(ctx, 4, -3, 1.8);
      ctx.fillStyle = c('#ffe060'); G('#ff9a00', 8); Draw.circ(ctx, -3, -3, 0.7); Draw.circ(ctx, 4, -3, 0.7); clearGlow(ctx);
      break;
    }
  }
  ctx.restore();
}
