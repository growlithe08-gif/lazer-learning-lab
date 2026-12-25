#!/usr/bin/env node
/* T26: builds beam-crosswing-data.js, the compact index Beam reads to answer and compare across wings.
   It only COPIES facts already in the Lab's own data files (nothing is looked up or invented here):
     bite-force-data.js (Bite-Force Lab), data.js ELEMENTS + FOSSILS, station-bench.js (Element Mixing Bench rules),
     conditions-data.js, un-observances-data.js, michelin-territories-data.js, michelin-data.js (chefs),
     f1-databank-data.js (F1DB), motogp-team-seasons.js, hangar-variants-data.js.
   Football former players (club-facts.js) and People Registry dates (people-dates.js) are large, so Beam loads those
   files directly when a question needs them. Run from the project root: node qa/build-beam-crosswing.js */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const W = {};
function load(file, extra) { const c = { window: W, document: { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; } }, console }; vm.runInNewContext(fs.readFileSync(file, 'utf8') + (extra || ''), c, { filename: file }); }
['bite-force-data.js', 'conditions-data.js', 'un-observances-data.js', 'michelin-territories-data.js', 'michelin-data.js', 'f1-databank-data.js', 'motogp-team-seasons.js', 'hangar-variants-data.js'].forEach(f => load(f));
load('data.js', '\n;window.__EL=ELEMENTS;window.__FO=FOSSILS;');
const clip = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/[ ,;:]+\S*$/, '') + '…' : s; };
const out = { built: '2026-12-16', note: 'Copied from the Lab\u2019s own data files by qa/build-beam-crosswing.js. Each section names its room and source.' };

/* Bite-Force Lab: only measured rows (a newton value and a cited source that is not marked unverified) */
out.bite = { room: 'animals.html#bite-lab', read: W.LLL_BITE.read, rows: W.LLL_BITE.rows.filter(r => r.n > 0 && !/^Unconfirmed/i.test(r.src || '')).map(r => [r.name, r.n, r.psi || null, r.src, (r.zoo && r.zoo[0]) || r.id]) };

/* Elements: number, symbol, name, category, mass, discovered by / year */
out.el = W.__EL.map(e => [e.z, e.symbol, e.name, e.category, e.mass, e.discoveredBy || '', e.year || '']);

/* Element Mixing Bench: every element pair and element + reagent pair that the bench says reacts */
(function bench() {
  const el = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'querySelector' ? () => el() : k === 'querySelectorAll' ? () => [] : ['addEventListener', 'appendChild', 'setAttribute', 'removeChild'].includes(k) ? () => {} : k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains() { return false; } } : (k === 'style' || k === 'dataset') ? {} : undefined, set: (t, k, v) => { t[k] = v; return true; } });
  const c = { console, setTimeout() {}, setInterval() { return 0; }, clearInterval() {}, location: { search: '' }, localStorage: { getItem() { return null; }, setItem() {} }, document: { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, head: el(), body: el() } };
  c.window = c; vm.createContext(c);
  vm.runInContext(fs.readFileSync('data.js', 'utf8') + '\n;window.ELEMENTS=ELEMENTS;', c);
  ['bench-chem-data.js', 'element-hazards.js'].forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), c));
  c.LLLS = { mount: () => el(), head: () => '', esc: s => s, get() {}, set() {}, list() { return []; }, add() {}, award() {} };
  vm.runInContext(fs.readFileSync('station-bench.js', 'utf8'), c);
  const B = c.LLLBench, syms = W.__EL.map(e => e.symbol), rg = Object.keys(B.ings).filter(k => k.indexOf('rg:') === 0);
  const pairs = {}, reag = {};
  rg.forEach(k => { reag[k.slice(3)] = B.ings[k].title; });
  const put = (a, b, A, Bx) => { const r = B.brief(A, Bx); if (!r.reacts) return; pairs[a + '|' + b] = [r.eq, r.prods.join(', '), r.pl, r.hz, r.hzi, clip(r.why, 160), clip(r.hzWhy, 200), r.doc ? 'Documented: Wikipedia \u201c' + r.doc + '\u201d' : r.predicted ? 'Predicted from charge-balance rules' : ''] };
  for (let i = 0; i < syms.length; i++) for (let j = i; j < syms.length; j++) put(syms[i], syms[j], B.el(syms[i]), B.el(syms[j]));
  syms.forEach(s => rg.forEach(k => put(s, k.slice(3), B.el(s), B.ings[k])));
  out.bench = { room: 'periodic-table.html#station-bench', reagents: reag, pairs: pairs, levels: ['Safe', 'Classroom Mild', 'Corrosive', 'Toxic Gas', 'Violent Exothermic', 'Radioactive'] };
})();

/* Conditions & Diseases Encyclopedia (educational only) */
out.cond = { room: 'conditions.html', rows: W.LLL_CONDITIONS.c.map(c => [c.n, clip(c.f.synonyms, 80), c.f.specialty || '', clip(c.f.symptoms, 150), clip(c.f.onset, 60), clip(c.f.frequency, 70), c.w || '']) };

/* UN observances (Accessibility, Empathy & Cultural Appreciation Lab) */
out.un = { room: 'accessibility-lab.html', source: W.LLL_UN_OBS.source, days: W.LLL_UN_OBS.days.map(d => [d[0], d[1], d[2], clip(d[3], 150)]), moveable: W.LLL_UN_OBS.moveable.map(m => [m[0], m[1], clip(m[2], 150)]) };

