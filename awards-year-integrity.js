/* Awards Year-by-Year Workbench. Built from observed Master rows, never infers absent winners. */
(()=>{'use strict';
const data=window.LLL_AWARD_YEAR_INTEGRITY,root=document.getElementById('awy-workbench');if(!data||!root)return;
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=x=>Number(x||0).toLocaleString('en-US');
const prog=$('awy-programme'),query=$('awy-search'),filter=$('awy-filter'),list=$('awy-categories'),detail=$('awy-detail'),more=$('awy-more'),count=$('awy-count');
let current=null,selected=null,shown=12,chosenYear=null;
for(const p of data.programmes){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;prog.append(o)}
function findCurrent(){current=data.programmes.find(x=>x.id===prog.value)||data.programmes[0]}
function matched(){const q=query.value.trim().toLocaleLowerCase();return current.categories.filter(c=>{
 if(q && !(c.label+' '+c.group+' '+c.id).toLocaleLowerCase().includes(q))return false;
 switch(filter.value){case 'leads':return c.potentialInteriorYears.length>0;case 'single':return c.indexedYears.length===1;case 'source':return Boolean(c.officialCategoryArchive);case 'no-source':return !c.officialCategoryArchive;default:return true}
})}
function url(id,cat,year){const qp=new URLSearchParams({award:id});if(year)qp.set('year',String(year));if(cat)qp.set('category',cat);return 'awards-ceremonies.html?'+qp.toString()}
function selectCategory(id){selected=current.categories.find(c=>c.id===id)||null;chosenYear=null;renderDetail();list.querySelectorAll('[data-awy-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.awyCategory===id)))}
function renderList(){const sub=matched();count.textContent=`${sub.length} category collections in ${current.name} · ${number(current.metrics.recipients)} recipient rows · ${number(current.metrics.potentialInteriorYears)} interior-year research leads (not confirmed missing awards)`;
 list.innerHTML=sub.slice(0,shown).map(c=>`<button type="button" class="awy-cat" data-awy-category="${esc(c.id)}" aria-pressed="${String(selected?.id===c.id)}"><strong>${esc(c.label)}</strong><small>${number(c.recipientRows)} indexed recipients · ${number(c.indexedYears.length)} observed years${c.potentialInteriorYears.length?' · '+number(c.potentialInteriorYears.length)+' review leads':''}</small></button>`).join('')||'<p class="awy-empty">No categories match this filter.</p>';
 more.hidden=sub.length<=shown;if(!more.hidden)more.textContent=`Show more categories (${sub.length-shown} remaining)`;
}
function renderDetail(){if(!selected){detail.innerHTML='<p>Select a category to inspect its observed history, possible year gaps, documented exceptions and source links.</p>';return}
 const c=selected, years=c.indexedYears, first=c.earliest,last=c.latest;
 const exceptions=c.documentedExceptions||{},present=new Set(years), leads=new Set(c.potentialInteriorYears);
 const timeline=first==null?'':Array.from({length:last-first+1},(_,i)=>{
   const yr=first+i,status=present.has(yr)?'observed':exceptions[yr]?'exception':'lead';
   return `<button type="button" class="awy-year ${status}" data-awy-year="${yr}" aria-pressed="${String(yr===chosenYear)}" title="${yr}: ${status==='observed'?'indexed recipient record':status==='exception'?'documented exception':'investigate only'}">${yr}</button>`
 }).join('');
 detail.innerHTML=`<h3>${esc(c.label)}</h3><p>${esc(current.name)}${c.group?' · '+esc(c.group):''}</p><div class="awy-metrics"><span>${number(c.recipientRows)} recipient rows</span><span>${number(years.length)} observed years</span><span>${number(c.potentialInteriorYears.length)} review leads</span><span>${number(Object.keys(exceptions).length)} documented exceptions</span></div><p><strong>Observed range:</strong> ${first??'none'}${last&&last!==first?'–'+last:''}. Outside these years is not evaluated; an unobserved interior year may be a rename, a category not presented, an archival gap or a missing record.</p><div class="awy-legend"><span><i class="awy-swatch observed"></i> Indexed</span><span><i class="awy-swatch lead"></i> Research lead</span><span><i class="awy-swatch exception"></i> Documented exception</span></div><div class="awy-timeline" aria-label="Observed calendar years for ${esc(c.label)}">${timeline}</div><div class="awy-year-info" id="awy-year-info" aria-live="polite"><p>Select a year in the grid to inspect its status and open the original winners.</p></div><div class="awy-links"><a href="${esc(url(current.id,c.id))}">Open this programme in the Ceremony Gallery</a>${/^https:\/\//.test(c.officialCategoryArchive)?`<a href="${esc(c.officialCategoryArchive)}" target="_blank" rel="noopener noreferrer">Organiser category reference</a>`:''}</div><p class="awy-warning">This is an editorial research map of the indexed Master. It does not certify active-category boundaries, every recipient, or all programme years.</p>`;
 if(chosenYear!=null)showYear(chosenYear);
}
function showYear(year){const c=selected;if(!c)return;chosenYear=Number(year);const found=c.indexedYears.includes(chosenYear),ex=c.documentedExceptions[chosenYear],info=$('awy-year-info');
 detail.querySelectorAll('[data-awy-year]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.awyYear)===chosenYear)));
 if(found){const rows=c.yearCounts[String(chosenYear)]??1;info.innerHTML=`<strong>${chosenYear}: ${number(rows)} indexed recipient row${rows===1?'':'s'}</strong><p>This record exists in the Master. Its accuracy and category-year completeness still require independent verification.</p><a href="${esc(url(current.id,c.id,chosenYear))}">View indexed winners in the Ceremony Gallery →</a>`}
 else if(ex){const safe=ex.source&&/^https:\/\//.test(ex.source);info.innerHTML=`<strong>${chosenYear}: documented non-presentation or interruption</strong><p>${esc(ex.reason)}</p>${safe?`<a href="${esc(ex.source)}" target="_blank" rel="noopener noreferrer">Review cited exception source →</a>`:''}`}
 else info.innerHTML=`<strong>${chosenYear}: research lead, not a missing-winner finding</strong><p>No entry is indexed under this exact category ID for this year within its first/last observed span. Check the contemporary organiser list, renamed categories, category lifecycle and ties before taking any action.</p><a href="${esc(url(current.id,'',chosenYear))}">Inspect other categories in this ceremony →</a>`;
}
function reset(){findCurrent();selected=null;chosenYear=null;shown=12;query.value='';filter.value='all';
 const labels=current.categoryNameMappingLeads||[];
 $('awy-owner-count').textContent=labels.length?`${labels.length} owner category-label matches require editorial review for this programme`:'No unmatched exact owner category labels flagged by this structural comparison';
 $('awy-owner-leads').innerHTML=labels.map(t=>`<li>${esc(t)}</li>`).join('')||'<li>Exact labels are aligned in this comparison; that does not certify historical category coverage.</li>';
 renderList();renderDetail()}
prog.addEventListener('change',reset);
query.addEventListener('input',()=>{shown=12;selected=null;renderList();renderDetail()});filter.addEventListener('change',()=>{shown=12;selected=null;renderList();renderDetail()});
more.addEventListener('click',()=>{shown+=12;renderList()});
list.addEventListener('click',e=>{const b=e.target.closest('[data-awy-category]');if(!b)return;selectCategory(b.dataset.awyCategory)});
detail.addEventListener('click',e=>{const b=e.target.closest('[data-awy-year]');if(b)showYear(b.dataset.awyYear)});
const s=data.summary;for(const [id,val] of [['awy-sum-programmes',s.programmes],['awy-sum-categories',s.indexedCategoryCollections],['awy-sum-rows',s.indexedRecipientRows],['awy-sum-leads',s.potentialInteriorYearLeads]])$(id).textContent=number(val);
reset();window.LLL_AWARDS_YEAR_WORKBENCH_READY=true;
})();
