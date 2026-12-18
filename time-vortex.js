/* T13 Time Machine: choosing a door pulls the visitor's own explorer through a time vortex, then an arrival
   dispatch (year, place, atmosphere, first task) opens the era. Every word of the dispatch comes from the
   portal's own entry in time-portals.js; nothing here adds facts. Animated with transform and opacity only.
   Reduced motion: no vortex, the dispatch appears straight away. Esc, a click or a tap skips the vortex. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var DURATION = 1650, busy = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function scene(id) { var d = window.LLL_TIME_PORTALS; return d && d.scenes && d.scenes.filter(function (s) { return s.id === id; })[0]; }

  function avatarCanvas() {
    var c = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = 120 * dpr; c.height = 150 * dpr; c.className = 'tv-avatar'; c.setAttribute('aria-hidden', 'true');
    var g = c.getContext('2d'); g.scale(dpr, dpr);
    try {
      if (window.LLLX && LLLX.drawAvatar) { LLLX.drawAvatar(g, 60, 138, 2.6, LLLX.getAvatar ? LLLX.getAvatar() : null, 0, 1); return c; }
    } catch (e) { /* fall through to the plain figure */ }
    g.fillStyle = '#d8b46a'; g.beginPath(); g.arc(60, 40, 18, 0, 7); g.fill();
    g.fillStyle = '#1b2a48'; g.beginPath(); g.moveTo(36, 136); g.quadraticCurveTo(60, 50, 84, 136); g.fill();
    return c;
  }

  function dispatch(s) {
    var stage = document.querySelector('#time-portals .time-portal-interior'); if (!stage || !s) return;
    var old = stage.querySelector('.tv-dispatch'); if (old) old.remove();
    var first = s.steps && s.steps[0] ? s.steps[0] : null;
    var card = document.createElement('aside');
    card.className = 'tv-dispatch'; card.setAttribute('role', 'status');
    card.innerHTML = '<p class="tv-d-kicker">Arrival dispatch · ' + esc(s.kind || 'Time Machine') + '</p>' +
      '<h3 class="tv-d-title">' + esc(s.title) + '</h3>' +
      '<dl class="tv-d-grid">' +
      '<div><dt>Year</dt><dd>' + esc(s.year) + '</dd></div>' +
      '<div><dt>Location</dt><dd>' + esc(s.place) + '</dd></div>' +
      '<div><dt>Atmosphere</dt><dd>' + esc(s.cue) + '</dd></div>' +
      (first ? '<div><dt>Your first task</dt><dd><b>' + esc(first[0]) + '.</b> ' + esc(first[1]) + '</dd></div>' : '') +
      '</dl><button type="button" class="tv-d-close" aria-label="Close the arrival dispatch">Begin exploring</button>';
    stage.insertBefore(card, stage.firstChild);
    card.querySelector('.tv-d-close').addEventListener('click', function () { card.classList.add('tv-out'); setTimeout(function () { card.remove(); }, RM && RM.matches ? 0 : 220); });
  }

  function vortex(s, done) {
    if (busy) return; busy = true;
    var ov = document.createElement('div'); ov.className = 'tv-overlay'; ov.setAttribute('aria-hidden', 'true');
    var rings = ''; for (var i = 0; i < 7; i++) rings += '<i class="tv-ring" style="--i:' + i + '"></i>';
    ov.innerHTML = '<div class="tv-spiral"></div><div class="tv-rings">' + rings + '</div><div class="tv-core"></div>' +
      '<div class="tv-year">' + esc(s.year) + '</div><div class="tv-flash"></div>';
    ov.appendChild(avatarCanvas());
    document.body.appendChild(ov);
    var live = document.createElement('p'); live.className = 'tv-sr'; live.setAttribute('role', 'status'); live.textContent = 'Travelling to ' + s.year + ', ' + s.place + '.'; document.body.appendChild(live);
    var finished = false;
    function finish() {
      if (finished) return; finished = true; busy = false;
      ov.classList.add('tv-leave'); document.removeEventListener('keydown', key, true);
      setTimeout(function () { ov.remove(); live.remove(); }, 260);
      done();
    }
    function key(e) { if (e.key === 'Escape') finish(); }
    document.addEventListener('keydown', key, true); ov.addEventListener('click', finish);
    requestAnimationFrame(function () { ov.classList.add('tv-go'); });
    setTimeout(finish, DURATION);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#time-portals [data-portal]'); if (!b) return;
    var s = scene(b.dataset.portal); if (!s) return;
    if (RM && RM.matches) { dispatch(s); return; }
    vortex(s, function () { dispatch(s); });
  });
})();
