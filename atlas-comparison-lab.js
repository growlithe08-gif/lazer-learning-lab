/* Country research desk. Lazily loads the site's genuine notes-XX.js data; no fabricated summaries. */
(()=>{'use strict';
const published=window.LLL_PUBLISHED_NOTES||[];
const publishedCodes=new Set(published.map(x=>x.code));
const available=typeof COUNTRIES!=='undefined'?COUNTRIES.map(x=>({code:x.code,name:x.name})):published;
const byCode=new Map(available.map(x=>[x.code,x]));
const countryMeta=code=>typeof COUNTRIES!=='undefined'?COUNTRIES.find(x=>x.code===code):null;
const selectA=document.getElementById('compare-a'),selectB=document.getElementById('compare-b'),selectC=document.getElementById('compare-c'),status=document.getElementById('compare-status'),panel=document.getElementById('comparison-books'),savedList=document.getElementById('comparison-saved-list');
if(!selectA||!selectB||!selectC||!status||!panel||!savedList)return;
const cache=new Map();const KEY='lll-comparison-pairs-v1',provisional=new Set(['gt','tr','de','fi','is','ca','us','pt','au','ir','cn','gr','fr','ie','nl','jp','mx','cv','pl','my','vn','sg','pe','ar']);
let active='statistics',serial=0,saved=[];
const archived=window.LLL_COUNTRY_FACTS||{};
const indicatorCache=new Map();
const yearPicker=document.getElementById('compare-year');
try{let v=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(v))saved=v.filter(x=>Array.isArray(x)&&x.length===2&&byCode.has(x[0])&&byCode.has(x[1])).slice(0,20)}catch{}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}}
function note(msg,error=false){status.textContent=msg;status.dataset.error=error?'true':'false'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
for(const p of [...available].sort((a,b)=>a.name.localeCompare(b.name))){for(const sel of [selectA,selectB,selectC]){const o=document.createElement('option');o.value=p.code;o.textContent=p.name;sel.append(o)}}
const qs=new URLSearchParams(location.search);selectA.value=byCode.has(qs.get('a'))?qs.get('a'):'gt';selectB.value=byCode.has(qs.get('b'))?qs.get('b'):'fi';selectC.value=byCode.has(qs.get('c'))?qs.get('c'):'';
function load(code){if(cache.has(code))return Promise.resolve(cache.get(code));
if(!publishedCodes.has(code))return Promise.resolve({code,name:byCode.get(code)?.name||code,land:{facts:{}},history:{},people:{},wildlife:{},food:[],drinks:[],places:[],_missingDossier:true});return new Promise((resolve,reject)=>{
 const previous=window.FIELD_NOTES_LOAD;
 const script=document.createElement('script');script.src='notes-'+encodeURIComponent(code)+'.js';
 let received=false;window.FIELD_NOTES_LOAD=d=>{if(d&&d.code===code){received=true;cache.set(code,d);window.FIELD_NOTES_LOAD=previous;resolve(d)}};
 script.onerror=()=>{window.FIELD_NOTES_LOAD=previous;reject(Error('Cannot load local Research Logs for '+code))};
 script.onload=()=>{if(!received){window.FIELD_NOTES_LOAD=previous;reject(Error('Dossier contains no valid data for '+code))}};
 document.head.append(script)
})}
function line(title,text){return `<div class="book-stat"><span>${esc(title)}</span><strong>${esc(text||'Not recorded')}</strong></div>`}
function names(rows,limit){return `<ul>${(rows||[]).slice(0,limit).map(x=>`<li><strong>${esc(Array.isArray(x)?x[0]:x.title||x.name||'Item')}</strong>${Array.isArray(x)&&x[1]?` · ${esc(x[1])}`:''}</li>`).join('')||'<li>No entries recorded in this section.</li>'}</ul>`}
function continent(f){return f?.continent||'Not recorded'}
const LOCAL=(window.LLL_COUNTRY_COMPARE||{}).rows||{},LOCAL_AS=(window.LLL_COUNTRY_COMPARE||{}).asOf||'';
const NYS='Not in the comparison data';
function fmtPop(m){return m==null?NYS:(m<1?Math.round(m*1e6).toLocaleString('en-US'):(m<10?m.toFixed(2):m<100?m.toFixed(1):Math.round(m))+' million')+' ('+LOCAL_AS+')'}
function fmtGdp(b){return b==null?'No official estimate published (not reported by the World Bank or IMF)':'US$'+(b>=1000?(b/1000).toFixed(2)+' trillion':b+' billion')+' ('+LOCAL_AS+')'}
function languagesOf(d){const f=d.land?.facts||{};for(const k of Object.keys(f))if(/official.?language|^languages?$/i.test(k))return f[k];return (archived[d.code]&&archived[d.code].languages)||NYS}
function landmarksOf(d){const p=(d.places||[]).slice(0,3);if(!p.length)return (archived[d.code]&&archived[d.code].landmarks)||NYS;return p.map(x=>x[1]+(/UNESCO/i.test((x[2]||'')+' '+(x[3]||''))?' (UNESCO World Heritage Site)':'')).join('; ')}
function statistics(d){
 const x=archived[d.code]||{},y=yearPicker?.value||'2024',L=LOCAL[d.code]||[];
 const wb=indicatorCache.get(d.code+'|'+y);
 function wbLine(label,field,type,fallback){const item=wb?.[field];let value='';
   if(item&&Number.isFinite(item.value)){const n=item.value;
     value=type==='people'?Math.round(n).toLocaleString('en-US'):
     type==='money'?'US$'+n.toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2}):String(n);
     value+=' ('+item.year+', World Bank)';
   }else value=fallback||NYS;
   return line(label,value);
 }
 const area=x.area||(L[1]!=null?'About '+L[1].toLocaleString('en-US')+' km² ('+LOCAL_AS+')':NYS);
 return `<p class="stats-explainer">Figures come from our own country files; where the browser is online, World Bank values for ${esc(y)} take priority. Anything we have not sourced says so.</p>`+
 line('Capital',x.capital||L[0]||NYS)+line('Continent',x.continent||NYS)+line('Region',x.region||NYS)+
 line('Land and water area',area)+wbLine('Population','population','people',fmtPop(L[2]))+line('Official languages',languagesOf(d))+line('Currency',x.currency||NYS)+line('Issuing institution',x.issuer||NYS)+
 wbLine('GDP (current US$)','gdp','money',fmtGdp(L[3]))+line('Notable landmarks',landmarksOf(d))+
 `<small>Local population, GDP and area are rounded compiler figures (${esc(LOCAL_AS)}), not a live feed. Languages and landmarks come from the Research Log when it records them. <a target="_blank" rel="noopener noreferrer" href="https://data.worldbank.org/">World Bank open data ↗</a></small>`;
}
async function fetchWorldBank(codes,y,job){
 const missing=codes.filter(c=>!indicatorCache.has(c+'|'+y));
 if(!missing.length)return;
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),7000);
 try{
  const url='https://api.worldbank.org/v2/country/'+missing.map(c=>encodeURIComponent(c)).join(';')+
  '/indicator/SP.POP.TOTL;NY.GDP.MKTP.CD;AG.LND.TOTL.K2?source=2&format=json&date='+encodeURIComponent(y)+'&per_page=100';
  const r=await fetch(url,{signal:controller.signal});if(!r.ok)throw Error('World Bank request '+r.status);
  const reply=await r.json();if(!Array.isArray(reply)||!Array.isArray(reply[1]))throw Error('World Bank response unavailable');
  for(const code of missing){const iso3=archived[code]?.iso3;const matched=reply[1].filter(row=>
    (row.country?.id||'').toLowerCase()===code || (iso3&&row.countryiso3code===iso3));
    const result={};for(const row of matched){const ind=row.indicator?.id;
      if(ind==='SP.POP.TOTL'&&Number.isFinite(row.value))result.population={value:row.value,year:row.date};
      if(ind==='AG.LND.TOTL.K2'&&Number.isFinite(row.value))result.landArea={value:row.value,year:row.date};
      if(ind==='NY.GDP.MKTP.CD'&&Number.isFinite(row.value))result.gdp={value:row.value,year:row.date};
    }
    indicatorCache.set(code+'|'+y,result);
  }
 }catch(e){for(const code of missing)indicatorCache.set(code+'|'+y,null);
   if(job===serial)note('The research notes are available. Live World Bank figures could not load; try online or select another year.');
 }finally{clearTimeout(timeout)}
}
function content(d,chapter){switch(chapter){
case'statistics':return statistics(d);
case'land':return `<p>${esc(d.land?.geography||'Landscape description not yet recorded.')}</p>${Object.entries(d.land?.facts||{}).slice(0,5).map(([k,v])=>line(k,v)).join('')}`;
case'history':return `<p>${esc((d.history?.blocks||[]).find(x=>x.p)?.p||'History not yet recorded.')}</p><p>${esc((d.history?.blocks||[]).slice(-1)[0]?.p||'')}</p><small>Opening and contemporary chapters of a longer history. Read the full dossier for context.</small>`;
case'people':return names(d.people?.home,6)+`<small>${esc(d.people?.home?.length||0)} homegrown, ${esc(d.people?.descent?.length||0)} descent, ${esc(d.people?.leaders?.length||0)} leader entries in the site’s selected lists.</small>`;
case'wildlife':return `<p>${esc(d.wildlife?.intro||'')}</p>${names((d.wildlife?.animals||[]).map(x=>[x[0],x[3]]),6)}`;
case'food':return line('Foods indexed',d.food?.length||0)+line('Drinks indexed',d.drinks?.length||0)+'<h4>Food</h4>'+names((d.food||[]).map(x=>[x[1],x[2]]),4)+'<h4>Non-alcoholic and everyday drinks</h4>'+names((d.drinks||[]).map(x=>[x[1],x[2]]),3);
case'places':return line('Destinations indexed',d.places?.length||0)+names((d.places||[]).map(x=>[x[1],x[2]]),7);
default:return''}}
function render(...list){panel.dataset.count=list.length;panel.innerHTML=list.map(d=>{const c=countryMeta(d.code);return `<article class="comparison-book" aria-label="${esc(d.name)} research dossier"><div class="comparison-book-header"><small>COUNTRY FIELD NOTE</small><span class="book-index">CASE ${esc(c?.case||'—')}</span></div><h3>${esc(d.name)}</h3><p class="book-status">${d._missingDossier?'Full research dossier is not bundled in this release':provisional.has(d.code)?'New · provisional, final review pending':'Existing published dossier · final source review in the final source review'}</p>${content(d,active)}${d._missingDossier?'<small>Research chapters are unavailable in this local release; the statistical comparison can still be used.</small>':`<a href="research-log.html?c=${encodeURIComponent(d.code)}">Open full ${esc(d.name)} Field Notes ↗</a>`}</article>`}).join('');document.getElementById('comparison-perspective').textContent='Perspectives, not a ranking. Selected entries and historic descriptions may require the final source review source review.'}
async function compare(){const a=selectA.value,b=selectB.value,c=selectC.value;const codes=[a,b].concat(c?[c]:[]);if(new Set(codes).size<codes.length)return note('Choose different countries to compare.',true);let job=++serial;note('Opening the research dossiers…');panel.setAttribute('aria-busy','true');try{const ds=[];for(const code of codes)ds.push(await load(code));if(job!==serial)return;render(...ds);panel.removeAttribute('aria-busy');
 if(active==='statistics'&&job===serial){fetchWorldBank(codes,yearPicker?.value||'2024',job).then(()=>{if(job===serial)render(...ds);});}
 try{const q=new URLSearchParams({a,b});if(c)q.set('c',c);history.replaceState(null,'','?'+q.toString())}catch{/* sandboxed previews cannot modify history */}note('Comparing '+ds.map(x=>x.name).join(', ')+'. Select a chapter for more context; statistics use a shared year.')}catch(err){if(job!==serial)return;note(err.message,true);panel.textContent='This local dossier could not be opened. Choose another selection or serve the website over http.'}}
