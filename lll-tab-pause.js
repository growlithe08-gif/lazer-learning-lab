/* Pauses animation loops while the tab is hidden: requestAnimationFrame callbacks requested during that time are held and resumed when the tab is visible again. */
(function(){'use strict';var raf=window.requestAnimationFrame;if(!raf||window.__lllTabPause)return;window.__lllTabPause=1;raf=raf.bind(window);var held=[];
window.requestAnimationFrame=function(cb){if(document.hidden){held.push(cb);return -held.length}return raf(cb)};
document.addEventListener('visibilitychange',function(){if(document.hidden)return;var q=held.splice(0);q.forEach(function(cb){raf(cb)})});})();
