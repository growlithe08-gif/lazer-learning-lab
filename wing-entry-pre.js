/* T33-P2: runs in <head> before the page paints. It decides whether this page opens with its wing's entrance:
   'scene' the first time a visitor reaches this wing in a tab session, 'fade' just after a Hall of Doors portal (the scene already played),
   none on reduced motion, with the portal swirl switched off, or on a revisit. While an entrance is due the body stays hidden on the
   wing's shade; wing-entry.js shows it, and a timer shows it anyway after 2.6 s if anything fails. */
(function () {
  try {
    var d = document.documentElement, n = parseInt(d.getAttribute('data-lab-wing'), 10) || 0;
    if (/wing-experiences(\.html)?$/.test(location.pathname)) { var m = /[?&]wing=(\d+)/.exec(location.search); n = m ? +m[1] : 1; }
    if (!n) return;
    var SH = {1: '#1a3547', 2: '#1e3b43', 3: '#213e40', 4: '#1e432d', 5: '#333d24', 6: '#4b3816', 7: '#2e2041', 8: '#40212c', 9: '#46351b', 10: '#1d2f44', 11: '#204036', 12: '#214024', 13: '#3c3d24', 14: '#43231e', 15: '#412032', 16: '#2e3928', 17: '#443c1d', 18: '#473c1a', 19: '#4b3516', 20: '#3e232e', 21: '#323b26'};
    var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, off = false, portal = null, seen = true;
    try { off = localStorage.getItem('lll_portal_swirl') === 'off'; } catch (e) { /* storage off */ }
    try { portal = JSON.parse(sessionStorage.getItem('lll_portal_in') || 'null'); } catch (e) { /* storage off */ }
    try { seen = sessionStorage.getItem('lll_wing_in_' + n) === '1'; sessionStorage.setItem('lll_wing_in_' + n, '1'); } catch (e) { seen = true; }
    var fresh = portal && Date.now() - portal.t < 6000, mode = fresh && !rm ? 'fade' : (!seen && !rm && !off ? 'scene' : null);
    window.LLL_WING_ENTRY = { n: n, mode: mode, shade: SH[n] || '#0b1021' };
    if (!mode) return;
    d.classList.add('lll-entering'); d.style.backgroundColor = SH[n] || '#0b1021';
    var st = document.createElement('style'); st.textContent = 'html.lll-entering body{opacity:0!important}'; (document.head || d).appendChild(st);
    setTimeout(function () { d.classList.remove('lll-entering'); }, 2600);
  } catch (e) { /* never block the page */ }
})();
