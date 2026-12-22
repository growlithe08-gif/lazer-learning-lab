/* T8cz: terminal-by-terminal carrier rosters (departures vs arrivals) for the global hub airports.
   Data: airlines-directory-data.js (LLL_AIR_X.terminals) merged by aviation-merge.js. Mount point: #tm-root. */
(function () {
  'use strict';
  var D = window.LLL_AVIATION, X = window.LLL_AIR_X, root = document.getElementById('tm-root'); if (!D || !X || !D._merged || !root) return;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var NS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the terminal file</a>';
  var by = {}; D.airlines.forEach(function (a) { by[a.id] = a; });
  var HUBS = (window.LLL_HUBS || []).filter(function (h) { return X.terminals[h.iata]; });
  var qs = new URLSearchParams(location.search), want = (qs.get('hub') || '').toUpperCase().replace(/[^A-Z]/g, '');
  var st = { hub: HUBS.some(function (h) { return h.iata === want; }) ? want : 'SIN', t: '', mode: 'all', q: '' };
  root.innerHTML = '<h2>✈ Terminal rosters: departures and arrivals</h2><p class="tm-note">Pick a hub, then a terminal, to see which airlines depart from and arrive at it. Tap an airline to open its profile card. The lists show airlines from our directory; any other carrier, and any seasonal or recently changed assignment, reads Not in the terminal file. Terminal assignments are from the editors’ recall and change often, so confirm with the airport or your airline before you travel.</p>' +
    '<div class="tm-bar"><label for="tm-hub">Airport<select id="tm-hub">' + HUBS.map(function (h) { return '<option value="' + h.iata + '">' + esc(h.iata + ' · ' + h.name) + '</option>'; }).join('') + '</select></label>' +
    '<label for="tm-q">Find an airline<input id="tm-q" type="search" autocomplete="off" placeholder="Try Singapore Airlines or SQ"></label>' +
    '<div class="tm-mode" role="group" aria-label="Show"><button type="button" data-m="all" class="on">Departures and arrivals</button><button type="button" data-m="dep">Departures</button><button type="button" data-m="arr">Arrivals</button></div></div>' +
    '<p class="tm-note" id="tm-sum" role="status" aria-live="polite"></p><div class="tm-tabs" id="tm-tabs" role="tablist" aria-label="Terminals"></div><div id="tm-panel"></div>';
  var sel = root.querySelector('#tm-hub'), qi = root.querySelector('#tm-q'), tabs = root.querySelector('#tm-tabs'), panel = root.querySelector('#tm-panel'), sum = root.querySelector('#tm-sum');
  sel.value = st.hub;
  function match(id) { if (!st.q) return true; var a = by[id]; return !!a && fold(a.name + ' ' + a.iata + ' ' + a.icao).indexOf(st.q) >= 0; }
  function col(title, ids, tn) {
    var r = ids.filter(match);
    return '<div class="tm-col"><h3>' + esc(title) + ' <small>(' + r.length + ')</small></h3>' + (r.length ? '<ul class="tm-list">' + r.map(function (id) { var a = by[id]; return '<li><a href="aircraft-airlines.html#airlines-' + esc(id) + '" aria-label="' + esc(a.name) + ' profile card">' + (a.cc ? D.flag(a.cc) : '') + '<span>' + esc(a.name) + '</span><small>' + esc(a.iata) + '</small></a></li>'; }).join('') + '</ul>' : '<p class="tm-empty">' + (st.q ? 'No match in this terminal.' : NS) + '</p>') + '</div>';
  }
  function draw() {
    var T = X.terminals[st.hub] || [], h = HUBS.filter(function (x) { return x.iata === st.hub; })[0];
    if (!T.some(function (t) { return t.id === st.t; })) st.t = T[0].id;
    tabs.innerHTML = T.map(function (t) { return '<button type="button" class="tm-tab' + (t.id === st.t ? ' on' : '') + '" role="tab" aria-selected="' + (t.id === st.t) + '" data-t="' + esc(t.id) + '">' + esc(t.id === 'Main' ? 'Main terminal' : t.id) + '</button>'; }).join('');
    var t = T.filter(function (x) { return x.id === st.t; })[0], dep = t.dep || t.c, arr = t.arr || t.c;
    panel.innerHTML = '<h3 class="tm-h">' + esc(h ? h.name : st.hub) + ' · ' + esc(t.name) + '</h3><p class="tm-note">' + esc(t.note) + '</p>' + (t.c.length || t.dep || t.arr ? '<div class="tm-cols">' + (st.mode !== 'arr' ? col('Departures', dep, t.id) : '') + (st.mode !== 'dep' ? col('Arrivals', arr, t.id) : '') + '</div>' : '<p class="tm-empty">No scheduled airline roster here. ' + NS + '</p>');
    if (st.q) {
      var found = {}; T.forEach(function (x) { x.c.forEach(function (id) { if (match(id)) (found[id] = found[id] || []).push(x.id); }); });
      var ids = Object.keys(found);
      sum.innerHTML = ids.length ? ids.slice(0, 6).map(function (id) { var a = by[id], at = found[id], not = T.map(function (x) { return x.id; }).filter(function (i) { return at.indexOf(i) < 0; }); return '<b>' + esc(a.name) + '</b> (' + esc(a.iata) + '): departures and arrivals at ' + esc(at.join(', ')) + (not.length ? '; not listed at ' + esc(not.join(', ')) : ''); }).join('<br>') : 'No airline matching “' + esc(qi.value) + '” is listed at this airport. ' + NS;
    } else sum.textContent = T.length + (T.length === 1 ? ' terminal' : ' terminals') + ' at ' + (h ? h.name : st.hub) + '.';
  }
  sel.addEventListener('change', function () { st.hub = sel.value; st.t = ''; draw(); });
  qi.addEventListener('input', function () { st.q = fold(qi.value.trim()); draw(); });
  tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { st.t = b.dataset.t; draw(); } });
  root.querySelector('.tm-mode').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; st.mode = b.dataset.m; [].forEach.call(root.querySelectorAll('.tm-mode button'), function (x) { x.classList.toggle('on', x === b); }); draw(); });
  window.LLL_TM = { state: st, draw: draw };
  draw();
})();
