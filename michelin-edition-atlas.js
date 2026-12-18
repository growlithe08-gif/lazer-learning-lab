/* Lazer Learning Lab High 18 — five dated editions, one searchable archival table.
 * Reads the existing regional publisher rosters. Does not equate a Guide edition
 * with live recognition, a closure, a new restaurant, or a chef's personal star. */
(() => {
  'use strict';
  const root = document.getElementById('michelin-edition-atlas');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,
    character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const normalized = value => String(value ?? '').normalize('NFKD')
    .replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const displayNumber = value => Number(value).toLocaleString('en-US');
  const encoded = value => encodeURIComponent(String(value ?? ''));
  const labels = {three:'Three Stars',two:'Two Stars',one:'One Star',bib:'Bib Gourmand',selected:'Selected'};
  const tiers = {'Three Stars':'three','Two Stars':'two','One Star':'one','Bib Gourmand':'bib','Selected':'selected', '3 Stars':'three','2 Stars':'two','1 Star':'one'};
  const configs = [
    {key:'sg26',region:'Singapore',year:2026,city:'Singapore',data:window.LLL_MICHELIN_SG_2026,page:'michelin.html#edition-singapore-2026',complete:true},
    {key:'dxb26',region:'Dubai',year:2026,city:'Dubai',data:window.LLL_MICHELIN_DUBAI_2026,page:'michelin.html#edition-dubai-2026',complete:true},
    {key:'hk26',region:'Hong Kong & Macau',year:2026,city:null,data:window.LLL_MICHELIN_HK_MO_2026,page:'michelin.html#edition-hk-macau-2026',complete:false},
    {key:'my26',region:'Kuala Lumpur & Penang',year:2026,city:null,data:window.LLL_MICHELIN_MALAYSIA_2026,page:'michelin.html#edition-malaysia-2026',complete:true},
    {key:'my27',region:'Kuala Lumpur & Penang',year:2027,city:null,data:window.LLL_MICHELIN_MALAYSIA_2027,page:'michelin.html#edition-malaysia-2027',complete:true}
  ];
  const editions = configs.filter(config => config.data && Array.isArray(config.data.restaurants));
  if (editions.length !== 5) {
    root.innerHTML = '<p role="status">The complete five-edition local dataset is unavailable. Open an individual edition above to continue exploring.</p>';
    return;
  }
  const entries = editions.flatMap(config => config.data.restaurants.map((record, sourcePosition) => {
    const tier = tiers[record.distinction || record.category];
    return {
      id:`${config.key}-${sourcePosition}`, key:config.key, region:config.region, year:config.year,
      city:record.city || record.region || config.city || '', name:record.name,
      tier:tier || 'unclassified', distinction:labels[tier] || record.distinction || record.category || 'Unclassified',
      green:Boolean(record.greenStar || record.green), change:record.change || '',
      newInEdition:Boolean(record.newInEdition), promoted:Boolean(record.promoted),
      page:config.page, complete:config.complete, source:record.source || config.data.source,
      sourcePosition, matched:[],
    };
  }));
  const entryKey = record => `${normalized(record.name)}|${normalized(record.city)}`;
  const malaysia = entries.filter(record => record.key === 'my26' || record.key === 'my27');
  const malaysiaByYear = {2026:new Map(), 2027:new Map()};
  malaysia.forEach(record => malaysiaByYear[record.year].set(entryKey(record),record));
  // High 39: exact restaurant-name-and-city comparison only. No inference about openings or closures.
  const diff2026=malaysia.filter(r=>r.year===2026), diff2027=malaysia.filter(r=>r.year===2027);
  const transitions=diff2027.map(r=>({after:r,before:malaysiaByYear[2026].get(entryKey(r))||null}));
  const paired=transitions.filter(x=>x.before);
  const changed=paired.filter(x=>x.before.tier!==x.after.tier);
  const unpaired27=transitions.filter(x=>!x.before);
  const unpaired26=diff2026.filter(x=>!malaysiaByYear[2027].has(entryKey(x)));
  const officialMalaysia2027='https://guide.michelin.com/sg/en/article/michelin-guide-ceremony/highlights-from-the-michelin-guide-kuala-lumpur-penang-2027-restaurant-selection';
  const honours=window.LLL_MICHELIN_MALAYSIA_2027?.specialAwards||[];
  const honoursHTML=`<section class="high39-special-honours" aria-label="Michelin Malaysia 2027 special honours"><span class="lab-kicker">SOURCE-VERIFIED · 2027 GUIDE</span><h4>People and achievements behind the selection</h4><p>The four special honours listed by the publisher are separate from restaurant stars. They recognize contributions in kitchen leadership, service, wine and opening concepts.</p><div class="high39-honours-grid">${honours.map(h=>`<article><strong>${escapeHTML(h.award)}</strong><span>${escapeHTML(h.recipient)}</span><small>${escapeHTML(h.restaurant)}</small></article>`).join('')}</div><p><a href="${officialMalaysia2027}" target="_blank" rel="noopener noreferrer">Read the Michelin Guide's official 2027 honours and selection →</a></p></section>`;
  const comparisonHTML=`<details class="high39-edition-compare"><summary>Compare Kuala Lumpur & Penang 2026 and 2027 rosters</summary>
    <p>This compares exact restaurant names and cities in two retained published editions. Different naming or an unmatched entry does not prove opening, closure or loss of recognition.</p>
    <div class="high39-comparison-stats"><span><strong>${paired.length}</strong> matched across both</span><span><strong>${changed.length}</strong> changed categories among matches</span><span><strong>${unpaired27.length}</strong> 2027 entries without exact 2026 match</span><span><strong>${unpaired26.length}</strong> 2026 entries without exact 2027 match</span></div>
    <h4>Matched records with differing classifications</h4>
    <div class="high39-comparison-table"><table><thead><tr><th>Restaurant</th><th>City</th><th>2026</th><th>2027</th></tr></thead><tbody>${changed.map(x=>`<tr><th>${escapeHTML(x.after.name)}</th><td>${escapeHTML(x.after.city)}</td><td>${escapeHTML(x.before.distinction)}</td><td>${escapeHTML(x.after.distinction)}</td></tr>`).join('')||'<tr><td colspan="4">No category changes among exact matches.</td></tr>'}</tbody></table></div>
    <p>Publication-year comparison only. The publisher is the authority on distinctions, and both original edition rosters remain available below.</p></details>`;
  window.LLL_HIGH39_MICHELIN_EDITION_COMPARISON=Object.freeze({matches:paired.length,classificationChanges:changed.length,unmatched2027:unpaired27.length,unmatched2026:unpaired26.length});
  const curated = window.MICHELIN_RESTAURANTS || [];
  const chefs = window.MICHELIN_CHEFS || [];
  const locationMatch = (edition, restaurant) => normalized(edition.city) === normalized(restaurant.city) &&
    (!restaurant.country || (
      edition.city === 'Singapore' && normalized(restaurant.country) === 'singapore' ||
      edition.city === 'Dubai' && ['unitedarabemirates','uae'].includes(normalized(restaurant.country)) ||
      ['Hong Kong','Macau'].includes(edition.city) && normalized(restaurant.country).includes(normalized(edition.city)) ||
      ['Kuala Lumpur','Penang'].includes(edition.city) && normalized(restaurant.country) === 'malaysia'
    ));
  entries.forEach(edition => {
    edition.matched = curated.filter(restaurant => normalized(restaurant.name) === normalized(edition.name)
      && locationMatch(edition,restaurant));
  });
  const curatedMatches = restaurant => entries.filter(record => normalized(record.name) === normalized(restaurant.name)
    && locationMatch(record, restaurant));
  window.LLL_MICHELIN_ATLAS = Object.freeze({
    count:entries.length, editionCount:editions.length,
    findCuratedMatches:curatedMatches,
    hrefFor:record => `michelin.html?editionId=${encoded(record.key)}&editionPlace=${encoded(record.name)}#michelin-edition-atlas`
  });
  const editionChoice = config => `${config.region} · ${config.year}`;
  const sourceAudit = [
    {type:'full',title:'Complete named editions',detail:'Singapore, Dubai and both Kuala Lumpur–Penang editions include all named Starred, Bib and Selected rows from their retained rosters.'},
    {type:'partial',title:'Hong Kong & Macau partial index',detail:'111 locally indexed rows include all 98 Starred establishments and Macau’s 13 Bib Gourmands. The official 2026 selection comprises 278 establishments; Hong Kong Bib and Selected rows are not yet fully transcribed.'},
    {type:'snapshot',title:'Worldwide listings are separate',detail:'Three-, Two-, One-Star and Bib worldwide snapshot pages have different dates and incomplete coverage. They are not merged into this regional year-by-year table.'},
  ];
  root.innerHTML = `
    <div class="mich-atlas-heading"><div><span class="lab-kicker">REGIONAL ARCHIVE · FIVE EDITIONS</span><h3 id="mich-atlas-title">The edition atlas</h3><p>Find a restaurant across dated Guide publications, compare Malaysian selections and follow documented chef dossiers. Browse exactly the rows indexed here, without claiming live rankings or global completeness.</p></div><div class="mich-atlas-metrics"><strong>${displayNumber(entries.length)}</strong><span>regional edition records</span><small>5 editions · 4 geographic areas</small></div></div>
    ${comparisonHTML}
    ${honoursHTML}
    <div class="mich-atlas-controls">
      <label for="mich-atlas-query">Restaurant or location<input id="mich-atlas-query" type="search" placeholder="Search 850 edition entries" autocomplete="off"></label>
      <label for="mich-atlas-edition">Published edition<select id="mich-atlas-edition"><option value="all">All five editions</option>${editions.map(e=>`<option value="${e.key}">${escapeHTML(editionChoice(e))}</option>`).join('')}</select></label>
      <label for="mich-atlas-city">City or region<select id="mich-atlas-city"><option value="all">All indexed cities</option>${[...new Set(entries.map(r=>r.city))].sort().map(city=>`<option value="${escapeHTML(city)}">${escapeHTML(city)}</option>`).join('')}</select></label>
      <label for="mich-atlas-tier">Guide distinction<select id="mich-atlas-tier"><option value="all">All distinctions</option>${Object.entries(labels).map(([key,label])=>`<option value="${key}">${escapeHTML(label)}</option>`).join('')}<option value="green">Green Star (overlapping)</option></select></label>
      <label for="mich-atlas-sort">Display order<select id="mich-atlas-sort"><option value="edition">Edition / publisher order</option><option value="name">Restaurant A–Z</option><option value="year">Newest edition first</option><option value="tier">Distinction</option></select></label>
      <button id="mich-atlas-reset" type="button">Clear filters</button>
    </div>
    <div class="mich-atlas-status-row"><p id="mich-atlas-count" role="status" aria-live="polite"></p><p id="mich-atlas-scope">Historical distinctions only · no inferred openings, closures or employment.</p></div>
    <ol class="mich-atlas-results" id="mich-atlas-results" aria-label="Restaurants in published regional editions"></ol>
    <nav class="mich-atlas-pages" aria-label="Edition atlas pagination"><button id="mich-atlas-prev" type="button">← Previous</button><span id="mich-atlas-page"></span><button id="mich-atlas-next" type="button">Next →</button></nav>
    <section class="mich-atlas-detail" id="mich-atlas-detail" aria-label="Selected restaurant archival details" aria-live="polite" hidden tabindex="-1"></section>
    <details class="mich-atlas-method"><summary>Coverage and provenance — what can this archive establish?</summary>${sourceAudit.map(x=>`<div><strong>${escapeHTML(x.title)}</strong><p>${escapeHTML(x.detail)}</p></div>`).join('')}<p>The same restaurant may appear in two edition years. Counts refer to <em>records</em>, not unique restaurants or chef awards. A listing absent from a different year is not evidence of a closure or of losing a distinction. Check the original publisher before making time-sensitive plans.</p><p><a href="https://guide.michelin.com/en/article/michelin-guide-ceremony/hong-kong-and-macau-full-selection-release-2026" target="_blank" rel="noopener noreferrer">Official Hong Kong & Macau 2026 selection summary ↗</a> · <a href="https://guide.michelin.com/ph/en/article/michelin-guide-ceremony/highlights-from-the-michelin-guide-kuala-lumpur-penang-2027-restaurant-selection" target="_blank" rel="noopener noreferrer">Official Malaysia 2027 highlights ↗</a></p></details>`;
  const query=$('mich-atlas-query'), edition=$('mich-atlas-edition'),city=$('mich-atlas-city'),tier=$('mich-atlas-tier'),sort=$('mich-atlas-sort');
  const list=$('mich-atlas-results'),count=$('mich-atlas-count'),pages=$('mich-atlas-page'),prev=$('mich-atlas-prev'),next=$('mich-atlas-next'),detail=$('mich-atlas-detail');
  let page=0;
  const PAGE_SIZE=20;
  const state=()=>({q:query.value.toLocaleLowerCase().trim(),edition:edition.value,city:city.value,tier:tier.value,sort:sort.value});
  function filtered(){
    const p=state();
    const results=entries.filter(record=>(p.edition==='all'||p.edition===record.key)
      &&(p.city==='all'||p.city===record.city)
      &&(p.tier==='all'||p.tier==='green'&&record.green||p.tier===record.tier)
      &&(!p.q||[record.name,record.city,record.region,String(record.year),record.distinction].some(value=>value.toLocaleLowerCase().includes(p.q))));
    if(p.sort==='name')results.sort((a,b)=>a.name.localeCompare(b.name)||a.year-b.year);
    else if(p.sort==='year')results.sort((a,b)=>b.year-a.year||a.region.localeCompare(b.region)||a.name.localeCompare(b.name));
    else if(p.sort==='tier')results.sort((a,b)=>['three','two','one','bib','selected'].indexOf(a.tier)-['three','two','one','bib','selected'].indexOf(b.tier)||a.name.localeCompare(b.name));
    return results;
  }
  const iconFor = record => record.tier==='bib'?'Bib Gourmand':record.tier==='selected'?'Guide Selected':'★'.repeat({three:3,two:2,one:1}[record.tier] || 0);
  const matchLine = record => {
    if(!record.matched.length)return '';
    const associated=[...new Set(record.matched.map(r=>chefs.find(c=>c.id===r.chef)?.name).filter(Boolean))];
    return `<span class="mich-atlas-chef">Curated field note${associated.length?': '+escapeHTML(associated.join(', ')):''}</span>`;
  };
  function draw(){
    const results=filtered(),max=Math.max(1,Math.ceil(results.length/PAGE_SIZE));
    if(page>=max)page=max-1;
    const subset=results.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE);
    count.textContent=`Showing ${displayNumber(results.length)} of ${displayNumber(entries.length)} dated edition records`;
    list.innerHTML=subset.map(record=>`<li class="mich-atlas-tile"><div class="mich-atlas-tile-top"><span>${escapeHTML(record.city)} · ${record.year}</span><span class="mich-atlas-distinction">${escapeHTML(iconFor(record))}${record.green?' · Green Star':''}</span></div><h4>${escapeHTML(record.name)}</h4><p>${escapeHTML(record.region)} · ${escapeHTML(record.distinction)}</p>${matchLine(record)}<button data-atlas-id="${escapeHTML(record.id)}" type="button" aria-label="Inspect ${escapeHTML(record.name)} in ${record.year} edition">Open edition record →</button></li>`).join('')||'<li class="mich-atlas-noresults">No entries match these filters. Try clearing the location or distinction.</li>';
    pages.textContent=`Page ${page+1} of ${max}`;
    prev.disabled=page===0;next.disabled=page>=max-1;
    detail.hidden=true;
  }
  function renderDetail(record,focus=true){
    if(!record)return;
    const counterpart=record.key==='my26'?malaysiaByYear[2027].get(entryKey(record)):
      record.key==='my27'?malaysiaByYear[2026].get(entryKey(record)):null;
    let comparison='';
    if(record.key==='my26'||record.key==='my27') {
      const otherYear=record.year===2026?2027:2026;
      comparison=counterpart
        ?`<p class="mich-atlas-comparison"><strong>${otherYear} edition:</strong> ${escapeHTML(counterpart.distinction)} for the exact same named restaurant and city. <button type="button" data-atlas-id="${escapeHTML(counterpart.id)}">View the ${otherYear} entry →</button></p>`
        :`<p class="mich-atlas-comparison"><strong>${otherYear} edition:</strong> No exact name-and-city match in the retained roster. This is <em>not</em> evidence of closure, removal, or a distinction change.</p>`;
    }
    const profiles=record.matched.map(restaurant=>{
      const chef=chefs.find(c=>c.id===restaurant.chef);
      return `<li><a href="michelin.html?restaurant=${encoded(restaurant.id)}">${escapeHTML(restaurant.name)} · curated restaurant field note</a>${chef?` · <a href="michelin.html?chef=${encoded(chef.id)}">${escapeHTML(chef.name)} · career dossier</a>`:''}</li>`;
    });
    detail.innerHTML=`<button type="button" data-atlas-close class="mich-atlas-close">← Close record</button><span class="lab-kicker">${escapeHTML(record.region.toUpperCase())} · ${record.year} EDITION</span><h4>${escapeHTML(record.name)}</h4><dl class="mich-atlas-facts"><div><dt>Recorded distinction</dt><dd>${escapeHTML(record.distinction)}${record.green?' · Green Star':''}</dd></div><div><dt>Location</dt><dd>${escapeHTML(record.city)}</dd></div><div><dt>Edition coverage</dt><dd>${record.complete?'Full named selection':'Partial local transcription'}</dd></div><div><dt>Publication year</dt><dd>${record.year}</dd></div></dl>${record.change?`<p class="mich-atlas-editorial">Source ledger note: ${escapeHTML(record.change)}</p>`:''}${comparison}${profiles.length?`<h5>Linked local dossiers</h5><ul>${profiles.join('')}</ul><p class="mich-atlas-caution">The chef link is sourced from our separately curated restaurant dossier, not evidence of the chef’s employment in this Guide edition.</p>`:`<p>Chef leadership is not attributed: no verified same-name, same-city curated profile is linked to this record.</p>`}<div class="mich-atlas-detail-links"><a href="${escapeHTML(record.page)}">Browse the regional edition →</a><a href="${escapeHTML(record.source)}" target="_blank" rel="noopener noreferrer">Published roster source ↗</a>${record.key==='my27'?'<a href="https://guide.michelin.com/ph/en/article/michelin-guide-ceremony/highlights-from-the-michelin-guide-kuala-lumpur-penang-2027-restaurant-selection" target="_blank" rel="noopener noreferrer">Official Michelin 2027 highlights ↗</a>':''}<a href="${escapeHTML(window.LLL_MICHELIN_ATLAS.hrefFor(record))}">Permalink to this archived record →</a></div><p class="mich-atlas-caution">A dated Guide record, not confirmation of today’s distinction, operating status, price or chef.</p>`;
    detail.hidden=false;
    if(focus){detail.focus({preventScroll:true});detail.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}
  }
  root.addEventListener('click', event=>{
    if(event.target.closest('[data-atlas-close]')){detail.hidden=true;return;}
    const button=event.target.closest('[data-atlas-id]');
    if(button)renderDetail(entries.find(entry=>entry.id===button.dataset.atlasId));
  });
  [query,edition,city,tier,sort].forEach(el=>el.addEventListener(el===query?'input':'change',()=>{page=0;draw();}));
  $('mich-atlas-reset').addEventListener('click',()=>{query.value='';edition.value='all';city.value='all';tier.value='all';sort.value='edition';page=0;draw();query.focus();});
  prev.addEventListener('click',()=>{page=Math.max(0,page-1);draw();root.scrollIntoView({behavior:'auto',block:'start'});});
  next.addEventListener('click',()=>{page++;draw();root.scrollIntoView({behavior:'auto',block:'start'});});
  const params=new URLSearchParams(location.search);
  const initId=params.get('editionId'),initPlace=params.get('editionPlace');
  if(initId&&editions.some(e=>e.key===initId))edition.value=initId;
  if(initPlace)query.value=initPlace;
  draw();
  if(initPlace){
    const exact=entries.find(record=>record.key===edition.value&&normalized(record.name)===normalized(initPlace));
    if(exact)renderDetail(exact,false);
  }
})();
