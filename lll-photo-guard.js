/* Photo slots, flat edition. EVERY curator .jpg lives in the site root, in the same folder as index.html (no subfolders).
   Each slot always requests its real root-level file (then the same name without its wing prefix, e.g. anglerfish.jpg), so a photo saved with its exact listed filename shows up on the next
   page load with no build step. If the file is not there, the browser's error event runs, the page's own handler gets first
   go, and anything left over becomes the "Awaiting verified photo" placeholder (genuine Photo Checker slots only).
   Older nested paths still written in page data (images/countries/af/food-doogh.jpg) are translated to their flat name
   (country-af-food-doogh.jpg) by lllFlatten below; the same rules live in qa/flatten.py and qa/check-flat.py proves they agree. */
(function(){
  'use strict';
  if(window.lllPhotoGuard)return;
  var IDX=window.LLL_IMAGE_INDEX||new Set(), AWAIT=window.LLL_AWAITING_PHOTO||'images/countries/awaiting-photo.svg';
  var LOCAL=/^(?:images\/[^?#"'<>]+|[a-z0-9][a-z0-9._-]*)\.(?:jpe?g|png|webp)$/i;
  /*FLAT-BEGIN*/
  var FLAT=[[/^images\/countries\/([a-z]{2})\/(.+\.jpe?g)$/i,'country-$1-$2'],[/^images\/gallery\/art-(.+\.jpe?g)$/i,'gallery-$1'],[/^images\/gallery\/(.+\.jpe?g)$/i,'gallery-$1'],
   [/^images\/library\/(.+\.jpe?g)$/i,'library-$1'],[/^images\/people\/makers\/(.+\.jpe?g)$/i,'maker-$1'],[/^images\/people\/moments\/(.+\.jpe?g)$/i,'moment-$1'],
   [/^images\/weekly-people\/makers\/(.+\.jpe?g)$/i,'weekly-maker-$1'],[/^images\/weekly-people\/moments\/(.+\.jpe?g)$/i,'weekly-moment-$1'],[/^images\/weekly\/(.+\.jpe?g)$/i,'weekly-$1'],
   [/^images\/michelin\/restaurants\/(.+\.jpe?g)$/i,'michelin-restaurant-$1'],[/^images\/michelin\/high42\/chefs\/(.+\.jpe?g)$/i,'michelin-h42-chef-$1'],
   [/^images\/michelin\/high42\/restaurants\/(.+\.jpe?g)$/i,'michelin-h42-restaurant-$1'],[/^images\/sports\/f1\/history\/(.+\.jpe?g)$/i,'f1-history-$1'],[/^images\/memorials\/(.+\.jpe?g)$/i,'memorial-$1']];
  function lllFlatten(p){
    if(typeof p!=='string'||p.indexOf('images/')!==0)return p;
    for(var i=0;i<FLAT.length;i++)if(FLAT[i][0].test(p))return p.replace(FLAT[i][0],FLAT[i][1]);
    var m=/^images\/(.+\.jpe?g)$/i.exec(p); return m?m[1].replace(/\//g,'-'):p;
  }
  var UNPFX=/^(?:country-(?=[a-z]{2}-)|weekly-(?:maker|moment)-|michelin-(?:h42-)?(?:restaurant|chef)-|michelin-|f1-history-|f1-|weekly-|notes-|moment-|maker-|musical-|nfl-|mlb-|nba-|element-|venue-|fossil-|tdf-|gallery-|animal-|memorial-|library-|moto-|boxing-|circuit-|wrc-|pl-)/i;
  function lllUnprefix(n){
    var m=UNPFX.exec(n); if(!m)return null; var rest=n.slice(m[0].length);
    return /[a-z]/i.test(rest.replace(/\.[^.]*$/,''))?rest:null;
  }
  /*FLAT-END*/
  window.lllFlatten=lllFlatten; window.lllUnprefix=lllUnprefix;
  var ROOTJPG=/^[a-z0-9][a-z0-9._-]*\.jpe?g$/i;
  var enabled=true;
  function direct(p){return typeof p==='string'&&ROOTJPG.test(lllFlatten(p))}
  function missing(p){return enabled&&typeof p==='string'&&LOCAL.test(p)&&!direct(p)&&!IDX.has(lllFlatten(p))}
  window.lllIsDropIn=direct;
  window.lllAwaitingFigure=function(path){var e=function(t){return String(t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
    return '<figure class="hl-photo-slot"'+(path?' data-slot="'+e(path)+'"':'')+'><img src="'+e(AWAIT)+'" alt="" width="220" height="150"></figure>'};
  /* a drop-in photo that has not been saved yet: let the page's own handler run, then show the placeholder if nothing took over */
  document.addEventListener('error',function(e){
    var img=e.target; if(!img||img.tagName!=='IMG'||img.__lllFired)return;
    var src=img.getAttribute('src')||''; if(!direct(src))return;
    /* 1) the exact flat name was not found: try the same photo saved WITHOUT its wing prefix (anglerfish.jpg for animal-anglerfish.jpg) before giving up */
    if(!img.__lllAlt){ var alt=lllUnprefix(lllFlatten(src)); if(alt&&alt!==src&&ROOTJPG.test(alt)){ e.stopImmediatePropagation(); img.__lllAlt=src; rawSet(img,alt); return } }
    var primary=img.__lllAlt||src;
    img.__lllFired=1; img.dataset.lllMissing=primary; if(!img.dataset.curatorFile)img.dataset.curatorFile=primary;
    setTimeout(function(){
      if(!img.isConnected||img.hidden||img.style.display==='none'||img.getAttribute('src')!==src||img.classList.contains('empty'))return;
      var par=img.parentNode; if(par&&par.classList&&(par.classList.contains('missing')||par.classList.contains('empty')))return;
      var n=img.nextElementSibling; if(n&&n.classList&&n.classList.contains('mega-photo-fallback'))return;
      slots(function(S){
        if(!img.isConnected||img.getAttribute('src')!==src)return;
        if(S.has(primary)){ rawSet(img,AWAIT); img.classList.add('lll-awaiting'); if(!img.alt)img.alt=''; track(img,primary); }
        else { img.classList.add('lll-noslot'); img.hidden=true; img.alt=''; }   /* not a Photo Checker slot: no crosshair */
      });
    },40);
  },true);

  /* LIVE drop-in: a photo saved after the page opened replaces its Awaiting frame (the frame is removed from the DOM, not hidden) and bumps the live counter */
  var waiting=[], cursor=0, pollT=0;
  function track(img,p){ for(var i=0;i<waiting.length;i++)if(waiting[i].img===img){waiting[i].p=p;return} var w={img:img,p:p}; waiting.push(w); startPoll(); setTimeout(function(){decorate(w)},700); setTimeout(function(){decorate(w)},3500); }
  /* T8cn: no photo brief or Commons link is ever shown to visitors; briefs live only in photo-checker.html */
  function decorate(w){ return }
  function startPoll(){ if(pollT)return; pollT=setInterval(poll,10000); }
  function candidates(p){ var f=lllFlatten(p),a=lllUnprefix(f),o=[f]; if(a&&a!==f&&ROOTJPG.test(a))o.push(a); return o; }
  function fill(w,url){
    var img=w.img; waiting.splice(waiting.indexOf(w),1); if(w.dec&&w.dec.parentNode)w.dec.parentNode.removeChild(w.dec);
    if(window.LLL_PHOTO_LIVE)window.LLL_PHOTO_LIVE.record(lllFlatten(w.p));
    if(!img.isConnected)return;
    var fig=img.closest&&img.closest('figure.hl-photo-slot');
    img.classList.remove('lll-awaiting','lll-noslot'); img.hidden=false; img.__lllFired=0; img.alt=img.dataset.lllAlt||''; delete img.dataset.lllMissing;
    img.removeAttribute('width'); img.removeAttribute('height'); rawSet(img,url);
    /* 23 Dec 2026: the photo stays inside its figure, so the figure (not the card around it) is the photo's frame */
    if(fig&&fig.parentNode){ img.classList.add('hl-photo'); fig.classList.remove('hl-photo-slot'); fig.classList.add('hl-photo-frame'); fig.removeAttribute('data-slot'); }
    else { var n=img.nextElementSibling; if(n&&/awaiting verified photo/i.test(n.textContent||'')&&n.tagName!=='IMG')n.remove(); }
    [].slice.call((img.parentNode||document).querySelectorAll('figcaption')).forEach(function(c){ if(/^awaiting verified photo/i.test((c.textContent||'').trim()))c.remove(); });
  }
  function probe1(w){
    var c=candidates(w.p),i=0; (function next(){ if(i>=c.length)return; var im=new Image(); im.onload=function(){ if(im.naturalWidth>0)fill(w,c[i]); }; im.onerror=function(){ i++; next(); }; im.src=c[i]+'?live='+Date.now(); })();
  }
  function poll(){ waiting.slice().forEach(decorate);
    [].forEach.call(document.querySelectorAll('figure.hl-photo-slot'),function(f){ var im=f.querySelector('img'),sl=f.getAttribute('data-slot'); if(!im||!sl||im.__lllT)return; im.__lllT=1; track(im,sl.trim()); });
    waiting=waiting.filter(function(w){return w.img.isConnected}); if(!waiting.length||document.hidden)return;
    for(var n=0;n<Math.min(12,waiting.length);n++){ var w=waiting[(cursor+n)%waiting.length]; if(w)probe1(w); } cursor+=12;
  }
  document.addEventListener('visibilitychange',function(){ if(!document.hidden)poll(); }); window.addEventListener('focus',poll);
  window.lllPollAwaiting=poll; startPoll(); setTimeout(poll,1500);
  /* any root .jpg that loads for a tracked slot counts as found */
  document.addEventListener('load',function(e){
    var img=e.target; if(!img||img.tagName!=='IMG'||!img.naturalWidth||img.classList.contains('lll-awaiting'))return;
    var src=img.getAttribute('src')||''; if(src===AWAIT||!direct(src))return; var p=img.__lllAlt||src;
    slots(function(S){ if(S.has(lllFlatten(p))&&window.LLL_PHOTO_LIVE)window.LLL_PHOTO_LIVE.record(lllFlatten(p)); });
  },true);
  var prevExists=window.lllImageExists;
  window.lllImageExists=function(p){return direct(p)||(prevExists?prevExists(lllFlatten(p)):IDX.has(lllFlatten(p)))};
  var srcDesc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  var rawSet=Function.prototype.call.bind(srcDesc.set), rawSetAttr=Element.prototype.setAttribute;
  var SQ=null;
  function slots(cb){
    if(window.LLL_SLOT_PATHS)return cb(window.LLL_SLOT_PATHS);
    if(SQ){SQ.push(cb);return}
    SQ=[cb]; var s=document.createElement('script'); s.src='lll-slot-paths.js';
    function done(){ var S=window.LLL_SLOT_PATHS||new Set(); var q=SQ; SQ=null; q.forEach(function(f){f(S)}); }
    s.onload=done; s.onerror=function(){window.LLL_SLOT_PATHS=new Set();done()}; document.head.appendChild(s);
  }
  function fire(img,path){
    if(img.__lllFired)return; img.__lllFired=1;
    img.dataset.lllMissing=path; if(!img.dataset.curatorFile)img.dataset.curatorFile=path;
    setTimeout(function(){
      img.dispatchEvent(new Event('error'));
      setTimeout(function(){
        if(!img.isConnected||img.hidden||img.style.display==='none'||img.getAttribute('src')||img.classList.contains('empty'))return;
        var par=img.parentNode; if(par&&par.classList&&(par.classList.contains('missing')||par.classList.contains('empty')))return;
        var n=img.nextElementSibling; if(n&&n.classList&&n.classList.contains('mega-photo-fallback'))return;
        slots(function(S){
          if(!img.isConnected||img.getAttribute('src'))return;
          if(S.has(path)){ rawSet(img,AWAIT); img.classList.add('lll-awaiting'); if(!img.alt)img.alt=''; track(img,path); }
          else { img.classList.add('lll-noslot'); img.hidden=true; img.alt=''; }   /* not a Photo Checker slot: no crosshair */
        });
      },40);
    },0);
  }
  Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:true,get:srcDesc.get,
    set:function(v){ v=lllFlatten(v); if(missing(v)){fire(this,v);return} this.__lllFired=0; rawSet(this,v); }});
  HTMLImageElement.prototype.setAttribute=function(n,v){
    if(String(n).toLowerCase()==='src'){ v=lllFlatten(v); if(missing(v)){fire(this,v);return} }
    return rawSetAttr.call(this,n,v);
  };
  var IMG=/(<img\b[^>]*?)\ssrc=(["'])([^"']+)\2/gi;
  function clean(html){
    if(typeof html!=='string'||html.indexOf('<img')<0)return html;
    return html.replace(IMG,function(m,pre,q,url0){
      var url=lllFlatten(url0);
      return missing(url)?pre+' data-lll-missing="'+url.replace(/"/g,'&quot;')+'" data-curator-file="'+url.replace(/"/g,'&quot;')+'"':(url!==url0?pre+' src='+q+url+q:m);
    });
  }
  function scan(root){
    if(!root||!root.querySelectorAll)return;
    var list=root.querySelectorAll('img[data-lll-missing]:not([src])');
    for(var i=0;i<list.length;i++)fire(list[i],list[i].getAttribute('data-lll-missing'));
    if(root.matches&&root.matches('img[data-lll-missing]:not([src])'))fire(root,root.getAttribute('data-lll-missing'));
  }
  var ih=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:ih.enumerable,get:ih.get,
    set:function(v){ih.set.call(this,clean(v));scan(this)}});
  var iah=Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML=function(pos,html){iah.call(this,pos,clean(html));scan(this.parentNode||this)};
  window.lllPhotoGuard={missing:missing,off:function(){enabled=false},on:function(){enabled=true}};
})();

/* T8cd: photos are never zoomed or cropped; every .jpg fits whole inside its fixed frame. */
(function(){try{var s=document.createElement('style');s.id='lll-contain-photos';s.textContent='img[src$=".jpg"],img[src$=".jpeg"],img[src*=".jpg?"]{object-fit:contain!important;object-position:center!important;background-color:transparent!important}';(document.head||document.documentElement).appendChild(s)}catch(e){}})();

/* T8dg flush border-fit: when a curator .jpg loads it is marked .is-loaded and its frame .lll-photo-frame; CSS (style.css) then makes it fill the frame edge to edge
   (100% x 100%, object-fit: cover, display block), drops the placeholder tint, padding, glyph and camera/"awaiting" text, and keeps heads in frame on person frames (center 20%). */
(function () {
  'use strict';
  var JPG = /\.jpe?g(\?|#|$)/i, PERSON = /(portrait|person|people|athlete|player|driver|rider|boxer|chef|curator|laureate|maker|\bbio|avatar|founder|scientist|artist|leader|president|champion|archive-person|passport-photo|squad|roster|cv\b)/i;
  var PH = /(\bph\b|-ph\b|placeholder|awaiting|blank|fallback|camera|noimg|no-img|empty|missing|glyph|preparation|soon)/i;
  function mark(i) {
    if (!i || i.tagName !== 'IMG' || !i.naturalWidth || i.hidden || i.classList.contains('lll-awaiting') || i.classList.contains('lll-noslot')) return;
    if (!JPG.test(i.currentSrc || i.src || '')) return;
    var p = i.parentElement; if (!p) return;
    i.classList.add('is-loaded');
    var ctx = (i.alt || '') + ' ' + (i.getAttribute('src') || '') + ' ' + (p.className || '') + ' ' + ((p.parentElement && p.parentElement.className) || '');
    if (typeof ctx === 'string' && PERSON.test(ctx)) i.classList.add('lll-ph-person');
    var cls = String(p.className || '');
    if (/photo|frame|slot|thumb|portrait|figure|pic|img|image|wrap/i.test(cls) || p.tagName === 'FIGURE' || p.tagName === 'PICTURE' || p.children.length === 1) {
      p.classList.add('lll-photo-frame');
      [].forEach.call(p.children, function (c) { if (c === i || c.tagName === 'IMG') return; if (PH.test(String(c.className || '')) || /awaiting verified photo|in preparation|coming soon/i.test(c.textContent || '')) c.classList.add('lll-ph-gone'); });
    }
  }
  /* frames sized by min-height/aspect-ratio give a percentage height nothing to resolve against: pin the photo to the frame so no strip is left */
  function fit(i) {
    var p = i.parentElement; if (!p || !i.classList.contains('is-loaded')) return;
    i.classList.remove('lll-fill-abs'); var gap = p.clientHeight - i.offsetHeight;
    if (gap > 1 && p.clientHeight > 0) { if (getComputedStyle(p).position === 'static') p.style.position = 'relative'; i.classList.add('lll-fill-abs'); }
  }
  function fitAll() { [].forEach.call(document.querySelectorAll('img.is-loaded'), fit); }
  var ft = 0; function later() { clearTimeout(ft); ft = setTimeout(fitAll, 120); }
  window.addEventListener('resize', later);
  document.addEventListener('load', function (e) { mark(e.target); if (e.target && e.target.tagName === 'IMG') { later(); } }, true);
  function scan() { [].forEach.call(document.images, function (i) { if (i.complete) mark(i); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan(); setTimeout(fitAll, 800);
  try { new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { if (n.tagName === 'IMG') { if (n.complete) mark(n); } else [].forEach.call(n.querySelectorAll('img'), function (i) { if (i.complete) mark(i); }); } }); }); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
})();
