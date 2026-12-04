// SKULL RUN SKINS: skins from the game "Skull Run" by eliascapital, used with permission.
// You get them with the Extra Special Code (made together with the Skull Run team) on the home screen.
// The drawing code is a translation of Skull Run's skins.gd, skull_art.gd and pixel_skins.gd.
// In this game the skull is drawn centred on (0,0), facing right, with a head radius of SR_R.

const SR_R = 11;
const SR_LOOK = 0.6;   // looking to the right

// colours are [r, g, b, a] from 0 to 1, like Godot's Color
const SRC = {
  hex(h) { const n = parseInt(h, 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1]; },
  light(c, a) { return [c[0] + (1 - c[0]) * a, c[1] + (1 - c[1]) * a, c[2] + (1 - c[2]) * a, c[3]]; },
  dark(c, a) { return [c[0] * (1 - a), c[1] * (1 - a), c[2] * (1 - a), c[3]]; },
  lerp(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); },
  alpha(c, a) { return [c[0], c[1], c[2], a]; },
  css(c) { return `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${c[3]})`; },
  hsv(h, s, v) {
    const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][((i % 6) + 6) % 6].concat(1);
  },
};
const H = (h) => SRC.hex(h);

// rarity id -> [name, colour, spinner weight]
const SR_RARITY = {
  common: ['Common', '#9bd35a', 30], uncommon: ['Uncommon', '#ff4040', 18], rare: ['Rare', '#5470ff', 9],
  epic: ['Epic', '#e04ce8', 3.5], legendary: ['Legendary', '#ffb31a', 0.8],
};

// [id, name, rarity, bone, eye, hat, fx, pixel art, perk, stats]
const SR_LIST = [
  ['classic', 'Classic', 'common', 'ece4d0', 'e63946', '', '', '', 'Runs a little faster', { speed: 1.04 }],
  ['party', 'Party', 'common', 'ece4d0', 'ff5fa2', 'party', '', '', 'Bouncier mushrooms', { pad: 1.1 }],
  ['frosty', 'Frosty', 'common', 'c4e8ff', '2ec4ff', 'beanie', '', '', 'Crumbling stones fall slower', { crumbleSlow: 1.4 }],
  ['pumpkin', 'Pumpkin', 'common', 'ff8c2a', 'ffe14d', 'stem', '', '', 'Glows: sees farther in the dark', { light: 1.3 }],
  ['witchy', 'Witchy', 'uncommon', '94d46c', 'c77dff', 'witch', '', '', 'Wisp Bolt recharges faster', { boltCd: 0.8 }],
  ['devil', 'Little Devil', 'uncommon', 'ee5a4c', 'ffd166', 'horns', '', '', '+20% damage', { dmg: 1.2 }],
  ['angel', 'Angel', 'uncommon', 'ffffff', '6ec8ff', 'halo', '', '', 'Floaty: falls slowly', { floaty: 0.6 }],
  ['ghost', 'Ghost', 'rare', 'dce9ff', '5ef2c2', '', 'ghost', '', 'Monsters cannot hurt you while you dash', { dashSafe: 1 }],
  ['fancy', 'Fancy', 'rare', 'ece4d0', '5ef2c2', 'tophat', '', '', 'Shard magnet', { magnet: 2 }],
  ['king', 'Golden King', 'epic', 'ffd166', 'e63946', 'crown', '', '', '+30% damage and longer slashes', { dmg: 1.3, reach: 1.15 }],
  ['rainbow', 'Rainbow', 'legendary', 'ffffff', 'ffffff', '', 'rainbow', '', 'Runs faster and jumps higher', { speed: 1.1, jump: 1.05 }],
  ['turkey', 'Turkey', 'common', 'b08860', 'ffe14d', 'turkey', '', '', 'Bounce mushrooms launch you higher', { pad: 1.15 }],
  ['pilgrim', 'Pilgrim', 'uncommon', 'ece4d0', 'ff8c2a', 'pilgrim', '', '', 'Falling hazards wait longer', { dropDelay: 1.6 }],
  ['pie', 'Pumpkin Pie', 'uncommon', 'ffd9a0', 'e63946', 'pie', '', '', 'Shard magnet', { magnet: 1.8 }],
  ['santa', 'Santa', 'uncommon', 'ece4d0', '2ec4ff', 'santa', '', '', 'Survives one monster hit per checkpoint', { shield: 1 }],
  ['reindeer', 'Reindeer', 'rare', 'c89a6a', 'ffe14d', 'antlers', '', '', 'Shiny nose: sees much farther in the dark', { light: 1.6 }],
  ['snowman', 'Snowman', 'rare', 'ffffff', '6ec8ff', 'snowman', '', '', 'Crumbling stones fall much slower', { crumbleSlow: 1.6 }],
  ['peasant', 'Peasant', 'common', 'ece4d0', '8a5a2a', '', '', 'peasant', 'Jump a moment after running off an edge', { coyote: 1.6 }],
  ['royal_king', 'Royal King', 'common', 'ece4d0', '1e9bff', '', '', 'royal_king', '+15% damage', { dmg: 1.15 }],
  ['executioner', 'Executioner', 'common', 'ece4d0', 'ff2a2a', '', '', 'executioner', 'Much longer slash reach', { reach: 1.25 }],
  ['knight', 'Knight', 'uncommon', 'ece4d0', '1e9bff', '', '', 'knight', 'Helmet: survives one monster hit per checkpoint', { shield: 1 }],
  ['ogre', 'Ogre', 'uncommon', '9ed860', 'f07a8a', '', '', 'ogre', '+30% damage', { dmg: 1.3 }],
  ['archer', 'Archer', 'uncommon', 'ece4d0', '1e9bff', '', '', 'archer', 'Wisp Bolt recharges much faster', { boltCd: 0.7 }],
  ['wizard', 'Wizard', 'rare', 'ece4d0', '2aa860', '', '', 'wizard', 'Wisp Bolt fires two bolts', { doubleBolt: 1 }],
  ['dark_knight', 'Dark Knight', 'rare', 'ece4d0', 'f07a80', '', '', 'dark_knight', '+25% damage and a shield', { dmg: 1.25, shield: 1 }],
  ['jester', 'Jester', 'epic', 'ece4d0', '8cd0ff', '', '', 'jester', 'TRIPLE jump', { airJumps: 1 }],
  ['dragon', 'Dragon', 'legendary', '7ed890', 'ff2a2a', '', '', 'dragon', 'Dragon fire: Wisp Bolt fires two bolts and recharges super fast', { doubleBolt: 1, boltCd: 0.5 }],
  ['baby_bones', 'Baby Bones', 'common', 'f2e47e', 'e8202a', '', '', 'baby', 'Floaty: falls a bit slower', { floaty: 0.7 }],
  ['little_sis', 'Little Sis', 'common', 'f2e47e', 'e8202a', '', '', 'sis', 'Runs a bit faster', { speed: 1.06 }],
  ['spiky_bro', 'Cool Bro', 'uncommon', 'f2e47e', 'e8202a', '', '', 'bro', 'Longer dashes', { dash: 1.2 }],
  ['beehive_mom', 'Curly Mom', 'rare', 'f2e47e', 'e8202a', '', '', 'mom', 'Big shard magnet', { magnet: 2.2 }],
  ['couch_dad', 'Couch Dad', 'epic', 'f2e47e', 'e8202a', '', '', 'dad', 'Chasers are slower behind you', { chaseSlow: 0.12 }],
  ['sprinkles', 'Sprinkles', 'legendary', 'e88090', 'f2a0b0', '', '', 'donut', 'Rolls fast: runs faster and TRIPLE jumps', { speed: 1.12, airJumps: 1 }],
];
const SR_SKINS = {};
for (const [id, name, rarity, bone, eye, hat, fx, art, perk, stats] of SR_LIST) {
  SR_SKINS['sr_' + id] = { id: 'sr_' + id, name, rarity, bone: H(bone), eye: H(eye), hat, fx, art };
  HEADS.push({ id: 'sr_' + id, set: 'skullrun', name, price: 0, rarity, accent: '#' + bone, perk: `${perk}. (From Skull Run)`, stats });
}
function srSkin(id) { return SR_SKINS[id] || null; }

