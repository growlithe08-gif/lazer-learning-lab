(()=>{'use strict';
if(typeof F1_TEAM_HISTORY==='undefined'||typeof F1_DATA==='undefined')return;
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const circuits=new Map(F1_DATA.circuits.map(c=>[c.id,c]));const teams=F1_TEAM_HISTORY.teams;
const podiums=Object.entries(teams).flatMap(([id,team])=>(team.current.pods||[]).map(r=>({year:r[0],gp:r[1],circuit:r[2],driver:r[3],position:r[4],id,team:team.current.name||id}))).sort((a,b)=>b.year-a.year||a.gp.localeCompare(b.gp));
if(podiums.some(p=>!circuits.has(p.circuit)||p.position<1||p.position>3))throw Error('Unmatched circuit or invalid F1 podium result');
const drivers=[...new Set(podiums.map(p=>p.driver))].sort((a,b)=>a.localeCompare(b));
const teamselect=$('f1-results-team'),circuitselect=$('f1-results-circuit'),driverselect=$('f1-results-driver');
for(const [id,t] of Object.entries(teams))teamselect.insertAdjacentHTML('beforeend',`<option value="${esc(id)}">${esc(t.current.name||id)}</option>`);
for(const c of [...circuits.values()].filter(c=>podiums.some(p=>p.circuit===c.id)).sort((a,b)=>a.fullName.localeCompare(b.fullName)))circuitselect.insertAdjacentHTML('beforeend',`<option value="${esc(c.id)}">${esc(c.fullName)} · ${esc(c.place)}</option>`);
driverselect.innerHTML='<option value="all">All drivers</option>'+drivers.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
const involved=new Set(podiums.map(p=>p.circuit)),wins=podiums.filter(p=>p.position===1).length;
$('f1-results-stats').innerHTML=`<div><strong>${podiums.length.toLocaleString()}</strong><small>recorded driver podiums</small></div><div><strong>${wins.toLocaleString()}</strong><small>individual wins</small></div><div><strong>${involved.size}</strong><small>linked circuits</small></div><div><strong>${Object.keys(teams).length}</strong><small>current constructor identities</small></div>`;
let visible=60;function matched(){const t=teamselect.value,c=circuitselect.value,d=driverselect.value,place=$('f1-results-place').value,term=$('f1-results-search').value.trim().lllFold();return podiums.filter(p=>(t==='all'||p.id===t)&&(c==='all'||p.circuit===c)&&(d==='all'||p.driver===d)&&(place==='all'||String(p.position)===place)&&(!term||[p.year,p.gp,p.driver,p.team,circuits.get(p.circuit).fullName].some(x=>String(x).lllFold().includes(term))))}
function draw(){const found=matched(),nwin=found.filter(p=>p.position===1).length;$('f1-results-status').textContent=`Showing ${Math.min(visible,found.length)} of ${found.length} matching driver finishes.`;
$('f1-results-summary').innerHTML=`<div><strong>${nwin}</strong><small>race wins in selection</small></div><div><strong>${found.length}</strong><small>individual podium results</small></div><div><strong>${new Set(found.map(p=>p.driver)).size}</strong><small>named drivers</small></div><div><strong>${new Set(found.map(p=>p.circuit)).size}</strong><small>circuits represented</small></div>`;
$('f1-results-rows').innerHTML=found.slice(0,visible).map(p=>{const c=circuits.get(p.circuit);return `<tr><th scope="row">${p.year}</th><td>${esc(p.gp)}</td><td><a href="sports.html?circuit=${encodeURIComponent(c.id)}#f1" title="Open ${esc(c.fullName)} historical dossier">${esc(c.fullName)}</a></td><td><a class="f1-driver-entry" href="f1.html?driver=${encodeURIComponent(p.driver)}#f1-career-archive" title="Open ${esc(p.driver)} career record">${esc(p.driver)} ↗</a></td><td><a href="f1.html?amp;team=${encodeURIComponent(p.id)}" title="Open ${esc(p.team)} team dossier">${esc(p.team)} ↗</a></td><td>${p.position===1?'1st · Win':p.position===2?'2nd':'3rd'}</td></tr>`}).join('')||'<tr><td colspan="6">No results match these filters. Try clearing one.</td></tr>';$('f1-results-more').hidden=found.length<=visible}
for(const el of [teamselect,circuitselect,driverselect,$('f1-results-place'),$('f1-results-search')])el.addEventListener(el.id==='f1-results-search'?'input':'change',()=>{visible=60;draw()});$('f1-results-more').addEventListener('click',()=>{visible+=80;draw()});$('f1-results-reset').addEventListener('click',()=>{for(const el of [teamselect,circuitselect,driverselect,$('f1-results-place')])el.value='all';$('f1-results-search').value='';visible=60;draw()});
const csv=x=>'"'+String(x).replace(/"/g,'""')+'"';$('f1-results-export').addEventListener('click',()=>{const content=['Year,Grand Prix,Circuit,Driver,Constructor identity,Position',...matched().map(p=>[p.year,p.gp,circuits.get(p.circuit).fullName,p.driver,p.team,p.position].map(csv).join(','))].join('\r\n');const u=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='lll-f1-constructor-driver-circuit-podiums.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
const query=new URLSearchParams(location.search);if(teams[query.get('team')])teamselect.value=query.get('team');if(circuits.has(query.get('circuit')))circuitselect.value=query.get('circuit');draw();
// Career records are a separate frozen F1DB snapshot. Their date is not inferred from current teams.
const archive=typeof F1_DRIVERS!=='undefined'&&F1_DRIVERS&&F1_DRIVERS.drivers||{};
const careerNames=Object.keys(archive).sort((a,b)=>a.localeCompare(b));
const careerSelect=$('f1-career-driver'),careerFind=$('f1-career-find'),careerDetail=$('f1-career-detail'),careerEmpty=$('f1-career-empty');
const careerEsc=esc;
function pickNames(){
 const term=careerFind.value.trim().lllFold(); const filtered=careerNames.filter(n=>n.lllFold().includes(term));
 const selected=careerSelect.value;
 careerSelect.innerHTML='<option value="">Choose a driver ('+filtered.length+' matches)</option>'+filtered.map(n=>`<option value="${careerEsc(n)}">${careerEsc(n)}</option>`).join('');
 careerSelect.value=filtered.includes(selected)?selected:'';
}
function careerHref(name){return 'f1.html?athlete='+encodeURIComponent(name)+'#f1';}
function circuitHref(c){return 'sports.html?circuit='+encodeURIComponent(c.id)+'#f1';}
function raceCircuit(year,gp){return window.F1_RESULT_LINKS?window.F1_RESULT_LINKS.eventCircuit(year,gp):null;}
function careerDraw(name,scroll=false){
 const d=archive[name];
 if(!d){careerDetail.hidden=true;careerEmpty.hidden=false;return;}
 careerEmpty.hidden=true;careerDetail.hidden=false;
 const ps=d.pods||[],qs=(typeof F1_POLES!=='undefined'&&F1_POLES[name])||[];
 const map=new Map();for(const p of ps){const c=raceCircuit(p[0],p[1]);const k=c?'c:'+c.id:'g:'+p[1];if(!map.has(k))map.set(k,{c,gp:p[1],wins:0,podiums:0,years:[]});const v=map.get(k);v.podiums++;if(p[2]===1)v.wins++;v.years.push(p[0]);}
 const tracks=[...map.values()].sort((a,b)=>b.wins-a.wins||b.podiums-a.podiums||a.gp.localeCompare(b.gp));
 const metrics=[['Race starts',d.starts],['Victories',d.wins],['Podium finishes',d.podiums],['Pole positions',d.poles],['Fastest laps',d.fl],['World titles',(d.titles||[]).length]];
 const rowLink=(p,kind)=>{const c=raceCircuit(p[0],p[1]);const gp=c?`<a href="${circuitHref(c)}">${careerEsc(p[1])} ↗</a>`:careerEsc(p[1]);return `<tr><th scope="row">${p[0]}</th><td>${gp}</td><td>${kind==='pole'?'Pole':(['','Win','Second','Third'][p[2]]||'Podium')}</td><td>${careerEsc(p[kind==='pole'?3:3]||'')}</td></tr>`;};
 const tabs=tracks.length?`<div class="f1-career-track-grid">${tracks.map(t=>`<article class="f1-career-track"><h4>${t.c?`<a href="${circuitHref(t.c)}">${careerEsc(t.c.fullName)} ↗</a>`:careerEsc(t.gp)}</h4><p><strong>${t.wins}</strong> wins · <strong>${t.podiums}</strong> podiums</p><small>Years: ${careerEsc([...new Set(t.years)].sort((a,b)=>a-b).join(', '))}</small>${t.c?'':'<small class="f1-career-unmapped">Track identity not confirmed for these records</small>'}</article>`).join('')}</div>`:'<p>No podium finish is recorded for this driver.</p>';
 careerDetail.innerHTML=`<header class="f1-career-head"><div><p class="eyebrow">HISTORICAL DRIVER FIELD NOTE · ${careerEsc(F1_DRIVERS.through.join(' · '))}</p><h3>${careerEsc(name)}</h3><p>${careerEsc(d.natName||'Nationality not indexed')} · First listed race: ${careerEsc(d.first||'Unknown')} · Last listed race: ${careerEsc(d.last||'Unknown')}</p></div><a class="f1-career-primary-link" href="${careerHref(name)}">Open full driver Field Note ↗</a></header>
 <div class="f1-career-metrics">${metrics.map(([k,v])=>`<div><strong>${Number(v||0).toLocaleString()}</strong><span>${careerEsc(k)}</span></div>`).join('')}</div>
 <p class="f1-career-scope">These career totals include all constructor identities in the archived driver record. They are not the same as a single team's results.</p>
 <h4>Teams throughout the recorded career</h4><div class="f1-career-teams">${(d.teams||[]).map(t=>`<span>${careerEsc(t[0])} <small>(${t[1]}${t[1]===t[2]?'':'–'+t[2]})</small></span>`).join('')||'<span>Team chronology not indexed</span>'}</div>
 <h4>Circuits with recorded podium finishes (${tracks.length})</h4>${tabs}
 <details class="f1-career-race-list"><summary>View all ${ps.length} podium finishes by year</summary><div class="table-scroll" tabindex="0"><table><thead><tr><th>Season</th><th>Grand Prix</th><th>Finish</th><th>Constructor</th></tr></thead><tbody>${ps.slice().reverse().map(p=>rowLink(p,'podium')).join('')}</tbody></table></div></details>
 <details class="f1-career-race-list"><summary>View ${qs.length} recorded pole positions by year</summary>${qs.length?`<div class="table-scroll" tabindex="0"><table><thead><tr><th>Season</th><th>Grand Prix</th><th>Result</th><th>Constructor</th></tr></thead><tbody>${qs.slice().reverse().map(p=>rowLink(p,'pole')).join('')}</tbody></table></div>`:'<p>None indexed.</p>'}</details>
 <p class="f1-career-scope">Source: F1DB v2026.17.0, CC BY 4.0 · through the 2026 Singapore Grand Prix. Events without a unique circuit match remain unlinked rather than being guessed. Open the full Field Note for additional results and the historical car-number chronology.</p>`;
 if(scroll)careerDetail.scrollIntoView({block:'nearest',behavior:'smooth'});
}
careerFind.addEventListener('input',pickNames);
careerSelect.addEventListener('change',()=>careerDraw(careerSelect.value));
$('f1-career-clear').addEventListener('click',()=>{careerFind.value='';pickNames();careerSelect.value='';careerDraw('');careerSelect.focus();});
pickNames();const careerQuery=query.get('driver');
if(careerQuery&&archive[careerQuery]){careerSelect.value=careerQuery;careerDraw(careerQuery);}
window.LLL_F1_CAREER_READY={drivers:careerNames.length,through:F1_DRIVERS?.through||[],source:'F1DB v2026.17.0'};
window.LLL_F1_CIRCUIT_RESULTS_READY={podiums:podiums.length,wins,circuits:involved.size,teamCount:Object.keys(teams).length};
})();
