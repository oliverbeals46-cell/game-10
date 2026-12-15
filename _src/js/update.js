// NEW VERSION CHECK: browsers sometimes keep an OLD copy of the game. Every 90 seconds the game peeks at
// the website; if Oliver merged a new version, a banner appears. On the home menu it reloads by itself.
const Updater = {
  start() {
    { const s = document.querySelector('script[src*="game.min.js"]'), v = s && (s.getAttribute('src').match(/v=(\d+)/) || [])[1], el = document.getElementById('menu-version'); if (el) el.textContent = v ? 'Version ' + v.slice(4, 8) + '-' + v.slice(8) : 'Test version'; }
    const me = document.querySelector('script[src*="game.min.js"]'); if (!me) return;   // (the readable test copy skips this)
    this.mine = (me.getAttribute('src').match(/v=(\d+)/) || [])[1]; if (!this.mine) return;
    const check = async () => {
      try {
        const html = await (await fetch('index.html?check=' + Date.now(), { cache: 'no-store' })).text();
        const v = (html.match(/game\.min\.js\?v=(\d+)/) || [])[1];
        if (v && v !== this.mine) this.found();
      } catch (e) { /* offline: try later */ }
    };
    setTimeout(check, 4000); setInterval(check, 90000);
  },
  found() {
    if (this.shown) return; this.shown = true;
    const onMenu = () => !document.getElementById('screen-menu').classList.contains('hidden') && !(Game && Game.mp);
    if (onMenu()) { try { Save.write(); } catch (e) { /* fine */ } location.reload(); return; }
    const b = document.createElement('button'); b.className = 'update-bar'; b.textContent = '✨ A new update is ready! Click here to get it';
    b.onclick = () => { try { Save.write(); } catch (e) { /* fine */ } location.reload(); };
    document.body.appendChild(b);
  },
};
setTimeout(() => Updater.start(), 1000);
