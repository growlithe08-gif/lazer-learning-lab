/* Builds a profile for every WBC champion in wbc-history-data.js and merges them into LLL_BOXING.
   Load after boxing-data.js and wbc-history-data.js. Nothing here is invented: reign years and title defences come from the
   history list; nationality, record, reach and stance stay "Not in the WBC source" unless boxing-data.js already carries them. */
(()=>{'use strict';
const B=window.LLL_BOXING,H=window.LLL_WBC_HISTORY;if(!B||!H||B.history)return;
const ALIAS={"Christian M'billi":'Christian Mbilli'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
B.sources.wikiHist={label:H.source.label,url:H.source.url};
const hist={},reigns={};
B.divisions.forEach(d=>{
 const rows=(H.rows[d.key]||'').split('\n').filter(Boolean).map(l=>{const p=l.split('|');return{div:d.key,name:ALIAS[p[0]]||p[0],start:+p[1],end:p[2]==='-'?null:+p[2],def:p[3]===''||p[3]==null?null:+p[3]}});
 const seen={};rows.forEach(r=>{seen[r.name]=(seen[r.name]||0)+1;r.n=seen[r.name];(reigns[r.name]=reigns[r.name]||[]).push(r)});
 hist[d.key]=rows;
});
B.history=hist;B.reigns=reigns;
/* the history list is newer than the January–August snapshot: where it names a different current holder, follow it and say so */
B.divisions.forEach(d=>{
 const cur=(hist[d.key]||[]).filter(r=>r.end==null).map(r=>r.name);
 if(cur.length===1&&d.champ&&d.champ!==cur[0]){
  const old=d.champ,nw=cur[0];
  d.champ=nw;
  d.histNote=`Updated 20 Nov 2026 from the WBC history list: it names ${nw} as current champion; the earlier snapshot listed ${old}. Confirm on wbcboxing.com.`;
  if(B.boxers[old])B.boxers[old].role='former';
  if(!B.boxers[nw])B.boxers[nw]={name:nw,div:d.key,role:'champion',country:'',code:'',since:'Listed as current WBC champion in the history list (20 Nov 2026)',src:['wikiHist'],rec:null,kos:null};
  else B.boxers[nw].role='champion';
 }
});
Object.keys(reigns).forEach(name=>{
 const rs=reigns[name],last=rs[rs.length-1];
 if(!B.boxers[name]){
  const y=rs.map(r=>r.start+'–'+(r.end==null?'present':r.end));
  B.boxers[name]={name,div:last.div,role:'former',country:'',code:'',since:'Former WBC champion · '+y.join(', '),src:['wikiHist'],rec:null,kos:null,fromHistory:true};
 }
});
const divName=k=>B.divOf(k).name;
const span=r=>r.start===r.end?String(r.start):r.start+'–'+(r.end==null?'present':r.end);
function historyHtml(name){
 const rs=reigns[name];if(!rs)return '';
 const defs=rs.some(r=>r.def==null)?null:rs.reduce((n,r)=>n+r.def,0);
 return `<h4 class="ath-h">WBC reigns</h4><div class="ath-stats">
  <div class="ath-stat"><strong>${rs.length}</strong><span>WBC reign${rs.length>1?'s':''}</span></div>
  <div class="ath-stat"><strong>${[...new Set(rs.map(r=>r.div))].length}</strong><span>WBC division${[...new Set(rs.map(r=>r.div))].length>1?'s':''}</span></div>
  <div class="ath-stat"><strong>${defs==null?'—':defs}</strong><span>Title defences${defs==null?' · not in this list':''}</span></div>
  <div class="ath-stat"><strong>${rs[0].start}</strong><span>First WBC year</span></div></div>
  <ul class="ath-reigns">${rs.map(r=>`<li><strong>${esc(divName(r.div))}</strong> · ${esc(span(r))}${r.n>1?` · reign ${r.n}`:''}${r.def==null?'':` · ${r.def} defence${r.def===1?'':'s'}`}</li>`).join('')}</ul>
  <p class="ath-src">Reign years follow the <a href="${esc(H.source.url)}" target="_blank" rel="noopener noreferrer">${esc(H.source.label)} ↗</a> (read ${esc(H.asOf)}); some holders were promoted from interim status. Check <a href="${esc(H.official.url)}" target="_blank" rel="noopener noreferrer">wbcboxing.com</a> for official records.</p>`;
}
const orig=window.LLL_BOXING_PROFILES.find;
function find(sport,name){
 const sec=orig(sport,name);if(!sec||!reigns[name])return sec;
 const rs=reigns[name],p=B.boxers[name];
 if(p.fromHistory){
  const last=rs[rs.length-1];
  sec.head.sub=`Former WBC champion · ${divName(last.div)}`;
  sec.head.tileLabel='WBC '+divName(last.div);
  sec.facts=sec.facts.filter(f=>f[0]!=='WBC status'&&f[0]!=='Status basis');
  sec.facts.splice(2,0,['WBC status','Former champion'],['WBC reigns',String(rs.length)],['Years as champion',esc(rs.map(span).join(', '))]);
  sec.count=[rs.length,'WBC reign'+(rs.length>1?'s':'')];
  sec.html=historyHtml(name)+`<p><a class="btn" href="boxing-championship.html?div=${esc(last.div)}#by-year">See champions by year →</a></p>`;
 }else{
  sec.facts.push(['WBC reigns',String(rs.length)]);
  sec.html=sec.html+historyHtml(name);
 }
 return sec;
}
window.LLL_BOXING_PROFILES={find,profileData:B.boxers};
window.LLL_BOXING_DIRECTORY=Object.values(B.boxers).map(p=>({name:p.name,sport:'boxing',detail:`${p.country||'WBC'} · ${divName(p.div)}`,stat:p.fromHistory?'Former WBC champion':B.roles[p.role]}));
window.LLL_WBC_PROFILES=true;
})();
