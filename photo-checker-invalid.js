/* T34: Photo Checker, Invalid category. tools/add_photos.py lists every photo from your folder that fit no slot (or could not be
   read, or repeated a slot another photo already filled) in photo-checker-manifest.json as uploadsInvalid. This shows them beside
   Missing: a count card, and a table with the reason and the closest slot name, so each one can be renamed or deleted. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function show(m) {
    var L = (m && m.uploadsInvalid) || [], metrics = document.querySelector('.metrics');
    if (metrics && !document.getElementById('invalid-uploads-count')) {
      var a = document.createElement('article'); a.className = 'pc-invalid-card';
      a.innerHTML = '<span>Invalid photos from your folder</span><strong id="invalid-uploads-count">' + L.length.toLocaleString('en-GB') + '</strong>';
      metrics.appendChild(a);
      var st = document.createElement('style');   // four counts share one row on wide screens
      st.textContent = '@media (min-width:900px){.metrics{grid-template-columns:repeat(4,minmax(0,1fr))!important}}';
      document.head.appendChild(st);
    }
    if (!L.length) return;
    var host = document.querySelector('.checklist'); if (!host || document.getElementById('invalid-uploads')) return;
    var sec = document.createElement('section'); sec.id = 'invalid-uploads'; sec.className = 'pc-invalid'; sec.setAttribute('aria-labelledby', 'invalid-h');
    var when = m.uploadsCheckedAt ? new Date(m.uploadsCheckedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    sec.innerHTML = '<h2 id="invalid-h">Photos that fit no slot (' + L.length + ')</h2>' +
      '<p>These files were in the photo folder the last time <code>add_photos.py</code> ran' + (when ? ' (' + esc(when) + ')' : '') + ', but no page can show them. Rename each one to the slot it belongs to and run the script again, or delete it.</p>' +
      '<div class="table-wrap"><table><thead><tr><th scope="col">Your photo</th><th scope="col">Why</th><th scope="col">Closest slot</th></tr></thead><tbody>' +
      L.map(function (r) { return '<tr><td><code>' + esc(r.file) + '</code>' + (r.kb ? ' <span class="subtle">' + r.kb + ' KB</span>' : '') + '</td><td>' + esc(r.reason) + '</td><td>' + (r.closest ? '<code>' + esc(r.closest) + '</code>' : '<span class="subtle">none close</span>') + '</td></tr>'; }).join('') +
      '</tbody></table></div><p><button type="button" class="copy-btn" id="dl-invalid">Download invalid list (.csv)</button></p>';
    host.parentNode.insertBefore(sec, host);
    document.getElementById('dl-invalid').addEventListener('click', function () {
      var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
      var csv = ['your photo,why,closest slot'].concat(L.map(function (r) { return [r.file, r.reason, r.closest].map(q).join(','); })).join('\n');
      var x = document.createElement('a'); x.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); x.download = 'invalid-photos.csv'; x.click();
    });
  }
  function go() {
    if (window.LLL_PHOTO_MANIFEST) return show(window.LLL_PHOTO_MANIFEST);
    fetch('photo-checker-manifest.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(show).catch(function () { show(null); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
