/* T33-P2 wing entrance. On every page of a wing:
   1. the entrance: the wing's own scene (wing-scenes.js) the first time in a tab session, or a fade from the wing's shade after a portal;
      a tap, click, key or wheel skips it;
   2. a curiosity hook at the top: District › Wing, the room's hook (room-hooks.js) or the wing's, the Wing Director, and every room of the wing.
   Data: campus-map.js (scripts/build_campus.py). */
(function () {
  'use strict';
  var E = window.LLL_WING_ENTRY || {}, C = window.LLL_CAMPUS, d = document.documentElement;
  function unhide() { d.classList.remove('lll-entering'); d.style.backgroundColor = ''; }
  if (!C || !E.n) { unhide(); return; }
  var w = null; C.wings.forEach(function (x) { if (x.n === E.n) w = x; });
  if (!w) { unhide(); return; }
  var dist = C.districts[w.district - 1];
  /* T33-P3 council default: page chips and accents follow the district colour */
  d.style.setProperty('--lll-dist', dist.color); d.style.setProperty('--lll-dist-accent', dist.accent);
  var page = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  if (!document.querySelector('link[href="wing-entry.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'wing-entry.css'; document.head.appendChild(l); }

  /* 1. entrance */
  var WS = window.LLL_WING_SCENES;
  if (E.mode === 'scene' && WS && WS.scenes[w.n]) {
    var p = WS.play(w.n, {}); unhide();
    var evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var skip = function () { evs.forEach(function (t) { removeEventListener(t, skip, true); }); if (p) p.skip(); };
    evs.forEach(function (t) { addEventListener(t, skip, { capture: true, passive: true }); });
    setTimeout(function () { evs.forEach(function (t) { removeEventListener(t, skip, true); }); }, 1600);
  } else if (E.mode === 'fade' && !document.querySelector('script[src="lll-director.js"]')) {
    var v = document.createElement('div'); v.className = 'lll-wing-veil'; v.style.background = E.shade; v.setAttribute('aria-hidden', 'true');
    document.body.appendChild(v); unhide();
    requestAnimationFrame(function () { requestAnimationFrame(function () { v.classList.add('out'); setTimeout(function () { v.remove(); }, 600); }); });
  } else unhide();

  /* 2. curiosity hook, Director and every room */
  var entrance = /^wing-experiences(\.html)?$/.test(page);
  var hooks = window.LLL_ROOM_HOOKS || {};
  var hook = entrance ? w.hook : (hooks[page] || w.hook);
  var rooms = w.rooms || [];
  var band = document.createElement('aside');
  band.className = 'lll-hook'; band.setAttribute('aria-label', 'Curiosity hook and wing rooms');
  band.style.setProperty('--wc', w.color); band.style.setProperty('--ws', w.shade);
  band.innerHTML =
    '<p class="lll-hook-where"><a href="index.html#district-' + dist.n + '">District ' + esc(dist.roman) + ' · ' + esc(dist.name) + '</a>' +
    '<span aria-hidden="true"> › </span><a href="' + esc(w.entrance) + '">Wing ' + pad(w.n) + ' · ' + esc(w.name) + '</a></p>' +
    '<p class="lll-hook-q"><span class="lll-hook-mark" aria-hidden="true">' + esc(w.glyph) + '</span><span>' + esc(hook) + '</span></p>' +
    '<div class="lll-hook-dir"><img alt="" width="30" height="54" loading="lazy" decoding="async" src="assets/t21/portrait/wing-' + w.n + '.webp">' +
    '<p><b>' + esc(w.director.name) + '</b> <small>Wing Director · ' + esc(w.director.role) + (entrance ? ' · District Dean ' + esc(dist.dean.name) : '') + '</small></p>' +
    '<details class="lll-hook-rooms"' + (entrance ? ' open' : '') + '><summary>All ' + rooms.length + ' room' + (rooms.length === 1 ? '' : 's') + ' in Wing ' + pad(w.n) + '</summary><ol>' +
    (function () {
      var li = function (r) { return '<li><a href="' + esc(r[1]) + '"' + (r[1] === page ? ' aria-current="page"' : '') + '>' + esc(r[0]) + '</a></li>'; };
      if (!w.groups || !w.groups.length) return rooms.map(li).join('');
      /* T33-P3 council default: a big wing's rooms grouped by sport */
      var byFile = {}; rooms.forEach(function (r) { byFile[r[1]] = r; });
      return w.groups.map(function (g) { return '<li class="lll-hook-group"><span>' + esc(g[0]) + '</span><ol>' + g[1].filter(function (f) { return byFile[f]; }).map(function (f) { return li(byFile[f]); }).join('') + '</ol></li>'; }).join('');
    })() +
    '</ol></details></div>' + (function () {
      /* T33-P2 council: position cue and previous / next room inside the wing */
      var i = -1; rooms.forEach(function (r, k) { if (r[1] === page) i = k; });
      if (entrance || i < 0) return '';
      var prev = rooms[(i - 1 + rooms.length) % rooms.length], next = rooms[(i + 1) % rooms.length];
      return '<p class="lll-hook-pos">Room ' + pad(i + 1) + ' of ' + pad(rooms.length) + ' in Wing ' + pad(w.n) + '</p>' +
        (rooms.length > 1 ? '<nav class="lll-hook-nav" aria-label="Rooms in this wing"><a href="' + esc(prev[1]) + '" rel="prev">‹ ' + esc(prev[0]) + '</a><a href="' + esc(next[1]) + '" rel="next">' + esc(next[0]) + ' ›</a><a href="' + esc(w.entrance) + '">Wing ' + pad(w.n) + ' entrance</a></nav>' : '');
    })();
  var img = band.querySelector('img'); img.addEventListener('error', function () { img.remove(); });
  /* T33-P3 council defaults: on phones the hook comes before the diorama band; the band's title is dropped
     when it only repeats the page's H1, so each room has one headline */
  var phone = window.matchMedia && window.matchMedia('(max-width: 600px)');
  function tidy() {
    var lx = document.querySelector('.lx-band');
    if (lx && phone && phone.matches && lx.parentNode === band.parentNode && (lx.compareDocumentPosition(band) & 4)) lx.parentNode.insertBefore(band, lx);
    var t = lx && lx.querySelector('.lx-title'), h = document.querySelector('main h1');
    if (t && h && t.textContent.trim().toLowerCase() === h.textContent.trim().toLowerCase()) t.classList.add('lx-title-dup');
  }
  try { var mo = new MutationObserver(tidy); mo.observe(document.body, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 5000); } catch (e) {}
  addEventListener('load', tidy);
  var intro = entrance && document.getElementById('wing-intro');
  var main = document.querySelector('main');
  if (intro && intro.parentNode) intro.parentNode.insertBefore(band, intro.nextSibling);
  else if (main) main.insertBefore(band, main.firstChild);
  else document.body.insertBefore(band, document.body.firstChild);
})();
