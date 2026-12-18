/* One verified artwork per frame; never substitute a random image or a decorative SVG.
   A curator-owned local JPG has priority, followed by a Wikimedia/Wikipedia page
   thumbnail only for works marked public domain. Remote previews are not counted as
   local photographs by the Photo Checker. */
(()=>{
 'use strict';
 const catalogue=window.LLL_GALLERY_COLLECTION?.images||[];
 const meta=new Map(catalogue.map(item=>[item.id,item]));
 const resolved=new Map(),pending=new Map();
 const isImageUrl=s=>typeof s==='string'&&/^https:\/\/(?:upload\.wikimedia\.org|.*\.wikipedia\.org|commons\.wikimedia\.org)\//i.test(s);
 const normalize=s=>String(s||'').replaceAll('_',' ').replaceAll('’',"'").replace(/\s+/g,' ').trim().toLowerCase();
 function localImage(url){return new Promise(resolve=>{
  if(!url||!/^images\/gallery\/[a-z0-9-]+\.jpg$/.test(url)){resolve(null);return;}
  const base=url.split('/').pop().replace(/^art-/,'');
  const tryOne=(u,next)=>{const im=new Image();im.onload=()=>resolve({src:u,kind:'local',ratio:im.naturalWidth/im.naturalHeight});im.onerror=next;im.src=u;};
  /* the photo may be saved with its gallery- prefix (as the Checker lists it) or as the bare name (mona-lisa.jpg) */
  tryOne(url,()=>tryOne('gallery-'+base,()=>tryOne(base,()=>resolve(null))));
 });}
 /* T22 fetch guard: the Wikipedia lookup is polite and quiet. Titles go 50 per request (the API's limit), one request
    at a time; answers are cached for the visit; and after a blocked, rate-limited (429) or failed request the gallery
    stops asking for ten minutes and shows its own "reproduction not available" state, so a blocked network does not
    produce a stream of failed requests. Offline browsers do not ask at all. */
 const WIKI_OFF='lll-wiki-off',WIKI_CACHE='lll-wiki-thumbs';
 const store={get(k){try{return sessionStorage.getItem(k)}catch(_){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(_){}}};
 const wikiPaused=()=>{if(navigator.onLine===false)return true;const t=Number(store.get(WIKI_OFF)||0);return t>0&&Date.now()-t<600000;};
 const pauseWiki=()=>store.set(WIKI_OFF,String(Date.now()));
 function cacheRead(){try{const o=JSON.parse(store.get(WIKI_CACHE)||'{}');return o&&typeof o==='object'?o:{}}catch(_){return {}}}
 function cacheWrite(o){try{store.set(WIKI_CACHE,JSON.stringify(o).slice(0,400000))}catch(_){}}
 let wikiChain=Promise.resolve();
 const lookupWikipedia=rows=>{const run=wikiChain.then(()=>lookupWikipediaNow(rows));wikiChain=run.catch(()=>{});return run;};
 async function lookupWikipediaNow(rows){
  const allowed=rows.filter(row=>row.publicDomain&&row.wikiTitle);
  const result=new Map();
  if(!allowed.length)return result;
  const cache=cacheRead(),todo=[];
  for(const row of allowed){const c=cache[row.id];if(c&&isImageUrl(c))result.set(row.id,{src:c,kind:'public-domain page image'});else if(c!=='none')todo.push(row);}
  for(let i=0;i<todo.length;i+=50){
    if(wikiPaused())break;
    const group=todo.slice(i,i+50);
    const query=new URLSearchParams({action:'query',prop:'pageimages',pithumbsize:'900',format:'json',formatversion:'2',redirects:'1',origin:'*',titles:group.map(x=>x.wikiTitle).join('|')});
    try{
      const response=await fetch('https://en.wikipedia.org/w/api.php?'+query.toString(),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout?AbortSignal.timeout(6500):undefined});
      if(!response.ok){pauseWiki();break;}
      const json=await response.json().catch(()=>null);
      if(!json||typeof json!=='object'){pauseWiki();break;}
      const aliases=new Map();
      for(const redirect of json?.query?.redirects||[])aliases.set(normalize(redirect.from),normalize(redirect.to));
      for(const normalization of json?.query?.normalized||[])aliases.set(normalize(normalization.from),normalize(normalization.to));
      const pages=Array.isArray(json?.query?.pages)?json.query.pages:[];
      for(const item of group){
        const requested=normalize(item.wikiTitle),target=aliases.get(requested)||requested;
        const page=pages.find(p=>normalize(p&&p.title)===target);
        const src=page?.thumbnail?.source;
        if(src&&isImageUrl(src)){result.set(item.id,{src,kind:'public-domain page image'});cache[item.id]=src;}else cache[item.id]='none';
      }
    }catch(_){ pauseWiki(); break; /* A blocked remote API is not evidence of a local photo. */ }
  }
  cacheWrite(cache);
  return result;
 }
 async function prepareBatch(ids){
  const entries=ids.map(id=>meta.get(id)).filter(Boolean);
  const locals=await Promise.all(entries.map(e=>localImage(e.path)));
  const toRequest=[];
  entries.forEach((e,i)=>{if(locals[i])resolved.set(e.id,locals[i]);else toRequest.push(e)});
  const remote=await lookupWikipedia(toRequest);
  for(const e of toRequest){
   if(e.verifiedCommons && !remote.has(e.id))remote.set(e.id,{src:e.verifiedCommons,kind:'verified open-access Wikimedia Commons file'});
   if(remote.has(e.id))resolved.set(e.id,remote.get(e.id));
   else resolved.set(e.id,null);
  }
 }
 function prefetch(ids){
  const started=Array.from(new Set(ids)).filter(id=>meta.has(id)&&!pending.has(id));
  if(started.length){
   const promise=prepareBatch(started).catch(()=>{});
   for(const id of started)pending.set(id,promise.then(()=>resolved.get(id)||null));
  }
  return Promise.all(ids.map(id=>pending.get(id)||Promise.resolve(resolved.get(id)||null)));
 }
 async function attach(img,id,options={}){
  const e=meta.get(Number(id));if(!e||!(img instanceof HTMLImageElement))return;
  const parent=img.closest('.museum-painting,.gallery-card-image,.placard-gallery-frame');
  img.hidden=true;img.removeAttribute('src');img.setAttribute('aria-hidden','true');
  const [result]=await prefetch([e.id]);
  if(!img.isConnected)return;
  if(!result){
   const status=options.status||parent?.querySelector('.museum-repro-status');
   if(status)status.textContent='';
   const cardNote=parent?.querySelector('.gallery-card-photo-note');if(cardNote)cardNote.textContent='';
   if(options.caption){options.caption.textContent='Authentic artwork reproduction not available · view collection record';img.onload=null;img.onerror=null;img.src='images/curator-gallery/artwork-awaiting-image.svg';img.hidden=false;img.alt='No verified reproduction available';}
   return;
  }
  img.onload=()=>{
   img.hidden=false;img.removeAttribute('aria-hidden');
   img.alt=String(options.alt||window.LLL_ARCHIVES?.gallery?.[e.id]?.[0]||'Artwork');
   const ratio=img.naturalWidth/img.naturalHeight;
   if(Number.isFinite(ratio)&&ratio>.15&&ratio<7)parent?.style.setProperty('--picture-ratio',String(ratio));
   if(parent)parent.classList.add('has-reproduction');
   const status=options.status||parent?.querySelector('.museum-repro-status');
   if(status)status.textContent='';
   if(options.caption)options.caption.textContent=result.kind==='local'?'Curator-provided JPG · artwork reproduction': 'Public-domain artwork preview via Wikipedia / Wikimedia Commons';
  };
  img.onerror=()=>{
   img.hidden=true;img.removeAttribute('src');
   if(options.caption){options.caption.textContent='Authentic artwork reproduction unavailable · open the museum record';img.onload=null;img.onerror=null;img.src='images/curator-gallery/artwork-awaiting-image.svg';img.hidden=false;img.alt='No verified reproduction available';}
   if(options.status)options.status.textContent='Authentic image unavailable';
  };
  img.src=result.src;
 }
 window.LLL_GALLERY_IMAGES={prefetch,attach,metadata:meta};
})();
