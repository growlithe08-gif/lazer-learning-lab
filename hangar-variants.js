/* T18 Hangar variant catalogue. Renders window.LLL_HANGAR_VARIANTS (hangar-variants-data.js, built by
   qa/build-hangar-variants.py from the named Wikipedia articles, read 14 December 2026). Empty fields read
   "Not stated in the article"; nothing is estimated here. */
(function () {
  'use strict';
  var D = window.LLL_HANGAR_VARIANTS; if (!D) return;
  var NYS = '<span class="az-nys">Not stated in the article</span>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(x) { return x ? esc(x) : NYS; }
  function wp(a) { return '<a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(a.replace(/ /g, '_')) + '" target="_blank" rel="noopener noreferrer">' + esc(a) + ' ↗</a>'; }
  function famFacts(f, grp) {
    var F = f.f || {}, rows = [];
    if (grp === 'tanks') rows = [['In service', F.service], ['Operators', F.operators], ['Number built', F.built], ['Mass', F.mass], ['Powerplant', F.power], ['Speed', F.speed], ['Range', F.range], ['Armament and armour', F.payload]];
    else rows = [['First flight', F.first], ['Introduced', F.intro], ['Status', F.status], ['Operators', F.operators], ['Number built', F.built], ['Production', F.produced]];
    return '<dl class="hv-facts">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + v(r[1]) + '</dd></div>'; }).join('') + '</dl>';
  }
  function variantTable(f, grp) {
    if (grp === 'tanks') {
      return '<p class="hv-note">Figures above are for the ' + esc(f.n) + ' as its article infobox gives them. Per-variant figures for ' + f.v.map(function (x) { return esc(x.n); }).join(', ') + ': ' + NYS + '.</p>';
    }
    var h = '<div class="hv-scroll"><table class="hv-table"><thead><tr><th scope="col">Variant</th><th scope="col">Powerplant</th><th scope="col">Speed</th><th scope="col">Range</th><th scope="col">' + (grp === 'airliners' ? 'Seats and payload' : 'Payload and armament') + '</th></tr></thead><tbody>';
    f.v.forEach(function (x) {
      var src = x.s === 'table' ? 'From the specifications table, ' + esc(x.n) + ' column' : x.s === 'specs' ? 'From the specifications section “' + esc(x.h || '') + '”' : 'The article gives no figures for this variant';
      h += '<tr><th scope="row">' + esc(x.n) + '<small>' + src + '</small></th><td>' + v(x.power) + '</td><td>' + v(x.speed) + '</td><td>' + v(x.range) + '</td><td>' + v(x.payload) + '</td></tr>';
    });
    return h + '</tbody></table></div>';
  }
  function shipTable(f) {
    var h = '<div class="hv-scroll"><table class="hv-table"><thead><tr><th scope="col">Ship</th><th scope="col">Laid down</th><th scope="col">Launched</th><th scope="col">Commissioned</th><th scope="col">Fate</th><th scope="col">Displacement</th><th scope="col">Speed</th><th scope="col">Range</th><th scope="col">Armament</th><th scope="col">Armour</th></tr></thead><tbody>';
    f.ships.forEach(function (s) {
      h += '<tr><th scope="row">' + esc(s.n) + '<small>' + wp(s.n) + '</small></th><td>' + v(s.laid) + '</td><td>' + v(s.launched) + '</td><td>' + v(s.commissioned) + '</td><td>' + v(s.fate) + '</td><td>' + v(s.disp) + '</td><td>' + v(s.speed) + '</td><td>' + v(s.range) + '</td><td>' + v(s.arm) + '</td><td>' + v(s.armour) + '</td></tr>';
    });
    return h + '</tbody></table></div>';
  }
  function family(f, grp, open) {
    var count = grp === 'battleships' ? f.ships.length + (f.ships.length === 1 ? ' ship' : ' ships') : f.v.length + (f.v.length === 1 ? ' variant' : ' variants');
    var body = f.missing ? '<p class="hv-note">The article ' + esc(f.a) + ' could not be read for this release. ' + NYS + '.</p>'
      : grp === 'battleships' ? shipTable(f) : famFacts(f, grp) + variantTable(f, grp);
    return '<details class="hv-fam"' + (open ? ' open' : '') + ' data-hay="' + esc((f.n + ' ' + (f.v || f.ships || []).map(function (x) { return x.n; }).join(' ')).toLowerCase()) + '"><summary><span class="hv-fam-n">' + esc(f.n) + '</span><span class="hv-fam-c">' + count + '</span></summary>' + body + '<p class="hv-src">Source: Wikipedia, ' + wp(f.a) + ', read ' + esc(D.read) + '.</p></details>';
  }
  function mount() {
    var host = document.getElementById('hangar-app'); if (!host || document.getElementById('hangar-variants')) return;
    var sec = document.createElement('section'); sec.id = 'hangar-variants'; sec.className = 'hv'; sec.setAttribute('aria-labelledby', 'hv-h');
    var tabs = D.groups.map(function (g, i) { return '<button type="button" class="hv-tab" role="tab" aria-selected="' + (i === 0) + '" data-g="' + g.id + '">' + esc(g.label) + '</button>'; }).join('');
    sec.innerHTML = '<h2 id="hv-h">Variant catalogue</h2><p class="hv-lede">Every variant on this list, airliner by airliner, aircraft by aircraft, tank by tank and ship by ship. A variant’s figures come only from the part of its Wikipedia article that names that variant; family facts come from the article’s infobox; each battleship has its own article. Anything an article does not state reads Not stated in the article.</p>' +
      '<div class="hv-bar"><div class="hv-tabs" role="tablist" aria-label="Catalogue groups">' + tabs + '</div><label class="hv-find"><span class="sr-only">Find a variant</span><input type="search" placeholder="Find a variant, e.g. A321neo, F-35B, Tirpitz" autocomplete="off"></label></div><div class="hv-list" role="tabpanel" aria-live="polite"></div>';
    host.parentNode.insertBefore(sec, host.nextSibling);
    var list = sec.querySelector('.hv-list'), find = sec.querySelector('input'), cur = D.groups[0].id;
    function render() {
      var g = D.groups.filter(function (x) { return x.id === cur; })[0], q = find.value.trim().toLowerCase();
      var fams = q ? [] : g.fam, html = '';
      if (q) D.groups.forEach(function (gg) { gg.fam.forEach(function (f) { var hay = (f.n + ' ' + (f.v || f.ships || []).map(function (x) { return x.n; }).join(' ')).toLowerCase(); if (hay.indexOf(q) >= 0) html += family(f, gg.id, true); }); });
      else html = fams.map(function (f, i) { return family(f, g.id, i === 0); }).join('');
      list.innerHTML = html || '<p class="hv-note">No variant in the catalogue matches “' + esc(q) + '”.</p>';
    }
    sec.querySelector('.hv-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('.hv-tab'); if (!b) return; cur = b.dataset.g; find.value = '';
      sec.querySelectorAll('.hv-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t === b)); }); render();
    });
    find.addEventListener('input', render); render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
