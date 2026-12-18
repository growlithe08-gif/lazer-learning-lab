/* Shared immersive layer. Safe to load on any page: it only adds decoration and removes itself if anything fails. */
(() => {
  'use strict';
  try {
    if (window.__lllImm) return; window.__lllImm = 1;
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wing = parseInt(root.dataset.labWing || '0', 10) || 0;
    const hue = [200, 200, 32, 300, 140, 12, 260, 170, 48, 340][wing] || 200;
    // ambient glow that follows the pointer a little
    const glow = document.createElement('div'); glow.className = 'lll-imm-glow'; glow.setAttribute('aria-hidden', 'true');
    document.body.prepend(glow);
    if (!reduce) {
      addEventListener('pointermove', e => { glow.style.setProperty('--imm-x', (e.clientX / innerWidth * 100) + '%'); glow.style.setProperty('--imm-y', (e.clientY / innerHeight * 100) + '%'); }, { passive: true });
      // drifting motes
      const cv = document.createElement('canvas'); cv.className = 'lll-imm-motes'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
      const g = cv.getContext('2d'); let W, H, run = true;
      const N = innerWidth < 700 ? 24 : 46, M = [];
      const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
      size(); addEventListener('resize', size);
      for (let i = 0; i < N; i++) M.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: .6 + Math.random() * 1.8, v: .08 + Math.random() * .25, a: .15 + Math.random() * .4, p: Math.random() * 6 });
      document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) loop(); });
      let t = 0;
      function loop() {
        if (!run) return; t += .01; g.clearRect(0, 0, W, H);
        for (const m of M) {
          m.y -= m.v; m.x += Math.sin(t + m.p) * .25; if (m.y < -4) { m.y = H + 4; m.x = Math.random() * W; }
          g.beginPath(); g.fillStyle = `hsla(${hue},80%,75%,${m.a})`; g.arc(m.x, m.y, m.r, 0, 6.283); g.fill();
        }
        requestAnimationFrame(loop);
      }
      loop();
      // gentle depth on the hero heading
      const hero = document.querySelector('main header, main .hero, main h1');
      if (hero) { hero.classList.add('lll-imm-hero'); addEventListener('pointermove', e => { const dx = (e.clientX / innerWidth - .5) * 8, dy = (e.clientY / innerHeight - .5) * 5; hero.style.transform = `translate(${dx}px,${dy}px)`; }, { passive: true }); }
    }
    // scroll reveal + card depth
    root.classList.add('lll-imm-on');
    const targets = document.querySelectorAll('main section, main article, main .card, main [class*="card"], main [class*="tile"], main table, main .sport-profile-section');
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .05 }) : null;
    let n = 0;
    targets.forEach(el => {
      if (el.closest('[hidden]') || el.offsetHeight > innerHeight * 3) return;      // very tall blocks stay put
      if (el.matches('[class*="card"], [class*="tile"]') && !el.hasAttribute('data-no-lift') && !(el.parentElement && el.parentElement.closest('.lll-lift, [data-no-lift]'))) el.classList.add('lll-lift');
      if (!io) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * .9) return;                                         // already on screen
      el.classList.add('lll-reveal'); io.observe(el); n++;
    });
    // safety net: never leave anything hidden
    setTimeout(() => document.querySelectorAll('.lll-reveal:not(.in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('in'); }), 2500);
  } catch (e) { document.documentElement.classList.remove('lll-imm-on'); }
})();
