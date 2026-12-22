/* High 42 — unified WORLDWIDE At the Table: 5 distinctions, edition-aware profiles, chefs.
 * The Guide's restaurant distinctions are not personal chef awards. 
 * Never infer changes/closures from mismatched snapshots. */
(()=>{'use strict';
const root=document.getElementById('high42-guide');if(!root)return;
const w=window,escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const safeUrl=u=>/^https:\/\//.test(String(u||''))?String(u):'';
const levels=[['three','★★★ Three Stars'],['two','★★ Two Stars'],['one','★ One Star'],['bib','Bib Gourmand'],['selected','Michelin Selected']];
const tierOrder=Object.fromEntries(levels.map((v,i)=>[v[0],i]));
const getTier=r=>{
 const v=String(r.distinction||r.category||'').toLowerCase();
 if(v.includes('three')||/^3\s*stars?$/.test(v)||Number(r.stars)===3)return 'three';
 if(v.includes('two')||/^2\s*stars?$/.test(v)||Number(r.stars)===2)return 'two';
 if(v.includes('one')||/^1\s*stars?$/.test(v)||Number(r.stars)===1)return 'one';
 if(v.includes('bib'))return 'bib';if(v.includes('selected'))return 'selected';return null;
};
const DEFAULT_COUNTRY={'Singapore':'Singapore','Dubai':'United Arab Emirates','Hong Kong':'Hong Kong SAR','Macau':'Macau SAR'};
const sourceSets=[
 {region:'Singapore',year:2026,edition:'Singapore 2026',data:w.LLL_MICHELIN_SG_2026,country:'Singapore',city:'Singapore'},
 {region:'Dubai',year:2026,edition:'Dubai 2026',data:w.LLL_MICHELIN_DUBAI_2026,country:'United Arab Emirates',city:'Dubai'},
 {region:'Hong Kong & Macau',year:2026,edition:'Hong Kong & Macau 2026',data:w.LLL_MICHELIN_HK_MO_2026,country:'Hong Kong SAR',city:'Hong Kong'},
 {region:'Kuala Lumpur & Penang',year:2026,edition:'Malaysia 2026',data:w.LLL_MICHELIN_MALAYSIA_2026,country:'Malaysia',city:'Kuala Lumpur'},
 {region:'Kuala Lumpur & Penang',year:2027,edition:'Malaysia 2027',data:w.LLL_MICHELIN_MALAYSIA_2027,country:'Malaysia',city:'Kuala Lumpur'}
];
const snapshotSets=[
 {tier:'three',data:w.MICHELIN_WORLDWIDE,date:'2026-11-03'},
 {tier:'two',data:w.MICHELIN_TWO_STAR,date:'2026-11-03'},
 {tier:'one',data:w.MICHELIN_ONE_STAR,date:'2026-11-04'},
 {tier:'bib',data:w.MICHELIN_BIB_GOURMAND,date:'2026-11-04'}
];
if(sourceSets.some(s=>!Array.isArray(s.data?.restaurants))||snapshotSets.some(s=>!Array.isArray(s.data?.restaurants))){
 root.innerHTML='<p>The worldwide index requires all five regional edition files and four Guide listing snapshots. You can still browse the editions and the original worldwide pages below.</p>';return;
}
let raw=[];
sourceSets.forEach(s=>s.data.restaurants.forEach(r=>{
 const tier=getTier(r);if(!tier)return;
 const city=r.city||r.region||s.city;
 const country=r.country||DEFAULT_COUNTRY[city]||s.country;
 raw.push({name:r.name,city,country,tier,green:!!(r.green||r.greenStar),source:safeUrl(r.source||s.data.source),sourceLabel:s.edition,year:s.year,sourceKind:'edition',region:s.region});
}));
snapshotSets.forEach(s=>s.data.restaurants.forEach(r=>raw.push({name:r.name,city:r.city||r.region||'',country:r.country||'',tier:s.tier,green:false,source:safeUrl(r.source||s.data.source),sourceLabel:`Worldwide listing snapshot · ${s.date}`,year:2026,sourceKind:'snapshot',region:'Worldwide snapshot'})));
const people=w.LLL_HIGH42_PEOPLE||[];
const curated=w.MICHELIN_RESTAURANTS||[];
const key=(name,city)=>normalize(name)+'|'+normalize(city);
// Normalize a few Michelin Guide naming and localization variants only. Do not merge by name alone.
const cityKey=c=>normalize(String(c||'').split(',')[0]);
const indexKey=(name,city)=>normalize(name)+'|'+cityKey(city);
const map=new Map();
raw.forEach(row=>{
 const id=indexKey(row.name,row.city);if(!map.has(id))map.set(id,{name:row.name,city:row.city,country:row.country,records:[],green:false,associated:[]});
 const v=map.get(id);v.records.push(row);v.green ||=row.green;
 // Keep the most informative country value without treating source differences as separate establishments.
 if(!v.country&&row.country)v.country=row.country;
});
const records=[...map.values()];
records.forEach(item=>{
 // A dated regional guide edition takes precedence over an older/mixed worldwide listing snapshot.
 const dated=item.records.filter(r=>r.sourceKind==='edition').sort((a,b)=>b.year-a.year);
 const reference=(dated.length?dated:item.records.sort((a,b)=>(tierOrder[a.tier]??5)-(tierOrder[b.tier]??5)))[0];
 item.tier=reference.tier;item.latest=reference;item.id=records.indexOf(item);
 const cr=curated.find(c=>indexKey(c.name,c.city)===indexKey(item.name,item.city));
 if(cr){item.cuisine=cr.cuisine||'';item.curated=cr;}
});
const assocCount=new Map();
people.forEach(person=>person.restaurants.forEach(a=>{
 const item=map.get(indexKey(a.name,a.city));if(!item)return;
 item.associated.push({chefId:person.id,name:person.name,role:a.role,fromYear:a.fromYear,source:a.source,cuisine:person.specialty});
 if(!item.cuisine)item.cuisine=person.specialty;
 assocCount.set(person.id,(assocCount.get(person.id)||0)+1);
}));
const total={raw:raw.length,unique:records.length,regional:sourceSets.reduce((n,s)=>n+s.data.restaurants.length,0),worldwide:snapshotSets.reduce((n,s)=>n+s.data.restaurants.length,0),matchedAssociations:[...assocCount.values()].reduce((n,v)=>n+v,0),groups:Object.fromEntries(levels.map(([id])=>[id,records.filter(x=>x.tier===id).length]))};
w.LLL_HIGH42_GUIDE_AUDIT=Object.freeze(total);
const countries=[...new Set(records.map(r=>r.country).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
const chefOptions=[...people].sort((a,b)=>a.name.localeCompare(b.name));
const tierLabel=t=>levels.find(x=>x[0]===t)?.[1]||'Distinction not entered';
const photoName=r=>`images/michelin/high42/restaurants/${normalize(r.name)}-${normalize(r.city)}.jpg`;
const photoFrame=(r,small=false)=>`<div class="h42-photo-frame${small?' h42-photo-small':''}"><span class="h42-photo-ornament" aria-hidden="true">✧</span><img class="h42-photo-img" data-h42-photo src="${escape(photoName(r))}" alt="${escape(r.name)} restaurant photograph"></div>`;
const avatar=(c,small=false)=>`<span class="h42-avatar${small?' h42-avatar-sm':''}"><span class="h42-initials">${escape(c.name.split(' ').filter(Boolean).map(x=>x[0]).slice(0,2).join(''))}</span><img class="h42-photo-img" data-h42-photo src="images/michelin/high42/chefs/${escape(c.id)}.jpg" alt="Portrait of ${escape(c.name)}"></span>`;
const wirePhotos=area=>area.querySelectorAll('img[data-h42-photo]').forEach(img=>{const enable=()=>img.parentElement.classList.add('has-photo');if(img.complete&&img.naturalWidth>0)enable();else img.addEventListener('load',enable,{once:true});img.addEventListener('error',()=>{img.hidden=true},{once:true})});

const chefIdInfo=new Map(people.map(c=>[c.id,c]));
let category='all',page=0,query='',country='',chefFilter='',green=false,perPage=24,rows=[],selectedRestaurant=null,selectedChef=null;
root.innerHTML=`<div class="h42-intro"><span class="eyebrow">WING 09 · AT THE TABLE · THE WORLDWIDE DINING GUIDE</span><h2>Explore the world, one table at a time</h2><p>The five distinctions lead into a searchable, country-by-country restaurant collection. Each profile keeps its original Guide snapshot or edition reference. Chef connections are shown only when documented in this museum.</p><div class="h42-summary"><span><strong>${total.unique.toLocaleString()}</strong> different indexed restaurant names and locations</span><span><strong>${total.raw.toLocaleString()}</strong> archived source rows</span><span><strong>${countries.length}</strong> country/territory labels in the sources</span></div></div>
<div class="h42-guide-controls"><label for="h42-search">Restaurant, city or cuisine<input id="h42-search" type="search" placeholder="Try: Valence, Stockholm, French…"></label><label for="h42-country">Country or territory<select id="h42-country"><option value="">Every country / territory</option>${countries.map(c=>`<option value="${escape(c)}">${escape(c)}</option>`).join('')}</select></label><label for="h42-distinction">Distinction<select id="h42-distinction"><option value="all">All five</option>${levels.map(([v,l])=>`<option value="${v}">${escape(l)} · ${total.groups[v]}</option>`).join('')}</select></label><label for="h42-chef-filter">Associated chef<select id="h42-chef-filter"><option value="">All restaurants</option>${chefOptions.map(c=>`<option value="${escape(c.id)}">${escape(c.name)}</option>`).join('')}</select></label><label class="h42-green-filter"><input type="checkbox" id="h42-green">Historical Green Star noted</label></div>
<div class="h42-actions"><button type="button" id="h42-clear">Clear filters</button><button type="button" id="h42-export">Export filtered restaurant index (.csv)</button><a href="#h42-chef-directory">Meet the chefs ↓</a></div><p class="h42-count" role="status" aria-live="polite" id="h42-count"></p><div id="h42-grid" class="h42-grid"></div><nav class="h42-pagination" aria-label="At the Table pages"><button type="button" id="h42-prev">← Previous</button><span id="h42-page" aria-live="polite"></span><button type="button" id="h42-next">Next →</button></nav>
<section id="h42-restaurant-profile" class="h42-profile" tabindex="-1" aria-live="polite"><p>Select a restaurant card to see its city, archived distinction, chef connection and source edition.</p></section>
<section class="h42-chefs" id="h42-chef-directory" aria-labelledby="h42-chefs-title"><span class="eyebrow">THE PEOPLE BEHIND THE TABLES</span><h2 id="h42-chefs-title">Ten culinary journeys</h2><p>Choose a chef to see a personal dossier, dated milestones and linked restaurant records. The chef association is not a personal Michelin-Star total or a guarantee of current ownership.</p><div class="h42-chef-grid" id="h42-chef-grid"></div><section class="h42-profile" id="h42-chef-profile" tabindex="-1" aria-live="polite"><p>Choose a chef to open their field note.</p></section></section>
<p class="h42-method"><strong>How this directory works:</strong> The Guide's mixed-year worldwide snapshots cover Three Stars, Two Stars, One Star and Bib Gourmand; the dated regional editions also supply Selected records. This is <strong>not a complete worldwide Michelin Guide</strong>, a live status checker or a booking service. A missing restaurant does not mean a lost Star, closure or exclusion. A Green Star can overlap another distinction and is archived separately.</p>`;
const $=id=>document.getElementById(id),grid=$('h42-grid'),restaurantPanel=$('h42-restaurant-profile'),chefPanel=$('h42-chef-profile');
const focusPanel=panel=>{panel.focus({preventScroll:true});panel.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
function update(){const n=normalize(query);rows=records.filter(r=>(category==='all'||r.tier===category)&&(!country||r.country===country)&&(!chefFilter||r.associated.some(c=>c.chefId===chefFilter))&&(!green||r.green)&&(!n||normalize([r.name,r.city,r.country,r.cuisine||'',...r.associated.map(x=>x.name)].join(' ')).includes(n)));
 rows.sort((a,b)=>a.name.localeCompare(b.name)||a.city.localeCompare(b.city));page=Math.min(page,Math.max(0,Math.ceil(rows.length/perPage)-1));const pageRows=rows.slice(page*perPage,(page+1)*perPage);grid.innerHTML=pageRows.map(r=>`<article class="h42-restaurant-card"><span class="h42-tier" data-tier="${escape(r.tier)}">${escape(tierLabel(r.tier))}${r.green?' · historical Green Star':''}</span><h3>${escape(r.name)}</h3>${r.associated.length?photoFrame(r,true):''}<p>${escape([r.city,r.country].filter(Boolean).join(', '))}</p><p class="h42-restaurant-chef">${r.associated.length?`Linked chef: ${escape(r.associated.map(x=>x.name).join(', '))}`:'Chef link: none in the Michelin dataset'}</p><small>${escape(r.latest.sourceLabel)} · ${r.records.length} archived source ${r.records.length===1?'row':'rows'}</small><button type="button" data-open-restaurant="${r.id}" aria-label="Open restaurant profile ${escape(r.name)}">Explore restaurant →</button></article>`).join('')||'<p class="h42-empty">No matching entries in the indexed sources. Try another city or distinction.</p>';
 wirePhotos(grid);$('h42-count').textContent=`${rows.length.toLocaleString()} matching places · ${pageRows.length} shown on page ${page+1}`;$('h42-page').textContent=`Page ${page+1} of ${Math.max(1,Math.ceil(rows.length/perPage))}`;$('h42-prev').disabled=page<=0;$('h42-next').disabled=(page+1)*perPage>=rows.length;
}
function displayRestaurant(r){if(!r)return;selectedRestaurant=r;
 const detailed=r.records.slice().sort((a,b)=>((b.sourceKind==='edition')-(a.sourceKind==='edition'))||b.year-a.year);
 restaurantPanel.innerHTML=`<span class="eyebrow">RESTAURANT FIELD NOTE · ${escape(r.latest.sourceLabel)}</span><div class="h42-profile-head"><div><h3>${escape(r.name)}</h3><p class="h42-locale">${escape(r.city)}${r.country?' · '+escape(r.country):''}</p></div><span class="h42-tier" data-tier="${escape(r.tier)}">${escape(tierLabel(r.tier))}</span></div>
 ${photoFrame(r)}<dl class="h42-facts"><div><dt>Published distinction</dt><dd>${escape(tierLabel(r.tier))} — ${escape(r.latest.sourceLabel)}</dd></div><div><dt>Cuisine</dt><dd>${escape(r.cuisine||'Not yet researched for this restaurant')}</dd></div><div><dt>Region</dt><dd>${escape(r.country||'Not specified in this source')}</dd></div><div><dt>Green Star</dt><dd>${r.green?'Recorded in at least one archived edition':'No Green Star notation in these records'}</dd></div></dl>
 <h4>Chef links</h4>${r.associated.length?`<div class="h42-people-links">${r.associated.map(c=>`<button type="button" data-open-chef="${escape(c.chefId)}">Meet ${escape(c.name)} →</button>`).join('')}</div><ul>${r.associated.map(c=>`<li>${escape(c.name)} · ${escape(c.role)} ${c.fromYear?'· from '+escape(c.fromYear):''} · <a target="_blank" rel="noopener noreferrer" href="${escape(safeUrl(c.source))}">Relationship source ↗</a></li>`).join('')}</ul>`:'<p>A named chef relationship has not yet been documented for this restaurant in the museum.</p>'}
 <h4>Source records (${detailed.length})</h4><ul class="h42-sources">${detailed.map(e=>`<li><strong>${escape(tierLabel(e.tier))}</strong> · ${escape(e.sourceLabel)}${e.green?' · Green Star also noted':''} ${e.source?`· <a target="_blank" rel="noopener noreferrer" href="${escape(e.source)}">Published Guide source ↗</a>`:''}</li>`).join('')}</ul><p class="h42-footnote">The selection year labels the Guide edition, not the restaurant opening or chef tenure. Distinctions may change over time without implying the restaurant closed.</p>`;
 wirePhotos(restaurantPanel);focusPanel(restaurantPanel);
}
function displayChef(c){if(!c)return;selectedChef=c;const linked=c.restaurants.map(a=>({a,r:map.get(indexKey(a.name,a.city))}));
 chefPanel.innerHTML=`<div class="h42-profile-head"><div><span class="eyebrow">CHEF FIELD NOTE · INTERNATIONAL CULINARY ARCHIVE</span><h3>${escape(c.name)}</h3><p>${escape(c.biography)}</p></div>${avatar(c)}</div><dl class="h42-facts"><div><dt>Born</dt><dd>${escape(c.born)}</dd></div><div><dt>Birthplace / origin</dt><dd>${escape(c.birthplace)}</dd></div><div><dt>Culinary focus</dt><dd>${escape(c.specialty)}</dd></div><div><dt>Documented restaurant links</dt><dd>${linked.filter(x=>x.r).length} connected to indexed Guide records</dd></div></dl><h4>Restaurants & associations</h4><div class="h42-relationship-list">${linked.map(({a,r})=>`<article><h5>${escape(a.name)}</h5><p>${escape(a.city)}, ${escape(a.country)}${r?' · '+escape(tierLabel(r.tier))+' ('+escape(r.latest.sourceLabel)+')':' · distinction not indexed in this museum'}</p><p>${escape(a.role)}${a.fromYear?' · association documented from '+escape(a.fromYear):' · starting year not independently verified'}</p>${r?`<button type="button" data-open-restaurant="${r.id}">Explore restaurant →</button>`:''} <a target="_blank" rel="noopener noreferrer" href="${escape(safeUrl(a.source))}">Read the Full Primary Archive →</a></article>`).join('')}</div>${c.milestones.length?`<h4>Career timeline</h4><ol class="h42-timeline">${c.milestones.map(m=>`<li><strong>${escape(m[0])}</strong> ${escape(m[1])} · <a target="_blank" rel="noopener noreferrer" href="${escape(safeUrl(m[2]))}">Read the Full Primary Archive →</a></li>`).join('')}</ol>`:''}<h4>Biography & career sources</h4><ul>${(c.sources||[]).map((u,i)=>`<li><a href="${escape(safeUrl(u))}" target="_blank" rel="noopener noreferrer">Career source ${i+1} ↗</a></li>`).join('')}</ul><p class="h42-footnote">The restaurants receive Michelin distinctions; the chef does not personally hold those Stars. Associations describe a brand, historical kitchen leadership or founder relationship and should not be read as current executive-chef employment.</p>`;
 wirePhotos(chefPanel);focusPanel(chefPanel);
}
const chefsGrid=$('h42-chef-grid');
chefsGrid.innerHTML=people.map(c=>`<article class="h42-chef-card">${avatar(c,true)}<div><h3>${escape(c.name)}</h3><p>${escape(c.specialty)}</p><p class="h42-muted">${c.restaurants.length} sourced restaurant associations</p><button type="button" data-open-chef="${escape(c.id)}" aria-label="Open chef field note for ${escape(c.name)}">Meet the chef →</button></div></article>`).join('');
wirePhotos(chefsGrid);
function bindSelect(id,fn){$(id).addEventListener('change',e=>{fn(e.target.value);page=0;update()})}
$('h42-search').addEventListener('input',e=>{query=e.target.value;page=0;update()});bindSelect('h42-country',v=>country=v);bindSelect('h42-distinction',v=>category=v);bindSelect('h42-chef-filter',v=>chefFilter=v);
$('h42-green').addEventListener('change',e=>{green=e.target.checked;page=0;update()});
$('h42-clear').addEventListener('click',()=>{query='';country='';category='all';chefFilter='';green=false;page=0;$('h42-search').value='';$('h42-country').value='';$('h42-distinction').value='all';$('h42-chef-filter').value='';$('h42-green').checked=false;update()});
$('h42-prev').addEventListener('click',()=>{if(page>0){page--;update();$('h42-count').scrollIntoView({block:'nearest'})}});
$('h42-next').addEventListener('click',()=>{if((page+1)*perPage<rows.length){page++;update();$('h42-count').scrollIntoView({block:'nearest'})}});
function csvCell(v){return '"'+String(v??'').replace(/"/g,'""')+'"'}
$('h42-export').addEventListener('click',()=>{const cols=['Restaurant','City','Country or territory','Indexed distinction','Edition or snapshot','Linked chef(s)','Historical Green Star noted','Source URL'];let lines=[cols.map(csvCell).join(',')];rows.forEach(r=>lines.push([r.name,r.city,r.country,tierLabel(r.tier),r.latest.sourceLabel,r.associated.map(c=>c.name).join('; '),r.green?'Yes':'No',r.latest.source].map(csvCell).join(',')));const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='at-the-table-filtered-restaurants-high42.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)});
root.addEventListener('click',event=>{const restButton=event.target.closest('[data-open-restaurant]');const chefButton=event.target.closest('[data-open-chef]');if(restButton){displayRestaurant(records[Number(restButton.dataset.openRestaurant)]);return}if(chefButton){displayChef(chefIdInfo.get(chefButton.dataset.openChef));return}});
const categories=document.querySelector('.h41-categories');
if(categories)categories.addEventListener('click',event=>{const b=event.target.closest('[data-h41-tier]');if(!b)return;const mapped={'3':'three','2':'two','1':'one','bib':'bib','selected':'selected'}[b.dataset.h41Tier];if(!mapped)return;category=mapped;page=0;$('h42-distinction').value=mapped;update();$('high42-guide').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});const status=$('h41-category-status');if(status)status.textContent='Browsing '+tierLabel(mapped)+' in the worldwide restaurant index.'});
update();
})();
