/* Wing 09 · The Five Flavour Profiles & Culinary Pairing Lab (flavour-lab.html).
   Every claim below comes from the named Wikipedia articles (read 16 December 2026) or the papers they cite.
   Dishes marked "Lab composition" are assembled by the Lab from per-ingredient facts in those articles;
   they are not quoted from a single source. */
(function () {
  'use strict';
  var root = document.getElementById('flavour-lab');
  if (!root) return;
  var READ = '16 December 2026';
  var W = 'https://en.wikipedia.org/wiki/';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function src(list) {
    return '<span class="fl-src">Source: ' + list.map(function (t) { return '<a href="' + W + t[0] + '" target="_blank" rel="noopener noreferrer">Wikipedia, “' + esc(t[1]) + '”</a>'; }).join(' · ') + ' (read ' + READ + ')</span>';
  }

  var T = [
    { k: 'sw', n: 'Sweet', c: '#f4a6b8', rec: 'T1R2 + T1R3 receptor pair (and the T1R3 homodimer)',
      how: 'G protein-coupled receptors working through gustducin. Sweetness is rated against sucrose, which has an index of 1; the average human detection threshold for sucrose is 10 millimoles per litre.',
      sig: 'Helps identify energy-rich foods.', foods: 'Sugar, honey, ripe fruit, palm or coconut sugar',
      s: [['Taste', 'Taste'], ['Sweetness', 'Sweetness']] },
    { k: 'so', n: 'Sour', c: '#c8e36b', rec: 'OTOP1 proton channel (identified 2018) in Type III taste cells',
      how: 'Hydrogen ions from acids enter the cell directly through OTOP1, which can fire the cell on its own. Cells expressing PKD2L1 are also involved.',
      sig: 'Signals acids, and can signal food that is spoiled.', foods: 'Lemon, lime, tamarind, orange; fermented wine, vinegar and yogurt',
      s: [['Taste', 'Taste'], ['Sourness', 'Sourness']] },
    { k: 'sa', n: 'Salty', c: '#9fd3e6', rec: 'ENaC, the epithelial sodium channel (three subunits)',
      how: 'Sodium ions flow into the taste cell through ENaC. Saltiness has two signals: a low-salt signal that reads as delicious and a high-salt signal that reads as “too much salt”.',
      sig: 'Pleasant at some concentrations, unpleasant in larger amounts.', foods: 'Table salt (sodium chloride) and other cations such as potassium',
      s: [['Taste', 'Taste'], ['Saltiness', 'Saltiness']] },
    { k: 'bi', n: 'Bitter', c: '#c99a63', rec: 'TAS2R family (about 25 receptors in humans), e.g. TAS2R38',
      how: 'Bitter receptors are coupled to gustducin. Quinine is the reference (index 1) with an average threshold of 8 micromolar; two common alleles at TAS2R38 explain why people differ in sensitivity.',
      sig: 'Warns of possible poisons: many natural bitter compounds are toxic.', foods: 'Coffee, unsweetened cocoa, hops in beer, citrus peel, unripe olives, escarole, quinine in tonic water',
      s: [['Taste', 'Taste'], ['Bitter_(taste)', 'Bitter (taste)']] },
    { k: 'um', n: 'Umami', c: '#e88a5f', rec: 'T1R1 + T1R3 receptor pair (glutamate)',
      how: 'Knocking out TAS1R1 abolishes umami; knocking out TAS1R3 removes both sweet and umami. Kikunae Ikeda named umami in 1908 after finding glutamate in kombu broth.',
      sig: 'Signals the amino acid L-glutamate, a building block of protein.', foods: 'Meats, fish sauce, anchovies, tomatoes, mushrooms, Parmesan, soy sauce, miso, kimchi, dashi',
      s: [['Taste', 'Taste'], ['Umami', 'Umami']] }
  ];
  var FAT = { k: 'fa', n: 'Fat (proposed)', c: '#e9d9a6' };
  var BY = {}; T.concat([FAT]).forEach(function (t) { BY[t.k] = t; });

  /* d: documented in the cited article; c: Lab composition from per-ingredient facts */
  var D = [
    { n: 'Pad thai', set: ['sw', 'so', 'sa', 'um'], kind: 'd',
      why: 'Palm or coconut sugar (sweet), tamarind juice and lime (sour), fish sauce (salty, and listed among umami foods). Red chilli adds heat, which is not a taste but a pain-and-heat sense.',
      note: 'Central Thai cooks were “very fond of the combination of hot, sour, sweet and salty flavors”.',
      s: [['Pad_thai', 'Pad thai'], ['Umami', 'Umami']] },
    { n: 'Sweet and sour pork', set: ['sw', 'so', 'sa', 'um'], kind: 'd',
      why: 'The sauce is usually rice vinegar (sour), sugar (sweet), tomato ketchup or paste and soy sauce (salty; tomatoes and soy sauce are umami-rich).',
      s: [['Sweet_and_sour_pork', 'Sweet and sour pork'], ['Umami', 'Umami']] },
    { n: 'Espresso-rubbed steak', set: ['sa', 'bi', 'um'], kind: 'c',
      why: 'Ground coffee brings bitterness, beef brings umami (meats are umami-rich) and the salt in the rub brings salty. Searing the crust also triggers the Maillard reaction.',
      s: [['Bitter_(taste)', 'Bitter (taste)'], ['Umami', 'Umami'], ['Maillard_reaction', 'Maillard reaction']] },
    { n: 'Mole poblano', set: ['sw', 'bi', 'um'], kind: 'd',
      why: 'Every mole starts with chilli peppers, plus nuts, spices and fruits (sweet). Chocolate, if used, goes in at the end of cooking; unsweetened cocoa is listed as a bitter food. The classic poblano is served over meat (umami).',
      note: 'Salt is not described in the source, so the Lab does not tag mole as salty; it still appears as a close match for salty + bitter + umami.',
      s: [['Mole_sauce', 'Mole sauce'], ['Bitter_(taste)', 'Bitter (taste)'], ['Umami', 'Umami']] },
    { n: 'Dashi (kombu + bonito)', set: ['um'], kind: 'd',
      why: 'Kombu supplies glutamate; dried bonito supplies the ribonucleotide IMP. Together they taste stronger than the two added up: the umami synergy found by Akira Kuninaka.',
      s: [['Umami', 'Umami']] },
    { n: 'Chicken soup with leek and cabbage', set: ['um'], kind: 'd',
      why: 'Cited as a classic umami-synergy pairing: Chinese cooks add Chinese leek and cabbage to chicken soup, as Scots do in cock-a-leekie.',
      s: [['Umami', 'Umami']] },
    { n: 'Escoffier’s menus', set: ['sw', 'so', 'sa', 'bi', 'um'], kind: 'd',
      why: 'In the late 1800s Auguste Escoffier created meals that combined umami with salty, sour, sweet and bitter tastes, before anyone knew the chemistry behind umami.',
      s: [['Umami', 'Umami']] },
    { n: 'Kimchi', set: ['so', 'um'], kind: 'c',
      why: 'Kimchi is on the list of umami-rich foods, and fermented foods may taste sour.',
      s: [['Umami', 'Umami'], ['Taste', 'Taste']] },
    { n: 'Sweetened lemon or tamarind', set: ['sw', 'so'], kind: 'c',
      why: 'Lemon and tamarind are the classic sour fruits; sourness is balanced in some foods by sweetness.',
      s: [['Taste', 'Taste'], ['Sourness', 'Sourness']] },
    { n: 'Sweetened coffee or cocoa', set: ['sw', 'bi'], kind: 'c',
      why: 'Coffee and unsweetened cocoa are listed bitter foods; sugar adds sweet on top.',
      s: [['Bitter_(taste)', 'Bitter (taste)'], ['Sweetness', 'Sweetness']] },
    { n: 'Beer', set: ['bi'], kind: 'd',
      why: 'Ethanol tastes bitter, and hops add more bitterness.',
      s: [['Bitter_(taste)', 'Bitter (taste)']] },
    { n: 'Salted broth or seasoned stock', set: ['sa', 'um'], kind: 'c',
      why: 'Adding salt enhances umami, and the best umami taste depends on the amount of salt.',
      s: [['Umami', 'Umami']] },
    { n: 'Parmesan over pasta', set: ['um'], kind: 'd',
      why: 'Cheeses such as Parmesan are rich in glutamate; Italians grate Parmigiano-Reggiano over many dishes, one of the cited umami pairings.',
      s: [['Umami', 'Umami']] },
    { n: 'Olive oil or fresh butter', set: ['fa'], kind: 'd',
      why: 'Foods to which the proposed “fat taste” makes a small contribution. Receptors such as GPR120 have been linked to fat taste; fat is not one of the five recognised basic tastes.',
      s: [['Taste', 'Taste']] }
  ];

  function has(S, k) { return S.indexOf(k) >= 0; }
  function verdict(S) {
    var out = [];
    var sw = has(S, 'sw'), so = has(S, 'so'), sa = has(S, 'sa'), bi = has(S, 'bi'), um = has(S, 'um'), fa = has(S, 'fa');
    var five = S.filter(function (k) { return k !== 'fa'; });
    if (!S.length) return [{ t: 'idle', h: 'Pick a taste', p: 'Switch on one or more tastes above to build a profile.' }];
    if (bi && so && !sw && !fa) out.push({ t: 'clash', h: 'Clash: bitter and sour with no cushion',
      p: 'Bitterness warns of poisons and sourness signals acids or spoiled food, so you are sending two warning tastes at once. The one balance the sources name for sourness is sweetness. Switch on Sweet (or a rich fat) to soften it.', s: [['Taste', 'Taste'], ['Sourness', 'Sourness']] });
    if (five.length === 1 && um) out.push({ t: 'warn', h: 'Umami alone falls flat',
      p: 'By itself umami is not palatable, but it makes many foods pleasant, especially with a matching aroma. Adding salt enhances it; try switching on Salty.', s: [['Umami', 'Umami']] });
    if (five.length === 1 && sa) out.push({ t: 'warn', h: 'Salt is a two-edged signal',
      p: 'A little salt triggers the low-salt “delicious” signal; too much triggers the high-salt “too much salt” signal. Season, taste and stop early.', s: [['Saltiness', 'Saltiness']] });
    if (five.length === 1 && bi) out.push({ t: 'warn', h: 'Bitter on its own is a warning taste',
      p: 'Our ability to detect bitter compounds at low levels is thought to protect us from toxins. Bitter drinks such as coffee and beer are often an acquired taste.', s: [['Bitter_(taste)', 'Bitter (taste)']] });
    if (five.length === 1 && so) out.push({ t: 'warn', h: 'Sour works in small doses',
      p: 'Sour and salt tastes can be pleasant in small quantities but grow more unpleasant in larger amounts.', s: [['Taste', 'Taste']] });
    if (five.length === 1 && sw) out.push({ t: 'ok', h: 'Sweet: the energy signal',
      p: 'Sweetness helps identify energy-rich foods. On its own it is easy to like; adding a sour or bitter note gives it shape.', s: [['Taste', 'Taste']] });
    if (sw && so) out.push({ t: 'ok', h: 'Balanced: sweet meets sour', p: 'Sourness is balanced in some foods by sweetness.', s: [['Sourness', 'Sourness']] });
    if (sa && um) out.push({ t: 'ok', h: 'Synergy: salt lifts umami', p: 'Adding salt enhances umami taste.', s: [['Umami', 'Umami']] });
    if (sw && bi) out.push({ t: 'ok', h: 'Sweet against bitter', p: 'A classic pairing in sweetened coffee and cocoa: coffee and unsweetened cocoa are listed bitter foods.', s: [['Bitter_(taste)', 'Bitter (taste)']] });
    if (five.length === 5) out.push({ t: 'ok', h: 'All five at once', p: 'Escoffier combined umami with salty, sour, sweet and bitter tastes in the late 1800s.', s: [['Umami', 'Umami']] });
    if (fa && five.length === 0) out.push({ t: 'warn', h: 'Fat is a proposed taste', p: 'Researchers suggested a “fat taste” in 2015; it is not one of the five recognised basic tastes.', s: [['Taste', 'Taste']] });
    if (!out.length) out.push({ t: 'ok', h: 'No known clash', p: 'None of the Lab’s sourced clash rules apply to this mix.' });
    return out;
  }
  function matches(S) {
    if (!S.length) return { exact: [], close: [] };
    var key = S.slice().sort().join();
    var exact = D.filter(function (d) { return d.set.slice().sort().join() === key; });
    var close = D.filter(function (d) { return exact.indexOf(d) < 0; }).map(function (d) {
      var hit = d.set.filter(function (k) { return has(S, k); }).length, extra = d.set.length - hit, miss = S.length - hit;
      return { d: d, hit: hit, sc: hit * 2 - extra - miss };
    }).filter(function (x) { return x.hit > 0; }).sort(function (a, b) { return b.sc - a.sc || b.hit - a.hit; }).slice(0, 3);
    return { exact: exact, close: close };
  }

  function chip(k) { var t = BY[k]; return '<span class="fl-chip" style="--c:' + t.c + '">' + esc(t.n) + '</span>'; }
  function dishCard(d, extra) {
    return '<article class="fl-dish"><header><h4>' + esc(d.n) + '</h4><span class="fl-kind fl-kind-' + d.kind + '">' + (d.kind === 'd' ? 'Documented' : 'Lab composition') + '</span></header>' +
      '<p class="fl-chips">' + d.set.map(chip).join('') + '</p>' + (extra ? '<p class="fl-extra">' + extra + '</p>' : '') +
      '<p>' + esc(d.why) + '</p>' + (d.note ? '<p class="fl-note">' + esc(d.note) + '</p>' : '') + src(d.s) + '</article>';
  }
  function radar(S) {
    var cx = 110, cy = 110, R = 82, pts = [], axes = '', dots = '', labels = '';
    T.forEach(function (t, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 5, on = has(S, t.k), r = on ? R : R * 0.28;
      var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a) * R).toFixed(1) + '" y2="' + (cy + Math.sin(a) * R).toFixed(1) + '"/>';
      dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (on ? 7 : 4) + '" fill="' + (on ? t.c : '#3b4a63') + '"/>';
      var lx = cx + Math.cos(a) * (R + 18), ly = cy + Math.sin(a) * (R + 18) + 4;
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" class="' + (on ? 'on' : '') + '">' + t.n + '</text>';
    });
    return '<svg class="fl-radar" viewBox="-12 -6 244 232" role="img" aria-label="Flavour plate: ' + (S.length ? S.map(function (k) { return BY[k].n; }).join(', ') : 'nothing') + ' switched on">' +
      '<polygon class="ring" points="' + T.map(function (t, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; return (cx + Math.cos(a) * R).toFixed(1) + ',' + (cy + Math.sin(a) * R).toFixed(1); }).join(' ') + '"/>' +
      '<g class="axes">' + axes + '</g><polygon class="shape" points="' + pts.join(' ') + '"/>' + dots + labels + '</svg>';
  }

  var html = '';
  html += '<section class="fl-sec fl-tastes" aria-labelledby="fl-h-tastes"><p class="fl-eyebrow">Part 1 · Chemistry and receptors</p><h2 id="fl-h-tastes">Five tastes, five detectors</h2>' +
    '<p class="fl-intro">Each taste bud holds 50 to 100 taste receptor cells. Scientific experiments show the five basic tastes exist and are distinct from one another. Flavour is bigger than taste: smell, texture, temperature, coolness and “hotness” all join in.</p>' + src([['Taste', 'Taste']]) +
    '<div class="fl-tgrid">' + T.map(function (t) {
      return '<article class="fl-taste" style="--c:' + t.c + '"><div class="fl-orb" aria-hidden="true"></div><h3>' + t.n + '</h3><dl><dt>Detector</dt><dd>' + esc(t.rec) + '</dd><dt>How it fires</dt><dd>' + esc(t.how) + '</dd><dt>What it tells you</dt><dd>' + esc(t.sig) + '</dd><dt>Where you meet it</dt><dd>' + esc(t.foods) + '</dd></dl>' + src(t.s) + '</article>';
    }).join('') + '</div></section>';

  html += '<section class="fl-sec fl-bench" aria-labelledby="fl-h-bench"><p class="fl-eyebrow">Part 2 · The pairing bench</p><h2 id="fl-h-bench">Switch tastes on, see the dish</h2>' +
    '<p class="fl-intro">Toggle any mix. The bench shows dishes that use exactly that profile, the closest neighbours, and whether the mix clashes. Fat is a proposed sixth taste, offered as a cushion.</p>' +
    '<div class="fl-toggles" role="group" aria-label="Taste toggles">' + T.concat([FAT]).map(function (t) {
      return '<button type="button" class="fl-tg" data-k="' + t.k + '" aria-pressed="false" style="--c:' + t.c + '"><span class="dot" aria-hidden="true"></span>' + esc(t.n) + '</button>';
    }).join('') + '<button type="button" class="fl-tg fl-clear" data-k="">Clear</button></div>' +
    '<div class="fl-out"><div class="fl-plate">' + '<div id="fl-radar"></div></div><div class="fl-res" aria-live="polite" id="fl-res"></div></div>' +
    '<p class="fl-try">Try: <button type="button" data-p="sw,so,sa,um">Sweet + Sour + Salty + Umami</button> <button type="button" data-p="sa,bi,um">Salty + Bitter + Umami</button> <button type="button" data-p="bi,so">Bitter + Sour</button> <button type="button" data-p="um">Umami alone</button></p></section>';

  html += '<section class="fl-sec fl-guide" aria-labelledby="fl-h-guide"><p class="fl-eyebrow">Part 3 · The chef’s guide</p><h2 id="fl-h-guide">Balancing and techniques</h2><div class="fl-ggrid">' +
    '<article><h3>Balance sour with sweet</h3><p>Sourness is balanced in some foods by sweetness. Sour and salt can be pleasant in small amounts and grow unpleasant in larger amounts, so add acid a little at a time.</p>' + src([['Sourness', 'Sourness'], ['Taste', 'Taste']]) + '</article>' +
    '<article><h3>Season umami with salt</h3><p>Adding salt enhances umami, and the best umami taste depends on how much salt is present. Umami on its own is not palatable; it shines with a matching aroma.</p>' + src([['Umami', 'Umami']]) + '</article>' +
    '<article><h3>Stack umami sources</h3><p>Glutamate (kombu, tomatoes, Parmesan) plus a ribonucleotide (IMP in dried bonito, GMP in shiitake) tastes stronger than both added together. Dashi is the classic example.</p>' + src([['Umami', 'Umami']]) + '</article>' +
    '<article><h3>Brown, don’t burn</h3><p>The Maillard reaction between amino acids and reducing sugars gives browned food its flavour, typically from about 140 to 165 °C. Hotter still, caramelisation and then pyrolysis take over, bringing acrid, burnt flavours.</p>' + src([['Maillard_reaction', 'Maillard reaction']]) + '</article>' +
    '<article><h3>Add delicate bitterness late</h3><p>In mole, chocolate (if used) is added at the end of cooking, after the chilli, nut, spice and fruit base has come together.</p>' + src([['Mole_sauce', 'Mole sauce']]) + '</article>' +
    '<article><h3>Respect the warning tastes</h3><p>Bitterness warns of poisons and sourness can signal spoiled food. Many traditional food-processing techniques exist to make otherwise inedible foods palatable; the Lab does not give recipes for treating wild or unknown plants.</p>' + src([['Taste', 'Taste'], ['Bitter_(taste)', 'Bitter (taste)']]) + '</article>' +
    '</div></section>';

  html += '<section class="fl-sec fl-beyond" aria-labelledby="fl-h-beyond"><p class="fl-eyebrow">Part 4 · Beyond the five</p><h2 id="fl-h-beyond">Heat, heartiness and fat</h2><div class="fl-ggrid">' +
    '<article><h3>Pungency (heat)</h3><p>Not a taste but a nerve response: capsaicin (chilli), piperine (black pepper), gingerol (ginger) and allyl isothiocyanate (horseradish) activate TRPV1 and TRPA1 receptors. Sichuan cooking pairs numbing Sichuan pepper with chilli for málà, “numbing-and-hot”.</p>' + src([['Taste', 'Taste']]) + '</article>' +
    '<article><h3>Kokumi (heartiness)</h3><p>Kokumi compounds have no taste of their own but enhance others, “magnifying and lengthening” them. They act on calcium-sensing receptors (CaSR); garlic is a common kokumi ingredient.</p>' + src([['Taste', 'Taste']]) + '</article>' +
    '<article><h3>Fat taste (proposed)</h3><p>In 2015 researchers proposed a “fat taste” (also called oleogustus). Receptors such as GPR120 have been linked to it; olive oil and fresh butter are foods it contributes to.</p>' + src([['Taste', 'Taste']]) + '</article>' +
    '</div></section>';

  html += '<section class="fl-sec fl-all" aria-labelledby="fl-h-all"><p class="fl-eyebrow">The pantry shelf</p><h2 id="fl-h-all">Every dish on the bench</h2><p class="fl-intro"><b>Documented</b> means the pairing is described in the cited article. <b>Lab composition</b> means the Lab assembled it from facts about each ingredient.</p><div class="fl-dgrid">' + D.map(function (d) { return dishCard(d); }).join('') + '</div></section>';

  root.innerHTML = html;

  var sel = [];
  var res = root.querySelector('#fl-res'), rad = root.querySelector('#fl-radar');
  function paint() {
    root.querySelectorAll('.fl-tg[data-k]').forEach(function (b) { if (b.dataset.k) b.setAttribute('aria-pressed', has(sel, b.dataset.k) ? 'true' : 'false'); });
    rad.innerHTML = radar(sel);
    var v = verdict(sel), m = matches(sel), h = '';
    h += v.map(function (x) { return '<div class="fl-v fl-v-' + x.t + '"><b>' + esc(x.h) + '</b><p>' + esc(x.p) + '</p>' + (x.s ? src(x.s) : '') + '</div>'; }).join('');
    if (sel.length) {
      h += '<h3 class="fl-mh">' + (m.exact.length ? 'Dishes with exactly this profile' : 'No dish on the bench uses exactly this profile') + '</h3>';
      h += m.exact.map(function (d) { return dishCard(d); }).join('');
      if (m.close.length) h += '<h3 class="fl-mh">Closest neighbours</h3>' + m.close.map(function (x) {
        var miss = sel.filter(function (k) { return !has(x.d.set, k); }), add = x.d.set.filter(function (k) { return !has(sel, k); });
        var ex = 'Shares ' + x.hit + ' of your ' + sel.length + (add.length ? '; also uses ' + add.map(function (k) { return BY[k].n; }).join(', ') : '') + (miss.length ? '; lacks ' + miss.map(function (k) { return BY[k].n; }).join(', ') : '') + '.';
        return dishCard(x.d, esc(ex));
      }).join('');
    }
    res.innerHTML = h;
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.dataset.p != null) { sel = b.dataset.p.split(','); paint(); return; }
    if (b.dataset.k == null) return;
    if (!b.dataset.k) sel = [];
    else if (has(sel, b.dataset.k)) sel = sel.filter(function (k) { return k !== b.dataset.k; });
    else sel.push(b.dataset.k);
    paint();
  });
  sel = ['sw', 'so', 'sa', 'um'];
  paint();
})();
