#!/usr/bin/env node
/* Merge every personal profile on the site into one registry: people-registry-data.js
   Sources: F1DB drivers (f1-databank-data.js), the Athlete Hall (athlete-directory-data.js, boxing), Michelin chefs, MasterChef judges,
   Nobel laureates (winners-nobel.js), Oscar nominees (DLu/oscar_data, BSD 2-Clause), In Memoriam 2026.
   usage: node qa/build-people-registry.js [oscars.csv] */
const vm = require('vm'), fs = require('fs'), path = require('path');
process.chdir(path.join(__dirname, '..'));
const ctx = { console, document: {}, navigator: {}, location: {}, addEventListener() { } }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext('var AWARD_WINNERS={}; function AWARD_WINNERS_ADD(k,v){AWARD_WINNERS[k]=(AWARD_WINNERS[k]||[]).concat(v)}', ctx);
['athlete-directory-data.js', 'boxing-data.js', 'at-the-table-high42-people.js', 'michelin-data.js', 'michelin-chef-extensions-2026-11-06.js', 'michelin-chef-extensions-2026-11-20.js', 'masterchef-data.js', 'winners-nobel.js', 'in-memoriam-data.js', 'nhl-data.js'].forEach(f => { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); } catch (e) { console.log('skip', f, e.message.slice(0, 80)); } });
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\b(jr|sr|ii|iii)\b\.?/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const slug = s => fold(s).replace(/ /g, '-');
const P = new Map();   // key -> {n, roles:[], srcs:Set}
/* Oscar nominees share names with unrelated people (a racing driver Jim Clark, a film editor Jim Clark). They are only merged with another dataset when verified here as the same person. */
const SAME = new Set(['bob dylan', 'dolly parton', 'eva marie saint', 'george bernard shaw', 'harold pinter', 'jean paul sartre', 'john steinbeck', 'kazuo ishiguro', 'marcia lucas', 'marjane satrapi', 'robert duvall', 'roger allers']);
function add(name, role, uniq) {
  if (!name || !name.trim()) return; let k = fold(name); if (!k) return;
  if (role[0] === 'oscar' && !SAME.has(k)) k += '|oscar:' + role[1];
  let p = P.get(k);
  if (!p) { p = { n: name.trim(), r: [], u: new Set() }; P.set(k, p); }
  const key = role[0] + '|' + (uniq || role[1]);
  if (p.u.has(key)) return; p.u.add(key); p.r.push(role);
}
// F1
const s = fs.readFileSync('f1-databank-data.js', 'utf8'); const F1 = JSON.parse(s.slice(s.indexOf('window.LLL_F1DB=') + 16).trim().replace(/;$/, ''));
F1.drivers.forEach(d => { if (d[9] > 0 || d[8] > 0) add(d[1], ['f1', d[0], (d[14] ? d[14] + ' title' + (d[14] > 1 ? 's' : '') + ' · ' : '') + d[10] + ' win' + (d[10] === 1 ? '' : 's') + ' · ' + d[8] + ' start' + (d[8] === 1 ? '' : 's') + (d[18] ? ' · ' + d[18] + (d[19] !== d[18] ? '–' + d[19] : '') : '')]); });
// Athlete Hall (F1 entries are the same people as F1DB: merged by name; other sports keep their personal card)
const SP = { moto: ['motogp.html', 'MotoGP / 500cc'], wrc: ['world-rally.html', 'World Rally'], tdf: ['tour-de-france.html', 'Tour de France'], nba: ['nba.html', 'NBA'], mlb: ['mlb.html', 'MLB'], nfl: ['nfl.html', 'NFL'], pl: ['premier-league.html', 'Premier League'], boxing: ['boxing-championship.html', 'World Boxing (WBC)'], f1: ['f1.html', 'Formula 1'] };
(ctx.LLL_ATHLETE_DIRECTORY || []).concat(ctx.LLL_BOXING_DIRECTORY || []).forEach(a => { if (a.sport === 'f1') return add(a.name, ['ath', 'f1|' + a.name, 'Formula 1 personal card · ' + (a.detail || '')]); add(a.name, ['ath', a.sport + '|' + a.name, (SP[a.sport] || ['', a.sport])[1] + ' · ' + [a.detail, a.stat].filter(Boolean).join(' · ')]); });
// chefs
(ctx.LLL_HIGH42_PEOPLE || []).forEach(c => add(c.name, ['chef', c.id, [c.specialty, c.born && 'born ' + c.born].filter(Boolean).join(' · ')]));
(ctx.MICHELIN_CHEFS || []).forEach(c => add(c.name, ['chef', c.id, [c.nationality, c.born].filter(Boolean).join(' · ')]));
(ctx.LLL_MASTERCHEF || []).forEach(c => add(c.name, ['mc', c.id, (c.editions || '').slice(0, 120)]));
// Nobel
const ORG = /\b(committee|organization|organisation|union|agency|office|institut|commission|fund|international|campaign|council|association|peace corps|doctors|cross|crescent|quartet|foundation|network|movement)\b/i;
const nob = {};
((ctx.AWARD_WINNERS || {}).nobel || []).forEach(cat => cat.rows.forEach(r => { const nm = r[2]; if (!nm || /no (prize|award)/i.test(nm) || ORG.test(nm)) return; (nob[nm] = nob[nm] || []).push([r[0], cat.label.replace(/^Nobel (Peace )?Prize( in)? ?/i, cat.label.includes('Peace') ? 'Peace' : '').replace(/^Sveriges.*/, 'Economic Sciences') || cat.label]); }));
Object.keys(nob).forEach(nm => add(nm, ['nobel', nm, nob[nm].map(x => x[1] + ' ' + x[0]).join(' · ')]));
// In Memoriam
(ctx.LLL_MEMORIAM_2026 || []).forEach(m => add(m.name, ['mem', m.name, [m.role, m.date && 'died ' + m.date].filter(Boolean).join(' · ')]));
// NHL record holders (T8da)
((ctx.LLL_NHL || {}).records || []).forEach(r => add(r.n, ['nhl', r.n, r.pos === 'G' ? 'NHL goaltender · ' + r.gp + ' games · ' + r.so + ' career shutouts' : 'NHL career record holder · ' + r.g + ' goals · ' + (r.a == null ? 'assists in the NHL room' : r.a + ' assists') + ' · ' + r.pts + ' points']));
// Oscars
const csvp = process.argv[2] || '/home/claude/dlu/oscar_data/oscars.csv';
const lines = fs.readFileSync(csvp, 'utf8').split(/\r?\n/); const hd = lines[0].split('\t'); const ix = n => hd.indexOf(n);
const osc = new Map();
for (let i = 1; i < lines.length; i++) {
  const c = lines[i].split('\t'); if (c.length < 8) continue;
  const ids = (c[ix('NomineeIds')] || '').split('|'), names = (c[ix('Nominees')] || '').split('|'), win = c[ix('Winner')] === 'True';
  ids.forEach((id, k) => { if (!/^nm/.test(id) || !names[k]) return; const o = osc.get(id) || { n: names[k].trim(), nm: 0, w: 0, a: 9999, b: 0 }; o.nm++; if (win) o.w++; const y = parseInt(c[ix('Year')]); o.a = Math.min(o.a, y); o.b = Math.max(o.b, y); osc.set(id, o); });
}
const nameCount = {}; osc.forEach(o => { nameCount[fold(o.n)] = (nameCount[fold(o.n)] || 0) + 1; });
osc.forEach((o, id) => { const dup = nameCount[fold(o.n)] > 1; add(o.n + (dup ? '' : ''), ['oscar', id, o.nm + ' Oscar nomination' + (o.nm === 1 ? '' : 's') + (o.w ? ' · ' + o.w + ' win' + (o.w === 1 ? '' : 's') : '') + ' · ' + o.a + (o.b !== o.a ? '–' + o.b : '')], id); });
// output: sort by name; resolve slugs
const arr = [...P.entries()].map(([k, p]) => ({ k, ...p })).sort((a, b) => a.k.localeCompare(b.k));
const homonyms = {}; arr.forEach(p => { const f = fold(p.n); homonyms[f] = (homonyms[f] || 0) + 1; });
const seen = {}; const rows = arr.map(p => { let sl = slug(p.n) || 'person'; if (homonyms[fold(p.n)] > 1 && p.r.length === 1) sl += '-' + p.r[0][0] + (p.r[0][0] === 'oscar' ? '-' + p.r[0][1] : ''); if (seen[sl]) { seen[sl]++; sl += '-' + seen[sl]; } else seen[sl] = 1; return [sl, p.n, p.r]; });
const multi = rows.filter(r => new Set(r[2].map(x => x[0] === 'ath' && r[2].some(y => y[0] === 'f1') ? 'f1' : x[0])).size > 1);
/* T24 guard: never overwrite research. A role whose summary was corrected by hand or from Wikidata/Firecrawl
   (for example the chef birthplaces and years) keeps the existing summary; roles and people that exist in the
   current file but are not generated here (element discoverers, later additions) are carried over unchanged. */
