/* High 39 · data-derived programme atlas (research overview, not certification). */
(()=>{'use strict';
 const root=document.getElementById('high39-awards-overview');
 const dataset=window.LLL_AWARD_YEAR_INTEGRITY;
 if(!root||!dataset||!Array.isArray(dataset.programmes))return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const fmt=n=>Number(n||0).toLocaleString('en-US');
 const programmes=dataset.programmes.map(p=>{
  const cats=p.categories||[];
  return {id:p.id,name:p.name,collections:cats.length,rows:cats.reduce((s,c)=>s+(c.recipientRows||0),0),leads:cats.reduce((s,c)=>s+(c.potentialInteriorYears?.length||0),0),sources:cats.filter(c=>c.officialCategoryArchive).length,single:cats.filter(c=>(c.indexedYears||[]).length===1).length};
 }).sort((a,b)=>a.name.localeCompare(b.name));
 let q='',sort='name',expanded=false;
 root.innerHTML=`<div class="high39-overview-head"><div><span class="eyebrow">PROGRAMME ATLAS · RESEARCH INDEX</span><h2>Explore all ${programmes.length} programmes</h2><p>Browse the categories and recipient rows already present in the museum. A connected year or source link is <strong>not</strong> proof that a programme is historically complete.</p></div><div class="high39-overview-number"><strong>${fmt(programmes.length)}</strong><span>programmes indexed</span></div></div>
 <div class="high39-overview-tools"><label for="high39-programme-search">Find a programme<input id="high39-programme-search" type="search" placeholder="Oscars, Nobel, Hugo…"></label><label for="high39-programme-order">Sort by<select id="high39-programme-order"><option value="name">Programme A–Z</option><option value="leads">Most flagged interior years</option><option value="sources">Most organiser-linked categories</option><option value="rows">Most indexed recipients</option></select></label></div>
 <p class="high39-overview-status" role="status" id="high39-overview-status"></p><div class="high39-overview-grid" id="high39-overview-cards"></div><button class="high39-overview-more" type="button" id="high39-overview-more">Show all programmes</button>`;
 const search=root.querySelector('#high39-programme-search'),order=root.querySelector('#high39-programme-order'),cards=root.querySelector('#high39-overview-cards'),more=root.querySelector('#high39-overview-more'),status=root.querySelector('#high39-overview-status');
 function draw(){const rows=programmes.filter(p=>p.name.lllFold().includes(q)).slice();
  if(sort==='leads')rows.sort((a,b)=>b.leads-a.leads||a.name.localeCompare(b.name));
  if(sort==='sources')rows.sort((a,b)=>b.sources-a.sources||a.name.localeCompare(b.name));
  if(sort==='rows')rows.sort((a,b)=>b.rows-a.rows||a.name.localeCompare(b.name));
  const shown=expanded||q?rows:rows.slice(0,16);
  status.textContent=`Showing ${shown.length} of ${rows.length} matching programmes. Figures are indexed research coverage, not certified histories.`;
  cards.innerHTML=shown.map(p=>`<article class="high39-overview-card"><h3>${esc(p.name)}</h3><p>${fmt(p.collections)} categories · ${fmt(p.rows)} recipient rows</p><p>${fmt(p.sources)} organiser-linked categories · ${fmt(p.leads)} flagged interior years</p><button type="button" data-high39-award="${esc(p.id)}" aria-label="Filter categories for ${esc(p.name)}">Inspect its categories →</button></article>`).join('')||'<p>No programme matches this search.</p>';
  more.hidden=q.length>0||rows.length<=16;more.textContent=expanded?'Show fewer programmes':'Show all programmes';
 }
 search.addEventListener('input',()=>{q=search.value.trim().lllFold();draw()});
 order.addEventListener('change',()=>{sort=order.value;draw()});
 more.addEventListener('click',()=>{expanded=!expanded;draw()});
 cards.addEventListener('click',e=>{const btn=e.target.closest('[data-high39-award]');if(!btn)return;const select=document.getElementById('programme');if(!select)return;select.value=btn.dataset.high39Award;select.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('category-grid')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
 draw();window.LLL_HIGH39_AWARDS_OVERVIEW_READY=true;
})();
