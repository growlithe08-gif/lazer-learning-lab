/* World Boxing Championship (WBC) · 18 men's divisions.
 * Source-dated snapshot, NOT a live feed. Belt holders change often; every entry carries the source and date it rests on.
 * Rule of the Lab: nothing is invented. Records, reach, stance and KO counts show "Not in the WBC source" until a source is cited.
 * Weight limits are the WBC divisions as supplied for the room (lb / kg).
 * Official list: https://wbcboxing.com (champions and status by division). */
(()=>{'use strict';
const S={
 insiderApr:{label:'Boxing Insider · current champions (9 Apr 2026)',url:'https://www.boxinginsider.com/headlines/current-boxing-champions/'},
 insiderJan:{label:'Boxing Insider · WBC/WBO/IBF/WBA list (24 Jan 2026)',url:'https://www.boxinginsider.com/headlines/current-list-of-wbc-wbo-ibf-and-wba-champions/'},
 wbcUa:{label:'WBC status by division (25 Mar 2026)',url:'https://wbc-ukraine.com/?p=2721'},
 wiki:{label:'List of WBC world champions (Wikipedia, mid-2026 snapshot)',url:'https://en.wikipedia.org/wiki/List_of_WBC_world_champions'},
 zepeda:{label:'ESPN · Zepeda beats Roach for the vacant WBC lightweight title (2 Aug 2026)',url:'https://www.espn.com.au/boxing/story/_/id/49510257/zepeda-overwhelms-roach-capture-vacant-wbc-lightweight-title'},
 bam:{label:'The Ring · WBC declares the 115-lb title vacant (9 Jun 2026)',url:'https://www.ringmagazine.com/news/wbc-strips-bam-rodriguez-of-its-super-flyweight-title-28YzGzqT4ytUGOrObK9xF'},
 kabayel:{label:'The Ring · WBC elevates Agit Kabayel to full heavyweight champion (Jun 2026)',url:'https://www.ringmagazine.com/news/wbc-elevates-agit-kabayel-to-full-heavyweight-champion-1mchpqqElIOl4TyrlOGazl'},
 inoue:{label:'Sky Sports · Inoue defeats Nakatani in Tokyo (2 May 2026)',url:'https://www.skysports.com/boxing/news/12183/13539128/naoya-inoue-defeats-junto-nakatani-to-defend-his-undisputed-super-bantamweight-crown-in-tokyo'},
 official:{label:'World Boxing Council · official champions',url:'https://wbcboxing.com'}
};
const D=(n,key,name,aka,lb,kg,champ,more)=>Object.assign({n,key,name,aka:aka||'',lb,kg,limit:lb==null?'Over 224 lb · unlimited':lb+' lb',kgText:kg==null?'Over 101.6 kg · unlimited':kg.toFixed(1)+' kg',champ},more||{});
/* champ: name | null (vacant). boxers below hold the detail. */
const divisions=[
 D(1,'strawweight','Strawweight','Minimumweight',105,47.6,'Melvin Jerusalem',{notable:['Ricardo López','Kazuto Ioka','Wanheng Menayothin']}),
 D(2,'light-flyweight','Light Flyweight','',108,49.0,'Knockout CP Freshmart',{notable:['Luis Estaba','Humberto González','Ken Shiro']}),
 D(3,'flyweight','Flyweight','',112,50.8,'Ricardo Sandoval',{interim:['Galal Yafai'],notable:['Sot Chitalada','Yuri Arbachakov','Chatchai Sasakul']}),
 D(4,'super-flyweight','Super Flyweight','Junior bantamweight',115,52.2,null,{vacantNote:'Declared vacant by the WBC on 9 June 2026 after Jesse “Bam” Rodriguez moved up to bantamweight.',previous:'Jesse Rodriguez',notable:['Gilberto Román','Srisaket Sor Rungvisai','Juan Francisco Estrada','Jesse Rodriguez'],src:['bam']}),
 D(5,'bantamweight','Bantamweight','',118,53.5,'Takuma Inoue',{notable:['Carlos Zárate','Lupe Pintor','Nordine Oubaali'],conflict:'Sources disagree: January and March 2026 lists name Takuma Inoue; one 9 April 2026 list shows the title vacant. Check wbcboxing.com.'}),
 D(6,'super-bantamweight','Super Bantamweight','Junior featherweight',122,55.3,'Naoya Inoue',{notable:['Daniel Zaragoza','Luis Nery']}),
 D(7,'featherweight','Featherweight','',126,57.2,'Bruce Carrington',{recess:['Rey Vargas'],notable:['Salvador Sánchez','Azumah Nelson','Rey Vargas'],conflict:'The January 2026 list showed the title vacant; the 9 April 2026 list names Bruce Carrington with Rey Vargas in recess.'}),
 D(8,'super-featherweight','Super Featherweight','Junior lightweight',130,59.0,"O'Shaquie Foster",{notable:['Julio César Chávez','Floyd Mayweather Jr.','Manny Pacquiao'],conflict:'The March 2026 status note named no champion; the 9 April 2026 and January 2026 lists name O’Shaquie Foster.'}),
 D(9,'lightweight','Lightweight','',135,61.2,'William Zepeda',{notable:['Roberto Durán','Pernell Whitaker','Shakur Stevenson']}),
 D(10,'super-lightweight','Super Lightweight','Junior welterweight',140,63.5,'Dalton Smith',{interim:['Isaac Cruz'],notable:['Julio César Chávez','Kostya Tszyu','Josh Taylor']}),
 D(11,'welterweight','Welterweight','',147,66.7,'Ryan Garcia',{notable:['Sugar Ray Leonard','Floyd Mayweather Jr.','Errol Spence Jr.']}),
 D(12,'super-welterweight','Super Welterweight','Junior middleweight',154,69.9,'Sebastian Fundora',{interim:['Vergil Ortiz Jr.'],notable:['Julian Jackson','Terry Norris']}),
 D(13,'middleweight','Middleweight','',160,72.6,'Carlos Adames',{interim:['Jesús Ramos Jr.'],notable:['Marvin Hagler','Julio César Chávez Jr.','Canelo Álvarez']}),
 D(14,'super-middleweight','Super Middleweight','',168,76.2,'Christian Mbilli',{interim:['Lester Martínez'],notable:['Sugar Ray Leonard','Canelo Álvarez']}),
 D(15,'light-heavyweight','Light Heavyweight','',175,79.4,'David Benavidez',{notable:['Matthew Saad Muhammad','Roy Jones Jr.','Bernard Hopkins']}),
 D(16,'cruiserweight','Cruiserweight','',200,90.7,'Noel Mikaelian',{interim:['Michał Cieślak'],notable:['Evander Holyfield','Ilunga Makabu','Oleksandr Usyk']}),
 D(17,'bridgerweight','Bridgerweight','',224,101.6,'Ryad Merhy',{previous:'Kevin Lerena',notable:['Kevin Lerena']}),
 D(18,'heavyweight','Heavyweight','Unlimited',null,null,'Agit Kabayel',{previous:'Oleksandr Usyk',notable:['Muhammad Ali','Mike Tyson','Lennox Lewis','Deontay Wilder','Tyson Fury','Oleksandr Usyk']})
];
/* name → profile. role: champion | interim | recess | former. since: free text, only what a source states. rec: sourced record or null. */
const B=(div,role,country,code,since,src,extra)=>Object.assign({div,role,country,code,since,src,rec:null,kos:null},extra||{});
const boxers={
 'Melvin Jerusalem':B('strawweight','champion','Philippines','ph','Listed as WBC champion in January and April 2026 lists',['insiderJan','insiderApr']),
 'Knockout CP Freshmart':B('light-flyweight','champion','Thailand','th','Listed as WBC champion in January and April 2026 lists',['insiderJan','insiderApr'],{full:'Thammanoon Niyomtrong'}),
 'Ricardo Sandoval':B('flyweight','champion','United States','us','Won the title 30 July 2025 (list snapshot)',['wiki','insiderApr']),
 'Galal Yafai':B('flyweight','interim','United Kingdom','gb','Interim champion since 30 November 2024 (April 2025 and April 2026 lists)',['insiderApr']),
 'Takuma Inoue':B('bantamweight','champion','Japan','jp','Won the title 24 November 2025 (list snapshot); status disputed between sources',['wiki','wbcUa','insiderJan']),
 'Naoya Inoue':B('super-bantamweight','champion','Japan','jp','Retained the WBC super bantamweight title by unanimous decision over Junto Nakatani in Tokyo, 2 May 2026',['inoue','insiderApr']),
 'Bruce Carrington':B('featherweight','champion','United States','us','Listed as WBC champion in the 9 April 2026 list',['insiderApr']),
 'Rey Vargas':B('featherweight','recess','Mexico','mx','Listed as WBC champion in recess (April 2025 and April 2026 lists)',['insiderApr']),
 "O'Shaquie Foster":B('super-featherweight','champion','United States','us','Listed as WBC champion in January and April 2026 lists',['insiderJan','insiderApr']),
 'William Zepeda':B('lightweight','champion','Mexico','mx','Won the vacant title by unanimous decision over Lamont Roach Jr. in Las Vegas, 1 August 2026 (scores 117-111, 117-111, 118-110)',['zepeda'],{rec:'34-1',kos:27,recAsOf:'1 August 2026'}),
 'Dalton Smith':B('super-lightweight','champion','United Kingdom','gb','Listed as WBC champion since January 2026',['insiderJan','wiki','insiderApr']),
 'Isaac Cruz':B('super-lightweight','interim','Mexico','mx','Listed as WBC interim champion in the 9 April 2026 list',['insiderApr']),
 'Ryan Garcia':B('welterweight','champion','United States','us','Won the title 21 February 2026 (list snapshot)',['wiki','insiderApr']),
 'Sebastian Fundora':B('super-welterweight','champion','United States','us','Won the title 30 March 2024 (list snapshot)',['wiki','insiderApr']),
 'Vergil Ortiz Jr.':B('super-welterweight','interim','United States','us','Listed as WBC interim champion (March and April 2026 lists)',['wbcUa','insiderApr']),
 'Carlos Adames':B('middleweight','champion','Dominican Republic','do','Won the title 7 May 2024 (list snapshot)',['wiki','insiderApr']),
 'Jesús Ramos Jr.':B('middleweight','interim','United States','us','Listed as WBC interim champion in the 25 March 2026 status note',['wbcUa']),
 'Christian Mbilli':B('super-middleweight','champion','France','fr','Became champion 27 January 2026 (list snapshot)',['wiki','insiderApr']),
 'Lester Martínez':B('super-middleweight','interim','','','Listed as WBC interim champion in the 25 March 2026 status note',['wbcUa']),
 'David Benavidez':B('light-heavyweight','champion','United States','us','Interim champion promoted to champion on 7 April 2025 (list snapshot)',['wiki','insiderApr']),
 'Noel Mikaelian':B('cruiserweight','champion','','','Listed as WBC champion (second reign from 13 December 2025, list snapshot)',['wiki','wbcUa']),
 'Michał Cieślak':B('cruiserweight','interim','Poland','pl','Listed as WBC interim champion in the 25 March 2026 status note',['wbcUa']),
 'Ryad Merhy':B('bridgerweight','champion','Belgium','be','Won the title 30 May 2026 (list snapshot)',['wiki','wbcUa']),
 'Agit Kabayel':B('heavyweight','champion','Germany','de','Interim champion elevated to full WBC heavyweight champion on 27 June 2026 after Oleksandr Usyk vacated',['kabayel','wiki'])
};
Object.keys(boxers).forEach(n=>{boxers[n].name=n});
const slug=n=>String(n).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ROLE={champion:'WBC champion',interim:'WBC interim champion',recess:'WBC champion in recess',former:'Former holder'};
const divOf=k=>divisions.find(d=>d.key===k);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function find(sport,name){
 const p=sport==='boxing'?boxers[name]:null;if(!p)return null;
 const d=divOf(p.div);
 const links=p.src.map(k=>S[k]).filter(Boolean).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`).join(' · ');
 const same=divisions.find(x=>x.key===p.div);
 return {sport:'boxing',
  head:{name:(p.full?p.full+' · ':'')+name,sub:`${ROLE[p.role]} · ${d.name} (${d.limit} / ${d.kgText})`,tile:'🥊',tileLabel:'WBC '+d.name,nation:p.country||''},
  facts:[['Division',esc(d.name)+(d.aka?`<br><span>${esc(d.aka)}</span>`:'')],['Weight limit',esc(d.limit)+`<br><span>${esc(d.kgText)}</span>`],['WBC status',esc(ROLE[p.role])],
         ['Nationality',esc(p.country||'Not in the WBC source')],['Status basis',esc(p.since)],
         ['Professional record',p.rec?esc(p.rec)+(p.kos!=null?` · ${p.kos} KOs`:'')+`<br><span>as of ${esc(p.recAsOf)}</span>`:'Not in the WBC source'],
         ['Reach · stance · height','Not in the WBC source']],
  count:[p.role==='champion'?1:p.role==='interim'?1:1,p.role==='interim'?'WBC interim title':p.role==='recess'?'WBC title (in recess)':'WBC world title'],
  html:`<h4 class="ath-h">${esc(d.name)} · World Boxing Council</h4><div class="ath-stats">
    <div class="ath-stat"><strong>${esc(d.limit.replace(' lb',''))}</strong><span>Upper limit (lb)</span></div>
    <div class="ath-stat"><strong>${d.kg==null?'∞':esc(d.kg.toFixed(1))}</strong><span>Upper limit (kg)</span></div>
    <div class="ath-stat"><strong>${d.n}</strong><span>Division no. of 18</span></div>
    <div class="ath-stat"><strong>${p.rec?esc(p.rec):'—'}</strong><span>Record${p.rec?' (W-L)':' · not in the WBC source'}</span></div>
    <div class="ath-stat"><strong>${p.kos!=null?esc(p.kos):'—'}</strong><span>Knockouts${p.kos!=null?'':' · not in the WBC source'}</span></div></div>
    ${same.conflict&&p.role==='champion'?`<p class="ath-missing">⚠ ${esc(same.conflict)}</p>`:''}
    <p class="ath-src">Snapshot of the WBC picture as reported by the sources below; belt holders change often, so confirm on <a href="https://wbcboxing.com" target="_blank" rel="noopener noreferrer">wbcboxing.com</a>. Records, reach and stance are left blank until sourced. ${links}</p>
    <p><a class="btn" href="boxing-championship.html#div-${esc(d.key)}">See the ${esc(d.name)} division →</a></p>`};
}
window.LLL_BOXING={asOf:'2026-11-19',snapshot:'Source-dated snapshot compiled from sources dated January–August 2026. WBC champions change often; confirm on wbcboxing.com.',divisions,boxers,sources:S,roles:ROLE,slug,divOf};
window.LLL_BOXING_PROFILES={find,profileData:boxers};
window.LLL_BOXING_DIRECTORY=Object.values(boxers).map(p=>({name:p.name,sport:'boxing',detail:`${p.country||'WBC'} · ${divOf(p.div).name}`,stat:ROLE[p.role]}));
})();
