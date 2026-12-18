/* Progress 84 — F1 results cross-reference between team, driver, and circuit dossiers.
   Data is derived from F1DB's driver podium event rows (via f1-drivers.js)
   and the website's circuit race-winner chronology (F1_DATA.circuits).
   Historical constructor/predecessor identities are never silently merged.
   Through the existing 2026 Singapore GP database snapshot; not live. */
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
const teamIdentities={
  'mclaren':{current:['McLaren'],former:[]},
  'mercedes':{current:['Mercedes'],former:[]},
  'red-bull':{current:['Red Bull'],former:[]},
  'ferrari':{current:['Ferrari'],former:[]},
  'williams':{current:['Williams'],former:['Frank Williams Racing Cars']},
  'racing-bulls':{current:['Racing Bulls'],former:['RB','AlphaTauri','Toro Rosso']},
  'aston-martin':{current:['Aston Martin'],former:['Racing Point','Force India','Spyker','Midland','Jordan']},
  'haas':{current:['Haas'],former:[]},
  'audi':{current:['Audi'],former:['Kick Sauber','Sauber','BMW Sauber']},
  'alpine':{current:['Alpine'],former:['Renault','Benetton','Toleman']},
  'cadillac':{current:['Cadillac'],former:[]}
};
let index=null,cacheCircuits=null;
function circuits(){return typeof F1_DATA!=='undefined'&&F1_DATA&&Array.isArray(F1_DATA.circuits)?F1_DATA.circuits:[]}
function raceIndex(){
 const current=circuits();if(index && cacheCircuits===current)return index;
 cacheCircuits=current;index=new Map();
 for(const circuit of current)for(const race of circuit.winners||[]){
  const k=String(race[0])+'|'+norm(race[1]);
  if(!index.has(k))index.set(k,[]);
  if(!index.get(k).some(c=>c.id===circuit.id))index.get(k).push(circuit);
 }
 return index;
}
function eventCircuit(year,event){
 const matches=raceIndex().get(String(year)+'|'+norm(event))||[];
 return matches.length===1?matches[0]:null;  // ambiguous races must NOT link to a guessed circuit
}
function eventLink(year,event){
 const c=eventCircuit(year,event),label=esc(event);
 return c?`<a class="f1-race-link" href="sports.html?circuit=${encodeURIComponent(c.id)}#f1" title="${esc(c.fullName)} · ${esc(year)}">${label}</a>`:`<span title="Circuit mapping not confirmed">${label}</span>`;
}
function driverEntries(){
 const data=typeof F1_DRIVERS!=='undefined'&&F1_DRIVERS&&F1_DRIVERS.drivers;
 return data?Object.entries(data):[];
}
function teamEntries(names){
 const wanted=new Set(names.map(norm));
 const rows=[];
 for(const [driver,d] of driverEntries()){
  for(const p of d.pods||[])if(wanted.has(norm(p[3])))rows.push({driver,year:p[0],race:p[1],position:p[2],team:p[3]});
 }
 rows.sort((a,b)=>a.year-b.year||a.race.localeCompare(b.race)||a.position-b.position);
 return rows;
}
function driverSummary(rows){
 const byDriver=new Map();for(const r of rows){
  if(!byDriver.has(r.driver))byDriver.set(r.driver,{name:r.driver,wins:0,podiums:0,rows:[]});
  const entry=byDriver.get(r.driver);if(r.position===1)entry.wins++;entry.podiums++;entry.rows.push(r);
 }
 return [...byDriver.values()].sort((a,b)=>b.wins-a.wins||b.podiums-a.podiums||a.name.localeCompare(b.name));
}
function resultRows(rows){
 return `<div class="f1-driver-table sport-table-wrap"><table class="sport-table mini"><thead><tr><th>Season</th><th>Grand Prix / circuit</th><th>Finish</th><th>Team recorded</th></tr></thead><tbody>${rows.slice().reverse().map(r=>`<tr><td>${esc(r.year)}</td><td>${eventLink(r.year,r.race)}</td><td>${r.position===1?'🥇 1st':r.position===2?'🥈 2nd':'🥉 3rd'}</td><td>${esc(r.team)}</td></tr>`).join('')}</tbody></table></div>`;
}
function groupHTML(names,heading,athLink,open){
 const rows=teamEntries(names),wins=rows.filter(r=>r.position===1);
 if(!rows.length)return `<h5>${esc(heading)}</h5><p>No podium finishes recorded under ${esc(names.join(', '))} in the F1DB event archive.</p>`;
 const groups=driverSummary(rows);
 return `<h5>${esc(heading)} — ${wins.length} wins · ${rows.length} driver podium finishes</h5>
 <p class="f1-stat-provenance">These are individual finishing positions, including both drivers if both reached the podium at the same Grand Prix. The team-summary podium total above may count race appearances differently.</p>
 <div class="f1-driver-result-grid">${groups.map(g=>`<article class="f1-driver-result-card"><h5>${athLink('f1',g.name,'')}</h5><p><strong>${g.wins}</strong> wins · <strong>${g.podiums}</strong> podium finishes</p><details class="f1-driver-breakdown"${open&&g.rows.length<=6?' open':''}><summary>Tracks and results (${g.rows.length})</summary>${resultRows(g.rows)}</details></article>`).join('')}</div>`;
}
function teamResults(t,athLink){
 if(!driverEntries().length)return '<p>The race-by-race driver archive could not be loaded. The team-summary figures are still shown above.</p>';
 const ids=teamIdentities[t.id]||{current:[t.name],former:[]};
 const current=teamEntries(ids.current),wins=current.filter(r=>r.position===1);
 let out=`<p class="f1-stat-provenance"><strong>How to read the figures:</strong> the ${esc(t.wins)} wins and ${esc(t.podiums)} podiums above are from the dated official team-summary snapshot. Below, F1DB attributes each recorded top-three finish to a named driver and constructor identity. Some team-summary numbers cover a different lineage or use a different counting method; the two totals must not be treated as interchangeable.</p>`;
 out+=groupHTML(ids.current,`Results recorded as ${ids.current.join(' / ')}`,athLink,true);
 if(ids.former.length)out+=`<details class="f1-driver-breakdown"><summary>Earlier team identities — view separately</summary><p>These historic names are displayed separately for context. They are <strong>not</strong> added to the current-name total above.</p>${ids.former.map(name=>groupHTML([name],name,athLink,false)).join('')}</details>`;
 return out;
}
function driverCircuits(name,d){
 if(!d||!d.pods||!d.pods.length)return '';
 const groups=new Map();
 for(const p of d.pods){const c=eventCircuit(p[0],p[1]);const key=c?'c:'+c.id:'g:'+norm(p[1]);
  if(!groups.has(key))groups.set(key,{c,race:p[1],wins:0,podiums:0,events:[]});
  const g=groups.get(key);g.podiums++;if(p[2]===1)g.wins++;g.events.push(p);
 }
 const all=[...groups.values()].sort((a,b)=>b.wins-a.wins||b.podiums-a.podiums||a.race.localeCompare(b.race));
 return `<h4 class="ath-h">Circuits where ${esc(name)} finished on the podium</h4><p>Select any linked circuit to open its full Grand Prix history and track card. The table in the Results section also links each individual podium finish.</p>
 <div class="f1-driver-result-grid">${all.map(g=>{
 const title=g.c?`<a class="f1-race-link" href="sports.html?circuit=${encodeURIComponent(g.c.id)}#f1">${esc(g.c.fullName)}</a>`:esc(g.race);
 return `<div class="f1-driver-result-card"><h5>${title}</h5><p>${g.wins?`<strong>${g.wins}</strong> ${g.wins===1?'win':'wins'} · `:''}<strong>${g.podiums}</strong> ${g.podiums===1?'podium':'podiums'}</p><small>${esc(g.events.map(p=>p[0]).join(' · '))}</small></div>`;
 }).join('')}</div>`;
}
window.F1_RESULT_LINKS={eventCircuit,eventLink,teamResults,driverCircuits,teamIdentities};
})();
