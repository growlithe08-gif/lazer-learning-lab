// Extracts venue-only facts for every historical F1 circuit from F1_DATA (sports-data.js) into f1-circuits-alltime.js (no results, no winners).
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('sports-data.js','utf8');
const ctx={window:{},console};vm.createContext(ctx);
vm.runInContext(src+';this.__D=typeof F1_DATA!=="undefined"?F1_DATA:null;',ctx);
const D=ctx.__D; if(!D||!D.circuits) throw Error('F1_DATA.circuits not found');
const rows=D.circuits.map(c=>[c.id,c.fullName||c.name,c.place||null,c.countryName||null,c.country||null,c.length==null?null:c.length,c.turns==null?null:c.turns,c.races==null?null:c.races,c.first||null,c.last||null,!!c.on2026,c.coords||null]);
fs.writeFileSync('f1-circuits-alltime.js','/* Every historical Formula 1 circuit in the site\'s F1 dataset (venue facts only; results stay in Sports). Built by qa/build-f1-circuits.js.\n   Columns: id, name, place, country, ISO code, length km, turns, Grands Prix hosted, first year, last year, on the 2026 calendar, [lat,lng]. null = Not yet sourced. */\nwindow.LLL_F1_CIRCUITS_ALLTIME='+JSON.stringify(rows)+';\n');
console.log(rows.length,'circuits; on 2026:',rows.filter(r=>r[10]).length);
