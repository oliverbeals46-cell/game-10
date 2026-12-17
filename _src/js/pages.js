// Pages: the main menu is split into tabs so everything is organized.
var MenuPages = {
  cur: 'modes',
  show(name) {
    this.cur = name;
    document.querySelectorAll('#home-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.page === name));
    document.querySelectorAll('#screen-menu .home-page').forEach((g) => g.classList.toggle('hidden', g.dataset.page !== name));
    try { Save.data.menuPage = name; } catch (e) { /* ignore */ }
  },
  dot() {
    try {
      const ready = !UI.dailyInfo().claimed || QUESTS.anyReady();
      document.getElementById('rewards-dot').classList.toggle('hidden', !ready);
    } catch (e) { /* ignore */ }
  },
};
(function () {
  document.querySelectorAll('#home-tabs button').forEach((b) => b.addEventListener('click', () => { try { Sfx.play('click'); } catch (e) { /* ignore */ } MenuPages.show(b.dataset.page); }));
  const am = document.querySelector('#screen-menu .aura-menu-btn');
  if (am) am.addEventListener('click', () => { try { Sfx.play('click'); } catch (e) { /* ignore */ } Auras.open(); });
  const rm = UI.refreshMenu;
  UI.refreshMenu = function () { const r = rm.apply(this, arguments); MenuPages.dot(); return r; };
  try { if (Save.data.menuPage) MenuPages.show(Save.data.menuPage); } catch (e) { /* ignore */ }
  MenuPages.dot();
})();

// Shop pages: sets are grouped into categories, only one category's tabs show at a time.
var SHOP_CATS = [
  { id: 'coll', name: '🎭 Collections', sets: ['creepy', 'christmas', 'thanksgiving', 'nightmare', 'world', 'dogs', 'pocket'] },
  { id: 'boss', name: '👑 Bosses & Places', sets: ['sudie', 'sudie2', 'pibbleskins', 'heist', 'jupiter', 'skullrun'] },
  { id: 'packsk', name: '🆕 Skin Packs', sets: ['neon', 'shadow', 'animals', 'emoji', 'goldgalaxy', 'crimson', 'mythic'] },
  { id: 'sport', name: '🏆 Sports', sets: ['sports', 'lg_football', 'lg_baseball', 'lg_soccer', 'lg_basketball'] },
  { id: 'earn', name: '🎖️ Rewards', sets: ['streak', 'mprank', 'gift'] },
  { id: 'packs', name: '🎁 Packs', sets: ['packs'] },
];
function shopCatOf(setId) { for (const c of SHOP_CATS) if (c.sets.includes(setId)) return c; return SHOP_CATS[0]; }
(function () {
  const os = UI.openShop;
  UI.openShop = function (setId) {
    const r = os.apply(this, arguments);
    try {
      const tabs = document.getElementById('shop-tabs');
      let bar = document.getElementById('shop-cats');
      if (!bar) { bar = document.createElement('div'); bar.id = 'shop-cats'; bar.className = 'shop-cats'; tabs.parentNode.insertBefore(bar, tabs); }
      const cur = shopCatOf(this.shopSet);
      bar.innerHTML = '';
      for (const c of SHOP_CATS) {
        const first = c.sets.find((s) => tabs.querySelector('.set-' + s));
        if (!first) continue;
        const b = document.createElement('button');
        b.textContent = c.name; if (c === cur) b.className = 'on';
        b.addEventListener('click', () => { try { Sfx.play('click'); } catch (e) { /* ignore */ } UI.openShop(c === cur ? UI.shopSet : first); });
        bar.appendChild(b);
      }
      [...tabs.children].forEach((t) => { const id = (t.className.match(/set-(\S+)/) || [])[1]; const c = shopCatOf(id); t.classList.toggle('hidden', c !== cur); });
      tabs.classList.toggle('hidden', cur.sets.length === 1);
    } catch (e) { /* ignore */ }
    return r;
  };
})();
