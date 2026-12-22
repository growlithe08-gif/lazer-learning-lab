/* Alliances Command Room: Bloc Spotlight map, Overlap Checker, accession-log dossiers and the Bloc Party game.
   Reads ALLIANCES (data.js) and LLL_ALLIANCE_DOSSIER (alliances-accession-data.js). Nothing here is invented:
   anything the data does not state is shown as "Not stated in the data". */
(function () {
  'use strict';
  if (typeof ALLIANCES === 'undefined' || typeof COUNTRIES === 'undefined') return;
  var DOS = window.LLL_ALLIANCE_DOSSIER || {}, NYS = 'Not stated in the data';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  var byCode = {}; COUNTRIES.forEach(function (c) { byCode[c.code] = c; });
  var nameOf = function (k) { return byCode[k] ? byCode[k].name : k; };
  var link = function (k) { return '<a class="bc-cl" href="research-log.html?c=' + esc(k) + '" title="Open ' + esc(nameOf(k)) + '’s Research Log">' + esc(nameOf(k)) + '</a>'; };
  var A = {}; ALLIANCES.forEach(function (a) { A[a.id] = a; });
  var STATUS = { founding: 'Founding member', member: 'Current member', observer: 'Observer', partner: 'Dialogue or associated partner', former: 'Former member' };

  function statusOf(a, code) {
    var d = DOS[a.id], mem = a.members.indexOf(code) >= 0;
    if (mem) return d && d.founding && d.founding.indexOf(code) >= 0 ? 'founding' : 'member';
    if ((a.partners || []).indexOf(code) >= 0) return 'partner';
    if ((a.observers || []).indexOf(code) >= 0) return 'observer';
    if ((a.left || []).some(function (l) { return l.code === code; })) return 'former';
    return null;
  }

  /* ---------- mount points ---------- */
  var anchor = document.querySelector('.ally-lookup'); if (!anchor) return;
  var cmd = document.createElement('div'); cmd.id = 'bloc-command'; cmd.className = 'bc-wrap';
  cmd.innerHTML =
    '<div class="bc-card" id="bc-spot"><div class="bc-head"><span class="bc-eyebrow">Bloc Spotlight</span><h2>Where each bloc reaches</h2>' +
    '<p>Pick an alliance and every member state lights up on the map. Gold marks founding members, teal current members, silver observers and partners.</p></div>' +
    '<div class="bc-pick" id="bc-pick" role="group" aria-label="Choose an alliance"></div>' +
    '<div class="bc-mapbox"><svg id="bc-map" viewBox="0 0 1000 395" role="img" aria-label="World map highlighting the member states of the chosen alliance"></svg></div>' +
    '<div class="bc-legend" id="bc-legend" aria-live="polite"></div>' +
    '<p class="bc-readout" id="bc-readout" aria-live="polite">Select a country on the map to see its status in this bloc.</p>' +
    '<div class="bc-undrawn" id="bc-undrawn"></div></div>' +
    '<div class="bc-card" id="bc-overlap"><div class="bc-head"><span class="bc-eyebrow">Overlap Checker</span><h2>Which clubs do two countries share?</h2>' +
    '<p>Choose one country to see its alliances, or two to compare where they overlap and where they differ.</p></div>' +
    '<div class="bc-sel"><label>Country A<select id="bc-a"></select></label><label>Country B <small>(optional)</small><select id="bc-b"></select></label></div>' +
    '<div id="bc-ov-out" class="bc-ov-out" aria-live="polite"></div></div>' +
    '<div class="bc-card" id="bc-party"><div class="bc-head"><span class="bc-eyebrow">Bloc Party</span><h2>Treaty &amp; Alliance Detective</h2>' +
    '<p>Five scenarios: match treaties, headquarters, member combinations and joining years to the right alliance. Score four or more to earn the Bloc Party Diplomat trophy for your Study Room shelf.</p></div>' +
    '<div id="bc-game"></div></div>';
  anchor.parentNode.insertBefore(cmd, anchor);

  /* ---------- Bloc Spotlight ---------- */
  var order = (typeof alliancesOrdered === 'function' ? alliancesOrdered() : ALLIANCES);
  var current = (location.hash || '').replace('#', '');
  if (!A[current]) current = 'nato';
  $('bc-pick').innerHTML = order.map(function (a) { return '<button type="button" class="bc-chip" data-id="' + esc(a.id) + '" aria-pressed="false">' + esc(a.icon) + ' ' + esc(a.short) + '</button>'; }).join('');

  var shapes = [], svg = $('bc-map'), pathEls = {};
  var X = function (lon) { return ((lon + 180) * 1000 / 360).toFixed(1); }, Y = function (lat) { return ((84 - lat) * 1000 / 360).toFixed(1); };
  function drawShapes() {
    if (typeof WORLD_SHAPES === 'undefined') return;
    var html = '';
    WORLD_SHAPES.forEach(function (s, i) {
      var d = '';
      s[2].forEach(function (r) {
        // unwrap longitudes across the antimeridian, then draw the ring again shifted by one world width
        var xs = [], prev = null, off = 0, mn = 1e9, mx = -1e9;
        for (var k = 0; k < r.length; k += 2) { var lon = r[k]; if (prev !== null) { if (lon - prev > 180) off -= 360; else if (prev - lon > 180) off += 360; } prev = lon; var u = lon + off; xs.push(u); if (u < mn) mn = u; if (u > mx) mx = u; }
        var shifts = [0]; if (mx > 180) shifts.push(-360); if (mn < -180) shifts.push(360);
        shifts.forEach(function (sh) { for (var q = 0; q < xs.length; q++) d += (q ? 'L' : 'M') + X(xs[q] + sh) + ' ' + Y(r[q * 2 + 1]); d += 'Z'; });
      });
      html += '<path d="' + d + '" data-i="' + i + '" data-code="' + esc(s[0] || '') + '" class="bc-land"><title>' + esc(s[1]) + '</title></path>';
    });
    svg.innerHTML = html;
    Array.prototype.forEach.call(svg.querySelectorAll('path'), function (p) { shapes.push(p); });
  }
  function paint(id) {
    var a = A[id]; if (!a) return; current = id;
    Array.prototype.forEach.call($('bc-pick').children, function (b) { var on = b.dataset.id === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    var drawn = {}, cnt = { founding: 0, member: 0, observer: 0, partner: 0, former: 0 };
    shapes.forEach(function (p) {
      var k = p.dataset.code, st = k ? statusOf(a, k) : null;
      p.setAttribute('class', 'bc-land' + (st ? ' st-' + st : ''));
      if (k) drawn[k] = 1;
      var t = p.querySelector('title'); if (t && k) t.textContent = nameOf(k) + (st ? ' — ' + STATUS[st] : '');
    });
    var codes = {}; a.members.concat(a.partners || [], a.observers || [], (a.left || []).map(function (l) { return l.code; })).forEach(function (k) { codes[k] = 1; });
    var undrawn = [];
    Object.keys(codes).forEach(function (k) { var st = statusOf(a, k); if (st) cnt[st]++; if (!drawn[k]) undrawn.push(k); });
    var d = DOS[id], hasF = d && d.founding;
    $('bc-legend').innerHTML = '<strong>' + esc(a.name) + '</strong> · ' + (hasF ? '<span class="bc-key f"></span>Founding ' + cnt.founding + ' · ' : '') + '<span class="bc-key m"></span>Current ' + (cnt.member) + ' · <span class="bc-key o"></span>Observers &amp; partners ' + (cnt.observer + cnt.partner) + (cnt.former ? ' · <span class="bc-key x"></span>Former ' + cnt.former : '') +
      (hasF ? '' : ' <em>(founding members are not marked for this bloc)</em>');
    $('bc-undrawn').innerHTML = undrawn.length ? '<small>Too small to draw at this scale:</small> ' + undrawn.map(function (k) { var st = statusOf(a, k); return '<a class="bc-cl st-' + st + '" href="research-log.html?c=' + esc(k) + '">' + esc(nameOf(k)) + '</a>'; }).join(' ') : '';
    $('bc-readout').textContent = 'Select a country on the map to see its status in this bloc.';
  }
  svg.addEventListener('click', function (e) {
    var p = e.target.closest('path'); if (!p) return; var k = p.dataset.code, a = A[current];
    if (!k) { $('bc-readout').textContent = p.querySelector('title').textContent + ' is not on our 195-country roster.'; return; }
    var st = statusOf(a, k);
    $('bc-readout').innerHTML = '<strong>' + esc(nameOf(k)) + '</strong> — ' + (st ? esc(STATUS[st]) : 'not a member of ' + esc(a.short)) + ' of ' + esc(a.short) + (a.memberNotes && a.memberNotes[k] ? ' (' + esc(a.memberNotes[k]) + ')' : '') + '. <a href="research-log.html?c=' + esc(k) + '">Open its Research Log →</a>';
  });
  $('bc-pick').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]'); if (!b) return; paint(b.dataset.id);
    if (location.hash !== '#' + b.dataset.id) { try { history.replaceState(null, '', '#' + b.dataset.id); } catch (x) {} window.dispatchEvent(new Event('hashchange')); }
  });
  window.addEventListener('hashchange', function () { var h = location.hash.replace('#', ''); if (A[h] && h !== current) paint(h); });
  drawShapes(); paint(current);

  /* ---------- Overlap Checker ---------- */
  var opts = COUNTRIES.slice().sort(function (x, y) { return x.name.localeCompare(y.name); }).map(function (c) { return '<option value="' + esc(c.code) + '">' + esc(c.name) + '</option>'; }).join('');
  $('bc-a').innerHTML = '<option value="">Choose a country…</option>' + opts; $('bc-b').innerHTML = '<option value="">None (just Country A)</option>' + opts;
  var badge = function (st) { return '<span class="bc-st st-' + st + '">' + esc(STATUS[st]) + '</span>'; };
  function overlap() {
    var a = $('bc-a').value, b = $('bc-b').value, out = $('bc-ov-out');
    if (!a) { out.innerHTML = '<p class="bc-hint">Choose Country A to begin.</p>'; return; }
    var rows = ALLIANCES.map(function (x) { return { a: x, sa: statusOf(x, a), sb: b ? statusOf(x, b) : null }; });
    var li = function (r, side) { var s = r['s' + side]; return '<li><a href="alliances.html#' + esc(r.a.id) + '">' + esc(r.a.icon) + ' ' + esc(r.a.short) + '</a> ' + badge(s) + '</li>'; };
    if (!b) {
      var mine = rows.filter(function (r) { return r.sa; });
      out.innerHTML = '<h3>' + link(a) + ' belongs to ' + mine.length + ' of ' + ALLIANCES.length + ' alliances here</h3><ul class="bc-list">' + mine.map(function (r) { return li(r, 'a'); }).join('') + '</ul>' + (mine.length ? '' : '<p class="bc-hint">No alliance on this page lists it.</p>');
      return;
    }
    if (a === b) { out.innerHTML = '<p class="bc-hint">Choose two different countries to compare.</p>'; return; }
    var shared = rows.filter(function (r) { return r.sa && r.sb; }), onlyA = rows.filter(function (r) { return r.sa && !r.sb; }), onlyB = rows.filter(function (r) { return !r.sa && r.sb; });
    out.innerHTML = '<h3>' + link(a) + ' and ' + link(b) + ' share ' + shared.length + ' alliance' + (shared.length === 1 ? '' : 's') + '</h3>' +
      '<div class="bc-three"><div><h4>Shared</h4><ul class="bc-list">' + (shared.map(function (r) { return '<li><a href="alliances.html#' + esc(r.a.id) + '">' + esc(r.a.icon) + ' ' + esc(r.a.short) + '</a> <small>' + esc(nameOf(a)) + ': ' + esc(STATUS[r.sa]) + ' · ' + esc(nameOf(b)) + ': ' + esc(STATUS[r.sb]) + '</small></li>'; }).join('') || '<li class="bc-hint">None</li>') + '</ul></div>' +
      '<div><h4>Only ' + esc(nameOf(a)) + '</h4><ul class="bc-list">' + (onlyA.map(function (r) { return li(r, 'a'); }).join('') || '<li class="bc-hint">None</li>') + '</ul></div>' +
      '<div><h4>Only ' + esc(nameOf(b)) + '</h4><ul class="bc-list">' + (onlyB.map(function (r) { return li(r, 'b'); }).join('') || '<li class="bc-hint">None</li>') + '</ul></div></div>';
  }
  $('bc-a').addEventListener('change', overlap); $('bc-b').addEventListener('change', overlap); overlap();

  /* ---------- Bloc dossier (inside each alliance panel) ---------- */
  var panel = $('alliance-panel'), busy = false;
  function dossier() {
    if (busy || !panel) return; var tab = document.querySelector('#alliance-tabs .week-tab.active'); if (!tab) return;
    var a = A[tab.dataset.id], d = DOS[a && a.id]; if (!a) return;
    busy = true;
    try {
      var old = panel.querySelector('.bc-dossier'); if (old && old.dataset.id === a.id) return; if (old) old.remove();
      var host = panel.querySelector('.ally-facts'); if (!host) return;
      var h;
      if (!d) h = '<section class="bc-dossier" data-id="' + esc(a.id) + '"><h3>Accession log</h3><p class="bc-hint"><span class="bc-nys">' + NYS + '</span> The wave-by-wave joining record for this bloc has not been sourced yet.</p></section>';
      else {
        var logged = {}; d.log.forEach(function (l) { l.codes.forEach(function (k) { logged[k] = 1; }); });
        var gap = a.members.filter(function (k) { return !logged[k]; }).length;
        var items = d.log.map(function (l) {
          var names = l.codes.map(link).concat(l.who ? [esc(l.who)] : []).join(', ');
          return '<li class="bc-w ' + esc(l.kind) + '"><span class="bc-yr">' + esc(l.y) + '</span><div><strong>' + esc(l.what) + '</strong>' + (names ? '<p class="bc-names">' + names + '</p>' : '') +
            '<p class="bc-why"><em>Why:</em> ' + (l.why === NYS ? '<span class="bc-nys">' + NYS + '</span>' : esc(l.why)) + '</p></div></li>';
        }).join('');
        h = '<section class="bc-dossier" data-id="' + esc(a.id) + '"><h3>Bloc dossier</h3>' +
          '<div class="bc-badges"><span class="bc-badge mandate">' + esc(d.mandate) + '</span><span class="bc-badge">Founded: ' + esc(a.founded) + '</span><span class="bc-badge">Treaty: ' + esc(d.treaty) + '</span><span class="bc-badge">HQ: ' + esc(a.hq) + '</span></div>' +
          '<p class="bc-found"><strong>Founding members:</strong> ' + d.founding.map(link).join(', ') + '. <small>' + esc(d.foundingNote || '') + '</small></p>' +
          '<h3>Chronological Accession &amp; Membership Log</h3><ol class="bc-log">' + items + '</ol>' +
          (gap ? '<p class="bc-hint">Joining years for the other ' + gap + ' member' + (gap === 1 ? '' : 's') + ': <span class="bc-nys">' + NYS + '</span></p>' : '') +
          '<p><a class="btn" href="' + esc(d.archive) + '" target="_blank" rel="noopener noreferrer">Read the Full Primary Archive →</a></p></section>';
      }
      host.insertAdjacentHTML('afterend', h);
    } finally { busy = false; }
  }
  if (panel) { new MutationObserver(function () { dossier(); }).observe(panel, { childList: true }); dossier(); }

  /* ---------- Bloc Party ---------- */
  var Q = {
    pick: function (arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    shuffle: function (arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  };
  var DOSIDS = Object.keys(DOS);
  var HQ = { asean: 'Jakarta', au: 'Addis Ababa', arableague: 'Cairo', mercosur: 'Montevideo', oas: 'Washington, D.C.', un: 'New York City', commonwealth: 'London', apec: 'Singapore' };
  function blocOptions(answer) { var others = Q.shuffle(DOSIDS.filter(function (i) { return i !== answer; })).slice(0, 3); return Q.shuffle([answer].concat(others)).map(function (i) { return { v: i, t: A[i].short + ' — ' + A[i].name }; }); }
  function qTreaty() { var id = Q.pick(DOSIDS.filter(function (i) { return DOS[i].treaty.indexOf('No ') !== 0 && DOS[i].treaty.indexOf('Not a') !== 0; })); return { p: 'Which alliance rests on this founding document? “' + DOS[id].treaty + '”', ans: id, opts: blocOptions(id), why: A[id].name + ' · ' + DOS[id].treaty }; }
  function qHQ() { var id = Q.pick(Object.keys(HQ)); return { p: 'Which alliance has its headquarters in ' + HQ[id] + '?', ans: id, opts: blocOptions(id), why: A[id].name + ' · HQ: ' + A[id].hq }; }
  function qCombo() {
    for (var n = 0; n < 400; n++) {
      var id = Q.pick(DOSIDS), x = A[id], ds = Q.shuffle(DOSIDS.filter(function (i) { return i !== id; })).slice(0, 3);
      var m = Q.shuffle(x.members); var ca = m[0], cb = m[1], cc = Q.pick(COUNTRIES).code; if (!ca || !cb || x.members.indexOf(cc) >= 0) continue;
      var ok = ds.every(function (i) { var y = A[i]; return !(y.members.indexOf(ca) >= 0 && y.members.indexOf(cb) >= 0 && y.members.indexOf(cc) < 0); });
      if (!ok) continue;
      return { p: 'Which alliance includes ' + nameOf(ca) + ' and ' + nameOf(cb) + ' but not ' + nameOf(cc) + '?', ans: id, opts: Q.shuffle([id].concat(ds)).map(function (i) { return { v: i, t: A[i].short + ' — ' + A[i].name }; }), why: A[id].short + ' lists ' + nameOf(ca) + ' and ' + nameOf(cb) + ' as members; ' + nameOf(cc) + ' is not a member.' };
    }
    return null;
  }
  function qJoin() {
    var pool = []; DOSIDS.forEach(function (i) { DOS[i].log.forEach(function (l) { if (l.kind === 'join' && l.codes.length === 1 && A[i].members.indexOf(l.codes[0]) >= 0) pool.push({ id: i, l: l }); }); });
    var s = Q.pick(pool), x = A[s.id], k = s.l.codes[0];
    var sameYear = {}; DOS[s.id].log.forEach(function (l) { if (l.y === s.l.y) l.codes.forEach(function (c) { sameYear[c] = 1; }); });
    var d = Q.shuffle(x.members.filter(function (c) { return !sameYear[c]; })).slice(0, 3);
    return { p: 'Which of these countries joined ' + x.short + ' in ' + s.l.y + '?', ans: k, opts: Q.shuffle([k].concat(d)).map(function (c) { return { v: c, t: nameOf(c) }; }), why: nameOf(k) + ' joined ' + x.short + ' in ' + s.l.y + '. ' + (s.l.why === NYS ? '' : s.l.why) };
  }
  function qYear() {
    var pool = []; DOSIDS.forEach(function (i) { DOS[i].log.forEach(function (l) { if (l.kind === 'join' && l.codes.length && DOS[i].log.filter(function (z) { return z.kind === 'join'; }).length >= 4) pool.push({ id: i, l: l }); }); });
    var s = Q.pick(pool), k = Q.pick(s.l.codes), years = Array.from(new Set(DOS[s.id].log.map(function (l) { return l.y; })));
    var d = Q.shuffle(years.filter(function (y) { return y !== s.l.y; })).slice(0, 3); if (d.length < 3) return null;
    return { p: 'In which year did ' + nameOf(k) + ' join ' + A[s.id].short + '?', ans: String(s.l.y), opts: Q.shuffle([s.l.y].concat(d)).map(function (y) { return { v: String(y), t: String(y) }; }), why: nameOf(k) + ' joined ' + A[s.id].short + ' in ' + s.l.y + '.' };
  }
  var state = null;
  function newGame() {
    var qs = [qTreaty(), qHQ(), qCombo(), qJoin(), qYear()].filter(Boolean), tries = 0;
    while (qs.length < 5 && tries++ < 20) qs.push(qJoin());
    state = { qs: Q.shuffle(qs), i: 0, score: 0 }; ask();
  }
  function ask() {
    var g = $('bc-game'), q = state.qs[state.i];
    g.innerHTML = '<p class="bc-prog">Question ' + (state.i + 1) + ' of ' + state.qs.length + ' · Score ' + state.score + '</p><h3 class="bc-q">' + esc(q.p) + '</h3><div class="bc-opts">' +
      q.opts.map(function (o) { return '<button type="button" class="bc-opt" data-v="' + esc(o.v) + '">' + esc(o.t) + '</button>'; }).join('') + '</div><p class="bc-fb" id="bc-fb" role="status" aria-live="polite"></p>';
  }
  function finish() {
    var s = state.score, n = state.qs.length, won = s >= 4, newT = false;
    if (won) { try { var X = window.LLLX; if (X) newT = X.addTrophy({ id: 'bloc-party-diplomat', kind: 'station', icon: '🎉', title: 'Bloc Party Diplomat', sub: 'Alliances Command Room', note: 'Scored ' + s + ' out of ' + n + ' in Bloc Party.' }); } catch (e) {} }
    $('bc-game').innerHTML = '<h3 class="bc-q">You scored ' + s + ' out of ' + n + '</h3><p>' + (won ? (newT ? '🎉 <strong>Bloc Party Diplomat</strong> added to your Study Room shelf.' : '🎉 Another strong round. Your Bloc Party Diplomat trophy is already on the shelf.') : 'Score four or more to earn the Bloc Party Diplomat trophy. Read a bloc’s log above and try again.') + '</p><button type="button" class="btn" id="bc-again">Play again</button> <a class="btn btn-ghost" href="study-room.html">Study Room shelf →</a>';
  }
  $('bc-game').addEventListener('click', function (e) {
    if (e.target.id === 'bc-start' || e.target.id === 'bc-again') { newGame(); return; }
    var b = e.target.closest('.bc-opt'); if (!b || b.disabled || !state) return;
    var q = state.qs[state.i], right = b.dataset.v === q.ans;
    Array.prototype.forEach.call($('bc-game').querySelectorAll('.bc-opt'), function (x) { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
    if (right) state.score++;
    $('bc-fb').innerHTML = (right ? '<strong>Correct.</strong> ' : '<strong>Not quite.</strong> ') + esc(q.why) + ' <button type="button" class="btn" id="bc-next">' + (state.i + 1 < state.qs.length ? 'Next →' : 'See score →') + '</button>';
    var nx = $('bc-next'); if (nx) { nx.focus(); nx.addEventListener('click', function () { state.i++; if (state.i < state.qs.length) ask(); else finish(); }); }
  });
  window.LLL_BLOC_PARTY = { state: function () { return state; } };
  $('bc-game').innerHTML = '<button type="button" class="btn" id="bc-start">Start Bloc Party</button>';
})();
