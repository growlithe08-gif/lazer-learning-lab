/* T9b: the full animal profile on animal.html, in thirteen sections:
   Overview, Distribution, Size compared with a person, At a glance, Scientific classification, Distinguishing features,
   Physical measurements, Conservation, Life cycle, Behaviour, People and this animal, Relationships, Questions.
   All prose is assembled by the Lab from the fields it holds. Classification comes from Wikidata (CC0,
   read 10 December 2026, az-taxa.js); the IUCN category only where Wikidata cites a named Red List edition (az-data-*.js, read 11 December 2026); every other value keeps its own source label. A field or section without a value is left out. */
(function () {
  'use strict';
  var U = window.LLL_AZ_UI, A = window.LLL_AZ; if (!U || !A) return;
  var esc = U.esc, badge = U.badge, W = window.LLL_WORLD, T = window.LLL_AZ_TAXA || { by: {}, rows: [] }, LF = window.LLL_AZ_LIFE || {};
  /* author, year and measurements from Wikidata (az-life-data.js); a field that is missing there is left out */
  function mass(v) { return v >= 1000 ? (v / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' t' : v >= 1 ? v.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' kg' : v >= 0.001 ? (v * 1000).toLocaleString('en-US', { maximumFractionDigits: v < 0.01 ? 1 : 0 }) + ' g' : (v * 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' mg'; }
  function span(a, f) { return Math.abs(a[1] - a[0]) / a[1] < 0.03 ? f(a[1]) : f(a[0]) + ' to ' + f(a[1]); }
  function metres(v) { return v >= 1 ? v.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' m' : v >= 0.1 ? Math.round(v * 100) + ' cm' : (v * 100).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' cm'; }
  function days(v) { return v >= 60 ? Math.round(v) + ' days, about ' + Math.round(v / 30.4) + ' months' : Math.round(v) + ' days'; }
  function adult(o) { return !o ? null : o.m ? span(o.m, mass) : o.mm ? 'males ' + mass(o.mm) + ', females ' + mass(o.mf) : null; }
  function kgOf(r) { var o = LF[r.s]; return o && o.m ? (o.m[0] + o.m[1]) / 2 : o && o.mm ? (o.mm + o.mf) / 2 : null; }
  var IUCN = { 'least concern': 'Least Concern', 'near threatened': 'Near Threatened', 'vulnerable': 'Vulnerable', 'endangered': 'Endangered', 'critically endangered': 'Critically Endangered', 'extinct': 'Extinct', 'extinct in the wild': 'Extinct in the Wild', 'data deficient': 'Data Deficient' };
  var MEANING = { 'Least Concern': 'not currently at risk of extinction', 'Near Threatened': 'close to qualifying for a threatened category', 'Vulnerable': 'at high risk of extinction in the wild', 'Endangered': 'at very high risk of extinction in the wild', 'Critically Endangered': 'at extremely high risk of extinction in the wild', 'Extinct in the Wild': 'surviving only in captivity or outside its natural range', 'Extinct': 'no longer living anywhere', 'Data Deficient': 'too poorly known to assess' };
  var DOMESTIC = { dog: 1, dogx: 1, catb: 1, chick: 1, cattle: 1, goat: 1, sheep: 1, horse: 1, pet: 1 };
  var RANKS = [['kingdom', 'Kingdom'], ['phylum', 'Phylum'], ['class', 'Class'], ['order', 'Order'], ['family', 'Family'], ['genus', 'Genus'], ['species', 'Species']];
  function known(v) { return !!v; }
  function cname(c) { return W && W.c && W.c[c] ? W.c[c].n : c; }
  function an(w) { return /^[aeiou]/i.test(w) ? 'an ' : 'a '; }
  function short(n) { return n.replace(/\s*\(.*/, ''); }
  function tx(r) { return T.by[r.s] || null; }
  function status(r) {
    // IUCN categories only when Wikidata's statement cites a named IUCN Red List edition (qa/apply-iucn-wikidata.py);
    // non-IUCN labels (domestic breeds, prehistoric Extinct, Varies by species) keep their own source label.
    if (known(r.st)) return { v: r.st, src: r.src.st, ed: r.ie };
    return null;
  }
  function srcTag(k) { return k === 'wd' ? '<span class="az-src az-src-wd" title="From Wikidata (CC0).">Wikidata</span>' : badge(k); }
  function sec(id, title, body) { return '<section class="az9-sec" id="' + id + '" aria-labelledby="' + id + '-h"><h2 id="' + id + '-h">' + title + '</h2>' + body + '</section>'; }
  function kg(w) { // "40–65 kg" / "3–6 kg (range...)" / "450 g" -> mean kg, or null
    if (!known(w)) return null; var m = /([\d.,]+)\s*(?:[–-]\s*([\d.,]+))?\s*(kg|g|t|tonnes?)\b/i.exec(w); if (!m) return null;
    var a = parseFloat(m[1].replace(/,/g, '')), b = m[2] ? parseFloat(m[2].replace(/,/g, '')) : a, u = m[3].toLowerCase(), v = (a + b) / 2;
    return u === 'g' ? v / 1000 : u.charAt(0) === 't' ? v * 1000 : v;
  }
  function overview(r, st, t) {
    var n = short(r.n), s = 'The ' + esc(n) + ' is ' + an(r.lb) + esc(r.lb.toLowerCase());
    if (t && t.family) s += ' in the family ' + esc(t.family) + (t.order ? ' (order ' + esc(t.order) + ')' : '');
    s += '. ';
    if (known(r.d) && r.src.d !== 'n') s += 'It is ' + an(r.d) + esc(r.d.toLowerCase()) + (r.src.d === 'g' ? ', as is typical of its group' : '') + '. ';
    if (r.c && r.c.length) s += r.c.length > 90 ? 'It is found on almost every continent. ' : 'It is recorded in ' + r.c.length + (r.c.length === 1 ? ' country' : ' countries') + (r.c.length <= 3 ? ': ' + r.c.map(function (c) { return esc(cname(c)); }).join(', ') : '') + '. ';
    if (st) s += 'Its conservation status is ' + esc(st.v) + (MEANING[st.v] ? ', meaning it is ' + MEANING[st.v] : '') + '. ';
    return '<p class="az-ov">' + s + '</p><p class="az-muted">' + esc(r.h) + '</p>';
  }
  function distribution(r) {
    if (!r.c || !r.c.length) return '';
    var n = r.c.length, wide = n > 90, h = '<p class="az9-lede">' + (wide ? 'Found worldwide' : 'Found in ' + n + ' ' + (n === 1 ? 'country' : 'countries')) + ' ' + badge(r.src.c) + '</p>';
    if (!wide) h += '<ul class="az-chips">' + r.c.map(function (c) { return '<li><span class="az-fl" aria-hidden="true">' + U.flag(c) + '</span> ' + esc(cname(c)) + '</li>'; }).join('') + '</ul>';
    h += U.mapSVG(r.c) + '<p class="az-muted az-note">' + (r.src.c === 'g' ? 'An approximate range worked out from the animal’s group or breed origin, not a survey or range map.' : 'Countries listed by the Lab from general reference knowledge; not individually cited yet.') + '</p>';
    return h;
  }
  function sizeVsHuman(r) {
    var lk = kgOf(r), m = lk || kg(r.w), H = 70, ws = lk ? 'wd' : r.src.w;
    if (m == null || ws === 'n') return '';
    var big = Math.max(m, H), ra = Math.sqrt(m / big), rh = Math.sqrt(H / big), R = 64;
    var ratio = m >= H ? (m / H >= 1.95 ? 'about ' + Math.round(m / H) + ' times' : 'about as heavy as') : (H / m >= 1.95 ? 'about 1/' + Math.round(H / m) + ' of' : 'a little lighter than');
    var txt = m >= H ? (/times/.test(ratio) ? 'At around ' + fmtKg(m) + ', it weighs ' + ratio + ' as much as a 70 kg adult.' : 'At around ' + fmtKg(m) + ', it is ' + ratio + ' a 70 kg adult.') : 'At around ' + fmtKg(m) + ', it weighs ' + ratio + ' the weight of a 70 kg adult.';
    var svg = '<svg class="az9-size" viewBox="0 0 320 166" role="img" aria-label="' + esc(txt) + '"><line x1="10" y1="140" x2="310" y2="140" class="az9-ground"/>' +
      '<circle cx="90" cy="' + (140 - R * rh) + '" r="' + (R * rh) + '" class="az9-hum"/><text x="90" y="158" class="az9-lbl">Person, 70 kg</text>' +
      '<circle cx="230" cy="' + (140 - R * Math.max(ra, 0.02)) + '" r="' + Math.max(1.5, R * ra) + '" class="az9-ani"/><text x="230" y="158" class="az9-lbl">' + esc(short(r.n).slice(0, 24)) + '</text></svg>';
    return svg + '<p>' + esc(txt) + ' ' + srcTag(ws) + '</p><p class="az-muted az-note">Circles are drawn with area in proportion to body weight' + (ws === 'g' ? '; the weight is a typical value for the group, not a measurement of this animal' : '') + '.</p>';
  }
  function fmtKg(m) { return m >= 1000 ? (m / 1000).toFixed(m >= 10000 ? 0 : 1) + ' tonnes' : m >= 1 ? (m >= 10 ? Math.round(m) : m.toFixed(1)) + ' kg' : Math.round(m * 1000) + ' g'; }
  function row(l, v, k) { return known(v) ? '<div class="az-r"><dt>' + l + '</dt><dd>' + esc(v) + ' ' + (k ? srcTag(k) : '') + '</dd></div>' : ''; }
  function glance(r, st) {
    var z = U.zones[r.z] || '';
    return '<dl class="az-facts">' + (r.a && r.a.length ? '<div class="az-r"><dt>Also known as</dt><dd>' + esc(r.a.join(', ')) + '</dd></div>' : '') + row('Group', r.lb) + row('Diet', r.d, r.src.d) + row('Activity', r.ac, r.src.ac) + row('Habitat', r.h) +
      (st ? '<div class="az-r"><dt>Status</dt><dd><span class="az-st az-st-' + (U.STC[st.v] || 'ne') + '">' + esc(st.v) + '</span> ' + srcTag(st.src) + (st.ed ? ' <small class="az-muted">' + esc(st.ed) + '</small>' : '') + '</dd></div>' : '') +
      (z ? '<div class="az-r"><dt>Zoo enclosure</dt><dd>' + esc(z) + ' <a class="az-zoo" href="animals.html#station-zoo">Find it in the walkable zoo</a></dd></div>' : '') + '</dl>';
  }
  function classification(r, t) {
    if (!t) return known(r.t) ? '<p>' + esc(r.t) + ' ' + badge('g') + '</p>' : '';
    return '<table class="az9-tax"><tbody>' + RANKS.map(function (k) { var v = t[k[0]]; return v ? '<tr><th scope="row">' + k[1] + '</th><td>' + (k[0] === 'genus' || k[0] === 'species' ? '<i>' + esc(v) + '</i>' : esc(v)) + '</td></tr>' : ''; }).join('') + '</tbody></table>' +
      (LF[r.s] && LF[r.s].y ? '<p>The scientific name was given ' + (LF[r.s].a ? 'by ' + esc(LF[r.s].a) + ' ' : '') + 'in ' + LF[r.s].y + '. ' + srcTag('wd') + '</p>' : '') +
      (DOMESTIC[r.k] ? '<p class="az-muted az-note">This is a domestic breed or type, so it is classified with its species.</p>' : '') +
      '<p class="az-muted az-note">Source: <a href="https://www.wikidata.org/wiki/' + esc(t.q) + '" target="_blank" rel="noopener noreferrer">Wikidata ' + esc(t.q) + ' ↗</a> (CC0), read 10 December 2026. Classification follows the parent taxa recorded there.</p>';
  }
  function features(r) {
    return known(r.y) && r.src.y !== 'g' && r.src.y !== 'n' ? '<p>' + esc(r.y) + ' ' + badge(r.src.y) + '</p>' : known(r.y) ? '<p>About the wider group: ' + esc(r.y) + ' ' + badge('g') + '</p>' : '';
  }
  function measurements(r) {
    var o = LF[r.s] || {}, a = adult(o); return !known(r.w) && !a && !o.w ? '' : '<dl class="az-facts">' + (a ? row('Adult weight', a, 'wd') : '') + (a && r.src.w === 'g' ? '' : row('Weight', r.w, r.src.w)) + (o.w ? row('Wingspan', span(o.w, metres), 'wd') : '') + '</dl>';
  }
  function conservation(r, st) {
    var sc = known(r.sc) ? r.sc : short(r.n);
    var h = st ? '<p><span class="az-st az-st-' + (U.STC[st.v] || 'ne') + '">' + esc(st.v) + '</span> ' + srcTag(st.src) + (MEANING[st.v] ? ' The category means the animal is ' + MEANING[st.v] + '.' : '') + '</p>' : '';
    if (DOMESTIC[r.k]) h += '<p class="az-muted">Domestic breeds are not assessed on the IUCN Red List.</p>';
    h += '<ul class="az9-links"><li><a href="https://www.iucnredlist.org/search?query=' + encodeURIComponent(sc) + '&searchType=species" target="_blank" rel="noopener noreferrer">Search the IUCN Red List for <i>' + esc(sc) + '</i> ↗</a></li><li><a href="https://www.worldwildlife.org/species/directory" target="_blank" rel="noopener noreferrer">WWF species directory ↗</a></li></ul>';
    return h;
  }
  function lifeCycle(r) { var o = LF[r.s] || {}, h = row('Lifespan', r.l, r.src.l) + (o.l ? row('Longest life listed', o.l.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' years', 'wd') : '') + (o.g ? row('In the womb', days(o.g), 'wd') : '') + (o.e ? row('In the egg', days(o.e), 'wd') : '') + (o.n ? row('Young at a time', 'about ' + o.n.toLocaleString('en-US', { maximumFractionDigits: 1 }), 'wd') : '') + (o.b ? row('Weight at birth', mass(o.b), 'wd') : ''); return h ? '<dl class="az-facts">' + h + '</dl>' : ''; }
  function behaviour(r) {
    var s = []; if (known(r.ac)) s.push('It is mostly ' + esc(r.ac.toLowerCase()) + ' ' + badge(r.src.ac) + '.'); if (known(r.d)) s.push('Its diet is that of ' + an(r.d) + esc(r.d.toLowerCase()) + ' ' + badge(r.src.d) + '.');
    return s.length ? '<p>' + s.join(' ') + '</p>' : '';
  }
  function people(r) {
    if (DOMESTIC[r.k]) return '<p>This animal is kept by people as ' + (r.k === 'dog' || r.k === 'dogx' ? 'a dog breed' : r.k === 'catb' ? 'a cat breed' : r.k === 'pet' ? 'a pet' : 'livestock or a working animal') + ', so its range follows where people keep it.</p>';
    var z = U.zones[r.z]; return z ? '<p>In the Lab it lives in the ' + esc(z) + ' area of the walkable zoo.</p>' : '';
  }
  function relationships(r, t) {
    if (!t) return '';
    var out = [], seen = {}; seen[r.s] = 1;
    [['genus', 'Same genus'], ['family', 'Same family'], ['order', 'Same order']].forEach(function (k) {
      var v = t[k[0]]; if (!v) return;
      var list = T.rows.filter(function (x) { return T.by[x] && T.by[x][k[0]] === v && !seen[x]; }).slice(0, 10);
      list.forEach(function (x) { seen[x] = 1; });
      if (list.length) out.push('<h3>' + k[1] + ' <span class="az-muted">(' + esc(v) + ')</span></h3><div class="az-grid">' + list.map(function (x) { var row = U.bySlug[x]; return row ? '<a class="az-cardlink" href="animal.html?a=' + encodeURIComponent(x) + '"><b>' + esc(row[1]) + '</b><span>' + esc(T.by[x].species || '') + '</span></a>' : ''; }).join('') + '</div>');
    });
    return out.length ? out.join('') + '<p class="az-muted az-note">Relatives are other animals in the Lab’s index that share a genus, family or order on Wikidata.</p>' : '';
  }
  function faqs(r, st, t) {
    var n = short(r.n), q = [];
    if (t && t.species) q.push(['What is the scientific name of the ' + n + '?', '<i>' + esc(t.species) + '</i>' + (t.family ? ', in the family ' + esc(t.family) : '') + '.']);
    if (known(r.d)) q.push(['What does the ' + n + ' eat?', 'It is ' + an(r.d) + esc(r.d.toLowerCase()) + (r.src.d === 'g' ? ' (typical of its group)' : '') + '.']);
    if (r.c && r.c.length) q.push(['Where does the ' + n + ' live?', r.c.length > 90 ? 'Almost everywhere: the range covers most of the world.' : 'It is recorded in ' + r.c.slice(0, 8).map(function (c) { return esc(cname(c)); }).join(', ') + (r.c.length > 8 ? ' and ' + (r.c.length - 8) + ' more countries' : '') + '.']);
    if (st) q.push(['Is the ' + n + ' endangered?', st.v === 'Least Concern' ? 'No. It is listed as Least Concern.' : (/Endangered|Vulnerable|Extinct/.test(st.v) ? 'Yes. ' : '') + 'It is listed as ' + esc(st.v) + (MEANING[st.v] ? ', ' + MEANING[st.v] : '') + '.']);
    if (known(r.l)) q.push(['How long does the ' + n + ' live?', esc(r.l) + (r.src.l === 'g' ? ' (typical of its group)' : '') + '.']);
    if (known(r.ac)) q.push(['Is the ' + n + ' active by day or by night?', 'It is mostly ' + esc(r.ac.toLowerCase()) + '.']);
    return q.length ? q.map(function (x) { return '<details class="az9-faq"><summary>' + esc(x[0]) + '</summary><p>' + x[1] + '</p></details>'; }).join('') : '';
  }
  var SECS = [['ov', 'Overview'], ['dist', 'Distribution'], ['size', 'Size compared with a person'], ['glance', 'At a glance'], ['class', 'Scientific classification'], ['feat', 'Distinguishing features'], ['meas', 'Physical measurements'], ['cons', 'Conservation'], ['life', 'Life cycle'], ['beh', 'Behaviour'], ['ppl', 'People and this animal'], ['rel', 'Relationships'], ['faq', 'Questions']];
  U.life = { mass: mass, adult: function (r) { return adult(LF[r.s]); }, kg: function (r) { return kgOf(r) || (r.src.w !== 'n' ? kg(r.w) : null); }, of: function (s) { return LF[s] || {}; } };
  U.profile = function (r) {
    var st = status(r), t = tx(r), L = r.n.charAt(0).toUpperCase();
    var h = '<article class="az-prof az9" data-slug="' + esc(r.s) + '">';
    h += '<nav class="az-crumb" aria-label="Breadcrumb"><a href="animals.html">Animals</a> › <a href="animals-az.html#' + L.toLowerCase() + '">Animals that start with ' + L + '</a> › <span>' + esc(r.n) + '</span></nav>';
    h += '<header class="az-ph"><h2 class="az-h1">' + esc(r.n) + '</h2><p class="az-sub">' + (t && t.species ? '<i>' + esc(t.species) + '</i> · ' : known(r.sc) ? '<i>' + esc(r.sc) + '</i> · ' : '') + esc(r.lb) + (st ? ' · <span class="az-st az-st-' + (U.STC[st.v] || 'ne') + '">' + esc(st.v) + '</span>' : '') + '</p></header>';
    var B = { ov: overview(r, st, t), dist: distribution(r), size: sizeVsHuman(r), glance: glance(r, st), 'class': classification(r, t), feat: features(r), meas: measurements(r), cons: conservation(r, st), life: lifeCycle(r), beh: behaviour(r), ppl: people(r), rel: relationships(r, t), faq: faqs(r, st, t) };
    var ON = SECS.filter(function (s) { return B[s[0]]; });
    h += '<nav class="az9-toc" aria-label="On this page">' + ON.map(function (s) { return '<a href="#' + s[0] + '">' + s[1] + '</a>'; }).join('') + '</nav>';
    ON.forEach(function (s) { h += sec(s[0], s[1], B[s[0]]); });
    h += '<p class="az-legend">Labels: ' + badge('f') + ' ' + badge('c') + ' ' + badge('g') + ' ' + badge('n') + ' ' + srcTag('wd') + ' Group estimates and curated values have not been checked against a citation yet. See the <a href="policy.html#editorial-standard">editorial standard</a>.' + (t && t.wp ? ' Further reading: <a href="https://en.wikipedia.org/wiki/' + esc(t.wp) + '" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>.' : '') + '</p></article>';
    return h;
  };
})();
