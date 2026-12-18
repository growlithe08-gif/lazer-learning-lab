/* T8ds: blocks directly under <main> that sit within a few dozen pixels of the page edge (1060-1262px) are
   snapped to the one shared edge, so left and right edges line up down the page. Reading columns that are narrower
   on purpose, full-bleed bands, and anything holding a canvas or iframe are left alone. */
(function(){
  'use strict';
  var timer;
  function snap(){
    var m=document.querySelector('main');if(!m)return;
    var vw=document.documentElement.clientWidth;if(vw<760)return;
    [].forEach.call(m.children,function(e){
      if(e.classList.contains('lll-edge-snap')||/^(SCRIPT|STYLE|NAV|DIALOG|ASIDE)$/.test(e.tagName)||e.hasAttribute('data-no-snap'))return;
      var r=e.getBoundingClientRect();
      if(r.height<60||r.width<1060||r.width>Math.min(vw-18,1262))return;
      var p=getComputedStyle(e).position;if(p==='fixed'||p==='absolute'||p==='sticky')return;
      if(e.querySelector('canvas,iframe,video'))return;
      e.classList.add('lll-edge-snap');
    });
  }
  function later(){clearTimeout(timer);timer=setTimeout(snap,150);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',snap);else snap();
  window.addEventListener('load',function(){snap();setTimeout(snap,700);});
  window.addEventListener('resize',later);
})();