// ---------------------------------------------------------------------
//  Drawing the normal skulls (skull_art.gd + skins.gd)
// ---------------------------------------------------------------------
function srBone(s, t) { return s.fx === 'rainbow' ? SRC.hsv((t * 0.25) % 1, 0.42, 1) : s.bone; }
function srEye(s, t) {
  let e = s.eye;
  if (s.fx === 'rainbow') e = SRC.hsv((t * 0.25 + 0.5) % 1, 0.7, 1);
  return SRC.lerp(e, [1, 1, 1, 1], 0.25 + 0.15 * Math.sin(t * 6));
}

function drawSkullrun(ctx, id, t, flash) {
  const s = srSkin(id);
  if (!s) return;
  const r = SR_R, look = SR_LOOK;
  const F = flash ? () => '#ffffff' : SRC.css;
  if (s.art) { srDrawPixel(ctx, s, r, t, flash); return; }
  const bone = srBone(s, t), eye = srEye(s, t);
  if (s.fx === 'ghost' && !flash) srGhostWisps(ctx, r, bone, t, look);
  srHatBack(ctx, r, s.hat, t, F);
  srSkull(ctx, r, bone, eye, look, F);
  srHat(ctx, r, s.hat, t, look, F);
}

const srCirc = (ctx, x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const srRect = (ctx, x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const srPoly = (ctx, pts, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); ctx.fill(); };
const srLine = (ctx, x1, y1, x2, y2, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };

function srSkull(ctx, r, bone, eye, look, F) {
  const dark = F(H('0b0a10')), shadeC = SRC.dark(bone, 0.25);
  srRect(ctx, -r * 0.62, r * 0.2, r * 1.24, r * 0.72, F(shadeC));
  srRect(ctx, -r * 0.56, r * 0.2, r * 1.12, r * 0.66, F(bone));
  srCirc(ctx, 0, -r * 0.12, r * 1.02, F(shadeC));
  srCirc(ctx, 0, -r * 0.15, r, F(bone));
  srCirc(ctx, -r * 0.35 + look * r * 0.1, -r * 0.55, r * 0.22, F(SRC.light(bone, 0.35)));
  const ex = look * r * 0.14;
  for (const side of [-1, 1]) {
    const px = side * r * 0.4 + ex, py = r * 0.08;
    srCirc(ctx, px, py, r * 0.29, dark);
    srCirc(ctx, px + look * r * 0.06, py + r * 0.02, r * 0.11, F(eye));
  }
  const nx = ex * 0.6, ny = r * 0.42;
  srPoly(ctx, [[nx, ny - r * 0.14], [nx + r * 0.1, ny + r * 0.08], [nx - r * 0.1, ny + r * 0.08]], dark);
  ctx.lineCap = 'butt';
  for (let i = 0; i < 3; i++) { const tx = (i - 1) * r * 0.28 + ex * 0.4; srLine(ctx, tx, r * 0.6, tx, r * 0.86, dark, Math.max(0.6, r * 0.07)); }
}

function srGhostWisps(ctx, r, bone, t, look) {
  srCirc(ctx, 0, -r * 0.1, r * 1.6, SRC.css(SRC.alpha(bone, 0.10)));
  srCirc(ctx, 0, -r * 0.1, r * 1.3, SRC.css(SRC.alpha(bone, 0.12)));
  const back = look > 0.05 ? -1 : 1;
  for (let i = 0; i < 4; i++) {
    const k = i + 1;
    srCirc(ctx, back * r * (0.7 + k * 0.42), r * (0.1 + Math.sin(t * 5 + k) * 0.18), r * (0.5 - k * 0.09), SRC.css(SRC.alpha(bone, 0.42 - k * 0.08)));
  }
}

function srHatBack(ctx, r, hat, t, F) {
  if (hat !== 'turkey') return;
  const cols = ['c0392b', 'ff8c2a', 'ffd166', 'ff8c2a', 'c0392b'];
  const bx = 0, by = -r * 0.1;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * 0.5 + (i - 2) * 0.42 + Math.sin(t * 2) * 0.03;
    const dx = Math.cos(a), dy = Math.sin(a), sx = -dy, sy = dx;
    const tx = bx + dx * r * 1.75, ty = by + dy * r * 1.75;
    srPoly(ctx, [[bx + sx * r * 0.22, by + sy * r * 0.22], [tx + sx * r * 0.26, ty + sy * r * 0.26], [tx + dx * r * 0.18, ty + dy * r * 0.18],
      [tx - sx * r * 0.26, ty - sy * r * 0.26], [bx - sx * r * 0.22, by - sy * r * 0.22]], F(H(cols[i])));
    srCirc(ctx, tx - dx * r * 0.1, ty - dy * r * 0.1, r * 0.1, F(H('3a2a1a')));
  }
}

