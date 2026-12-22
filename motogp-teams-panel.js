/* MotoGP teams: current riders and former world champions on the same make (from the premier-class champions register).
   Wins, podiums and points on the make come from LLL_MOTOGP_SEASONS (2002-2025, Wikipedia Riders' standings, read 15 Dec 2026).
   500cc seasons before 2002 are not in that archive, so riders whose make seasons are all pre-2002 say "Not in the 2002–2025 table". */
(()=>{'use strict';
const teams=window.LLL_MOTOGP_TEAMS_2026,CH=(typeof MOTOGP_CHAMPIONS!=='undefined'?MOTOGP_CHAMPIONS:null),host=document.getElementById('moto-teams-host');
if(!teams||!CH||!host)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titlesOn=make=>{const m={};CH.filter(r=>r.bike===make).forEach(r=>{(m[r.rider]=m[r.rider]||[]).push(r.year)});return Object.entries(m).map(([rider,years])=>({rider,years})).sort((a,b)=>b.years.length-a.years.length||a.years[0]-b.years[0])};
const make=t=>t.manufacturer;
const SE=window.LLL_MOTOGP_SEASONS;
function onMake(rider,mk){if(!SE)return null;let w=0,p=0,pts=0,n=0;Object.keys(SE.years).forEach(y=>{const es=SE.years[y].entries.filter(e=>e.rider===rider);const on=es.filter(e=>e.make===mk&&e.res);if(!on.length)return;n++;on.forEach(e=>{w+=e.res.wins;p+=e.res.pod});if(es.every(e=>e.make===mk))pts+=on[0].res.pts});return n?{w,p,pts,n}:null}
const cellOn=(rider,mk)=>{const r=onMake(rider,mk);return r?`${r.w} · ${r.p} · ${r.pts} <small>(${r.n} season${r.n>1?'s':''}, 2002–2025)</small>`:'Not in the 2002–2025 table <small>(500cc years before 2002)</small>'};
const makes=[...new Set(teams.map(make))];
host.innerHTML=`<div class="mt-filter"><label for="mt-make">Show manufacturer <select id="mt-make"><option value="all">All five</option>${makes.map(m=>`<option>${esc(m)}</option>`).join('')}</select></label></div><div id="mt-grid" class="mt-grid"></div>`;
function paint(){
 const f=document.getElementById('mt-make').value;
 document.getElementById('mt-grid').innerHTML=teams.filter(t=>f==='all'||make(t)===f).map(t=>{
  const titles=titlesOn(make(t)),cur=t.riders.map(r=>r.name);
  return `<article class="mt-card"><h3>${esc(t.name)}</h3><p class="mt-sub">${esc(make(t))} · ${esc(t.season)} season</p>
   <h4>Current riders</h4><ul class="mt-riders">${t.riders.map(r=>`<li><strong>#${esc(r.number)}</strong> ${esc(r.name)}</li>`).join('')}</ul>
   <h4>Former world champions on ${esc(make(t))}</h4>
   ${titles.length?`<div class="mt-scroll"><table class="mt-table"><thead><tr><th>Rider</th><th>Titles</th><th>Title years</th><th>Wins · podiums · points on this make</th></tr></thead><tbody>${titles.map(x=>`<tr><td>${esc(x.rider)}${cur.includes(x.rider)?' <small>(current)</small>':''}</td><td>${x.years.length}</td><td>${x.years.join(', ')}</td><td>${cellOn(x.rider,make(t))}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mt-none">No premier-class world title on this make in the register.</p>'}
  </article>`}).join('');
}
document.getElementById('mt-make').addEventListener('input',paint);paint();
})();
