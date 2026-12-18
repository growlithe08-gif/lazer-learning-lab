/* T8dg: Formula 1 room tabs. "Race room" is the original room; "Databank" is the merged F1 Databank (f1-databank.js mounts into #f1d-main inside #f1-db-pane).
   The Databank keeps its own hash (#db, #db/drivers, #db/d/<driver-id>); old f1-databank.html links (#d/.. #c/.. #x/..) also open it. */
(function () {
  'use strict';
  var rp = document.getElementById('f1-room-pane'), dp = document.getElementById('f1-db-pane'), nav = document.getElementById('f1-room-tabs');
  if (!rp || !dp || !nav) return;
  var isDb = function (h) { return /^#(db(\/|$)|[dcx]\/)/.test(h || ''); }, last = '#db';
  function show(w) {
    var db = w === 'db'; rp.hidden = db; dp.hidden = !db;
    [].forEach.call(nav.querySelectorAll('[data-f1tab]'), function (b) { b.setAttribute('aria-selected', b.dataset.f1tab === w ? 'true' : 'false'); });
    try { if (db) history.replaceState(null, '', last); else { if (isDb(location.hash)) last = location.hash; history.replaceState(null, '', '#f1'); } } catch (e) { }
  }
  nav.addEventListener('click', function (e) { var b = e.target.closest('[data-f1tab]'); if (!b) return; if (b.dataset.f1tab === 'race' && isDb(location.hash)) last = location.hash; show(b.dataset.f1tab); });
  if (isDb(location.hash)) { last = location.hash; show('db'); }
  window.addEventListener('hashchange', function () { if (isDb(location.hash)) { last = location.hash; show('db'); } });
  window.LLL_F1_SHOW = show;
})();
