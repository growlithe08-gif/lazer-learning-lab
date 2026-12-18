(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // thin reading-progress bar along the top edge
  let tick = false;
  function prog() { tick = false; const h = document.documentElement, m = h.scrollHeight - h.clientHeight; h.style.setProperty('--lll-scroll', (m > 0 ? Math.min(100, h.scrollTop / m * 100) : 0) + '%'); }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true }); prog();
  if (!('IntersectionObserver' in window)) return;
  const SEL = 'main > section, main section > article, main article, main figure, main .card, main .panel, main .entry, .wing-list li, .hall-doors, .portal-attractions a, table.sport-table, main h2';
  const all = [...document.querySelectorAll(SEL)], picked = [], vh = innerHeight;
  all.forEach(el => { if (picked.length >= 300) return; if (picked.some(p => p.contains(el))) return; const r = el.getBoundingClientRect(); if (r.top > vh * .92 && r.height > 20) picked.push(el); });
  if (!picked.length) return;
  document.documentElement.classList.add('lll-motion');
  picked.forEach(el => el.classList.add('lll-pre'));
  const io = new IntersectionObserver(es => {
    let i = 0; es.forEach(e => { if (!e.isIntersecting) return; e.target.style.setProperty('--d', Math.min(i++, 6) * 70 + 'ms'); e.target.classList.add('lll-in'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px', threshold: .01 });
  picked.forEach(el => io.observe(el));
  // safety net: never leave anything hidden
  setTimeout(() => picked.forEach(el => el.classList.add('lll-in')), 9000);
  addEventListener('beforeprint', () => picked.forEach(el => el.classList.add('lll-in')));
})();
