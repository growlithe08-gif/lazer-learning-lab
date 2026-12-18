/* Military vehicles and national forces room config for lll-catalogue.js. Data: military-data.js. */
(function () {
  var D = window.LLL_MILITARY; if (!D) return;
  var G = { Fighter: '✈', 'Stealth attack': '✈', Reconnaissance: '✈', 'Ground attack': '✈', Bomber: '✈', Transport: '✈', Helicopter: '✇', Drone: '✇', Tank: '⛨', 'Infantry fighting vehicle': '⛨', 'Armoured vehicle': '⛨', 'Naval vessel': '⚓' };
  window.LLL_CAT = {
    root: '#cat-root', kicker: 'WING 04 · DISCOVERY & INNOVATION',
    lede: 'Military aircraft, tanks, armoured vehicles and naval vessels (' + D.vehicles.length + ' types) and a national forces comparison lab (' + D.nations.length + ' nations). Each card opens a full-screen dossier and any two can be compared side by side. This is a reference to technology and history, compiled from public manufacturer and government fact sheets; classified or unverified values read <a class="lll-nys" href="policy.html#editorial-standard">Not yet sourced</a>.',
    source: 'Rounded figures from public manufacturer and government fact sheets; unit costs are approximate and vary by lot and year. National figures: budgets from SIPRI 2023 (current US$ bn), manpower and holdings from public IISS-style and air-force tallies, rounded. See the <a href="policy.html#editorial-standard">Editorial Policy</a>.',
    sets: [
      { id: 'vehicles', name: 'Vehicles', noun: 'Vehicle', items: D.vehicles, cats: D.cats, catLabel: 'types', hint: 'by name, nation or type', placeholder: 'Try Abrams, F-35, Typhoon, Merkava…', defA: 'f-22', defB: 'typhoon',
        glyph: function (v) { return G[v.cat] || '◆'; }, sub: function (v) { return v.cat + ' · ' + v.origin.split(' / ')[0]; }, search: function (v) { return v.origin + ' ' + v.operators + ' ' + v.status; },
        fields: [{ k: 'origin', label: 'Origin' }, { k: 'cat', label: 'Type' }, { k: 'status', label: 'Status' }, { k: 'intro', label: 'Introduced', cmp: 'old' }, { k: 'crew', label: 'Crew', cmp: 'max' }, { k: 'speed', label: 'Top speed', unit: 'km/h', cmp: 'max' }, { k: 'range', label: 'Range', unit: 'km', cmp: 'max' }, { k: 'mass', label: 'Mass', unit: 't', cmp: 'max' }, { k: 'cost', label: 'Unit cost (approx.)' }, { k: 'operators', label: 'Operators' }],
        blurb: function (v) { return v.blurb; }, links: function (v) { return [{ href: 'military-vehicles.html#nations-us', label: 'National forces lab' }].slice(0, 0); } },
      { id: 'nations', name: 'National forces', noun: 'Nation', items: D.nations, cats: ['Nuclear-armed', 'Non-nuclear', 'Nuclear-armed (reported)', 'Undeclared'], catLabel: 'nuclear status', hint: 'by country', placeholder: 'Try India, Poland, Türkiye…', defA: 'us', defB: 'china',
        glyph: function () { return '⚑'; }, sub: function (n) { return n.active ? n.active.toLocaleString('en-GB') + ' active' : 'Active manpower: not sourced'; },
        fields: [{ k: 'active', label: 'Active manpower', cmp: 'max' }, { k: 'reserve', label: 'Reserve manpower', cmp: 'max' }, { k: 'budget', label: 'Defence budget (US$ bn, 2023)', cmp: 'max' }, { k: 'aircraft', label: 'Total aircraft', cmp: 'max' }, { k: 'tanks', label: 'Tank strength', cmp: 'max' }, { k: 'navy', label: 'Naval fleet (battle force ships)', cmp: 'max' }, { k: 'nuclear', label: 'Nuclear weapons' }],
        blurb: function () { return 'Figures are public estimates, rounded. Classified or unverified figures are not filled in.'; }, links: function () { return []; } }
    ]
  };
})();
