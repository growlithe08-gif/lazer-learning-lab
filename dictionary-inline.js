/* Inline niche-term dictionary: underlines the first use of each glossary term in a page's main
   content and opens a small popover with a definition, the rooms that feature it, and an Oxford
   Learner's Dictionaries lookup. Data comes from dictionary-data.js (window.LLL_DICTIONARY). */
(function () {
  'use strict';
  var D = window.LLL_DICTIONARY;
  if (!D || !D.length) return;
  var page = (location.pathname.split('/').pop() || 'index.html');
  if (/^(dictionary|exam|fact-or-fiction|photo-checker)\.html$/.test(page)) return;
  var SKIP = {Cell:1,Score:1,Index:1,Element:1,Delta:1,Legacy:1,Ensemble:1,Bracket:1};
  var CAP = 10, done = {}, count = 0, passes = 0;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var slug = function (t) { return t.replace(/\W+/g, '-').toLowerCase(); };
  var terms = D.filter(function (x) { return !SKIP[x.t]; }).sort(function (a, b) { return b.t.length - a.t.length; });
  var rx = terms.map(function (x) {
    var core = x.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[’']/g, "['’]");
    return { x: x, re: new RegExp('(^|[^A-Za-z0-9])(' + core + ')(?![A-Za-z0-9])', /^[A-Z0-9]{2,}$/.test(x.t) ? '' : 'i') };
  });
  var BAD = /^(A|BUTTON|H1|H2|H3|H4|H5|H6|NAV|FOOTER|HEADER|SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|LABEL|SUMMARY|CODE|SVG|CANVAS|NOSCRIPT|IFRAME)$/;
  function ok(node) {
    for (var p = node.parentNode; p && p.nodeType === 1; p = p.parentNode) {
      if (BAD.test(p.tagName) || (p.classList && (p.classList.contains('lll-term') || p.classList.contains('lll-term-pop'))) || p.hasAttribute('data-no-glossary') || p.isContentEditable || p.getAttribute('role') === 'button') return false;
      if (p.tagName === 'MAIN') return true;
    }
    return false;
  }
  function scan() {
    var main = document.querySelector('main'); if (!main || count >= CAP) return;
    var w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) if (n.nodeValue.length > 3 && ok(n) && n.parentNode.getClientRects().length) nodes.push(n);
    nodes.forEach(function (node) {
      if (count >= CAP || !node.parentNode) return;
      for (var i = 0; i < rx.length; i++) {
        var r = rx[i]; if (done[r.x.t]) continue;
        var m = r.re.exec(node.nodeValue); if (!m) continue;
        var s = m.index + m[1].length, e = s + m[2].length;
        var mid = node.splitText(s); var after = mid.splitText(e - s);
        var sp = document.createElement('span');
        sp.className = 'lll-term'; sp.setAttribute('role', 'button'); sp.tabIndex = 0;
        sp.setAttribute('data-term', r.x.t); sp.setAttribute('aria-haspopup', 'dialog');
        sp.title = 'Click for a short definition';
        sp.textContent = mid.nodeValue; mid.parentNode.replaceChild(sp, mid);
        done[r.x.t] = 1; count++; return;
      }
    });
  }
  var pop = null, cur = null, openedAt = 0, absMode = false;
  function close() { if (pop) { pop.remove(); pop = null; } if (cur) { var c = cur; cur = null; c.focus && c.focus(); } }
  function open(el) {
    var t = el.getAttribute('data-term'), x = D.filter(function (y) { return y.t === t; })[0]; if (!x) return;
    if (pop) { pop.remove(); pop = null; }
    var feat = [];
    if (x.u && !/^dictionary/.test(x.u)) feat.push('<a href="' + esc(x.u) + '">' + esc(x.w) + ' room</a>');
    feat.push('<a href="dictionary.html#w-' + slug(x.t) + '">Dictionary</a>');
    pop = document.createElement('div'); pop.className = 'lll-term-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Definition of ' + x.t);
    pop.innerHTML = '<button type="button" class="tp-x" aria-label="Close definition">×</button><h3>' + esc(x.t) + '</h3><span class="tp-wing">' + esc(x.w) + '</span><p>' + esc(x.d) + '</p><p class="tp-feat"><strong>Featured in:</strong> ' + feat.join(' ') + '</p><a class="tp-ox" target="_blank" rel="noopener noreferrer" href="https://www.oxfordlearnersdictionaries.com/search/english/?q=' + encodeURIComponent(x.t.toLowerCase()) + '">Look up in Oxford Learner’s Dictionaries ↗</a>';
    var host = (el.closest && el.closest('dialog[open]')) || document.body;
    host.appendChild(pop); cur = el;
    var r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight, m = 12;
    var left = Math.max(m, Math.min(r.left, vw - pw - m));
    var top = r.bottom + 8;
    if (top + ph + m > vh) top = r.top - ph - 8;
    top = Math.max(m, Math.min(top, vh - ph - m));
    pop.style.left = left + 'px'; pop.style.top = top + 'px'; var ar = pop.getBoundingClientRect(); absMode = false;
    if (Math.abs(ar.left - left) > 1 || Math.abs(ar.top - top) > 1) { /* an ancestor transform turns fixed into document-relative: place by document coordinates and correct by the measured offset */
      absMode = true; pop.style.position = 'absolute'; pop.style.left = (left + window.scrollX) + 'px'; pop.style.top = (top + window.scrollY) + 'px';
      ar = pop.getBoundingClientRect(); pop.style.left = (left + window.scrollX + left - ar.left) + 'px'; pop.style.top = (top + window.scrollY + top - ar.top) + 'px'; }
    pop.style.maxHeight = (vh - 2 * m) + 'px'; pop.style.overflowY = 'auto';
    openedAt = Date.now(); pop.querySelector('.tp-x').focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.lll-term');
    if (t) { e.preventDefault(); if (pop && cur === t) close(); else open(t); return; }
    if (pop && !e.target.closest('.lll-term-pop')) { pop.remove(); pop = null; cur = null; }
    else if (e.target.closest && e.target.closest('.tp-x')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pop) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  }, true);
  function drop() { if (pop) { pop.remove(); pop = null; cur = null; } }
  window.addEventListener('resize', drop); document.addEventListener('scroll', function (e) { if (pop && !absMode && Date.now() - openedAt > 600 && !(e.target.closest && e.target.closest('.lll-term-pop'))) drop(); }, true);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('lll-term')) { e.preventDefault(); open(e.target); }
  });
  function run() { passes++; try { scan(); } catch (er) {} }
  function start() {
    run(); [800, 2500, 6000].forEach(function (ms) { setTimeout(run, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
