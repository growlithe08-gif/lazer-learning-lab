/* T24: Fact or Fiction 100,000. The hand-built bank (data.js and the to-NNNN files) loads with the page; the generated cards in fof-bank/
   (built by qa/build-fof-100k.js from the Lab's own sourced datasets) load one 5,000-card chunk at a time and are shuffled into the queue
   still to come, so the page never downloads all 19 MB at once. */
(function () {
  var IDX = window.LLL_FOF_INDEX; if (!IDX || typeof FACT_OR_FICTION === 'undefined') return;
  var order = IDX.chunks.map(function (_, i) { return i; });
  for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
  var next = 0, busy = false;
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  function mix(rows) {
    var items = rows.map(function (r) { return { statement: r[0], isFact: !!r[1], explanation: esc(r[2]), wing: IDX.wings[r[3]] }; });
    Array.prototype.push.apply(FACT_OR_FICTION, items);
    try {
      if (typeof fofQueue !== 'undefined' && fofQueue.length) {
        var done = fofQueue.slice(0, fofIndex + 1), rest = fofQueue.slice(fofIndex + 1).concat(items);
        for (var k = rest.length - 1; k > 0; k--) { var m = Math.floor(Math.random() * (k + 1)), x = rest[k]; rest[k] = rest[m]; rest[m] = x; }
        fofQueue = done.concat(rest);
      }
    } catch (e) {}
  }
  function load() {
    if (busy || next >= order.length) return; busy = true;
    var n = order[next++], s = document.createElement('script');
    s.src = 'fof-bank/' + IDX.chunks[n].f; s.async = true;
    s.onload = function () { busy = false; var b = window.LLL_FOF_BANK && window.LLL_FOF_BANK[n]; if (b) { mix(b); delete window.LLL_FOF_BANK[n]; } };
    s.onerror = function () { busy = false; };
    document.head.appendChild(s);
  }
  window.LLL_FOF_TOTAL = IDX.total;
  /* first chunk once the page is idle, then another whenever fewer than 200 unplayed cards remain */
  var start = function () { load(); setInterval(function () { try { if (fofQueue.length - fofIndex < 200) load(); } catch (e) {} }, 4000); };
  if (document.readyState === 'complete') setTimeout(start, 300); else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
