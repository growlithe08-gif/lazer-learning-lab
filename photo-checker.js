/* Session 2. Read-only deployment-sourced photo checklist. No manual status state. */
(()=>{'use strict';
  /* once the checker has retired itself its elements are gone; NOOP absorbs any late calls instead of throwing */
  const NOOP=new Proxy(function(){},{get:(t,p)=>p===Symbol.toPrimitive?()=>'':NOOP,set:()=>true,apply:()=>NOOP});
  const $=id=>document.getElementById(id)||NOOP,body=$('photo-rows'),section=$('photo-section'),status=$('photo-status'),search=$('photo-search');
  const fmt=n=>Number(n).toLocaleString('en');
  let register=[],matched=[],page=0,activeSection='',counters=null;
  const PER_PAGE=75;
  const where=r=>'Site root: the same folder as index.html (no subfolders)';
  const WING={'Animals':'Wing 05 · World & Cultures','Country dossiers':'Wing 05 · World & Cultures','Country people & history':'Wing 05 · World & Cultures','Fossils':'Wing 03 · Wildlife, Fossils & Natural History','Makers & Moments':'Wing 07 · People & Legacies','makers.html':'Wing 07 · People & Legacies','moments.html':'Wing 07 · People & Legacies','Michelin':'Wing 09 · At the Table','Sports':'Wing 06 · Sports & Champions','F1 team livery':'Wing 06 · Sports & Champions','Athlete portraits — PL':'Wing 06 · Sports & Champions','Gallery':'Wing 15 · Screen, Awards & Prizes','Musical posters':'Wing 15 · Screen, Awards & Prizes'};
  const wingOf=s=>{if(s&&typeof s==='object'){const p=s.path||'';if(s.section==='Other site photography'){if(/^element-/.test(p))return 'Wing 04 · Discovery, Computing & Innovation';if(/^images\/memorials\//.test(p))return 'Wing 07 · People & Legacies';if(/^images\/sports\//.test(p))return 'Wing 06 · Sports & Champions'}s=s.section}return WING[s]||'Across the wings'};const wingKey=s=>{const w=wingOf(s);return w.startsWith('Wing')?w:'Z '+w};
  let missingOnly=false,lastWing='';
  const csvCell=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  function download(name,rows){const head=['section','wing','subject','exhibit','folder','filename','status'];const body=[head.map(csvCell).join(',')].concat(rows.map(r=>[r.section,wingOf(r),r.subject,r.exhibit,r.folder,r.filename,r.status].map(csvCell).join(',')));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body.join('\n')+'\n'],{type:'text/csv'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);}
  function probe(item){return new Promise(res=>{const paths=(item.acceptedPaths&&item.acceptedPaths.length?item.acceptedPaths:[item.path]);let i=0;const next=()=>{if(i>=paths.length)return res(false);const im=new Image();im.onload=()=>res(im.naturalWidth>0);im.onerror=()=>{i++;next()};im.src=encodeURI(paths[i])+'?check='+Date.now();};next();});}
  async function recheck(quiet){
    const items=matched.slice(page*PER_PAGE,(page+1)*PER_PAGE).filter(r=>r.status!=='found');if(!items.length){if(!quiet)$('recheck-msg').textContent='Nothing to check on this page.';return;}
    if(!quiet)$('recheck-msg').textContent='Checking '+items.length+' files…';let flipped=0;
    const results=await Promise.all(items.map(it=>probe(it).then(ok=>[it,ok])));
    for(const [it,ok] of results){if(ok){markFound(it);flipped++;}}
    if(flipped||!quiet)$('recheck-msg').textContent=flipped?flipped+' newly found. Marked Found and removed from the missing list.':'No new files found on this page.';
    if(flipped){window.LLL_PHOTO_STATS=Object.assign(window.LLL_PHOTO_STATS||{},{found:counters.counts.found,missing:counters.counts.missing});if(counters.counts.missing===0)$('recheck-msg').textContent+=' Every slot is filled: this checker retires itself.';$('found-count').textContent=fmt(counters.counts.found);$('missing-count').textContent=fmt(counters.counts.missing);const pc=Math.round(counters.counts.found/counters.counts.required*1000)/10;$('photo-progress').setAttribute('aria-valuenow',String(pc));$('progress-bar').style.width=pc+'%';rebuild(true);}
  }
  function naming(){const m=new Map();for(const r of register){const k=r.section+'|'+r.folder;const e=m.get(k)||{s:r.section,f:r.folder,x:r.filename,n:0};e.n++;m.set(k,e);}const tb=$('naming-rows');tb.replaceChildren();for(const e of [...m.values()].sort((a,b)=>a.s.localeCompare(b.s)||a.f.localeCompare(b.f))){const tr=document.createElement('tr');const c=(t,tag)=>{const td=document.createElement('td');td.append(tag?text(tag,t):document.createTextNode(t));return td};tr.append(c(e.s),c('(site root) — next to index.html','code'),c(e.x,'code'),c(fmt(e.n)));tb.append(tr);}}
  function text(tag,value,klass){const e=document.createElement(tag);e.textContent=String(value);if(klass)e.className=klass;return e;}
  function rebuild(keep){
    if(!counters)return;
    const term=search.value.trim().lllFold();const mode=missingOnly?'missing':status.value;
    matched=register.filter(row=>(!activeSection||row.section===activeSection)&&
      (mode==='invalid'?row.status==='invalid':row.status!=='found')&&
      (!term||(row._h||(row._h=[row.filename,row.subject,row.path,row.exhibit,row.section].map(x=>String(x||'')).join('\u0001').lllFold())).includes(term)));
    if(missingOnly)matched.sort((a,b)=>wingKey(a).localeCompare(wingKey(b))||a.section.localeCompare(b.section)||String(a.subject).localeCompare(String(b.subject)));
    if(keep!==true)page=0;render();paintSections();
    if(missingOnly&&keep!==true)recheck();
  }
  function paintSections(){
    const cards=$('section-cards');cards.replaceChildren();
    for(const [name,data] of Object.entries(counters.bySection).sort((a,b)=>a[0].localeCompare(b[0]))){
      const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(activeSection===name));
      b.append(text('strong',name),text('span',`${fmt(data.found)} found · ${fmt(data.missing)} missing / ${fmt(data.total)} required`));
      b.addEventListener('click',()=>{activeSection=activeSection===name?'':name;section.value=activeSection;rebuild();document.querySelector('.checklist').scrollIntoView({behavior:'smooth',block:'start'});});
      cards.append(b);
    }
  }
  function render(){
    const pages=Math.max(1,Math.ceil(matched.length/PER_PAGE));page=Math.min(Math.max(0,page),pages-1);
    body.replaceChildren();const fragment=document.createDocumentFragment();
    lastWing='';
    for(const item of matched.slice(page*PER_PAGE,(page+1)*PER_PAGE)){
      if(missingOnly&&wingOf(item)!==lastWing){lastWing=wingOf(item);const hr=document.createElement('tr');hr.className='wing-row';const th=document.createElement('th');th.colSpan=5;th.scope='colgroup';th.textContent=lastWing;hr.append(th);fragment.append(hr);}
      const tr=document.createElement('tr');
      const name=document.createElement('td');name.append(text('strong',item.subject),text('small',item.section+' · '+item.exhibit));const bf=window.LLL_BRIEF&&window.LLL_BRIEF.make(item);if(bf)name.append(text('small','Photo brief: '+bf.brief,'brief'));
      const filename=document.createElement('td');filename.append(text('code',item.filename),text('small','Save as: '+item.path));
      const folder=document.createElement('td');folder.append(text('code','(site root)'),text('small',where(item)));folder.append(text('small','Appears on the page and here as soon as it is saved. No build step.','dropnote'));
      if((item.acceptedPaths||[]).length>1)folder.append(text('small','Also accepted: '+item.acceptedPaths.filter(p=>p!==item.path).join(' · ')));
      const state=document.createElement('td');const stateLabel=item.status==='invalid'?'Invalid JPEG':item.status==='found'?'Found':'Missing';state.append(text('span',stateLabel,'status '+item.status+(item.fresh?' fresh':'')));
      if(item.wiring==='planned')state.append(text('small','Planned · exhibit connection not certified','planned'));
      const actions=document.createElement('td');const copy=text('button','Copy full path','copy-btn');copy.type='button';copy.title='Copy '+item.path;
      copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(item.path);copy.textContent='Copied';}catch(_){copy.textContent='Path shown';}setTimeout(()=>{copy.textContent='Copy full path';},1800)});
      const copyName=text('button','Copy filename','copy-btn');copyName.type='button';copyName.title='Copy '+item.filename;copyName.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(item.filename);copyName.textContent='Copied';}catch(_){copyName.textContent='Name shown';}setTimeout(()=>{copyName.textContent='Copy filename';},1800)});actions.append(copyName,copy);if(bf){const wk=document.createElement('a');wk.href=bf.url;wk.target='_blank';wk.rel='noopener noreferrer';wk.className='copy-btn wiki-btn';wk.textContent='Search Wikimedia Commons ↗';wk.title='Search Wikimedia Commons for: '+bf.query;actions.append(wk);}tr.append(name,filename,folder,state,actions);fragment.append(tr);
    }
    if(!matched.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=5;td.textContent='No photographs match the current search and filters.';tr.append(td);fragment.append(tr);}
    body.append(fragment);
    $('result-count').textContent=fmt(matched.length)+' matching requirements · showing '+(matched.length?`${page*PER_PAGE+1}–${Math.min((page+1)*PER_PAGE,matched.length)}`:'0');
    queueAuto();
    $('page-indicator').textContent=`Page ${page+1} of ${pages}`;$('prev-page').disabled=page===0;$('next-page').disabled=page+1>=pages;
  }
  let dbT=0;search.addEventListener('input',()=>{clearTimeout(dbT);dbT=setTimeout(rebuild,160)});section.addEventListener('change',()=>{activeSection=section.value;rebuild()});status.addEventListener('change',rebuild);
  $('prev-page').addEventListener('click',()=>{page--;render();if(missingOnly)recheck()});$('next-page').addEventListener('click',()=>{page++;render();if(missingOnly)recheck()});
  $('photo-clear').addEventListener('click',()=>{missingOnly=false;$('photo-missing-only').setAttribute('aria-pressed','false');status.disabled=false;search.value='';activeSection='';section.value='';status.value='missing';rebuild();search.focus()});
  $('photo-missing-only').addEventListener('click',e=>{missingOnly=!missingOnly;e.currentTarget.setAttribute('aria-pressed',String(missingOnly));status.disabled=missingOnly;rebuild();});
  $('photo-recheck').addEventListener('click',recheck);
  $('dl-index').addEventListener('click',()=>{const all=new Set([...(window.LLL_IMAGE_INDEX||[]),...(window.LLL_FOUND_NOW||[])]);const list=[...all].sort();
    const txt='/* Curator photographs present on disk. Replace lll-image-index.js with this file to retire placeholders on every exhibit page. */\nwindow.LLL_IMAGE_INDEX=new Set('+JSON.stringify(list,null,0).replace(/","/g,'",\n"')+');\nwindow.LLL_COUNTRY_IMAGE_FILES=window.LLL_IMAGE_INDEX;window.lllImageExists=function(p){return window.LLL_IMAGE_INDEX.has(p)};window.LLL_AWAITING_PHOTO="images/countries/awaiting-photo.svg";\n';
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/javascript'}));a.download='lll-image-index.js';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
    $('recheck-msg').textContent='Index file saved with '+list.length+' photographs. Put it in the site root, replacing lll-image-index.js.';});$('dl-master').addEventListener('click',()=>download('lll-photo-list-all.csv',register));$('dl-missing').addEventListener('click',()=>download('lll-photo-list-missing.csv',register.filter(r=>r.status!=='found')));
  /* live detection: every render, every focus and every 10 s the rows on screen are re-probed, so a .jpg saved in the site root disappears from the missing list without a rebuild */
  let autoT=0,scanning=false;
  function queueAuto(){clearTimeout(autoT);autoT=setTimeout(()=>{if(counters&&!document.hidden&&!scanning)recheck(true)},250)}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&counters)recheck(true)});
  window.addEventListener('focus',()=>{if(counters)recheck(true)});
  setInterval(()=>{if(counters&&!document.hidden&&!scanning){recheck(true);sweep()}},10000);setTimeout(()=>{if(counters)sweep()},2500);
  /* a found slot leaves the list for good: it is counted, remembered for the live site counters, and never shown again */
  const flippedNames=new Set();
  function markFound(it,quietLive){
    if(it.status==='found')return;
    (window.LLL_FOUND_NOW=window.LLL_FOUND_NOW||new Set()).add((it.acceptedPaths&&it.acceptedPaths[0])||it.path);
    it.status='found';it.fresh=true;counters.counts.found++;counters.counts.missing--;const b=counters.bySection[it.section];if(b){b.found++;b.missing--;}
    flippedNames.add(it.filename.toLowerCase());if(!quietLive&&window.LLL_PHOTO_LIVE)window.LLL_PHOTO_LIVE.setCanon([...flippedNames]);
  }
  function syncLive(){
    const L=window.LLL_PHOTO_LIVE;if(!L||!counters)return;let n=0;
    for(const r of register){if(r.status!=='found'&&(r.acceptedPaths||[r.path]).some(p=>L.has(p))){markFound(r,true);n++;}}
    if(n){L.setCanon([...flippedNames]);paintCounts();rebuild(true);}
  }
  document.addEventListener('lll-photo-stats',()=>syncLive());
  let sweepAt=0;
  async function sweep(){
    if(!counters||scanning)return;const todo=register.filter(r=>r.status!=='found');if(!todo.length)return;
    if(sweepAt>=todo.length)sweepAt=0;const batch=todo.slice(sweepAt,sweepAt+100);sweepAt+=100;
    const res=await Promise.all(batch.map(it=>probe(it).then(ok=>[it,ok])));let n=0;
    for(const [it,ok] of res)if(ok){markFound(it);n++;}
    if(n){paintCounts();rebuild(true);}
  }
  function paintCounts(){if(!counters)return;window.LLL_PHOTO_STATS=Object.assign(window.LLL_PHOTO_STATS||{},{found:counters.counts.found,missing:counters.counts.missing});$('found-count').textContent=fmt(counters.counts.found);$('missing-count').textContent=fmt(counters.counts.missing);const pc=Math.round(counters.counts.found/counters.counts.required*1000)/10;$('photo-progress').setAttribute('aria-valuenow',String(pc));$('progress-bar').style.width=pc+'%'}
  async function scanAll(){
    const btn=$('photo-scan-all');if(scanning){scanning=false;return}
    scanning=true;btn.textContent='Stop scan';const todo=register.filter(r=>r.status!=='found');let done=0,flipped=0;
    for(let i=0;i<todo.length&&scanning;i+=48){
      const res=await Promise.all(todo.slice(i,i+48).map(it=>probe(it).then(ok=>[it,ok])));
      for(const [it,ok] of res){if(ok){markFound(it);flipped++;}}
      done+=Math.min(48,todo.length-i);$('recheck-msg').textContent='Scanned '+fmt(done)+' of '+fmt(todo.length)+' slots · '+flipped+' newly found';
      if(flipped)paintCounts();
    }
    $('recheck-msg').textContent=(scanning?'Scan complete: ':'Scan stopped: ')+flipped+' newly found.';scanning=false;btn.textContent='Scan every slot';paintCounts();rebuild();
  }
  $('photo-scan-all').addEventListener('click',scanAll);
  const controls=[$('photo-missing-only'),$('photo-recheck'),$('photo-scan-all'),$('dl-master'),$('dl-missing'),search,section,status,$('photo-clear'),$('prev-page'),$('next-page')];
  const retry=document.createElement('button');retry.type='button';retry.className='copy-btn';retry.textContent='Refresh inventory';retry.addEventListener('click',load);$('build-info').after(retry);
  async function load(){
    controls.forEach(c=>c.disabled=true);retry.disabled=true;$('load-error').hidden=true;$('waiting').hidden=false;
    try{
      /* photo-checker-manifest.js is loaded by a plain <script>, so this works when the page is double-clicked (file://); fetch() of a local JSON file is blocked there */
      let result=window.LLL_PHOTO_MANIFEST?JSON.parse(JSON.stringify(window.LLL_PHOTO_MANIFEST)):null;
      if(!result){const response=await fetch('photo-checker-manifest.json?deploy='+Date.now(),{cache:'no-store'});
        if(!response.ok)throw new Error('Deployment manifest returned HTTP '+response.status);
        result=await response.json()}
      if(result.schemaVersion!==2||!Array.isArray(result.rows)||!result.counts||!result.bySection||result.rows.some(r=>!r.path||!r.filename||!r.section||!['found','missing','invalid'].includes(r.status)))throw new Error('Invalid deployment manifest');
      const calculatedFound=result.rows.reduce((n,r)=>n+(r.status==='found'),0);
      if(calculatedFound!==result.counts.found||result.rows.length!==result.counts.required||result.counts.missing!==result.rows.length-calculatedFound)throw new Error('Build counter mismatch');
      counters=result;register=result.rows;if(window.LLL_PHOTO_LIVE){for(const r of register){if(r.status!=='found'&&(r.acceptedPaths||[r.path]).some(p=>window.LLL_PHOTO_LIVE.has(p))){r.status='found';flippedNames.add(r.filename.toLowerCase());result.counts.found++;result.counts.missing--;const b=result.bySection[r.section];if(b){b.found++;b.missing--;}}}window.LLL_PHOTO_LIVE.setCanon([...flippedNames]);}
      $('required-count').textContent=fmt(result.counts.required);$('found-count').textContent=fmt(result.counts.found);$('missing-count').textContent=fmt(result.counts.missing);
      const percent=result.counts.required?Math.round(result.counts.found/result.counts.required*1000)/10:0;
      $('photo-progress').setAttribute('aria-valuenow',String(percent));$('progress-bar').style.width=percent+'%';
      $('build-info').textContent=`Generated for deployment ${new Date(result.generatedAt).toLocaleString()} · ${percent}% found · ${fmt(result.counts.planned)} planned image requests · ${fmt(result.counts.invalid)} invalid JPG files. Reload this page after redeploying to refresh.`;
      section.querySelectorAll('option:not(:first-child)').forEach(o=>o.remove());
      for(const s of Object.keys(result.bySection).sort()){const option=document.createElement('option');option.value=s;option.textContent=s;section.append(option)}
      $('waiting').hidden=true;controls.forEach(c=>c.disabled=false);naming();status.disabled=missingOnly;rebuild();
    }catch(error){$('waiting').hidden=true;$('load-error').hidden=false;$('load-error').textContent='Photo Checker could not load the deployed inventory: '+error.message+'. Redeploy the website if this inventory is missing, then choose Refresh inventory.';}finally{retry.disabled=false;}
  }
  load();
})();
