/* High 30 • Sports Photo Atlas. Read-only exhibit: no visitor uploads, no network API. */
(()=>{'use strict';
 const $=id=>document.getElementById(id), root=$('sports30-atlas');if(!root)return;
 const data=Array.isArray(window.LLL_HIGH30_SPORTS_PHOTO_DATA)?window.LLL_HIGH30_SPORTS_PHOTO_DATA:[];
 const present=new Set(Array.isArray(window.LLL_HIGH30_SPORTS_PRESENT)?window.LLL_HIGH30_SPORTS_PRESENT:[]);
 const group=$('sports30-group'),find=$('sports30-find'),photos=$('sports30-photos'),grid=$('sports30-grid');
 const previous=$('sports30-previous'),next=$('sports30-next'),pages=$('sports30-pages'),summary=$('sports30-summary');
 const lightbox=$('sports30-lightbox');const pageSize=24;let index=0,filtered=[];
 const groups=[...new Set(data.map(item=>item.group))];
 groups.forEach(g=>{if(g==='F1 circuits'){group.options[0].textContent=`F1 circuits (${data.filter(x=>x.group===g).length})`;return}const opt=document.createElement('option');opt.value=g;opt.textContent=`${g} (${data.filter(x=>x.group===g).length})`;group.append(opt)});
 const format=n=>Number(n).toLocaleString('en-US');
 const fallbackSvg=()=>{const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('width','54');svg.setAttribute('height','54');svg.setAttribute('viewBox','0 0 54 54');svg.setAttribute('aria-hidden','true');svg.innerHTML='<rect x="5" y="8" width="44" height="38" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="20" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7 41 12-12 8 8 8-12 12 15" fill="none" stroke="currentColor" stroke-width="2"/>';return svg};
 function card(item){
  const c=document.createElement('article');c.className='sports30-card';
  const figure=document.createElement('figure');figure.className='sports30-picture';
  const fallback=document.createElement('div');fallback.className='sports30-photo-fallback';fallback.append(fallbackSvg());
  const note=document.createElement('span');note.textContent='Photograph under curation';fallback.append(note);figure.append(fallback);
  const statusText=document.createElement('p');statusText.className='sports30-status';statusText.textContent='';
  let hasPhoto=false;
  // An actual file always takes precedence over stale catalogue availability data.
  const img=document.createElement('img');img.alt=item.title;img.loading='lazy';img.decoding='async';img.dataset.loaded='false';
  const preview=document.createElement('button');preview.type='button';preview.className='sports30-preview';preview.textContent='Enlarge image';preview.hidden=true;
  const show=()=>{hasPhoto=true;img.dataset.loaded='true';fallback.hidden=true;preview.hidden=false;statusText.textContent=item.group==='F1 circuits'?'Circuit illustration available':'Photograph available'};
  const hide=()=>{hasPhoto=false;img.dataset.loaded='false';fallback.hidden=false;preview.hidden=true;statusText.textContent=''};
  img.addEventListener('load',show);img.addEventListener('error',hide);
  // Lazy-loading browsers can defer this image until it is onscreen. Presence is rebuilt when publishing.
  img.src=item.src;
  preview.addEventListener('click',()=>{if(!hasPhoto||typeof lightbox.showModal!=='function')return;
   const shot=lightbox.querySelector('img');shot.src=item.src;shot.alt=item.title;lightbox.querySelector('p').textContent=item.title;lightbox.showModal();});
  figure.append(img,preview);c.append(figure);
  const body=document.createElement('div');body.className='sports30-card-copy';
  const type=document.createElement('span');type.className='sports30-label';type.textContent=item.group;
  const title=document.createElement('h3');title.textContent=item.title;
  const link=document.createElement('a');link.href=item.link;link.textContent=item.action+' ↗';
  body.append(type,title,statusText,link);c.append(body);return c;
 }
 function update(){const q=find.value.trim().toLocaleLowerCase('en');const g=group.value;const f=photos.value;
  filtered=data.filter(item=>(g==='all'||item.group===g)&&(!q||item.title.toLocaleLowerCase('en').includes(q)||item.group.toLocaleLowerCase('en').includes(q))&&(f==='all'||(f==='ready'?present.has(item.src):!present.has(item.src))));
  const totalPages=Math.max(1,Math.ceil(filtered.length/pageSize));index=Math.min(index,totalPages-1);
  grid.replaceChildren();const slice=filtered.slice(index*pageSize,(index+1)*pageSize);if(slice.length){slice.forEach(item=>grid.append(card(item)))}else{const empty=document.createElement('p');empty.className='sports30-empty';empty.textContent='No entries match those filters. Try another collection or clear your search.';grid.append(empty)}
  summary.textContent=`${format(filtered.length)} photographic records · ${format(present.size)} published JPGs in ${format(data.length)} indexed sports slots`;
  pages.textContent=`Page ${format(index+1)} of ${format(totalPages)}`;previous.disabled=index<=0;next.disabled=index>=totalPages-1;
 }
 const resetIndex=()=>{index=0;update()};group.addEventListener('change',resetIndex);photos.addEventListener('change',resetIndex);find.addEventListener('input',resetIndex);
 previous.addEventListener('click',()=>{index=Math.max(0,index-1);update();root.scrollIntoView({block:'start',behavior:'instant'})});
 next.addEventListener('click',()=>{index=Math.min(Math.ceil(filtered.length/pageSize)-1,index+1);update();root.scrollIntoView({block:'start',behavior:'instant'})});
 $('sports30-reset').addEventListener('click',()=>{group.value='F1 circuits';photos.value='all';find.value='';resetIndex();find.focus()});
 lightbox.querySelector('.sports30-close').addEventListener('click',()=>lightbox.close());
 lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
 window.LLL_SPORTS30_ATLAS_READY=true;update();
})();
