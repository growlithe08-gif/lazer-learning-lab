/* Wraps every table that is not already scrollable in an overflow-x:auto wrapper (also tables the pages build later). */
(function(){'use strict';
var OV=new WeakMap();
function scrolls(e){if(OV.has(e))return OV.get(e);var r=false,o=getComputedStyle(e).overflowX;if(o==='auto'||o==='scroll')r=true;else if(e.parentElement&&e!==document.body)r=scrolls(e.parentElement);OV.set(e,r);return r}
function wrapOne(t){var p=t.parentElement;if(!p||t.dataset.lllWrapped)return;t.dataset.lllWrapped='1';
 if(scrolls(p))return;
 var w=document.createElement('div');w.className='lll-table-wrap';p.insertBefore(w,t);w.appendChild(t)}
/* chunked: at most ~6 ms per slice so pages with hundreds of tables never block */
function scan(){OV=new WeakMap();var l=Array.prototype.slice.call(document.getElementsByTagName('table')),i=l.length-1;
 (function step(){var t0=performance.now();while(i>=0){wrapOne(l[i]);i--;if(performance.now()-t0>6)break}if(i>=0)setTimeout(step,0)})()}
var pend=0;function later(){if(pend)return;pend=setTimeout(function(){pend=0;scan()},120)}
function start(){scan();try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();})();
