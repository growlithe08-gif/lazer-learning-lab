/* Global Companies room config for lll-catalogue.js. Data: global-companies-data.js. */
(function () {
  var C = window.LLL_COMPANIES; if (!C) return;
  var cats = {}; C.forEach(function (c) { cats[c.cat] = 1; });
  window.LLL_CAT = {
    root: '#cat-root', kicker: 'WING 04 · DISCOVERY & INNOVATION',
    lede: C.length + ' companies that shaped how the world builds, moves, plays and shops. Search by name, founder, city or product, open a full-screen dossier, and compare any two side by side. Revenue is the last full year the Lab recorded, rounded; market capitalisation changes daily so it is not shown.',
    source: 'Founding facts from public company histories. Revenue figures are rounded and not live. See the <a href="policy.html#editorial-standard">Editorial Policy</a>. Photo slots are company-&lt;name&gt;.jpg in the site folder.',
    sets: [
      { id: 'companies', name: 'Companies', noun: 'Company', items: C, cats: Object.keys(cats), catLabel: 'sectors', hint: 'by name, founder, city or product', placeholder: 'Try LEGO, Nvidia, Ferrari, Grab…', defA: 'apple', defB: 'microsoft', glyphDefault: '🏢',
        glyph: function (c) { return { Technology: '💻', Automotive: '🚗', Aerospace: '✈', Luxury: '👜', 'Media & Entertainment': '🎬', Industrial: '🏭', 'Food & Beverage': '🥤', 'Consumer & Retail': '🛍' }[c.cat] || '🏢'; },
        sub: function (c) { return c.hq.split(' (')[0] + ' · founded ' + c.founded; }, search: function (c) { return c.founders + ' ' + c.hq + ' ' + c.products + ' ' + c.cat; },
        fields: [{ k: 'hq', label: 'Headquarters' }, { k: 'founded', label: 'Founded', cmp: 'old' }, { k: 'founders', label: 'Founders' }, { k: 'cat', label: 'Sector' }, { k: 'products', label: 'Flagship products' }, { k: 'revenue', label: 'Revenue (approx., last known year)' }],
        blurb: function (c) { return c.origin; } }
    ]
  };
})();
