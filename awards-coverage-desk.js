(()=>{'use strict';
const data=window.LLL_AWARD_YEAR_INTEGRITY;
const $=id=>document.getElementById(id);
if(!data||!$('summary')||!$('category-grid'))return;
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const fmt=n=>Number(n||0).toLocaleString('en-US');
const all=data.programmes.flatMap(p=>p.categories.map(c=>({...c,programme:p.id,programmeName:p.name})));
const totals=data.summary;
$('summary').innerHTML=[
[totals.programmes,'Award programmes'],[fmt(totals.indexedCategoryCollections),'Indexed category collections'],[fmt(totals.indexedRecipientRows),'Indexed recipient rows'],[fmt(totals.potentialInteriorYearLeads),'Interior-year research leads'],[fmt(totals.categoryOrganiserLinks),'Category organiser links']
].map(([val,label])=>`<div class="metric"><strong>${esc(val)}</strong><span>${esc(label)}</span></div>`).join('');
const selector=$('programme');
data.programmes.slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=`${p.name} (${p.categories.length})`;selector.append(o)});
let visible=40,filtered=[];
function link(id,category){return 'awards-ceremonies.html?'+new URLSearchParams({award:id,category}).toString()}
function render(){
 const chosen=selector.value,condition=$('status').value,term=$('search').value.trim().lllFold();
 filtered=all.filter(c=>(chosen==='all'||c.programme===chosen)&&(
 condition==='all'||condition==='gaps'&&c.potentialInteriorYears.length>0||
 condition==='single'&&c.indexedYears.length===1||
 condition==='contiguous'&&c.indexedYears.length>1&&c.potentialInteriorYears.length===0||
 condition==='source'&&Boolean(c.officialCategoryArchive)||
 condition==='no-source'&&!c.officialCategoryArchive)&&
 (!term||`${c.label} ${c.id} ${c.programmeName} ${c.group} ${c.earliest} ${c.latest} ${c.potentialInteriorYears.join(' ')}`.lllFold().includes(term)));
 filtered.sort((a,b)=>b.potentialInteriorYears.length-a.potentialInteriorYears.length||a.programmeName.localeCompare(b.programmeName)||a.label.localeCompare(b.label));
 $('count').textContent=`Showing ${fmt(Math.min(visible,filtered.length))} of ${fmt(filtered.length)} category collections. ${fmt(totals.documentedExceptionCategoryYears)} documented exception category-years are tracked separately. Counts are research leads, not proof of omitted winners.`;
 $('category-grid').innerHTML=filtered.slice(0,visible).map(c=>{
  const years=c.potentialInteriorYears,examples=years.slice(0,18),extra=years.length-examples.length;
  const exceptions=Object.entries(c.documentedExceptions||{}).sort((a,b)=>Number(a[0])-Number(b[0]));
  const source=c.officialCategoryArchive&&/^https:\/\//i.test(c.officialCategoryArchive)?`<a href="${esc(c.officialCategoryArchive)}" target="_blank" rel="noopener noreferrer">Organiser category reference</a>`:'No direct category source link indexed';
  return `<article class="category"><div class="programme">${esc(c.programmeName)} · review open</div><h3>${esc(c.label)}</h3><p class="compact">${c.earliest??'—'}–${c.latest??'—'} observed · ${fmt(c.indexedYears.length)} recorded years · ${fmt(c.recipientRows)} recipient rows</p>
  <p class="compact">${source}</p>
  ${years.length?`<p class="flag"><strong>${fmt(years.length)} interior year${years.length===1?'':'s'} to investigate.</strong></p><details class="years"><summary>View flagged years</summary><p>${examples.join(', ')}${extra?` … plus ${extra} more`:''}</p><p>A flagged year may reflect a renamed category or an intentional non-award.</p></details>`:c.indexedYears.length===1?'<p class="flag">Only one year indexed. Check category lifetime.</p>':'<p class="stable">Indexed years are contiguous within their observed span; completeness remains unverified.</p>'}
  ${exceptions.length?`<details class="years"><summary>${exceptions.length} documented exception year${exceptions.length===1?'':'s'}</summary>${exceptions.map(([yr,x])=>`<p>${esc(yr)}: ${esc(x.reason)}${x.source&&/^https:\/\//i.test(x.source)?` · <a href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">Source</a>`:''}</p>`).join('')}</details>`:''}
  <p class="compact"><a href="${esc(link(c.programme,c.id))}">Inspect year-by-year winners</a></p></article>`;
 }).join('')||'<p>No matching category. Try another filter or search term.</p>';
 $('more').hidden=visible>=filtered.length;
}
// High 38: export current research view without implying winner certification.
const exportButton=document.getElementById('export-current');
if(exportButton)exportButton.addEventListener('click',()=>{
 const cols=['programme','category','earliest_observed','latest_observed','indexed_year_count','recipient_rows','potential_interior_years','official_category_reference'];
 const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const rows=filtered.map(c=>[c.programmeName,c.label,c.earliest,c.latest,c.indexedYears.length,c.recipientRows,c.potentialInteriorYears.join('; '),c.officialCategoryArchive||'']);
 const csv=[cols,...rows].map(row=>row.map(quote).join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='awards-filtered-research-leads.csv';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
});
const clearButton=document.getElementById('clear-filters');
if(clearButton)clearButton.addEventListener('click',()=>{selector.value='all';$('status').value='all';$('search').value='';visible=40;render();$('search').focus()});
for(const id of ['programme','status'])$(id).addEventListener('change',()=>{visible=40;render()});
$('search').addEventListener('input',()=>{visible=40;render()});
$('more').addEventListener('click',()=>{visible+=40;render()});
render();window.LLL_AWARDS_HIGH26_COVERAGE_READY=true;
})();