/* World Boxing Championship room: renders the 18 WBC divisions from boxing-data.js (source-dated, nothing invented). */
(()=>{'use strict';
const B=window.LLL_BOXING;if(!B)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const D=B.divisions,P=B.boxers;
const holders=d=>Object.values(P).filter(p=>p.div===d.key);
const champ=d=>d.champ?P[d.champ]:null;
const chips=(names,cls)=>names.map(n=>P[n]?`<button type="button" class="bx-name ${cls||''}" data-boxer="${esc(n)}">${esc(n)}</button>`:`<span class="bx-name plain">${esc(n)}</span>`).join(' ');
function limitText(d,unit){
 if(unit==='lb')return `<strong>${esc(d.limit)}</strong>`;
 if(unit==='kg')return `<strong>${esc(d.kgText)}</strong>`;
 return `<strong>${esc(d.limit)}</strong><span>${esc(d.kgText)}</span>`;
}
function card(d,unit){
 const c=champ(d),inter=(d.interim||[]),rec=(d.recess||[]);
 const pct=d.lb==null?100:Math.round((d.lb-105)/(224-105)*92)+8;
 return `<article class="bx-div" id="div-${esc(d.key)}" data-key="${esc(d.key)}"><header><span class="bx-no">${String(d.n).padStart(2,'0')}</span><div><h3>${esc(d.name)}</h3>${d.aka?`<small>${esc(d.aka)}</small>`:''}</div><div class="bx-limit">${limitText(d,unit)}</div></header>
 <div class="bx-scale" aria-hidden="true"><i style="width:${pct}%"></i></div>
 <p class="bx-label">WBC champion</p>
 ${c?`<p class="bx-champ"><button type="button" class="bx-name champ" data-boxer="${esc(c.name)}">${esc(c.name)}</button>${c.country?` <span class="bx-nat">${esc(c.country)}</span>`:''}</p><p class="bx-since">${esc(c.since)}</p>`
    :`<p class="bx-champ vacant"><strong>Vacant</strong></p><p class="bx-since">${esc(d.vacantNote||'No champion listed.')}</p>`}
 ${d.conflict?`<p class="bx-warn">⚠ ${esc(d.conflict)}</p>`:''}
 ${d.histNote?`<p class="bx-warn">ℹ ${esc(d.histNote)}</p>`:''}
 ${inter.length?`<p class="bx-label">Interim</p><p>${chips(inter,'interim')}</p>`:''}
 ${rec.length?`<p class="bx-label">In recess</p><p>${chips(rec,'recess')}</p>`:''}
 ${d.previous&&!c?`<p class="bx-label">Previous holder</p><p>${P[d.previous]?chips([d.previous]):esc(d.previous)}</p>`:''}
 ${d.previous&&c&&d.previous!==c.name?`<p class="bx-label">Preceded by</p><p>${esc(d.previous)}</p>`:''}
</article>`;
}
function status(d){return {champion:!!d.champ,vacant:!d.champ,interim:!!(d.interim&&d.interim.length)}}
function paint(){
 const q=norm($('bx-search').value.trim()),st=$('bx-status').value,unit=$('bx-unit').value;
 const rows=D.filter(d=>{
  if(st!=='all'&&!status(d)[st])return false;
  if(!q)return true;
  const hay=norm([d.name,d.aka,d.limit,d.kgText].concat(holders(d).map(p=>p.name+' '+p.country)).concat(d.notable||[]).join(' '));
  return hay.includes(q);
 });
 $('bx-grid').innerHTML=rows.map(d=>card(d,unit)).join('')||'<p class="bx-empty">No division matches that search.</p>';
 $('bx-status-line').textContent=`Showing ${rows.length} of ${D.length} divisions.`;
}
function stats(){
 const champs=D.filter(d=>d.champ).length,vac=D.length-champs,inter=D.reduce((n,d)=>n+(d.interim||[]).length,0);
 $('bx-stats').innerHTML=`<div><strong>${D.length}</strong><small>divisions</small></div><div><strong>105 → ∞</strong><small>lb weight range</small></div><div><strong>${champs}</strong><small>champions listed</small></div><div><strong>${vac}</strong><small>vacant</small></div><div><strong>${inter}</strong><small>interim holders</small></div><div><strong>${Object.keys(P).length}</strong><small>boxer profiles</small></div>`;
 $('bx-snapshot').textContent=B.snapshot+' Source-dated: '+B.asOf+'.';
 $('bx-former').innerHTML=D.map(d=>`<div><h3>${esc(d.name)} <small>${esc(d.limit)}</small></h3><p>${(d.notable||[]).map(esc).join(' · ')||'—'}</p></div>`).join('');
 $('bx-sources').innerHTML=Object.values(B.sources).map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a></li>`).join('');
}
/* athlete-card style profile */
let last=null;
function portrait(name){
 const file='boxing-'+B.slug(name)+'.jpg';
 return `<div class="ath-portrait" data-photo="${esc(file)}"><img src="${esc(file)}" alt="Portrait of ${esc(name)}" loading="lazy" onerror="this.closest('.ath-portrait').classList.add('missing');this.remove()"><span class="ath-ph" aria-hidden="true">🥊</span></div>`;
}
function open(name){
 const sec=window.LLL_BOXING_PROFILES.find('boxing',name);if(!sec)return;
 last=document.activeElement;
 const nat=sec.head.nation;
 $('bx-body').innerHTML=`<div class="ath-head">${portrait(name)}<div class="ath-tile"><span class="ath-tile-big">${sec.head.tile}</span><small>${esc(sec.head.tileLabel)}</small></div><div class="ath-title"><h3 id="ath-title" class="ath-name">${esc(sec.head.name)} <span class="ath-tag">🥊 World Boxing (WBC)</span></h3><p class="ath-sub">${esc(sec.head.sub)}</p>${nat?`<p class="ath-nation">${esc(nat)}</p>`:''}</div><div class="ath-count"><strong>${esc(sec.count[0])}</strong><span>${esc(sec.count[1])}</span></div></div>
 <h4 class="ath-h">Personal details</h4><dl class="ath-facts">${sec.facts.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>${sec.html}`;
 const m=$('bx-modal');m.hidden=false;document.body.classList.add('bx-open');m.querySelector('.bx-card').focus();
 history.replaceState(null,'','?boxer='+encodeURIComponent(name)+location.hash);
}
function close(){const m=$('bx-modal');m.hidden=true;document.body.classList.remove('bx-open');history.replaceState(null,'',location.pathname+location.hash);if(last&&last.focus)last.focus()}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-boxer]');if(b){e.preventDefault();open(b.dataset.boxer);return}
 if(e.target.id==='bx-close'||e.target.id==='bx-modal')close();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('bx-modal').hidden)close()});
['bx-search','bx-status','bx-unit'].forEach(id=>$(id).addEventListener('input',paint));
/* champions by year */
const HIST=B.history||{};
function heldIn(key,year){return (HIST[key]||[]).filter(r=>r.start<=year&&(r.end==null||r.end>=year))}
function nameBtn(n){return P[n]?`<button type="button" class="bx-name" data-boxer="${esc(n)}">${esc(n)}</button>`:esc(n)}
function yearPaint(){
 const y=$('yr-year').value,dv=$('yr-div').value,out=$('yr-out');
 if(y==='all'){
  const list=D.filter(d=>dv==='all'||d.key===dv);
  out.innerHTML=list.map(d=>`<article class="bx-yearcard"><h3>${esc(d.name)} <small>${esc(d.limit)}</small></h3><ol class="bx-reigns">${(HIST[d.key]||[]).map(r=>`<li><span class="bx-ry">${r.start===r.end?r.start:r.start+'–'+(r.end==null?'present':r.end)}</span> ${nameBtn(r.name)}${r.n>1?` <small>reign ${r.n}</small>`:''}${r.def!=null&&r.def>0?` <small>${r.def} def.</small>`:''}</li>`).join('')||'<li>No reigns listed.</li>'}</ol></article>`).join('');
  $('yr-line').textContent=`${list.reduce((n,d)=>n+(HIST[d.key]||[]).length,0)} reigns shown.`;
 }else{
  const yr=+y,rows=D.filter(d=>dv==='all'||d.key===dv).map(d=>({d,h:heldIn(d.key,yr)}));
  out.innerHTML=`<div class="bx-yeartable">${rows.map(({d,h})=>`<div class="bx-yearrow"><span class="bx-yd">${esc(d.name)}<small>${esc(d.limit)}</small></span><span class="bx-yh">${h.length?h.map(r=>nameBtn(r.name)+(r.start===r.end&&r.start===yr?' <small>short reign</small>':r.start===yr?' <small>won it</small>':r.end===yr?' <small>lost / left it</small>':'')).join('<br>'):'<span class="bx-empty">Division not yet contested, or no WBC champion this year.</span>'}</span></div>`).join('')}</div>`;
  $('yr-line').textContent=`Champions in ${yr}: ${rows.reduce((n,r)=>n+r.h.length,0)} holders across ${rows.filter(r=>r.h.length).length} divisions.`;
 }
}
function yearInit(){
 if(!$('yr-year')||!Object.keys(HIST).length)return;
 const ys=[];for(let y=new Date().getFullYear();y>=1963;y--)ys.push(y);
 $('yr-year').innerHTML='<option value="all">All years (full lineage)</option>'+ys.map(y=>`<option value="${y}">${y}</option>`).join('');
 $('yr-div').innerHTML='<option value="all">All 18 divisions</option>'+D.map(d=>`<option value="${esc(d.key)}">${esc(d.name)} (${esc(d.limit)})</option>`).join('');
 const q=new URLSearchParams(location.search);if(q.get('div')&&D.some(d=>d.key===q.get('div')))$('yr-div').value=q.get('div');
 $('yr-year').value=q.get('div')?'all':String(ys[0]);
 ['yr-year','yr-div'].forEach(id=>$(id).addEventListener('input',yearPaint));yearPaint();
}

stats();paint();yearInit();
const q=new URLSearchParams(location.search).get('boxer');if(q&&P[q])open(q);
if(location.hash.startsWith('#div-')){const el=document.getElementById(location.hash.slice(1));if(el){el.classList.add('flash');el.scrollIntoView({block:'center'})}}
})();
