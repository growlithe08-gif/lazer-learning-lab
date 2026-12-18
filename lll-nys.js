/* Every "Not yet sourced" label links to the editorial rule (policy.html#editorial-standard). Works on dynamic content too. */
(function () {
  'use strict';
  var RE = /Not yet sourced/g, SKIP = 'svg,a,button,input,textarea,select,script,style,option,title,[contenteditable],.lll-nys-ok,[data-no-nys]';
  var busy = false, timer = 0;
  function wrap(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), hits = [], n;
    while ((n = w.nextNode())) { if (n.nodeValue.indexOf('Not yet sourced') < 0) continue; var p = n.parentElement; if (!p || p.closest(SKIP)) continue; hits.push(n); }
    hits.forEach(function (node) {
      var parts = node.nodeValue.split(RE), f = document.createDocumentFragment();
      parts.forEach(function (s, i) {
        if (s) f.appendChild(document.createTextNode(s));
        if (i < parts.length - 1) { var a = document.createElement('a'); a.href = 'policy.html#editorial-standard'; a.className = 'lll-nys'; a.textContent = 'Not yet sourced'; a.title = 'Why we say this: our editorial standard'; f.appendChild(a); }
      });
      node.parentNode.replaceChild(f, node);
    });
  }
  function run() { if (busy) return; busy = true; try { wrap(document.body); } catch (e) {} busy = false; }
  function later() { clearTimeout(timer); timer = setTimeout(run, 250); }
  function start() { run(); new MutationObserver(function (m) { if (!busy) later(); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
