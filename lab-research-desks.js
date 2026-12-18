/* Consolidated Awards and Michelin research navigation; reads the existing archives, invents no records. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = n => Number(n || 0).toLocaleString('en-US');
  const awardRooms = {
    'oscars':['awards-2024-2025-film-source-check.html','awards-2026-primary-editions.html'],
    'bafta':['awards-2024-2025-film-source-check.html','awards-2026-primary-editions.html'],
    'globes':['awards-globes-2024-2026.html'],
    'actor-awards':['awards-actors-critics-2025-2026.html'],
    'critics-choice':['awards-actors-critics-2025-2026.html'],
    'tonys':['awards-tonys-2025-2026.html'],
    'booker':['awards-booker-ledger.html'],
    'international-booker':['awards-international-booker-chronicle.html'],
    'pritzker':['awards-pritzker-chronicle.html']
  };
  const initAwards = () => {
    const data=window.LLL_LAB_AWARDS,root=$('awards-research-desk');
    if(!data||!root) return;
    let mode='programmes',visible=12;
    const search=$('lab-awards-search'),filter=$('lab-awards-filter'),results=$('lab-awards-results'),count=$('lab-awards-count'),detail=$('lab-awards-detail'),more=$('lab-awards-more');
    const render=()=>{
      const q=search.value.trim().toLocaleLowerCase(),pick=filter.value;
      let subset=[];
      if(mode==='programmes') {
        subset=data.programmes.filter(p=>(p.name+' '+p.id+' '+p.labelsForAliasReview.join(' ')).toLocaleLowerCase().includes(q) && (pick==='all'||pick==='aliases'&&p.labelsForAliasReview.length>0||pick==='thin'&&p.indexedWinnerEntries<100));
        count.textContent=`${subset.length} of ${data.summary.programmes} programmes · ${fmt(data.summary.indexedWinnerEntriesTotal)} existing indexed recipient rows · no programme certified by this structural audit`;
        results.innerHTML=subset.slice(0,visible).map(p=>`<article class="lab-card"><span class="lab-serial">Programme ${String(p.number).padStart(2,'0')}</span><h3>${esc(p.name)}</h3><p>${fmt(p.indexedCategoryCollections)} category collections · ${fmt(p.indexedWinnerEntries)} recipient rows</p><span class="lab-condition">${p.labelsForAliasReview.length?fmt(p.labelsForAliasReview.length)+' labels to map':'Winner-year review outstanding'}</span><button class="lab-open" type="button" data-award-programme="${esc(p.id)}">Inspect evidence and gaps →</button></article>`).join('')||'<p class="lab-empty">No matching programmes. Try a shorter search or reset the filter.</p>';
        if(more){more.hidden=subset.length<=visible;more.textContent=`Show more programmes (${fmt(subset.length-visible)} remaining)`;}
      } else {
        subset=data.researchRooms.filter(r=>(r.title+' '+r.scope+' '+r.status).toLocaleLowerCase().includes(q));
        count.textContent=`${subset.length} source-linked research rooms · these are scoped audits, not whole-programme certifications`;
        results.innerHTML=subset.map(r=>`<article class="lab-card"><span class="lab-serial">Published source crosswalk</span><h3>${esc(r.title)}</h3><p>${esc(r.scope)}</p><span class="lab-condition">${esc(r.status)}</span><a class="lab-open" href="${esc(r.file)}">Open verified research →</a></article>`).join('')||'<p class="lab-empty">No matching research rooms.</p>';
        if(more) more.hidden=true;
      }
    };
    more?.addEventListener('click',()=>{visible+=12;render();});
    root.querySelectorAll('[data-award-mode]').forEach(b=>b.addEventListener('click',()=>{
      mode=b.dataset.awardMode;visible=12;
      root.querySelectorAll('[data-award-mode]').forEach(x=>{const on=x===b;x.classList.toggle('lab-selected',on);x.setAttribute('aria-pressed',String(on))});
      filter.disabled=mode==='editions';
      detail.innerHTML=mode==='editions'?'<p>Open a research room to read the published winner checks alongside the Master record.</p>':'<p>Select a programme to inspect its indexed categories and remaining source review.</p>';
      render();
    }));
    search.addEventListener('input',()=>{visible=12;render()});filter.addEventListener('change',()=>{visible=12;render()});
    results.addEventListener('click',e=>{
      const b=e.target.closest('[data-award-programme]');if(!b)return;
      const p=data.programmes.find(x=>x.id===b.dataset.awardProgramme);if(!p)return;
      const associated=awardRooms[p.id]||[];
      const aliases=p.labelsForAliasReview.map(t=>`<li>${esc(t)}</li>`).join('');
      detail.innerHTML=`<div class="lab-detail-top"><h3>${esc(p.name)}</h3><span class="lab-condition">Not fully certified</span></div><dl class="lab-stats"><div><dt>Indexed recipient rows</dt><dd>${fmt(p.indexedWinnerEntries)}</dd></div><div><dt>Indexed category collections</dt><dd>${fmt(p.indexedCategoryCollections)}</dd></div><div><dt>Owner-listed categories</dt><dd>${fmt(p.ownerListedCategories)}</dd></div><div><dt>First / last indexed years</dt><dd>${esc(p.earliestIndexedYear??'—')}–${esc(p.latestIndexedYear??'—')}</dd></div></dl><p>These inventory counts are not proof that every active category was awarded in every year. Source reconciliation and historical category aliases remain to be checked.</p>${aliases?`<details><summary>Review ${fmt(p.labelsForAliasReview.length)} category-name mapping leads</summary><ul class="lab-aliases">${aliases}</ul></details>`:'<p>No exact-label review leads were flagged by this particular comparison; full source verification is still outstanding.</p>'}<div class="lab-detail-links"><a href="awards-coverage-desk.html">View comprehensive category audit →</a>${associated.map(link=>`<a href="${esc(link)}">Source-linked ceremony research →</a>`).join('')}</div>`;
      detail.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    render();
  };
  const initMichelin=()=>{
    const data=window.LLL_LAB_MICHELIN,root=$('michelin-edition-desk');if(!data||!root)return;
    const search=$('lab-michelin-search'),year=$('lab-michelin-year'),results=$('lab-michelin-results'),count=$('lab-michelin-count'),detail=$('lab-michelin-detail');
    const render=()=>{
      const q=search.value.trim().toLocaleLowerCase(),yy=year.value;
      const subset=data.editions.filter(x=>(x.region+' '+x.scope+' '+x.editionYear).toLocaleLowerCase().includes(q)&&(yy==='all'||String(x.editionYear)===yy));
      count.textContent=`${subset.length} dated editions across ${data.summary.regionsRepresented} geographic areas · ${fmt(data.summary.namedEditionRows)} edition rows (not unique worldwide restaurants)`;
      results.innerHTML=subset.map((e,i)=>`<article class="lab-card"><span class="lab-serial">MICHELIN Guide ${e.editionYear}</span><h3>${esc(e.region)}</h3><p>${fmt(e.namedRows)} named records · ${fmt(e.namedStarredRows)} Starred</p><span class="lab-condition">${e.completeNamedSelectionClaim?'Full named regional edition':'Partial regional distinction coverage'}</span><button class="lab-open" type="button" data-michelin-edition="${esc(e.page)}">Inspect edition →</button></article>`).join('')||'<p class="lab-empty">No editions match this location and year.</p>';
    };
    search.addEventListener('input',render);year.addEventListener('change',render);
    results.addEventListener('click',e=>{
      const b=e.target.closest('[data-michelin-edition]');if(!b)return;
      const r=data.editions.find(x=>x.page===b.dataset.michelinEdition);if(!r)return;
      let counts=Object.entries(r.classCounts).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${fmt(v)}</dd></div>`).join('');
      detail.innerHTML=`<div class="lab-detail-top"><h3>${esc(r.region)} · ${r.editionYear}</h3><span class="lab-condition">Historical Guide edition</span></div><p><strong>${fmt(r.namedRows)} named restaurant entries</strong> in this edition, including ${fmt(r.namedStarredRows)} Starred entries. ${esc(r.scope)}. This is not a guarantee of restaurants' current distinctions.</p><dl class="lab-stats">${counts}</dl><div class="lab-detail-links"><a href="${esc(r.page)}">Browse every indexed entry in this edition →</a>${r.organiserUrl?`<a href="${esc(r.organiserUrl)}" rel="noopener noreferrer" target="_blank">Official edition source ↗</a>`:''}</div><p class="lab-small">Other Guide regions are not automatically covered. Editions from multiple years are deliberately kept separate.</p>`;
      detail.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    const world=$('lab-world-summary');
    if(world)world.textContent='Separate worldwide mixed-year directory: '+data.mixedYearWorldSnapshots.map(x=>`${fmt(x.indexedNamedEntries)} ${x.distinction}`).join(' · ')+'. These entries are not a certified current global census.';
    const missing=$('lab-missing-regions');
    if(missing)missing.innerHTML=data.notAuditedHere.map(x=>`<li>${esc(x)}</li>`).join('');
    const link=root.querySelector('[data-lab-chefs]');
    link?.addEventListener('click',e=>{e.preventDefault();document.querySelector('.mich-tab[data-tab="chefs"]')?.click();$('mich-chefs')?.scrollIntoView({block:'start'});});
    render();
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>{initAwards();initMichelin()},{once:true});
  else {initAwards();initMichelin()}
})();