if (fs.existsSync('people-registry-data.js') && !process.env.PEOPLE_REGISTRY_RESET) {
  const g = {}; new Function('window', fs.readFileSync('people-registry-data.js', 'utf8'))(g);
  const old = new Map((g.LLL_PEOPLE || []).map(r => [r[0], r])); const have = new Map(rows.map(r => [r[0], r]));  /* by slug, so same-name people stay separate */
  let kept = 0, carried = 0;
  for (const [k, o] of old) {
    const n = have.get(k);
    if (!n) { rows.push(o); carried++; continue; }
    for (const ro of o[2]) { const i = n[2].findIndex(x => x[0] === ro[0] && String(x[1]) === String(ro[1])); if (i < 0) { n[2].push(ro); kept++; } else if (n[2][i][2] !== ro[2]) { n[2][i] = ro; kept++; } }
  }
  rows.sort((a, b) => fold(a[1]).localeCompare(fold(b[1])) || a[0].localeCompare(b[0]));
  console.log('guard: kept', kept, 'existing roles, carried', carried, 'people');
}
fs.writeFileSync('people-registry-data.js', '/* GENERATED by qa/build-people-registry.js. One entry per person, merged by name across every personal dataset on the site. Row: [slug, name, roles]; role: [kind, ref, summary]. Kinds: nhl (NHL career record holder), f1 (F1DB driver id), ath (Athlete Hall card "sport|name"), chef (chef id), mc (MasterChef judge id), nobel, mem (In Memoriam 2026), oscar (Academy Awards nominee id). Merged by exact folded name, so two different people with the identical name would share a page. */\nwindow.LLL_PEOPLE=' + JSON.stringify(rows) + ';\n');
const kinds = {}; rows.forEach(r => r[2].forEach(x => kinds[x[0]] = (kinds[x[0]] || 0) + 1));
console.log('people', rows.length, 'roles', JSON.stringify(kinds), 'multi-role people', multi.length, (fs.statSync('people-registry-data.js').size / 1024) | 0, 'KB');
console.log('same-name pages kept separate:', Object.values(homonyms).filter(n => n > 1).length);
console.log('sample merges:', multi.slice(0, 14).map(r => r[1] + ' [' + r[2].map(x => x[0]).join('+') + ']').join('; '));