function renderSaved(){savedList.innerHTML='';if(!saved.length){savedList.textContent='No saved comparisons yet.';return;}for(const pair of saved){const b=document.createElement('button');b.type='button';b.textContent=(byCode.get(pair[0])?.name||pair[0])+' ⇄ '+(byCode.get(pair[1])?.name||pair[1]);b.addEventListener('click',()=>{selectA.value=pair[0];selectB.value=pair[1];selectC.value='';compare()});savedList.append(b)}}
document.getElementById('compare-form').addEventListener('submit',e=>{e.preventDefault();compare()});
document.getElementById('compare-swap').addEventListener('click',()=>{[selectA.value,selectB.value]=[selectB.value,selectA.value];compare()});
document.getElementById('compare-surprise').addEventListener('click',()=>{const list=available.map(x=>x.code);let a=Math.floor(Math.random()*list.length),b=Math.floor(Math.random()*(list.length-1));if(b>=a)b++;selectA.value=list[a];selectB.value=list[b];compare()});
document.getElementById('compare-save').addEventListener('click',()=>{if(selectA.value===selectB.value)return note('Choose different countries before saving.',true);let a=selectA.value,b=selectB.value;if(!saved.some(x=>x[0]===a&&x[1]===b))saved.unshift([a,b]);saved=saved.slice(0,20);persist();renderSaved();note('Comparison saved to this browser.')});
document.getElementById('compare-copy').addEventListener('click',async()=>{let link=new URL(location.href);const q=new URLSearchParams({a:selectA.value,b:selectB.value});if(selectC.value)q.set('c',selectC.value);link.search=q.toString();try{if(!navigator.clipboard)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(link.href);note('Comparison link copied.')}catch{note('Copy from the address bar: '+link.href)}});
const tabs=[...document.querySelectorAll('[data-chapter]')];tabs.forEach((b,i)=>{b.addEventListener('click',()=>{active=b.dataset.chapter;tabs.forEach(x=>x.setAttribute('aria-selected',String(x===b)));compare()});b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();let n=e.key==='Home'?0:e.key==='End'?tabs.length-1:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:(i+1)%tabs.length;tabs[n].focus();tabs[n].click()})});
if(yearPicker)yearPicker.addEventListener('change',()=>{indicatorCache.clear();compare()});
renderSaved();compare();
})();
