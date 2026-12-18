/* Polish for text-heavy rooms: reading progress, "On this page" chips, filterable tables, back-to-top.
   It only runs where a page is mostly reading, and never touches pages that already have their own controls. */
(() => {
  'use strict';
  try {
    const main = document.querySelector('main'); if (!main || window.__lllPolish) return; window.__lllPolish = 1;
    const h2s = [...main.querySelectorAll('h2')].filter(h => h.offsetParent && !h.closest('details:not([open]),[hidden]') && h.textContent.trim().length > 2);
    const inter = main.querySelectorAll('button,input,select,textarea,canvas').length;
    const textLen = (main.innerText || '').length;
    const plain = textLen > 1800 && inter < 12;
    // progress bar + back to top: every long page
    if (document.documentElement.scrollHeight > innerHeight * 2.2) {
      const bar = document.createElement('div'); bar.className = 'lll-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
      const up = document.createElement('button'); up.type = 'button'; up.className = 'lll-top'; up.setAttribute('aria-label', 'Back to top'); up.textContent = '↑'; document.body.appendChild(up);
      up.onclick = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; const p = h > 0 ? scrollY / h : 0; bar.style.transform = `scaleX(${p})`; up.classList.toggle('show', scrollY > innerHeight * .8); };
      addEventListener('scroll', upd, { passive: true }); upd();
    }
    if (!plain) return;
    document.documentElement.classList.add('lll-plain');
    // On this page chips
    if (h2s.length >= 3) {
      const nav = document.createElement('nav'); nav.className = 'lll-toc'; nav.setAttribute('aria-label', 'On this page');
      nav.innerHTML = '<span>On this page</span>' + h2s.slice(0, 14).map((h, i) => { if (!h.id) h.id = 'sec-' + i + '-' + h.textContent.trim().lllFold().replace(/[^a-z0-9]+/g, '-').slice(0, 30); return `<a href="#${h.id}">${h.textContent.trim().replace(/</g, '&lt;').slice(0, 42)}</a>`; }).join('');
      const h1 = main.querySelector('h1'); const host = h1 && h1.closest('header,section') || h1;
      if (host && host.parentElement) host.after(nav); else main.prepend(nav);
      const links = [...nav.querySelectorAll('a')];
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-10% 0px -75% 0px' });
        h2s.slice(0, 14).forEach(h => io.observe(h));
      }
    }
    // tables: scroll wrapper, sticky header, row filter for long ones
    main.querySelectorAll('table').forEach((t, i) => {
      if (t.closest('.lll-tablewrap,[hidden]') || t.rows.length < 2) return;
      const wrap = document.createElement('div'); wrap.className = 'lll-tablewrap'; t.before(wrap);
      if (t.rows.length > 9) {
        const f = document.createElement('input'); f.type = 'search'; f.className = 'lll-tfilter'; f.placeholder = `Filter ${t.rows.length - 1} rows…`; f.setAttribute('aria-label', 'Filter table rows');
        f.addEventListener('input', () => { const q = f.value.trim().lllFold(); [...t.tBodies[0] ? t.tBodies[0].rows : t.rows].forEach(r => { r.hidden = q && !r.textContent.lllFold().includes(q); }); });
        wrap.before(f);
      }
      wrap.appendChild(t);
    });
  } catch (e) { /* decoration only */ }
})();

/* Wayfinding merge (20 Nov 2026): the wing label and the room-number badge said the same thing in two
   separate boxes. They now share one row, and the stack above every page's content is tighter. */
(function(){
  function run(){
    try{
      var label=document.querySelector('.lll-wing-label'),badge=document.querySelector('.lab-room-number-badge');
      if(!label||!badge||label.parentElement.classList.contains('lll-wayrow'))return;
      var row=document.createElement('div');row.className='lll-wayrow';
      label.parentNode.insertBefore(row,label);row.appendChild(label);row.appendChild(badge);
    }catch(e){}
  }
  var st=document.createElement('style');
  st.textContent='.lll-wayrow{display:flex;flex-wrap:wrap;align-items:center;gap:10px;max-width:1280px;margin:14px auto 6px;padding:0 22px}.lll-wayrow>.lll-wing-label,.lll-wayrow>.lab-room-number-badge{margin:0!important;position:static!important;transform:none!important}.lll-disc{margin-top:8px!important;margin-bottom:10px!important}.lll-room-description{margin-top:8px!important;margin-bottom:12px!important}';
  document.head.appendChild(st);
  run();[300,900,2000].forEach(function(t){setTimeout(run,t)});
  document.addEventListener('DOMContentLoaded',run);
})();
