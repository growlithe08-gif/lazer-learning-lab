/* The build panel under the Study Room and the Exam Hall: five build stages for the whole room and one piece of furniture that comes apart.
   LLL_QUIET.panel(host, { stages: [[name, text] x 5], piece: 'the carrel' }) -> { ready(api) }. Also: el(), day(), store(). */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function btn(x, c, f) { var b = el('button', 'qr-btn' + (c ? ' ' + c : ''), x); b.type = 'button'; if (f) b.addEventListener('click', f); return b; }
  function day(ts) { return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  /* one JSON object in this browser's own storage; a damaged or missing entry reads as the empty default */
  function store(key, def) { return { get: function () { try { var o = JSON.parse(localStorage.getItem(key)); return o && typeof o === 'object' && !Array.isArray(o) ? Object.assign(def(), o) : def(); } catch (e) { return def(); } }, set: function (o) { try { localStorage.setItem(key, JSON.stringify(o)); return true; } catch (e) { return false; } }, clear: function () { try { localStorage.removeItem(key); } catch (e) { } } }; }
  function range(id, label, max, min, f) { var w = el('div', 'qr-slide'), l = el('label', '', label), i = el('input'); l.htmlFor = i.id = id; i.type = 'range'; i.min = min; i.max = max; i.step = 1; i.addEventListener('input', function () { f(+i.value); }); w.appendChild(l); w.appendChild(i); return { w: w, i: i }; }
  function panel(host, o) {
    var api = null, n = 5, ap = 0, box = host, A = el('div', 'qr-build'), B = el('div', 'qr-build'), stops = el('div', 'qr-stops'), say = el('p', 'qr-say'), partsP = el('p', 'qr-say'), cv = document.getElementById(o.canvas);
    var tall = function () { return cv.clientWidth < cv.clientHeight * 1.15; };
    var s = range('qr-stage', 'Build stage', 5, 1, function (v) { stage(v); }), a = range('qr-apart', 'Take ' + o.piece + ' apart', 100, 0, function (v) { if (ap === 0 && v && api) api.view('piece', tall()); ap = v; if (api) api.apart(v / 100); paint(); });
    a.i.value = 0; A.appendChild(s.w); o.stages.forEach(function (q, i) { stops.appendChild(btn(q[0], '', function () { stage(i + 1); })); }); A.appendChild(stops); say.setAttribute('role', 'status'); A.appendChild(say); B.appendChild(a.w); B.appendChild(partsP);
    B.appendChild(btn('Back to walking', '', function () { ap = 0; if (n !== 5) stage(5); if (api) { api.apart(0); api.view(null); } paint(); cv.focus({ preventScroll: true }); })); box.appendChild(A); box.appendChild(B);
    function paint() { s.i.value = n; s.i.style.setProperty('--p', (n - 1) / 4); s.i.setAttribute('aria-valuetext', 'Stage ' + n + ' of 5, ' + o.stages[n - 1][0]); say.textContent = o.stages[n - 1][1]; [].forEach.call(stops.children, function (b, i) { b.setAttribute('aria-pressed', String(i + 1 === n)); }); a.i.value = ap; a.i.style.setProperty('--p', ap / 100); a.i.setAttribute('aria-valuetext', ap + ' per cent apart'); if (api) partsP.textContent = 'Parts: ' + api.parts.join(', ').toLowerCase().replace(/, ([^,]*)$/, ' and $1') + '.'; }
    function stage(v) { if (v !== n && api) { api.stage(v); if (!ap) api.view('room', tall()); } n = v; paint(); }
    paint(); return { ready: function (x) { api = x; box.hidden = false; paint(); } };
  }
  /* a row of choices: options [[value, text, note]] */
  function radios(name, legend, opts, val, f) { var w = el('fieldset', 'qr-choice'); w.appendChild(el('legend', '', legend)); opts.forEach(function (q) { var l = el('label'), i = el('input'), t = el('span'); i.type = 'radio'; i.name = name; i.value = q[0]; i.checked = q[0] === val; i.addEventListener('change', function () { f(q[0]); }); t.appendChild(el('b', '', q[1])); if (q[2]) t.appendChild(el('small', '', q[2])); l.appendChild(i); l.appendChild(t); w.appendChild(l); }); return w; }
  function select(id, label, groups, f) { var w = el('div', 'qr-field'), l = el('label', '', label), s = el('select'); l.htmlFor = s.id = id; groups.forEach(function (g) { var to = s; if (g[0]) { to = el('optgroup'); to.label = g[0]; s.appendChild(to); } g[1].forEach(function (q) { var o = el('option', '', q[1]); o.value = q[0]; to.appendChild(o); }); }); if (f) s.addEventListener('change', function () { f(s.value); }); w.appendChild(l); w.appendChild(s); return { w: w, s: s }; }
  function go(node) { node.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }
  function clock(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); return m + ':' + ('0' + s % 60).slice(-2); }
  window.LLL_QUIET = { el: el, btn: btn, day: day, store: store, panel: panel, radios: radios, select: select, go: go, clock: clock, RM: RM };
})();
