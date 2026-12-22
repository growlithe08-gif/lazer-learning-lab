/* T24: the Deep-Time Archive on fossils.html. Every one of the Lab's fossil records, filed by geological period from the Ediacaran to the
   Quaternary, oldest first. Period start dates: International Commission on Stratigraphy chart as used by English Wikipedia's
   "Period start" template (read 16 December 2026). Each entry keeps its own published age, find site, group and broad diet;
   nothing is added that the record does not hold. */
(function () {
  'use strict';
  if (typeof FOSSILS === 'undefined') return;
  var P = [
    ['Ediacaran', 635, 'Neoproterozoic', /Ediacaran/i],
    ['Cambrian', 538.8, 'Paleozoic', /Cambrian|Burgess/i],
    ['Ordovician', 486.85, 'Paleozoic', /Ordovician/i],
    ['Silurian', 443.1, 'Paleozoic', /Silurian/i],
    ['Devonian', 419.62, 'Paleozoic', /Devonian/i],
    ['Carboniferous', 358.86, 'Paleozoic', /Carboniferous|Pennsylvanian|Mississippian/i],
    ['Permian', 298.9, 'Paleozoic', /Permian/i],
    ['Triassic', 251.902, 'Mesozoic', /Triassic/i],
    ['Jurassic', 201.4, 'Mesozoic', /Jurassic/i],
    ['Cretaceous', 143.1, 'Mesozoic', /Cretaceous/i],
    ['Paleogene', 66.0, 'Cenozoic', /Paleocene|Eocene|Oligocene|Paleogene/i],
    ['Neogene', 23.04, 'Cenozoic', /Miocene|Pliocene|Neogene/i],
    ['Quaternary', 2.58, 'Cenozoic', /Pleistocene|Holocene|Quaternary/i]
  ];
  function periodOf(s) { /* the earliest period the record names */
    s = String(s || ''); var best = -1, at = 1e9;
    P.forEach(function (p, i) { var m = s.match(p[3]); if (m && m.index < at) { at = m.index; best = i; } });
    return best;
  }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var bins = P.map(function () { return []; }), loose = [];
  FOSSILS.forEach(function (f) { var i = periodOf(f.period); (i < 0 ? loose : bins[i]).push(f); });
  bins.forEach(function (b) { b.sort(function (a, c) { return a.name.localeCompare(c.name); }); });
  var DIET = function (f) { var d = window.LLL_ZOO_PROFILE && window.LLL_ZOO_PROFILE.fossilDiet && window.LLL_ZOO_PROFILE.fossilDiet[f.id]; return d && d !== 'Not in the fossil file' ? d : ''; };
  function cast(f) {
    var B = window.LLL_BLENDER, k = f.id || f.name, m = B && B.fossil && B.fossil[k];
    if (!m) return '<span class="dt-nocast" aria-hidden="true"></span>';
    return '<span class="fd-bl dt-cast" role="img" aria-label="' + esc(f.name) + ': Blender clay cast" style="aspect-ratio:' + m[0] + '/' + m[1] + ';background-image:url(assets/t21/creature/fossil/' + String(k).replace(/[^a-z0-9-]/gi, '_') + '.webp);background-size:' + (m[2] * 100) + '% 100%"></span>';
  }
  function card(f) {
    var d = DIET(f);
    return '<li class="dt-card"><a href="#fossil-' + esc(f.id) + '">' + cast(f) + '<b>' + esc(f.name) + '</b><span class="dt-age">' + esc(f.period) + (f.mya ? ' · ' + esc(f.mya) : '') + '</span>' +
      '<dl><dt>Found at</dt><dd>' + esc(f.site || 'Not in the fossil file') + '</dd><dt>Group</dt><dd>' + esc(f.group) + '</dd><dt>Diet</dt><dd>' + (d ? esc(d) : 'Not in the fossil file') + '</dd></dl></a></li>';
  }
  function mount() {
    var dig = document.getElementById('fossil-dig'); if (!dig || document.getElementById('deep-time')) return;
    var sec = document.createElement('section'); sec.className = 'dt'; sec.id = 'deep-time'; sec.setAttribute('aria-labelledby', 'dt-h');
    var total = FOSSILS.length - loose.length, span = P[0][1];
    var strip = P.map(function (p, i) {
      var end = i + 1 < P.length ? P[i + 1][1] : 0, w = Math.max(4.5, (p[1] - end) / span * 100);
      return '<button type="button" class="dt-band dt-' + p[2].toLowerCase() + '" data-i="' + i + '" style="flex:' + w.toFixed(2) + ' 1 0" aria-pressed="false"><b>' + p[0] + '</b><span>' + p[1] + '–' + end + ' Ma</span><i>' + bins[i].length + '</i></button>';
    }).join('');
    sec.innerHTML = '<div class="wrap"><span class="eyebrow">Deep-Time Archive · ' + total + ' records</span><h2 id="dt-h">From the Ediacaran to the Quaternary</h2>' +
      '<p class="dt-lede">Every fossil in the Lab, filed by geological period, oldest on the left. Band widths follow the length of each period. Pick a period to open its drawer of clay casts; each card keeps the age, find site, group and diet the record gives, and links to the full fossil card below.</p>' +
      '<div class="dt-strip" role="group" aria-label="Geological periods">' + strip + '</div><div class="dt-drawer" id="dt-drawer" aria-live="polite"></div>' +
      '<p class="dt-src">Period start dates in millions of years ago (Ma): International Commission on Stratigraphy chart, as used by English Wikipedia (read 16 December 2026). A record that spans two periods is filed under the earlier one.</p></div>';
    dig.parentNode.insertBefore(sec, dig.nextSibling);
    var drawer = sec.querySelector('#dt-drawer');
    function open(i) {
      sec.querySelectorAll('.dt-band').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.i === i)); });
      var p = P[i], end = i + 1 < P.length ? P[i + 1][1] : 0, list = bins[i];
      drawer.innerHTML = '<h3>' + p[0] + ' <small>' + p[2] + ' · ' + p[1] + ' to ' + end + ' million years ago · ' + list.length + ' record' + (list.length === 1 ? '' : 's') + '</small></h3>' +
        (list.length ? '<ul class="dt-grid">' + list.map(card).join('') + '</ul>' : '<p class="dt-empty">The Lab holds no fossil record from the ' + p[0] + ' yet.</p>');
    }
    sec.querySelector('.dt-strip').addEventListener('click', function (e) { var b = e.target.closest('.dt-band'); if (b) open(+b.dataset.i); });
    var first = 9; open(first);
  }
  function go() { if (window.LLL_BLENDER) mount(); else setTimeout(function () { mount(); }, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.LLL_DEEP_TIME = { periods: P.map(function (p, i) { return [p[0], p[1], bins[i].length]; }), unfiled: loose.map(function (f) { return f.name; }) };
})();
