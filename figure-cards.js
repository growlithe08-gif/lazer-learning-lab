/* Figure cards (23 Nov 2026) — clickable names for non-sports rooms.
   Each room links only the names found in ITS OWN dataset and opens a card built only from that dataset,
   so a name never pulls records from another room. Missing facts are shown as "Not in the room records".
   Rooms covered (also Countries, Updates, Continental hall, History periods, Architecture, Moments via figure-registry.js): Nobel science, Nobel peace, Economic ideas, In Memoriam, Quotes, Makers, Makers & Moments, Michelin chefs, Library, Gallery, Innovation, Screen archive, Periodic table, Fossil Files. */
(function () {
  'use strict';
  var page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NS = 'Not in the room records';

  /* ---------- scope builders: return {label, map: name -> record[] , render(name, recs) -> {sub, rows[[k,v]], html}} ---------- */
  function addTo(map, name, rec) { if (!name || !/\s/.test(name) || name.length < 6) return; (map[name] = map[name] || []).push(rec); }

  function nobelScope(label, test) {
    var map = {}; var cats = (typeof AWARD_WINNERS !== 'undefined' && AWARD_WINNERS.nobel) || [];
    cats.forEach(function (c) { if (!test(c.label)) return; (c.rows || []).forEach(function (r) { addTo(map, r[2], { year: r[0], prize: c.label, src: c.officialArchive }); }); });
    return { label: label, map: map, render: function (name, recs) {
      recs = recs.slice().sort(function (a, b) { return a.year - b.year; });
      var body = '<table class="fig-table"><thead><tr><th>Year</th><th>Prize</th></tr></thead><tbody>' + recs.map(function (r) { return '<tr><td>' + esc(r.year) + '</td><td>' + esc(r.prize) + '</td></tr>'; }).join('') + '</tbody></table>';
      var srcs = Array.from(new Set(recs.map(function (r) { return r.src; }).filter(Boolean)));
      return { sub: recs.length + (recs.length === 1 ? ' laureate record' : ' laureate records') + ' on this page', rows: [['Born', NS], ['Nationality', NS], ['Citation', NS]], html: body, sources: srcs.map(function (u) { return ['Official Nobel Prize archive', u]; }) };
    } };
  }

  function listScope(label, people, field) {
    var map = {}; people.forEach(function (p) { addTo(map, p.name || p.author, p); });
    return { label: label, map: map, render: field };
  }

  function memoriam() {
    var arr = window.LLL_MEMORIAM_2026 || [];
    return listScope('In Memoriam 2026', arr, function (name, recs) { var p = recs[0];
      return { sub: p.role || NS, rows: [['Born', p.born || NS], ['Died', (p.date || NS) + (p.age ? ' (aged ' + p.age + ')' : '')]], html: (p.summary ? '<p>' + esc(p.summary) + '</p>' : '') + (p.legacy ? '<p><strong>Legacy.</strong> ' + esc(p.legacy) + '</p>' : ''), sources: p.source ? [['Source', p.source]] : [] }; });
  }

  function quotes() {
    var arr = typeof QUOTES !== 'undefined' ? QUOTES : [];
    return listScope('Quotes', arr, function (name, recs) {
      return { sub: (recs[0].origin ? 'Origin: ' + recs[0].origin : NS), rows: [['Quotes on this page’s list', String(recs.length)], ['Born', NS], ['Died', NS]],
        html: recs.map(function (r) { return '<blockquote>“' + esc(r.text) + '”</blockquote>'; }).join(''), sources: [] }; });
  }

  function makers() {
    var all = [];
    if (window.LLL_PEOPLE_ARCHIVE) all = all.concat(window.LLL_PEOPLE_ARCHIVE.makers || [], window.LLL_PEOPLE_ARCHIVE.moments || []);
    if (window.LLL_MAKERS_MOMENTS_2026) (window.LLL_MAKERS_MOMENTS_2026.weeks || []).forEach(function (w) { all = all.concat(w.makers || [], w.moments || []); });
    var seen = {}; var uniq = []; all.forEach(function (p) { var k = p.name + '|' + p.date; if (!seen[k]) { seen[k] = 1; uniq.push(p); } });
    return listScope('Makers & Moments', uniq, function (name, recs) { var p = recs[0];
      var kind = /^\d{4}-/.test(p.date || '') ? (p.biography || p.intro ? '' : '') : '';
      var html = (p.intro ? '<p>' + esc(p.intro) + '</p>' : '') + (p.biography ? '<p>' + esc(p.biography) + '</p>' : '') + (p.connection ? '<p><strong>Connection.</strong> ' + esc(p.connection) + '</p>' : '');
      return { sub: p.role || NS, rows: [['Date on record', p.date || NS]], html: html || '<p>' + NS + '</p>', sources: (p.source || p.url) ? [['Lookup link', p.source || p.url]] : [] }; });
  }


  function cleanFrag(x) {
    x = x.trim().replace(/^.*?\bled by\s+/i, '');
    if (/^[a-z]/.test(x) || /^(first|described|later|with|who|bones|found|fossils?|fossil beds)\b/i.test(x)) { var m = x.match(/([A-Z][\p{L}.’'-]+(?:\s+(?:[A-Z]\.|[A-Z][\p{L}.’'-]+|van|de|von|di|der|le|la))+)/u); x = m ? m[1] : ''; }
    x = x.replace(/[’']s\s+(?:excavation\s+)?(?:teams?|crews?|expedition|survey|collections?)$/i, '').replace(/\s+(?:excavation team|expedition|survey|team)$/i, '').replace(/[’']s$/, '').replace(/^(?:collectors for|bones sent in by|fossil beds explored by|judge)\s+/i, '');
    var toks = x.split(/\s+/), PART = /^(van|de|von|di|der|le|la|da|del|dos|bin|al)$/i, STOP = /^(expeditions?|teams?|collectors?|naturalists?|palaeontologists?|paleontologists?|archaeologists?|explorers?|fossils?|beds|found|bones|construction|museum|survey|excavation|cave|early|chinese|argentine|russian|european|german|danish|workers|quarry|settlers|collections?|texas|red|mountains?|valley|mine|island|river|coast|greenland|ocean|railway|during|in|at|from|for|of|the|and)$/i;
    if (toks.length < 2 || toks.length > 6) return '';
    for (var i = 0; i < toks.length; i++) { var t = toks[i]; if (STOP.test(t)) return ''; if (!PART.test(t) && !/^[A-Z]/.test(t) && !/^\p{Lu}/u.test(t)) return ''; }
    return x.trim();
  }
  function splitPeople(s) { return String(s || '').replace(/\([^)]*\)/g, '').split(/,| and |;|&/).map(cleanFrag).filter(function (x) { return x && /\s/.test(x) && x.length > 5 && !/^Not yet/i.test(x) && !/^(an?|the|several|various|unknown)\s/i.test(x); }); }

  function archiveScope(key, label, what) {
    var rows = (window.LLL_ARCHIVES && window.LLL_ARCHIVES[key]) || [], map = {};
    rows.forEach(function (r) { splitPeople(r[1]).concat(splitPeople(r[7])).forEach(function (n) { var a = map[n] = map[n] || []; if (a.indexOf(r) < 0) a.push(r); }); });
    return { label: label, map: map, render: function (name, recs) {
      var country = recs[0][8] || NS;
      return { sub: recs.length + ' ' + what + (recs.length === 1 ? '' : 's') + ' in this room', rows: [['Country / place', country], ['Born', NS], ['Died', NS]],
        html: recs.map(function (r) { return '<p><strong>' + esc(r[0]) + '</strong> · ' + esc(r[2]) + ' · ' + esc(r[3]) + '<br>' + esc(r[4]) + '</p>'; }).join(''),
        sources: recs.filter(function (r) { return /^https?:/.test(r[5] || ''); }).slice(0, 3).map(function (r) { return ['Source: ' + r[0], r[5]]; }) }; } };
  }
  function chefs() {
    var arr = window.MICHELIN_CHEFS || [], map = {}; arr.forEach(function (c) { addTo(map, c.name, c); });
    return { label: 'Michelin chefs', map: map, render: function (name, recs) { var c = recs[0];
      return { sub: c.nationality || NS, rows: [['Born', c.born || NS], ['Nationality', c.nationality || NS]],
        html: (c.bio ? '<p>' + esc(c.bio) + '</p>' : '') + ((c.shows || []).length ? '<p><strong>TV and media on record:</strong> ' + c.shows.map(function (s) { return esc(s.title + ' (' + s.role + ')'); }).join('; ') + '</p>' : ''), sources: [] }; } };
  }
  function discoverers(label, arr, what, titleKey) {
    var map = {}; arr.forEach(function (x) { splitPeople(x.discoveredBy).forEach(function (n) { (map[n] = map[n] || []).push(x); }); });
    return { label: label, map: map, render: function (name, recs) {
      return { sub: recs.length + ' ' + what + (recs.length === 1 ? '' : 's') + ' credited in this room', rows: [['Born', NS], ['Died', NS]],
        html: '<table class="fig-table"><thead><tr><th>' + esc(what.charAt(0).toUpperCase() + what.slice(1)) + '</th><th>Year</th></tr></thead><tbody>' + recs.map(function (r) { return '<tr><td>' + esc(r[titleKey]) + '</td><td>' + esc(r.year || NS) + '</td></tr>'; }).join('') + '</tbody></table>', sources: [] }; } };
  }

  function registry(label) {
    var R = window.LLL_FIGURE_REGISTRY, map = {};
    if (R && R.pages && R.pages[page]) R.pages[page].forEach(function (n) { if (R.reg[n]) map[n] = [R.reg[n]]; });
    var RM = { architecture: 'architect' };
    return { label: label, map: map, render: function (name, recs) { var e = recs[0], m = e.m[0], a = e.a[0];
      var sub = (m && m[0]) || (a && a[2]) || NS, rows = [['Date on record', (m && m[1]) || (a && a[3]) || NS], ['Born', NS], ['Died', NS]];
      var html = e.m.map(function (x) { return x[2] ? '<p>' + esc(x[2]) + '</p>' : ''; }).join('') + e.a.map(function (x) { return '<p><strong>' + esc(x[1]) + '</strong> · ' + esc(x[3]) + (x[4] ? '<br>' + esc(x[4]) : '') + '</p>'; }).join('');
      var src = []; e.m.forEach(function (x) { if (/^https?:/.test(x[3])) src.push(['Lookup link', x[3]]); }); e.a.forEach(function (x) { if (x[5]) src.push(['Source: ' + x[1], x[5]]); });
      return { sub: sub, rows: rows, html: html || '<p>' + NS + '</p>', sources: src.slice(0, 3) }; } };
  }

  var SCOPES = {
    'nobel-science-history': function () { return nobelScope('Nobel science prizes', function (l) { return /Physics|Chemistry|Physiology/.test(l); }); },
    'nobel-peace-history': function () { return nobelScope('Nobel Peace Prize', function (l) { return /Peace/.test(l); }); },
    'economic-ideas': function () { return nobelScope('Economic Sciences prize', function (l) { return /Economic/.test(l); }); },
    'in-memoriam': memoriam, 'quotes': quotes,
    'makers': makers,
    'michelin': chefs, 'library': function () { return archiveScope('library', 'Library authors', 'work'); }, 'gallery': function () { return archiveScope('gallery', 'Gallery artists', 'work'); },
    'innovation': function () { return archiveScope('innovation', 'Innovation inventors', 'invention'); }, 'screen-archive': function () { return archiveScope('screen', 'Screen archive directors', 'film'); },
    'periodic-table': function () { return discoverers('Periodic table discoverers', typeof ELEMENTS !== 'undefined' ? ELEMENTS : [], 'element', 'name'); },
    'fossils': function () { return discoverers('Fossil Files discoverers', typeof FOSSILS !== 'undefined' ? FOSSILS : [], 'specimen', 'name'); }, 'makers-and-moments-2026': makers, 'makers-and-moments-week': makers, 'moments': makers,
    'research-log': function () { return registry('Country field notes · names carded elsewhere'); }, 'countries': function () { return registry('Countries prose · names carded in Makers & Moments / Library / Gallery'); }, 'updates': function () { return registry('What’s New names carded elsewhere'); },
    'continental-hall': function () { return registry('Continental histories names carded elsewhere'); }, 'history-periods': function () { return registry('History periods names carded elsewhere'); }, 'architecture': function () { return registry('Architecture · architects carded elsewhere'); }
  };
  if (!SCOPES[page]) return;

  var scope = null, index = null;
  function build() {
    if (scope) return scope.map ? scope : null;
    scope = SCOPES[page](); var first = {};
    Object.keys(scope.map).forEach(function (n) { var k = n.split(/\s+/)[0]; (first[k] = first[k] || []).push(n); });
    Object.keys(first).forEach(function (k) { first[k].sort(function (a, b) { return b.length - a.length; }); });
    index = first; return scope;
  }

  var SKIP = 'nav,body>footer,body>header,[class*=beam],[id*=beam],[class*=lab-assistant],[id*=lab-assistant],a,button,summary,script,style,select,option,input,textarea,label,h1,h2,.fig-name-link,.fig-modal,[data-fig-name]';
  var TOK = /[\p{L}][\p{L}.’'\-]*/gu;
  function linkIn(root) {
    if (!build()) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) { if (n.nodeValue.length < 6) continue; var p = n.parentElement; if (!p || p.closest(SKIP)) continue; nodes.push(n); }
    nodes.forEach(function (node) {
      var t = node.nodeValue, hits = [], m; TOK.lastIndex = 0; var cursor = 0;
      while ((m = TOK.exec(t))) {
        if (m.index < cursor) continue; var cands = Object.prototype.hasOwnProperty.call(index, m[0]) ? index[m[0]] : null; if (!cands || !cands.length) continue;
        for (var i = 0; i < cands.length; i++) { var nm = cands[i]; if (t.substr(m.index, nm.length) === nm && !/[\p{L}\p{N}]/u.test(t.charAt(m.index + nm.length) || ' ')) { hits.push([m.index, nm]); cursor = m.index + nm.length; TOK.lastIndex = cursor; break; } }
      }
      if (!hits.length) return;
      var frag = document.createDocumentFragment(), last = 0;
      hits.forEach(function (h) { frag.appendChild(document.createTextNode(t.slice(last, h[0]))); var b = document.createElement('button'); b.type = 'button'; b.className = 'fig-name-link'; b.dataset.figScope = page; b.dataset.figName = h[1]; b.title = 'Open ' + h[1] + '’s card'; b.textContent = h[1]; frag.appendChild(b); last = h[0] + h[1].length; });
      frag.appendChild(document.createTextNode(t.slice(last))); if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });
  }

  /* ---------- card ---------- */
  var modal, lastFocus;
  function ensureModal() {
    if (modal) return modal;
    var css = document.createElement('style'); css.textContent = '.fig-name-link{all:unset;cursor:pointer;color:inherit;border-bottom:1px dotted #D4AF37;text-decoration:none}.fig-name-link:hover,.fig-name-link:focus-visible{color:#D4AF37;outline:2px solid #D4AF37;outline-offset:2px}.fig-modal{border:0;padding:16px;background:transparent;max-width:100vw;max-height:100vh;width:100%;height:100%;color:inherit}.fig-modal:not([open]){display:none}.fig-modal[open]{display:flex;align-items:center;justify-content:center}.fig-modal::backdrop{background:rgba(5,8,18,.82)}.fig-card{background:#141A2E;color:#F3EFE2;border:1px solid #D4AF37;border-radius:14px;max-width:620px;width:100%;max-height:86vh;overflow:auto;padding:22px;font-family:Inter,system-ui,sans-serif;position:relative}.fig-card h3{font-family:"Playfair Display",Georgia,serif;margin:0 0 4px;font-size:1.5rem}.fig-card .fig-sub{color:#D4AF37;margin:0 0 12px;font-size:.9rem}.fig-card dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:10px 0}.fig-card dt{color:#aab2c8}.fig-card dd{margin:0}.fig-card blockquote{margin:8px 0;padding-left:12px;border-left:3px solid #D4AF37}.fig-table{width:100%;border-collapse:collapse}.fig-table th,.fig-table td{text-align:left;padding:4px 6px;border-bottom:1px solid #2a3150}.fig-close{position:absolute;top:8px;right:10px;background:none;border:0;color:#F3EFE2;font-size:1.6rem;cursor:pointer}.fig-card a{color:#D4AF37}.fig-room{font:600 .7rem "JetBrains Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:#aab2c8;margin:0 0 4px}';
    document.head.appendChild(css);
    modal = document.createElement('dialog'); modal.className = 'fig-modal'; modal.setAttribute('aria-label', 'Profile card');
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('.fig-close')) close(); });
    modal.addEventListener('close', function () { if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} } });
    document.body.appendChild(modal); return modal;
  }
  function close() { if (modal && modal.open) modal.close(); }
  function nk(n) { return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  var bioMap = null;
  function bioFor(name) {
    var B = window.LLL_FIGURE_BIOS; if (!B) return null;
    if (!bioMap) { bioMap = {}; Object.keys(B).forEach(function (k) { bioMap[nk(k)] = B[k]; }); }
    return bioMap[nk(name)] || null;
  }
  function fromIntro(recs) {
    var r = recs && recs[0]; if (!r || typeof r !== 'object' || !r.intro) return null; var t = String(r.intro), m;
    if ((m = t.match(/Born on (\d{1,2} [A-Z][a-z]+ \d{4})/))) return [m[1], null, null];
    if ((m = t.match(/anniversary of [^.]*?death in (\d{4})/i))) return [null, 'in ' + m[1], null];
    return null;
  }
  function setRow(rows, label, val, add, force) {
    for (var i = 0; i < rows.length; i++) if (rows[i][0] === label) { if (force || rows[i][1] === NS || !rows[i][1]) rows[i][1] = val; return; }
    if (add) rows.push([label, val]);
  }
  var GROUP = /\b(team|crew|peoples|since ancient|named by|shown to be|earlier claims|dispute|University|Laboratory|Laboratories|workers|Quarrymen|expeditions|Nihon|Center|Campaign|Committee|Quartet|Organization|Programme|Institute|brothers|with Lawrence|with Oak Ridge|Bell Labs)\b/i;
  function applyBio(name, d, recs) {
    if (GROUP.test(name)) { ['Born', 'Died', 'Nationality'].forEach(function (l) { setRow(d.rows, l, 'Not applicable (group or collective record)', false, false); }); return; }
    var fb = bioFor(name), b = fb || fromIntro(recs); if (!b) return;
    if (b[0]) setRow(d.rows, 'Born', b[0], true, !!fb);
    if (b[1]) setRow(d.rows, 'Died', b[1], true, !!fb);
    if (b[2]) setRow(d.rows, 'Nationality', b[2], true, !!fb);
    if (d.sub === NS && b[2]) d.sub = b[2];
    if (b[2]) setRow(d.rows, 'Country / place', b[2], false);
  }
  function open(name, from) {
    if (!build()) return; var recs = scope.map[name]; if (!recs) return;
    var d = scope.render(name, recs); applyBio(name, d, recs); lastFocus = from || document.activeElement; var m = ensureModal();
    m.innerHTML = '<div class="fig-card"><button type="button" class="fig-close" aria-label="Close">×</button><p class="fig-room">' + esc(scope.label) + ' · this room only</p><h3>' + esc(name) + '</h3><p class="fig-sub">' + esc(d.sub) + '</p>' +
      '<dl>' + d.rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' + d.html +
      (d.sources && d.sources.length ? '<p>' + d.sources.map(function (s) { return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + ' ↗</a>'; }).join(' · ') + '</p>' : '') +
      '<p class="fig-room">Facts not shown here are ' + NS + '.</p></div>';
    if (!m.open) m.showModal(); var c = m.querySelector('.fig-close'); if (c) c.focus();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.fig-name-link'); if (b) { e.preventDefault(); open(b.dataset.figName, b); } });

  var busy = false, timer = 0;
  function run() { if (busy) return; busy = true; try { linkIn(document.body); } finally { busy = false; } }
  function start() { run(); new MutationObserver(function () { if (busy) return; clearTimeout(timer); timer = setTimeout(run, 150); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.LLL_FIGURE_CARDS = { run: run, page: page, names: function () { return build() ? Object.keys(scope.map) : []; }, open: open };
})();
