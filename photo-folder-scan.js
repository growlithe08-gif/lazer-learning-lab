/* Photo Checker, folder scan: compares a folder on the visitor's own computer with the list of expected photographs (photo-checker-manifest.js).
   Everything happens in the browser with File objects. Nothing is uploaded. Four groups: matched, not used by any page, wrong case or ending, missing. */
(function () {
  'use strict';
  var host = document.getElementById('folder-scan'); if (!host) return;
  var IMG = /\.(jpe?g|png|webp)$/i, PER = 40, SKIP = /(^|\/)(\.git|node_modules|dist|staging-photos)\//, OWN = /^(assets|images|favicon|icons|flags)\//;
  var by = null, slots = [], R = null, tab = 'unused', page = 0, term = '', urls = [], own = 0, skipped = 0, name = '', stems = null;
  var TABS = [['all', 'All files'], ['unused', 'Not used by any page'], ['case', 'Wrong case or ending'], ['missing', 'Missing'], ['matched', 'Matched']];
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, fmt = function (n) { return Number(n).toLocaleString('en'); }, $ = function (i) { return document.getElementById(i); };
  var base = function (p) { return p.slice(p.lastIndexOf('/') + 1); }, norm = function (s) { return s.toLowerCase().replace(/\.(jpe?g|png|webp)$/, '.jpg'); }, loose = function (s) { return norm(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.]+/g, '-').replace(/-+\.jpg$/, '.jpg').replace(/^-/, ''); };

  function load(done) {
    if (by) return done();
    var go = function () { var M = window.LLL_PHOTO_MANIFEST; if (!M || !M.rows) return say('The list of expected photographs could not be loaded. Reload the page and try again.', true); by = { exact: new Map(), norm: new Map() }; slots = M.rows; slots.forEach(function (r, i) { (r.acceptedPaths && r.acceptedPaths.length ? r.acceptedPaths : [r.path]).forEach(function (p) { [p, base(p)].forEach(function (q) { if (!by.exact.has(q)) by.exact.set(q, i); if (!by.norm.has(norm(q))) by.norm.set(norm(q), i); }); }); }); done(); };
    if (window.LLL_PHOTO_MANIFEST) return go();
    var s = document.createElement('script'); s.src = 'photo-checker-manifest.js'; s.onload = go; s.onerror = go; document.head.appendChild(s);
  }
  function say(t, bad) { var m = $('fs-msg'); m.textContent = t; m.classList.toggle('fs-bad', !!bad); }
  function free() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }

  /* up to three expected names that share words with a file nobody asks for; worked out only for files that are shown or saved */
  function close(q) { if (q.near) return q.near; if (!stems) { stems = []; slots.forEach(function (r) { stems.push(norm(base(r.path)).slice(0, -4)); }); } var st = loose(base(q.path)).slice(0, -4), tok = st.split('-').filter(function (x) { return x.length > 2 && !/^(img|dsc|photo|pic|\d+)$/.test(x); }), o = []; if (tok.length) stems.forEach(function (s) { if (Math.abs(s.length - st.length) > 12) return; var n = 0; tok.forEach(function (x) { if (s.indexOf(x) >= 0) n++; }); if (n) o.push([n * 10 - Math.abs(s.length - st.length), s]); }); return q.near = o.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3).map(function (x) { return x[1] + '.jpg'; }); }

  /* L: [{path, file}], path without the name of the chosen folder */
  function scan(L) {
    load(function () {
      free(); R = { matched: [], unused: [], case: [], missing: [] }; own = skipped = 0; page = 0; term = ''; $('fs-find').value = '';
      var site = L.some(function (q) { return q.path === 'index.html'; }) && L.some(function (q) { return q.path === 'data.js'; }), full = new Set(), near = new Set();
      L.forEach(function (q) {
        if (!IMG.test(q.path)) return; if (SKIP.test(q.path)) { skipped++; return; } if (site && OWN.test(q.path) && !/\.jpe?g$/i.test(q.path)) { own++; return; }
        var b = base(q.path), i = by.exact.has(q.path) ? by.exact.get(q.path) : by.exact.get(b), it = { path: q.path, file: q.file, slot: null, to: '', note: '' };
        if (i != null) { it.slot = slots[i]; if (q.path !== b && !by.exact.has(q.path)) { it.note = 'Right name. Move it from “' + q.path.slice(0, -b.length - 1) + '” to the top folder of the website.'; it.to = it.slot.path; } if (full.has(i)) it.note = (it.note ? it.note + ' ' : '') + 'Another file here already fills this place.'; full.add(i); R.matched.push(it); return; }
        i = by.norm.get(norm(b)); if (i != null) { it.slot = slots[i]; it.to = slots[i].path; it.note = /\.jpe?g$/i.test(b) ? 'Rename it, then it fits.' : 'Save it as a real JPG with this name. Renaming alone is not enough.'; near.add(i); R.case.push(it); return; }
        i = by.norm.get(loose(b)); if (i != null) { it.to = slots[i].path; it.note = 'Is this “' + slots[i].subject + '”? Then rename it.'; } else it.note = 'No page asks for this name.'; R.unused.push(it);
      });
      slots.forEach(function (r, i) { if (!full.has(i) && !near.has(i)) R.missing.push({ path: r.path, file: null, slot: r, to: '', note: '' }); });
      var n = R.matched.length + R.unused.length + R.case.length; tab = R.unused.length ? 'unused' : R.case.length ? 'case' : n ? 'matched' : 'missing';
      say(n ? fmt(n) + ' pictures in “' + name + '” compared with ' + fmt(slots.length) + ' expected photographs.' + (own ? ' ' + fmt(own) + ' pictures that belong to the website itself were left out.' : '') + (skipped ? ' ' + fmt(skipped) + ' in working folders (dist, staging-photos) were left out.' : '') : 'No pictures in “' + name + '”. It looks for .jpg, .jpeg, .png and .webp.', !n);
      $('fs-result').hidden = false; $('fs-reset').hidden = false; draw();
    });
  }
  function rows(t) { return t === 'all' ? R.unused.concat(R.case, R.matched) : R[t]; }
  function hit(q) { if (!term) return true; var s = q.slot; return (q.path + ' ' + q.to + (s ? ' ' + s.subject + ' ' + s.exhibit + ' ' + s.section : '')).toLowerCase().indexOf(term) >= 0; }
  function kind(q) { return R.missing.indexOf(q) >= 0 ? 'missing' : R.unused.indexOf(q) >= 0 ? 'unused' : R.case.indexOf(q) >= 0 ? 'case' : 'matched'; }
  function draw() {
    free(); var N = { all: R.unused.length + R.case.length + R.matched.length, unused: R.unused.length, case: R.case.length, missing: R.missing.length, matched: R.matched.length }, T = $('fs-tabs'), B = $('fs-list'), L = rows(tab).filter(hit), pages = Math.max(1, Math.ceil(L.length / PER)); page = Math.max(0, Math.min(page, pages - 1));
    T.replaceChildren(); TABS.forEach(function (q) { var b = el('button', 'fs-tab'); b.type = 'button'; b.dataset.k = q[0]; b.setAttribute('aria-pressed', String(tab === q[0])); b.append(el('span', 'fs-tab-t', q[1]), el('strong', 'fs-badge fs-k-' + q[0], fmt(N[q[0]]))); b.addEventListener('click', function () { tab = q[0]; page = 0; draw(); T.querySelector('[data-k="' + q[0] + '"]').focus(); }); T.appendChild(b); });
    B.replaceChildren(); L.slice(page * PER, page * PER + PER).forEach(function (q) {
      var c = el('li', 'fs-card'), p = el('div', 'fs-pic'), d = el('div', 'fs-txt'), k = tab === 'all' ? kind(q) : tab;
      if (q.file) { var im = el('img'), u = URL.createObjectURL(q.file); urls.push(u); im.alt = ''; im.width = 96; im.height = 72; im.decoding = 'async'; im.addEventListener('error', function () { p.replaceChildren(el('span', 'fs-none', 'not a readable picture')); }); im.src = u; p.appendChild(im); } else p.appendChild(el('span', 'fs-none', 'no file'));
      d.appendChild(el('span', 'fs-path', q.path)); if (q.to && q.to !== q.path) d.appendChild(el('span', 'fs-to', 'Rename to: ' + q.to)); if (q.slot) d.appendChild(el('span', 'fs-sub', q.slot.subject + ' · ' + q.slot.exhibit)); if (q.note) d.appendChild(el('span', 'fs-note', q.note)); if (k === 'unused' && !q.to && close(q).length) d.appendChild(el('span', 'fs-sub', 'Closest names: ' + close(q).join(', '))); if (tab === 'all') d.appendChild(el('span', 'fs-kind fs-k-' + k, TABS.filter(function (z) { return z[0] === k; })[0][1])); c.append(p, d); B.appendChild(c);
    });
    if (!L.length) B.appendChild(el('li', 'fs-empty', term ? 'Nothing in this group matches your search.' : tab === 'unused' ? 'Every picture in the folder is used.' : tab === 'case' ? 'No name differs only in case or ending.' : tab === 'missing' ? 'No photograph is missing.' : 'No picture in this group.'));
    $('fs-count').textContent = fmt(L.length) + (term ? ' found' : ' in this group') + (pages > 1 ? ' · page ' + (page + 1) + ' of ' + pages : ''); $('fs-prev').disabled = !page; $('fs-next').disabled = page + 1 >= pages; $('fs-pager').hidden = pages < 2;
  }

  /* ---- reports ---- */
  function save(n, type, t) { var a = el('a'); a.href = URL.createObjectURL(new Blob([t], { type: type })); a.download = n; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  /* a leading = + - @ would be run as a formula by a spreadsheet */
  var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  function csv() { var o = [['group', 'file', 'suggested_name', 'subject', 'page', 'note']]; [['unused', 'not used'], ['case', 'wrong case or ending'], ['matched', 'matched'], ['missing', 'missing']].forEach(function (g) { R[g[0]].forEach(function (q) { o.push([g[1], q.path, q.to, q.slot ? q.slot.subject : '', q.slot ? q.slot.exhibit : '', g[0] === 'unused' && !q.to && close(q).length ? q.note + ' Closest: ' + close(q).join(', ') : q.note]); }); }); save('photo-folder-report.csv', 'text/csv', '\ufeff' + o.map(function (r) { return r.map(cell).join(','); }).join('\r\n') + '\r\n'); }
  function txt() { var o = ['Photo folder report: ' + name, '', 'Not used by any page: ' + R.unused.length].concat(R.unused.map(function (q) { return '  ' + q.path + (q.to ? '   -> perhaps ' + q.to : close(q).length ? '   closest: ' + close(q).join(', ') : ''); }), ['', 'Wrong case or ending: ' + R.case.length], R.case.map(function (q) { return '  ' + q.path + '   -> ' + q.to; }), ['', 'Right name, wrong folder: ' + R.matched.filter(function (q) { return q.to; }).length], R.matched.filter(function (q) { return q.to; }).map(function (q) { return '  ' + q.path + '   -> ' + q.to; }), ['', 'Matched: ' + R.matched.length, 'Missing: ' + R.missing.length + ' (the full list is in the CSV report)', '']); save('photo-folder-report.txt', 'text/plain', o.join('\r\n')); }

  /* ---- choosing or dropping a folder ---- */
  var inp = $('fs-input'), drop = $('fs-drop');
  inp.addEventListener('change', function () { var F = Array.prototype.slice.call(inp.files || []); if (!F.length) return; var w = F[0].webkitRelativePath || ''; name = w ? w.split('/')[0] : 'your selection'; say('Reading ' + fmt(F.length) + ' files …'); scan(F.map(function (f) { var p = f.webkitRelativePath || f.name; return { path: p.indexOf('/') > 0 ? p.slice(p.indexOf('/') + 1) : p, file: f }; })); inp.value = ''; });
  $('fs-choose').addEventListener('click', function () { inp.click(); });
  ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('fs-over'); }); }); ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function () { drop.classList.remove('fs-over'); }); });
  drop.addEventListener('drop', function (e) {
    e.preventDefault(); var I = Array.prototype.slice.call(e.dataTransfer.items || []).map(function (i) { return i.webkitGetAsEntry && i.webkitGetAsEntry(); }).filter(Boolean), out = [], one = I.length === 1 && I[0].isDirectory; if (!I.length) { var F = Array.prototype.slice.call(e.dataTransfer.files || []); name = 'your selection'; return F.length ? scan(F.map(function (f) { return { path: f.name, file: f }; })) : say('Nothing arrived. Try the button instead.', true); }
    name = one ? I[0].name : 'your selection'; say('Reading the folder …');
    var walk = function (en, pre) { return new Promise(function (ok) { if (en.isFile) return en.file(function (f) { out.push({ path: pre + en.name, file: f }); ok(); }, function () { ok(); }); var rd = en.createReader(), all = [], more = function () { rd.readEntries(function (E) { if (E.length) { all = all.concat(Array.prototype.slice.call(E)); return more(); } Promise.all(all.map(function (x) { return walk(x, pre + en.name + '/'); })).then(ok); }, ok); }; more(); }); };
    Promise.all(I.map(function (en) { return walk(en, ''); })).then(function () { scan(out.map(function (q) { return one ? { path: q.path.slice(q.path.indexOf('/') + 1), file: q.file } : q; })); });
  });
  var tm = 0; $('fs-find').addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { term = $('fs-find').value.trim().toLowerCase(); page = 0; if (R) draw(); }, 150); });
  $('fs-prev').addEventListener('click', function () { page--; draw(); }); $('fs-next').addEventListener('click', function () { page++; draw(); }); $('fs-csv').addEventListener('click', csv); $('fs-txt').addEventListener('click', txt);
  $('fs-reset').addEventListener('click', function () { free(); R = null; $('fs-list').replaceChildren(); $('fs-result').hidden = true; $('fs-reset').hidden = true; say('Nothing chosen yet.'); $('fs-choose').focus(); });
})();
