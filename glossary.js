/* Cross-sport glossary: searchable, filterable by sport. Data: glossary-data.js */
(function () {
  'use strict';
  var G = window.LLL_GLOSSARY || [], root = document.getElementById('gl-app'); if (!root) return;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sports = []; G.forEach(function (g) { g.m.forEach(function (x) { if (sports.indexOf(x[0]) < 0) sports.push(x[0]); }); });
  var order = ['Football', 'Formula 1', 'Cricket', 'Tennis', 'Basketball', 'Baseball', 'American football', 'Golf', 'Cycling', 'MotoGP', 'World Rally', 'Boxing', 'MMA', 'Chess', 'Athletics', 'Olympics'];
  sports.sort(function (a, b) { var i = order.indexOf(a), j = order.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || (a < b ? -1 : 1); });
  var state = { q: '', s: '', multi: false };
  root.innerHTML = '<div class="gl-bar"><input id="gl-q" type="search" placeholder="Try: hat-trick, clean sheet, pole, maiden over" aria-label="Search terms"></div>' +
    '<div class="gl-chips" id="gl-chips" role="group" aria-label="Filter by sport"><button type="button" class="gl-chip" data-s="" aria-pressed="true">All sports</button><button type="button" class="gl-chip" data-m="1" aria-pressed="false">Same word, different game</button>' +
    sports.map(function (s) { return '<button type="button" class="gl-chip" data-s="' + esc(s) + '" aria-pressed="false">' + esc(s) + '</button>'; }).join('') + '</div>' +
    '<p class="gl-count" id="gl-count" aria-live="polite"></p><div class="gl-grid" id="gl-grid"></div>';
  var grid = root.querySelector('#gl-grid'), count = root.querySelector('#gl-count');
  function distinct(g) { return g.m.length > 1; }
  function render() {
    var q = state.q.toLowerCase().trim();
    var rows = G.filter(function (g) {
      if (state.multi && !distinct(g)) return false;
      if (state.s && !g.m.some(function (x) { return x[0] === state.s; })) return false;
      if (!q) return true;
      var hay = (g.t + ' ' + g.m.map(function (x) { return x[0] + ' ' + x[1]; }).join(' ')).toLowerCase(); return q.split(/\s+/).every(function (w) { return new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(hay); });
    });
    count.textContent = rows.length + ' of ' + G.length + ' terms';
    grid.innerHTML = rows.length ? rows.map(function (g) {
      var ms = state.s ? g.m.filter(function (x) { return x[0] === state.s; }).concat(g.m.filter(function (x) { return x[0] !== state.s; })) : g.m;
      return '<article class="gl-card' + (distinct(g) ? ' gl-multi' : '') + '" id="t-' + esc(g.t.toLowerCase().replace(/[^a-z0-9]+/g, '-')) + '"><h3>' + esc(g.t) + (distinct(g) ? '<span class="gl-flag">' + g.m.length + ' MEANINGS</span>' : '') + '</h3>' +
        ms.map(function (x) { return '<p class="gl-m"><span class="gl-s">' + esc(x[0]) + '</span>' + esc(x[1]) + '</p>'; }).join('') + '</article>';
    }).join('') : '<p class="gl-empty">No term matches that search yet. Not yet sourced: tell the keeper which word you were after.</p>';
  }
  root.querySelector('#gl-q').addEventListener('input', function (e) { state.q = e.target.value; render(); });
  root.querySelector('#gl-chips').addEventListener('click', function (e) {
    var b = e.target.closest('.gl-chip'); if (!b) return;
    if (b.dataset.m) { state.multi = !state.multi; b.setAttribute('aria-pressed', state.multi); }
    else { state.s = b.dataset.s; [].forEach.call(root.querySelectorAll('.gl-chip[data-s]'), function (x) { x.setAttribute('aria-pressed', x.dataset.s === state.s ? 'true' : 'false'); }); }
    render();
  });
  var h = decodeURIComponent((location.hash || '').replace(/^#(t-|q\/)?/, '')); if (h && location.hash.indexOf('#q/') === 0) { state.q = h; root.querySelector('#gl-q').value = h; }
  render();
  if (location.hash.indexOf('#t-') === 0) { var el = document.getElementById(location.hash.slice(1)); if (el) { el.scrollIntoView({ block: 'center' }); el.style.outline = '2px solid #ffb347'; } }
})();
