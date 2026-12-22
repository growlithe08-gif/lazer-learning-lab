/* Source-checked additions, 12 Nov 2026. Career archives keep their own cutoffs. */
(()=>{'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gp='https://www.formula1.com/en/results/2026/races';
const report='https://www.formula1.com/en/latest/article/norris-beats-verstappen-in-wet-sao-paulo-gp-thriller-as-mercedes-win-constructors-championship.7JN7MXLZf5lk5l0C3gfKGI';
const motoSource='https://www.motogp.com/en/riders/motogp';
const qatar='https://www.motogp.com/en/news/2026/11/08/bezzecchi-bounces-back-with-qatar-victory-as-marquez-extends-championship-lead/1184256';
const f1Result=[
 ['Max Verstappen','red-bull',1,25],['Oscar Piastri','mclaren',2,18],['Kimi Antonelli','mercedes',3,15],['George Russell','mercedes',4,12],['Lando Norris','mclaren',5,10],['Lewis Hamilton','ferrari',6,8],['Charles Leclerc','ferrari',7,6],['Isack Hadjar','red-bull',8,4],['Pierre Gasly','alpine',9,2],['Oliver Bearman','haas',10,1]
];
/* P11 to NC from formula1.com, 2026 Abu Dhabi Grand Prix race result, read 21 December 2026; none scored points. */
const f1Rest=[['11','Franco Colapinto','Alpine','+85.366s'],['12','Nico Hulkenberg','Audi','+86.310s'],['13','Liam Lawson','Racing Bulls','+86.852s'],['14','Carlos Sainz','Williams','+1 lap'],['15','Rafael Camara','Haas F1 Team','+1 lap'],['16','Fernando Alonso','Aston Martin','+1 lap'],['17','Alexander Albon','Williams','+1 lap'],['18','Lance Stroll','Aston Martin','+1 lap'],['19','Sergio Perez','Cadillac','+2 laps'],['NC','Gabriel Bortoleto','Audi','DNF, 36 laps'],['NC','Valtteri Bottas','Cadillac','DNF, 23 laps'],['NC','Arvid Lindblad','Racing Bulls','DNF, 0 laps']];
const standings=[['mercedes',734],['ferrari',545],['red-bull',485],['mclaren',484],['racing-bulls',116],['alpine',89],['haas',32],['audi',29],['williams',16],['aston-martin',7],['cadillac',0]];
const motoTeams=[
 ['Ducati Lenovo Team','Ducati',[['Francesco Bagnaia',63],['Marc Márquez',93]]],
 ['Aprilia Racing','Aprilia',[['Marco Bezzecchi',72],['Jorge Martín',89]]],
 ['BK8 Gresini Racing MotoGP','Ducati',[['Fermín Aldeguer',54],['Álex Márquez',73]]],
 ['Pertamina Enduro VR46 Racing Team','Ducati',[['Franco Morbidelli',21],['Fabio Di Giannantonio',49]]],
 ['SuperFile Trackhouse MotoGP Team','Aprilia',[['Raúl Fernández',25],['Ai Ogura',79]]],
 ['Monster Energy Yamaha MotoGP','Yamaha',[['Fabio Quartararo',20],['Álex Rins',42]]],
 ['Prima Pramac Yamaha MotoGP','Yamaha',[['Toprak Razgatlıoğlu',7],['Jack Miller',43]]],
 ['Red Bull KTM Factory Racing','KTM',[['Brad Binder',33],['Pedro Acosta',37]]],
 ['Red Bull KTM Tech3','KTM',[['Maverick Viñales',12],['Enea Bastianini',23]]],
 ['Honda HRC Castrol','Honda',[['Luca Marini',10],['Joan Mir',36]]],
 ['Castrol / Pro Honda LCR','Honda',[['Johann Zarco',5],['Diogo Moreira',11]]]
];
const num=(n,l)=>'<div class="lll-stat"><strong>'+esc(n)+'</strong><span>'+esc(l)+'</span></div>';
const link=(s,n)=>'<a href="sports.html?sport='+s+'&athlete='+encodeURIComponent(n)+'">'+esc(n)+'</a>';
function f1TeamBlock(id){const t=standings.find(t=>t[0]===id);if(!t)return '';const rows=f1Result.filter(r=>r[1]===id);return '<section class="lll-source-records"><h3>Final 2026 standings · after the Abu Dhabi Grand Prix, 6 December 2026 (round 23 of 23; Red Bull 485 ahead of McLaren 484 after Lando Norris’s five-second post-race penalty; published tables, not the FIA’s own)</h3><div class="lll-stats">'+num(t[1],'2026 constructors’ points')+num(standings.indexOf(t)+1,'2026 standing')+'</div>'+(id==='mercedes'?'<p><strong>2026 constructors’ championship secured in São Paulo (8 November).</strong></p>':'')+'<p>Abu Dhabi race, points finishers: '+rows.map(r=>link('f1',r[0])+' · '+esc(r[2])+' · '+r[3]+' points').join('; ')+'. Rest of the classification (no points): '+f1Rest.map(r=>(r[0]==='NC'?'NC ':'P'+r[0]+' ')+esc(r[1])+' ('+esc(r[2])+', '+esc(r[3])+')').join('; ')+'.</p><p><a href="'+gp+'" target="_blank" rel="noopener noreferrer">Official race result ↗</a> · <a href="https://www.formula1.com/en/results/2026/team" target="_blank" rel="noopener noreferrer">Official standings ↗</a></p><small>These season figures do not replace the separate, dated career totals in the original archive.</small></section>';}
function localAthlete(sport,name){
 if(sport==='f1'){const r=f1Result.find(r=>r[0]===name);if(!r)return null;const penalty='None shown on the result page';
 return {sport:'f1',html:'<section class="lll-source-records"><h4>Abu Dhabi · 6 December 2026 · round 23 (points finishers)</h4><div class="lll-stats">'+num(r[2],'Race classification')+num(r[3],'Race points')+num(penalty,'Penalty · this event only')+'</div><p><a href="'+gp+'" target="_blank" rel="noopener noreferrer">Official classification and penalty note ↗</a></p><p>Career DNF and penalty totals are not derived from a single event.</p></section>'};}
 if(!['moto','motogp'].includes(sport))return null;
 const team=motoTeams.find(t=>t[2].some(r=>r[0]===name));if(!team)return null;const r=team[2].find(r=>r[0]===name);
 const bio=typeof ATHLETE_BIOS!=='undefined'?ATHLETE_BIOS.moto?.[name]:null;
 const titles=typeof MOTOGP_CHAMPIONS!=='undefined'?MOTOGP_CHAMPIONS.filter(x=>x.rider===name):[];
 return {sport:'moto',head:{name,tile:'#'+r[1],tileLabel:'2026 riding number',sub:team[0]},facts:[['Born',esc(bio?.born||'Not yet source-checked')],['2026 season team',esc(team[0])],['Motorcycle manufacturer',esc(team[1])],['2026 number','#'+r[1]]],count:name==='Marco Bezzecchi'?[12,'MotoGP GP wins · 8 Nov 2026']:null,
 html:'<section class="lll-source-records"><h4>2026 rider & number record</h4><p>'+esc(team[0])+' · #'+r[1]+' · '+esc(team[1])+'. This is the official season rider directory, not a race-specific entry list.</p><p>Earlier number changes and full team-by-team career results are not yet indexed consistently.</p><div class="lll-stats">'+num(titles.length,'Premier-class title seasons in local archive')+num(name==='Marco Bezzecchi'?12:'Not indexed','Career MotoGP GP wins')+['Podiums','Pole positions','Fastest laps','Career points'].map(x=>num('Not indexed',x)).join('')+'</div><p><a href="'+motoSource+'" target="_blank" rel="noopener noreferrer">Official rider directory ↗</a>'+(name==='Marco Bezzecchi'?' · <a href="'+qatar+'" target="_blank" rel="noopener noreferrer">Official report confirms 12th MotoGP win ↗</a>':'')+'</p></section>'};
}
function init(){
 const target=document.getElementById('motogp-current-season')||document.getElementById('moto-stats')?.parentElement;
 if(target){const directory=document.createElement('section');directory.className='lll-source-records';directory.id='motogp-current-teams';directory.innerHTML='<h3>MotoGP · 2026 teams & riders</h3><p>Official season directory checked 12 November 2026. Permanent season riders are shown below; substitutes at individual races can differ. At Qatar, the report identifies Iker Lecuona as Álex Márquez’s stand-in and Jake Dixon as Joan Mir’s stand-in.</p>'+motoTeams.map(t=>'<details><summary>'+esc(t[0])+' · '+esc(t[1])+'</summary><div class="lll-athlete-links">'+t[2].map(r=>link('moto',r[0])+' <span>#'+r[1]+'</span>').join('')+'</div><p>Team career wins, team-title totals and former-rider contributions await a consistently sourced team dataset. Manufacturer titles are not counted as team titles.</p></details>').join('')+'<p><a href="'+motoSource+'" target="_blank" rel="noopener noreferrer">Official riders ↗</a> · <a href="'+qatar+'" target="_blank" rel="noopener noreferrer">Qatar race report ↗</a></p>';target.after(directory);}
 for(const root of [document.getElementById('roster-detail'),document.getElementById('sports-panel')].filter(Boolean)){
  const update=()=>{let id=root.querySelector('[id^="f1-team-profile-"]')?.id.replace('f1-team-profile-','');
   if(!id&&root.id==='roster-detail'){const selected=document.querySelector('[data-roster-team].selected');if(document.querySelector('[data-sport="f1"][aria-pressed="true"]'))id=selected?.dataset.rosterTeam;}
   const previous=root.querySelector('[data-latest-f1]');
   if(id&&previous?.dataset.latestF1!==id){if(previous)previous.remove();const block=document.createElement('div');block.dataset.latestF1=id;block.innerHTML=f1TeamBlock(id);root.append(block);}
  };new MutationObserver(update).observe(root,{childList:true,subtree:true});update();
 }
 const area=document.getElementById('compare-metrics');if(area){const update=()=>{let out=document.getElementById('latest-f1-comparison');if(!out){out=document.createElement('div');out.id='latest-f1-comparison';out.className='lll-compare-live';area.after(out);}out.innerHTML=document.getElementById('compare-sport').value==='f1'?[document.getElementById('compare-a').value,document.getElementById('compare-b').value].map(f1TeamBlock).join(''):'';};new MutationObserver(update).observe(area,{childList:true});update();}
}
window.LLL_LATEST_RACING={localAthlete,f1TeamBlock,motoTeams,f1Result,standings};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
