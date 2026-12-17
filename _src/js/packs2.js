// 🐼 ANIMAL PACK + 😎 EMOJI PACK: 16 brand-new skins for the Heads Shop.
var ANIMAL_HEADS = [
  ['an_panda', 'Panda', 1800, '#ffffff', 'Chill: survives one hit per checkpoint', { shield: 1 }],
  ['an_frog', 'Froggy', 1500, '#5ac83a', 'Hops: jumps 12% higher', { jump: 1.12 }],
  ['an_fox', 'Fox', 2200, '#ff8a2a', 'Sneaky and fast: +10% speed, longer dash', { speed: 1.1, dash: 1.12 }],
  ['an_penguin', 'Penguin', 2000, '#2a2a3a', 'Slides: chasing monsters slow down', { chaseSlow: 0.25 }],
  ['an_shark', 'Shark', 3500, '#7a9ab8', 'CHOMP: +20% damage', { dmg: 1.2 }],
  ['an_owl', 'Owl', 2500, '#a8744a', 'Sees in the dark: bigger light, token magnet', { light: 1.3, magnet: 1.6 }],
  ['an_bunny', 'Bunny', 2500, '#f4e8f0', 'Double hop: an extra jump in the air', { airJumps: 1 }],
  ['an_tiger', 'Tiger', 4500, '#ff9a1a', 'King of the jungle: +20% damage, faster slashes', { dmg: 1.2, atkCd: 0.9 }],
];
var EMOJI_HEADS = [['em_cool', '😎', 'Too Cool'], ['em_laugh', '😂', 'Crying Laughing'], ['em_devil', '😈', 'Little Devil'], ['em_alien', '👽', 'Alien'], ['em_robot', '🤖', 'Robot'], ['em_money', '🤑', 'Money Face'], ['em_cold', '🥶', 'Freezing'], ['em_mindblown', '🤯', 'Mind Blown']];
(function () {
  for (const [id, name, price, accent, perk, stats] of ANIMAL_HEADS) HEADS.push({ id, set: 'animals', name, price, accent, perk, stats });
  for (const [id, em, name] of EMOJI_HEADS) HEADS.push({ id, set: 'emoji', name, price: 1200, accent: '#ffd040', perk: 'An EMOJI head! +10% tokens', stats: { shardMul: 1.1 }, emoji: em });
  const at = HEAD_SETS.findIndex((s) => s.id === 'pet') + 1 || HEAD_SETS.findIndex((s) => s.id === 'dogs') + 1;
  HEAD_SETS.splice(at > 0 ? at : HEAD_SETS.length, 0, { id: 'animals', name: '🐼 Animal Pack' }, { id: 'emoji', name: '😎 Emoji Pack' });
})();
function drawPack2Head(ctx, id, t, flash) {
  const c = (x) => (flash ? '#ffffff' : x), E = (x, y, rx, ry, col) => { ctx.fillStyle = c(col); Draw.ell(ctx, x, y, rx, ry); };
  const eyes = (y, col = '#1a1a1a', r = 1.8) => { E(-4, y, r, r * 1.1, col); E(4, y, r, r * 1.1, col); if (!flash) { ctx.fillStyle = '#fff'; Draw.circ(ctx, -3.4, y - 0.7, 0.6); Draw.circ(ctx, 4.6, y - 0.7, 0.6); } };
  const h = HEADS.find((x) => x.id === id);
  if (h && h.emoji) { ctx.save(); ctx.font = '26px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (flash) ctx.filter = 'brightness(0) invert(1)'; ctx.fillText(h.emoji, 0, 0); ctx.restore(); return; }
  switch (id) {
    case 'an_panda': E(-9, -9, 4.5, 4.5, '#1a1a1a'); E(9, -9, 4.5, 4.5, '#1a1a1a'); E(0, 0, 12, 11, '#ffffff'); E(-4.5, -1, 3.2, 4, '#1a1a1a'); E(4.5, -1, 3.2, 4, '#1a1a1a'); E(-4.2, -1.5, 1.2, 1.2, '#ffffff'); E(4.8, -1.5, 1.2, 1.2, '#ffffff'); E(0, 3.5, 2, 1.4, '#1a1a1a'); break;
    case 'an_frog': E(-6, -9, 4.5, 4, '#5ac83a'); E(6, -9, 4.5, 4, '#5ac83a'); E(0, 1, 13, 10, '#5ac83a'); E(-6, -9, 2.8, 2.8, '#ffffff'); E(6, -9, 2.8, 2.8, '#ffffff'); E(-6, -9, 1.4, 1.6, '#1a1a1a'); E(6, -9, 1.4, 1.6, '#1a1a1a'); ctx.strokeStyle = c('#1a5a1a'); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 1, 7, 0.3, Math.PI - 0.3); ctx.stroke(); E(-7, 3, 2, 1.2, '#ff8aa0'); E(7, 3, 2, 1.2, '#ff8aa0'); break;
    case 'an_fox': ctx.fillStyle = c('#ff8a2a'); Draw.poly(ctx, [-11, -4, -9, -15, -3, -8]); Draw.poly(ctx, [11, -4, 9, -15, 3, -8]); E(0, 0, 11, 10, '#ff8a2a'); ctx.fillStyle = c('#ffffff'); Draw.poly(ctx, [-10, 2, 0, 10, 10, 2, 0, 4]); eyes(-2); E(0, 5, 1.8, 1.3, '#1a1a1a'); break;
    case 'an_penguin': E(0, 0, 12, 11, '#2a2a3a'); E(0, 2, 9, 8, '#ffffff'); eyes(-1); ctx.fillStyle = c('#ffa020'); Draw.poly(ctx, [-2.5, 3, 2.5, 3, 0, 6.5]); break;
    case 'an_shark': E(0, 0, 13, 10, '#7a9ab8'); E(0, 4, 11, 5, '#e8f0f8'); ctx.fillStyle = c('#7a9ab8'); Draw.poly(ctx, [-3, -9, 2, -17, 5, -9]); eyes(-3, '#1a1a1a', 1.6); ctx.fillStyle = c('#1a1a1a'); ctx.beginPath(); ctx.ellipse(0, 4, 7, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c('#ffffff'); for (let k = -3; k <= 3; k++) Draw.poly(ctx, [k * 2 - 1, 2, k * 2, 4, k * 2 + 1, 2]); break;
    case 'an_owl': ctx.fillStyle = c('#a8744a'); Draw.poly(ctx, [-11, -6, -9, -15, -4, -9]); Draw.poly(ctx, [11, -6, 9, -15, 4, -9]); E(0, 0, 12, 11, '#a8744a'); E(-4.5, -2, 4.5, 4.5, '#fff0c0'); E(4.5, -2, 4.5, 4.5, '#fff0c0'); E(-4.5, -2, 2.4, 2.4, '#1a1a1a'); E(4.5, -2, 2.4, 2.4, '#1a1a1a'); ctx.fillStyle = c('#ffb020'); Draw.poly(ctx, [-1.5, 2, 1.5, 2, 0, 6]); break;
    case 'an_bunny': E(-4.5, -14, 3, 8, '#f4e8f0'); E(4.5, -14, 3, 8, '#f4e8f0'); E(-4.5, -14, 1.4, 6, '#ffb0c8'); E(4.5, -14, 1.4, 6, '#ffb0c8'); E(0, 0, 11, 10, '#f4e8f0'); eyes(-1); E(0, 3, 1.6, 1.2, '#ff8aa8'); ctx.fillStyle = c('#ffffff'); ctx.fillRect(-1.6, 4.5, 1.5, 2.5); ctx.fillRect(0.2, 4.5, 1.5, 2.5); break;
    case 'an_tiger': E(-9, -8, 3.5, 3.5, '#ff9a1a'); E(9, -8, 3.5, 3.5, '#ff9a1a'); E(0, 0, 12, 11, '#ff9a1a'); E(0, 4, 7, 5, '#fff4e0'); ctx.fillStyle = c('#1a1a1a'); for (const [x, y, a] of [[-9, -2, 0.3], [9, -2, -0.3], [0, -9, 0], [-4, -8, 0.2], [4, -8, -0.2]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillRect(-0.8, -3, 1.6, 6); ctx.restore(); } eyes(-2, '#2a8a2a'); E(0, 3, 1.8, 1.3, '#c8506a'); break;
  }
}
