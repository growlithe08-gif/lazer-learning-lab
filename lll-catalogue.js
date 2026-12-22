/* Shared catalogue room engine (T8ce): tabs of data sets, instant search with real links, filter, clickable cards that open a
   full-screen dossier, cross-set links, and a side-by-side comparison. Used by aircraft-airlines, military-vehicles, airports-atlas.
   Config: window.LLL_CAT = {root, lede, sets:[{id,name,noun,items:[{id,name,cat,...}],cats:[..],fields:[{k,label,unit,cmp:'max'|'min'|'old'|null}],
   sub(it), search(it), blurb(it), links(it), glyph(it)}]} . A null/undefined field value renders as Not in the catalogue. */
(function () {
  'use strict';
  var C = window.LLL_CAT; if (!C) return; var root = document.querySelector(C.root || '#cat-root'); if (!root) return;
  var NS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the catalogue</a>';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var hue = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
  var SETS = {}; C.sets.forEach(function (s) { s.by = {}; s.items.forEach(function (it) { s.by[it.id] = it; it._s = fold(it.name + ' ' + (s.search ? s.search(it) : '') + ' ' + (it.cat || '')); }); SETS[s.id] = s; });
  var cur = C.sets[0].id, q = '', catf = '';
  function sprite(s, it, big) {
    var h = hue(it.id), top = 'hsl(' + h + ',50%,60%)', l = 'hsl(' + h + ',50%,38%)', r = 'hsl(' + h + ',50%,27%)', g = (s.glyph ? s.glyph(it) : (s.glyphDefault || '◆'));
    return '<svg viewBox="0 0 120 90" class="cat-sprite" role="img" aria-label="' + esc(it.name) + ' medallion"><ellipse cx="60" cy="76" rx="46" ry="11" fill="#0b1021" opacity=".5"/>' +
      '<polygon points="14,56 60,76 60,86 14,66" fill="' + l + '"/><polygon points="106,56 60,76 60,86 106,66" fill="' + r + '"/><polygon points="60,36 106,56 60,76 14,56" fill="' + top + '"/>' +
      '<text x="60" y="64" text-anchor="middle" font-size="30" fill="#fff6d0" font-family="system-ui,Segoe UI Symbol,Georgia,serif">' + esc(g) + '</text></svg>';
  }
  function val(f, it) { var v = it[f.k]; if (f.html) { var hv = (v === null || v === undefined || v === '') ? '' : f.html(it); return hv || NS; } if (v === null || v === undefined || v === '') return NS; return typeof v === 'number' ? (/^(first|intro|founded|year)$/.test(f.k) ? String(v) : v.toLocaleString('en-GB')) + (f.unit ? ' ' + esc(f.unit) : '') : esc(v) + (f.unit && typeof v === 'string' && /^[\d.,]+$/.test(v) ? ' ' + esc(f.unit) : ''); }
  root.innerHTML = '<p class="cat-lede">' + C.lede + '</p><div class="week-tabs cat-tabs" role="tablist" aria-label="Collection">' + C.sets.map(function (s, i) { return '<button class="week-tab' + (i ? '' : ' active') + '" role="tab" data-set="' + s.id + '">' + esc(s.name) + ' <small>' + s.items.length + '</small></button>'; }).join('') + '</div>' +
    '<section class="cat-bar" aria-label="Find"><label for="cat-q"><b id="cat-qlab">Find</b> <span id="cat-qhint"></span></label><input id="cat-q" type="search" autocomplete="off"><select id="cat-f" aria-label="Filter by category"></select><p class="cat-status" id="cat-status" role="status" aria-live="polite"></p><ul id="cat-hits" class="cat-hits" hidden></ul></section>' +
    '<div id="cat-grid" class="cat-grid"></div><section class="cat-h2h" aria-label="Compare"><h2 id="cat-h2h-t">Compare</h2><p class="cat-lede">Pick two to compare side by side. The better value in each row is highlighted.</p><div class="cat-pick"><label>A <select id="cat-a"></select></label><span aria-hidden="true">vs</span><label>B <select id="cat-b"></select></label></div><div id="cat-cmp"></div></section>';
  var grid = root.querySelector('#cat-grid'), qi = root.querySelector('#cat-q'), fsel = root.querySelector('#cat-f'), hits = root.querySelector('#cat-hits'), st = root.querySelector('#cat-status'), A = root.querySelector('#cat-a'), B = root.querySelector('#cat-b');
  var cap = function () { var s = SETS[cur]; return s.noun || s.name; };
  function match(it) { return (!catf || it.cat === catf) && (!q || it._s.indexOf(q) >= 0); }
  function card(s, it) { return '<a class="cat-card" href="#' + s.id + '-' + esc(it.id) + '" data-set="' + s.id + '" data-id="' + esc(it.id) + '">' + sprite(s, it) + '<span class="cat-name">' + esc(it.name) + '</span><span class="cat-sub">' + esc(s.sub ? s.sub(it) : (it.cat || '')) + '</span></a>'; }
  var LIMIT = 240;
  function draw() {
    var s = SETS[cur], list = s.items.filter(match), more = list.length > LIMIT;
    grid.innerHTML = (list.slice(0, LIMIT).map(function (it) { return card(s, it); }).join('')) || '<p>Nothing matches. Try a shorter word.</p>';
    if (more) grid.insertAdjacentHTML('beforeend', '<p class="cat-more">Showing the first ' + LIMIT + ' of ' + list.length.toLocaleString('en-GB') + '. Narrow it with the search or filter to see the rest.</p>');
  }
  function setup() {
    var s = SETS[cur]; root.querySelector('#cat-qlab').textContent = 'Find ' + (s.noun || s.name).toLowerCase(); root.querySelector('#cat-qhint').textContent = s.hint || 'by name';
    qi.placeholder = s.placeholder || 'Type to search…'; fsel.innerHTML = '<option value="">All ' + esc((s.catLabel || 'categories')) + '</option>' + (s.cats || []).map(function (c) { return '<option>' + esc(c) + '</option>'; }).join(''); fsel.hidden = !(s.cats && s.cats.length); catf = ''; q = ''; qi.value = ''; hits.hidden = true; st.textContent = '';
    var opts = s.items.slice().sort(function (x, y) { return x.name.localeCompare(y.name); });
    var o = (opts.length > 500 ? opts.slice(0, 500) : opts).map(function (it) { return '<option value="' + esc(it.id) + '">' + esc(it.name) + '</option>'; }).join(''); A.innerHTML = o; B.innerHTML = o;
    A.value = (s.defA && s.by[s.defA]) ? s.defA : opts[0].id; B.value = (s.defB && s.by[s.defB]) ? s.defB : opts[Math.min(1, opts.length - 1)].id;
    root.querySelector('#cat-h2h-t').textContent = 'Compare ' + (s.noun || s.name).toLowerCase(); draw(); cmp();
  }
  function cmp() {
    var s = SETS[cur], a = s.by[A.value], b = s.by[B.value]; if (!a || !b) return;
    var rows = s.fields.map(function (f) {
      var w = ''; var x = a[f.k], y = b[f.k];
      if (f.cmp && typeof x === 'number' && typeof y === 'number' && x !== y) w = (f.cmp === 'max' ? x > y : f.cmp === 'min' ? x < y : x < y) ? 'a' : 'b';
      return '<tr><th scope="row">' + esc(f.label) + (f.cmp ? ' <small>(' + (f.cmp === 'max' ? 'higher' : f.cmp === 'min' ? 'lower' : 'older') + ' wins)</small>' : '') + '</th><td' + (w === 'a' ? ' class="win"' : '') + '>' + val(f, a) + '</td><td' + (w === 'b' ? ' class="win"' : '') + '>' + val(f, b) + '</td></tr>'; }).join('');
    root.querySelector('#cat-cmp').innerHTML = '<div class="cat-tw"><table class="cat-t"><thead><tr><th></th><th><a href="#' + s.id + '-' + esc(a.id) + '" data-set="' + s.id + '" data-id="' + esc(a.id) + '">' + esc(a.name) + '</a></th><th><a href="#' + s.id + '-' + esc(b.id) + '" data-set="' + s.id + '" data-id="' + esc(b.id) + '">' + esc(b.name) + '</a></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  var dlg, lastY = 0, lastFocus = null;
  function ensure() { if (dlg) return dlg; dlg = document.createElement('dialog'); dlg.className = 'fig-modal cat-modal'; dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.fig-close')) dlg.close(); }); document.body.appendChild(dlg); return dlg; }
  function open(setId, id, from) {
    var s = SETS[setId], it = s && s.by[id]; if (!it) return; if (!dlg || !dlg.open) { lastY = window.scrollY; lastFocus = from || document.activeElement; } var d = ensure();
    var links = (s.links ? s.links(it) : []).map(function (l) { return l.set ? '<a class="cat-chip" href="#' + l.set + '-' + esc(l.id) + '" data-set="' + l.set + '" data-id="' + esc(l.id) + '">' + esc(l.label) + '</a>' : '<a class="cat-chip" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    d.innerHTML = '<div class="fig-card cat-card-big"><button type="button" class="fig-close" aria-label="Close card">×</button><p class="cat-kicker">' + esc(C.kicker || 'MUSEUM') + ' · ' + esc((s.noun || s.name).toUpperCase()) + (it.cat ? ' · ' + esc(it.cat.toUpperCase()) : '') + '</p><div class="cat-big-sprite">' + sprite(s, it, true) + '</div>' + (it.photo ? '<figure class="cat-photo" role="img" aria-label="' + esc(it.name) + ' tail fin logo"><svg class="cat-ph" viewBox="0 0 48 36" aria-hidden="true"><rect x="3" y="8" width="42" height="25" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 8l2-4h10l2 4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="20" r="7" fill="none" stroke="currentColor" stroke-width="2"/></svg><img src="' + esc(it.photo) + '" alt="" loading="lazy" data-mega-photo-bound="1" onerror="this.remove()"></figure>' : '') + '<h3>' + esc(it.name) + '</h3>' +
      '<dl class="cat-facts">' + s.fields.map(function (f) { return '<div><dt>' + esc(f.label) + '</dt><dd>' + val(f, it) + '</dd></div>'; }).join('') + '</dl>' + (s.extra ? s.extra(it) : '') + (s.blurb && s.blurb(it) ? '<p class="cat-note">' + esc(s.blurb(it)) + '</p>' : '') + (links ? '<p class="cat-links">' + links + '</p>' : '') + '<p class="cat-note cat-src">' + (C.source || '') + '</p></div>';
    if (!d.open) d.showModal(); var x = d.querySelector('.fig-close'); if (x) x.focus({ preventScroll: true });
  }
  document.addEventListener('close', function (e) { if (e.target === dlg) { try { window.scrollTo(0, lastY); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (x) {} } }, true);
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-id][data-set]'); if (a && (root.contains(a) || (dlg && dlg.contains(a)))) { e.preventDefault(); open(a.dataset.set, a.dataset.id, a); return; }
    var t = e.target.closest('.cat-tabs [data-set]'); if (t) { cur = t.dataset.set; [].forEach.call(root.querySelectorAll('.cat-tabs .week-tab'), function (b) { b.classList.toggle('active', b === t); }); setup(); }
  });
  qi.addEventListener('input', function () {
    var s = SETS[cur]; q = fold(qi.value.trim()); draw();
    if (q.length < 2) { hits.hidden = true; hits.innerHTML = ''; st.textContent = ''; return; }
    var m = s.items.filter(match); st.textContent = m.length.toLocaleString('en-GB') + (m.length === 1 ? ' match' : ' matches');
    hits.hidden = !m.length; hits.innerHTML = m.slice(0, 8).map(function (it) { return '<li><a href="#' + s.id + '-' + esc(it.id) + '" data-set="' + s.id + '" data-id="' + esc(it.id) + '"><b>' + esc(it.name) + '</b><span>' + esc(s.sub ? s.sub(it) : '') + '</span></a></li>'; }).join('');
  });
  fsel.addEventListener('change', function () { catf = fsel.value; draw(); });
  A.addEventListener('change', cmp); B.addEventListener('change', cmp);
  C.open = open;
  setup();
  var m = /^#([a-z]+)-(.+)$/.exec(decodeURIComponent(location.hash)); if (m && SETS[m[1]]) setTimeout(function () { cur = m[1]; [].forEach.call(root.querySelectorAll('.cat-tabs .week-tab'), function (b) { b.classList.toggle('active', b.dataset.set === cur); }); setup(); open(m[1], m[2]); }, 60);
  window.addEventListener('hashchange', function () { var h = /^#([a-z]+)-(.+)$/.exec(decodeURIComponent(location.hash)); if (h && SETS[h[1]] && SETS[h[1]].by[h[2]]) { if (cur !== h[1]) { cur = h[1]; [].forEach.call(root.querySelectorAll('.cat-tabs .week-tab'), function (b) { b.classList.toggle('active', b.dataset.set === cur); }); setup(); } open(h[1], h[2]); } });
})();
