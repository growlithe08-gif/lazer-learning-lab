/* T8cn: Wonders of the World room: filter cards + full modal (era/date, age, purpose, builder, preservation, location + Google Maps link, photo). */
(function () {
  'use strict';
  var W = window.LLL_WONDERS, host = document.getElementById('wonders-app'); if (!W || !host) return;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var GL = { ancient: 'Ancient World', new: 'New Seven Wonders' }, st = { g: 'all', s: 'all' };
  host.innerHTML = '<div class="wd-bar" role="group" aria-label="Filter wonders"></div><div class="wd-grid" id="wd-grid"></div><div class="wd-modal" id="wd-modal" hidden role="dialog" aria-modal="true" aria-labelledby="wd-title"></div>';
  var bar = host.querySelector('.wd-bar'), grid = host.querySelector('#wd-grid'), modal = host.querySelector('#wd-modal'), last = null;
  var F = [['g', 'all', 'All 14'], ['g', 'ancient', 'Ancient World (7)'], ['g', 'new', 'New Seven (7)'], ['s', 'Standing', 'Standing'], ['s', 'Ruins', 'Ruins'], ['s', 'Destroyed', 'Destroyed']];
  bar.innerHTML = F.map(function (f, i) { return '<button type="button" data-i="' + i + '" aria-pressed="' + ((f[0] === 'g' && f[1] === 'all') ? 'true' : 'false') + '">' + f[2] + '</button>'; }).join('') + '<span class="wd-count" id="wd-n" aria-live="polite"></span>';
  /* T25: every wonder has a Blender clay model (qa/blender/t25/wonders.py), a 12-frame turntable strip */
  function model(w, cls) { return '<span class="wd-model ' + (cls || '') + '" role="img" aria-label="' + esc(w.n) + ': clay model" style="background-image:url(assets/t25/wonders/' + esc(w.id) + '.webp)"></span>'; }
  function img(w) { return '<span class="wd-img"><img src="' + esc(w.photo) + '" alt="' + esc(w.n) + '" loading="lazy"></span>'; }
  function draw() {
    var l = W.filter(function (w) { return (st.g === 'all' || w.g === st.g) && (st.s === 'all' || w.state === st.s); });
    grid.innerHTML = l.map(function (w) { return '<button type="button" class="wd-card" data-id="' + w.id + '">' + model(w, 'wd-card-model') + '<span class="wd-body"><span class="wd-grp">' + GL[w.g] + '</span><b>' + esc(w.n) + '</b><small>' + esc(w.when) + ' · ' + esc(w.loc) + '</small><span class="wd-badge wd-' + w.state + '">' + w.state + '</span></span></button>'; }).join('');
    document.getElementById('wd-n').textContent = l.length + ' shown';
  }
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-i]'); if (!b) return; var f = F[+b.dataset.i];
    if (f[0] === 'g') { st.g = f[1]; st.s = 'all'; } else { st.s = f[1]; st.g = 'all'; }
    [].forEach.call(bar.querySelectorAll('[data-i]'), function (x) { var g = F[+x.dataset.i]; x.setAttribute('aria-pressed', ((g[0] === 'g' && g[1] === st.g && st.s === 'all') || (g[0] === 's' && g[1] === st.s)) ? 'true' : 'false'); }); draw();
  });
  function open(id) {
    var w = W.filter(function (x) { return x.id === id; })[0]; if (!w) return; last = document.activeElement;
    modal.innerHTML = '<div class="wd-m"><button type="button" class="wd-x" data-x aria-label="Close">×</button><div class="wd-photo"><a class="wd-full" href="' + esc(w.photo) + '" target="_blank" rel="noopener"><img src="' + esc(w.photo) + '" alt="Photograph: ' + esc(w.n) + '"></a>' + model(w, 'wd-dock') + '<span class="wd-dock-hint">Drag the model to turn it</span></div><div><span class="wd-grp">' + GL[w.g] + '</span><h2 id="wd-title">' + esc(w.n) + '</h2><span class="wd-badge wd-' + w.state + '">' + w.state + '</span><p>' + esc(w.d) + '</p><dl><dt>Built</dt><dd>' + esc(w.when) + '</dd><dt>Approximate age</dt><dd>' + esc(w.age) + '</dd><dt>Original purpose</dt><dd>' + esc(w.purpose) + '</dd><dt>Builder / civilisation</dt><dd>' + esc(w.builder) + '</dd><dt>Preservation</dt><dd>' + w.state + '</dd><dt>Location</dt><dd>' + esc(w.loc) + '</dd></dl><a class="wd-map" href="https://www.google.com/maps/search/?api=1&query=' + w.lat + ',' + w.lng + '" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div></div>';
    modal.hidden = false; modal.querySelector('[data-x]').focus({ preventScroll: true });
    var ph = modal.querySelector('.wd-photo'), pim = ph.querySelector('img'), dk = ph.querySelector('.wd-dock');
    pim.onerror = function () { ph.classList.add('no-photo'); };
    var fr = 0, drag = null, setF = function (f) { fr = ((f % 12) + 12) % 12; dk.style.backgroundPosition = (fr / 11 * 100) + '% 0'; };
    dk.addEventListener('pointerdown', function (e) { drag = e.clientX; dk.classList.add('is-drag'); try { dk.setPointerCapture(e.pointerId); } catch (x) { } });
    dk.addEventListener('pointermove', function (e) { if (drag === null) return; var d = Math.round((e.clientX - drag) / 18); if (d) { setF(fr + d); drag = e.clientX; } });
    dk.addEventListener('pointerup', function () { drag = null; });
  }
  function close() { modal.hidden = true; if (last && last.focus) last.focus({ preventScroll: true }); }
  grid.addEventListener('click', function (e) { var c = e.target.closest('.wd-card'); if (c) open(c.dataset.id); });
  modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('[data-x]')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  draw(); var h = location.hash.replace('#', ''); if (h) open(h);
})();
