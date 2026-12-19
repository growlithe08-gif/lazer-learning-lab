/* T23: Bite-Force Lab (animals.html). A gnathodynamometer bench modelled on the Scale of the Universe slider:
   a logarithmic bite scale from about 0 N to Megalodon, a clay bite-force meter whose needle follows the reading, the
   animal's Blender clay cast, and a ledger that gives every Field Guide Zoo species a status. Data: bite-force-data.js. */
(function () {
  'use strict';
  var root = document.getElementById('bite-lab'), D = window.LLL_BITE;
  if (!root || !D) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var CLS = {
    meas: ['Measured', 'Recorded on a bite-force meter'],
    est: ['Cited estimate', 'From a skull or muscle model of a living animal'],
    expert: ['Expert Biomechanical Estimate', 'Extinct: modelled from fossils, never measured'],
    unv: ['Unverified · estimate only', 'No peer-reviewed measurement'],
    none: ['No biting jaws', 'About 0 N by anatomy'],
    brief: ['Primary source not reached', 'Often-quoted figure; its primary source could not be reached']
  };
  var LO = -1, HI = 5.3; // log10 newtons: 0.1 N to about 200,000 N
  var rows = D.rows.slice();
  var onScale = rows.filter(function (r) { return r.n != null; }).sort(function (a, b) { return a.n - b.n; });
  var off = rows.filter(function (r) { return r.n == null; });
  var L = function (n) { return n > 0 ? Math.log10(n) : LO; };
  var num = function (v, d) { return v.toLocaleString('en', { maximumFractionDigits: d == null ? (v < 10 ? 2 : 0) : d }); };
  function sprite(r, h) {
    var B = window.LLL_BLENDER; if (!B || !r.model) return '';
    var p = r.model.split(':'), g = p[0], k = p[1], m = null, key = k;
    if (g === 'fossil') m = B.fossil && B.fossil[k];
    else if (B.zoo) { for (var z in B.zoo) if (z.indexOf(k + '|') === 0) { m = B.zoo[z]; key = z; break; } }
    if (!m) return '';
    return '<span class="bf-cast" role="img" aria-label="' + esc(r.name) + ', Blender clay cast" style="height:' + h + 'px;aspect-ratio:' + m[0] + '/' + m[1] + ';background-image:url(assets/t21/creature/' + g + '/' + key.replace(/[^a-z0-9-]/gi, '_') + '.webp);background-size:' + (m[2] * 100) + '% 100%"></span>';
  }
  root.innerHTML =
    '<div class="bf-head"><p class="eyebrow">Bite-Force Lab · gnathodynamometer bench</p><h2>How hard can it bite?</h2>' +
    '<p>Slide along a bite scale that runs from animals with no biting jaws at all to the extinct giants. The bench is a gnathodynamometer: the animal closes its jaws on two padded plates, a strain gauge in the beam turns the squeeze into a reading, and the dial shows it. Living animals are labelled by how the figure was obtained; extinct animals can only be modelled.</p></div>' +
    '<div class="bf-bench"><figure class="bf-rig" data-no-reveal><div class="bf-stage"><img src="assets/t23/bite/gnathodynamometer.webp" width="720" height="460" alt="Clay model of a bite-force meter: two padded bite plates on a load-cell beam, wired to a round dial gauge">' +
    '<svg class="bf-dial" viewBox="-100 -100 200 200" preserveAspectRatio="none" aria-hidden="true"><g class="bf-ticks"></g><line class="bf-needle" x1="0" y1="10" x2="0" y2="-78"/><circle r="6" class="bf-hub"/></svg></div>' +
    '<div class="bf-castwrap" aria-live="off"></div></figure>' +
    '<div class="bf-read" aria-live="polite"><p class="bf-cls"></p><h3 class="bf-name"></h3><p class="bf-n"></p><p class="bf-units"></p><p class="bf-line"></p><p class="bf-src"></p></div></div>' +
    '<div class="bf-scale"><label for="bf-slider">Bite scale · left weaker · right stronger (logarithmic)</label><input id="bf-slider" type="range" min="0" max="1000" step="1" value="0">' +
    '<div class="bf-axis"><span>≈0 N</span><span>1 N</span><span>100 N</span><span>10 kN</span><span>200 kN</span></div></div>' +
    '<div class="bf-legend" role="group" aria-label="Show bite figures by kind"></div>' +
    '<ol class="bf-chips"></ol>' +
    '<div class="bf-ledger"><h3>Every Field Guide Zoo species</h3><p class="bf-sum"></p><input class="search-input bf-q" type="search" placeholder="Find a species…" aria-label="Find a species in the bite ledger"><ul class="bf-list"></ul></div>' +
    '<p class="bf-note">Force is given in newtons (N), pounds-force (lbf) and kilograms-force (kgf). Popular articles often write a bite force in pounds-force as “psi”, which is really a unit of pressure; the Lab shows psi only where a source gives a true tooth pressure. Figures read ' + esc(D.read) + ' from the English Wikipedia articles named under each reading and the studies they cite.</p>';
  var $ = function (s) { return root.querySelector(s); };
  var slider = $('#bf-slider'), needle = $('.bf-needle'), filt = {};
  Object.keys(CLS).forEach(function (k) { filt[k] = true; });
  // dial ticks: decades from 0.1 N to 100 kN
  var tk = ''; for (var d = LO; d <= 5; d++) { var a = ang(d); tk += '<line x1="' + (Math.sin(a) * 66).toFixed(1) + '" y1="' + (-Math.cos(a) * 66).toFixed(1) + '" x2="' + (Math.sin(a) * 80).toFixed(1) + '" y2="' + (-Math.cos(a) * 80).toFixed(1) + '"/>'; }
  $('.bf-ticks').innerHTML = tk;
  function ang(l) { return (-135 + (Math.max(LO, Math.min(HI, l)) - LO) / (HI - LO) * 270) * Math.PI / 180; }
  function legend() {
    $('.bf-legend').innerHTML = Object.keys(CLS).map(function (k) { return '<button type="button" class="bf-tag bf-' + k + '" aria-pressed="' + filt[k] + '" data-k="' + k + '">' + esc(CLS[k][0]) + '</button>'; }).join('');
  }
  function chips() {
    $('.bf-chips').innerHTML = rows.filter(function (r) { return filt[r.cls]; }).sort(function (a, b) { return (a.n == null ? 1e9 : a.n) - (b.n == null ? 1e9 : b.n); }).map(function (r) {
      return '<li><button type="button" class="bf-chip bf-' + r.cls + '" data-id="' + r.id + '">' + esc(r.name) + '<small>' + (r.n == null ? 'no figure' : r.n === 0 ? '≈0 N' : r.mid ? num(r.lo) + '–' + num(r.hi) + ' N' : num(r.n) + ' N') + '</small></button></li>';
    }).join('');
  }
  var cur = null;
  function show(r, fromSlider) {
    cur = r;
    var c = CLS[r.cls];
    $('.bf-cls').innerHTML = '<span class="bf-tag bf-' + r.cls + '">' + esc(c[0]) + '</span> ' + esc(c[1]) + (r.record ? ' · <strong>record holder</strong>' : '');
    $('.bf-name').textContent = r.name;
    if (r.n == null) { $('.bf-n').textContent = 'No figure'; $('.bf-units').textContent = r.psiBrief ? 'Reported figure: about ' + r.psiBrief + ' “psi” (primary source not reached)' + (r.bfq ? ' · BFQ ' + r.bfq : '') : 'No bite-force figure on record'; }
    else if (r.n === 0) { $('.bf-n').textContent = '≈ 0 N'; $('.bf-units').textContent = 'No jaws or no teeth to bite with'; }
    else {
      if (r.mid) { $('.bf-n').innerHTML = num(r.lo) + '–' + num(r.hi) + ' <abbr title="newtons">N</abbr><small>cited range; the needle points at its middle</small>'; $('.bf-units').textContent = num(r.lo * 0.224809, 0) + '–' + num(r.hi * 0.224809, 0) + ' lbf · ' + num(r.lo / 9.80665, 0) + '–' + num(r.hi / 9.80665, 0) + ' kgf'; }
      else { $('.bf-n').innerHTML = num(r.n) + ' <abbr title="newtons">N</abbr>' + (r.lo != null && r.hi != null && r.lo !== r.hi ? '<small>cited range ' + num(r.lo) + '–' + num(r.hi) + ' N</small>' : '');
      $('.bf-units').innerHTML = num(r.n * 0.224809, r.n < 10 ? 3 : 0) + ' lbf · ' + num(r.n / 9.80665, r.n < 10 ? 3 : 0) + ' kgf' + (r.psi ? ' · tooth pressure ' + num(r.psi) + ' psi (cited)' : '') + (r.bfq ? ' · BFQ ' + r.bfq : ''); }
    }
    $('.bf-line').textContent = r.line;
    $('.bf-src').textContent = 'Source: ' + r.src;
    $('.bf-castwrap').innerHTML = sprite(r, window.innerWidth < 600 ? 64 : 120);
    needle.style.transform = 'rotate(' + (r.n == null ? -135 : ang(L(r.n)) * 180 / Math.PI) + 'deg)';
    root.querySelectorAll('.bf-chip').forEach(function (b) { b.setAttribute('aria-current', b.dataset.id === r.id ? 'true' : 'false'); });
    if (!fromSlider && r.n != null) slider.value = Math.round((L(r.n) - LO) / (HI - LO) * 1000);
    slider.setAttribute('aria-valuetext', r.name + ', ' + (r.n == null ? 'no figure' : r.n === 0 ? 'about 0 newtons' : num(r.n) + ' newtons'));
  }
  slider.addEventListener('input', function () {
    var l = LO + slider.value / 1000 * (HI - LO), best = null, bd = 1e9;
    onScale.forEach(function (r) { if (!filt[r.cls]) return; var d = Math.abs(L(r.n) - l); if (d < bd) { bd = d; best = r; } });
    if (best && best !== cur) show(best, true);
  });
  root.addEventListener('click', function (e) {
    var t = e.target.closest('.bf-chip'); if (t) { show(rows.find(function (r) { return r.id === t.dataset.id; })); return; }
    var g = e.target.closest('.bf-legend .bf-tag'); if (g) { filt[g.dataset.k] = !filt[g.dataset.k]; legend(); chips(); if (cur) show(cur, true); }
  });
  // Ledger: every zoo species gets a status
  var Z = window.LLL_ZOO500 && window.LLL_ZOO500.rows || [], by = {};
  rows.forEach(function (r) { (r.zoo || []).forEach(function (s) { by[s] = r; }); });
  var ledger = Z.map(function (z) {
    var r = by[z[0]], b = D.bfq[z[0]], sp = D.bfqSpecies[z[0]];
    if (r) return { n: z[1], k: r.cls, t: CLS[r.cls][0] + (r.n ? ': ' + (r.mid ? num(r.lo) + '–' + num(r.hi) : num(r.n)) + ' N' : r.n === 0 ? ': ≈0 N' : '') + (b ? ' · BFQ ' + b : ''), id: r.id };
    if (b) return { n: z[1], k: 'bfq', t: 'Bite force quotient ' + b + (sp ? ' (species-level figure: ' + sp + ')' : '') + ' · no force figure on record' };
    return { n: z[1], k: 'ns', t: 'No bite-force figure on record' };
  }).sort(function (a, b) { return a.n.localeCompare(b.n); });
  var cnt = {}; ledger.forEach(function (x) { cnt[x.k] = (cnt[x.k] || 0) + 1; });
  $('.bf-sum').textContent = ledger.length + ' species: ' + [['meas', 'measured'], ['est', 'cited estimates'], ['unv', 'unverified'], ['none', 'no biting jaws'], ['bfq', 'bite force quotient only'], ['ns', 'no figure on record']].filter(function (p) { return cnt[p[0]]; }).map(function (p) { return cnt[p[0]] + ' ' + p[1]; }).join(' · ') + '.';
  function list() {
    var q = $('.bf-q').value.trim().toLowerCase();
    var hits = ledger.filter(function (x) { return !q || x.n.toLowerCase().indexOf(q) > -1; });
    var top = q ? hits : hits.filter(function (x) { return x.k !== 'ns'; });
    $('.bf-list').innerHTML = top.slice(0, 120).map(function (x) { return '<li class="bf-' + x.k + '">' + (x.id ? '<button type="button" class="bf-chip bf-' + x.k + '" data-id="' + x.id + '">' + esc(x.n) + '</button>' : '<b>' + esc(x.n) + '</b>') + '<span>' + esc(x.t) + '</span></li>'; }).join('') +
      (q ? (hits.length ? '' : '<li>No species matches.</li>') : '<li class="bf-more">Type a name to see any of the other ' + (ledger.length - top.length) + ' species, none with a bite-force figure on record.</li>');
  }
  $('.bf-q').addEventListener('input', list);
  legend(); chips(); list();
  show(rows.find(function (r) { return r.id === 'saltie'; }));
})();
