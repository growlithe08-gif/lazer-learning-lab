/* Source-linked worldwide MICHELIN Guide snapshots: 3★, 2★, 1★, Bib Gourmand.
   Two-star pages came from mixed cached editions; the one-star/Bib lists cover page one only.
   Chef identities are never inferred and Bib Gourmand never adds to star totals. */
(()=>{'use strict';
const three=window.MICHELIN_WORLDWIDE,two=window.MICHELIN_TWO_STAR,one=window.MICHELIN_ONE_STAR,bib=window.MICHELIN_BIB_GOURMAND,root=document.getElementById('michelin-worldwide');
if(!root||!three)return;
const groups=[
 {id:'3',data:three,label:'Three Stars',description:'complete dated snapshot'},
 {id:'2',data:two,label:'Two Stars',description:'mixed editions; reconciliation pending'},
 {id:'1',data:one,label:'One Star',description:'pages 1–2; mixed caches'},
 {id:'bib',data:bib,label:'Bib Gourmand',description:'pages 1–2; mixed caches · not a Star'}
].filter(g=>g.data&&Array.isArray(g.data.restaurants));
const all=groups.flatMap(g=>g.data.restaurants.map(r=>({...r,level:g.id,distinction:g.label}))).map((r,i)=>({...r,worldIndex:i}));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases={'watersideinn':'thewatersideinn','sketchthelectureroomandlibrary':'sketchthelectureroomandlibrary','sketchthelectureroomlibrary':'sketchthelectureroomandlibrary','akelare':'akelarre'};
const curated=window.MICHELIN_RESTAURANTS||[];
const match=r=>curated.find(c=>{const a=norm(c.name),b=norm(r.name);return(a===b||aliases[a]===b||aliases[b]===a)&&norm(c.city)===norm(r.city)})||null;
const countries=[...new Set(all.map(r=>r.country))].sort((a,b)=>a.localeCompare(b));
const sourceLinks=groups.map(g=>`<a href="${esc(g.data.source)}" target="_blank" rel="noopener noreferrer">Official ${esc(g.label)} list ↗</a>`).join(' · ');
root.innerHTML=`<div class="mich-world-head"><span class="eyebrow">WORLDWIDE · OFFICIAL MICHELIN GUIDE SNAPSHOTS</span><h2 id="michelin-worldwide-heading">The worldwide restaurant directory</h2><p>Explore <strong>${all.length.toLocaleString('en')}</strong> source-linked restaurants across four distinctions. <strong>${three.restaurants.length}/${three.reported_total}</strong> three-star entries; <strong>${two?.restaurants.length||0}/${two?.reported_total||'?'}</strong> two-star entries; <strong>${one?.restaurants.length||0}/${one?.reported_total||'?'}</strong> one-star entries; and <strong>${bib?.restaurants.length||0}/${bib?.reported_total||'?'}</strong> Bib Gourmand entries.</p><p class="mich-world-caveat">The three-star directory is a dated full listing. Two-star pages reflect mixed cached Guide editions and still need reconciliation. One-star and Bib Gourmand currently index <strong>${one?.restaurants.length||0} one-star restaurants and ${bib?.restaurants.length||0} Bib Gourmand restaurants</strong> across their first two listing pages. These pages can reflect different cached Guide editions. Bib Gourmand is a separate distinction, <strong>not an additional Star</strong>. Restaurant recognition can change between editions.</p><p class="mich-world-links">${sourceLinks}</p></div>
<div class="mich-world-filters"><label for="mich-world-search">Find a restaurant or city<input id="mich-world-search" type="search" placeholder="Restaurant, city, country…"></label><label for="mich-world-tier">Distinction<select id="mich-world-tier"><option value="all">All four distinctions</option>${groups.map(g=>`<option value="${g.id}">${esc(g.label)} (${g.data.restaurants.length} indexed)</option>`).join('')}</select></label><label for="mich-world-country">Country or territory<select id="mich-world-country"><option value="">All countries and territories</option>${countries.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label><label for="mich-world-sort">Sort by<select id="mich-world-sort"><option value="guide">Michelin Guide listing order</option><option value="name">Restaurant name</option><option value="city">City</option></select></label></div><div class="high39-world-actions"><button type="button" id="high39-world-clear">Clear filters</button><button type="button" id="high39-world-export">Export filtered restaurants (.csv)</button></div><p id="mich-world-count" class="mich-world-count" role="status" aria-live="polite"></p><ul class="michelin-worldwide-grid" id="mich-world-results"></ul><nav class="high39-world-pages" aria-label="Worldwide restaurant directory pages"><button type="button" id="high39-world-prev">← Previous</button><span id="high39-world-page" aria-live="polite"></span><button type="button" id="high39-world-next">Next →</button></nav><section class="mich-world-detail" id="mich-world-detail" hidden aria-live="polite"></section>`;
const search=document.getElementById('mich-world-search'),tier=document.getElementById('mich-world-tier'),country=document.getElementById('mich-world-country'),sort=document.getElementById('mich-world-sort'),list=document.getElementById('mich-world-results'),count=document.getElementById('mich-world-count');
const prev=document.getElementById('high39-world-prev'),next=document.getElementById('high39-world-next'),pager=document.getElementById('high39-world-page');
let currentPage=0,currentFiltered=[],pageSize=24;
function visibleRows(){
 const q=search.value.trim().toLowerCase();
 let rows=all.filter(r=>(tier.value==='all'||r.level===tier.value)&&(!country.value||r.country===country.value)&&(!q||[r.name,r.city,r.country].some(x=>String(x||'').toLowerCase().includes(q))));
 if(sort.value==='name')rows=rows.slice().sort((a,b)=>a.name.localeCompare(b.name));
 if(sort.value==='city')rows=rows.slice().sort((a,b)=>a.city.localeCompare(b.city)||a.name.localeCompare(b.name));
 return rows;
}
function draw(){
 currentFiltered=visibleRows();
 const pages=Math.max(1,Math.ceil(currentFiltered.length/pageSize));currentPage=Math.min(currentPage,pages-1);
 const shown=currentFiltered.slice(currentPage*pageSize,(currentPage+1)*pageSize);
 count.textContent=`Showing ${shown.length} on this page · ${currentFiltered.length.toLocaleString('en')} of ${all.length.toLocaleString('en')} indexed worldwide restaurant records (not a complete global Michelin selection).`;
 pager.textContent=`Page ${currentPage+1} of ${pages}`;prev.disabled=currentPage===0;next.disabled=currentPage>=pages-1;
 list.innerHTML=shown.map(r=>{const c=match(r);const distinction=r.level==='bib'?'Bib Gourmand':'★'.repeat(Number(r.stars));return `<li data-distinction="${esc(r.level)}"><button type="button" class="mich-world-open" data-world-index="${r.worldIndex}" aria-label="Open restaurant record: ${esc(r.name)}">${esc(r.name)}</button><span class="mich-distinction">${esc(distinction)} · ${esc(r.city)}, ${esc(r.country)}</span><span class="mich-world-actions">${window.LLL_MAP_LINK(r.name,r.city,r.country)}<a href="${esc(r.source)}" target="_blank" rel="noopener noreferrer">Michelin Guide source listing ↗</a>${c?`<a href="michelin.html?restaurant=${encodeURIComponent(c.id)}">Chef and restaurant field note ↗</a>`:''}</span></li>`}).join('')||'<li>No restaurants match those filters.</li>';
}
const reset=()=>{search.value='';tier.value='all';country.value='';sort.value='guide';currentPage=0;draw();search.focus()};
const csvEscape=value=>'"'+String(value??'').replace(/"/g,'""')+'"';
const downloadFiltered=()=>{
 const header=['restaurant','city','country_or_territory','distinction','source_url','research_scope'];
 const lines=[header,...currentFiltered.map(r=>[r.name,r.city,r.country,r.distinction,r.source,'Historical mixed-edition Guide snapshot; not current recognition'])];
 const csv='\ufeff'+lines.map(row=>row.map(csvEscape).join(',')).join('\r\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download='michelin-filtered-guide-snapshot.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
document.getElementById('high39-world-clear').addEventListener('click',reset);
document.getElementById('high39-world-export').addEventListener('click',downloadFiltered);
prev.addEventListener('click',()=>{if(currentPage>0){currentPage--;draw();}});
next.addEventListener('click',()=>{if((currentPage+1)*pageSize<currentFiltered.length){currentPage++;draw();}});
const detail=document.getElementById('mich-world-detail');
root.addEventListener('click',ev=>{
  const close=ev.target.closest('[data-world-close]');
  if(close){detail.hidden=true;return;}
  const button=ev.target.closest('[data-world-index]');if(!button)return;
  const row=all[Number(button.dataset.worldIndex)];if(!row)return;
  const linked=match(row);const matchedChef=linked&&(window.MICHELIN_CHEFS||[]).find(c=>c.id===linked.chef);
  const recognition=row.level==='bib'?'Bib Gourmand':('★'.repeat(Number(row.stars))+' · '+row.distinction);
  const slug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,96);
  const imageFile='images/michelin/restaurants/'+slug(row.name)+'--'+slug(row.city)+'.jpg';
  detail.hidden=false;detail.innerHTML=`<figure class="mich-world-image"><img src="${imageFile}" alt="${esc(row.name)} restaurant" loading="lazy" onerror="this.hidden=true;this.parentElement.classList.add('empty')"></figure><button class="mich-world-close" type="button" data-world-close>← Return to directory</button>
    <p class="eyebrow">RESTAURANT FIELD NOTE · GUIDE SNAPSHOT</p><h3>${esc(row.name)}</h3><div class="mich-world-dossier-facts"><div><span>Distinction</span><strong>${esc(recognition)}</strong></div><div><span>City</span><strong>${esc(row.city)}</strong></div><div><span>Country or territory</span><strong>${esc(row.country)}</strong></div></div>
    <h4>Chef and culinary leadership</h4>${matchedChef?`<p><a href="michelin.html?chef=${encodeURIComponent(matchedChef.id)}">${esc(matchedChef.name)} — open chef career profile ↗</a></p>`:'<p>Chef and ownership information has not been individually verified for this restaurant. No person is assigned by assumption.</p>'}
    ${linked?`<p><a href="michelin.html?restaurant=${encodeURIComponent(linked.id)}">Open the curated restaurant history ↗</a></p>`:''}
    <p class="mich-world-caveat">This is a dated directory entry, not a guarantee of the restaurant’s current recognition or management.</p>
    <p>${window.LLL_MAP_LINK(row.name,row.city,row.country)}</p>
    <p><a href="${esc(row.source)}" target="_blank" rel="noopener noreferrer">Visit the source listing on the Michelin Guide ↗</a></p>`;
  detail.scrollIntoView({behavior:'smooth',block:'start'});
});
[search,tier,country,sort].forEach(el=>el.addEventListener(el===search?'input':'change',()=>{currentPage=0;draw();}));draw();window.LLL_HIGH39_MICHELIN_WORLD_READY=true;
})();
