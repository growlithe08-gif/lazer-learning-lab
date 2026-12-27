/* Roamable airport terminal. ?code=sg (our country code). Singapore gets the Jewel / Rain Vortex garden. */
(function () {
  'use strict';
  var X = window.LLLX, G = window.LLLGFX, esc = X.esc, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var Q = new URLSearchParams(location.search), HUBS = window.LLL_HUBS || [];
  var hubQ = (Q.get('hub') || '').toUpperCase().replace(/[^A-Z]/g, ''), hub = HUBS.filter(function (h) { return h.iata === hubQ; })[0] || null;
  var code = (hub ? hub.cc : (Q.get('code') || 'sg')).trim().toLowerCase().replace(/[^a-z]/g, '');
  var ap = (typeof AIRPORTS !== 'undefined') && AIRPORTS[code], c = (typeof COUNTRIES !== 'undefined') && COUNTRIES.filter(function (k) { return k.code === code; })[0];
  var $ = function (id) { return document.getElementById(id); };
  if (!ap || !c || code.length !== 2) {
    $('at-title').textContent = 'No terminal on file'; $('at-lede').innerHTML = '<span role="status" style="display:block;max-width:520px;padding:16px 18px;border:1px solid #2a3558;border-radius:14px;background:#141A2E;color:#e8ecf7">We do not have a terminal for that code. <a href="departures.html">Pick a destination in Departures</a> or <a href="countries.html">browse the Atlas</a>.</span>'; $('at-stage').hidden = true; return;
  }
  if (hub && ap) ap = Object.assign({}, ap, { name: hub.name, iata: hub.iata, city: hub.city, note: hub.fact });
  var isSG = hub ? hub.iata === 'SIN' : code === 'sg', W = 1800, H = 840;
  var hue = X.hash(hub ? hub.iata : code) % 360, accent = 'hsl(' + hue + ',55%,42%)', accent2 = 'hsl(' + hue + ',45%,22%)';
  var HS = (hub && window.LLL_HUBSCENE) ? window.LLL_HUBSCENE.get(hub) : null;
  if (HS && !isSG) { accent = HS.accent; accent2 = HS.accent2; }
  var iata0 = hub ? hub.iata : (isSG ? 'SIN' : ''), HD = (window.LLL_AIRPORT_HALLS || {})[iata0] || null, HL = ((window.LLL_ROOM3D || {}).HALLS || {})[iata0] || null, TOY = ' Toy-style model, not 1:1 with real life.';
  document.title = ap.name + ' · Lazer Learning Lab';
  $('at-eyebrow').textContent = 'EXPLORER GAME MODE · ' + ap.iata + ' · ' + (isSG ? 'CHANGI + JEWEL' : (hub ? hub.concourse.toUpperCase() : 'INTERNATIONAL CONCOURSE'));
  $('at-title').textContent = c.flag + ' ' + ap.name;
  var landed = !!X.chops()[code];
  (function () { var S = window.LLL_AIRPORT_SPRITE, b = $('at-sprite'); if (!S || !b) return; b.appendChild(S.canvas(code, 2)); var sp = S.spec(code); $('at-sprite-cap').textContent = ap.iata + ' · ' + (sp.label || 'stylised terminal sprite') + (sp.named ? ' (a nod to the real silhouette, not an architectural drawing)' : ''); })();
  (function () {
    var box = $('at-hubs'); if (!box || !HUBS.length) return;
    var inp = $('at-hub-q'), list = $('at-hub-list');
    function draw() { var q = (inp.value || '').toLowerCase().trim(); var r = HUBS.filter(function (h) { return !q || (h.iata + ' ' + h.icao + ' ' + h.name + ' ' + h.city).toLowerCase().indexOf(q) >= 0; });
      list.innerHTML = r.map(function (h) { return '<a class="apt-hub' + (hub && hub.iata === h.iata ? ' on' : '') + '" href="airport-terminal.html?code=' + esc(h.cc) + '&amp;hub=' + esc(h.iata) + '"><b>' + esc(h.iata) + '</b><span>' + esc(h.name) + '</span><small>' + esc(h.city) + ' · ' + esc(h.concourse) + '</small></a>'; }).join('') || '<p>No hub matches that search.</p>'; }
    inp.addEventListener('input', draw); draw();
  })();
  $('at-lede').textContent = landed ? 'Welcome to ' + c.name + '. Stretch your legs, visit the Duty-Free Gift Shop, and chat with the airport staff.' + (isSG ? ' Don’t miss the Jewel garden in the middle of the terminal.' : '') : 'You walked in without a boarding pass. You can look around, but Duty-Free is for arriving passengers: fly here from Departures to get your chop and your free keepsakes.';
  var kp = (window.LLL_KEEPSAKES || {})[code], items = (kp || []).map(function (k, i) { return { id: 'keep-' + code + '-' + i, ico: k[0], name: k[1], note: k[2] }; });
  items.push({ id: 'keep-' + code + '-flag', ico: c.flag, name: c.name + ' flag pin', note: 'A small enamel flag pin for ' + c.name + '.' });

  /* shop */
  function drawShop() {
    $('at-shop').hidden = false;
    $('at-shop-intro').textContent = 'The clerk smiles: “Everything here is free for arriving passengers. Take what you like.” Tap a keepsake to collect it.';
    $('at-shelf').innerHTML = items.map(function (it) {
      var has = X.hasTrophy(it.id);
      return '<button type="button" class="lllx-slot' + (has ? '' : '') + '" data-id="' + esc(it.id) + '" aria-label="' + esc(it.name) + (has ? ', collected' : ', collect it free') + '"><span class="ico">' + esc(it.ico) + '</span><b>' + esc(it.name) + '</b><small>' + (has ? '✓ On your shelf' : 'Collect free') + '</small></button>';
    }).join('');
  }
  $('at-shelf').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]'); if (!b) return; var it = items.filter(function (x) { return x.id === b.dataset.id; })[0]; if (!it) return;
    var added = X.addTrophy({ id: it.id, kind: 'keepsake', icon: it.ico, title: it.name, sub: c.name + ' · ' + ap.iata, note: it.note, country: code });
    $('at-msg').textContent = added ? it.name + ' added to your Study Room shelf. ' + it.note : 'You already have the ' + it.name + '. It is on your shelf.';
    drawShop(); var again = $('at-shelf').querySelector('[data-id="' + it.id + '"]'); if (again) again.focus();
  });

  /* world */
  var shop = { x: 1160, y: 190, w: 300, h: 150 }, desk = { x: 640, y: 380, w: 150, h: 36 }, booth = { x: 470, y: 250 }, gate = { x: 120, y: 520 }, exit = { x: 1700, y: 560 };
  var solids = [shop, desk, { x: booth.x - 40, y: booth.y - 40, w: 80, h: 60 }];
  if (isSG) solids.push({ x: 860, y: 500, w: 80, h: 100 });
  if (HS && HS.solid) solids.push(HS.solid);
  var npcs = [
    { id: 'clerk', name: 'Shop clerk', role: 'Duty-Free', x: shop.x + shop.w / 2 + 70, y: shop.y + shop.h + 40, look: { skin: 2, hair: 'bun', hairColor: 1, hat: 'none', outfit: 'tee', color: 1, badge: 'none' }, tree: function () {
      return { start: 'a', nodes: { a: landed ? { text: 'Welcome to the ' + ap.iata + ' Duty-Free Gift Shop! Keepsakes are free for arriving passengers.', choices: [{ t: 'Show me the keepsakes', run: function () { drawShop(); $('at-shop').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); }, end: true }, { t: 'Not now', end: true }] } : { text: 'Duty-Free is for arriving passengers. Fly here from Departures first, and the keepsakes are yours.', choices: [{ t: 'Go to Departures', href: 'departures.html?to=' + code }, { t: 'OK', end: true }] } } }; } },
    { id: 'info', name: 'Info desk', role: ap.iata + ' visitor help', x: desk.x + desk.w / 2, y: desk.y + 62, look: { skin: 3, hair: 'short', hairColor: 0, hat: 'cap', outfit: 'jacket', color: 6, badge: 'compass' }, tree: { start: 'a', nodes: {
      a: { text: 'Welcome to ' + c.name + '. Our field notes say: ' + c.teaser, choices: [{ t: 'Where is it?', next: 'where' }, { t: 'Open the country case files', href: 'countries.html' }, { t: 'Goodbye', end: true }] },
      where: { text: c.name + ' is filed under ' + (c.region || (c.regions || []).join(' and ')) + ' in the Lab’s case files. You landed at ' + ap.name + ' in ' + ap.city + '.' + (ap.note ? ' ' + ap.note : ''), choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] } } } }
  ];
  if (isSG) npcs.push({ id: 'guide', name: 'Garden guide', role: 'Jewel Changi', x: 1010, y: 640, look: { skin: 1, hair: 'long', hairColor: 0, hat: 'none', outfit: 'tee', color: 4, badge: 'none' }, face: -1, tree: { start: 'a', nodes: {
    a: { text: 'Welcome to Jewel! The Rain Vortex is the big indoor waterfall in the middle of the terminal.', choices: [{ t: 'How tall is it?', next: 'h' }, { t: 'What is around it?', next: 'g' }, { t: 'Goodbye', end: true }] },
    h: { text: 'It is a 40-metre-high indoor waterfall (Dezeen, 2019). Changi Airport describes it as water cascading down 7 storeys.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] },
    g: { text: 'It sits at the heart of the Shiseido Forest Valley, a terraced indoor garden with two trails. It holds about 3,000 trees and 60,000 shrubs (Wikipedia). The full list of sources is on the card below the hall.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] } } } });
  var spots = [
    { id: 'shop', x: shop.x + shop.w / 2, y: shop.y + shop.h + 24, r: 70, stand: 0, label: 'Enter the Duty-Free Gift Shop', use: function () { if (landed) { drawShop(); $('at-shop').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); } else roam.talk('clerk'); } },
    { id: 'booth', x: booth.x, y: booth.y + 40, r: 60, label: 'Check your passport chop', use: function () { var ch = X.chops()[code]; roam.say(ch ? 'Your chop for ' + c.name + ' is stamped. See it in your Passport.' : 'No chop yet. Fly here to get one.'); location.href = ch ? 'passport.html#chops' : 'departures.html?to=' + code; } },
    { id: 'exit', x: exit.x, y: exit.y, r: 60, label: 'Back to Campus Walk', use: function () { location.href = 'city-walk.html'; } }
  ];
  if (isSG) spots.push({ id: 'jewel', x: 900, y: 640, r: 90, label: 'Look at the Rain Vortex', use: function () { $('at-jewel').hidden = false; $('at-jewel').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); } });
  if (hub) {
    spots.push({ id: 'board', x: 330, y: 250, r: 70, label: 'Read the departures board', use: function () { roam.say('Departures board, ' + hub.iata + '. Popular routes from here include ' + hub.routes.join(', ') + '. This is a sample of well-known routes, not a live timetable.'); } });
    spots.push({ id: 'plaque', x: 1500, y: 650, r: 70, label: 'Read the plaque', use: function () { roam.say(hub.name + ' (' + hub.iata + ' / ' + hub.icao + '). ' + hub.fact + TOY); if (HD) show('at-real'); } });
    if (HS) {
      if (HS.hasLandmark) spots.push({ id: 'landmark', x: 900, y: 650, r: 110, label: 'Read the plaque: ' + (HD ? HD.mark : HS.mark), use: function () { roam.say(HD ? HD.say + TOY : HS.mark + ' (a stylised nod, not an architectural drawing). ' + HS.fact); } });
    }
  }
  /* the passenger journey: check in, pass security, scan the pass at the gate. The pass lives in this browser tab only */
  var show = function (id) { var el = $(id); if (!el) return; el.hidden = false; el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); };
  var homeKey = hub ? hub.iata : ap.iata, routes = hub ? hub.routes.slice(0, 6) : HUBS.filter(function (h) { return h.cc !== code; }).slice(0, 6).map(function (h) { return h.city; });
  var gateName = function (i) { return HS ? HS.gate(i) : String(i * 2 + 1 + (X.hash(code) % 4)); }, pass = null;
  try { pass = JSON.parse(sessionStorage.getItem('lll_boarding_pass') || 'null'); } catch (e) {} if (pass && (pass.from !== homeKey || routes.indexOf(pass.to) < 0)) pass = null;
  var keep = function () { try { sessionStorage.setItem('lll_boarding_pass', JSON.stringify(pass)); } catch (e) {} };
  var landing = function (city) { var h = HUBS.filter(function (x) { return x.city === city; })[0]; if (h) return h.cc; return Object.keys(AIRPORTS).filter(function (k) { return AIRPORTS[k].city === city; })[0] || ''; };
  function drawPass() {
    var box = $('at-pass-out'); if (!box) return; [].forEach.call(document.querySelectorAll('#at-routes button'), function (b) { b.setAttribute('aria-pressed', String(!!pass && b.dataset.to === pass.to)); });
    box.replaceChildren(); if (!pass) return; var el = document.createElement('div'); el.className = 'at-bp'; var add = function (cls, k, v) { var d = document.createElement('div'); d.className = cls; if (k) { var s = document.createElement('small'); s.textContent = k; d.appendChild(s); } var b = document.createElement('b'); b.textContent = v; d.appendChild(b); el.appendChild(d); };
    add('at-bp-route', 'Boarding pass', pass.from + ' to ' + pass.to); add('', 'Date', pass.date); add('', 'Gate', pass.gate); add('', 'Seat', pass.seat); add('at-bp-state', pass.done ? 'Status' : 'Next', pass.done ? 'Boarded' : pass.cleared ? 'Go to gate ' + pass.gate : 'Go through security');
    var bars = document.createElement('i'); bars.setAttribute('aria-hidden', 'true'); el.appendChild(bars); box.appendChild(el);
  }
  function issue(to) {
    var i = routes.indexOf(to); if (i < 0) return; var n = X.hash(to + Date.now());
    pass = { from: homeKey, to: to, i: i, gate: gateName(i), seat: (n % 42 + 1) + 'ABCDEF'.charAt(n % 6), date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), cleared: false, done: false }; keep(); drawPass();
    $('at-pass-msg').textContent = 'Boarding pass issued for ' + to + ', gate ' + pass.gate + '. Walk back to the hall and go through security.';
  }
  (function () { var box = $('at-routes'); if (!box) return; routes.forEach(function (r) { var b = document.createElement('button'); b.type = 'button'; b.className = 'lllx-btn'; b.dataset.to = r; b.textContent = r; box.appendChild(b); }); box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) issue(b.dataset.to); }); $('at-pass-back').addEventListener('click', function () { $('at-stage').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); $('at-canvas').focus({ preventScroll: true }); }); drawPass(); })();
  if ($('at-pass')) {
    var checkin = function () { show('at-pass'); };
    spots.push({ id: 'checkin', x: 1300, y: 706, r: 70, label: 'Check in for a flight', use: checkin }, { id: 'kiosk', x: 1038, y: 736, r: 48, label: 'Use a check-in kiosk', use: checkin });
    spots.push({ id: 'security', x: 1240, y: 545, r: 58, label: 'Go through security', use: function () { if (!pass) { roam.say('Check in first. The desks are along the south wall.'); return; } pass.cleared = true; keep(); drawPass(); roam.say('All clear. Your flight to ' + pass.to + ' leaves from gate ' + pass.gate + '.'); } });
    spots.push({ id: 'bags', x: 500, y: 708, r: 48, label: 'Look at the baggage belt', use: function () { roam.say('Bags from the last arrival go round until someone picks them up.'); } });
    spots.push({ id: 'cafe', x: 680, y: 706, r: 50, label: 'Order at the café', use: function () { roam.say('One toy coffee and a warm bun, on the house.'); } });
  }
  for (var gi = 0; gi < 6; gi++) (function (i) { spots.push({ id: 'gate' + i, x: i === 4 ? 1516 : i === 5 ? 1676 : 150 + i * 300, y: 222, r: 60, label: 'Gate ' + gateName(i), use: function () {
    var g = gateName(i), d = routes[i % routes.length] || '';
    if (pass && pass.i === i && pass.cleared) { pass.done = true; keep(); drawPass(); var cc = landing(pass.to), lk = $('at-pass-fly'); if (lk && cc) { lk.href = 'departures.html?to=' + cc; lk.textContent = 'Fly to ' + pass.to; lk.hidden = false; } show('at-pass'); $('at-pass-msg').textContent = 'Boarding pass accepted at gate ' + g + '.' + (cc ? ' Departures will fly you there.' : ''); return; }
    if (pass && pass.i === i) { roam.say('Gate ' + g + ' is yours. Go through security first.'); return; }
    roam.say('Gate ' + g + (d ? ', sample departure to ' + d + '.' : '.') + (pass ? ' Your pass is for gate ' + pass.gate + '.' : '') + ' Gate numbers here are illustrative and routes are well-known examples, not a live timetable.'); } }); })(gi);
  if (HD && $('at-real')) (function () {
    var el = $('at-real'), mk = function (t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; }, ids = Object.keys(HD.src); el.hidden = false; el.appendChild(mk('h2', '', 'The real building: ' + HD.title)); el.appendChild(mk('p', '', HD.lead));
    var dl = mk('dl', 'at-facts'); HD.facts.forEach(function (f) { dl.appendChild(mk('dt', '', f[0])); var dd = mk('dd', '', f[1] + ' '); f[2].split(' ').forEach(function (q) { var a = mk('a', 'at-ref', '[' + (ids.indexOf(q) + 1) + ']'); a.href = HD.src[q][1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', 'Source: ' + HD.src[q][0]); dd.appendChild(a); }); dl.appendChild(dd); }); el.appendChild(dl);
    if (HD.differ) { el.appendChild(mk('h3', '', 'Where the sources differ')); el.appendChild(mk('p', '', HD.differ)); }
    el.appendChild(mk('h3', '', 'Sources')); var ol = mk('ol', 'at-src'); ids.forEach(function (q) { var li = mk('li'), a = mk('a', '', HD.src[q][0]); a.href = HD.src[q][1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a); ol.appendChild(li); }); el.appendChild(ol); el.appendChild(mk('p', 'lllx-note', 'Read ' + (HD.read || '25 December 2026') + '. Models and animations are toy-style interpretations and not 1:1 with real life.'));
  })();
  var stars = null;
  var floorCv = null;
  function bakeFloor() {
    var FH = H - 176, cv = document.createElement('canvas'); cv.width = W; cv.height = FH; var g = cv.getContext('2d');
    // far-to-near perspective gradient: cool, dim stone at the gates, warm polished stone toward the viewer
    var bg = g.createLinearGradient(0, 0, 0, FH); bg.addColorStop(0, '#141a30'); bg.addColorStop(.35, '#1d2646'); bg.addColorStop(1, '#2a2f4d'); g.fillStyle = bg; g.fillRect(0, 0, W, FH);
    // tiles: rows get taller toward the viewer; each tile is bevelled (light top-left edge, dark bottom-right) with a subtle grout line
    var y = 0, row = 0, th = 54;
    while (y < FH) {
      var k = y / FH, h = th * (.8 + .5 * k), tw = 90 * (.85 + .35 * k);
      for (var x = -(row % 2) * tw / 2, col = 0; x < W; x += tw, col++) {
        var tone = ((row + col) % 2) ? 0 : 1; g.fillStyle = tone ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.09)'; g.fillRect(x, y, tw, h);
        g.fillStyle = 'rgba(255,255,255,' + (.05 + .05 * k).toFixed(3) + ')'; g.fillRect(x, y, tw, 1.5); g.fillRect(x, y, 1.5, h);
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + tw - 1.5, y, 1.5, h); g.fillRect(x, y + h - 1.5, tw, 1.5);
      }
      y += h; row++;
    }
    // warm ceiling-light pools with a soft glossy streak (reflection) under each
    for (var lx = 160; lx < W; lx += 320) for (var ly = 150; ly < FH; ly += 260) {
      var lg = g.createRadialGradient(lx, ly, 6, lx, ly, 190); lg.addColorStop(0, 'rgba(255,214,140,.20)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
      g.fillStyle = lg; g.beginPath(); g.ellipse(lx, ly, 190, 110, 0, 0, 7); g.fill();
      var rg = g.createLinearGradient(lx, ly - 70, lx, ly + 90); rg.addColorStop(0, 'rgba(255,240,210,0)'); rg.addColorStop(.5, 'rgba(255,240,210,.09)'); rg.addColorStop(1, 'rgba(255,240,210,0)');
      g.fillStyle = rg; g.fillRect(lx - 14, ly - 70, 28, 160);
    }
    // boarding-gate zones along the apron edge: carpet, hazard border, queue lane
    for (var gz = 0; gz < 6; gz++) {
      var zx = 150 + gz * 300 - 120;
      g.fillStyle = 'rgba(12,16,34,.55)'; g.fillRect(zx, 4, 240, 64); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(zx, 4, 240, 2);
      g.strokeStyle = 'rgba(242,201,76,.5)'; g.lineWidth = 2; g.setLineDash([10, 8]); g.strokeRect(zx + 6, 10, 228, 52); g.setLineDash([]);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(zx, 68, 240, 6);
    }
    // inlaid accent lanes with glow and a reflection
    [[294, 8], [524, 8]].forEach(function (L) {
      var ay = L[0], lg2 = g.createLinearGradient(0, ay - 16, 0, ay + 22); lg2.addColorStop(0, 'rgba(255,255,255,0)'); lg2.addColorStop(.45, 'rgba(255,255,255,.10)'); lg2.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg2; g.fillRect(0, ay - 16, W, 38); g.fillStyle = accent; g.globalAlpha = .55; g.fillRect(0, ay, W, 6); g.globalAlpha = .18; g.fillRect(0, ay + 8, W, 10); g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, ay + 6, W, 2);
    });
    if (HS) HS.floor(g, W, FH);
    if (isSG) {   // Jewel atrium ground plane: stone plaza ring, radial paving, contact shadow
      g.save(); g.translate(900, 424); g.scale(1, .5);
      var pg2 = g.createRadialGradient(0, 0, 80, 0, 0, 330); pg2.addColorStop(0, '#355a52'); pg2.addColorStop(.6, '#2a4a52'); pg2.addColorStop(1, 'rgba(32,52,70,0)');
      g.fillStyle = pg2; g.beginPath(); g.arc(0, 0, 330, 0, 7); g.fill();
      g.strokeStyle = 'rgba(180,240,220,.18)'; g.lineWidth = 2; for (var rr = 120; rr <= 320; rr += 50) { g.beginPath(); g.arc(0, 0, rr, 0, 7); g.stroke(); }
      g.lineWidth = 1.5; for (var sp = 0; sp < 28; sp++) { var a = sp / 28 * 6.2832; g.beginPath(); g.moveTo(Math.cos(a) * 110, Math.sin(a) * 110); g.lineTo(Math.cos(a) * 320, Math.sin(a) * 320); g.stroke(); }
      g.restore();
      var sh = g.createRadialGradient(900, 440, 120, 900, 440, 260); sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.translate(0, 440); g.scale(1, .42); g.translate(0, -440); g.fillStyle = sh; g.beginPath(); g.arc(900, 440, 260, 0, 7); g.fill(); g.restore();   // contact shadow of the torus
    }
    // vignette keeps the eye on the middle, like the Island's edge falloff
    var vg = g.createLinearGradient(0, FH - 90, 0, FH); vg.addColorStop(0, 'rgba(8,10,24,0)'); vg.addColorStop(1, 'rgba(8,10,24,.55)'); g.fillStyle = vg; g.fillRect(0, FH - 90, W, 90);
    floorCv = cv;
  }
  function drawBack(g, cam, t, vw, vh) {
    g.fillStyle = '#0B1021'; g.fillRect(cam.x - 2, cam.y - 2, vw + 4, vh + 4);
    // overhead apron: asphalt, taxi line, parked airliners nose-in to jet bridges, runway threshold strip along the top edge
    g.fillStyle = '#2b3042'; g.fillRect(0, 0, W, 176);
    g.fillStyle = '#242a3b'; g.fillRect(0, 0, W, 34);
    G.runway(g, 120, -8, 90, 42, '27'); G.runway(g, W - 160, -8, 90, 42, '09');
    g.strokeStyle = '#f2c94c'; g.lineWidth = 3; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(0, 46); g.lineTo(W, 46); g.stroke(); g.setLineDash([]);
    for (var f = 0; f < 6; f++) {
      var gx = 150 + f * 300, parked = (f + X.hash(code)) % 4 !== 0;
      g.strokeStyle = 'rgba(242,201,76,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, 46); g.lineTo(gx, 150); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(gx - 34, 140, 68, 3);
      if (parked) { G.airliner(g, gx, 140 - 104 * .62 + 4, 104, Math.PI, { engines: (f + X.hash(code)) % 5 === 1 ? 4 : 2, accent: ['#45e8d6', '#ff4fa0', '#D4AF37', '#7a5cff', '#6fd16f', '#ff8a4a'][f], t: t + f }); }
      if (parked) G.jetBridge(g, gx, 176, gx - 6, 128);
      else { g.fillStyle = 'rgba(255,255,255,.1)'; g.font = '700 11px system-ui'; g.textAlign = 'center'; g.fillText('GATE OPEN', gx, 100); }
    }
    var tx = RM ? 900 : ((t * 55) % (W + 260)) - 130; G.airliner(g, tx, 14, 70, Math.PI / 2, { engines: 2, accent: '#ff4fa0', t: t });   // a taxiing jet crosses the top
    for (var q = 0; q < 6; q++) { g.fillStyle = accent2; g.fillRect(60 + q * 300, 176, 180, 0); }
    g.fillStyle = accent2; g.fillRect(0, 176, W, 4);
    g.fillStyle = '#eaf0ff'; g.font = '700 13px system-ui'; g.textAlign = 'center'; for (var gg = 0; gg < 6; gg++) g.fillText('GATE ' + (HS ? HS.gate(gg) : (gg * 2 + 1 + (X.hash(code) % 4))), 150 + gg * 300, 172);
    // T8dh: apron stand markings (lead-in lines, stop bars, hatched safety zones) and a multi-plane glass terminal facade with lit jetbridge mouths
    for (var af = 0; af < 6; af++) {
      var ax = 150 + af * 300;
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.strokeRect(ax - 70, 56, 140, 94);
      g.fillStyle = 'rgba(242,201,76,.5)'; g.fillRect(ax - 22, 146, 44, 3);
      g.strokeStyle = 'rgba(242,201,76,.28)'; g.lineWidth = 1.5; for (var hz = -66; hz < 66; hz += 12) { g.beginPath(); g.moveTo(ax + hz, 150); g.lineTo(ax + hz + 8, 142); g.stroke(); }
    }
    var fg = g.createLinearGradient(0, 150, 0, 178); fg.addColorStop(0, 'rgba(120,200,235,.55)'); fg.addColorStop(1, 'rgba(30,60,110,.85)'); g.fillStyle = fg; g.fillRect(0, 152, W, 24);
    g.fillStyle = 'rgba(255,255,255,.22)'; for (var mx = 0; mx < W; mx += 60) { g.fillRect(mx, 152, 2, 24); g.fillRect(mx + 3, 152, 1, 24); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(0, 152); g.lineTo(W, 152); g.lineTo(W, 158); g.lineTo(0, 164); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 150, W, 3);
    for (var jf = 0; jf < 6; jf++) { var jx = 150 + jf * 300, jp = (jf + X.hash(code)) % 4 !== 0, jl = g.createRadialGradient(jx - 6, 160, 2, jx - 6, 160, 46); jl.addColorStop(0, jp ? 'rgba(255,230,150,.55)' : 'rgba(120,230,200,.25)'); jl.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = jl; g.fillRect(jx - 56, 120, 100, 56); }
    if (window.LLL_UNI) for (var cf = 0; cf < 6; cf++) { var cx0 = 150 + cf * 300, cp = (cf + X.hash(code)) % 4 !== 0; if (!cp) continue; LLL_UNI.cfig(g, cx0 - 52, 142, { s: .85, top: '#ff8a4a', vest: '#f2f26a', hat: '#f2f26a', k: cf, t: RM ? 0 : t }); LLL_UNI.cfig(g, cx0 + 50, 144, { s: .85, top: '#f2c94c', vest: '#ffffff', k: cf + 1, t: RM ? 0 : t * .6 }); }
    if (!floorCv) bakeFloor();
    g.drawImage(floorCv, 0, 176);
    if (window.LLL_UNI) { var tcol = ['#45e8d6', '#ff4fa0', '#e0b36a', '#7a5cff', '#6fd16f', '#ff8a4a']; for (var tp = 0; tp < 9; tp++) LLL_UNI.cfig(g, 140 + tp * 190 + (X.hash(code + tp) % 60), 260 + (tp % 3) * 70, { s: 1.7, top: tcol[(tp + X.hash(code)) % 6], k: tp, leg: '#243050', t: RM ? 0 : t + tp }); }
    if (HS) HS.back(g, RM ? 0 : t);
    if (isSG) { var pulse = RM ? .5 : .5 + .5 * Math.sin(t * 1.4); g.save(); g.globalCompositeOperation = 'lighter'; var jg = g.createRadialGradient(900, 600, 20, 900, 600, 330); jg.addColorStop(0, 'rgba(120,230,190,' + (.16 + .05 * pulse).toFixed(3) + ')'); jg.addColorStop(1, 'rgba(120,230,190,0)'); g.fillStyle = jg; g.fillRect(500, 380, 800, 440); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.07)'; g.font = '800 120px Georgia,serif'; g.textAlign = 'center'; g.fillText(c.name.toUpperCase().slice(0, 14), W / 2, 790);
    g.fillStyle = accent; g.fillRect(40, 490, 150, 56); g.fillStyle = '#fff'; g.font = '700 15px system-ui'; g.fillText('ARRIVALS · GATE', 115, 514); g.font = '600 12px system-ui'; g.fillText(ap.iata + ' ' + c.flag, 115, 534);
  }
  function itemsF(t) {
    var out = [];
    if (HS) HS.items(t).forEach(function (o) { out.push(o); });
    out.push({ y: shop.y + shop.h, draw: function (g) {
      if (window.LLL_ISO) window.LLL_ISO.box(g, shop.x, shop.y, shop.w, shop.h, 22, '#2a3354', accent); else { g.fillStyle = '#2a3354'; g.fillRect(shop.x, shop.y, shop.w, shop.h); } g.fillStyle = accent; g.fillRect(shop.x - 8, shop.y - 14, shop.w + 16, 22); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(shop.x - 8, shop.y + 5, shop.w + 16, 3);
      g.fillStyle = '#fff'; g.font = '800 17px system-ui'; g.textAlign = 'center'; g.fillText('DUTY FREE · ' + ap.iata, shop.x + shop.w / 2, shop.y + 2);
      g.fillStyle = '#fff6c9'; g.globalAlpha = .7; g.fillRect(shop.x + 20, shop.y + 28, 110, 70); g.fillRect(shop.x + shop.w - 130, shop.y + 28, 110, 70); g.globalAlpha = 1;
      g.font = '34px serif'; items.slice(0, 3).forEach(function (it, i) { g.fillText(it.ico, shop.x + 56 + i * 80, shop.y + 82); });
      g.fillStyle = '#0B1021'; g.fillRect(shop.x + shop.w / 2 - 30, shop.y + shop.h - 62, 60, 62); } });
    out.push({ y: desk.y + desk.h, draw: function (g) { if (window.LLL_ISO) window.LLL_ISO.box(g, desk.x, desk.y, desk.w, desk.h, 12, '#7a5a2e', '#a47c3c'); else { g.fillStyle = '#5a4322'; g.fillRect(desk.x, desk.y, desk.w, desk.h); } g.fillStyle = '#D4AF37'; g.font = '700 13px system-ui'; g.textAlign = 'center'; g.fillText('INFO', desk.x + desk.w / 2, desk.y + 23); } });
    out.push({ y: booth.y + 20, draw: function (g) { if (window.LLL_ISO) window.LLL_ISO.box(g, booth.x - 40, booth.y - 40, 80, 60, 14, '#34466a', '#5a78a8'); else { g.fillStyle = '#243049'; g.fillRect(booth.x - 40, booth.y - 40, 80, 60); } g.fillStyle = '#eaf0ff'; g.font = '700 11px system-ui'; g.textAlign = 'center'; g.fillText('PASSPORT', booth.x, booth.y - 20); g.fillText('CONTROL', booth.x, booth.y - 6); var ch = X.chops()[code]; g.fillStyle = ch ? '#6fd16f' : '#9fb0d6'; g.fillText(ch ? '✓ STAMPED' : 'NO CHOP YET', booth.x, booth.y + 10); } });
    out.push({ y: exit.y, draw: function (g) { if (window.LLL_ISO) window.LLL_ISO.shadow(g, exit.x, exit.y + 28, 56, 12, .35); g.fillStyle = 'rgba(69,232,214,.18)'; g.fillRect(exit.x - 40, exit.y - 70, 80, 100); g.strokeStyle = '#45e8d6'; g.lineWidth = 3; g.strokeRect(exit.x - 40, exit.y - 70, 80, 100); g.fillStyle = '#45e8d6'; g.font = '700 12px system-ui'; g.textAlign = 'center'; g.fillText('EXIT', exit.x, exit.y - 76); } });
    [[300, 330], [980, 300], [1560, 400], [420, 700], [1500, 700]].forEach(function (p) { out.push({ y: p[1], draw: function (g) { if (window.LLL_ISO) window.LLL_ISO.tree(g, p[0], p[1], 15, RM ? 0 : t); else { g.fillStyle = '#6b4a2a'; g.fillRect(p[0] - 9, p[1] - 12, 18, 14); g.fillStyle = '#2e8b57'; g.beginPath(); g.arc(p[0], p[1] - 24, 16, 0, 7); g.fill(); } } }); });
    if (isSG) {
      out.push({ y: 400, draw: function (g) {   // Jewel: the terraced Forest Valley behind the vortex
        for (var r = 0; r < 4; r++) {
          var cy = 612 - r * 9, rx = 196 - r * 30, ry = 80 - r * 11;
          g.fillStyle = ['#0f3a26', '#14492f', '#1a5d3b', '#217349'][r]; g.beginPath(); g.ellipse(900, cy + 7, rx, ry, 0, 0, 7); g.fill();   // terrace wall
          g.fillStyle = ['#1c6a43', '#23824f', '#2c9a5f', '#38b273'][r]; g.beginPath(); g.ellipse(900, cy, rx, ry, 0, 0, 7); g.fill();
          g.strokeStyle = 'rgba(180,240,200,.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(900, cy, rx, ry, 0, 0, 7); g.stroke();
          var n = 17 - r * 3;
          for (var k = 0; k < n; k++) { var a2 = (k + r * .4) / n * 6.2832, tx = 900 + (rx - 12) * Math.cos(a2), ty = cy + (ry - 6) * Math.sin(a2);
            g.fillStyle = '#4a3320'; g.fillRect(tx - 1.5, ty - 2, 3, 8); g.fillStyle = k % 3 === 0 ? '#7fe0a8' : (k % 3 === 1 ? '#49c786' : '#2e9a66'); g.beginPath(); g.arc(tx, ty - 6, 6 - r * .6, 0, 7); g.fill(); }
        } } });
      out.push({ y: 600, draw: function (g, tt) {
        g.fillStyle = '#cfe8ff'; g.globalAlpha = .28; g.fillRect(868, 380, 64, 220); g.globalAlpha = 1;
        g.fillStyle = '#2a3354'; g.fillRect(842, 366, 116, 14); g.fillStyle = '#9fb0d6'; g.font = '700 11px system-ui'; g.textAlign = 'center'; g.fillText('RAIN VORTEX', 900, 360);
        for (var s = 0; s < 22; s++) { var ph = RM ? s / 22 : ((tt * .9 + s * .137) % 1), xx = 872 + (s * 53 % 56), yy = 382 + ph * 214; g.fillStyle = 'rgba(235,248,255,' + (.35 + .5 * (1 - ph)).toFixed(2) + ')'; g.fillRect(xx, yy, 2, 16); }
        g.fillStyle = 'rgba(210,235,255,.5)'; g.beginPath(); g.ellipse(900, 600, 52, 12, 0, 0, 7); g.fill();
        for (var mi = 0; mi < 12; mi++) { var mp = RM ? mi / 12 : ((tt * .25 + mi * .083) % 1), mx = 900 + Math.sin(mi * 2.1 + (RM ? 0 : tt * .7)) * (24 + mp * 30), my = 596 - mp * 46; g.fillStyle = 'rgba(235,248,255,' + (.2 * (1 - mp)).toFixed(3) + ')'; g.beginPath(); g.arc(mx, my, 14 + mp * 26, 0, 7); g.fill(); }
        g.fillStyle = '#eaf0ff'; g.font = '700 12px system-ui'; g.fillText('JEWEL', 900, 628); } });
      out.push({ y: 700, draw: function (g, tt) { G.jewelTorus(g, 900, 560, 215, 100, tt);
        g.fillStyle = 'rgba(190,225,255,.10)'; g.beginPath(); g.ellipse(900, 560, 215, 100, 0, 0, 7); g.fill();   // glass tint over the gridshell
        for (var q = 0; q < 7; q++) { var ga = (RM ? .3 : (tt * .08 + q / 7) % 1) * 6.2832, gx = 900 + 200 * Math.cos(ga), gy = 560 + 92 * Math.sin(ga); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx - 6, gy + 2); g.lineTo(gx + 6, gy - 2); g.stroke(); } } });
      out.push({ y: 215, draw: function (g, tt) {   // Skytrain: an elevated guideway with a train that shuttles back and forth
        g.fillStyle = '#3a4a78'; g.fillRect(560, 206, 680, 9); g.fillStyle = '#26304e'; for (var pl = 0; pl < 6; pl++) g.fillRect(580 + pl * 128, 215, 10, 34);
        var ph = RM ? .35 : (Math.sin(tt * .35) + 1) / 2, tx = 580 + ph * 460;
        g.fillStyle = '#e8ecf5'; g.fillRect(tx, 178, 150, 28); g.fillStyle = '#45e8d6'; g.fillRect(tx, 194, 150, 5);
        g.fillStyle = '#243049'; for (var w = 0; w < 5; w++) g.fillRect(tx + 10 + w * 28, 184, 18, 9);
        g.fillStyle = '#9fb0d6'; g.font = '700 11px system-ui'; g.textAlign = 'center'; g.fillText('SKYTRAIN', 900, 236); } });
    }
    return out;
  }
  /* R2: the 3D terminal is built by room3d-airport.js on the same coordinates; without WebGL the 2D room above is used */
  function room3d() {
    var R3 = window.LLL_ROOM3D; if (!R3 || !R3.airport) return {};
    var iata = hub ? hub.iata : (isSG ? 'SIN' : ''), h = X.hash(hub ? hub.iata : code), mood = R3.airportMood(iata, h), spec = HS || {}, routes = (hub && hub.routes) || [];
    var gates = [0, 1, 2, 3, 4, 5].map(function (i) { return HS ? HS.gate(i) : String(i * 2 + 1 + (X.hash(code) % 4)); }), dest = function (i) { return routes.length ? routes[i % routes.length] : ''; };
    var rows = routes.length ? routes.slice(0, 6).map(function (r, i) { return [r, gates[i % 6]]; }) : gates.map(function (g) { return ['Boarding gate', g]; });
    return { mood: mood, camPitch: HL ? HL.pitch : .2, camDist: HL ? HL.dist : 8.4, camYaw: HL ? HL.yaw : 0, camBox: [null, null, -5.3, null], solids3: R3.airportSolids(isSG, !!spec.hasLandmark, iata), scene3d: function (k) {
      return R3.airport(k, { hub: iata, code: code, isSG: isSG, iata: ap.iata, name: ap.name, city: ap.city || c.name, flag: c.flag, accent: accent, hash: h, mood: mood, roof: spec.roof || ['wave', 'arch', 'glass', 'lattice', 'ribs', 'sails', 'dome'][h % 7], floor: HS ? HS.floor : null, gates: gates, dest: dest, rows: rows, place: HD ? HD.place : '', cleared: function () { return !!(pass && pass.cleared); } }); } };
  }
  var roam = X.Roam.create(Object.assign({ canvas: $('at-canvas'), host: $('at-stage'), world: { w: W, h: H }, start: HL ? HL.start : { x: gate.x + 60, y: gate.y + 20 }, bounds: function (x, y) { return x > 20 && x < W - 20 && y > 210 && y < H - 20; }, solids: solids, npcs: npcs, spots: spots, drawBack: drawBack, items: itemsF }, room3d()));
  if (landed) drawShop();
  window.LLL_TERMINAL = { code: code, roam: roam };
})();
