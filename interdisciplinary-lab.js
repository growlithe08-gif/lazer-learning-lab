/* T25: Interdisciplinary Lab, rebuilt. A cross-wing explorer (21 wings on a ring, chords where a trail links two wings;
   pick one or two wings to see the trails and rooms that bridge them) and a mission guide (each trail is a three-stop
   mission with saved progress). Trail text comes from phase3-global-data.js; rooms and wings from museum-room-index.js. */
(function () {
  'use strict';
  var D = window.LLL_BREADTH_DATA || (function () { for (var k in window) { try { if (window[k] && window[k].trails && window[k].periods) return window[k]; } catch (e) { } } return null; })();
  var M = window.LLL_MUSEUM_ROOMS;
  var root = document.getElementById('ix-lab');
  if (!D || !M || !root) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var WINGS = M.wings.filter(function (w) { return w.number >= 1 && w.number <= 9; });
  var SHORT = { 1: 'Cosmos', 2: 'Time', 3: 'Arts', 4: 'Discovery', 5: 'World', 6: 'Sports', 7: 'People', 8: 'Library', 9: 'Table' };
  var ICON = { 1: '🔭', 2: '⏳', 3: '🎭', 4: '💡', 5: '🌍', 6: '🏆', 7: '🧑‍🔬', 8: '📚', 9: '🍽️' };
  var roomByFile = {}; M.rooms.forEach(function (r) { roomByFile[r.file] = r; });
  function wingOf(link) { var m = /wing=(\d+)/.exec(link); if (m) return +m[1]; var r = roomByFile[link.split('#')[0].split('?')[0]]; return r ? r.wing : 0; }
  function titleOf(link) { var m = /wing=(\d+)/.exec(link); if (m) { var w = WINGS.filter(function (x) { return x.number === +m[1]; })[0]; return w ? 'Wing ' + m[1] + ' · ' + w.name : link; } var r = roomByFile[link.split('#')[0].split('?')[0]]; return r ? r.title : link.replace(/\.html.*/, '').replace(/-/g, ' '); }
  var trails = D.trails.map(function (t, i) { var ws = []; t.links.forEach(function (l) { var w = wingOf(l); if (w && ws.indexOf(w) < 0) ws.push(w); }); return { i: i, t: t, wings: ws }; });
  /* chords: pairs of wings sharing a trail */
  var pair = {}; trails.forEach(function (x) { for (var a = 0; a < x.wings.length; a++) for (var b = a + 1; b < x.wings.length; b++) { var k = Math.min(x.wings[a], x.wings[b]) + '-' + Math.max(x.wings[a], x.wings[b]); (pair[k] = pair[k] || []).push(x.i); } });

  root.innerHTML =
    '<section class="ix-sec" aria-labelledby="ix-x-h"><div class="ix-head"><span class="ix-eyebrow">Cross-wing explorer</span><h2 id="ix-x-h">Pick two wings and see what joins them</h2><p>Gold threads run between wings that share a trail. Choose one wing to see every trail through it, or a second wing to see only the bridges between the two.</p></div>' +
    '<div class="ix-x"><div class="ix-ring" role="group" aria-label="The 21 wings"><svg class="ix-chords" viewBox="0 0 100 100" aria-hidden="true"></svg>' +
    WINGS.map(function (w, k) { var a = -Math.PI / 2 + k * 2 * Math.PI / WINGS.length; return '<button type="button" class="ix-wing" data-w="' + w.number + '" aria-label="Wing ' + w.number + ', ' + esc(w.name) + '" aria-pressed="false" style="left:' + (50 + 41 * Math.cos(a)).toFixed(2) + '%;top:' + (50 + 41 * Math.sin(a)).toFixed(2) + '%"><span aria-hidden="true">' + ICON[w.number] + '</span><b>' + w.number + '</b><small>' + SHORT[w.number] + '</small></button>'; }).join('') +
    '<div class="ix-core" aria-hidden="true"><b>Wing 04</b><span>Interdisciplinary Lab</span></div></div>' +
    '<div class="ix-panel" aria-live="polite"></div></div></section>' +
    '<section class="ix-sec" aria-labelledby="ix-m-h"><div class="ix-head"><span class="ix-eyebrow">Mission guide</span><h2 id="ix-m-h">Twelve missions, three stops each</h2><p>Each mission starts with something to observe, connects it to another subject, then sends you into the rooms to explore. Tick a stop when you have visited it; your progress stays in this browser.</p></div>' +
    '<div class="ix-m"><ol class="ix-list"></ol><article class="ix-brief" tabindex="-1"></article></div>' +
    '<p class="ix-note">' + 'The connections are teaching prompts for thinking across subjects, not claims of direct historical influence.' + '</p></section>';

  var svg = root.querySelector('.ix-chords'), panel = root.querySelector('.ix-panel'), btns = [].slice.call(root.querySelectorAll('.ix-wing'));
  function pos(n) { var k = WINGS.map(function (w) { return w.number; }).indexOf(n), a = -Math.PI / 2 + k * 2 * Math.PI / WINGS.length; return [50 + 41 * Math.cos(a), 50 + 41 * Math.sin(a)]; }
  var sel = [];
  function drawChords() {
    svg.innerHTML = Object.keys(pair).map(function (k) { var ab = k.split('-').map(Number), p = pos(ab[0]), q = pos(ab[1]), on = sel.length && sel.every(function (s) { return ab.indexOf(s) >= 0; }) || (sel.length === 1 && ab.indexOf(sel[0]) >= 0); return '<path d="M' + p[0] + ' ' + p[1] + ' Q50 50 ' + q[0] + ' ' + q[1] + '" class="' + (on ? 'on' : '') + '" stroke-width="' + (0.5 + pair[k].length * 0.45) + '"/>'; }).join('');
  }
  function roomsOf(w) { return M.rooms.filter(function (r) { return r.wing === w; }); }
  function trailCard(x) { return '<li><button type="button" class="ix-tlink" data-m="' + x.i + '"><b>' + esc(x.t.title) + '</b><span>' + esc(x.t.theme) + ' · wings ' + x.wings.join(', ') + '</span></button></li>'; }
  function renderPanel() {
    btns.forEach(function (b) { var on = sel.indexOf(+b.dataset.w) >= 0; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    drawChords();
    if (!sel.length) { panel.innerHTML = '<p class="ix-hint">Select a wing on the ring to begin. The thicker the thread, the more trails it carries.</p><p class="ix-stat"><b>' + trails.length + '</b> trails · <b>' + Object.keys(pair).length + '</b> wing-to-wing bridges · <b>' + M.rooms.filter(function (r) { return r.wing >= 1 && r.wing <= 21; }).length + '</b> rooms</p>'; return; }
    var wn = function (n) { return WINGS.filter(function (w) { return w.number === n; })[0]; };
    var hits = trails.filter(function (x) { return sel.every(function (s) { return x.wings.indexOf(s) >= 0; }); });
    var h = '<h3>' + sel.map(function (n) { return ICON[n] + ' Wing ' + n + ' · ' + esc(wn(n).name); }).join(' <span class="ix-amp">and</span> ') + '</h3>';
    h += hits.length ? '<p class="ix-sub">' + hits.length + ' trail' + (hits.length > 1 ? 's' : '') + (sel.length > 1 ? ' bridge these wings' : ' pass through this wing') + '</p><ul class="ix-trails">' + hits.map(trailCard).join('') + '</ul>'
      : '<p class="ix-sub">No trail links these two wings yet. Try their rooms side by side and make your own bridge:</p>';
    h += '<div class="ix-rooms">' + sel.map(function (n) { var rs = roomsOf(n); return '<div><h4>Rooms in Wing ' + n + ' <small>' + rs.length + '</small></h4><ul>' + rs.slice(0, 8).map(function (r) { return '<li><a href="' + esc(r.file) + '">' + esc(r.title) + '</a></li>'; }).join('') + (rs.length > 8 ? '<li><a href="' + esc(wn(n).home) + '">All ' + rs.length + ' rooms →</a></li>' : '') + '</ul></div>'; }).join('') + '</div>';
    if (sel.length === 2) h += '<button type="button" class="ix-clear">Clear the pair</button>';
    panel.innerHTML = h;
  }
  root.querySelector('.ix-ring').addEventListener('click', function (e) {
    var b = e.target.closest('.ix-wing'); if (!b) return; var n = +b.dataset.w, at = sel.indexOf(n);
    if (at >= 0) sel.splice(at, 1); else { if (sel.length === 2) sel.shift(); sel.push(n); }
    renderPanel();
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('.ix-clear')) { sel = []; renderPanel(); } var t = e.target.closest('.ix-tlink'); if (t) openMission(+t.dataset.m, true); });

  /* mission guide */
  var KEY = 'lll-ix-missions', prog = {};
  try { prog = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { prog = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { } }
  var list = root.querySelector('.ix-list'), brief = root.querySelector('.ix-brief'), cur = 0;
  function doneCount(i) { return (prog[i] || []).filter(Boolean).length; }
  function renderList() {
    list.innerHTML = trails.map(function (x) { var d = doneCount(x.i), n = x.t.steps.length; return '<li><button type="button" data-m="' + x.i + '" class="' + (x.i === cur ? 'is-on ' : '') + (d === n ? 'is-done' : '') + '" aria-current="' + (x.i === cur ? 'true' : 'false') + '"><span class="ix-num">' + String(x.i + 1).padStart(2, '0') + '</span><span class="ix-lt"><b>' + esc(x.t.title) + '</b><small>' + esc(x.t.theme) + '</small></span><span class="ix-pips" aria-label="' + d + ' of ' + n + ' stops done">' + x.t.steps.map(function (s, k) { return '<i class="' + ((prog[x.i] || [])[k] ? 'on' : '') + '"></i>'; }).join('') + '</span></button></li>'; }).join('');
  }
  function renderBrief() {
    var x = trails[cur], t = x.t, n = t.steps.length, d = doneCount(cur);
    brief.innerHTML = '<p class="ix-eyebrow">Mission ' + (cur + 1) + ' of ' + trails.length + ' · ' + esc(t.theme) + '</p><h3>' + esc(t.title) + '</h3>' +
      '<div class="ix-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + d + '" aria-label="Mission progress"><span style="width:' + (100 * d / n) + '%"></span></div>' +
      '<ol class="ix-steps">' + t.steps.map(function (s, k) { var link = t.links[k] || t.links[t.links.length - 1], on = (prog[cur] || [])[k]; return '<li class="' + (on ? 'is-done' : '') + '"><div class="ix-stop"><span class="ix-sn">' + (k + 1) + '</span><div><b>' + esc(s.title) + '</b><p>' + esc(s.text) + '</p><a class="ix-go" href="' + esc(link) + '">Go to ' + esc(titleOf(link)) + ' →</a></div></div><label class="ix-tick"><input type="checkbox" data-k="' + k + '"' + (on ? ' checked' : '') + '> Visited</label></li>'; }).join('') + '</ol>' +
      (d === n ? '<p class="ix-stamp" role="status"><span aria-hidden="true">✦</span> Mission complete. Every stop visited.</p>' : '') +
      '<div class="ix-nav"><button type="button" data-d="-1">← Previous mission</button><button type="button" data-d="1">Next mission →</button></div>';
  }
  function openMission(i, focus) { cur = (i + trails.length) % trails.length; renderList(); renderBrief(); if (focus) { brief.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); brief.focus({ preventScroll: true }); } }
  list.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) openMission(+b.dataset.m, innerWidth < 760); });
  brief.addEventListener('change', function (e) { var c = e.target.closest('[data-k]'); if (!c) return; var a = prog[cur] = prog[cur] || []; a[+c.dataset.k] = c.checked ? 1 : 0; save(); renderList(); renderBrief(); var again = brief.querySelector('[data-k="' + c.dataset.k + '"]'); if (again) again.focus(); });
  brief.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b) openMission(cur + +b.dataset.d, false); });
  renderPanel(); openMission(0, false);
  if (window.LLL_BRIDGEROOM) root.querySelector('.ix-sec').remove(); /* the hall above shows all 21 wings now */
})();
