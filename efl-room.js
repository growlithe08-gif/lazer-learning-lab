/* English Football League room: three divisions, instant club search, club cards and a head-to-head comparison. Data: efl-data.js. */
(function () {
  'use strict';
  var D = window.LLL_EFL, root = document.getElementById('efl-root'); if (!D || !root) return;
  var NS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the EFL source</a>';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var DIV = {}; D.divisions.forEach(function (d) { DIV[d.id] = d; });
  var clubs = D.clubs.map(function (c) { return { id: c[0], name: c[1], div: c[2], founded: c[3], stadium: c[4], loc: c[5], cap: c[6], honours: c[7] }; });
  var byId = {}; clubs.forEach(function (c) { byId[c.id] = c; });
  var hue = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
  /* A small flat-shaded isometric stadium medallion; the stand size follows the real capacity. */
  function sprite(c) {
    var h = hue(c.id), t = Math.max(0.55, Math.min(1.25, Math.sqrt(c.cap / 25000)));
    var top = 'hsl(' + h + ',55%,58%)', l = 'hsl(' + h + ',55%,38%)', r = 'hsl(' + h + ',55%,28%)';
    var w = 44 * t, d = 22 * t, ht = 16 * t, cx = 60, cy = 52;
    var P = function (a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
    return '<svg viewBox="0 0 120 90" class="efl-sprite" role="img" aria-label="Stadium sprite for ' + esc(c.name) + '"><ellipse cx="60" cy="74" rx="46" ry="12" fill="#0b1021" opacity=".5"/>' +
      '<polygon points="' + P([[cx - w, cy], [cx, cy + d], [cx, cy + d + ht], [cx - w, cy + ht]]) + '" fill="' + l + '"/>' +
      '<polygon points="' + P([[cx + w, cy], [cx, cy + d], [cx, cy + d + ht], [cx + w, cy + ht]]) + '" fill="' + r + '"/>' +
      '<polygon points="' + P([[cx, cy - d], [cx + w, cy], [cx, cy + d], [cx - w, cy]]) + '" fill="' + top + '"/>' +
      '<polygon points="' + P([[cx, cy - d * .55], [cx + w * .62, cy], [cx, cy + d * .55], [cx - w * .62, cy]]) + '" fill="#2f8f4a" stroke="#e9f7ea" stroke-width=".8"/>' +
      '<line x1="' + (cx - w * .31) + '" y1="' + (cy - d * .27) + '" x2="' + (cx + w * .31) + '" y2="' + (cy + d * .27) + '" stroke="#e9f7ea" stroke-width=".7"/></svg>';
  }
  var cur = 'all', q = '';
  root.innerHTML = '<p class="efl-lede">The English Football League: the Championship, League One and League Two, 72 clubs in the ' + esc(D.asOf) + '. Club lists, stadiums and capacities come from Wikipedia’s 2026–27 division pages; founding years and major honours are from the clubs’ histories. Tables, fixtures and results are ' + NS + '.</p>' +
    '<section class="efl-bar" aria-label="Find a club"><label for="efl-q"><b>Find a club</b> <span>by name, ground or town</span></label><input id="efl-q" type="search" autocomplete="off" placeholder="Try Leicester, Ewood Park, Wrexham…"><p class="efl-status" id="efl-status" role="status" aria-live="polite"></p><ul id="efl-hits" class="efl-hits" hidden></ul></section>' +
    '<div class="week-tabs efl-tabs" role="tablist" aria-label="Division"><button class="week-tab active" role="tab" data-d="all">All 72</button>' + D.divisions.map(function (d) { return '<button class="week-tab" role="tab" data-d="' + d.id + '">' + esc(d.name) + '</button>'; }).join('') + '</div>' +
    '<div id="efl-grid" class="efl-grid"></div>' +
    '<section class="efl-h2h" aria-label="Head to head"><h2>Club head-to-head</h2><p class="efl-lede">Pick any two clubs to compare their record details side by side.</p><div class="efl-pick"><label>Club A <select id="efl-a"></select></label><span aria-hidden="true">vs</span><label>Club B <select id="efl-b"></select></label></div><div id="efl-cmp"></div></section>';
  var grid = root.querySelector('#efl-grid'), qi = root.querySelector('#efl-q'), hits = root.querySelector('#efl-hits'), st = root.querySelector('#efl-status');
  function card(c) {
    return '<a class="efl-card" href="#efl-' + esc(c.id) + '" data-club="' + esc(c.id) + '" id="efl-' + esc(c.id) + '">' + sprite(c) + '<span class="efl-name">' + esc(c.name) + '</span><span class="efl-sub">' + esc(DIV[c.div].name) + ' · ' + esc(c.stadium) + '</span></a>';
  }
  function draw() {
    var list = clubs.filter(function (c) { return (cur === 'all' || c.div === cur) && (!q || fold(c.name + ' ' + c.stadium + ' ' + c.loc).indexOf(q) >= 0); });
    var out = '';
    D.divisions.forEach(function (d) { var l = list.filter(function (c) { return c.div === d.id; }); if (l.length) out += '<h3 class="efl-div">' + esc(d.name) + ' <small>Tier ' + d.tier + ' · ' + l.length + ' clubs</small></h3><div class="efl-row">' + l.map(card).join('') + '</div>'; });
    grid.innerHTML = out || '<p>No club matches. Try a shorter word.</p>';
  }
  /* club dialog */
  var dlg;
  function ensure() { if (dlg) return dlg; dlg = document.createElement('dialog'); dlg.className = 'fig-modal efl-modal'; dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.fig-close')) dlg.close(); }); document.body.appendChild(dlg); return dlg; }
  var lastY = 0, lastFocus = null;
  function open(id, from) {
    var c = byId[id]; if (!c) return; lastY = window.scrollY; lastFocus = from || document.activeElement; var d = ensure();
    d.innerHTML = '<div class="fig-card efl-card-big"><button type="button" class="fig-close" aria-label="Close club card">×</button><p class="efl-kicker">WING 06 · SPORTS &amp; CHAMPIONS · EFL ' + esc(DIV[c.div].name.toUpperCase()) + '</p><div class="efl-big-sprite">' + sprite(c) + '</div><h3>' + esc(c.name) + '</h3>' +
      '<dl class="efl-facts"><div><dt>Founded</dt><dd>' + c.founded + '</dd></div><div><dt>Division, 2026–27</dt><dd>' + esc(DIV[c.div].name) + ' (tier ' + DIV[c.div].tier + ')</dd></div><div><dt>Home ground</dt><dd>' + esc(c.stadium) + '</dd></div><div><dt>Location</dt><dd>' + esc(c.loc) + '</dd></div><div><dt>Capacity</dt><dd>' + c.cap.toLocaleString('en-GB') + '</dd></div><div><dt>Major honours</dt><dd>' + esc(c.honours) + '</dd></div><div><dt>Current league position</dt><dd>' + NS + '</dd></div></dl>' +
      '<p class="efl-note">Major honours count top-flight titles, the FA Cup, the League Cup and European trophies only. Capacity is the figure on Wikipedia’s 2026–27 division page.</p></div>';
    if (!d.open) d.showModal(); var x = d.querySelector('.fig-close'); if (x) x.focus({ preventScroll: true });
  }
  document.addEventListener('close', function (e) { if (e.target === dlg) { try { window.scrollTo(0, lastY); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (x) {} } }, true);
  root.addEventListener('click', function (e) { var a = e.target.closest('[data-club]'); if (a) { e.preventDefault(); open(a.dataset.club, a); } var t = e.target.closest('[data-d]'); if (t) { cur = t.dataset.d; [].forEach.call(root.querySelectorAll('.efl-tabs .week-tab'), function (b) { b.classList.toggle('active', b === t); }); draw(); } });
  qi.addEventListener('input', function () {
    q = fold(qi.value.trim()); draw();
    if (q.length < 2) { hits.hidden = true; hits.innerHTML = ''; st.textContent = ''; return; }
    var m = clubs.filter(function (c) { return fold(c.name + ' ' + c.stadium + ' ' + c.loc).indexOf(q) >= 0; });
    st.textContent = m.length + (m.length === 1 ? ' club' : ' clubs') + ' found';
    hits.hidden = !m.length; hits.innerHTML = m.slice(0, 8).map(function (c) { return '<li><a href="#efl-' + esc(c.id) + '" data-club="' + esc(c.id) + '"><b>' + esc(c.name) + '</b><span>' + esc(DIV[c.div].name) + ' · ' + esc(c.stadium) + '</span></a></li>'; }).join('');
  });
  /* head to head */
  var A = root.querySelector('#efl-a'), B = root.querySelector('#efl-b'), opts = clubs.slice().sort(function (x, y) { return x.name.localeCompare(y.name); }).map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('');
  A.innerHTML = opts; B.innerHTML = opts; A.value = 'leicester-city'; B.value = 'blackburn-rovers';
  function cmp() {
    var a = byId[A.value], b = byId[B.value], more = function (x, y, k) { return x[k] === y[k] ? '' : (x[k] > y[k] ? 'a' : 'b'); };
    var row = function (lab, va, vb, win) { return '<tr><th scope="row">' + lab + '</th><td' + (win === 'a' ? ' class="win"' : '') + '>' + va + '</td><td' + (win === 'b' ? ' class="win"' : '') + '>' + vb + '</td></tr>'; };
    root.querySelector('#efl-cmp').innerHTML = '<div class="efl-tw"><table class="efl-t"><thead><tr><th></th><th>' + esc(a.name) + '</th><th>' + esc(b.name) + '</th></tr></thead><tbody>' +
      row('Division', esc(DIV[a.div].name), esc(DIV[b.div].name), a.div === b.div ? '' : (DIV[a.div].tier < DIV[b.div].tier ? 'a' : 'b')) +
      row('Founded (older wins)', a.founded, b.founded, a.founded === b.founded ? '' : (a.founded < b.founded ? 'a' : 'b')) +
      row('Home ground', esc(a.stadium), esc(b.stadium), '') + row('Location', esc(a.loc), esc(b.loc), '') +
      row('Capacity', a.cap.toLocaleString('en-GB'), b.cap.toLocaleString('en-GB'), more(a, b, 'cap')) +
      row('Major honours', esc(a.honours), esc(b.honours), '') +
      row('Head-to-head record', NS, NS, '') + '</tbody></table></div>';
  }
  A.addEventListener('change', cmp); B.addEventListener('change', cmp);
  draw(); cmp();
  if (location.hash.indexOf('#efl-') === 0) { var t = byId[location.hash.slice(5)]; if (t) setTimeout(function () { open(t.id); }, 50); }
})();
