/* T24: builds the Fact or Fiction 100,000 bank as chunked files in fof-bank/ from the Lab's own sourced datasets:
   118 elements (data.js), 88 constellations (constellation-data.js + dossier), 921 F1 drivers and 77 years of races (F1DB, CC BY 4.0,
   via f1-databank-data.js), 235 UN observances (un-observances-data.js), 2,770 A-Z animals (taxonomy from Wikidata; IUCN only where
   the A-Z source code is Wikidata), 282 conditions (English Wikipedia infobox, read 15 Dec 2026), 269 fossils (data.js) and the people
   registry dates (people-dates.js, Wikidata).
   Each statement is a real record (true) or the same record with one value swapped or a comparison reversed (false); its explanation
   gives the correct values and names the dataset. "Verified" means checked against these records, not re-read against an outside source.
   Duplicates of the existing 5,195 statements, and of each other, are skipped (case, punctuation and spacing ignored).
   Run from the project root: node qa/build-fof-100k.js            Output: fof-bank/index.js + fof-bank/fof-NN.js (5,000 cards each). */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = global;
global.document = { getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {}, createElement() { return {}; } };
const load = f => new Function('window', fs.readFileSync(path.join(root, f), 'utf8') + '\n;return window;')(global);
let seed = 20261216;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const ord = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const W = ['Astronomy', 'Physics & Chemistry', '3D Anatomy', 'Wildlife & Fossils', 'World Geography & Countries', 'Sports & F1', 'People & History', 'Musicals, Arts & Awards', 'Gastronomy & Michelin', 'Health & Medicine', 'Calendar & Observances'];
const wi = w => W.indexOf(w);
const fd = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

/* existing bank: never repeat it */
const SRC = ['data.js', 'fact-or-fiction-global-expansion-2026.js', 'fact-or-fiction-to-2000.js', 'fact-or-fiction-to-2500.js', 'fact-or-fiction-to-3000.js', 'fact-or-fiction-to-3500.js', 'fact-or-fiction-to-5000.js'];
const old = new Function('window', SRC.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + ';return FACT_OR_FICTION')(global);
const seen = new Set(old.map(x => norm(x.statement)));
const fam = {}; /* family -> cards */
function add(family, w, statement, isFact, explanation) {
  const k = norm(statement); if (seen.has(k)) return false; seen.add(k);
  (fam[family] = fam[family] || []).push([statement, isFact ? 1 : 0, explanation, wi(w)]); return true;
}
/* one card from a true and a false wording, true or false at random */
function tf(family, w, tt, ft, te, fe) { if (rnd() < .5) add(family, w, tt, true, te); else add(family, w, ft, false, fe); }
/* pair comparison: a beats b on value v (strictly). Randomly phrase it the right way round (true) or reversed (false). */
function cmp(family, w, a, b, phrase, exp) { if (rnd() < .5) add(family, w, phrase(a, b), true, exp(a, b, true)); else add(family, w, phrase(b, a), false, exp(a, b, false)); }
function pairs(list, max, fn) { /* deterministic sample of up to max unordered pairs */
  const n = list.length, total = n * (n - 1) / 2;
  if (total <= max) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) fn(list[i], list[j]); return; }
  const used = new Set(); let tries = 0;
  while (used.size < max && tries < max * 4) { tries++; const i = Math.floor(rnd() * n), j = Math.floor(rnd() * n); if (i === j) continue; const k = i < j ? i + ',' + j : j + ',' + i; if (used.has(k)) continue; used.add(k); fn(list[Math.min(i, j)], list[Math.max(i, j)]); }
}

