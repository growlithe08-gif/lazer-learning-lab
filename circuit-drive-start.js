/* Grand Prix start for the circuit drive: five red lights, then lights out and you are racing. Can be switched off. */
(function () {
  'use strict';
  const btn = document.getElementById('drive-toggle'); if (!btn) return;
  const KEY = 'lll_start_lights', RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let bypass = false, busy = false, timers = [], ac = null;
  const on = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  const tg = document.createElement('button'); tg.type = 'button'; tg.id = 'drive-lights';
  const paint = () => { tg.setAttribute('aria-pressed', String(on())); tg.textContent = '🚦 Start lights: ' + (on() ? 'On' : 'Off'); };
  tg.addEventListener('click', () => { try { localStorage.setItem(KEY, on() ? 'off' : 'on'); } catch (e) { /* storage off */ } paint(); });
  paint(); btn.parentNode.appendChild(tg);
  const ov = document.createElement('div'); ov.id = 'start-lights'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Race start');
  ov.innerHTML = '<div class="sl-box"><div class="sl-row" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><p class="sl-msg" id="sl-msg" aria-live="assertive">Get ready…</p><button type="button" id="sl-skip">Skip</button></div>';
  document.body.appendChild(ov);
  const css = document.createElement('style');
  css.textContent = '#start-lights{position:fixed;inset:0;z-index:9999;background:#000a;display:grid;place-items:center}#start-lights[hidden]{display:none}.sl-box{background:#07080d;border:1px solid #444;border-radius:18px;padding:22px 26px;text-align:center;color:#fff}.sl-row{display:flex;gap:14px;justify-content:center;margin-bottom:12px}.sl-row i{width:clamp(34px,8vw,58px);aspect-ratio:1;border-radius:50%;background:#2a0f10;border:3px solid #000}.sl-row i.on{background:radial-gradient(circle at 35% 30%,#ff8a80,#e00 60%);box-shadow:0 0 20px #f22}.sl-msg{font:800 1.4rem system-ui;margin:.2rem 0 .8rem}#sl-skip{font:700 .85rem system-ui;padding:7px 16px;border-radius:999px;border:1px solid #666;background:transparent;color:#ddd;cursor:pointer}#sl-skip:focus-visible{outline:3px solid #f4d57e}';
  document.head.appendChild(css);
  function beep(f) { if (RM) return; try { const A = window.AudioContext || window.webkitAudioContext; ac = ac || new A(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = .04; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .12); } catch (e) { /* audio blocked */ } }
  function finish() {
    timers.forEach(clearTimeout); timers = []; ov.hidden = true; busy = false; bypass = true; btn.click(); bypass = false; (document.getElementById("road-canvas") || btn).focus({preventScroll:true});
  }
  function run() {
    busy = true; ov.hidden = false; const L = [...ov.querySelectorAll('.sl-row i')], msg = document.getElementById('sl-msg'); L.forEach(l => l.classList.remove('on')); msg.textContent = 'Get ready…';
    const step = RM ? 300 : 800;
    L.forEach((l, i) => timers.push(setTimeout(() => { l.classList.add('on'); beep(440); msg.textContent = (i + 1) + ' of 5'; }, (i + 1) * step)));
    timers.push(setTimeout(() => timers.push(setTimeout(() => { L.forEach(l => l.classList.remove('on')); msg.textContent = 'GO!'; beep(880); timers.push(setTimeout(finish, 450)); }, (RM ? 400 : 600) + Math.random() * (RM ? 300 : 1600))), 5 * step));
    document.getElementById('sl-skip').focus();
  }
  function cancel() {
    if (!busy) return;
    timers.forEach(clearTimeout); timers = [];
    ov.hidden = true; busy = false;
    btn.focus({preventScroll:true});
    const status = document.getElementById('drive-announcement');
    if (status) status.textContent = 'Race start cancelled. Start driving when ready.';
  }
  document.getElementById('sl-skip').addEventListener('click', finish);
  document.addEventListener('keydown', e => {
    if (!busy) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cancel(); }
    // Modal keyboard focus must remain on the visible Skip control.
    if (e.key === 'Tab') { e.preventDefault(); document.getElementById('sl-skip').focus(); }
  }, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancel();
  });
  document.addEventListener('click', e => {
    if (bypass || !e.target.closest('#drive-toggle')) return;
    const fresh = (document.getElementById('time-label') || {}).textContent === '0:00.00', starting = /start/i.test(btn.textContent);
    if (!on() || busy || !fresh || !starting) return;
    e.stopImmediatePropagation(); e.preventDefault(); run();
  }, true);
})();
