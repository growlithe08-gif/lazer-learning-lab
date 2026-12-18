/* Universal header: replaces the three older header styles with one, keeping any page-specific links in a slim sub-bar. */
(() => {
  'use strict';
  try {
    if (document.querySelector('.lll-uhead')) return;
    const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const MAIN = [['Grand Atrium', 'index.html'], ['Nine Wings', 'wings.html'], ['All rooms', 'site-directory.html'], ['Dictionary', 'dictionary.html'], ["What's New", 'updates.html'], ['My Passport', 'passport.html']];
    const main = new Set(MAIN.map(m => m[1]));
    const old = [...document.querySelectorAll('body > header.site-head, body > header.top, body > header.head, body > div > header.site-head')].find(h => !h.closest('main') && !h.querySelector('button[id], input, select'));
    const sub = [];
    if (old) {
      const links = [...old.querySelectorAll('nav a[href]')];
      const legacy = links.length > 10;                       // the old 18-link room list lives in All rooms instead
      if (!legacy) links.forEach(a => { const h = (a.getAttribute('href') || '').split('#')[0]; if (h && !main.has(h) && !/^https?:/.test(h)) sub.push([a.textContent.trim(), a.getAttribute('href')]); });
      if (!legacy && old.querySelector(':scope > a.brand:not(.lll-ubrand), :scope > a[href]:first-child') && !links.length) { /* back-link only */ }
      const back = old.querySelector(':scope > a[href]'); if (back && !legacy) { const h = back.getAttribute('href'); if (!main.has(h) && !sub.some(s => s[1] === h)) sub.unshift([back.textContent.trim().replace(/^←\s*/, '← '), h]); }
    }
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const logo = '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lllug" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#45e8d6"/><stop offset="1" stop-color="#ff4fa0"/></linearGradient></defs><circle cx="20" cy="20" r="18.5" fill="#0e1420" stroke="url(#lllug)" stroke-width="2"/><path d="M14 12 L14 28 L26 28" fill="none" stroke="url(#lllug)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><line x1="12.5" y1="21" x2="28" y2="9" stroke="url(#lllug)" stroke-width="2.2" stroke-linecap="round" opacity=".9"/></svg>';
    const h = document.createElement('div'); h.className = 'lll-uhead';
    h.innerHTML = '';  /* T8ax: the legacy "This room" link strip (Michelin, Photo Checker, ...) is retired; the wing label and breadcrumb carry navigation */
    if (old) old.remove();
  } catch (e) { /* keep the original header if anything goes wrong */ }
})();
