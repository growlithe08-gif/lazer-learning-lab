/* Element Mixing Bench (T19): mix any of the 118 elements, common reagents and ions.
   Shows a balanced equation, product names and classes, how plausible the reaction is and a hazard level.
   Educational only: it never gives amounts, equipment or step-by-step methods, and never explains how to make hazardous substances.
   Reference data: bench-chem-data.js (Wikipedia, read 15 December 2026). Element names: ELEMENTS in data.js. */
(function () {
  'use strict';
  var S = window.LLLS; if (!S) return;
  var C = window.LLL_CHEM || { ox: {}, en: {}, series: [], seriesNote: {}, cations: [] };
  var SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
  var LEVELS = ['Safe', 'Classroom Mild', 'Corrosive', 'Toxic Gas', 'Violent Exothermic', 'Radioactive'];
  var METAL = { alkali: 1, alkaline: 1, transition: 1, 'post-transition': 1, lanthanide: 1, actinide: 1 };
  var DIATOMIC = { H: 1, N: 1, O: 1, F: 1, Cl: 1, Br: 1, I: 1 };
  var TOXIC_METAL = { As: 1, Cd: 1, Pb: 1, Hg: 1, Tl: 1 }; // Wikipedia "Toxic heavy metal"
  var TOXIC_GAS = { F2: 1, Cl2: 1, Br2: 1, H2S: 1, SO2: 1, SO3: 1, NO2: 1, CO: 1, NH3: 1, PH3: 1, AsH3: 1, HCN: 1, HF: 1, HCl: 1, HBr: 1, H2Se: 1 };
  var ANION_EL = { H: 'hydride', B: 'boride', C: 'carbide', N: 'nitride', O: 'oxide', F: 'fluoride', Si: 'silicide', P: 'phosphide', S: 'sulfide', Cl: 'chloride', Ge: 'germanide', As: 'arsenide', Se: 'selenide', Br: 'bromide', Sb: 'antimonide', Te: 'telluride', I: 'iodide', Po: 'polonide', At: 'astatide' };
  var SPECIAL = { H2O: 'water', NH3: 'ammonia', CH4: 'methane', PH3: 'phosphine', SiH4: 'silane', H2S: 'hydrogen sulfide', HF: 'hydrogen fluoride', HCl: 'hydrogen chloride', HBr: 'hydrogen bromide', HI: 'hydrogen iodide', H2Se: 'hydrogen selenide', H2Te: 'hydrogen telluride', AsH3: 'arsine', BH3: 'borane', GeH4: 'germane', SbH3: 'stibine', HAt: 'hydrogen astatide', H2Po: 'hydrogen polonide' };
  var PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  var ANIONS = [
    ['F', -1, 'fluoride', 'F-'], ['Cl', -1, 'chloride', 'Cl-'], ['Br', -1, 'bromide', 'Br-'], ['I', -1, 'iodide', 'I-'], ['ClO4', -1, 'perchlorate', 'ClO4-'],
    ['O', -2, 'oxide', 'O2-'], ['OH', -1, 'hydroxide', 'OH-'], ['S', -2, 'sulfide', 'S2-'], ['SO4', -2, 'sulfate', 'SO42-'], ['NO3', -1, 'nitrate', 'NO3-'],
    ['N3', -1, 'azide', 'N3-'], ['PO4', -3, 'phosphate', 'PO43-'], ['CO3', -2, 'carbonate', 'CO32-'], ['CN', -1, 'cyanide', 'CN-'], ['SCN', -1, 'thiocyanate', 'SCN-'],
    ['CH3COO', -1, 'acetate', 'CH3COO-'], ['C2O4', -2, 'oxalate', 'C2O42-']];
  var ACID_NAME = { F: 'hydrofluoric acid', Cl: 'hydrochloric acid', Br: 'hydrobromic acid', I: 'hydroiodic acid', ClO4: 'perchloric acid', SO4: 'sulfuric acid', NO3: 'nitric acid', N3: 'hydrazoic acid', PO4: 'phosphoric acid', CN: 'hydrogen cyanide', SCN: 'thiocyanic acid', CH3COO: 'acetic acid', C2O4: 'oxalic acid', S: 'hydrogen sulfide' };
  var REAGENTS = [
    { id: 'water', f: 'H2O', n: 'Water', t: 'water' },
    { id: 'hcl', f: 'HCl', n: 'Hydrochloric acid (dilute)', t: 'acid', an: 'Cl', aq: -1, h: 1, haz: 2 },
    { id: 'h2so4', f: 'H2SO4', n: 'Sulfuric acid (dilute)', t: 'acid', an: 'SO4', aq: -2, h: 2, haz: 2 },
    { id: 'hno3', f: 'HNO3', n: 'Nitric acid (dilute)', t: 'acid', an: 'NO3', aq: -1, h: 1, haz: 2, oxid: 1 },
    { id: 'vinegar', f: 'CH3COOH', n: 'Vinegar (acetic acid)', t: 'acid', an: 'CH3COO', aq: -1, h: 1, haz: 1, weak: 1 },
    { id: 'naoh', f: 'NaOH', n: 'Sodium hydroxide solution', t: 'base', ca: 'Na', cq: 1, haz: 2 },
    { id: 'koh', f: 'KOH', n: 'Potassium hydroxide solution', t: 'base', ca: 'K', cq: 1, haz: 2 },
    { id: 'lime', f: 'Ca(OH)2', n: 'Limewater (calcium hydroxide)', t: 'base', ca: 'Ca', cq: 2, haz: 1 },
    { id: 'nh3', f: 'NH3', n: 'Ammonia solution', t: 'base', ca: 'NH4', cq: 1, haz: 2, nh3: 1 },
    { id: 'soda', f: 'NaHCO3', n: 'Baking soda (sodium bicarbonate)', t: 'carb', ca: 'Na', cq: 1, hco3: 1, haz: 0 },
    { id: 'chalk', f: 'CaCO3', n: 'Chalk / limestone (calcium carbonate)', t: 'carb', ca: 'Ca', cq: 2, haz: 0 },
    { id: 'rust', f: 'Fe2O3', n: 'Rust (iron(III) oxide)', t: 'oxide', haz: 0 }];
  /* Reactions confirmed in the named Wikipedia article (read 15 December 2026). Everything else is predicted and labelled so. */
  var DOC = {
    'H+N': { eq: [[1, 'N2'], [3, 'H2'], '⇌', [2, 'NH3']], pl: 'catalyst', why: 'Needs an iron catalyst, heat and high pressure (the Haber process).', src: 'Haber process' },
    'Li+N': { eq: [[6, 'Li'], [1, 'N2'], '→', [2, 'Li3N']], pl: 'spont', why: 'Lithium combines with nitrogen directly.', src: 'Lithium nitride' },
    'Cl+Fe': { eq: [[2, 'Fe'], [3, 'Cl2'], '→', [2, 'FeCl3']], pl: 'heat', why: 'Iron burns in chlorine.', src: 'Iron(III) chloride' },
    'O+P': { eq: [[1, 'P4'], [5, 'O2'], '→', [1, 'P4O10']], pl: 'heat', why: 'Phosphorus burns in oxygen.', src: 'Phosphorus pentoxide' },
    'Mg+N': { eq: [[3, 'Mg'], [1, 'N2'], '→', [1, 'Mg3N2']], pl: 'heat', why: 'Burning magnesium also takes up nitrogen.', src: 'Magnesium nitride' },
    'Cu+O': { eq: [[2, 'Cu'], [1, 'O2'], '→', [2, 'CuO']], pl: 'heat', why: 'Copper forms a black oxide when heated in air.', src: 'Copper(II) oxide' },
    'O+S': { eq: [[1, 'S8'], [8, 'O2'], '→', [8, 'SO2']], pl: 'heat', why: 'Sulfur burns in air.', src: 'Sulfur dioxide' },
    'C+O': { eq: [[1, 'C'], [1, 'O2'], '→', [1, 'CO2']], pl: 'heat', why: 'Carbon burns in plenty of oxygen.', src: 'Carbon dioxide' },
    'F+Kr': { eq: [[1, 'Kr'], [1, 'F2'], '→', [1, 'KrF2']], pl: 'special', why: 'Made only under special laboratory conditions: one of very few krypton compounds.', src: 'Krypton difluoride' },
    'Al+O': { eq: [[4, 'Al'], [3, 'O2'], '→', [2, 'Al2O3']], pl: 'spont', why: 'Exposed aluminium forms a thin protective oxide layer in air.', src: 'Aluminium oxide' },
    'Al+rust': { eq: [[1, 'Fe2O3'], [2, 'Al'], '→', [2, 'Fe'], [1, 'Al2O3']], pl: 'heat', why: 'The thermite reaction: needs strong ignition, then burns extremely hot.', src: 'Thermite', violent: 1 },
    'Fe+hcl': { eq: [[1, 'Fe'], [2, 'HCl'], '→', [1, 'FeCl2'], [1, 'H2']], pl: 'spont', why: 'Iron dissolves in hydrochloric acid, giving off hydrogen.', src: 'Iron(III) chloride' },
    'chalk+hcl': { eq: [[1, 'CaCO3'], [2, 'HCl'], '→', [1, 'CaCl2'], [1, 'H2O'], [1, 'CO2']], pl: 'spont', why: 'Acids fizz on carbonates, releasing carbon dioxide.', src: 'Calcium carbonate' },
    'soda+vinegar': { eq: [[1, 'NaHCO3'], [1, 'CH3COOH'], '→', [1, 'CH3COONa'], [1, 'H2O'], [1, 'CO2']], pl: 'spont', why: 'The acid–base reaction behind the classroom “baking soda and vinegar volcano”.', src: 'Sodium bicarbonate', mild: 1 }
  };
  var PL = { spont: ['Spontaneous', 'Happens on contact at room temperature.'], heat: ['Needs heat or a spark', ''], catalyst: ['Needs a catalyst', ''], electro: ['Needs electrolysis', ''], special: ['Needs special conditions', ''], inert: ['No reaction (inert)', ''], hypo: ['Hypothetical', ''], none: ['Not modelled', ''] };

  var EL = {}, ELIST = [];
  function loadEls() {
    if (ELIST.length) return true;
    if (typeof ELEMENTS === 'undefined') return false;
    ELEMENTS.forEach(function (e) { var r = { s: e.symbol, n: e.name, z: e.z, c: e.category }; EL[e.symbol] = r; ELIST.push(r); });
    return true;
  }
  function isMetal(s) { return EL[s] && METAL[EL[s].c]; }
  function radio(s) { var e = EL[s]; return e && (e.z === 43 || e.z === 61 || e.z >= 83); } // Wikipedia "Stable nuclide": the first 82 elements except Tc and Pm have stable nuclides
  function stdForm(s) { return DIATOMIC[s] ? s + '2' : s === 'P' ? 'P4' : s === 'S' ? 'S8' : s; }

  /* ---------- formulas ---------- */
  function parse(f) {
    var i = 0, stack = [{}];
    function num() { var m = /^\d+/.exec(f.slice(i)); if (!m) return 1; i += m[0].length; return +m[0]; }
    while (i < f.length) {
      var ch = f[i];
      if (ch === '(') { stack.push({}); i++; }
      else if (ch === ')') { i++; var n = num(), top = stack.pop(), dst = stack[stack.length - 1]; Object.keys(top).forEach(function (k) { dst[k] = (dst[k] || 0) + top[k] * n; }); }
      else { var m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) { i++; continue; } i += m[0].length; var c = num(), d = stack[stack.length - 1]; d[m[0]] = (d[m[0]] || 0) + c; }
    }
    return stack[0];
  }
  function pretty(f) { return f.replace(/([A-Za-z)])(\d+)/g, function (_, a, n) { return a + n.split('').map(function (d) { return SUB[+d]; }).join(''); }); }
  function ionTxt(f, q) { var a = Math.abs(q); return pretty(f) + ((a > 1 ? String(a) : '') + (q > 0 ? '+' : '-')).split('').map(function (c) { return SUP[c]; }).join(''); }
  function gcd(a, b) { return b ? gcd(b, a % b) : Math.abs(a); }
  function group(f, n) { return n > 1 ? (/^[A-Z][a-z]?$/.test(f) ? f + n : '(' + f + ')' + n) : f; }
  function saltF(cf, cq, af, aq) { var l = cq * Math.abs(aq) / gcd(cq, Math.abs(aq)); return group(cf, l / cq) + group(af, l / Math.abs(aq)); }

  /* ---------- balancing: smallest positive integers (Gaussian elimination, last coefficient fixed) ---------- */
  function balance(lhs, rhs) {
    var sp = lhs.concat(rhs), n = sp.length, keys = {}, rows = [];
    sp.forEach(function (x) { Object.keys(x.atoms).forEach(function (k) { keys[k] = 1; }); if (x.q) keys.$q = 1; });
    Object.keys(keys).forEach(function (k) { rows.push(sp.map(function (x, j) { var v = k === '$q' ? (x.q || 0) : (x.atoms[k] || 0); return j < lhs.length ? v : -v; })); });
    var best = null;
    (function brute(idx, cur) {
      if (best) return;
      if (idx === n) { if (rows.every(function (r) { return r.reduce(function (s, v, j) { return s + v * cur[j]; }, 0) === 0; })) best = cur.slice(); return; }
      for (var v = 1; v <= (n > 4 ? 10 : 16) && !best; v++) { cur[idx] = v; brute(idx + 1, cur); }
    })(0, []);
    return best;
  }
  function sp(f, extra) { var o = { f: f, atoms: parse(f) }; for (var k in extra) o[k] = extra[k]; return o; }

  /* ---------- naming ---------- */
  function elName(s) { return EL[s] ? EL[s].n.toLowerCase() : s; }
  function posStates(s) { return (C.ox[s] || []).filter(function (v) { return v > 0; }); }
  function binName(p, np, ng, nn, ps) {
    var f = p + (np > 1 ? np : '') + ng + (nn > 1 ? nn : '');
    if (SPECIAL[f]) return SPECIAL[f];
    if (p === 'H' && ANION_EL[ng]) return 'hydrogen ' + ANION_EL[ng];
    if (isMetal(p)) return elName(p) + (posStates(p).length > 1 ? '(' + ROMAN[ps] + ')' : '') + ' ' + (ANION_EL[ng] || elName(ng) + 'ide');
    var root = ANION_EL[ng] || elName(ng) + 'ide', pre = PRE[nn] || nn + '-';
    var b = (pre + root).replace(/(a|o)o/, 'o').replace('monoo', 'mono');
    return (np > 1 ? (PRE[np] || '') : '') + elName(p) + ' ' + b;
  }
  function binary(p, ps, ng, nsOx) {
    var l = ps * Math.abs(nsOx) / gcd(ps, Math.abs(nsOx)), np = l / ps, nn = l / Math.abs(nsOx);
    return { f: p + (np > 1 ? np : '') + ng + (nn > 1 ? nn : ''), n: binName(p, np, ng, nn, ps) };
  }

  /* ---------- hazard ---------- */
  function hazard(all, flags) {
    var lv = 0, why = [], label = null;
    function up(i, w, lab) { if (i > lv) { lv = i; label = lab || null; } if (w && why.indexOf(w) < 0) why.push(w); }
    var els = {}; all.forEach(function (x) { Object.keys(x.atoms || {}).forEach(function (k) { els[k] = 1; }); });
    Object.keys(els).forEach(function (s) { if (radio(s)) up(5, EL[s].n + ' has no stable isotopes, so every sample is radioactive.'); });
    if (flags.violent) up(4, flags.violentWhy || 'Releases a lot of heat very quickly.');
    all.forEach(function (x) { if (TOXIC_GAS[x.f]) up(3, pretty(x.f) + ' is a toxic or choking gas.'); });
    Object.keys(els).forEach(function (s) { if (TOXIC_METAL[s]) up(3, EL[s].n + ' compounds are toxic.', 'Toxic'); });
    if (flags.toxicGas) up(3, flags.toxicGas);
    all.forEach(function (x) { if (x.haz === 2) up(2, x.n + ' is corrosive.'); });
    if (flags.corrosive) up(2, flags.corrosive);
    all.forEach(function (x) { if (x.haz === 1) up(1, x.n + ' can irritate eyes and skin.'); });
    if (flags.h2) why.push('Hydrogen gas is flammable.');
    if (flags.reacts && lv < 1) up(1, '');
    return { i: lv, label: label || LEVELS[lv], why: why };
  }

  /* ---------- ingredients ---------- */
  function ingElement(s) { return { k: 'el', id: 'el:' + s, s: s, label: s, title: EL[s].n }; }
  function ingReagent(r) { return { k: 'rg', id: 'rg:' + r.id, r: r, label: pretty(r.f), title: r.n }; }
  function ingCation(c) { return { k: 'ion', id: 'ca:' + c.f + c.q, ion: { f: c.f, q: c.q, n: c.n, sol: c.sol }, label: ionTxt(c.f, c.q), title: c.n + ' ion' }; }
  function ingAnion(a) { return { k: 'ion', id: 'an:' + a[0], ion: { f: a[0], q: a[1], n: a[2], key: a[3] }, label: ionTxt(a[0], a[1]), title: a[2] + ' ion' }; }

  /* ---------- reaction rules ---------- */
  function result(o) { o.lhs = o.lhs || []; o.rhs = o.rhs || []; return o; }
  function eqFromDoc(d, names) {
    var lhs = [], rhs = [], side = lhs, arrow = '→';
    d.eq.forEach(function (t) { if (typeof t === 'string') { arrow = t; side = rhs; } else side.push({ c: t[0], s: sp(t[1], { n: names[t[1]] || '' }) }); });
    return { lhs: lhs, rhs: rhs, arrow: arrow };
  }
  function balanced(lhsSp, rhsSp, arrow) {
    var co = balance(lhsSp, rhsSp); if (!co) return null;
    return { lhs: lhsSp.map(function (x, i) { return { c: co[i], s: x }; }), rhs: rhsSp.map(function (x, i) { return { c: co[lhsSp.length + i], s: x }; }), arrow: arrow || '→' };
  }
  function docKey(a, b) { return [a, b].sort().join('+'); }
  function fromDoc(key, extraProd) {
    var d = DOC[key]; if (!d) return null;
    var names = { NH3: 'ammonia', Li3N: 'lithium nitride', FeCl3: 'iron(III) chloride', P4O10: 'phosphorus pentoxide (tetraphosphorus decaoxide)', Mg3N2: 'magnesium nitride', CuO: 'copper(II) oxide', SO2: 'sulfur dioxide', CO2: 'carbon dioxide', KrF2: 'krypton difluoride', Al2O3: 'aluminium oxide', Fe: 'iron', FeCl2: 'iron(II) chloride', H2: 'hydrogen gas', CaCl2: 'calcium chloride', H2O: 'water', CH3COONa: 'sodium acetate' };
    var cls = { NH3: 'covalent compound (a base in water)', Li3N: 'salt (nitride)', FeCl3: 'salt', P4O10: 'oxide (acidic)', Mg3N2: 'salt (nitride)', CuO: 'oxide (basic)', SO2: 'oxide (acidic)', CO2: 'oxide (acidic)', KrF2: 'covalent compound', Al2O3: 'oxide (amphoteric)', Fe: 'element', FeCl2: 'salt', H2: 'element (gas)', CaCl2: 'salt', H2O: 'water', CH3COONa: 'salt' };
    var e = eqFromDoc(d, names);
    return result({ eq: e, prods: e.rhs.map(function (x) { return { f: x.s.f, n: names[x.s.f] || '', cls: cls[x.s.f] || '' }; }), pl: d.pl, plWhy: d.why, doc: d.src, flags: { violent: d.violent, violentWhy: d.violent ? 'The thermite reaction reaches temperatures high enough to melt iron.' : '', reacts: 1, h2: e.rhs.some(function (x) { return x.s.f === 'H2'; }), toxicGas: e.rhs.some(function (x) { return x.s.f === 'SO2'; }) ? 'Sulfur dioxide is a toxic gas.' : '' }, mild: d.mild });
  }
  function hypo(s) { var e = EL[s]; return e && (e.z >= 104); }

  function elemPair(a, b) {
    if (a === b) return result({ none: 1, pl: 'inert', plWhy: 'Both portions are ' + EL[a].n.toLowerCase() + ', so nothing new forms.' });
    var d = fromDoc(docKey(a, b)); if (d) return d;
    if (hypo(a) || hypo(b)) { var hs = hypo(a) ? a : b; return result({ none: 1, pl: 'hypo', plWhy: 'Only a handful of ' + EL[hs].n + ' atoms have ever been made, and they decay within seconds or less, so no compound with ' + EL[hs].n + ' has been observed.' }); }
    var ca = EL[a].c, cb = EL[b].c;
    if (ca === 'noble' || cb === 'noble') {
      var ng = ca === 'noble' ? a : b, other = ng === a ? b : a;
      if (other === 'F' && posStates(ng).length) {
        var bx = binary(ng, posStates(ng)[0], 'F', -1), bb = balanced([sp(stdForm(ng)), sp('F2')], [sp(bx.f)]);
        return result({ eq: bb, prods: [{ f: bx.f, n: bx.n, cls: 'covalent compound' }], pl: 'special', plWhy: 'Noble gases join only the most reactive elements, and only under special laboratory conditions.', predicted: 1, flags: { reacts: 1 } });
      }
      return result({ none: 1, pl: 'inert', plWhy: EL[ng].n + ' is a noble gas: its full outer electron shell means it does not combine with ' + EL[other].n.toLowerCase() + '.' });
    }
    if (isMetal(a) && isMetal(b)) return result({ none: 1, alloy: 1, pl: 'heat', plWhy: 'Two metals do not form a simple salt. Melted together they can form an alloy or intermetallic mixture.', prods: [{ f: a + '–' + b, n: 'alloy or mixture of ' + elName(a) + ' and ' + elName(b), cls: 'alloy' }], predicted: 1, flags: {} });
    var ea = C.en[a], eb = C.en[b], p, n;
    if (isMetal(a) && !isMetal(b)) { p = a; n = b; } else if (isMetal(b) && !isMetal(a)) { p = b; n = a; }
    else if (ea != null && eb != null) { p = ea <= eb ? a : b; n = p === a ? b : a; } else return result({ none: 1, pl: 'none', plWhy: 'Not yet sourced: the bench has no electronegativity data for this pair.' });
    var negs = (C.ox[n] || []).filter(function (v) { return v < 0; }), poss = posStates(p).filter(function (v) { return !(p === 'Hg' && v === 1); }); // mercury(I) exists only as the paired ion Hg₂²⁺ (Solubility chart)
    if (!negs.length || !poss.length) return result({ none: 1, pl: 'none', plWhy: 'No simple product from the main oxidation states of ' + EL[p].n.toLowerCase() + ' and ' + EL[n].n.toLowerCase() + ', so the bench does not predict one.' });
    var ns = Math.min.apply(null, negs), strong = n === 'O' || n === 'F', ps = strong ? Math.max.apply(null, poss) : Math.min.apply(null, poss);
    var main = binary(p, ps, n, ns), alts = poss.filter(function (v) { return v !== ps; }).map(function (v) { return binary(p, v, n, ns); }).filter(function (x) { return x.f !== main.f; });
    var bal = balanced([sp(stdForm(p)), sp(stdForm(n))], [sp(main.f)]);
    var cls = main.f === 'H2O' ? 'water' : n === 'O' ? (isMetal(p) ? (EL[p].c === 'alkali' || EL[p].c === 'alkaline' ? 'oxide (basic)' : 'oxide') : 'oxide (acidic)') : (n === 'H' ? 'hydride' : isMetal(p) ? 'salt (binary ionic compound)' : p === 'H' && (EL[n].c === 'halogen' || n === 'S' || n === 'Se') ? 'acid (when dissolved in water)' : 'covalent compound');
    var pc = EL[p].c, nc = EL[n].c, pl, why, flags = { reacts: 1 };
    if (p === 'F' || n === 'F') { pl = 'spont'; why = 'Fluorine is the most reactive element and attacks almost everything.'; flags.violent = 1; flags.violentWhy = 'Fluorine reacts violently with most substances.'; }
    else if ((pc === 'alkali' || (pc === 'alkaline' && p !== 'Be' && p !== 'Mg')) && nc === 'halogen') { pl = 'spont'; why = 'Reactive metals combine with halogens on contact.'; flags.violent = 1; flags.violentWhy = 'Alkali and alkaline-earth metals react violently with halogens.'; }
    else if (n === 'O' && (p === 'Au' || p === 'Pt')) { pl = 'inert'; why = EL[p].n + ' does not form an oxide in air.'; flags.reacts = 0; }
    else if (n === 'O' && C.seriesNote[p] === 'reacts with cold water') { pl = 'spont'; why = EL[p].n + ' tarnishes in air within seconds. Burning can also give peroxides or superoxides.'; }
    else if (n === 'O' && p === 'H') { pl = 'heat'; why = 'A hydrogen–oxygen mixture needs a spark or flame, then reacts explosively.'; flags.violent = 1; flags.violentWhy = 'Hydrogen–oxygen mixtures explode when ignited.'; }
    else if (n === 'O' && (isMetal(p) || p === 'S' || p === 'P' || p === 'C')) { pl = 'heat'; why = isMetal(p) ? 'Most metals need heating to burn or oxidise quickly; many corrode slowly in air.' : 'Needs heat or a flame to burn.'; }
    else if (p === 'H' && nc === 'halogen') { pl = 'heat'; why = 'Needs light, heat or a spark to start.'; }
    else if (isMetal(p) && nc === 'halogen') { pl = 'heat'; why = 'Most metals need heating to burn in halogen gases.'; }
    else if (isMetal(p)) { pl = 'heat'; why = 'Needs strong heating to combine directly.'; }
    else { pl = 'special'; why = 'Two non-metals seldom combine directly; this compound is usually made another way (not shown).'; }
    return result({ eq: bal, prods: [{ f: main.f, n: main.n, cls: cls }], alts: alts, pl: pl, plWhy: why, predicted: 1, flags: flags });
  }

  function metalWater(m) {
    var note = C.seriesNote[m], ps = posStates(m);
    if (!isMetal(m) || !ps.length) return null;
    if (C.series.indexOf(m) < 0) return result({ none: 1, pl: 'none', plWhy: 'Not yet sourced: ' + EL[m].n + ' is not in the Lab’s reactivity-series source.' });
    var q = ps[0];
    if (note === 'reacts with cold water' || (note || '').indexOf('boiling water') >= 0) {
      var prod = group(m, 1) + group('OH', q), bal = balanced([sp(m), sp('H2O')], [sp(prod), sp('H2')]);
      var violent = ['Na', 'K', 'Rb', 'Cs'].indexOf(m) >= 0;
      return result({ eq: bal, prods: [{ f: prod, n: elName(m) + ' hydroxide', cls: 'base (hydroxide)' }, { f: 'H2', n: 'hydrogen gas', cls: 'element (gas)' }], pl: note === 'reacts with cold water' ? 'spont' : 'heat', plWhy: 'Reactivity series: ' + EL[m].n.toLowerCase() + ' ' + note + '.', predicted: 1, flags: { reacts: 1, h2: 1, violent: violent, violentWhy: violent ? EL[m].n + ' reacts violently with water and can ignite the hydrogen it releases.' : '', corrosive: 'The ' + elName(m) + ' hydroxide formed is a corrosive alkali.' } });
    }
    if ((note || '').indexOf('steam') >= 0 && note.indexOf('very poor') < 0) {
      var ox = binary(m, q, 'O', -2), b2 = balanced([sp(m), sp('H2O')], [sp(ox.f), sp('H2')]);
      return result({ eq: b2, prods: [{ f: ox.f, n: ox.n, cls: 'oxide' }, { f: 'H2', n: 'hydrogen gas', cls: 'element (gas)' }], pl: 'heat', plWhy: 'Reactivity series: ' + EL[m].n.toLowerCase() + ' ' + note + ' (hot steam, not cold water).', predicted: 1, flags: { reacts: 1, h2: 1 } });
    }
    return result({ none: 1, pl: 'inert', plWhy: 'Reactivity series: ' + EL[m].n.toLowerCase() + ' does not react with water in any useful way.' });
  }
  function metalAcid(m, r) {
    var d = fromDoc(m + '+' + r.id); if (d) return d;
    if (!isMetal(m)) return null;
    if (r.oxid) return result({ none: 1, pl: 'none', plWhy: 'Nitric acid is an oxidising acid. With metals the products depend on concentration and are not modelled here; such reactions can release toxic nitrogen oxides.', flags: { toxicGas: 'Metals and nitric acid can release toxic nitrogen oxides.' } });
    var i = C.series.indexOf(m), h = C.series.indexOf('H');
    if (i < 0) return result({ none: 1, pl: 'none', plWhy: 'Not yet sourced: ' + EL[m].n + ' is not in the Lab’s reactivity-series source.' });
    if (i > h) return result({ none: 1, pl: 'inert', plWhy: EL[m].n + ' sits below hydrogen in the reactivity series, so it does not push hydrogen out of ' + r.n.toLowerCase() + '.' });
    var q = posStates(m)[0], salt = saltF(m, q, r.an, r.aq), bal = balanced([sp(m), sp(r.f)], [sp(salt), sp('H2')]);
    var violent = C.seriesNote[m] === 'reacts with cold water';
    return result({ eq: bal, prods: [{ f: salt, n: elName(m) + (posStates(m).length > 1 ? '(' + ROMAN[q] + ')' : '') + ' ' + ({ Cl: 'chloride', SO4: 'sulfate', CH3COO: 'acetate' })[r.an], cls: 'salt' }, { f: 'H2', n: 'hydrogen gas', cls: 'element (gas)' }], pl: 'spont', plWhy: EL[m].n + ' sits above hydrogen in the reactivity series, so it displaces hydrogen from the acid' + (r.weak ? ' (slowly, because acetic acid is weak).' : '.'), predicted: 1, flags: { reacts: 1, h2: 1, violent: violent, violentWhy: violent ? EL[m].n + ' reacts violently with acids.' : '' } });
  }
  function reagentPair(x, y) {
    var d = fromDoc(docKey(x.id, y.id)); if (d) return d;
    var acid = x.t === 'acid' ? x : y.t === 'acid' ? y : null, other = acid === x ? y : x;
    if (acid && other.t === 'base') {
      var salt = saltF(other.ca, other.cq, acid.an, acid.aq), prods = [sp(salt)];
      if (!other.nh3) prods.push(sp('H2O'));
      var bal = balanced([sp(acid.f), sp(other.f)], prods);
      return result({ eq: bal, prods: [{ f: salt, n: (other.ca === 'NH4' ? 'ammonium' : elName(other.ca)) + ' ' + ({ Cl: 'chloride', SO4: 'sulfate', NO3: 'nitrate', CH3COO: 'acetate' })[acid.an], cls: 'salt' }].concat(other.nh3 ? [] : [{ f: 'H2O', n: 'water', cls: 'water' }]), pl: 'spont', plWhy: 'Neutralisation: an acid and a base react on mixing and warm the solution.', predicted: 1, flags: { reacts: 1 } });
    }
    if (acid && other.t === 'carb') {
      var s2 = saltF(other.ca, other.cq, acid.an, acid.aq), b2 = balanced([sp(acid.f), sp(other.f)], [sp(s2), sp('H2O'), sp('CO2')]);
      return result({ eq: b2, prods: [{ f: s2, n: elName(other.ca) + ' ' + ({ Cl: 'chloride', SO4: 'sulfate', NO3: 'nitrate', CH3COO: 'acetate' })[acid.an], cls: 'salt' }, { f: 'H2O', n: 'water', cls: 'water' }, { f: 'CO2', n: 'carbon dioxide', cls: 'oxide (acidic)' }], pl: 'spont', plWhy: 'Acids fizz on carbonates and hydrogencarbonates, releasing carbon dioxide.', predicted: 1, flags: { reacts: 1 } });
    }
    if (acid && other.t === 'water') return result({ none: 1, pl: 'inert', plWhy: 'Water dilutes the acid; no new compound forms.' });
    if (x.t === 'water' || y.t === 'water') return result({ none: 1, pl: 'inert', plWhy: 'No new compound: the substance dissolves in or mixes with water, or nothing happens.' });
    return result({ none: 1, pl: 'none', plWhy: 'The bench has no sourced rule for this pair of reagents.' });
  }
  function ionPair(a, b) {
    if ((a.q > 0) === (b.q > 0)) return result({ none: 1, pl: 'inert', plWhy: 'Two ions with the same kind of charge repel each other; nothing forms.' });
    var c = a.q > 0 ? a : b, an = c === a ? b : a;
    var lhsSp = [sp(c.f, { q: c.q }), sp(an.f, { q: an.q })];
    if (c.f === 'H') {
      if (an.f === 'OH' || an.f === 'O') { var w = balanced(lhsSp, [sp('H2O')]); return result({ eq: w, prods: [{ f: 'H2O', n: 'water', cls: 'water' }], pl: 'spont', plWhy: 'Hydrogen ions and ' + an.n + ' ions join to make water (neutralisation).', predicted: 1, flags: { reacts: 1 } }); }
      if (an.f === 'CO3') { var cbx = balanced(lhsSp, [sp('H2O'), sp('CO2')]); return result({ eq: cbx, prods: [{ f: 'H2O', n: 'water', cls: 'water' }, { f: 'CO2', n: 'carbon dioxide', cls: 'oxide (acidic)' }], pl: 'spont', plWhy: 'Carbonic acid forms and breaks down into water and carbon dioxide, which fizzes out.', predicted: 1, flags: { reacts: 1 } }); }
      var af = saltF('H', 1, an.f, an.q), ab = balanced(lhsSp, [sp(af)]), gas = an.f === 'S' || an.f === 'CN';
      return result({ eq: ab, prods: [{ f: af, n: ACID_NAME[an.f] || 'acid', cls: gas ? 'toxic gas (weak acid)' : 'acid (stays dissolved)' }], pl: 'spont', plWhy: gas ? 'The weak acid escapes from the solution as a gas.' : 'The acid stays dissolved as separate ions; nothing visible happens.', predicted: 1, flags: { reacts: gas ? 1 : 0, toxicGas: gas ? (an.f === 'S' ? 'Hydrogen sulfide is a toxic gas.' : 'Hydrogen cyanide is a highly toxic gas.') : '' } });
    }
    var f = saltF(c.f, c.q, an.f, an.q), sol = (c.sol || {})[an.key] || '?', bal = balanced(lhsSp, [sp(f)]);
    var name = (c.n.replace(/^(\w)/, function (m) { return m.toLowerCase(); })) + ' ' + an.n;
    var SOLT = { S: 'Soluble: stays dissolved, no precipitate.', sS: 'Slightly soluble: a faint precipitate may form.', I: 'Insoluble: a solid precipitate forms.', R: 'Reacts with water instead of forming a simple precipitate.', '?': 'Not yet sourced: the solubility chart has no value for this pair.', 'N/A': 'Not applicable in water.' };
    return result({ eq: bal, prods: [{ f: f + (sol === 'I' ? '(s)' : ''), n: name, cls: an.f === 'OH' ? 'base (hydroxide)' : an.f === 'O' ? 'oxide' : 'salt' }], pl: sol === 'I' || sol === 'sS' ? 'spont' : sol === 'R' ? 'special' : 'inert', plWhy: 'Solubility chart: ' + SOLT[sol] , predicted: 1, flags: { reacts: sol === 'I' || sol === 'sS' ? 1 : 0, toxicGas: an.f === 'CN' ? 'Cyanide salts are highly toxic.' : '' } });
  }
  function pair(A, B) {
    if (A.id === B.id) return result({ none: 1, pl: 'inert', plWhy: 'Both portions are the same substance, so nothing new forms.' });
    if (A.k === 'el' && B.k === 'el') return elemPair(A.s, B.s);
    if (A.k === 'rg' && B.k === 'rg') return reagentPair(A.r, B.r);
    if (A.k === 'ion' && B.k === 'ion') return ionPair(A.ion, B.ion);
    if (A.k === 'ion' || B.k === 'ion') return result({ none: 1, pl: 'none', plWhy: 'Ions come from dissolved compounds. Mix an ion with another ion of opposite charge.' });
    var el = A.k === 'el' ? A.s : B.s, rg = A.k === 'rg' ? A.r : B.r;
    if (hypo(el)) return elemPair(el, el === 'H' ? 'O' : 'H');
    if (rg.t === 'water') return metalWater(el) || result({ none: 1, pl: 'none', plWhy: 'The bench has no sourced rule for ' + EL[el].n.toLowerCase() + ' in water.' });
    if (rg.t === 'acid') return metalAcid(el, rg) || result({ none: 1, pl: 'none', plWhy: 'The bench only models metals with acids.' });
    if (rg.t === 'oxide' && el === 'Al') return fromDoc('Al+rust');
    return result({ none: 1, pl: 'none', plWhy: 'The bench has no sourced rule for ' + EL[el].n.toLowerCase() + ' with ' + rg.n.toLowerCase() + '.' });
  }
  function spOfIng(x) {
    if (x.k === 'el') return sp(stdForm(x.s), { n: EL[x.s].n });
    if (x.k === 'rg') return sp(x.r.f, { n: x.r.n, haz: x.r.haz });
    return sp(x.ion.f, { n: x.ion.n, q: x.ion.q });
  }

  /* ---------- UI ---------- */
  var sec = S.mount('station-bench', S.head('⚗️', 'Element Mixing Bench', 'Put any elements, reagents or ions in the beaker and press Mix. The bench shows a balanced equation, what forms, how likely it is to happen and how dangerous it is. It shows formulas only and never explains how to make hazardous substances.') +
    '<div class="eb-warn" role="note"><strong>Safety first.</strong> Never attempt dangerous reactions outside a licensed laboratory with trained supervision. This bench is a reference: it gives no amounts, equipment or methods.</div>' +
    '<div class="eb-tabs" role="tablist" aria-label="Ingredients"><button type="button" role="tab" aria-selected="true" data-tab="el">Elements · 118</button><button type="button" role="tab" aria-selected="false" data-tab="rg">Reagents · ' + REAGENTS.length + '</button><button type="button" role="tab" aria-selected="false" data-tab="ion">Ions · ' + (C.cations.length + ANIONS.length) + '</button></div>' +
    '<div class="eb-panel" data-panel="el"><label class="eb-find"><span>Find an element</span><input type="search" id="eb-q" placeholder="Name, symbol or number" autocomplete="off"></label><div class="eb-grid" id="eb-els" aria-label="Elements"></div></div>' +
    '<div class="eb-panel" data-panel="rg" hidden><div class="eb-grid wide" id="eb-rgs"></div></div>' +
    '<div class="eb-panel" data-panel="ion" hidden><h4>Positive ions (cations)</h4><div class="eb-grid" id="eb-cat"></div><h4>Negative ions (anions)</h4><div class="eb-grid" id="eb-an"></div></div>' +
    '<div class="eb-beaker"><div><b>Beaker</b> <small>(up to 6 ingredients)</small></div><div id="eb-beaker" class="eb-in" aria-live="polite">Empty</div><div class="st-bar"><button type="button" class="st-btn eb-mix" id="eb-check">Mix</button><button type="button" class="st-btn" id="eb-clear">Empty the beaker</button><a class="st-btn" href="periodic-table.html?mode=tummy">🍽️ Tummy test view</a></div></div>' +
    '<div id="eb-out" aria-live="polite"></div>' +
    '<h3>Products found <small id="eb-count"></small></h3><div class="st-grid" id="eb-done"></div>' +
    '<p class="eb-src">Sources (Wikipedia, read 15 December 2026): main oxidation states, “List of oxidation states of the elements”; Pauling electronegativity, “Electronegativities of the elements (data page)”; metal reactivity, “Reactivity series”; ion solubility, “Solubility chart”; radioactivity, “Stable nuclide”; toxic metals, “Toxic heavy metal”. A <em>Documented</em> reaction appears in the named article. A <em>Predicted</em> result comes from charge-balance rules and has not been checked against a laboratory record.</p>');
  var $ = function (i) { return sec.querySelector('#' + i); }, bag = [];
  (function css() {
    if (document.getElementById('eb-css')) return; var s = document.createElement('style'); s.id = 'eb-css';
    s.textContent = '.eb-warn{border:1px solid #6b4a2a;background:#2a1d12;color:#f1dcc0;border-radius:12px;padding:12px 14px;margin:10px 0 14px;line-height:1.5}' +
      '.eb-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.eb-tabs button{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #2A3558;background:transparent;color:inherit;font:inherit;cursor:pointer}.eb-tabs button[aria-selected=true]{background:#d8b46a;color:#14130f;border-color:#d8b46a}' +
      '.eb-find{display:flex;flex-direction:column;gap:4px;margin-bottom:10px;max-width:360px}.eb-find input{min-height:44px;border-radius:10px;border:1px solid #2A3558;background:#0f1630;color:inherit;padding:0 12px;font:inherit}' +
      '.eb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px;max-height:320px;overflow:auto;padding:2px}.eb-grid.wide{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}' +
      '.eb-chip{min-height:52px;border-radius:10px;border:1px solid #2A3558;background:#131B34;color:inherit;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;line-height:1.1;transition:transform 140ms cubic-bezier(.23,1,.32,1),border-color 140ms ease}' +
      '.eb-chip b{font-size:16px}.eb-chip small{font-size:10.5px;opacity:.75;text-align:center;overflow:hidden;text-overflow:ellipsis;max-width:100%;white-space:nowrap}.eb-chip:active{transform:scale(.96)}' +
      '@media (hover:hover) and (pointer:fine){.eb-chip:hover{border-color:#d8b46a}}' +
      '.eb-grid.wide .eb-chip{flex-direction:row;justify-content:flex-start;gap:10px;padding:6px 12px}.eb-grid.wide .eb-chip small{font-size:13px;white-space:normal;text-align:left}' +
      '.eb-beaker{margin:14px 0;border:1px dashed #3a4670;border-radius:14px;padding:12px}.eb-in{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;min-height:36px;align-items:center}' +
      '.eb-tag{display:inline-flex;align-items:center;gap:6px;border:1px solid #3a4670;border-radius:999px;padding:4px 4px 4px 12px;background:#131B34}.eb-tag button{width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:inherit;cursor:pointer;font-size:16px}' +
      '.eb-mix{background:#d8b46a!important;color:#14130f!important;border-color:#d8b46a!important;font-weight:600}' +
      '.eb-res{border:1px solid #2A3558;border-radius:14px;padding:14px 16px;margin:10px 0;background:#0f1630}.eb-res h4{margin:0 0 8px;font-size:15px}' +
      '.eb-eq{font:600 clamp(16px,2.4vw,20px)/1.5 ui-monospace,monospace;overflow-wrap:anywhere;margin:6px 0 10px;color:#f4efe2}' +
      '#station-bench .eb-badges{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;border:0!important;background:none!important;box-shadow:none!important;padding:0!important;outline:0!important}.eb-b{font:600 12px/1 ui-monospace,monospace;letter-spacing:.04em;padding:7px 10px;border-radius:999px;border:1px solid #3a4670}' +
      '.eb-b.doc{border-color:#d8b46a;color:#d8b46a}.eb-b.pred{color:#9fb6d6}.eb-h0{background:#16324a}.eb-h1{background:#1d3a2a}.eb-h2{background:#4a3416}.eb-h3{background:#4a1e1e}.eb-h4{background:#5a1a10}.eb-h5{background:#3d3a10;color:#ffe680}' +
      '.eb-res ul{margin:6px 0 0 18px;padding:0;line-height:1.5}.eb-src{font-size:13px;opacity:.75;line-height:1.5;margin-top:14px}.eb-panel h4{margin:10px 0 6px;font-size:14px}' +
      '@media (max-width:520px){.eb-grid{grid-template-columns:repeat(auto-fill,minmax(56px,1fr))}.eb-grid.wide{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  })();
  function chip(x) { return '<button type="button" class="eb-chip" data-id="' + x.id + '" aria-label="Add ' + S.esc(x.title) + '"><b>' + x.label + '</b><small>' + S.esc(x.title) + '</small></button>'; }
  var INGS = {};
  function reg(x) { INGS[x.id] = x; return x; }
  $('eb-rgs').innerHTML = REAGENTS.map(function (r) { return chip(reg(ingReagent(r))); }).join('');
  $('eb-cat').innerHTML = C.cations.map(function (c) { return chip(reg(ingCation(c))); }).join('');
  $('eb-an').innerHTML = ANIONS.map(function (a) { return chip(reg(ingAnion(a))); }).join('');
  function renderEls() {
    if (!loadEls()) return false;
    var q = ($('eb-q').value || '').trim().toLowerCase();
    $('eb-els').innerHTML = ELIST.filter(function (e) { return !q || e.n.toLowerCase().indexOf(q) >= 0 || e.s.toLowerCase() === q || String(e.z) === q; }).map(function (e) { var x = reg(ingElement(e.s)); return chip({ id: x.id, label: e.s, title: e.z + ' · ' + e.n }); }).join('') || '<p>No element matches.</p>';
    return true;
  }
  if (!renderEls()) document.addEventListener('DOMContentLoaded', renderEls);
  $('eb-q').addEventListener('input', renderEls);
  sec.querySelector('.eb-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    sec.querySelectorAll('.eb-tabs [data-tab]').forEach(function (t) { t.setAttribute('aria-selected', t === b ? 'true' : 'false'); });
    sec.querySelectorAll('.eb-panel').forEach(function (p) { p.hidden = p.dataset.panel !== b.dataset.tab; });
  });
  function show() {
    $('eb-beaker').innerHTML = bag.length ? bag.map(function (x, i) { return '<span class="eb-tag">' + x.label + ' <small>' + S.esc(x.title) + '</small><button type="button" data-rm="' + i + '" aria-label="Remove ' + S.esc(x.title) + '">×</button></span>'; }).join('') : 'Empty';
  }
  function done() {
    var d = S.list('bench', 'built'); $('eb-count').textContent = d.length ? '(' + d.length + ')' : '';
    $('eb-done').innerHTML = d.length ? d.slice(-40).map(function (f) { return '<span class="st-chip seen">✓ ' + pretty(f) + '</span>'; }).join('') : '<span class="st-chip">Mix something to start your list.</span>';
  }
  done(); show();
  sec.addEventListener('click', function (e) {
    var c = e.target.closest('.eb-chip'); if (c && INGS[c.dataset.id]) { if (bag.length >= 6) { $('eb-out').innerHTML = '<p>The beaker holds six ingredients. Remove one first.</p>'; return; } bag.push(INGS[c.dataset.id]); show(); return; }
    var r = e.target.closest('[data-rm]'); if (r) { bag.splice(+r.dataset.rm, 1); show(); }
  });
  $('eb-clear').addEventListener('click', function () { bag = []; show(); $('eb-out').innerHTML = ''; });
  function side(list) { return list.map(function (t) { return (t.c > 1 ? t.c + ' ' : '') + (t.s.q ? ionTxt(t.s.f, t.s.q) : pretty(t.s.f)); }).join(' + '); }
  function card(A, B, R) {
    var ings = [A, B].filter(function (x, i, a) { return a.indexOf(x) === i; }).map(spOfIng);
    var prodSp = (R.prods || []).filter(function (p) { return p.cls !== 'alloy'; }).map(function (p) { return sp(p.f.replace('(s)', ''), { n: p.n }); });
    var hz = hazard(ings.concat(prodSp), R.flags || {});
    if (R.mild && hz.i < 1) hz = { i: 1, label: LEVELS[1], why: hz.why };
    var pl = PL[R.pl] || PL.none, title = A.title + (A === B ? '' : ' + ' + B.title);
    var h = '<div class="eb-res"><h4>' + S.esc(title) + '</h4>';
    if (R.eq) h += '<div class="eb-eq">' + side(R.eq.lhs) + ' ' + R.eq.arrow + ' ' + side(R.eq.rhs) + '</div>';
    else if (R.alloy) h += '<div class="eb-eq">' + pretty(A.label) + ' + ' + pretty(B.label) + ' → alloy or mixture</div>';
    else h += '<div class="eb-eq">No new compound</div>';
    h += '<div class="eb-badges">' + (R.doc ? '<span class="eb-b doc">Documented · Wikipedia “' + S.esc(R.doc) + '”</span>' : R.predicted ? '<span class="eb-b pred">Predicted from charge-balance rules</span>' : '') +
      '<span class="eb-b">' + pl[0] + '</span><span class="eb-b eb-h' + hz.i + '">Hazard: ' + hz.label + '</span></div>';
    if (R.prods && R.prods.length) h += '<ul>' + R.prods.map(function (p) { return '<li><b>' + pretty(p.f) + '</b>, ' + S.esc(p.n) + (p.cls ? ' <small>(' + S.esc(p.cls) + ')</small>' : '') + '</li>'; }).join('') + '</ul>';
    if (R.alts && R.alts.length) h += '<p><small>Other main oxidation states would give: ' + R.alts.map(function (a) { return pretty(a.f) + ' (' + S.esc(a.n) + ')'; }).join(', ') + '.</small></p>';
    h += '<p>' + S.esc(R.plWhy || pl[1]) + '</p>';
    if (hz.why.length) h += '<p><small>' + hz.why.map(S.esc).join(' ') + '</small></p>';
    if (window.LLLHazards) { var hzx = window.LLLHazards.forFormulas(ings.concat(prodSp).map(function (x) { return x.f; })); if (hzx) h += '<div class="hz-card"><h4>If breathed in</h4>' + hzx + '</div>'; }
    return { html: h + '</div>', reacts: !!R.eq && !R.none, prods: (R.prods || []).map(function (p) { return p.f.replace('(s)', ''); }).filter(function (f) { return /^[A-Z(]/.test(f) && f.indexOf('–') < 0; }) };
  }
  $('eb-check').addEventListener('click', function () {
    if (!loadEls()) { $('eb-out').innerHTML = '<p>The element list is still loading. Try again in a moment.</p>'; return; }
    if (!bag.length) { $('eb-out').innerHTML = '<p>Add at least one ingredient first.</p>'; return; }
    var cards = [], pairs = [];
    if (bag.length === 1) { var x = bag[0]; if (x.k === 'rg' && x.r.t === 'water') { var w = balanced([sp('H2O')], [sp('H2'), sp('O2')]); cards.push(card(x, x, result({ eq: w, prods: [{ f: 'H2', n: 'hydrogen gas', cls: 'element (gas)' }, { f: 'O2', n: 'oxygen gas', cls: 'element (gas)' }], pl: 'electro', plWhy: 'Water splits into hydrogen and oxygen only when an electric current passes through it (electrolysis).', predicted: 1, flags: { reacts: 1, h2: 1 } }))); } else { $('eb-out').innerHTML = '<p>Add a second ingredient to mix with ' + S.esc(x.title) + '.</p>'; return; } }
    for (var i = 0; i < bag.length; i++) for (var j = i + 1; j < bag.length; j++) pairs.push([bag[i], bag[j]]);
    pairs.forEach(function (p) { cards.push(card(p[0], p[1], pair(p[0], p[1]))); });
    var reacting = cards.filter(function (c) { return c.reacts; });
    $('eb-out').innerHTML = (bag.length > 2 ? '<p>' + pairs.length + ' pairs checked, ' + reacting.length + ' with a product. Pairs are shown separately; real mixtures can react in more complex ways.</p>' : '') + cards.map(function (c) { return c.html; }).join('');
    reacting.forEach(function (c) { c.prods.forEach(function (f) { S.add('bench', 'built', f); }); });
    if (reacting.length) { S.award('bench-first', '⚗️', 'First compound', 'Element Mixing Bench', 'Mixed your first reaction.'); if (S.list('bench', 'built').length >= 25) S.award('bench-all', '🧪', 'Bench master', '25 different products', 'Found 25 different products at the bench.'); }
    done();
  });
  /* T26: the same result as the card, as plain data (used to build Beam's bench answers, qa/build-beam-crosswing.js) */
  function brief(A, B) {
    loadEls(); var R = pair(A, B), ings = [A, B].filter(function (x, i, a) { return a.indexOf(x) === i; }).map(spOfIng);
    var prodSp = (R.prods || []).filter(function (p) { return p.cls !== 'alloy'; }).map(function (p) { return sp(p.f.replace('(s)', ''), { n: p.n }); });
    var hz = hazard(ings.concat(prodSp), R.flags || {}); if (R.mild && hz.i < 1) hz = { i: 1, label: LEVELS[1], why: hz.why };
    var pl = PL[R.pl] || PL.none;
    return { eq: R.eq ? side(R.eq.lhs) + ' ' + R.eq.arrow + ' ' + side(R.eq.rhs) : R.alloy ? 'alloy or mixture' : '', prods: (R.prods || []).map(function (p) { return p.n; }), pl: pl[0], why: R.plWhy || pl[1], hz: hz.label, hzi: hz.i, hzWhy: hz.why.join(' '), doc: R.doc || '', predicted: !!R.predicted, reacts: !!R.eq && !R.none };
  }
  window.LLLBench = { pair: function (a, b) { loadEls(); return pair(a, b); }, brief: brief, ings: INGS, el: function (s) { loadEls(); return ingElement(s); }, balance: balance, parse: parse };
})();
