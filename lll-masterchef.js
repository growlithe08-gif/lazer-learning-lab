/* Wing 09: MasterChef Judges & Culinary Icons. Clickable profile cards (pt-modal), × close, exact scroll restoration. */
(function(){
  'use strict';
  var D=window.LLL_MASTERCHEF||[];if(!D.length)return;
  var host=document.getElementById('masterchef-judges');if(!host)return;
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var AWAIT=window.LLL_AWAITING_PHOTO||'images/countries/awaiting-photo.svg';
  var slot=function(d){return 'chef-'+d.id+'.jpg'};
  function photo(d,cls){
    var f=slot(d);
    if(window.LLL_IMAGE_INDEX&&window.LLL_IMAGE_INDEX.has&&window.LLL_IMAGE_INDEX.has(f))return '<figure class="mc-photo '+cls+'"><img src="'+esc(f)+'" alt="'+esc(d.name)+'" loading="lazy"></figure>';
    return window.lllAwaitingFigure?window.lllAwaitingFigure(f).replace('class="hl-photo-slot"','class="hl-photo-slot mc-photo '+cls+'"'):'<figure class="mc-photo '+cls+'"><img src="'+esc(AWAIT)+'" alt=""></figure>';
  }
  var NYS=/Not in the judge lists/;
  function nys(t){return esc(t).replace(/Not in the judge lists/g,'<a href="policy.html#editorial-standard">Not in the judge lists</a>')}
  host.innerHTML='<div class="mc-head"><span class="eyebrow">WING 09 · AT THE TABLE</span><h2 id="mc-title">MasterChef Judges &amp; Culinary Icons</h2><p>'+D.length+' judges and mentors from MasterChef Canada, US, UK, Australia, Italia and Singapore. Select a card for nationality, editions judged, signature restaurants and a short biography.</p><label class="mc-search"><span class="sr-only">Search judges</span><input type="search" id="mc-q" placeholder="Search judges, countries, restaurants" autocomplete="off"></label></div><div class="mc-grid" id="mc-grid"></div><p class="mc-note">Editions come from published judge lists; anything not confirmed is marked <a href="policy.html#editorial-standard">Not in the judge lists</a>.</p>';
  var grid=host.querySelector('#mc-grid'),q=host.querySelector('#mc-q');
  function render(filter){
    var f=(filter||'').toLowerCase().trim();
    var list=D.filter(function(d){return !f||(d.name+' '+d.nat+' '+d.editions+' '+d.style).toLowerCase().indexOf(f)>-1});
    grid.innerHTML=list.length?list.map(function(d){return '<button type="button" class="mc-card" data-mc="'+esc(d.id)+'">'+photo(d,'mc-thumb')+'<strong>'+esc(d.name)+'</strong><small>'+esc(d.nat.split(' (')[0])+'</small></button>'}).join(''):'<p class="mc-none">No judge matches that search.</p>';
  }
  render('');q.addEventListener('input',function(){render(q.value)});
  var modal=null,last=null,scrollY=0;
  function ensure(){
    if(modal)return modal;
    modal=document.createElement('div');modal.className='pt-modal mc-modal';modal.hidden=true;
    modal.innerHTML='<div class="pt-backdrop" data-mc-close></div><div class="pt-card mc-pcard" role="dialog" aria-modal="true" aria-labelledby="mc-name" tabindex="-1"><button type="button" class="pt-close" data-mc-close aria-label="Close">×</button><div class="mc-body"></div></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click',function(e){if(e.target.closest('[data-mc-close]'))close()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal&&!modal.hidden)close()});
    return modal;
  }
  function open(id,from){
    var d=D.filter(function(x){return x.id===id})[0];if(!d)return;
    var M=ensure();last=from||document.activeElement;scrollY=window.pageYOffset;
    M.querySelector('.mc-body').innerHTML='<div class="mc-phead">'+photo(d,'mc-portrait')+'<div><h3 id="mc-name">'+esc(d.name)+'</h3><p class="sport-dim">'+esc(d.nat)+'</p></div></div>'+
      '<h4 class="ath-h">MasterChef editions judged</h4><p>'+nys(d.editions)+'</p><h4 class="ath-h">Signature restaurants and style</h4><p>'+nys(d.style)+'</p><h4 class="ath-h">Biography</h4><p>'+nys(d.bio)+'</p>';
    M.hidden=false;document.body.classList.add('pt-modal-open');var c=M.querySelector('.mc-pcard');c.focus();c.scrollTop=0;
  }
  function close(){if(!modal||modal.hidden)return;modal.hidden=true;document.body.classList.remove('pt-modal-open');window.scrollTo(0,scrollY);if(last&&last.focus)try{last.focus({preventScroll:true})}catch(e){}}
  grid.addEventListener('click',function(e){var b=e.target.closest('[data-mc]');if(b)open(b.dataset.mc,b)});
  window.openMasterChef=open;
  if(location.hash.indexOf('#mc-')===0){var id=location.hash.slice(4);setTimeout(function(){open(id)},200)}
})();
