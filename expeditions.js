/* Global journeys: published-file manifest is generated from notes-XX.js. No speculative profiles. */
(() => {
 'use strict';
 const published=window.LLL_PUBLISHED_NOTES||[];
 const getCountry=code=>typeof COUNTRIES!=='undefined' ? COUNTRIES.find(c=>c.code===code) : null;
 const rows=published.map(p=>({...p,meta:getCountry(p.code)}));
 const safe=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const region=c=>(c.meta?.region||c.meta?.regions?.[0]||'Other').trim();
 const trails=[
  {id:'pacific',name:'The Great Pacific',theme:'Island societies and Pacific perspectives',codes:['fj','ws','to','tv','nr','pw','vu','sb','pg','ki']},
  {id:'caribbean',name:'Caribbean Crossroads',theme:'Island histories and regional connections',codes:['ag','bb','bs','dm','gd','kn','lc','vc','tt','do']},
  {id:'africa-west',name:'West African Perspectives',theme:'Coastal, savanna and island field notes',codes:['bj','ci','gh','gm','gw','lr','ml','sn','st','td']},
  {id:'africa-south',name:'Southern African Landscapes',theme:'Nature, cities and living cultures',codes:['ao','bw','ls','na','za','zm','zw','tz','ke']},
  {id:'mountains',name:'Mountain Worlds',theme:'The Himalayas, Caucasus, Alps and Asian highlands',codes:['bt','np','af','am','kg','tj','kz','ch','at']},
  {id:'mediterranean',name:'Mediterranean & European Cities',theme:'Institutions, heritage and borderlands',codes:['ad','es','mt','sm','va','si','sk','me','bg','md']},
  {id:'indian-ocean',name:'Indian Ocean Routes',theme:'Islands and adjacent coastal histories',codes:['mu','mv','sc','km','dj','so','tz','ke']},
  {id:'americas',name:'Through the Americas',theme:'Across countries of Central and South America',codes:['bo','co','ec','py','pa','sv','hn','bz','gy']},
  {id:'asian',name:'Asian Cultures & Connections',theme:'From South Asia to Southeast Asia and the Gulf',codes:['in','bd','ph','id','th','ae','om','sa','ye']},
  {id:'europe-east',name:'Europe & Central Asia',theme:'Borders, languages and evolving societies',codes:['ru','ua','md','bg','si','sk','tm','uz','tj','kg']}
 ];
 const find=code=>rows.find(r=>r.code===code);
 const visitsKey='lll-expeditions-visited-v1';
 let visits=[];try{const v=JSON.parse(localStorage.getItem(visitsKey)||'[]');if(Array.isArray(v))visits=v.filter(x=>published.some(p=>p.code===x));}catch{}
 const visited=new Set(visits);
 const trailBox=document.getElementById('expedition-trails'),feature=document.getElementById('expedition-feature'),grid=document.getElementById('expedition-grid'),status=document.getElementById('expedition-status'),search=document.getElementById('expedition-search'),select=document.getElementById('expedition-region');
 if(!trailBox||!feature||!grid||!status||!search||!select)return;
 function saveVisit(code){visited.add(code);try{localStorage.setItem(visitsKey,JSON.stringify([...visited]));}catch{}updateVisits();}
 const link=(c,n)=>`<a class="expedition-country ${visited.has(c.code)?'expedition-opened':''}" href="research-log.html?c=${encodeURIComponent(c.code)}" data-visit="${safe(c.code)}"><span class="expedition-country-flag" aria-hidden="true">${safe(c.meta?.flag||'🌍')}</span><span><strong>${safe(c.name)}</strong><small>${safe(region(c))}</small></span><span aria-hidden="true">↗</span></a>`;
 function updateVisits(){document.getElementById('expedition-visited').textContent=String(visited.size);}
 function showTrail(id){const t=trails.find(x=>x.id===id)||trails[0];const countries=t.codes.map(find).filter(Boolean);
  trailBox.querySelectorAll('[data-trail]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.trail===t.id)));
  feature.innerHTML=`<span class="eyebrow">CURATED EXPEDITION · ${countries.length} RESEARCH LOGS</span><h3>${safe(t.name)}</h3><p>${safe(t.theme)}. Open a country to enter its complete local dossier.</p><div class="expedition-feature-countries">${countries.map(link).join('')}</div>`;
 }
 const regions=[...new Set(rows.map(region))].sort((a,b)=>a.localeCompare(b));
 for(const r of regions){const opt=document.createElement('option');opt.value=r;opt.textContent=r;select.append(opt);}
 trailBox.innerHTML=trails.map((t,i)=>`<button type="button" aria-pressed="${i===0}" data-trail="${t.id}"><small>${String(i+1).padStart(2,'0')}</small>${safe(t.name)}</button>`).join('');
 function render(){const q=search.value.toLocaleLowerCase().trim(),r=select.value;const filtered=rows.filter(x=>(r==='all'||region(x)===r)&&(!q||(x.name+' '+region(x)+' '+(x.meta?.teaser||'')).toLocaleLowerCase().includes(q)));
  status.textContent=`Showing ${filtered.length} of ${rows.length} published local Research Logs.`;
  grid.innerHTML=filtered.length?filtered.map(link).join(''):'<p>No published dossiers match these filters. Try a different region or search.</p>';
 }
 trailBox.addEventListener('click',event=>{const b=event.target.closest('[data-trail]');if(b)showTrail(b.dataset.trail)});
 document.addEventListener('click',event=>{const a=event.target.closest('[data-visit]');if(a){saveVisit(a.dataset.visit);render();}});
 search.addEventListener('input',render);select.addEventListener('change',render);
 updateVisits();showTrail('pacific');render();
})();
