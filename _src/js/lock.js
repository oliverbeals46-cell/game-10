// PRIVATE MODE: when GAME_PRIVATE is true, the game is locked for everyone except the owner.
// Saves are NOT touched: when the game goes public again, everyone keeps all their stuff.
var GAME_PRIVATE = false;
var LOCK_HASH = '2ef0268ba79e79acdde8f6d036bb094d6ee98a744e42611579b13ce8023bdde7';
(function () {
  if (!GAME_PRIVATE) return;
  try { if (localStorage.getItem('hh_owner') === LOCK_HASH) return; } catch (e) { /* ignore */ }
  const el = document.createElement('div'); el.id = 'lock-screen';
  el.innerHTML = '<div class="lock-card"><div class="lock-ico">🔒</div><h1>Hallow Heads is PRIVATE</h1><p>The game is closed for now. Come back soon!</p><p class="lock-safe">Don\'t worry: all your tokens, skins and levels are saved.</p><div class="lock-owner"><input type="password" placeholder="Owner password" autocomplete="off"><button>Enter</button></div><div class="lock-msg"></div></div>';
  document.body.appendChild(el);
  const stop = (e) => { if (!el.isConnected) return; if (e.target && e.target.closest && e.target.closest('#lock-screen')) return; e.stopImmediatePropagation(); e.preventDefault(); };
  for (const t of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'touchstart', 'click']) window.addEventListener(t, stop, true);
  try { if (typeof Audio !== 'undefined' && window.AudioContext) { /* music only starts on a tap, and taps are blocked */ } } catch (e) { /* ignore */ }
  const inp = el.querySelector('input'), msg = el.querySelector('.lock-msg');
  const go = async () => {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(inp.value.trim()));
      const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hex === LOCK_HASH) { try { localStorage.setItem('hh_owner', LOCK_HASH); } catch (e) { /* ignore */ } el.remove(); }
      else { msg.textContent = 'Wrong password.'; inp.value = ''; }
    } catch (e) { msg.textContent = 'Could not check the password.'; }
  };
  el.querySelector('button').addEventListener('click', go);
  inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') go(); });
})();

// THE RULES: shown as soon as you get into the game, until you press "I agree".
(function () {
  if (GAME_PRIVATE) return;
  try { if (localStorage.getItem('hh_rules1') === 'yes') return; } catch (e) { /* ignore */ }
  const el = document.createElement('div'); el.id = 'lock-screen'; el.className = 'rules-screen';
  el.innerHTML = '<div class="lock-card"><div class="lock-ico">📜</div><h1>THE RULES</h1><ol class="rules-list"><li>🚫 No spamming me (the creator).</li><li>🔄 The reset was for a reason.</li><li>🎉 Have fun!</li><li>🤝 Be respectful.</li></ol><button class="rules-ok">I agree</button></div>';
  document.body.appendChild(el);
  const stop = (e) => { if (!el.isConnected) return; if (e.target && e.target.closest && e.target.closest('#lock-screen')) return; e.stopImmediatePropagation(); e.preventDefault(); };
  for (const t of ['keydown', 'keyup', 'pointerdown', 'mousedown', 'touchstart', 'click']) window.addEventListener(t, stop, true);
  el.querySelector('.rules-ok').addEventListener('click', () => { try { localStorage.setItem('hh_rules1', 'yes'); } catch (e) { /* ignore */ } el.remove(); });
})();
