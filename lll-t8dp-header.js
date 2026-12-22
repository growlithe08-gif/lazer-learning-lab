/* T8dp/T8dq: one architectural header strip. Moves the wing label and room badge into the breadcrumb so
   "Grand Atrium > Wing | Room ... All rooms" is a single row. Nothing is removed from the page: the old
   .lll-wayrow stays in the DOM (other scripts anchor to it) but is hidden. Decoration only. */
(function(){
  'use strict';
  var tries=0;
  function merge(){
    try{
      var trail=document.querySelector('.lab-wing-trail');
      var label=document.querySelector('.lll-wing-label');
      var badge=document.querySelector('.lab-room-number-badge');
      if(!trail||!label||!badge)return false;
      if(label.parentElement===trail&&badge.parentElement===trail){return true;}
      /* T33-P3: the campus trail already reads Atrium › District › Wing › Room; the wing pill takes the wing link's place */
      if(trail.dataset.campus){
        var wl=trail.querySelector('.lab-trail-wing');
        if(wl){label.classList.add('lab-trail-wing-pill');trail.insertBefore(label,wl);wl.classList.add('lll-strip-dupe');}
        var cur=trail.querySelector('.lab-current');trail.insertBefore(badge,cur?cur.nextSibling:trail.querySelector('.lab-all-rooms'));
        document.documentElement.classList.add('lll-t8dp-strip');return true;
      }
      var kids=[].slice.call(trail.children),dupe=null,i;
      for(i=0;i<kids.length;i++){
        var t=(kids[i].textContent||'').trim();
        if(/^Wing 0\d/.test(t)&&kids[i]!==label&&!kids[i].classList.contains('lab-all-rooms')){dupe=kids[i];break;}
      }
      var anchor=dupe||trail.querySelector('.lab-all-rooms');
      if(dupe){
        var prev=dupe.previousElementSibling;
        if(prev&&prev.getAttribute('aria-hidden')==='true'){prev.classList.add('lll-strip-sep');}
        dupe.classList.add('lll-strip-dupe');
      }
      trail.insertBefore(label,anchor);
      trail.insertBefore(badge,anchor);
      document.documentElement.classList.add('lll-t8dp-strip');
      return true;
    }catch(e){return false;}
  }
  /* No breadcrumb on this page: keep its own way-row, but give it the same compact look. */
  function solo(){
    if(!document.querySelector('.lab-wing-trail')&&document.querySelector('.lll-wayrow'))document.documentElement.classList.add('lll-t8dr-solo');
  }
  function go(){
    if(merge())return;
    if(tries++>8){
      solo();
      return;
    }
    setTimeout(go,300);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  window.addEventListener('load',function(){merge();setTimeout(merge,800);setTimeout(solo,1200);});
  /* Other scripts rebuild the way-row late on some pages; keep the strip merged for the first few seconds. */
  try{
    var mo=new MutationObserver(function(){merge();});
    var start=function(){mo.observe(document.body,{childList:true,subtree:true});setTimeout(function(){mo.disconnect();},6000);};
    if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
  }catch(e){}
})();
