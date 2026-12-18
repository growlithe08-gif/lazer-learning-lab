(()=>{'use strict';
const root=window.OWNER_AWARDS_MANIFEST;
if(!root || !Array.isArray(root.programmes)) return;
const data=root.programmes;
const $=id=>document.getElementById(id);
const el={programme:$('programmes'),category:$('category'),year:$('year'),search:$('search'),archive:$('include-archive')};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=value=>String(value??'').normalize('NFKD').lllFold().replace(/[\u0300-\u036f]/g,'').replace(/\btelevision\b/g,'tv').replace(/\bcinematography\b/g,'cinematographer').replace(/\bediting\b/g,'editor').replace(/\bproduction design\b/g,'production designer').replace(/\bcostume design\b/g,'costume designer').replace(/\boriginal score\b/g,'composer').replace(/\bsound design\b/g,'sound designer').replace(/&/g,'and').replace(/[^a-z0-9]+/g,'');
const base=value=>String(value??'').replace(/\s*\([^)]*\)/g,'').replace(/\s*\/\s*.*/g,'').trim();
let active=null,all=[],page=0,perPage=100,categoryMap=new Map(),accepted=new Set(),categoryView='current';
const options=(node,values,label)=>{node.innerHTML=`<option value="">All ${esc(label)}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')};
function compatible(a,b){
 const x=norm(base(a)),y=norm(base(b));
 if(!x||!y)return false;
 if(x===y)return true;
 // Broad aliases are not trustworthy enough for very short titles. Avoid accidental
 // linkages such as 'European Film' vs 'European Short Film'.
 if(x.length<19||y.length<19)return false;
 return x.includes(y)||y.includes(x);
}
function hasCategory(category){return active.categories.some(label=>compatible(label,category));}
function load(){
 active=data.find(a=>String(a.number)===String(el.programme.value))||data[0];
 $('heading').textContent=active.programme;
 const src=(typeof AWARD_WINNERS!=='undefined' && AWARD_WINNERS[active.id])||[];
 categoryMap=new Map(src.map(cat=>[cat.label,cat]));
 all=src.flatMap(cat=>(cat.rows||[]).filter(r=>r[2]).map(r=>({
 category:cat.label,categoryId:cat.id,year:r[0],winner:r[2],work:r[3]||'',extra:r[4]||'',
 source:cat.sourceByYear?.[String(r[0])]||''
 })));
 accepted=new Set(src.filter(cat=>(active.activeCategories||active.categories).some(label=>compatible(label,cat.label))).map(cat=>cat.label));
 $('cats').innerHTML=(categoryView==='current'?(active.activeCategories||active.categories):active.categories).map(label=>{
 const matching=src.filter(cat=>compatible(label,cat.label));
 const count=matching.reduce((n,cat)=>n+cat.rows.length,0);
 if(!count)return `<li>${esc(label)} <small>· history not yet linked</small></li>`;
 const target=matching[0];
 return `<li><a href="#historical-winners" data-filter-category="${esc(target.label)}">${esc(label)}</a><small> · ${count.toLocaleString()} indexed</small></li>`;
 }).join('');
 const labels=src.map(cat=>cat.label).sort((a,b)=>a.localeCompare(b));
 options(el.category,labels,'indexed categories');
 options(el.year,[...new Set(all.map(v=>String(v.year)))].sort((a,b)=>Number(b)-Number(a)),'ceremony years');
 el.search.value=''; el.category.value=''; el.year.value='';page=0;
 $('note').textContent=`${(active.activeCategories||active.categories).length} current/latest category labels · ${active.categories.length} total archive labels · ${src.length} indexed historical category collections · ${all.length.toLocaleString()} recorded winner entries. ${active.categoryRosterStatus||'Provisional category inventory.'} Current status is not a complete historical winners certificate.`;
 $('cats').querySelectorAll('[data-filter-category]').forEach(anchor=>anchor.addEventListener('click',()=>{
  el.archive.checked=true;el.category.value=anchor.dataset.filterCategory;page=0;render();
 }));
 render();
}
function filtered(){
 const q=el.search.value.lllFold().trim(), c=el.category.value,y=el.year.value;
 return all.filter(v=>
  (el.archive.checked||accepted.has(v.category))&&
  (!c||c===v.category)&&(!y||String(v.year)===y)&&
  (!q||[v.category,v.year,v.winner,v.work,v.extra].join(' ').lllFold().includes(q))
 );
}
function render(){
 const filteredRows=filtered();
 page=Math.max(0,Math.min(page,Math.ceil(filteredRows.length/perPage)-1));
 const selected=filteredRows.slice(page*perPage,(page+1)*perPage);
 $('winners').innerHTML=selected.map(v=>`<tr><td>${esc(v.year)}</td><td>${esc(v.category)}</td><td>${esc(v.winner)}</td><td>${esc(v.work)}</td><td>${esc(v.extra)}</td><td>${v.source?`<a href="${esc(v.source)}" target="_blank" rel="noopener noreferrer" aria-label="Published result for ${esc(v.category)} in ${esc(v.year)}">Source</a>`:'<span aria-label="Year-specific source not linked">—</span>'}</td></tr>`).join('')||'<tr><td colspan="6">No indexed winners match these filters. The absence of a record is not proof of no award.</td></tr>';
 const sourced=filteredRows.reduce((n,x)=>n+Number(Boolean(x.source)),0);
 $('cap').textContent=`${filteredRows.length.toLocaleString()} matching historical winner records; ${sourced.toLocaleString()} have direct ceremony-year source links. All matching entries are paginated without truncation.`;
 $('pagination').textContent=`Page ${page+1} of ${Math.max(1,Math.ceil(filteredRows.length/perPage))}`;
 $('prev').disabled=page===0;$('next').disabled=(page+1)*perPage>=filteredRows.length;
}
el.programme.innerHTML=data.map(a=>`<option value="${a.number}">${a.number}. ${esc(a.programme)}</option>`).join('');
const heading=$('cats');const categoryViewControl=document.createElement('label');categoryViewControl.style.display='block';categoryViewControl.style.maxWidth='27rem';categoryViewControl.style.marginBottom='1rem';categoryViewControl.innerHTML='<span>Category catalogue</span><select id="category-roster-view"><option value="current">Current / latest published categories</option><option value="all">All historical category headings</option></select>';heading.parentNode.insertBefore(categoryViewControl,heading);categoryViewControl.querySelector('select').addEventListener('change',e=>{categoryView=e.target.value;load()});
const requested=new URLSearchParams(location.search).get('award');
if(requested&&data.some(a=>String(a.number)===requested))el.programme.value=requested;
el.programme.addEventListener('change',load);
for(const elem of [el.category,el.year,el.search,el.archive]) elem.addEventListener(elem===el.search?'input':'change',()=>{page=0;render()});
$('prev').addEventListener('click',()=>{page--;render()});
$('next').addEventListener('click',()=>{page++;render()});
$('export').addEventListener('click',()=>{
 const selected=filtered(),head=['Ceremony year','Indexed historical category','Winner','Work','Joint recipient','Official ceremony-year URL'];
 const text=[head,...selected.map(r=>[r.year,r.category,r.winner,r.work,r.extra,r.source])].map(a=>a.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const blob=new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='lazer-award-winners-'+el.programme.value+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
load();
})();
