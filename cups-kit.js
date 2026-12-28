/* Shared page parts for the two football cup rooms: a group of four with editable results and a plain explanation of who goes through. Sums: R3.CUP in room3d-cups.js. */
(function () {
  'use strict';
  var R3 = window.LLL_ROOM3D || {}, C = R3.CUP; if (!C) return;
  var WHY = { hp: 'points in the matches between them', hd: 'goal difference in the matches between them', hf: 'goals scored in the matches between them', ha: 'goals scored away in the matches between them', od: 'goal difference in all matches of the group', of: 'goals scored in all matches of the group', oa: 'goals scored away in all matches of the group' };
  /* o: { away: African rules, real: presets, start: key, on: f(result), src: source keys } */
  window.LLL_CUPGROUP = function (K, host, o) {
    var el = K.el, keys = Object.keys(o.real), cur = o.start || keys[0], N, M, note, B = el('div', 'cu-games'), T = K.table('Table', ['Place', 'Team', 'Points', 'Won', 'Drawn', 'Lost', 'Goals']), t = K.p('ss-date', '', true), y = el('ol', 'cu-steps'), nt = K.p('mw-why', ''), row = K.DS.row(o.id, 'Start with', keys.map(function (q) { return [q, o.real[q][0]]; }), cur, function (v) { cur = v; load(); });
    K.two(host, [row.w, B], [t, T.w, y, nt]);
    function load() { var g = o.real[cur]; N = g[1]; M = g[2].map(function (m) { return m.slice(); }); note = g[2]; dr(true); }
    function step(m, k, d) { M[m][k] = Math.max(0, Math.min(9, M[m][k] + d)); dr(); }
    function games() { B.replaceChildren(); M.forEach(function (m, i) { var r = el('div', 'cu-game'); [2, 3].forEach(function (k) { var n = N[m[k - 2]], s = el('div', 'cu-side'), nm = el('span', 'cu-name', n), a = K.btn('−', 'cu-b', function () { step(i, k, -1); }), b = K.btn('+', 'cu-b', function () { step(i, k, 1); }), v = el('output', 'cu-n', String(m[k])); nm.style.borderLeft = '8px solid ' + C.TC[m[k - 2]]; a.setAttribute('aria-label', 'One goal less for ' + n + ' against ' + N[m[k === 2 ? 1 : 0]]); b.setAttribute('aria-label', 'One goal more for ' + n + ' against ' + N[m[k === 2 ? 1 : 0]]); [nm, a, v, b].forEach(function (q) { s.appendChild(q); }); r.appendChild(s); }); B.appendChild(r); }); }
    function list(set) { var L = set.map(function (i) { return N[i]; }); return L.length < 2 ? L[0] : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
    function dr(fresh) {
      if (fresh) games(); else B.querySelectorAll('.cu-n').forEach(function (v, i) { v.textContent = M[Math.floor(i / 2)][2 + i % 2]; });
      var r = C.group(M, 4, o.away), i = 0; T.set(r.order.map(function (q, n) { var s = r.T[q]; return [n + 1, N[q], s.p, s.w, s.r, s.l, s.f + ':' + s.g]; }), function (n) { return n < 2 ? 'is-on' : ''; }); t.textContent = N[r.order[0]] + ' and ' + N[r.order[1]] + ' go on'; y.replaceChildren(); if (!r.steps.length) y.appendChild(el('li', '', 'No two teams have the same number of points. No tiebreak is needed.'));
      r.steps.forEach(function (s) { var x = list(s.set) + ' are level. '; if (WHY[s.by]) { var k = s.by[1], v = s.set.slice().sort(function (a, b) { return s.S[b][k] - s.S[a][k]; }); x += 'What counts: ' + WHY[s.by] + '. ' + v.map(function (q) { var z = s.S[q][k]; return N[q] + ' ' + (k === 'd' && z > 0 ? '+' : '') + String(z).replace('-', '−'); }).join(', ') + '.'; } else if (s.by === 'pens') x += 'They are level in everything and drew in the last match. They would shoot penalties at once.'; else x += o.away ? 'They are level in everything. Lots are drawn.' : 'They are level in all goals. Now fewer cards count, then the place in qualifying.'; y.appendChild(el('li', '', x)); });
      var same = JSON.stringify(M) === JSON.stringify(note); nt.replaceChildren(); if (same && o.real[cur][3]) { nt.appendChild(document.createTextNode(o.real[cur][3])); K.DS.refs(nt, o.real[cur][4]); } else nt.textContent = same ? '' : 'These are your own results.'; o.on(r); }
    load(); return { again: function () { dr(); } };
  };
})();
