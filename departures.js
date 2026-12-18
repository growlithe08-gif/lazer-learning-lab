(function () {
  'use strict';
  var X = window.LLLX, sel = document.getElementById('dep-to'), info = document.getElementById('dep-info');
  var list = COUNTRIES.filter(function (c) { return AIRPORTS[c.code]; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  sel.innerHTML = list.map(function (c) { return '<option value="' + c.code + '">' + X.esc(c.flag + ' ' + c.name + ' · ' + AIRPORTS[c.code].iata) + '</option>'; }).join('');
  var want = (new URLSearchParams(location.search).get('to') || 'sg').toLowerCase(); if (AIRPORTS[want]) sel.value = want;
  function note() { var a = AIRPORTS[sel.value]; info.textContent = a ? a.name + ' · ' + a.city + (a.note ? ' · ' + a.note : '') : ''; }
  var S = window.LLL_AIRPORT_SPRITE, box = document.getElementById('dep-sprite'), cap = document.getElementById('dep-sprite-cap');
  function sprite() { if (!S) return; var cv = S.canvas(sel.value, 2), sp = S.spec(sel.value), a = AIRPORTS[sel.value]; box.replaceChildren(cv); cap.textContent = a.iata + ' · ' + a.name + (sp.label ? ' — ' + sp.label : ' — stylised terminal'); }
  sel.addEventListener('change', function () { note(); sprite(); }); note(); sprite();
  var gal = document.getElementById('dep-gallery');
  if (gal && S) {
    gal.innerHTML = list.map(function (c) { var a = AIRPORTS[c.code]; return '<button type="button" class="apt-card" data-code="' + c.code + '" aria-label="Choose ' + X.esc(c.name) + ', ' + X.esc(a.iata) + '"><span class="apt-thumb"></span><b>' + X.esc(a.iata) + '</b><small>' + X.esc(c.flag + ' ' + c.name) + '</small></button>'; }).join('');
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); var t = e.target.querySelector('.apt-thumb'); t.appendChild(S.canvas(e.target.dataset.code, 1)); } }); }, { rootMargin: '300px' }) : null;
    [].forEach.call(gal.children, function (b) { if (io) io.observe(b); else b.querySelector('.apt-thumb').appendChild(S.canvas(b.dataset.code, 1)); });
    gal.addEventListener('click', function (e) { var b = e.target.closest('.apt-card'); if (!b) return; sel.value = b.dataset.code; note(); sprite(); document.getElementById('dep-to').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  }
  function go(code) { if (window.lllFly) window.lllFly(code, code); }
  document.getElementById('dep-go').addEventListener('click', function () { go(sel.value); });
  document.getElementById('dep-sg').addEventListener('click', function () { sel.value = 'sg'; note(); go('sg'); });
  function stats() {
    var ch = Object.keys(X.chops()).length, k = X.trophies().filter(function (t) { return t.kind === 'keepsake'; }).length;
    document.getElementById('dep-stats').textContent = ch + ' landing chop' + (ch === 1 ? '' : 's') + ' · ' + k + ' keepsake' + (k === 1 ? '' : 's') + ' collected.';
  }
  stats(); document.addEventListener('lllx:change', stats);
})();