function srEllipsePts(cx, cy, rx, ry, n) { const p = []; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
function srDomePts(cx, cy, rx, ry, n) { const p = []; for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }

function srHat(ctx, r, hat, t, look, F) {
  if (!hat) return;
  const x = look * r * 0.06, by = -r * 0.8, c = (h) => F(H(h));
  switch (hat) {
    case 'party':
      srPoly(ctx, [[x - r * 0.5, by + r * 0.05], [x + r * 0.45, by + r * 0.05], [x + r * 0.15, by - r * 1.3]], c('ff5fa2'));
      srPoly(ctx, [[x - r * 0.5, by + r * 0.05], [x - r * 0.08, by + r * 0.05], [x + r * 0.15, by - r * 1.3]], c('ff8cc0'));
      srCirc(ctx, x - r * 0.12, by - r * 0.35, r * 0.09, c('ffd166'));
      srCirc(ctx, x + r * 0.15, by - r * 0.6, r * 0.09, c('5ef2c2'));
      srCirc(ctx, x + r * 0.15, by - r * 1.3, r * 0.17, c('ffd166'));
      break;
    case 'crown': {
      const gold = H('ffc43d'), y = by - r * 0.05;
      srPoly(ctx, [[x - r * 0.62, y + r * 0.1], [x - r * 0.62, y - r * 0.8], [x - r * 0.3, y - r * 0.38], [x, y - r * 0.92],
        [x + r * 0.3, y - r * 0.38], [x + r * 0.62, y - r * 0.8], [x + r * 0.62, y + r * 0.1]], F(gold));
      srRect(ctx, x - r * 0.62, y - r * 0.12, r * 1.24, r * 0.22, F(SRC.dark(gold, 0.2)));
      srCirc(ctx, x, y - r * 0.01, r * 0.1, c('e63946'));
      srCirc(ctx, x - r * 0.36, y - r * 0.01, r * 0.08, c('2ec4ff'));
      srCirc(ctx, x + r * 0.36, y - r * 0.01, r * 0.08, c('7cff6b'));
      break;
    }
    case 'tophat':
      srRect(ctx, x - r * 0.85, by - r * 0.1, r * 1.7, r * 0.2, c('1d1a26'));
      srRect(ctx, x - r * 0.5, by - r * 1.15, r * 1.0, r * 1.1, c('1d1a26'));
      srRect(ctx, x - r * 0.5, by - r * 0.38, r * 1.0, r * 0.2, c('e63946'));
      srRect(ctx, x - r * 0.42, by - r * 1.1, r * 0.14, r * 0.6, F([1, 1, 1, 0.12]));
      break;
    case 'witch': {
      const hc = H('3b2160');
      srPoly(ctx, srEllipsePts(x, by, r * 1.05, r * 0.2, 12), F(SRC.dark(hc, 0.2)));
      srPoly(ctx, [[x - r * 0.55, by], [x + r * 0.55, by], [x + r * 0.35, by - r * 0.9], [x + r * 0.95, by - r * 1.45], [x + r * 0.05, by - r * 1.0]], F(hc));
      srPoly(ctx, [[x - r * 0.46, by - r * 0.15], [x + r * 0.52, by - r * 0.15], [x + r * 0.48, by - r * 0.3], [x - r * 0.37, by - r * 0.3]], c('7cff6b'));
      break;
    }
    case 'horns':
      for (const s of [-1, 1]) srPoly(ctx, [[x + s * r * 0.62, by + r * 0.25], [x + s * r * 0.28, by + r * 0.02], [x + s * r * 0.58, by - r * 0.4],
        [x + s * r * 0.95, by - r * 0.85], [x + s * r * 0.82, by - r * 0.28]], c('5a0e18'));
      break;
    case 'halo': {
      const hy = by - r * 0.6 + Math.sin(t * 3) * r * 0.08;
      ctx.beginPath(); ctx.ellipse(x, hy, r * 0.72, r * 0.2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = F(SRC.alpha(H('ffe08a'), 0.3)); ctx.lineWidth = Math.max(1, r * 0.32); ctx.stroke();
      ctx.strokeStyle = c('ffe08a'); ctx.lineWidth = Math.max(0.8, r * 0.14); ctx.stroke();
      break;
    }
    case 'beanie':
      srPoly(ctx, srDomePts(x, by + r * 0.1, r * 0.84, r * 0.78, 12), c('3a7bd5'));
      srRect(ctx, x - r * 0.88, by - r * 0.05, r * 1.76, r * 0.3, c('e8f4ff'));
      srCirc(ctx, x, by - r * 0.72, r * 0.24, c('e8f4ff'));
      break;
    case 'turkey': {
      const nx = x + look * r * 0.08, ny = r * 0.42, s = 1;
      srPoly(ctx, [[nx - s * r * 0.14, ny - r * 0.14], [nx + s * r * 0.34, ny + r * 0.02], [nx - s * r * 0.14, ny + r * 0.12]], c('ffb020'));
      srPoly(ctx, [[nx, ny + r * 0.08], [nx + s * r * 0.12, ny + r * 0.12], [nx + s * r * 0.06, ny + r * 0.5], [nx - s * r * 0.04, ny + r * 0.44]], c('e63946'));
      break;
    }
    case 'pilgrim':
      srRect(ctx, x - r * 0.95, by - r * 0.08, r * 1.9, r * 0.18, c('1d1a26'));
      srPoly(ctx, [[x - r * 0.58, by], [x + r * 0.58, by], [x + r * 0.46, by - r * 1.05], [x - r * 0.46, by - r * 1.05]], c('1d1a26'));
      srRect(ctx, x - r * 0.56, by - r * 0.34, r * 1.12, r * 0.22, c('4a3a2a'));
      srRect(ctx, x - r * 0.17, by - r * 0.4, r * 0.34, r * 0.34, c('ffd166'));
      srRect(ctx, x - r * 0.08, by - r * 0.31, r * 0.16, r * 0.16, c('4a3a2a'));
      break;
    case 'pie': {
      const y = by - r * 0.05;
      srPoly(ctx, [[x - r * 0.75, y + r * 0.08], [x + r * 0.75, y + r * 0.08], [x + r * 0.75, y - r * 0.32], [x - r * 0.75, y - r * 0.12]], c('ff8c2a'));
      srRect(ctx, x - r * 0.8, y - r * 0.02, r * 1.6, r * 0.2, c('c98a4a'));
      srPoly(ctx, [[x + r * 0.6, y + r * 0.08], [x + r * 0.86, y + r * 0.08], [x + r * 0.86, y - r * 0.4], [x + r * 0.6, y - r * 0.36]], c('c98a4a'));
      srCirc(ctx, x - r * 0.05, y - r * 0.38, r * 0.24, c('fff8ec'));
      srCirc(ctx, x + r * 0.12, y - r * 0.5, r * 0.16, c('fff8ec'));
      break;
    }
    case 'santa': {
      const s = 1, tx = x + s * r * 1.0, ty = by - r * 0.45 + Math.sin(t * 3) * r * 0.05;
      srPoly(ctx, [[x - s * r * 0.7, by + r * 0.05], [x + s * r * 0.7, by + r * 0.05], [x + s * r * 0.55, by - r * 0.55], [tx, ty], [x + s * r * 0.2, by - r * 1.05]], c('e0303a'));
      srRect(ctx, x - r * 0.82, by - r * 0.1, r * 1.64, r * 0.3, c('ffffff'));
      srCirc(ctx, tx, ty, r * 0.2, c('ffffff'));
      for (let i = 0; i < 5; i++) srCirc(ctx, x + (i - 2) * r * 0.28, r * (0.86 - Math.abs(i - 2) * 0.12), r * 0.22, c('ffffff'));
      break;
    }
    case 'antlers': {
      const w = Math.max(0.8, r * 0.13), br = c('7a4e2a');
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        const bx = x + s * r * 0.4, byy = by + r * 0.05, tx = bx + s * r * 0.45, ty = byy - r * 0.95;
        const L = (k) => [bx + (tx - bx) * k, byy + (ty - byy) * k];
        srLine(ctx, bx, byy, tx, ty, br, w);
        const a = L(0.45), b = L(0.7);
        srLine(ctx, a[0], a[1], a[0] + s * r * 0.4, a[1] - r * 0.2, br, w);
        srLine(ctx, b[0], b[1], b[0] - s * r * 0.15, b[1] - r * 0.35, br, w);
      }
      const nx = x + look * r * 0.08, ny = r * 0.38;
      srCirc(ctx, nx, ny, r * 0.3, F([1, 0.2, 0.2, 0.25 + 0.15 * Math.sin(t * 4)]));
      srCirc(ctx, nx, ny, r * 0.17, c('ff2a2a'));
      srCirc(ctx, nx - r * 0.05, ny - r * 0.05, r * 0.06, F([1, 1, 1, 0.8]));
      break;
    }
    case 'snowman': {
      srRect(ctx, x - r * 0.75, by - r * 0.08, r * 1.5, r * 0.16, c('1d1a26'));
      srRect(ctx, x - r * 0.44, by - r * 0.85, r * 0.88, r * 0.8, c('1d1a26'));
      srRect(ctx, x - r * 0.44, by - r * 0.28, r * 0.88, r * 0.16, c('2e9e4a'));
      const nx = x + look * r * 0.08, ny = r * 0.4, s = 1;
      srPoly(ctx, [[nx, ny - r * 0.1], [nx + s * r * 0.55, ny + r * 0.02], [nx, ny + r * 0.1]], c('ff8c2a'));
      const red = H('e0303a');
      srRect(ctx, -r * 0.7, r * 0.78, r * 1.4, r * 0.2, F(red));
      srRect(ctx, -s * r * 0.45 - r * 0.12, r * 0.82, r * 0.24, r * 0.3, F(SRC.dark(red, 0.15)));
      break;
    }
    case 'stem': {
      const top = -r * 1.15;
      srRect(ctx, x - r * 0.1, top - r * 0.38, r * 0.22, r * 0.45, c('5a3a1a'));
      srPoly(ctx, [[x + r * 0.1, top - r * 0.12], [x + r * 0.62, top - r * 0.46], [x + r * 0.5, top + r * 0.02]], c('4caf3a'));
      break;
    }
  }
}

// ---------------------------------------------------------------------
//  The pixel-art pack skins (pixel_skins.gd). Each is painted once on a
//  little grid, then kept as a tiny picture.
// ---------------------------------------------------------------------
const SR_GRID = 8;
const SR_DARK = H('0b0a10');
const SR_GOLD = H('ffd35a');

class SRCanvas {
  constructor() { this.cells = new Map(); }
  key(x, y) { return x + ',' + y; }
  put(x, y, col) { this.cells.set(this.key(x, y), [x, y, col]); }
  has(x, y) { return this.cells.has(this.key(x, y)); }
  get(x, y) { const c = this.cells.get(this.key(x, y)); return c ? c[2] : [0, 0, 0, 0]; }
  static noise(x, y) {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h >>> 7) & 1023) / 1023;
  }
  lit(col, nx, ny, x, y, rough = 0) {
    const l2 = Math.min(nx * nx + ny * ny, 1), nz = Math.sqrt(Math.max(0, 1 - l2));
    const d = nx * -0.5 + ny * -0.68 + nz * 0.54;
    let out = d > 0.9 ? SRC.light(col, 0.3) : d > 0.7 ? SRC.light(col, 0.13) : d > 0.12 ? col : d > -0.22 ? SRC.dark(col, 0.2) : SRC.dark(col, 0.36);
    if (rough > 0) {
      const h = SRCanvas.noise(x, y);
      if (h < rough * 0.5) out = SRC.dark(out, 0.08);
      else if (h > 1 - rough * 0.3) out = SRC.light(out, 0.07);
    }
    return out;
  }
  ellipse(cx, cy, rx, ry, col, shade = true, rough = 0, yMax = 999, yMin = -999) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      if (y > yMax || y < yMin) continue;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) this.put(x, y, shade ? this.lit(col, nx, ny, x, y, rough) : col);
      }
    }
  }
  box(x0, y0, x1, y1, col, shade = true, rough = 0) {
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5, hw = (x1 - x0) * 0.5 + 0.5, hh = (y1 - y0) * 0.5 + 0.5;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      this.put(x, y, shade ? this.lit(col, (x - cx) / hw * 0.85, (y - cy) / hh * 0.85, x, y, rough) : col);
    }
  }
  poly(pts, col, shade = true, rough = 0) {
    let lx = Infinity, ly = Infinity, hx = -Infinity, hy = -Infinity;
    for (const [px, py] of pts) { lx = Math.min(lx, px); ly = Math.min(ly, py); hx = Math.max(hx, px); hy = Math.max(hy, py); }
    const mx = (lx + hx) * 0.5, my = (ly + hy) * 0.5, hw = Math.max(0.5, (hx - lx) * 0.5), hh = Math.max(0.5, (hy - ly) * 0.5);
    for (let y = Math.floor(ly); y <= Math.ceil(hy); y++) for (let x = Math.floor(lx); x <= Math.ceil(hx); x++) {
      if (srInPoly(x, y, pts)) this.put(x, y, shade ? this.lit(col, (x - mx) / hw * 0.9, (y - my) / hh * 0.9, x, y, rough) : col);
    }
  }
  line(pts, col) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let k = 0; k <= n; k++) this.put(srRound(ax + (bx - ax) * k / n), srRound(ay + (by - ay) * k / n), col);
    }
  }
  darken(x, y, a) { if (this.has(x, y)) this.put(x, y, SRC.dark(this.get(x, y), a)); }
  outline() {
    const add = new Map();
    for (const [, [x, y, col]] of this.cells) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = this.key(x + dx, y + dy);
        if (!this.cells.has(k) && !add.has(k)) add.set(k, [x + dx, y + dy, SRC.lerp(SR_DARK, SRC.dark(col, 0.6), 0.3)]);
      }
    }
    for (const [k, v] of add) this.cells.set(k, v);
  }
}
const srRound = (v) => (v < 0 ? -Math.round(-v) : Math.round(v));   // rounds halves away from zero, like Godot
const srPosmod = (a, b) => ((a % b) + b) % b;
function srInPoly(x, y, pts) {   // is the point inside (or on the edge of) the polygon?
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    // on an edge counts as inside
    const cross = (x - xi) * (yj - yi) - (y - yi) * (xj - xi);
    if (Math.abs(cross) < 1e-9 && x >= Math.min(xi, xj) && x <= Math.max(xi, xj) && y >= Math.min(yi, yj) && y <= Math.max(yi, yj)) return true;
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const srFlip = (pts, m) => pts.map(([x, y]) => [x * m, y]);

function srSkullPx(cv, bone, rough = 0.3) {
  cv.box(-4, 2, 4, 7, SRC.dark(bone, 0.05), true, rough);
  cv.ellipse(0, -1.5, 8, 8, bone, true, rough);
}
function srFacePx(cv, eye, step, style = 'iris', socket = 2.4, bone = [1, 1, 1, 1]) {
  for (const side of [-1, 1]) {
    const sx = side * 3 + step;
    if (style === 'big') {
      cv.ellipse(sx, 0, 3.1, 3.1, SRC.dark(bone, 0.3), false);
      cv.ellipse(sx, 0, 2.6, 2.6, H('fbfaf4'), true);
      cv.put(sx + step, 0, eye);
      continue;
    }
    cv.ellipse(sx, 1, socket, socket * 0.95, SR_DARK, false);
    cv.put(sx - 1, -1 + (socket < 2.6 ? 1 : 0), H('221a2a'));
    if (style === 'veins') {
      cv.box(sx - 1, 0, sx + 1, 2, H('f6f2ea'), false);
      cv.put(sx - 1, 0, H('f2c4c0'));
      cv.put(sx + 1, 2, H('f2c4c0'));
      cv.put(sx + 1, 0, H('e88c8c'));
      cv.put(sx, 1, eye);
    } else {
      cv.box(sx - 1, 0, sx + 1, 2, eye, false);
      for (const [dx, dy] of [[1, -1], [-1, 1], [1, 1]]) cv.put(sx + dx, 1 + dy, SRC.dark(eye, 0.5));
      cv.put(sx, 1, SRC.light(eye, 0.35));
      cv.put(sx - 1, 0, [1, 1, 1, 0.9]);
    }
  }
  cv.put(step, 3, SR_DARK);
  for (let x = -1; x < 2; x++) cv.put(step + x, 4, SR_DARK);
  for (const x of [-2, 0, 2]) { cv.put(x, 5, SR_DARK); cv.put(x, 6, SR_DARK); }
}

const SR_PAINT = {
  peasant(cv, bone, eye, step, face) {
    srSkullPx(cv, bone, 0.45);
    const straw = H('b07a40');
    cv.ellipse(0, -8.5, 5.5, 3.2, SRC.light(straw, 0.1), true, 0.5);
    cv.box(-8, -7, 8, -5, straw, true);
    for (let x = -8; x < 9; x += 2) for (let y = -7; y < -4; y++) cv.darken(x, y, 0.3);
    for (let x = -6; x < 7; x++) cv.put(x, -4, SRC.dark(bone, 0.35));
    srFacePx(cv, eye, step);
    for (const side of [-1, 1]) for (let x = -1; x < 2; x++) cv.put(side * 3 + step + x, 4, H('d6c97a'));
    for (const [x, y] of [[-6, 1], [6, 0], [5, 4], [-5, -2]]) cv.put(x, y, H('6fd08a'));
    const s = face;
    cv.line([[s * 2, 6], [s * 9, 8]], H('6a4a2a'));
    for (const [x, y] of [[10, 8], [11, 7], [11, 9], [12, 8], [12, 6]]) cv.put(x * s, y, H('ffd040'));
  },
  knight(cv, bone, eye, step) {
    srSkullPx(cv, bone);
    const steel = H('9aa0ad');
    cv.ellipse(0, -1.5, 8.8, 8.8, steel, true, 0.15, -3);
    cv.box(-9, -3, -7, 3, steel, true, 0.15);
    cv.box(7, -3, 9, 3, steel, true, 0.15);
    for (let x = -5; x < 6; x++) for (let y = -7; y < -3; y++) cv.put(x, y, srPosmod(x, 2) === 0 ? SRC.dark(H('eef0f4'), 0.06 * (y + 7)) : H('4e5462'));
    for (let x = -8; x < 9; x++) cv.put(x, -3, SRC.dark(steel, 0.25));
    for (const x of [-6, -3, 0, 3, 6]) cv.put(x, -3, SR_DARK);
    const red = H('e0242a');
    cv.box(0, -12, 0, -10, SRC.dark(red, 0.2), false);
    cv.ellipse(0, -14, 2.8, 1.8, red, true);
    for (const [x, y] of [[-3, -15], [3, -15], [-2, -16], [1, -16], [-4, -13], [4, -13]]) cv.put(x, y, SRC.light(red, 0.1));
    srFacePx(cv, eye, step);
  },
  wizard(cv, bone, eye, step, face) {
    srSkullPx(cv, bone);
    const m = face >= 0 ? 1 : -1, blue = H('1f3fbf');
    cv.poly(srFlip([[-8, -6], [8, -6], [6.5, -10], [2, -14], [-3, -15.5], [-7.5, -13.5], [-10, -10], [-10.5, -7], [-8.5, -9]], m), blue, true, 0.1);
    for (const [x, y] of [[-4, -12], [0, -12], [3, -10], [-6, -10], [-1, -9], [5, -8], [-4, -8], [2, -8], [-9, -9]]) cv.put(x * m, y, H('e040c0'));
    cv.ellipse(-10.5 * m, -5.5, 1.8, 1.8, H('ffb020'), true);
    for (let x = -7; x < 8; x++) cv.put(x, -7, SR_DARK);
    cv.box(-8, -6, 8, -5, H('ffe830'), true);
    for (let x = -6; x < 7; x++) cv.put(x, -4, SRC.dark(bone, 0.4));
    srFacePx(cv, eye, step);
    const grey = H('8a94a8');
    for (const side of [-1, 1]) {
      for (let x = -2; x < 3; x++) cv.put(side * 3 + step + x, -2, SRC.light(grey, 0.15));
      cv.put(side * 6 + step, -3, grey);
    }
    for (let x = -5; x < 6; x++) cv.put(x, 5, x < 0 ? SRC.light(grey, 0.1) : grey);
    for (const x of [-5, -3, -1, 1, 3, 5]) for (let y = 6; y < 9 - (Math.abs(x) === 5 ? 1 : 0); y++) cv.put(x, y, SRC.dark(grey, 0.08 * (y - 5)));
  },
  dark_knight(cv, bone, eye, step) {
    srSkullPx(cv, bone);
    srFacePx(cv, eye, step);
    const steel = H('858da0');
    cv.ellipse(0, -1.5, 8.8, 8.8, steel, true, 0.2, -1);
    for (const side of [-1, 1]) {
      for (let x = -2; x < 3; x++) cv.put(side * 3 + step + x, -2, SR_DARK);
      cv.poly(srFlip([[-9, -1], [-4.5, 1.5], [-2.5, 4.5], [-5.5, 6.5], [-9, 4]], side), SRC.dark(steel, 0.1), true);
      cv.poly(srFlip([[-7.5, 1.5], [-4.5, 3.5], [-6, 5]], side), H('2a2a35'), false);
      cv.line(srFlip([[-3, -7], [-2, -5]], side), SRC.dark(steel, 0.5));
    }
    for (let y = -8; y < -2; y++) cv.put(0, y, SRC.dark(steel, 0.5));
    cv.put(0, -5, SR_DARK);
    const blue = H('1e8fff');
    for (let y = -12; y < -9; y++) cv.put(0, y, blue);
    for (let x = -2; x < 3; x++) cv.put(x, -12, SRC.light(blue, 0.15));
    cv.put(-3, -13, blue); cv.put(3, -13, blue); cv.put(0, -13, SRC.light(blue, 0.3));
  },
  ogre(cv, bone, eye, step) {
    srSkullPx(cv, bone, 0.55);
    const wr = SRC.dark(bone, 0.3);
    for (let x = -4; x < 5; x++) cv.put(x, -6 + (srPosmod(x, 3) === 0 ? 1 : 0), wr);
    for (let x = -5; x < 5; x++) cv.put(x, -4 + (srPosmod(x + 1, 3) === 0 ? 1 : 0), wr);
    srFacePx(cv, eye, step);
    const brow = H('8a6a40');
    for (const side of [-1, 1]) { const sx = side * 3 + step; for (const [x, y] of [[-2, -2], [-1, -3], [0, -3], [1, -3], [2, -2]]) cv.put(sx + x, y, brow); }
    cv.put(6, 3, SRC.dark(bone, 0.45)); cv.put(-6, -1, SRC.dark(bone, 0.45));
    const leaf = H('5ec890');
    cv.put(0, -10, H('4a7a30'));
    cv.ellipse(2.5, -11, 2.4, 1.3, leaf, true);
    cv.line([[1, -11], [4, -11]], SRC.dark(leaf, 0.3));
  },
  archer(cv, bone, eye, step) {
    srSkullPx(cv, bone);
    const hair = H('8a6038');
    cv.box(-9, -4, -7, 2, hair, true, 0.5); cv.box(7, -4, 9, 2, hair, true, 0.5);
    const blue = H('1a3a9a');
    cv.poly([[-7.5, -6], [7.5, -6], [4, -10], [0, -13.5], [-4, -10.5]], blue, true, 0.1);
    for (const [x, y] of [[-4, -8], [-1, -10], [2, -8], [0, -12], [4, -7], [-2, -7], [1, -10]]) cv.put(x, y, H('40c080'));
    const red = H('e0242a');
    cv.line([[0, -14], [2, -16], [5, -17], [7, -16], [6, -14]], red);
    cv.line([[1, -14], [3, -16]], SRC.light(red, 0.15));
    for (let x = -6; x < 7; x++) cv.put(x, -7, SRC.lerp(SR_DARK, blue, 0.25));
    cv.box(-7, -6, 7, -5, H('ffb020'), true);
    for (let x = -6; x < 7; x++) cv.put(x, -4, SRC.dark(bone, 0.4));
    srFacePx(cv, eye, step);
    for (const side of [-1, 1]) cv.put(side * 3 + step + 1, 2, H('e05a5a'));
  },
  royal_king(cv, bone, eye, step) {
    srSkullPx(cv, bone);
    const gold = H('ffe830'), orange = H('ffa020');
    cv.box(-7, -9, 7, -5, gold, true, 0.15);
    const gems = ['e0242a', '8ad040', '1e9bff', '9a3aa0'].map(H), tips = [-7, -3, 2, 6];
    for (let i = 0; i < 4; i++) {
      cv.box(tips[i], -11, tips[i] + 1, -10, gold, true);
      cv.put(tips[i], -12, SRC.light(gems[i], 0.25));
      cv.put(tips[i] + 1, -12, gems[i]);
    }
    for (let x = -7; x < 8; x++) cv.put(x, -6, orange);
    for (const x of [-4, 4]) for (let y = -8; y < -5; y++) cv.put(x, y, orange);
    cv.put(0, -8, H('ff5a5a'));
    for (let x = -1; x < 2; x++) cv.put(x, -7, H('e0242a'));
    cv.put(0, -6, H('a01018'));
    for (let x = -6; x < 7; x++) cv.put(x, -4, SRC.dark(bone, 0.4));
    srFacePx(cv, eye, step);
  },
  jester(cv, bone, eye, step) {
    srSkullPx(cv, bone);
    cv.poly([[-7.5, -6.5], [-1.5, -6.5], [-3, -10], [-7, -12.5], [-11.5, -12.5], [-9.5, -10]], H('e0242a'), true, 0.1);
    cv.poly([[7.5, -6.5], [1.5, -6.5], [3, -10], [7, -12.5], [11.5, -12.5], [9.5, -10]], H('3aa060'), true, 0.1);
    cv.poly([[-2.5, -6.5], [2.5, -6.5], [1.2, -11], [0, -15.5], [-1.2, -11]], H('1f4fc0'), true, 0.1);
    const bell = H('ffb020');
    for (const [x, y] of [[-11.5, -12.5], [0, -16.5], [11.5, -12.5]]) cv.ellipse(x, y, 1.5, 1.5, bell, true);
    for (const x of [-5, 0, 5]) cv.put(x, -8, bell);
    for (let x = -7; x < 8; x++) cv.put(x, -7, SR_DARK);
    cv.box(-8, -6, 8, -5, H('ffe830'), true);
    for (let x = -6; x < 7; x++) cv.put(x, -4, SRC.dark(bone, 0.4));
    srFacePx(cv, eye, step);
  },
  dragon(cv, bone, eye, step, face) {
    const m = face >= 0 ? 1 : -1, tail = H('60c8a0');
    const path = srFlip([[-6, 6], [-9, 7], [-11, 6], [-12, 4], [-12, 1], [-13, -1]], m);
    cv.line(path, tail);
    for (const [x, y] of path) cv.put(Math.trunc(x), Math.trunc(y) + 1, SRC.dark(tail, 0.2));
    cv.poly(srFlip([[-13, -5], [-16, -0.5], [-10.5, -0.5]], m), SRC.light(tail, 0.05), true);
    const horn = H('8c95a5');
    for (const side of [-1, 1]) cv.poly(srFlip([[-3.5, -8], [-6.5, -6.5], [-9, -10], [-9.5, -14], [-7.5, -11.5]], side), horn, true);
    srSkullPx(cv, bone, 0.2);
    for (let y = -9; y < 4; y++) for (let x = -8; x < 9; x++) {
      if (x * x + (y + 1.5) * (y + 1.5) > 56) continue;
      const u = srPosmod(x + srPosmod(Math.floor(y / 3), 2) * 2, 4), v = srPosmod(y, 3);
      if ((v === 2 && (u === 1 || u === 2)) || (v === 1 && (u === 0 || u === 3))) cv.darken(x, y, 0.22);
    }
    srFacePx(cv, eye, step);
    const brow = H('2f7a4a');
    for (const side of [-1, 1]) { const sx = side * 3 + step; for (const [x, y] of [[-2, -3], [-1, -2], [0, -2], [1, -1]]) cv.put(sx + x * side * -1, y, brow); }
    const plate = H('20a080');
    for (let x = -5; x < 6; x++) cv.put(x, 7, x < 0 ? SRC.light(plate, 0.1) : plate);
    for (let x = -4; x < 5; x++) cv.put(x, 8, SRC.dark(plate, 0.15));
  },
  executioner(cv, bone, eye, step, face) {
    const m = face >= 0 ? 1 : -1;
    cv.line(srFlip([[-10, 9], [-10, -7]], m), H('5a3a22'));
    cv.poly(srFlip([[-10.5, -6.5], [-14, -9], [-15.5, -4], [-14, 0.5], [-10.5, -2]], m), H('3a3a46'), true);
    for (const [x, y] of [[-15, -6], [-15, -5], [-15, -4], [-15, -3], [-14, -8], [-14, -1]]) cv.put(x * m, y, H('c0c4d0'));
    srSkullPx(cv, bone);
    const hood = H('5a6278');
    for (const side of [-1, 1]) cv.poly(srFlip([[-0.5, -9], [-3, -12.5], [-6.5, -14], [-6, -11.5], [-3, -8.5]], side), hood, true);
    cv.ellipse(0, -1.5, 9, 9, hood, true, 0.3, 4);
    cv.put(0, -10, SRC.dark(hood, 0.3));
    const st = SRC.dark(hood, 0.55);
    cv.line([[-3, -8], [3, -3]], st); cv.line([[3, -8], [-3, -3]], st);
    for (const [x, y] of [[-4, -7], [-4, -6], [4, -7], [5, -6]]) cv.put(x, y, H('dde4ee'));
    srFacePx(cv, eye, step);
  },
  baby(cv, bone, eye, step) {
    srSkullPx(cv, bone, 0.2);
    const blue = H('7cc4f0');
    cv.ellipse(0, -4, 9.2, 7.5, blue, true, 0.1, -3);
    for (let x = -9; x < 10; x++) cv.put(x, -3 + (srPosmod(x, 2) === 0 ? 1 : 0), H('f4f8ff'));
    cv.box(-10, -3, -8, 2, SRC.dark(blue, 0.1), true); cv.box(8, -3, 10, 2, SRC.dark(blue, 0.1), true);
    srFacePx(cv, eye, step, 'veins', 2.6);
    const pink = H('ff8cc0');
    cv.ellipse(0, 6, 3.2, 1.7, pink, true);
    cv.put(0, 6, H('ffd0e4'));
    for (const [x, y] of [[-1, 8], [0, 9], [1, 8]]) cv.put(x, y, SRC.dark(pink, 0.2));
  },
  sis(cv, bone, eye, step) {
    const hair = H('6a3a22');
    for (const side of [-1, 1]) { cv.ellipse(side * 10, 0, 2.6, 4.5, hair, true, 0.4); cv.ellipse(side * 11, 5, 2, 3, hair, true, 0.4); }
    srSkullPx(cv, bone, 0.2);
    cv.ellipse(0, -5, 8.4, 5.5, hair, true, 0.4, -3);
    for (let x = -7; x < 8; x += 3) cv.put(x, -2, SRC.dark(hair, 0.1));
    const red = H('e8202a');
    for (const side of [-1, 1]) {
      cv.poly(srFlip([[-8, -4], [-11, -6], [-11, -2]], side), red, true);
      cv.poly(srFlip([[-8, -4], [-5, -6], [-5, -2]], side), red, true);
      cv.put(-8 * side, -4, SRC.dark(red, 0.3));
    }
    srFacePx(cv, eye, step, 'veins', 2.6);
    for (const [x, y] of [[-6, 3], [-5, 4], [5, 3], [6, 4]]) cv.put(x, y, SRC.dark(bone, 0.3));
  },
  bro(cv, bone, eye, step) {
    srSkullPx(cv, bone, 0.2);
    const red = H('d8302e');
    cv.ellipse(0, -4.5, 8.6, 6, red, true, 0.1, -3);
    cv.box(-12, -4, -7, -3, SRC.dark(red, 0.25), true);
    cv.box(-8, -3, 8, -3, SRC.dark(red, 0.15), false);
    cv.put(0, -10, H('f4f0ea'));
    for (const [x, y] of [[2, -3], [3, -2], [4, -3], [5, -2], [6, -3], [4, -1]]) cv.put(x, y, H('f08a30'));
    srFacePx(cv, eye, step, 'veins', 2.6);
    cv.box(-7, 3, -5, 4, H('f2c8a0'), false);
    cv.put(-6, 3, H('d8a880'));
  },
  mom(cv, bone, eye, step) {
    srSkullPx(cv, bone, 0.2);
    const purple = H('9a5ad8');
    cv.ellipse(0, -5, 8.8, 5.5, purple, true, 0.2, -3);
    cv.ellipse(0, -12, 5.2, 4.2, purple, true, 0.2);
    const curl = SRC.dark(purple, 0.35);
    for (const [x, y] of [[-6, -6], [-2, -7], [3, -6], [6, -5], [-3, -13], [1, -14], [2, -11]]) { cv.put(x, y, curl); cv.put(x + 1, y + 1, curl); }
    const pink = H('ff7ab0');
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) cv.put(6 + dx, -10 + dy, pink);
    cv.put(6, -10, H('ffe14d'));
    srFacePx(cv, eye, step, 'veins', 2.6);
    for (let x = -5; x < 6; x += 2) cv.put(x, 8, H('f8f4ff'));
  },
  dad(cv, bone, eye, step) {
    const hair = H('7a4e2a');
    for (const side of [-1, 1]) cv.ellipse(side * 8, -2, 2, 3.2, hair, true, 0.5);
    srSkullPx(cv, bone, 0.2);
    srFacePx(cv, eye, step, 'veins', 2.6);
    for (const side of [-1, 1]) { const sx = side * 3 + step; for (let x = -2; x < 3; x++) { cv.put(sx + x, -1, SRC.dark(bone, 0.12)); cv.put(sx + x, 0, SRC.dark(bone, 0.22)); } }
    cv.poly([[-5.5, 5.5], [-1, 3.8], [1, 3.8], [5.5, 5.5], [4, 6.6], [0, 5.4], [-4, 6.6]], hair, true, 0.5);
    cv.put(-3, -7, SRC.light(bone, 0.5)); cv.put(-2, -8, SRC.light(bone, 0.5));
  },
  donut(cv, bone, eye, step) {
    cv.ellipse(0, 0, 9.6, 9.6, H('e8dcc8'), true, 0.25);
    const pink = H('e88090');
    for (let y = -10; y < 11; y++) for (let x = -10; x < 11; x++) {
      const edge = 8.2 + 0.7 * Math.sin(Math.atan2(y, x) * 6);
      if (Math.hypot(x, y) <= edge) cv.put(x, y, cv.lit(pink, x / 9.6, y / 9.6, x, y, 0.1));
    }
    cv.ellipse(0, 1.5, 3.1, 3.1, H('a87848'), true);
    for (const [x, y, z] of [[-6, -5, 0], [-1, -7, 1], [3, -7, 0], [7, -3, 1], [-8, 1, 1], [6, 3, 0], [-6, 5, 0], [4, 6, 1], [-3, 8, 0]]) {
      cv.put(x, y, H('f5e070'));
      cv.put(x + (z === 0 ? 1 : 0), y + z, H('e0c850'));
    }
    for (const [x, y] of [[-4, -7], [5, -6], [-8, -2], [8, 0], [-5, 7], [2, 8], [7, 5]]) cv.put(x, y, H('4aa0e0'));
    for (const side of [-1, 1]) {
      const ex = side * 4 + step;
      cv.ellipse(ex, -2, 2.3, 2.3, SR_DARK, false);
      cv.put(ex, -2, eye);
      cv.put(ex - 1, -3, [1, 1, 1, 0.8]);
    }
    cv.put(step, 0, SR_DARK);
    for (let x = -1; x < 2; x++) cv.put(step + x, 1, SR_DARK);
    for (let x = -2; x < 3; x++) cv.put(step + x, 2, SR_DARK);
    for (const x of [-2, 0, 2]) { cv.put(x, 6, SR_DARK); cv.put(x, 7, SR_DARK); }
  },
};