/* ---------- Physics & Chemistry: 118 elements ---------- */
{ const s = fs.readFileSync(path.join(root, 'data.js'), 'utf8'); const EL = new Function('window', s + ';return ELEMENTS')(global);
  pairs(EL, 1e9, (a, b) => { const [hi, lo] = a.z > b.z ? [a, b] : [b, a];
    cmp('el-z', 'Physics & Chemistry', hi, lo, (x, y) => `${x.name} has a higher atomic number than ${y.name}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: ${x.name} is element ${x.z} and ${y.name} is element ${y.z}.`); });
  const mass = e => parseFloat(String(e.mass).replace(/[\[\]()]/g, ''));
  const M = EL.filter(e => isFinite(mass(e)));
  const mw = e => /[\[(]/.test(String(e.mass)) ? `${mass(e)} (mass number of its most stable isotope)` : `${e.mass} (standard atomic weight)`;
  pairs(M, 6000, (a, b) => { if (Math.abs(mass(a) - mass(b)) < 0.5) return; const [hi, lo] = mass(a) > mass(b) ? [a, b] : [b, a];
    cmp('el-mass', 'Physics & Chemistry', hi, lo, (x, y) => `An atom of ${x.name} is heavier than an atom of ${y.name}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: the Lab's periodic table lists ${x.name} at ${mw(x)} and ${y.name} at ${mw(y)}.`); });
  const Y = EL.filter(e => /^\d{4}$/.test(e.year || ''));
  pairs(Y, 1e9, (a, b) => { if (a.year === b.year) return; const [ea, la] = +a.year < +b.year ? [a, b] : [b, a];
    cmp('el-year', 'Physics & Chemistry', ea, la, (x, y) => `${x.name} was discovered before ${y.name}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: the Lab dates the discovery of ${x.name} to ${x.year} and of ${y.name} to ${y.year}.`); });
}
/* ---------- Astronomy: 88 constellations ---------- */
{ load('constellation-data.js'); load('constellation-dossier-data.js'); try { load('constellation-dossier-t8cv.js'); } catch (e) {}
  const C = window.LLL_CONST, R = window.LLL_CONST_DOSSIER.rows; const rk = c => R[c.a] && R[c.a].rank;
  const RC = C.filter(c => rk(c));
  pairs(RC, 1e9, (a, b) => { const [big, small] = rk(a) < rk(b) ? [a, b] : [b, a];
    cmp('con-area', 'Astronomy', big, small, (x, y) => `${x.n} covers a larger area of the sky than ${y.n}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: ${x.n} ranks ${ord(rk(x))} and ${y.n} ${ord(rk(y))} of the 88 constellations by area (IAU boundaries, the Lab's constellation dossier).`); });
  const DEC = C.filter(c => typeof c.dec === 'number');
  pairs(DEC, 3000, (a, b) => { if (Math.abs(a.dec - b.dec) < 10) return; const [n, s] = a.dec > b.dec ? [a, b] : [b, a];
    cmp('con-dec', 'Astronomy', n, s, (x, y) => `${x.n} sits further north in the sky than ${y.n}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: the centre of ${x.n} is near declination ${x.dec}° and ${y.n} near ${y.dec}° (the Lab's star map).`); });
}
/* ---------- Sports & F1: 921 drivers ---------- */
{ load('f1-databank-data.js'); const F = window.LLL_F1DB, D = Object.values(F.drivers), nat = F.nat, thru = F.through;
  const src = `F1DB via the Lab's F1 Databank, results through the ${String(thru).replace(/\s*\(.*\)/, '')}`;
  const stat = [[10, 'more Formula 1 Grand Prix wins', 'Grand Prix wins'], [11, 'more Formula 1 podium finishes', 'podiums'], [12, 'more Formula 1 pole positions', 'pole positions'], [8, 'started more Formula 1 Grands Prix', 'race starts'], [14, 'more Formula 1 World Drivers’ Championship titles', 'drivers’ titles']];
  stat.forEach(([i, phrase, unit], si) => {
    const L = D.filter(d => d[i] > 0); const cap = [12000, 9000, 6000, 12000, 2000][si];
    pairs(L, cap, (a, b) => { if (a[i] === b[i]) return; const [hi, lo] = a[i] > b[i] ? [a, b] : [b, a];
      cmp('f1-' + i, 'Sports & F1', hi, lo, (x, y) => i === 8 ? `${x[1]} ${phrase} than ${y[1]}.` : `${x[1]} has ${phrase} than ${y[1]}.`,
        (x, y, t) => `${t ? 'True' : 'Not so'}: ${x[1]} has ${x[i]} ${unit} and ${y[1]} has ${y[i]} (${src}).`); }); });
  const B = D.filter(d => /^\d{4}-\d\d-\d\d$/.test(d[3] || ''));
  pairs(B, 9000, (a, b) => { if (a[3].slice(0, 4) === b[3].slice(0, 4)) return; const [old_, young] = a[3] < b[3] ? [a, b] : [b, a];
    cmp('f1-born', 'Sports & F1', old_, young, (x, y) => `${x[1]} was born before ${y[1]}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: ${x[1]} was born on ${fd(x[3])} and ${y[1]} on ${fd(y[3])} (${src}).`); });
  const dem = s => (nat[s] || [])[1];
  D.forEach(d => { if (!dem(d[2])) return; const o = pick(Object.keys(nat).filter(x => x !== d[2] && dem(x)));
    tf('f1-nat', 'Sports & F1', `${d[1]} raced in Formula 1 as a ${dem(d[2])} driver.`, `${d[1]} raced in Formula 1 as a ${dem(o)} driver.`,
      `F1DB lists ${d[1]} as ${dem(d[2])}.`, `Not so: F1DB lists ${d[1]} as ${dem(d[2])}.`); });
  D.forEach(d => { if (!d[18] || !d[19]) return; const y = d[18], w = y + (rnd() < .5 ? -1 : 1) * (1 + Math.floor(rnd() * 6));
    tf('f1-first', 'Sports & F1', `${d[1]} first entered a Formula 1 World Championship race in ${y}.`, `${d[1]} first entered a Formula 1 World Championship race in ${w}.`,
      `${d[1]}'s Formula 1 seasons run from ${d[18]} to ${d[19]} (${src}).`, `Not so: ${d[1]}'s first Formula 1 season was ${d[18]} (${src}).`); });
  D.forEach(d => { if (!d[5]) return; const o = pick(D.filter(x => x[5] && x[5] !== d[5]));
    tf('f1-place', 'Sports & F1', `${d[1]} was born in ${d[5]}.`, `${d[1]} was born in ${o[5]}.`, `F1DB gives ${d[5]} as the birthplace of ${d[1]}.`, `Not so: F1DB gives ${d[5]} as the birthplace of ${d[1]}.`); });
}
/* ---------- Calendar & Observances: 235 UN days ---------- */
{ load('un-observances-data.js'); const U = window.LLL_UN_OBS.days; const dt = d => `${d[1]} ${MONTHS[d[0] - 1]}`;
  pairs(U, 1e9, (a, b) => { const ka = a[0] * 40 + a[1], kb = b[0] * 40 + b[1]; if (ka === kb || a[2] === b[2]) return; const [e, l] = ka < kb ? [a, b] : [b, a];
    cmp('un-order', 'Calendar & Observances', e, l, (x, y) => `${x[2]} comes earlier in the calendar year than ${y[2]}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: ${x[2]} is on ${dt(x)} and ${y[2]} is on ${dt(y)} (the Lab's list of UN observances).`); });
  U.forEach(d => { [1, 2].forEach(k => { const m = ((d[0] - 1 + (rnd() < .5 ? k : -k) + 12) % 12) + 1;
    tf('un-month', 'Calendar & Observances', `${d[2]} is observed in ${MONTHS[d[0] - 1]}.`, `${d[2]} is observed in ${MONTHS[m - 1]}.`, `${d[2]} falls on ${dt(d)}.`, `Not so: ${d[2]} falls on ${dt(d)}.`); }); });
}
/* ---------- Wildlife & Fossils: 2,770 A-Z animals, 269 fossils ---------- */
{ for (const f of fs.readdirSync(root).filter(f => /^az-data-[a-z]\.js$/.test(f))) load(f);
  const A = Object.values(window.LLL_AZ_D).flat(); const tax = a => (a.t || '').split(/\s*·\s*/).filter(Boolean);
  const levels = [[0, 'class'], [1, 'order'], [2, 'family']];
  const CLASSES = new Set(['Mammalia', 'Aves', 'Reptilia', 'Amphibia', 'Actinopterygii', 'Chondrichthyes', 'Sarcopterygii', 'Insecta', 'Arachnida', 'Malacostraca', 'Gastropoda', 'Bivalvia', 'Cephalopoda', 'Anthozoa', 'Scyphozoa', 'Asteroidea', 'Echinoidea', 'Holothuroidea', 'Chilopoda', 'Diplopoda', 'Myxini', 'Hyperoartia', 'Merostomata', 'Hydrozoa', 'Ophiuroidea', 'Polychaeta', 'Clitellata', 'Branchiopoda', 'Maxillopoda', 'Thecostraca', 'Cubozoa', 'Polyplacophora', 'Crinoidea', 'Ascidiacea', 'Demospongiae']);
  levels.forEach(([li, lab]) => { const ok = v => v && (li > 0 || CLASSES.has(v)); const pool = [...new Set(A.map(a => tax(a)[li]).filter(ok))]; if (pool.length < 2) return;
    A.forEach(a => { const v = tax(a)[li]; if (!ok(v)) return; if (li > 0 && !CLASSES.has(tax(a)[0])) return; const o = pick(pool.filter(x => x !== v));
      tf('az-' + lab, 'Wildlife & Fossils', `The ${a.n.toLowerCase()} belongs to the ${lab} ${v}.`, `The ${a.n.toLowerCase()} belongs to the ${lab} ${o}.`,
        `The ${a.n.toLowerCase()} is classified as ${tax(a).join(' · ')} (Wikidata, via the Lab's A–Z of animals).`, `Not so: the ${a.n.toLowerCase()} is in the ${lab} ${v} (${tax(a).join(' · ')}, Wikidata via the Lab's A–Z).`); }); });
  const ST = ['Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered', 'Critically Endangered', 'Extinct in the Wild', 'Extinct', 'Data Deficient'];
  A.forEach(a => { const src = a.src && a.src.st; if (src !== 'w' || ST.indexOf(a.st) < 0) return; const o = pick(ST.filter(x => x !== a.st));
    tf('az-iucn', 'Wildlife & Fossils', `The ${a.n.toLowerCase()} is listed as ${a.st} on the IUCN Red List.`, `The ${a.n.toLowerCase()} is listed as ${o} on the IUCN Red List.`,
      `The Lab's A–Z records the ${a.n.toLowerCase()} as ${a.st} (IUCN category via Wikidata).`, `Not so: the Lab's A–Z records the ${a.n.toLowerCase()} as ${a.st} (IUCN category via Wikidata).`); });
  const s = fs.readFileSync(path.join(root, 'data.js'), 'utf8'); const FO = new Function('window', s + ';return FOSSILS')(global);
  const FY = FO.filter(f => /^\d{4}$/.test(String(f.year || '')));
  pairs(FY, 1e9, (a, b) => { if (a.year === b.year) return; const [e, l] = +a.year < +b.year ? [a, b] : [b, a];
    cmp('fo-year', 'Wildlife & Fossils', e, l, (x, y) => `${x.name} was discovered before ${y.name}.`,
      (x, y, t) => `${t ? 'True' : 'Not so'}: the Lab's fossil records date the discovery of ${x.name} to ${x.year} and of ${y.name} to ${y.year}.`); });
}
{ const s = fs.readFileSync(path.join(root, 'data.js'), 'utf8'); const FO = new Function('window', s + ';return FOSSILS')(global);
  const per = [...new Set(FO.map(f => f.period).filter(Boolean))], site = FO.filter(f => f.site);
  FO.forEach(f => { if (f.period) { const ERAS = /Ediacaran|Cambrian|Ordovician|Silurian|Devonian|Carboniferous|Mississippian|Pennsylvanian|Permian|Triassic|Jurassic|Cretaceous|Paleocene|Eocene|Oligocene|Miocene|Pliocene|Pleistocene|Holocene|Paleogene|Neogene|Quaternary/g; const eras = p => new Set(p.match(ERAS) || []);
      const mine = eras(f.period); const cand = per.filter(p => { const e = eras(p); return e.size && mine.size && ![...e].some(x => mine.has(x)) && !(/Paleogene|Neogene|Quaternary/.test(p + f.period)); }); if (!cand.length) return; const o = pick(cand);
      tf('fo-period', 'Wildlife & Fossils', `${f.name} lived in the ${f.period}.`, `${f.name} lived in the ${o}.`, `The Lab's fossil records place ${f.name} in the ${f.period}, ${f.mya}.`, `Not so: the Lab's fossil records place ${f.name} in the ${f.period}, ${f.mya}.`); }
    if (f.site) { const o = pick(site.filter(x => x.site !== f.site && x.country !== f.country));
      tf('fo-site', 'Wildlife & Fossils', `${f.name} was found at ${f.site}.`, `${f.name} was found at ${o.site}.`, `The Lab's fossil records give the find site of ${f.name} as ${f.site}.`, `Not so: the Lab's fossil records give the find site of ${f.name} as ${f.site}.`); } });
}
/* ---------- Health & Medicine: 282 conditions ---------- */
{ load('conditions-data.js'); const C = window.LLL_CONDITIONS; const sp = [...new Set(C.c.map(c => c.f && c.f.specialty).filter(Boolean))];
  C.c.forEach(c => { const v = c.f && c.f.specialty; if (!v || v.length > 60) return; const o = pick(sp.filter(x => x !== v && x.length <= 60 && !v.includes(x) && !x.includes(v)));
    const wn = String(c.w).replace(/_/g, ' ');
    tf('cond-spec', 'Health & Medicine', `The medical specialty listed for ${c.n} is ${v.toLowerCase()}.`, `The medical specialty listed for ${c.n} is ${o.toLowerCase()}.`,
      `The English Wikipedia infobox for ${wn} lists its specialty as ${v} (read 15 December 2026).`, `Not so: the English Wikipedia infobox for ${wn} lists ${v} (read 15 December 2026).`); });
  const sysn = {}; C.sys.forEach(s => sysn[s[0]] = s[1]);
  C.c.forEach(c => { (c.sys || []).forEach(sy => { const bad = Object.keys(sysn).filter(k => !(c.sys || []).includes(k)); if (!bad.length) return; const o = pick(bad);
    tf('cond-sys', 'Health & Medicine', `The Lab files ${c.n} under ${sysn[sy]}.`, `The Lab files ${c.n} under ${sysn[o]}.`, `${c.n} is filed under ${(c.sys || []).map(k => sysn[k]).join(' and ')} in the Lab's encyclopedia.`, `Not so: ${c.n} is filed under ${(c.sys || []).map(k => sysn[k]).join(' and ')}.`); }); });
}
/* ---------- People & History: registry dates ---------- */
{ load('people-registry-data.js'); load('people-dates.js'); const P = window.LLL_PEOPLE_DATES, reg = window.LLL_PEOPLE_REGISTRY || window.LLL_PEOPLE || {};
  const rows = Array.isArray(reg) ? reg : reg.rows || reg.people || Object.values(reg); const name = {}; rows.forEach(r => { if (Array.isArray(r)) name[r[0]] = r[1]; });
  const L = Object.keys(P).filter(k => name[k] && /^\d{4}-\d\d-\d\d$/.test(P[k].b || '') && P[k].b >= '1583').map(k => ({ n: name[k], b: P[k].b, d: P[k].d }));
  const nameCount = {}; L.forEach(p => nameCount[p.n] = (nameCount[p.n] || 0) + 1); const U = L.filter(p => nameCount[p.n] === 1);
  pairs(U, 26000, (a, b) => { if (a.b.slice(0, 4) === b.b.slice(0, 4)) return; const [o_, y] = a.b < b.b ? [a, b] : [b, a];
    cmp('pp-born', 'People & History', o_, y, (x, z) => `${x.n} was born before ${z.n}.`,
      (x, z, t) => `${t ? 'True' : 'Not so'}: the Lab's people registry gives ${fd(x.b)} as the birth date of ${x.n} and ${fd(z.b)} for ${z.n} (Wikidata).`); });
  U.forEach(p => { const y = +p.b.slice(0, 4), w = y + (rnd() < .5 ? -1 : 1) * (2 + Math.floor(rnd() * 9));
    tf('pp-year', 'People & History', `${p.n} was born in ${y}.`, `${p.n} was born in ${w}.`, `The Lab's people registry gives ${fd(p.b)} as the birth date of ${p.n} (Wikidata).`, `Not so: the Lab's people registry gives ${fd(p.b)} as the birth date of ${p.n} (Wikidata).`); });
}

/* ---------- assemble: even 50/50, interleaved families, 5,000-card chunks ---------- */
const TARGET = 100000 - old.length;
const fams = Object.keys(fam); const stats = {}; fams.forEach(f => stats[f] = fam[f].length);
let pool = []; fams.forEach(f => pool = pool.concat(fam[f]));
const T = shuffle(pool.filter(c => c[1])), Fz = shuffle(pool.filter(c => !c[1]));
const half = Math.min(T.length, Fz.length, Math.ceil(TARGET / 2));
const final = shuffle(T.slice(0, half).concat(Fz.slice(0, half)));
const dir = path.join(root, 'fof-bank'); fs.mkdirSync(dir, { recursive: true });
fs.readdirSync(dir).forEach(f => fs.unlinkSync(path.join(dir, f)));
const CH = 5000, chunks = [];
for (let i = 0; i < final.length; i += CH) {
  const part = final.slice(i, i + CH), name = 'fof-' + String(chunks.length + 1).padStart(2, '0') + '.js';
  fs.writeFileSync(path.join(dir, name), `/* Fact or Fiction bank chunk ${chunks.length + 1} (T24, built by qa/build-fof-100k.js). Rows: [statement, isFact 1/0, explanation, wing index]. */\n(window.LLL_FOF_BANK=window.LLL_FOF_BANK||{})[${chunks.length}]=${JSON.stringify(part)};\n`);
  chunks.push({ f: name, n: part.length, t: part.filter(c => c[1]).length });
}
fs.writeFileSync(path.join(dir, 'index.js'), `/* Fact or Fiction 100,000 bank index (T24). ${final.length} generated cards in ${chunks.length} chunks plus ${old.length} hand-built and earlier cards = ${final.length + old.length}.\n   Sources: data.js (elements, fossils), constellation dossier, F1DB (CC BY 4.0) through the ${window.LLL_F1DB.through}, UN observances list, A–Z animals (Wikidata taxonomy and IUCN), conditions (Wikipedia infoboxes, read 15 Dec 2026), people registry dates (Wikidata). */\nwindow.LLL_FOF_INDEX=${JSON.stringify({ wings: W, chunks, generated: final.length, base: old.length, total: final.length + old.length })};\n`);
console.log(JSON.stringify(stats)); console.log('pool', pool.length, 'true', T.length, 'false', Fz.length, 'kept', final.length, 'total', final.length + old.length, 'chunks', chunks.length);
