/* Animal A-Z index, profiles and world maps (T8dl).
   2,720 animals, one profile each, laid out as: classification, Also Known As, Diet, Activity, Lifespan, Weight, Conservation status, a Did you know? line,
   "Found in N countries" with flag chips, and a world map with those countries highlighted.
   The animal NAMES follow the index at a-z-animals.com (read 9 December 2026). All text, facts and numbers are the Lab's own.
   Every field carries a source label: Field Guide (from the Field Guide Zoo), Lab-curated (written from general reference knowledge, not individually cited),
   Group estimate (typical for the animal's group, not a measurement of this species), or a plain statement of what is not in the A–Z dataset.
   Public API: window.LLL_AZ_UI = { ready(cb), load(letter,cb), find(slug,cb), profile(rec), mapSVG(codes), openModal(slug), letters, rows }. */
(function () {
  'use strict';
  var A = window.LLL_AZ, W = window.LLL_WORLD;
  if (!A) return;
  var ROWS = A.rows, BYSLUG = {}, LETTERS = {}, LOADED = {}, CB = {};
  ROWS.forEach(function (r) { BYSLUG[r[0]] = r; var L = r[1].charAt(0).toLowerCase(); (LETTERS[L] = LETTERS[L] || []).push(r); });
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SRC = { c: ['Lab-curated', 'Written by the Lab from general reference knowledge. Not individually cited yet.'], f: ['Field Guide', 'Taken from the Field Guide Zoo row for this species.'], g: ['Group estimate', 'Typical for the animal’s group, not a measurement of this species.'], n: ['No record', 'The Lab has not found a published figure for this animal.'], sp: ['Species-level IUCN', 'IUCN Red List category of the parent species, as recorded on Wikidata with an IUCN Red List reference; read 18 December 2026. Wikidata gives no separate category for this subspecies.'], z: ['Wikidata, unreferenced', 'Category recorded on Wikidata for this exact name without an IUCN Red List reference; read 18 December 2026.'], w: ['IUCN via Wikidata', 'IUCN Red List category as recorded on Wikidata with an IUCN Red List reference; read 11 December 2026.'], p: ['IUCN via Wikipedia', 'IUCN Red List category as given in the species\u2019 Wikipedia article, whose taxobox cites the named Red List assessment; read 14 December 2026.'], x: ['IUCN via Wikidata', 'IUCN Red List category recorded on Wikidata for this exact scientific name, with an IUCN Red List reference; read 16 December 2026.'], y: ['IUCN via Wikipedia', 'IUCN Red List category in the taxobox of the Wikipedia article for this exact scientific name, which cites the Red List; read 16 December 2026.'], q: ['Checked: none on record', 'Checked on 16 and 18 December 2026: neither Wikidata nor the English Wikipedia taxobox gives a Red List category for this exact name. Many insects, spiders, domestic forms, hybrids and subspecies have never been assessed; the Lab does not borrow a parent species\u2019 category.'], gt: ['Group-level taxon', 'This entry is a genus, family or larger group. Its species carry different Red List categories, so no single category applies.'] };
  var STC = { 'Least Concern': 'lc', 'Near Threatened': 'nt', 'Vulnerable': 'vu', 'Endangered': 'en', 'Critically Endangered': 'cr', 'Extinct': 'ex', 'Extinct in the Wild': 'ew', 'Data Deficient': 'dd', 'Not Evaluated': 'ne', 'Domesticated (not assessed)': 'dom', 'Varies by species': 'ne', 'No Red List category on record': 'ne', 'Hybrid (not assessed)': 'dom', 'Not applicable (not a species)': 'ne', 'Not applicable (single-celled organism)': 'ne' };
  var ZONES = ['Tropical Rainforest', 'African Savanna & Grassland', 'Polar Tundra', 'Coral Reef & Deep Ocean Aquarium', 'Temperate Woodland', 'Arid Desert & Scrubland', 'Alpine & Cloud Forest', 'Mangroves & Freshwater Wetlands', 'Nocturnal Cavern', 'Temperate Grasslands & Steppe', 'Boreal Forest & Taiga', 'Mediterranean Scrub', 'Freshwater Rivers & Lakes', 'Dog Lane', 'Cat & Pet Corner', 'Farmyard', 'Prehistoric Valley', 'Insect & Arachnid House', 'Reptile House', 'Freshwater Aquarium Hall'];
  function flag(c) { if (!c || c.length !== 2) return '🏳️'; return String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65, 0x1F1E6 + c.charCodeAt(1) - 65); }
  function cname(c) { return W && W.c[c] ? W.c[c].n : c; }

  /* ---------- data loading (one file per letter) ---------- */
  function load(L, cb) {
    L = String(L).toLowerCase(); var D = (window.LLL_AZ_D = window.LLL_AZ_D || {});
    if (D[L]) return cb(D[L]);
    (CB[L] = CB[L] || []).push(cb);
    if (LOADED[L]) return; LOADED[L] = 1;
    var s = document.createElement('script'); s.src = 'az-data-' + L + '.js';
    s.onload = function () { var q = CB[L] || []; CB[L] = []; (D[L] || []).forEach(tidy); q.forEach(function (f) { f(D[L] || []); }); };
    s.onerror = function () { var q = CB[L] || []; CB[L] = []; q.forEach(function (f) { f(null); }); };
    document.head.appendChild(s);
  }
  /* very small weights are stored like 1e-06 kg: show them in grams, so they can be read (and summed) correctly; a missing Red List category stays blank */
  function tidy(r) {
    if (/^No Red List/.test(r.st || '')) r.st = '';
    r.w = String(r.w || '').replace(/^(\d+(?:\.\d+)?e-\d+)\s*[–-]\s*([\d.]+(?:e-\d+)?)\s*kg/, function (m, a, b) { return +(a * 1000).toPrecision(3) + '–' + +(b * 1000).toPrecision(3) + ' g'; });
  }
  function find(slug, cb) {
    var r = BYSLUG[slug]; if (!r) return cb(null);
    load(r[1].charAt(0).toLowerCase(), function (d) { cb(d ? d.filter(function (x) { return x.s === slug; })[0] || null : null); });
  }

  /* ---------- world map ---------- */
  var BASE = null;
  function baseSVG() {
    if (BASE) return BASE; if (!W) return '';
    var d = []; Object.keys(W.c).forEach(function (k) { d.push(W.c[k].p); });
    BASE = '<path class="az-land" d="' + d.join('') + '"/>'; return BASE;
  }
  function mapSVG(codes) {
    if (!W) return '';
    var hi = '', dots = '';
    (codes || []).forEach(function (k) {
      var c = W.c[k]; if (!c) return;
      hi += '<path class="az-hi" d="' + c.p + '"><title>' + esc(c.n) + '</title></path>';
      if (c.a < 14) dots += '<circle class="az-dot" cx="' + c.x + '" cy="' + c.y + '" r="3.4"><title>' + esc(c.n) + '</title></circle>';
    });
    return '<svg class="az-map" viewBox="0 0 1000 500" role="img" aria-label="World map with the countries where this animal lives highlighted">' + '<rect class="az-sea" width="1000" height="500"/>' + baseSVG() + hi + dots + '</svg>';
  }

  /* ---------- profile ---------- */
  function badge(k) { var s = SRC[k] || SRC.n; return '<span class="az-src az-src-' + k + '" title="' + esc(s[1]) + '">' + s[0] + '</span>'; }
  function row(label, v, k) { return v ? '<div class="az-r"><dt>' + label + '</dt><dd>' + esc(v) + ' ' + badge(k) + '</dd></div>' : ''; } /* a field without a value is left out */
  function statusChip(r) {
    var st = r.st, k = STC[st] || 'ne'; if (!st) return '';
    return '<span class="az-st az-st-' + k + '">' + esc(st) + '</span>';
  }
  function overview(r) {
    var bits = [];
    var lb = r.lb.toLowerCase();
    var s = 'The ' + esc(r.n.replace(/\s*\(.*/, '')) + ' is listed here as a ' + esc(lb) + '. ';
    if (r.d && r.src.d !== 'n') s += 'It is classed as ' + (/^[aeiou]/i.test(r.d) ? 'an ' : 'a ') + esc(r.d.toLowerCase()) + (r.src.d === 'g' ? ' (as a group)' : '') + '. ';
    if (r.ac) s += 'Its activity pattern is typically ' + esc(r.ac.toLowerCase()) + '. ';
    s += esc(r.h) + ' ';
    return s;
  }
  function countriesBlock(r) {
    if (!r.c || !r.c.length) return '';
    var n = r.c.length, wide = n > 90;
    var h = '<h3>' + (wide ? 'Found worldwide' : 'Found in ' + n + ' ' + (n === 1 ? 'country' : 'countries')) + ' ' + badge(r.src.c) + '</h3>';
    if (!wide) h += '<ul class="az-chips">' + r.c.map(function (c) { return '<li><span class="az-fl" aria-hidden="true">' + flag(c) + '</span> ' + esc(cname(c)) + '</li>'; }).join('') + '</ul>';
    else h += '<p class="az-muted">This is a broad group, found on almost every continent. The map shows the wide range.</p>';
    h += mapSVG(r.c);
    h += '<p class="az-muted az-note">' + (r.src.c === 'g' ? 'Countries are an approximate range worked out from the animal’s name, family or breed origin. They are not a survey or range map, and some countries inside a range may not be included.' : 'Countries listed by the Lab from general reference knowledge; not individually cited yet.') + '</p>';
    return h;
  }
  function profile(r, o) {
    o = o || {}; var L = r.n.charAt(0).toUpperCase(), z = ZONES[r.z] || '';
    var h = '';
    h += '<article class="az-prof" data-slug="' + esc(r.s) + '">';
    if (!o.modal) h += '<nav class="az-crumb" aria-label="Breadcrumb"><a href="animals.html">Animals</a> › <a href="animals-az.html#' + L.toLowerCase() + '">Animals that start with ' + L + '</a> › <span>' + esc(r.n) + '</span></nav>';
    h += '<header class="az-ph"><span class="az-kick">' + esc(r.lb) + '</span><h1 class="az-h1">' + esc(r.n) + '</h1><p class="az-sub">' + esc(r.t) + '</p></header>';
    h += '<p class="az-ov">' + overview(r) + '</p>';
    h += '<section class="az-card" aria-label="Quick facts"><dl class="az-facts">';
    if (r.a && r.a.length) h += '<div class="az-r"><dt>Also known as</dt><dd>' + esc(r.a.join(', ')) + ' ' + badge('c') + '</dd></div>';
    h += row('Diet', r.d, r.src.d);
    h += row('Activity', r.ac, r.src.ac);
    h += row('Lifespan', r.l, r.src.l);
    h += row('Weight', r.w, r.src.w);
    if (r.st) h += '<div class="az-r"><dt>Status</dt><dd>' + statusChip(r) + ' ' + badge(r.src.st) + (r.ie ? ' <small class="az-muted">' + esc(r.ie) + '</small>' : '') + '</dd></div>';
    h += row('Scientific name', r.sc, r.src.sc);
    if (z) h += '<div class="az-r"><dt>Zoo enclosure</dt><dd>' + esc(z) + ' <a class="az-zoo" href="animals.html#station-zoo" data-zoo="' + esc(r.s) + '">Find it in the walkable zoo</a></dd></div>';
    h += '</dl></section>';
    if (r.y) h += '<section class="az-did"><h3>Did you know?</h3><p>' + esc(r.y) + (r.src.y === 'g' ? ' <span class="az-muted">(about the group)</span>' : '') + ' ' + (r.src.y !== 'n' ? badge(r.src.y) : '') + '</p></section>';
    if (r.c && r.c.length) h += '<section class="az-where">' + countriesBlock(r) + '</section>';
    h += '<p class="az-legend">Labels: ' + badge('f') + ' ' + badge('c') + ' ' + badge('g') + ' ' + badge('n') + ' Group estimates and curated values have not been checked against a citation yet. See the <a href="policy.html#editorial-standard">editorial standard</a>.</p>';
    h += '</article>';
    return h;
  }

  /* ---------- modal used by the zoo ---------- */
  var MOD = null, LASTF = null;
  function closeModal() { if (!MOD) return; MOD.hidden = true; MOD.innerHTML = ''; document.body.classList.remove('az-lock'); if (LASTF && LASTF.focus) try { LASTF.focus(); } catch (e) { } }
  function openModal(slug) {
    LASTF = document.activeElement;
    if (!MOD) {
      MOD = document.createElement('div'); MOD.className = 'az-modal'; MOD.setAttribute('role', 'dialog'); MOD.setAttribute('aria-modal', 'true'); MOD.setAttribute('aria-label', 'Animal profile'); MOD.hidden = true; document.body.appendChild(MOD);
      MOD.addEventListener('click', function (e) { if (e.target === MOD || (e.target.closest && e.target.closest('.az-x'))) closeModal(); });
      document.addEventListener('keydown', function (e) { if (MOD && !MOD.hidden && (e.key === 'Escape')) { closeModal(); e.stopPropagation(); } }, true);
    }
    find(slug, function (r) {
      if (!r) return;
      MOD.innerHTML = '<div class="az-sheet"><button class="az-x" type="button" aria-label="Close profile">✕</button>' + profile(r, { modal: true }) + '<p class="az-more"><a class="btn" href="animal.html?a=' + encodeURIComponent(r.s) + '">Open the full profile page</a></p></div>';
      MOD.hidden = false; document.body.classList.add('az-lock');
      var x = MOD.querySelector('.az-x'); if (x) x.focus();
    });
  }

  window.LLL_AZ_UI = { ready: function (cb) { cb(); }, load: load, find: find, profile: profile, mapSVG: mapSVG, openModal: openModal, closeModal: closeModal, letters: LETTERS, rows: ROWS, bySlug: BYSLUG, zones: ZONES, flag: flag, esc: esc, STC: STC, badge: badge };
})();
