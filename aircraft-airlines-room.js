/* Aircraft and airlines room config for lll-catalogue.js. Data: aviation-data.js. */
(function () {
  var D = window.LLL_AVIATION; if (!D) return;
  var esc = function (x) { return String(x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }, AC = D.aircraft, AL = D.airlines, acBy = {}; AC.forEach(function (a) { acBy[a.id] = a; });
  var cats = function (a, k) { var s = {}; a.forEach(function (x) { s[x[k]] = 1; }); return Object.keys(s); };
  window.LLL_CAT = {
    root: '#cat-root', kicker: 'WING 04 · DISCOVERY & INNOVATION',
    lede: 'Commercial and retired airliners and the airlines that fly them: ' + AC.length + ' aircraft and ' + AL.length + ' major airlines, each with a full-screen card and a side-by-side comparison. Search by name, manufacturer, airline code or country. Figures are rounded and compiled from public manufacturer and airline references; where a value is not recorded it reads <a class="lll-nys" href="policy.html#editorial-standard">Not in the infobox</a>. The airline list covers the major carriers, not all 1,000+ active airlines.',
    source: 'Rounded figures from public manufacturer and airline references. List prices are the 2018 catalogue values airlines rarely pay; speeds are typical cruise and maximum operating speeds; fleet sizes are approximate. See the <a href="policy.html#editorial-standard">Editorial Policy</a>.',
    sets: [
      { id: 'aircraft', name: 'Aircraft', noun: 'Aircraft', items: AC, cats: cats(AC, 'cat'), catLabel: 'types', hint: 'by model, maker or airline', placeholder: 'Try Concorde, A380, Embraer, Emirates…', defA: 'a380-800', defB: '747-400', glyphDefault: '✈',
        glyph: function (a) { return /Supersonic/.test(a.cat) ? '➤' : /Turboprop/.test(a.cat) ? '✇' : '✈'; },
        sub: function (a) { return a.mfr.split(' (')[0] + ' · ' + a.status.split(' (')[0]; }, search: function (a) { return a.mfr + ' ' + a.status + ' ' + (a.operators || ''); },
        fields: [{ k: 'mfr', label: 'Manufacturer' }, { k: 'status', label: 'Status' }, { k: 'first', label: 'First flight', cmp: 'old' }, { k: 'intro', label: 'Entered service' }, { k: 'price', label: 'Unit price (list or historic)' }, { k: 'cruise', label: 'Cruise speed', unit: 'km/h', cmp: 'max' }, { k: 'max', label: 'Max operating speed', unit: 'km/h', cmp: 'max' }, { k: 'range', label: 'Range', unit: 'km', cmp: 'max' }, { k: 'cap', label: 'Typical seats', cmp: 'max' }, { k: 'built', label: 'Built', cmp: 'max' }, { k: 'operators', label: 'Operated by (current or former)' }],
        blurb: function (a) { return a.blurb; }, links: function (a) { return a.ops.map(function (i) { return { set: 'airlines', id: i, label: (AL.filter(function (x) { return x.id === i; })[0] || {}).name }; }); } },
      { id: 'airlines', name: 'Airlines', noun: 'Airline', items: AL, cats: ['Star Alliance', 'SkyTeam', 'Oneworld', 'None'], catLabel: 'alliances', hint: 'by name, IATA/ICAO code, hub or country', placeholder: 'Try Qantas, EK, SIA, Singapore…', defA: 'emirates', defB: 'qatar', glyphDefault: '✈',
        sub: function (a) { return a.iata + ' / ' + a.icao + ' · ' + a.country; }, search: function (a) { return a.iata + ' ' + a.icao + ' ' + a.country + ' ' + a.hub + ' ' + a.alliance; },
        fields: [{ k: 'iata', label: 'IATA code' }, { k: 'icao', label: 'ICAO code' }, { k: 'callsign', label: 'Radio callsign' },
          { k: 'country', label: 'Home country', html: function (a) { return (a.cc ? D.flag(a.cc) + ' ' : '') + esc(a.country); } }, { k: 'alliance', label: 'Alliance' },
          { k: 'founded', label: 'Year founded', cmp: 'old' }, { k: 'years', label: 'Years of operation', unit: 'years', cmp: 'max' },
          { k: 'fleet', label: 'Active fleet (approx.)', unit: 'aircraft', cmp: 'max' }, { k: 'dest', label: 'Destinations served (approx.)', unit: 'airports', cmp: 'max' }, { k: 'ctry', label: 'Countries served (approx.)', cmp: 'max' },
          { k: 'flights', label: 'Estimated annual flights', unit: 'flights (model estimate, not reported)', cmp: 'max' }, { k: 'rev', label: 'Estimated annual revenue', unit: 'US$ bn', cmp: 'max' }],
        extra: function (a) {
          var h = (a.hubs || []).map(function (i) { var t = (a.terms && a.terms[i] || []).map(function (x) { return x.id; }).join(', '); var lab = esc(D.hubName(i)) + ' (' + i + ')' + (t ? ' · ' + esc(t) : ''); return D.hubs[i] ? '<a class="cat-chip" href="airport-terminal.html?code=' + D.hubs[i].cc + '&amp;hub=' + i + '">' + lab + '</a>' : '<span class="cat-chip cat-chip-plain">' + lab + '</span>'; }).join('');
          var chip = function (i) { var x = acBy[i]; return '<a class="cat-chip" href="#aircraft-' + esc(i) + '" data-set="aircraft" data-id="' + esc(i) + '">' + esc(x.name) + '</a>' + (x.inHangar ? '<a class="cat-chip cat-chip-hangar" href="hangar.html#' + esc(i) + '" aria-label="' + esc(x.name) + ' in the Hangar">Hangar</a>' : ''); };
          var cur = a.cur || [], oth = (a.aircraft || []).filter(function (i) { return cur.indexOf(i) < 0; });
          var none = '<span class="cat-chip cat-chip-plain">Not in the infobox</span>';
          return '<h4 class="cat-h4">Hub airports and terminals</h4><p class="cat-links">' + (h || none) + '</p>' +
            '<h4 class="cat-h4">Fleet breakdown: models flown today (' + cur.length + ')</h4><p class="cat-links">' + (cur.map(chip).join('') || none) + '</p>' +
            (oth.length ? '<h4 class="cat-h4">Retired, on order or earlier types (' + oth.length + ')</h4><p class="cat-links">' + oth.map(chip).join('') + '</p>' : '');
        },
        blurb: function (a) { return (a.revNative ? 'Reported revenue: ' + a.revNative + ' (converted at fixed reference rates). ' : '') + 'Fleet sizes, destinations and revenue are rounded approximations; the annual flights figure is a model estimate (fleet × typical daily flights per aircraft for this kind of airline), not a reported number. Airlines marked verified were re-read from their English Wikipedia infobox on 7 December 2026; where that page gave no figure the cell reads Not in the infobox.'; },
        links: function () { return []; } }
    ]
  };
  window.LLL_CAT.sets[1].items.forEach(function (a) { a.cat = a.alliance; });
})();
