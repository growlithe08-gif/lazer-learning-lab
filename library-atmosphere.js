(function () {
  'use strict';
  const hall = document.querySelector('.library-hall'); if (!hall) return;
  const KEY = 'lll_reading_room', reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar = document.createElement('div'); bar.className = 'reading-room-bar';
  bar.innerHTML = '<button type="button" id="rr-toggle" aria-pressed="false">🕯 Reading-room mode: Off</button><button type="button" id="rr-sound" aria-pressed="false">🔇 Page sounds: Off</button><small>Warm lamplight, dust in the air and a lamp that follows your pointer. Saved in this browser.</small>';
  hall.parentNode.insertBefore(bar, hall);
  const cv = document.createElement('canvas'); cv.className = 'library-dust'; cv.setAttribute('aria-hidden', 'true'); hall.appendChild(cv);
  const c = cv.getContext('2d'); let W = 0, H = 0, run = false, motes = [];
  function size() { W = cv.width = hall.clientWidth; H = cv.height = hall.clientHeight; motes = Array.from({ length: Math.round(W * H / 14000) + 20 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .4, vx: (Math.random() - .3) * .15, vy: -Math.random() * .12 - .03, a: Math.random() * .6 + .2 })); }
  function loop() { if (!run) return; c.clearRect(0, 0, W, H); for (const m of motes) { m.x += m.vx; m.y += m.vy; if (m.y < -4) { m.y = H + 4; m.x = Math.random() * W; } if (m.x > W + 4) m.x = -4; c.fillStyle = 'rgba(255,226,160,' + m.a + ')'; c.beginPath(); c.arc(m.x, m.y, m.r, 0, 6.283); c.fill(); } requestAnimationFrame(loop); }
  const t = document.getElementById('rr-toggle');
  function set(on) {
    document.body.classList.toggle('reading-room-on', on); t.setAttribute('aria-pressed', String(on)); t.textContent = '🕯 Reading-room mode: ' + (on ? 'On' : 'Off');
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* storage off */ }
    run = on && !reduced; if (run) { size(); loop(); } else c.clearRect(0, 0, W, H);
  }
  t.addEventListener('click', () => set(t.getAttribute('aria-pressed') !== 'true'));
  hall.addEventListener('pointermove', e => { const r = hall.getBoundingClientRect(); hall.style.setProperty('--lx', (e.clientX - r.left) + 'px'); hall.style.setProperty('--ly', (e.clientY - r.top) + 'px'); });
  addEventListener('resize', () => { if (run) size(); });
  // soft page-turn sound (synthesised, off until chosen); plays when a book is opened
  const sb = document.getElementById('rr-sound'); let ac = null;
  sb.addEventListener('click', () => { const on = sb.getAttribute('aria-pressed') !== 'true'; sb.setAttribute('aria-pressed', String(on)); sb.textContent = on ? '🔊 Page sounds: On' : '🔇 Page sounds: Off'; });
  function rustle() {
    try { const A = window.AudioContext || window.webkitAudioContext; ac = ac || new A(); ac.resume(); const n = ac.sampleRate * .22, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2200; const g = ac.createGain(); g.gain.value = .12; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(); } catch (e) { /* audio blocked */ }
  }
  hall.addEventListener('click', e => { if (sb.getAttribute('aria-pressed') === 'true' && e.target.closest('button,a')) rustle(); });
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) { /* storage off */ }
  set(saved === 'on');
})();
