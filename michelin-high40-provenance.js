/* High 40 — Michelin dated-edition/source-snapshot crosswalk.
 * Never treats a missing match as unlisted by Michelin, nor a difference between
 * edition years as a promotion or loss. All records are already in the site. */
(() => {
 'use strict';
 const mount = document.getElementById('high40-michelin-provenance');
 if (!mount) return;
 const norm = s => String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/[^a-z0-9]/g,'');
 const escape = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const tiers = {'Three Stars':'three','3 Stars':'three','Two Stars':'two','2 Stars':'two','One Star':'one','1 Star':'one','Bib Gourmand':'bib','Selected':'selected'};
 const editions=[
  ['Singapore · 2026',2026,'Singapore',window.LLL_MICHELIN_SG_2026,'michelin.html#edition-singapore-2026'],
  ['Dubai · 2026',2026,'Dubai',window.LLL_MICHELIN_DUBAI_2026,'michelin.html#edition-dubai-2026'],
  ['Hong Kong & Macau · 2026',2026,'Hong Kong and Macau',window.LLL_MICHELIN_HK_MO_2026,'michelin.html#edition-hk-macau-2026'],
  ['Kuala Lumpur & Penang · 2026',2026,'Malaysia',window.LLL_MICHELIN_MALAYSIA_2026,'michelin.html#edition-malaysia-2026'],
  ['Kuala Lumpur & Penang · 2027',2027,'Malaysia',window.LLL_MICHELIN_MALAYSIA_2027,'michelin.html#edition-malaysia-2027']
 ];
 const snapshots=[
  ['three',window.MICHELIN_WORLDWIDE],['two',window.MICHELIN_TWO_STAR],
  ['one',window.MICHELIN_ONE_STAR],['bib',window.MICHELIN_BIB_GOURMAND]
 ];
 if(editions.some(x=>!x[3]?.restaurants)||snapshots.some(x=>!x[1]?.restaurants)){
  mount.textContent='The crosswalk requires all five edition rosters and four worldwide snapshot groups. The dated regional editions remain available above.';return;
 }
 const snapshotMap=new Map();
 for(const [tier,source] of snapshots){for(const r of source.restaurants){
  const key=norm(r.name)+'|'+norm(r.city||r.region||'');
  if(!snapshotMap.has(key))snapshotMap.set(key,[]);
  snapshotMap.get(key).push({name:r.name,tier,source:r.source||source.source});
 }}
 const rows=[];
 for(const [region,year,location,source,href] of editions){for(const r of source.restaurants){
  const city=r.city||r.region||(location==='Singapore'||location==='Dubai'?location:'');
  const tier=tiers[r.distinction||r.category]||'other';
  const matches=snapshotMap.get(norm(r.name)+'|'+norm(city))||[];
  const exactTier=matches.find(x=>x.tier===tier);
  const status=exactTier?'matching-tier':matches.length?'different-tier':'not-in-cached-snapshot';
  rows.push({region,year,name:r.name,city,tier,distinction:r.distinction||r.category||'Other',status,compare:matches.map(x=>x.tier).join(', '),source:r.source||source.source,href});
 }}
 const stats={total:rows.length,matchingTier:rows.filter(r=>r.status==='matching-tier').length,
  differentTier:rows.filter(r=>r.status==='different-tier').length,
  unmatched:rows.filter(r=>r.status==='not-in-cached-snapshot').length,
  editions:editions.map(([name],i)=>({name,rows:rows.filter(r=>r.region===name).length}))};
 window.LLL_HIGH40_MICHELIN_CROSSWALK=Object.freeze(stats);
 mount.innerHTML=`<div class="high40-provenance-head"><div><span class="eyebrow">EDITORIAL COMPARISON · SOURCE PROVENANCE</span><h3>Where do the restaurant records come from?</h3><p>The five dated regional editions contain <strong>${stats.total.toLocaleString()}</strong> records. Compare them with four separately collected, mixed-edition worldwide directory snapshots. A match confirms only that the same name and city appear in both archived datasets.</p></div></div>
  <div class="high40-provenance-stats"><article><strong>${stats.matchingTier}</strong><span>Exact city, name and tier match</span></article><article><strong>${stats.differentTier}</strong><span>Same name and city, different snapshot tier</span></article><article><strong>${stats.unmatched}</strong><span>No exact match in retained snapshots</span></article></div>
  <p class="high40-provenance-caution">The worldwide One-Star and Bib Gourmand indexes contain only two source pages each. <strong>Unmatched does not mean unlisted</strong> in the current Michelin Guide. Differences across publication dates do not prove promotions or demotions.</p>
  <div class="high40-provenance-controls"><label for="high40-provenance-search">Find a restaurant<input id="high40-provenance-search" type="search" placeholder="Restaurant or city"></label>
   <label for="high40-provenance-edition">Regional edition<select id="high40-provenance-edition"><option value="all">All five editions</option>${editions.map(([r])=>`<option value="${escape(r)}">${escape(r)}</option>`).join('')}</select></label>
   <label for="high40-provenance-status">Comparison result<select id="high40-provenance-status"><option value="all">All results</option><option value="matching-tier">Matching tier</option><option value="different-tier">Different tier</option><option value="not-in-cached-snapshot">No exact snapshot match</option></select></label>
   <button type="button" id="high40-provenance-clear">Clear</button><button type="button" id="high40-provenance-export">Export filtered CSV</button></div>
  <p id="high40-provenance-count" role="status" aria-live="polite"></p>
  <div class="high40-provenance-table"><table><thead><tr><th>Restaurant</th><th>City</th><th>Edition</th><th>Recorded distinction</th><th>Snapshot comparison</th><th>Source</th></tr></thead><tbody id="high40-provenance-rows"></tbody></table></div>
  <nav class="high40-provenance-pages" aria-label="Crosswalk result pages"><button type="button" id="high40-provenance-prev">Previous</button><span id="high40-provenance-page"></span><button type="button" id="high40-provenance-next">Next</button></nav>
  <details class="high40-provenance-method"><summary>What counts as an exact match?</summary><p>The comparison normalises punctuation and accents, then matches restaurant names and recorded cities. It does not merge different names, infer culinary distinctions, or regard regional omissions as an official status change. Dated editions may list the same restaurant in consecutive years. Compare the publisher's original announcement to understand actual award changes.</p><p><a href="https://guide.michelin.com/en/restaurants/1-star-michelin" target="_blank" rel="noopener noreferrer">Official worldwide Michelin search</a></p></details>`;
 const $=id=>document.getElementById(id);
 const search=$('high40-provenance-search'),edition=$('high40-provenance-edition'),status=$('high40-provenance-status');
 const body=$('high40-provenance-rows'),count=$('high40-provenance-count'),pageLabel=$('high40-provenance-page'),prev=$('high40-provenance-prev'),next=$('high40-provenance-next');
 let current=0;const pageSize=18;
 const filtered=()=>{const q=norm(search.value);return rows.filter(r=>(edition.value==='all'||r.region===edition.value)&&(status.value==='all'||r.status===status.value)&&(!q||[r.name,r.city,r.region,r.distinction].some(v=>norm(v).includes(q))))};
 const render=()=>{
  const records=filtered(),max=Math.max(1,Math.ceil(records.length/pageSize));current=Math.min(current,max-1);
  count.textContent=`${records.length} dated edition records match. This is a source comparison, not an additional worldwide restaurant count.`;
  pageLabel.textContent=`Page ${current+1} of ${max}`;prev.disabled=current===0;next.disabled=current>=max-1;
  body.innerHTML=records.slice(current*pageSize,(current+1)*pageSize).map(r=>`<tr><th>${escape(r.name)}</th><td>${escape(r.city)}</td><td><a href="${escape(r.href)}">${escape(r.region)}</a></td><td>${escape(r.distinction)}</td><td>${r.status==='matching-tier'?'Same tier in both indexed sources':r.status==='different-tier'?`Different archived tier (${escape(r.compare)})`:'No exact cached snapshot match'}</td><td><a href="${escape(r.source)}" target="_blank" rel="noopener noreferrer">Original source</a></td></tr>`).join('')||'<tr><td colspan="6">No entries match these filters.</td></tr>';
 };
 for(const input of [search,edition,status])input.addEventListener(input===search?'input':'change',()=>{current=0;render()});
 $('high40-provenance-clear').addEventListener('click',()=>{search.value='';edition.value='all';status.value='all';current=0;render();search.focus()});
 prev.addEventListener('click',()=>{if(current>0){current--;render()}});
 next.addEventListener('click',()=>{current++;render()});
 $('high40-provenance-export').addEventListener('click',()=>{
  const quote=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
  const header=['Restaurant','City','Edition','Year','Distinction','Crosswalk status','Retained worldwide tier(s)','Publisher source'];
  const data=filtered().map(r=>[r.name,r.city,r.region,r.year,r.distinction,r.status,r.compare,r.source]);
  const csv='\ufeff'+[header,...data].map(r=>r.map(quote).join(',')).join('\r\n');
  const object=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=object;a.download='michelin-regional-source-crosswalk.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(object),1000);
 });
 render();
})();