/* Michelin territories (edition, three-, two-, one-star counts) and chefs */
out.mich = { room: 'michelin.html', read: W.LLL_MICH_TERR.read, source: W.LLL_MICH_TERR.source, rows: W.LLL_MICH_TERR.rows.map(r => [r[0], r[1], r[2], r[3] || 0, r[4] || 0, r[5] || 0]) };
out.chefs = (W.MICHELIN_CHEFS || []).map(c => [c.name, c.born || '', c.nationality || '', clip(c.bio, 200)]);

/* F1 (F1DB, CC BY 4.0): drivers, constructors, champions by season, and every race's podium and pole */
(function f1() {
  const D = W.LLL_F1DB, nat = k => (D.nat[k] || [k, k])[1];
  out.f1 = {
    room: 'f1.html', through: D.through, source: D.source,
    d: D.drivers.map(r => [r[1], nat(r[2]), r[3] || '', r[4] || '', r[14] || 0, r[10] || 0, r[11] || 0, r[12] || 0, r[8] || 0, r[15] || 0, r[18] || null, r[19] || null]),
    c: D.cons.map(r => [r[1], r[10] || 0, r[6] || 0, r[7] || 0, r[4] || 0]),
    s: D.seasons.map(s => [s[0], s[1], s[2], s[3], s[4], s[5]]),
    gp: Object.fromEntries(Object.entries(D.gps).map(([k, v]) => [k, v[0]])),
    r: D.races.map(r => [r[0], r[1], r[2], r[3], r[4], r[6], r[11], r[12], r[8], r[7], r[13] || ''])
  };
})();

/* MotoGP premier class 2002-2025 entry lists with each rider's season result */
(function moto() {
  const M = W.LLL_MOTOGP_SEASONS, years = {}, riders = {};
  Object.keys(M.years).sort().forEach(y => {
    const E = M.years[y].entries || [];
    E.forEach(e => {
      const r = e.res || {}; if (!e.rider) return;
      const R = riders[e.rider] || (riders[e.rider] = [0, 0, 0, 0, []]);
      R[0] += r.wins || 0; R[1] += r.pod || 0; R[2] += r.starts || 0; if (r.pos === 1 && !R[4].includes(+y)) { R[3]++; R[4].push(+y); }
      if (r.pos >= 1 && r.pos <= 3 && !(years[y] || []).some(x => x[0] === e.rider)) (years[y] || (years[y] = [])).push([e.rider, e.team, r.pts || 0, r.wins || 0, r.pos]);
    });
    if (years[y]) years[y].sort((a, b) => a[4] - b[4]);
  });
  out.moto = { room: 'motogp.html', note: clip(M.note, 260), years: years, riders: riders };
})();

/* Fossils Deep-Time Archive */
out.fossil = { room: 'fossils.html', rows: W.__FO.map(f => [f.name, f.group || '', f.period || '', f.mya || '', f.discoveredBy || '', f.year || '', f.site || '', f.id]) };

/* Hangar variants: aircraft and tank families with their variants, battleship classes with their ships */
out.hangar = { room: 'hangar.html', read: W.LLL_HANGAR_VARIANTS.read, rows: [] };
W.LLL_HANGAR_VARIANTS.groups.forEach(g => g.fam.forEach(f => {
  const F = f.f || {};
  out.hangar.rows.push([f.n, g.label, F.first || '', F.intro || '', F.built || f.built || '', F.status || '', clip(F.produced || '', 40), (f.v || []).map(v => [v.n, v.speed || '', v.range || '']).concat((f.ships || []).map(s => [s.n, s.speed || '', s.range || '', s.launched || '', s.fate || '']))]);
}));

/* three files, so a question loads only what it needs: the core index, the Mixing Bench pairs and the F1 databank */
const head = '/* T26 Beam cross-wing index, built by qa/build-beam-crosswing.js from the Lab\u2019s own data files. Do not edit by hand. */\n';
const bench = out.bench, f1 = out.f1; delete out.bench; delete out.f1;
const files = { 'beam-crosswing-data.js': 'window.LLL_BEAM_X=' + JSON.stringify(out), 'beam-crosswing-bench.js': 'window.LLL_BEAM_X_BENCH=' + JSON.stringify(bench), 'beam-crosswing-f1.js': 'window.LLL_BEAM_X_F1=' + JSON.stringify(f1) };
Object.keys(files).forEach(f => fs.writeFileSync(f, head + files[f] + ';\n'));
console.log(Object.keys(files).map(f => f + ' ' + fs.statSync(f).size + ' bytes').join(' | '));
console.log('bite', out.bite.rows.length, '| elements', out.el.length, '| bench pairs', Object.keys(bench.pairs).length, '| conditions', out.cond.rows.length, '| UN days', out.un.days.length, '| Michelin', out.mich.rows.length, '| chefs', out.chefs.length, '| F1 drivers', f1.d.length, 'races', f1.r.length, '| MotoGP riders', Object.keys(out.moto.riders).length, '| fossils', out.fossil.rows.length, '| hangar', out.hangar.rows.length);
require('./lib-beam-rag')();   // T37: beam-rag/*.json, the passages Beam retrieves (and the copy of the retrieval code in beam-server/worker.js)
