/* Academy Awards Complete Ledger (Wing 03): every nomination, ceremonies 1 to 98. Every result is clickable. */
(function () {
  'use strict';
  var D = window.LLL_OSCARS, root = document.getElementById('oc-root'); if (!D || !root) return;
  var R = D.rows, CAT = D.cats, CLS = D.classes, CER = D.ceremonies;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (s) { try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { } return s.toLowerCase(); };
  var title = function (s) { return s.toLowerCase().replace(/(^|[\s\-(\/])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }).replace(/\bIn A\b/, 'in a').replace(/\bOf\b/g, 'of').replace(/\bIn\b/g, 'in').replace(/\bAnd\b/g, 'and').replace(/\bA\b/g, 'a'); };
  var $ = function (i) { return document.getElementById(i); };
  var st = { q: '', cer: '', cat: '', cls: '', win: 0, shown: 60 };
  var idx = R.map(function (r) { return fold(r[4] + ' ' + r[5] + ' ' + r[7] + ' ' + r[8]); });
  var cn = Object.keys(CER).map(Number).sort(function (a, b) { return b - a; });
  var ord = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  root.innerHTML = '<p class="oc-lead">' + D.total.toLocaleString() + ' nominations and ' + D.wins.toLocaleString() + ' winners across ' + cn.length + ' ceremonies and ' + CAT.length + ' categories, from the first ceremony (films of 1927/28) to the ' + ord(98) + ' (films of 2025). Every film, nominee, category and ceremony below is a link: click it to see everything connected to it.</p>' +
    '<div class="oc-bar"><label>Search<input type="search" id="oc-q" placeholder="Film, nominee or role, e.g. Spielberg, Titanic, Meryl"></label><label>Ceremony<select id="oc-c"><option value="">All ceremonies</option>' + cn.map(function (n) { return '<option value="' + n + '">' + ord(n) + ' · ' + esc(CER[n]) + '</option>'; }).join('') + '</select></label><label>Category<select id="oc-k"><option value="">All categories</option>' + CAT.map(function (c, i) { return [i, c]; }).sort(function (a, b) { return a[1].localeCompare(b[1]); }).map(function (p) { return '<option value="' + p[0] + '">' + esc(title(p[1])) + '</option>'; }).join('') + '</select></label><label>Field<select id="oc-l"><option value="">All fields</option>' + CLS.map(function (c, i) { return '<option value="' + i + '">' + esc(c) + '</option>'; }).join('') + '</select></label><label class="oc-chk"><input type="checkbox" id="oc-w"> Winners only</label><button type="button" class="oc-btn" id="oc-x">Reset</button></div>' +
    '<p id="oc-sum" role="status" aria-live="polite"></p><div id="oc-t"></div><div class="oc-more"><button type="button" class="oc-btn" id="oc-m">Show more</button></div>' +
    '<h2>The record book</h2><div class="oc-lb" id="oc-lb"></div>' +
    '<p class="oc-fine">Source: the DLu/oscar_data compilation of Academy Award nominations (BSD 2-Clause licence), ceremonies 1 to 98. Wins and nominations are counted from this list. Where the source leaves a detail blank it reads Blank in the source list. A film may share a credit line with several nominees. Ceremony years follow the film year, so the 98th ceremony (2026) honours films of 2025.</p>';
  function link(kind, val, label) { return '<a href="#" class="oc-l" data-k="' + kind + '" data-v="' + esc(val) + '">' + esc(label) + '</a>'; }
  function match() {
    var q = fold(st.q.trim()), out = [];
    for (var i = 0; i < R.length; i++) {
      var r = R[i];
      if (st.cer && r[0] != st.cer) continue; if (st.cat !== '' && r[1] != st.cat) continue; if (st.cls !== '' && r[3] != st.cls) continue; if (st.win && !r[6]) continue;
      if (q && idx[i].indexOf(q) < 0) continue; out.push(i);
    }
    out.sort(function (a, b) { var x = R[a], y = R[b]; return y[0] - x[0] || x[1] - y[1] || y[6] - x[6]; });
    return out;
  }
  function draw() {
    var m = match(), w = m.filter(function (i) { return R[i][6]; }).length;
    $('oc-sum').textContent = m.length.toLocaleString() + ' nominations (' + w.toLocaleString() + ' winners)' + (m.length > st.shown ? ', showing the first ' + st.shown : '') + '.';
    var h = '<table class="oc-tbl"><thead><tr><th>Ceremony</th><th>Category</th><th>Film</th><th>Nominee</th><th>Result</th></tr></thead><tbody>';
    m.slice(0, st.shown).forEach(function (i) {
      var r = R[i]; var det = r[7] ? '<small> · ' + esc(r[7]) + '</small>' : ''; var note = r[8] ? '<small> · ' + esc(r[8]) + '</small>' : '';
      h += '<tr class="' + (r[6] ? 'oc-win' : '') + '"><td data-l="Ceremony">' + link('cer', r[0], ord(r[0]) + ' · ' + CER[r[0]]) + '</td><td data-l="Category">' + link('cat', r[1], title(CAT[r[1]])) + '</td><td data-l="Film">' + (r[4] ? link('q', r[4], r[4]) : 'Blank in the source list') + '</td><td data-l="Nominee">' + (r[5] ? link('q', r[5], r[5]) : 'Blank in the source list') + det + note + '</td><td data-l="Result">' + (r[6] ? '<b>Winner</b>' : 'Nominee') + '</td></tr>';
    });
    $('oc-t').innerHTML = m.length ? h + '</tbody></table>' : '<p class="oc-none">No nominations match. Press Reset to see the whole ledger.</p>';
    $('oc-m').style.display = m.length > st.shown ? '' : 'none';
  }
  function board(t, rows, kind) {
    return '<section><h3>' + t + '</h3><ol>' + rows.map(function (r) { return '<li>' + link('q', r[0], r[0]) + ' <span>' + r[1] + ' wins · ' + r[2] + ' nominations</span></li>'; }).join('') + '</ol></section>';
  }
  var L = D.lead;
  $('oc-lb').innerHTML = board('Most wins · people (acting, directing, writing, music)', L.peopleWins.slice(0, 15)) + board('Most nominations · people', L.peopleNoms.slice(0, 15).map(function (r) { return [r[0], r[2], r[1]]; })) + board('Most wins · films', L.filmsWins.slice(0, 15)) + board('Most nominations · films', L.filmsNoms.slice(0, 15).map(function (r) { return [r[0], r[2], r[1]]; }));
  var t;
  function setq(v) { st.q = v; $('oc-q').value = v; st.shown = 60; draw(); }
  $('oc-q').addEventListener('input', function () { clearTimeout(t); var v = this.value; t = setTimeout(function () { st.q = v; st.shown = 60; draw(); }, 120); });
  $('oc-c').addEventListener('change', function () { st.cer = this.value; st.shown = 60; draw(); });
  $('oc-k').addEventListener('change', function () { st.cat = this.value; st.shown = 60; draw(); });
  $('oc-l').addEventListener('change', function () { st.cls = this.value; st.shown = 60; draw(); });
  $('oc-w').addEventListener('change', function () { st.win = this.checked ? 1 : 0; st.shown = 60; draw(); });
  $('oc-m').addEventListener('click', function () { st.shown += 120; draw(); });
  $('oc-x').addEventListener('click', function () { st = { q: '', cer: '', cat: '', cls: '', win: 0, shown: 60 }; $('oc-q').value = ''; $('oc-c').value = ''; $('oc-k').value = ''; $('oc-l').value = ''; $('oc-w').checked = false; draw(); });
  root.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a.oc-l') : null; if (!a) return; e.preventDefault();
    var k = a.getAttribute('data-k'), v = a.getAttribute('data-v');
    if (k === 'cer') { st.cer = v; $('oc-c').value = v; } else if (k === 'cat') { st.cat = v; $('oc-k').value = v; } else { st.q = v; $('oc-q').value = v; }
    st.shown = 60; draw(); $('oc-q').scrollIntoView({ block: 'start' });
  });
  function fromHash() {
    var h = location.hash.slice(1), m;
    if ((m = /^q=(.*)$/.exec(h))) { st.q = decodeURIComponent(m[1]); $('oc-q').value = st.q; st.shown = 60; draw(); }
    else if ((m = /^c=(\d+)$/.exec(h))) { st.cer = m[1]; $('oc-c').value = m[1]; st.shown = 60; draw(); }
  }
  window.addEventListener('hashchange', fromHash); draw(); fromHash();
})();
