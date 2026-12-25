/* The walkable hangar on hangar.html: the room, the five-stage build slider, the take-apart slider and the research cards. Scene: room3d-hangar.js. Data: hangar-hall-data.js. */
(function () {
  'use strict';
  var X = window.LLLX, R3 = window.LLL_ROOM3D || {}, D = window.LLL_HANGAR_HALL || [], host = document.getElementById('hh-stage'); if (!X || !X.Roam || !host || !R3.HANGAR) return;
  var $ = function (i) { return document.getElementById(i); }, RM = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 2200, H = 1120, api = null, cur = null, set = {}, by = {}; D.forEach(function (d) { by[d.id] = d; set[d.id] = { stage: 5, apart: 0 }; });
  var px = function (x) { return x * 40 + 1100; }, pz = function (z) { return z * 40 + 560; };
  var STAGES = [['Blueprint', 'Plain shapes in flat blue, with the outline drawn on.'], ['Clay', 'One matte colour. Light and shadow show whether the form is right.'], ['Materials', 'Paint, bare metal, rubber and glass, each with its own shine.'], ['Details', 'Windows, wheels, panel lines and other working parts go on.'], ['Lighting', 'A spotlight picks out the finished model.']];
  var el = function (t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

  function refs(node, d, s) { s.split(' ').forEach(function (n) { var q = d.src[n - 1], a = el('a', 'hh-ref', '[' + n + ']'); a.href = q[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', 'Source: ' + q[0]); node.appendChild(document.createTextNode(' ')); node.appendChild(a); }); return node; }
  function para(d, v) { return refs(el('p', '', v[0]), d, v[1]); }
  function figPhoto(d) {
    var f = el('figure', 'hh-fig'), box = el('span', 'hg-plate lll-photo-frame'); [['width', '100%'], ['max-width', '560px'], ['margin', '0'], ['padding', '0']].forEach(function (q) { box.style.setProperty(q[0], q[1], 'important'); }); var c = el('span', 'hg-bl'); c.setAttribute('aria-hidden', 'true'); c.style.backgroundImage = 'url(assets/hangar/' + d.id + '.webp)'; c.style.inset = '0'; c.style.filter = 'none'; c.style.backgroundSize = 'cover'; c.style.backgroundPosition = 'center'; box.appendChild(c);
    var im = el('img', 'hg-ph'); im.src = 'hangar-' + d.id + '.' + 'jpg'; im.alt = d.name; im.width = 250; im.height = 150; im.loading = 'lazy'; im.decoding = 'async'; box.appendChild(im); f.appendChild(box); f.appendChild(el('figcaption', '', d.name + '. Toy-style model, not 1:1 with real life.')); return f;
  }
  function figLength(d) {
    var f = el('figure', 'hh-fig hh-len'), max = 270.4; D.slice().sort(function (a, b) { return b.len - a.len; }).forEach(function (m) { var r = el('div', m === d ? 'on' : ''); r.appendChild(el('span', '', m.name)); var i = el('i'); i.style.width = Math.max(1.2, m.len / max * 100) + '%'; var t = el('div', 'hh-track'); t.appendChild(i); r.appendChild(t); r.appendChild(el('b', '', m.len.toLocaleString('en-GB') + ' m')); f.appendChild(r); });
    f.appendChild(el('figcaption', '', 'The real lengths, drawn to one scale. In the hall each model has a scale of its own.')); return f;
  }
  function card(id) {
    var d = by[id], c = $('hh-card'), h = function (t) { c.appendChild(el('h4', '', t)); }; c.replaceChildren(); c.hidden = false; c.appendChild(el('p', 'hh-bay', d.bay)); c.appendChild(el('h3', '', d.name)); c.appendChild(el('p', 'hh-lead', d.lead));
    h('Identity and designation'); c.appendChild(para(d, d.ident)); c.appendChild(figPhoto(d)); h('Role and era'); c.appendChild(para(d, d.role)); h('Manufacturer and country'); c.appendChild(para(d, d.maker));
    h('Dimensions, power, range and crew'); var dl = el('dl'); d.spec.forEach(function (s) { dl.appendChild(el('dt', '', s[0])); dl.appendChild(refs(el('dd', '', s[1]), d, s[2])); }); c.appendChild(dl); c.appendChild(figLength(d));
    h('Service history and turning points'); var ol = el('ol', 'hh-dates'); d.dates.forEach(function (q) { var li = el('li'); li.appendChild(el('b', '', q[0])); li.appendChild(refs(el('span', '', q[1]), d, q[2])); ol.appendChild(li); }); c.appendChild(ol);
    if (d.vary) { h('Where accounts differ'); var v = el('dl'); d.vary.forEach(function (s) { v.appendChild(el('dt', '', s[0])); v.appendChild(refs(el('dd', '', s[1]), d, s[2])); }); c.appendChild(v); }
    h('Sources'); var sl = el('ol', 'hh-src'); d.src.forEach(function (q) { var li = el('li'), a = el('a', '', q[0]); a.href = q[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a); sl.appendChild(li); }); c.appendChild(sl); c.appendChild(el('p', 'hh-toy', 'Read 25 December 2026. Models and animations are toy-style interpretations and not 1:1 with real life.'));
  }
  function paint() {
    [].forEach.call($('hh-pick').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === cur)); }); var s = cur ? set[cur] : null; $('hh-ctl').hidden = !s; if (!s) return;
    $('hh-name').textContent = by[cur].name; $('hh-range').value = s.stage; $('hh-range').style.setProperty('--p', (s.stage - 1) / 4); $('hh-range').setAttribute('aria-valuetext', 'Stage ' + s.stage + ' of 5, ' + STAGES[s.stage - 1][0]); $('hh-say').textContent = STAGES[s.stage - 1][1]; $('hh-apart').value = Math.round(s.apart * 100); $('hh-apart').style.setProperty('--p', s.apart); $('hh-apart').setAttribute('aria-valuetext', Math.round(s.apart * 100) + ' per cent apart'); [].forEach.call($('hh-stops').children, function (b, i) { b.setAttribute('aria-pressed', String(i + 1 === s.stage)); });
  }
  function look() { if (api) api.select(cur, $('hh-canvas').clientWidth < $('hh-canvas').clientHeight * 1.15, set[cur].apart > 0.15); }
  function pick(id) { cur = id; card(id); paint(); look(); var h = host.querySelector('.lll3d-hint'); if (h) h.classList.add('gone'); }
  function stage(n) { if (!cur) return; set[cur].stage = n; if (api) api.stage(cur, n); paint(); }
  D.forEach(function (d) { var b = el('button', '', d.name); b.type = 'button'; b.dataset.id = d.id; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { pick(d.id); }); $('hh-pick').appendChild(b); });
  STAGES.forEach(function (s, i) { var b = el('button', '', s[0]); b.type = 'button'; b.addEventListener('click', function () { stage(i + 1); }); $('hh-stops').appendChild(b); });
  $('hh-range').addEventListener('input', function () { stage(+this.value); }); $('hh-apart').addEventListener('input', function () { var w = set[cur].apart > 0.15; set[cur].apart = this.value / 100; if (api) api.apart(cur, set[cur].apart); if (w !== set[cur].apart > 0.15) look(); paint(); });
  $('hh-walk').addEventListener('click', function () { if (api) api.release(); $('hh-canvas').focus({ preventScroll: true }); }); $('hh-read').addEventListener('click', function () { $('hh-card').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); });

  var solids = R3.hangarSolids, spots = D.map(function (d) { var p = R3.HANGAR[d.id].pl, n = R3.HANGAR[d.id].z < 0 ? 1 : -1; return { id: d.id, x: px(p[0]), y: pz(p[1]) + n * 34, r: 66, label: 'Inspect the ' + d.name, use: function () { pick(d.id); } }; });
  var npcs = [{ id: 'chief', name: 'Chief Mechanic', role: 'The Hangar', x: px(-8), y: pz(7.3), look: { skin: 3, hair: 'short', hairColor: 0, hat: 'cap', outfit: 'jacket', color: 6, badge: 'compass' }, tree: { start: 'a', nodes: {
    a: { text: 'Each of the six machines has its own bay. Walk up to a plaque and press E. Then use the slider to watch the model being made, or pull it apart.', choices: [{ t: 'What are the five stages?', next: 'b' }, { t: 'Are they to scale?', next: 'c' }, { t: 'Thanks', end: true }] },
    b: { text: 'Blueprint, clay, materials, details, lighting. The first two show only the shape, and paint waits until the third.', choices: [{ t: 'Back', next: 'a' }, { t: 'Thanks', end: true }] },
    c: { text: 'No. They are toy-style models, not 1:1 with real life, and each has its own scale. In real life the battleship is more than 27 times as long as the tank. The length chart on every card shows the true sizes.', choices: [{ t: 'Back', next: 'a' }, { t: 'Thanks', end: true }] } } } }];
  X.Roam.create({ canvas: $('hh-canvas'), host: host, world: { w: W, h: H }, start: { x: 350, y: 640 }, bounds: function (x, y) { return x > 24 && x < W - 24 && y > 26 && y < H - 26; }, solids: solids, npcs: npcs, spots: spots, items: function () { return []; },
    drawBack: function (g) { g.fillStyle = '#1b2745'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; D.forEach(function (d) { var b = R3.HANGAR[d.id].box; g.fillStyle = d.id === 'iowa' ? '#123a58' : '#2a3654'; g.fillRect(px(b[0]), pz(b[2]), (b[1] - b[0]) * 40, (b[3] - b[2]) * 40); g.strokeStyle = '#d8b46a'; g.lineWidth = 4; g.strokeRect(px(b[0]), pz(b[2]), (b[1] - b[0]) * 40, (b[3] - b[2]) * 40); g.fillStyle = '#f5f2eb'; g.font = '700 26px Georgia, serif'; g.fillText(d.name, px((b[0] + b[1]) / 2), pz((b[2] + b[3]) / 2)); }); },
    mood: { sky: '#070d1f', horizon: '#33476f', fog: '#1a2646', fogNear: 45, fogFar: 130, key: '#ffe6c0', keyI: 1.7, fill: '#b4c6ee', fillI: 1.25, ground: '#4a4238', stars: true }, camPitch: 0.09, camDist: 8.6, camYaw: -1.12, maxDist: 12, camBox: [-26.9, 26.9, -13.3, 13.3],
    scene3d: function (k) { return R3.hangar(k, { cards: D, ready: function (a) { api = a; window.LLL_HANGAR_API = a; Object.keys(set).forEach(function (id) { if (set[id].stage !== 5) a.stage(id, set[id].stage); if (set[id].apart) a.apart(id, set[id].apart); }); if (cur) pick(cur); } }); } });
  if (!host.classList.contains('lll3d-on')) $('hh-panel').classList.add('flat');
  paint();
})();