const srPixelCache = {};
function srPixelImage(s, flash) {
  const key = s.id + (flash ? '!' : '');
  if (srPixelCache[key]) return srPixelCache[key];
  const step = Math.max(-1, Math.min(1, srRound(SR_LOOK * 1.4))), face = 1;
  const cv = new SRCanvas();
  (SR_PAINT[s.art] || ((c, b, e, st) => { srSkullPx(c, b); srFacePx(c, e, st); }))(cv, s.bone, s.eye, step, face);
  cv.outline();
  let lx = Infinity, ly = Infinity, hx = -Infinity, hy = -Infinity;
  for (const [, [x, y]] of cv.cells) { lx = Math.min(lx, x); ly = Math.min(ly, y); hx = Math.max(hx, x); hy = Math.max(hy, y); }
  const img = document.createElement('canvas');
  img.width = hx - lx + 1; img.height = hy - ly + 1;
  const g = img.getContext('2d');
  for (const [, [x, y, col]] of cv.cells) { g.fillStyle = flash ? `rgba(255,255,255,${col[3]})` : SRC.css(col); g.fillRect(x - lx, y - ly, 1, 1); }
  return (srPixelCache[key] = { img, lx, ly });
}
function srDrawPixel(ctx, s, r, t, flash) {
  const p = r / SR_GRID, legendary = s.rarity === 'legendary' && !flash;
  if (legendary) srCirc(ctx, 0, 0, r * 1.55, SRC.css(SRC.alpha(SR_GOLD, 0.07 + 0.03 * Math.sin(t * 3))));
  const pic = srPixelImage(s, flash);
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pic.img, (pic.lx - 0.5) * p, (pic.ly - 0.5) * p, pic.img.width * p, pic.img.height * p);
  ctx.imageSmoothingEnabled = smooth;
  if (legendary) {
    for (let i = 0; i < 4; i++) {
      const k = t * 0.8 + i * 0.25, tt = k % 1, a = Math.sin(tt * Math.PI);
      const ang = i * 1.9 + Math.floor(k) * 2.3;
      const cx = (Math.round(Math.cos(ang) * 11) - 0.5) * p, cy = (Math.round(Math.sin(ang) * 10 - 2) - 0.5) * p;
      ctx.fillStyle = SRC.css(SRC.alpha(SR_GOLD, a)); ctx.fillRect(cx, cy, p, p);
      if (a > 0.55) {
        ctx.fillStyle = SRC.css(SRC.alpha(SR_GOLD, (a - 0.55) * 1.8));
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.fillRect(cx + dx * p, cy + dy * p, p, p);
      }
    }
  }
}
