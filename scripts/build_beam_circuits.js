/* Builds beam-crosswing-circuits.js (Beam's per-circuit Formula 1 records) from F1_DATA in sports-data.js.
   Run: node scripts/build_beam_circuits.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const t = fs.readFileSync(path.join(root, 'sports-data.js'), 'utf8');
const i = t.indexOf('const F1_DATA'), j = t.indexOf('{', i);
let d = 0, k = j; for (; k < t.length; k++) { if (t[k] === '{') d++; else if (t[k] === '}') { d--; if (!d) break; } }
const F = JSON.parse(t.slice(j, k + 1));
const rows = F.circuits.map(c => {
  const gp = [...new Set(c.winners.map(w => w[1]))];
  const last = c.winners.slice().sort((a, b) => a[0] - b[0]).pop();
  return [c.id, c.fullName || c.name, c.place, c.countryName, c.races, c.first, c.last, c.topDriver, c.topTeam, gp, last ? [last[0], last[2], last[3]] : null, c.winners.length === 1];
});
const out = '/* Beam per-circuit Formula 1 records, built by scripts/build_beam_circuits.js from F1_DATA (sports-data.js, F1DB). Do not edit by hand.\n   Row: id, circuit, place, country, Grands Prix, first, last, [driver, wins], [constructor, wins], Grand Prix names, [latest year, winner, team], single race. */\n' +
  'window.LLL_BEAM_X_CIRC={"room":"f1.html","through":"2026 Abu Dhabi GP (round 23)","source":"F1DB (f1db/f1db), CC BY 4.0","c":' + JSON.stringify(rows) + '};\n';
fs.writeFileSync(path.join(root, 'beam-crosswing-circuits.js'), out);
console.log('circuits', rows.length, (out.length / 1024).toFixed(1) + ' KB');
