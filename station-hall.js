/* Roamable 2.5D reading hall (Library) and exhibition wing (Gallery). Items come from LLL_ARCHIVES: [title, creator, year, genre, summary, source, note, creatorFull, country]. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX; if (!S || !X.Roam || !window.LLL_ARCHIVES) return;
  var mainEl = document.querySelector('main[data-archive]'), kind = mainEl && mainEl.getAttribute('data-archive'); if (kind !== 'library' && kind !== 'gallery') return;
  var lib = kind === 'library', all = window.LLL_ARCHIVES[kind] || [], items = lib ? all.slice(0, 16) : all.slice(0);
  var key = 'hall-' + kind, W = Math.max(1500, 140 + items.length * 120), H = 420;
  var sec = S.mount('station-' + kind + '-hall', S.head(lib ? '📚' : '🖼', lib ? 'Reading Hall' : 'Exhibition Wing', (lib ? 'Walk the abbey-style hall and press E at a shelf to open a book card. ' + items.length + ' of the library’s ' + all.length + ' books are on these shelves.' : 'Walk the exhibition wing and press E at a frame to open an artwork card. All ' + items.length + ' catalogued works hang here.') + ' Arrow keys or WASD, or tap to walk.') +
    '<div class="st-bar"><strong id="hl-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="hl-bar" style="width:0"></i></span></div><div class="st-stage" id="hl-stage"><canvas id="hl-cv" aria-label="A hall with ' + items.length + ' ' + (lib ? 'bookcases' : 'framed artworks') + '"></canvas></div><div class="st-out" id="hl-out" aria-live="polite">Walk to a ' + (lib ? 'shelf' : 'frame') + ' and press E.</div>');
  var $ = function (i) { return sec.querySelector('#' + i); };
  function paint() { var n = S.list(key, 'seen').length; $('hl-count').textContent = n + ' / ' + items.length + (lib ? ' books opened' : ' works viewed'); $('hl-bar').style.width = (n / items.length * 100) + '%'; }
  paint();
  function sx(i) { return 120 + i * 120; }
  var spots = items.map(function (it, i) {
    return { id: 'i' + i, x: sx(i), y: 215, r: 54, stand: 0, label: (lib ? 'Open ' : 'View ') + it[0], use: function () {
      var added = S.add(key, 'seen', it[0]); paint();
      $('hl-out').innerHTML = '<strong>' + S.esc(it[0]) + '</strong> · ' + S.esc(it[1]) + ', ' + S.esc(it[2]) + '<br><small>' + S.esc(it[3]) + (it[8] ? ' · ' + S.esc(it[8]) : '') + '</small><br>' + S.esc(it[4]) + (it[6] ? '<br><em>' + S.esc(it[6]) + '</em>' : '') + (it[5] ? '<br><a href="' + S.esc(it[5]) + '" rel="noopener">Open the source</a>' : '');
      if (lib) openBook(i); else openCard(i);
      if (added) { S.award(key + '-first', lib ? '📖' : '🖼', lib ? 'First book opened' : 'First artwork viewed', lib ? 'Reading Hall' : 'Exhibition Wing'); if (S.list(key, 'seen').length >= items.length) S.award(key + '-all', lib ? '📚' : '🏛', lib ? 'Hall complete' : 'Wing complete', 'All ' + items.length + ' ' + (lib ? 'books' : 'works') + ' opened', 'Visited every ' + (lib ? 'shelf' : 'frame') + '.'); }
    } };
  });
  /* Exhibit card (gallery): creator, title, date, medium/origin, significance and the real photograph slot */
  var card = null, COL = (window.LLL_GALLERY_COLLECTION && window.LLL_GALLERY_COLLECTION.images) || [];
  function boiler(t) { return !t || /being researched|public-domain artwork\. Visit its linked/i.test(t); }
  function miniFig(i, it) { var m = window.LLL_MINI && window.LLL_MINI.canvas(i); if (!m) return ''; var u = ''; try { u = m.toDataURL('image/png'); } catch (e) { return ''; } return '<figure class="hl-mini"><img src="' + u + '" width="105" height="141" alt="Stylised hall miniature of ' + S.esc(it[0]) + '"><figcaption>Hall illustration: a stylised game miniature, not the real work.</figcaption></figure>'; }

  /* Book card (library): illustrated cover, real cover photo slot, dossier and outbound reading links */
  function bookLinks(name, creator, year) {
    var y = String(year), n = (y.match(/\d{3,4}/) || [])[0], pd = /BCE|BC\b/.test(y) || (n && +n <= 1929), q = encodeURIComponent(name + ' ' + creator), t = encodeURIComponent(name);
    function a(h, l) { return '<a class="st-btn" href="' + h + '" target="_blank" rel="noopener noreferrer">' + l + ' ↗</a>'; }
    return '<div class="st-bar hl-links" aria-label="Read online">' + (pd ? a('https://www.gutenberg.org/ebooks/search/?query=' + q, 'Read Free Online →') + a('https://archive.org/search?query=' + t, 'Internet Archive →') : '') + a('https://openlibrary.org/search?q=' + q, 'Primary Edition →') + '</div><p class="st-note">' + (pd ? 'Search links to Project Gutenberg, the Internet Archive and Open Library. Availability and translations vary.' : 'Free online reading is offered only for works published before 1930. This links to an Open Library search for editions.') + '</p>';
  }
  function openBook(i) {
    var it = items[i], art = window.LLL_BOOK_ART, path = art ? window.lllFlatten('images/library/' + art.slug(it[0]) + '.jpg') : '', have = path && window.lllImageExists && window.lllImageExists(path);
    if (!card) { card = document.createElement('div'); card.id = 'hl-card'; card.hidden = true; sec.appendChild(card); card.addEventListener('click', function (e) { var n = e.target.closest('[data-hl-go]'); if (n) { if (window.LLLProfile) window.LLLProfile.close(); openBook(+n.dataset.hlGo); } var x = e.target.closest('[data-hl-close]'); if (x && window.LLLProfile) window.LLLProfile.close(); }); }
    var cv = art ? art.cover(it[0], it[1]) : null, u = ''; try { u = cv ? cv.toDataURL('image/png') : ''; } catch (e) { }
    var photo = have ? '<img class="hl-photo" src="' + S.esc(path) + '" alt="Cover of ' + S.esc(it[0]) + '" onerror="this.onerror=null;this.outerHTML=window.lllAwaitingFigure(this.getAttribute(\'src\'))">' : '<figure class="hl-photo-slot"><img src="' + S.esc(window.LLL_AWAITING_PHOTO || '') + '" alt="Awaiting verified photo" width="220" height="150"><figcaption>Awaiting verified photo<br><small>Save the real cover as ' + S.esc(path) + '</small></figcaption></figure>';
    var sprite = u ? '<figure class="hl-mini"><img src="' + u + '" width="105" height="150" alt="Illustrated cover sprite of ' + S.esc(it[0]) + '"><figcaption>Hall illustration: a generic bound-volume design, not a scan of any real edition.</figcaption></figure>' : '';
    card.innerHTML = '<span class="eyebrow">THE ABBEY READING HALL · BOOK ' + String(i + 1).padStart(3, '0') + ' / ' + items.length + '</span><h3>' + S.esc(it[0]) + '</h3><div class="hl-grid"><div class="hl-photocol">' + photo + sprite + '</div><dl class="cs-dl"><dt>Author</dt><dd>' + S.esc(it[7] || it[1]) + '</dd><dt>Title</dt><dd>' + S.esc(it[0]) + '</dd><dt>First published</dt><dd>' + S.esc(it[2]) + '</dd><dt>Genre</dt><dd>' + S.esc(it[3]) + '</dd><dt>Country</dt><dd>' + S.esc(it[8] || 'Not in the catalogue entry') + '</dd><dt>Summary</dt><dd>' + S.esc(it[4] || 'Not in the catalogue entry') + '</dd><dt>Why it matters</dt><dd>' + S.esc(boiler(it[6]) ? 'Not in the catalogue entry' : it[6]) + '</dd></dl></div>' + bookLinks(it[0], it[1], it[2]) +
      '<div class="st-bar">' + (it[5] ? '<a class="st-btn" href="' + S.esc(it[5]) + '" target="_blank" rel="noopener noreferrer">Source record ↗</a>' : '') + '<button type="button" class="st-btn" data-hl-go="' + (i - 1 + items.length) % items.length + '">← Previous book</button><button type="button" class="st-btn" data-hl-go="' + (i + 1) % items.length + '">Next book →</button><button type="button" class="st-btn" data-hl-close>Close</button></div>';
    var y0 = window.pageYOffset; card.hidden = false; if (card.scrollIntoView) card.scrollIntoView(); lllHallBack(card, y0);
  }
  /* Closing a book or artwork card returns to the exact spot in the hall, not wherever the card scrolled to. */
  function lllHallBack(el, y0) { if (el._hb) el._hb.disconnect(); el._hb = new MutationObserver(function () { if (el.hidden) { el._hb.disconnect(); setTimeout(function () { window.scrollTo({ top: y0, behavior: 'instant' }); }, 260); } }); el._hb.observe(el, { attributes: true, attributeFilter: ['hidden'] }); }
  function openCard(i) {
    if (lib) return; var it = items[i], im = COL.filter(function (x) { return x.id === i; })[0], path = im && window.lllFlatten(im.path), have = path && window.lllImageExists && window.lllImageExists(path);
    if (!card) { card = document.createElement('div'); card.id = 'hl-card'; card.hidden = true; sec.appendChild(card); card.addEventListener('click', function (e) { var n = e.target.closest('[data-hl-go]'); if (n) { if (window.LLLProfile) window.LLLProfile.close(); else card.hidden = true; var j = (+n.dataset.hlGo + items.length) % items.length; clearTimeout(goTimer); goTimer = setTimeout(function () { goTimer = 0; window.LLL_HALL.goto(j); }, 60); } }); }
    var sig = it[4] + (boiler(it[6]) ? '' : ' ' + it[6]);
    var photo = have ? '<img class="hl-photo" src="' + S.esc(path) + '" alt="' + S.esc(it[0]) + ' by ' + S.esc(it[1]) + '" onerror="this.onerror=null;this.outerHTML=window.lllAwaitingFigure(this.getAttribute(\'src\'))">' : '<figure class="hl-photo-slot"><img src="' + S.esc(window.LLL_AWAITING_PHOTO || '') + '" alt="Awaiting verified photo" width="220" height="150"><figcaption>Awaiting verified photo' + (path ? '<br><small>Save it as ' + S.esc(path) + '</small>' : '') + '</figcaption></figure>';
    card.innerHTML = '<span class="eyebrow">THE FINE ARTS WING · EXHIBIT ' + String(i + 1).padStart(3, '0') + ' / ' + items.length + '</span><h3>' + S.esc(it[0]) + '</h3><div class="hl-grid"><div class="hl-photocol">' + photo + miniFig(i, it) + '</div><dl class="cs-dl"><dt>Painter / creator</dt><dd>' + S.esc(it[7] || it[1]) + '</dd><dt>Title</dt><dd>' + S.esc(it[0]) + '</dd><dt>Date</dt><dd>' + S.esc(it[2]) + '</dd><dt>Medium / origin</dt><dd>' + S.esc(it[3]) + (it[8] ? ' · ' + S.esc(it[8]) : ' · origin Not in the catalogue entry') + '</dd></dl></div><h4>Historical significance</h4><p>' + (boiler(sig) ? 'Not in the catalogue entry.' : S.esc(sig)) + '</p>' +
      '<div class="st-bar">' + (it[5] ? '<a class="st-btn" href="' + S.esc(it[5]) + '" target="_blank" rel="noopener noreferrer">Collection record ↗</a>' : '') + '<button type="button" class="st-btn" data-hl-go="' + (i - 1) + '">← Previous exhibit</button><button type="button" class="st-btn" data-hl-go="' + (i + 1) + '">Next exhibit →</button></div><p class="hl-fine">The miniature on the wall is a stylised game illustration inspired by the work; it is not a copy. The real photograph appears above once saved.</p>';
    var y0 = window.pageYOffset; card.hidden = false; if (card.scrollIntoView) card.scrollIntoView(); lllHallBack(card, y0);
  }
  if (lib) items.forEach(function (it, i) { spots.push({ id: 'bs' + i, x: sx(i), y: 90, stand: 130, r: 1, label: 'Open ' + it[0], use: function () { spots[i].use(); } }); spots.push({ id: 'bt' + i, x: sx(i), y: 168, stand: 52, r: 1, label: 'Open ' + it[0], use: function () { spots[i].use(); } }); });
  if (!lib) items.forEach(function (it, i) { spots.push({ id: 'w' + i, x: sx(i), y: kindOf(i) === 'sculpture' ? 120 : 88, stand: kindOf(i) === 'sculpture' ? 120 : 152, r: 1, label: 'View ' + it[0], use: function () { spots[i].use(); } }); });
  spots.push({ id: 'cat', x: 60, y: 300, r: 48, label: 'Open the full catalogue', use: function () { var t = document.querySelector('.archive-grid, #archive-grid, .archive-list, [data-archive-grid]') || mainEl; t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  var tree = { start: 'a', nodes: lib ? {
    a: { text: 'Welcome to the hall. Each shelf holds one book from our catalogue. Press E at a shelf to read its card.', choices: [{ t: 'How many books are shelved here?', next: 'n' }, { t: 'Goodbye', end: true }] },
    n: { text: items.length + ' of ' + all.length + ' catalogued books are on these shelves. The full list is in the catalogue below.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] } } : {
    a: { text: 'Welcome to the wing. Each frame is a work from our catalogue. Stand in front and press E for the card.', choices: [{ t: 'How many works hang here?', next: 'n' }, { t: 'Goodbye', end: true }] },
    n: { text: 'All ' + items.length + ' catalogued works hang in this wing. Each card links to the museum or source we cite.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] } } };
  var npcs = [{ id: 'guide', name: lib ? 'Librarian' : 'Curator', role: lib ? 'Reading Hall' : 'Exhibition Wing', x: lib ? 120 : 84, y: 330, look: { skin: 3, hair: 'bun', hairColor: 0, hat: 'none', outfit: lib ? 'cardigan' : 'jacket', color: lib ? 2 : 5, badge: lib ? 'scarf' : 'star' }, tree: tree }];
  var scene = lib ? (window.LLL_LIB_SCENE ? window.LLL_LIB_SCENE.make({ items: items, sx: sx, W: W, H: H, seen: function () { return S.list(key, 'seen'); } }) : null) : !lib && window.LLL_HALL_SCENE ? window.LLL_HALL_SCENE.make({ items: items, sx: sx, W: W, H: H, seen: function () { return S.list(key, 'seen'); } }) : null;
  function kindOf(i) { return scene && scene.kinds ? scene.kinds[i] : ''; }
  function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function back(c) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, lib ? '#2a1d12' : '#1d2030'); g.addColorStop(1, '#0B1021'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = lib ? '#3b2a1a' : '#141A2E'; c.fillRect(0, 0, W, 170); c.fillStyle = '#D4AF37'; c.fillRect(0, 166, W, 4);
    c.fillStyle = lib ? '#4a3622' : '#1b2238'; c.fillRect(0, 170, W, H - 170); c.strokeStyle = '#ffffff10'; for (var x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 170); c.lineTo(x - 30, H); c.stroke(); }
    var seen = S.list(key, 'seen');
    items.forEach(function (it, i) {
      var x = sx(i), h = hue(it[0]), on = seen.indexOf(it[0]) >= 0;
      if (lib) { c.fillStyle = '#2a1a0c'; c.fillRect(x - 46, 20, 92, 146); for (var r = 0; r < 4; r++) { for (var b = 0; b < 7; b++) { c.fillStyle = 'hsl(' + ((h + b * 37 + r * 11) % 360) + ',45%,' + (on ? 48 : 34) + '%)'; c.fillRect(x - 42 + b * 12.5, 26 + r * 35, 10, 30); } } }
      else { c.fillStyle = '#D4AF37'; c.fillRect(x - 40, 28, 80, 104); c.fillStyle = 'hsl(' + h + ',40%,' + (on ? 40 : 24) + '%)'; c.fillRect(x - 35, 33, 70, 94); c.fillStyle = 'hsl(' + ((h + 40) % 360) + ',50%,50%)'; c.beginPath(); c.arc(x, 70, 14, 0, 7); c.fill(); }
      c.fillStyle = on ? '#D4AF37' : '#eaf4f8'; c.font = '600 11px system-ui'; c.textAlign = 'center'; c.fillText(it[0].length > 16 ? it[0].slice(0, 15) + '…' : it[0], x, lib ? 184 : 150);
    });
    c.fillStyle = '#7b1022'; c.fillRect(40, 232, W - 80, 28);
  }
  /* R2: both halls are real 3D rooms (room3d-gallery.js, room3d-library.js) on these same coordinates; without WebGL the 2D hall is used */
  function room3d() {
    var R3 = window.LLL_ROOM3D, d = { items: items, sx: sx, W: W, seen: function () { return S.list(key, 'seen'); } }; if (!R3) return {};
    if (lib && R3.library) return { mood: R3.libraryMood, camPitch: .24, camDist: 8, camBox: [null, null, -2.7, null], start: { x: 230, y: 270 }, bounds3: R3.libraryBounds(W), solids3: R3.librarySolids(W), scene3d: function (k) { return R3.library(k, d); } };
    if (!lib && R3.gallery) return { mood: R3.galleryMood, camPitch: .2, camDist: 7.4, camBox: [null, null, -2.7, null], start: { x: 210, y: 290 }, bounds3: R3.galleryBounds(W), solids3: R3.gallerySolids, scene3d: function (k) { return R3.gallery(k, d); } };
    return {};
  }
  var roam = X.Roam.create(Object.assign({ canvas: $('hl-cv'), host: $('hl-stage'), world: { w: W, h: H }, start: { x: 70, y: 240 }, bounds: function (x, y) { return x > 30 && x < W - 30 && y > 200 && y < 390; }, solids: [], npcs: npcs, spots: spots, drawBack: scene ? scene.back : back, zoom: 1.15 }, room3d()));
  /* Walk the explorer to the pedestal of catalogue item i (gallery) and open its card */
  var goTimer = 0;
  function gotoItem(i) {
    clearTimeout(goTimer); goTimer = 0;
    i = +i; if (!(i >= 0 && i < items.length)) return false;
    var s = spots[i]; roam.teleport(s.x, s.y + 36);
    var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    sec.scrollIntoView({ behavior: rm ? 'instant' : 'smooth', block: 'start' });
    s.use(); var cv = $('hl-cv'); if (cv && cv.focus) cv.focus({ preventScroll: true });
    S.award('hall-entered', '🚪', 'Hall entrant', lib ? 'Reading Hall' : 'Exhibition Wing', 'Stepped into the hall straight from a catalogue card.');
    return true;
  }
  window.LLL_HALL = { n: items.length, roam: roam, goto: gotoItem, at: function (i) { var s = spots[i]; return s ? { x: s.x, y: s.y } : null; } };
  if (!lib) { var q = new URLSearchParams(location.search).get('hall'); if (q !== null && q !== '') { clearTimeout(goTimer); goTimer = setTimeout(function () { goTimer = 0; gotoItem(q); }, 300); } }
  document.addEventListener('lllx:change', function () { paint(); });
})();
