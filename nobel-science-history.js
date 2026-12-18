/* Single-source 1901–2026 Nobel science exploration; prize data lives in winners-nobel.js. */
(() => {
 'use strict';
 const $ = s => document.querySelector(s);
 const list=$('#timeline-results'), count=$('#timeline-count'), discipline=$('#science-filter'),
       decade=$('#decade-filter'), year=$('#year-filter'), search=$('#laureate-search'), reset=$('#reset-timeline');
 if (![list,count,discipline,decade,year,search,reset].every(Boolean)) return;
 const scopes = [
  {key:'physics',name:'Physics',id:'nobel-nobel-prize-in-physics',url:'solar-system.html'},
  {key:'chemistry',name:'Chemistry',id:'nobel-nobel-prize-in-chemistry',url:'periodic-table.html'},
  {key:'medicine',name:'Physiology or Medicine',id:'nobel-nobel-prize-in-physiology-or-medicine',url:'innovation.html'}
 ].map(spec=>{
  const award=(typeof AWARD_WINNERS!=='undefined' && AWARD_WINNERS.nobel||[]).find(c=>c.id===spec.id);
  if(!award)throw Error('Missing Nobel science category '+spec.id);
  const yrs=new Map();
  for(const r of award.rows){const y=Number(r[0]);if(y<1901 || y>2026)continue;
    if(!yrs.has(y))yrs.set(y,[]);yrs.get(y).push(String(r[2]));}
  return {...spec,years:yrs,source:award.officialArchive||'https://www.nobelprize.org/prizes/lists/all-nobel-prizes/'};
 });
 for(let d=2020;d>=1900;d-=10){const o=document.createElement('option');o.value=String(d);o.textContent=`${d}s`;decade.appendChild(o)}
 for(let y=2026;y>=1901;y--){const o=document.createElement('option');o.value=String(y);o.textContent=String(y);year.appendChild(o)}
 decade.value='2020';
 const totals=new Set();scopes.forEach(c=>c.years.forEach((names,y)=>totals.add(c.key+'-'+y)));
 let totalEntries=scopes.reduce((n,c)=>n+Array.from(c.years.values()).reduce((a,v)=>a+v.length,0),0);
 const render=()=>{
  const d=decade.value, selectedYear=year.value, cat=discipline.value, q=search.value.trim().toLocaleLowerCase();
  const results=[];
  for(let y=2026;y>=1901;y--){
   if(selectedYear!=='all'&&Number(selectedYear)!==y)continue;
   if(d!=='all'&&(y<Number(d)||y>=Number(d)+10))continue;
   for(const scope of scopes){if(cat!=='all'&&cat!==scope.key)continue;
    const names=(scope.years.get(y)||[]).filter(n=>n.toLocaleLowerCase().includes(q));
    if(names.length)results.push({year:y,scope,names});
   }
  }
  const frag=document.createDocumentFragment();
  for(const r of results){const card=document.createElement('article');card.className='nobel-year-card';
    const heading=document.createElement('h3');heading.textContent=`${r.year} · ${r.scope.name}`;card.appendChild(heading);
    const ul=document.createElement('ul');for(const name of r.names){const li=document.createElement('li');li.className='high37-laureate';const photo=document.createElement('img');photo.src='images/nobel/laureate-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.jpg';photo.alt='';photo.loading='lazy';photo.onerror=()=>{photo.hidden=true;li.classList.add('photo-unavailable')};const label=document.createElement('span');label.textContent=name;li.append(photo,label);ul.appendChild(li)}card.appendChild(ul);
    const sourceId={physics:'physics',chemistry:'chemistry',medicine:'medicine'}[r.scope.key];
    const motivation=document.createElement('details');motivation.className='high37-nobel-reason';
    const summary=document.createElement('summary');summary.textContent='Why did they receive the Nobel Prize?';motivation.appendChild(summary);
    const exemplars={
      'physics:2026':'Francis Halzen was honoured for pioneering the IceCube Neutrino Observatory and its detection of very high-energy neutrinos from astrophysical sources.',
      'chemistry:2026':'Henri B. Kagan and Kenso Soai were recognised for showing how asymmetric chemical reactions can strongly favour one molecular mirror image and amplify that preference.',
      'medicine:2026':'Karl Deisseroth, Peter Hegemann and Georg Nagel were honoured for discoveries enabling optogenetics: using light-responsive proteins to control specific nerve cells and study how brain circuits work.',
      'physics:1901':'Röntgen’s discovery of X-rays opened a new way to examine structures invisible to the naked eye.',
      'physics:1921':'Einstein received the Physics Prize especially for explaining the photoelectric effect, not specifically for the theory of relativity.',
      'medicine:1901':'von Behring was honoured for serum therapy against diphtheria.',
      'chemistry:1901':'van ’t Hoff was recognised for research on chemical dynamics and osmotic pressure in solutions.'
    };
    const explanation=document.createElement('p');explanation.textContent=exemplars[r.scope.key+':'+r.year]||'The indexed winner record names the laureate but does not supply the exact prize motivation. Open the Nobel Foundation citation to read the work recognised, rather than assume a reason.';motivation.appendChild(explanation);
    const official=document.createElement('a');official.href= r.year===2026 ? ({physics:'https://www.kva.se/en/news/the-nobel-prize-in-physics-2026/',chemistry:'https://www.kva.se/en/news/the-nobel-prize-in-chemistry-2026/',medicine:'https://news.ki.se/the-nobel-prize-to-the-pioneers-of-optogenetics-peter-hegemann-georg-nagel-and-karl-deisseroth'}[sourceId]) : 'https://www.nobelprize.org/prizes/'+sourceId+'/'+r.year+'/summary/';official.textContent='Read the '+r.year+' awarding institution citation';official.target='_blank';official.rel='noopener noreferrer';motivation.appendChild(official);card.appendChild(motivation);
    const src=document.createElement('a');src.href=r.scope.source;src.textContent='Official prize history';src.target='_blank';src.rel='noopener noreferrer';card.appendChild(src);
    if(r.scope.key==='medicine'&&[1945,1953,1958,1962,1963,1968,1973,1975,1978,1979,1983,1986,1995,1998].includes(r.year)){card.appendChild(document.createTextNode(' · '));const journey=document.createElement('a');journey.href='discovery-crossroads.html?year='+r.year;journey.textContent='Travel the Discovery Crossroads';card.appendChild(journey)}
    card.appendChild(document.createTextNode(' · '));const explore=document.createElement('a');explore.href=r.scope.url;explore.textContent='Explore related institute';card.appendChild(explore);frag.appendChild(card)}
  list.replaceChildren(frag);
  let people=results.reduce((n,v)=>n+v.names.length,0);
  count.textContent=`${people} laureate entries in ${results.length} prize-year groups. Full searchable index: ${totalEntries} indexed entries across ${totals.size} prize-year groups (1901–2026).`;
  if(!results.length){
   const p=document.createElement('p');p.className='nobel-empty';
   const yr=Number(selectedYear),noAward=window.LLL_NOBEL_NO_AWARD||{};
   const chosen=scopes.filter(c=>cat==='all'||cat===c.key);
   const isDocumentedNoAward = !q && selectedYear!=='all' && chosen.length>0 && chosen.every(c=>(noAward[c.id]||[]).includes(yr));
   p.textContent=isDocumentedNoAward
    ? `${yr}: No ${cat==='all'?'Physics, Chemistry or Medicine Nobel Prizes were':chosen[0].name+' Nobel Prize was'} awarded in this year, according to the Nobel Foundation.`
    : 'No indexed winners match. Change the year, decade, discipline or name. An empty result does not establish that a prize was not awarded.';
   if(isDocumentedNoAward){const a=document.createElement('a');a.href='https://www.nobelprize.org/prizes/list/nobel-prize-facts/';a.textContent='Official Nobel prize-year facts';a.target='_blank';a.rel='noopener noreferrer';p.append(' ',a)}
   list.appendChild(p)
  }
 };
 decade.addEventListener('change',()=>{year.value='all';render()});
 year.addEventListener('change',()=>{if(year.value!=='all')decade.value='all';render()});
 discipline.addEventListener('change',render);
 search.addEventListener('input',()=>{if(search.value.trim()) {decade.value='all';year.value='all'}render()});
 reset.addEventListener('click',()=>{decade.value='2020';year.value='all';discipline.value='all';search.value='';render();search.focus()});
 render();
})();
