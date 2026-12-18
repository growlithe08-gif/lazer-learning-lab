#!/usr/bin/env node
/* T20: add Periodic Table discoverers to the People Registry as role kind "elem".
   Reads qa/element-discoverers.json (individual people named in each element's discoveredBy text in data.js)
   and updates people-registry-data.js in place. Safe to run again: old "elem" roles are removed first.
   A discoverer already in the registry (for example a Nobel laureate) gains the role on the same page. */
const fs = require('fs'), vm = require('vm'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const J = JSON.parse(fs.readFileSync('qa/element-discoverers.json', 'utf8'));
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('people-registry-data.js', 'utf8'), ctx);
const head = fs.readFileSync('people-registry-data.js', 'utf8').split('\n')[0];
let R = ctx.window.LLL_PEOPLE;
const src = fs.readFileSync('data.js', 'utf8'); const i = src.indexOf('const ELEMENTS = ['); let d = 0, k = src.indexOf('[', i), e;
for (let j = k; j < src.length; j++) { if (src[j] === '[') d++; else if (src[j] === ']') { d--; if (!d) { e = j; break; } } }
const E = vm.runInNewContext('(' + src.slice(k, e + 1) + ')');
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\b(jr|sr|ii|iii)\b\.?/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const slug = s => fold(s).replace(/ /g, '-');
// remove earlier elem roles and rows that only existed for them
R = R.map(r => [r[0], r[1], r[2].filter(x => x[0] !== 'elem')]).filter(r => r[2].length);
const byName = {}; R.forEach(r => { (byName[fold(r[1])] = byName[fold(r[1])] || []).push(r); });
const per = {};
E.forEach(el => (J.elements[el.z] || []).forEach(n => { (per[n] = per[n] || []).push(el); }));
const slugs = {}; let added = 0, merged = 0;
const used = new Set(R.map(r => r[0]));
Object.keys(per).sort().forEach(n => {
  const els = per[n].sort((a, b) => a.z - b.z);
  const summary = 'Named in the discovery of ' + els.map(x => x.name + ' (' + x.year + ')').join(', ');
  const role = ['elem', els.map(x => x.symbol).join(','), summary];
  const hit = (byName[fold(n)] || []).filter(r => !r[2].every(x => x[0] === 'oscar'));   // never merge with an Oscar-only homonym
  if (hit.length === 1) { hit[0][2].push(role); slugs[hit[0][0]] = n; merged++; return; }
  let s = slug(n); if (used.has(s)) s += '-chemistry'; let c = 2; while (used.has(s)) s = slug(n) + '-' + c++;
  used.add(s); R.push([s, n, [role]]); slugs[s] = n; added++;
});
R.sort((a, b) => fold(a[1]).localeCompare(fold(b[1])));
const newHead = head.includes('elem (') ? head : head.replace('oscar (Academy Awards nominee id).', 'oscar (Academy Awards nominee id), elem (Periodic Table discoverer: element symbols, added by qa/add-element-discoverers.js).');
fs.writeFileSync('people-registry-data.js', newHead + '\nwindow.LLL_PEOPLE=' + JSON.stringify(R) + ';\n');
J.slugs = slugs; fs.writeFileSync('qa/element-discoverers.json', JSON.stringify(J, null, 1));
console.log('discoverers', Object.keys(per).length, 'merged into existing pages', merged, 'new pages', added, 'registry', R.length);
