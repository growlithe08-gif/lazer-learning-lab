/* T10: the Mini Campus Map as a walkable 3D city (lll3d.js, Blender models).
   Nine blocks, one per wing, each with its landmark, a guide at the door and townhouses around it; cars and a bus loop the streets
   and townsfolk stroll the pavements. The 2D SVG map stays as the fallback when WebGL is not available. */
(function () {
  'use strict';
  var X = window.LLLX, L = window.LLL3D, WX = window.LLL_WING_EXPERIENCES || [];
  var host = document.getElementById('city3d'), cv = document.getElementById('city3d-canvas');
  if (!host || !cv || !X || !X.Roam || !L || !L.supported() || !WX.length) { if (host) host.hidden = true; return; }
  var svgStage = document.getElementById('stage'), pref = null; try { pref = localStorage.getItem('lll_view'); } catch (e) {}
  if (pref === '2d') {
    host.hidden = true;
    if (svgStage) { var tb = document.createElement('button'); tb.type = 'button'; tb.className = 'lll3d-toggle'; tb.textContent = '3D view'; tb.setAttribute('aria-label', 'Switch the city to the 3D view'); tb.addEventListener('click', function () { try { localStorage.setItem('lll_view', '3d'); } catch (e) {} location.reload(); }); svgStage.appendChild(tb); }
    return;
  }
  if (svgStage) svgStage.hidden = true;
  var help = document.getElementById('city3d-help'); if (help) help.hidden = false;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 2000, H = 2000, B = 480, ROAD = 160, M = 120;
  function bx(j) { return M + j * (B + ROAD); }
  var blocks = [];
  for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) blocks.push({ r: r, c: c, x: bx(c), y: bx(r) });
  var wings = WX.map(function (w, i) { var b = blocks[i]; return { n: i + 1, w: w, b: b, x: b.x + B / 2, y: b.y + 190, door: { x: b.x + B / 2, y: b.y + 190 + 92 } }; });
  var solids = [], npcs = [], spots = [];
  var NAMES = ['Nova', 'Chrono', 'Muse', 'Quark', 'Atlas', 'Pace', 'Echo', 'Folio', 'Sage'];
  var LOOKS = [
    { skin: 1, hair: 'short', hairColor: 4, hat: 'none', outfit: 'labcoat', color: 0, badge: 'none' }, { skin: 3, hair: 'bun', hairColor: 0, hat: 'none', outfit: 'jacket', color: 2, badge: 'compass' },
    { skin: 0, hair: 'long', hairColor: 5, hat: 'beret', outfit: 'tee', color: 1, badge: 'none' }, { skin: 4, hair: 'curly', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 4, badge: 'goggles' },
    { skin: 2, hair: 'short', hairColor: 1, hat: 'explorer', outfit: 'jacket', color: 5, badge: 'backpack' }, { skin: 1, hair: 'short', hairColor: 3, hat: 'cap', outfit: 'hoodie', color: 6, badge: 'none' },
    { skin: 5, hair: 'long', hairColor: 0, hat: 'none', outfit: 'jacket', color: 3, badge: 'star' }, { skin: 2, hair: 'bun', hairColor: 4, hat: 'none', outfit: 'tee', color: 7, badge: 'scarf' },
    { skin: 3, hair: 'short', hairColor: 1, hat: 'beanie', outfit: 'hoodie', color: 2, badge: 'none' }
  ];
  wings.forEach(function (w, i) {
    solids.push({ x: w.x - 120, y: w.y - 95, w: 240, h: 175 });
    var rooms = w.w.rooms || [];
    npcs.push({ id: 'g' + w.n, name: NAMES[i], role: 'Wing ' + w.n + ' guide', x: w.x + 110, y: w.door.y + 10, look: LOOKS[i], tree: { start: 'a', nodes: {
      a: { text: 'Welcome to ' + w.w.name + '. ' + (w.w.subtitle || ''), choices: [{ t: 'Show me three rooms', next: 'r' }, { t: 'Open the wing', href: 'wing-experiences.html?wing=' + w.n + '&from=city' }, { t: 'Goodbye', end: true }] },
      r: { text: 'Three rooms to try first:', choices: rooms.slice(0, 3).map(function (x) { return { t: x[0], href: x[1] }; }).concat([{ t: 'Back', next: 'a' }]) } } } });
    spots.push({ id: 'door' + w.n, x: w.door.x, y: w.door.y + 18, r: 70, label: 'Enter ' + w.w.name, use: function () { location.href = 'wing-experiences.html?wing=' + w.n + '&from=city'; } });
    // townhouses on the back corners of each block
    [[w.b.x + 70, w.b.y + 400], [w.b.x + B - 70, w.b.y + 400]].forEach(function (h) { solids.push({ x: h[0] - 42, y: h[1] - 42, w: 84, h: 84 }); });
    /* T19: street furniture is solid too: the bench, streetlights, hydrant and corner trees */
    solids.push({ x: w.b.x + B / 2 - 150, y: w.b.y + 318, w: 60, h: 26 });
    [[w.b.x + 20, w.b.y + 470], [w.b.x + B - 20, w.b.y + 470], [w.b.x + 20, w.b.y + 20], [w.b.x + B - 24, w.b.y + 300]].forEach(function (q) { solids.push({ x: q[0] - 6, y: q[1] - 5, w: 12, h: 10 }); });
    [[w.b.x + 40, w.b.y + 40], [w.b.x + B - 40, w.b.y + 40], [w.b.x + 180, w.b.y + 410], [w.b.x + B - 180, w.b.y + 410]].forEach(function (t) { solids.push({ x: t[0] - 16, y: t[1] - 12, w: 32, h: 24 }); });
  });
  var cx = M + B + ROAD / 2, cy = M + B + ROAD / 2;
  npcs.push({ id: 'beam', name: 'Beam', role: 'Guide', x: W / 2 + 40, y: bx(1) - ROAD / 2 + 20, look: { skin: 5, hair: 'none', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 0, badge: 'goggles' }, tree: { start: 'a', nodes: {
    a: { text: 'Hi, I am Beam. This little city has one block for each wing. Walk to any front door and press E to go in.', choices: [{ t: 'Take me to the Floating Island', href: 'city-walk.html' }, { t: 'Open the Visitor Manual', href: 'manual.html' }, { t: 'Goodbye', end: true }] } } } });
  function inside(x, y) { return x > 30 && x < W - 30 && y > 30 && y < H - 30; }

  async function scene3d(k) {
    var T = k.THREE, sc = k.scene, toV = k.toV;
    var pav = await k.kit('pavilions'), props = await k.kit('props');
    var put = function (o, x, y, rot, s, lift) { var v = toV(x, y); o.position.set(v.x, (lift || 0), v.z); if (rot) o.rotation.y = rot; if (s) o.scale.setScalar(s); sc.add(o); return o; };
    var wW = W / k.PX, wH = H / k.PX;
    k.backdrop('town', { radius: Math.max(wW, wH) / 2 + 2 });
    // a football on the street outside the World & Cultures door: walk into it or click it to kick it
    if (k.ball) k.ball(wings[4].door.x + 70, wings[4].door.y + 190, { color: '#f7f4ec', band: '#1b2446', band2: '#d4af37' });
    // asphalt, then a raised pavement slab for each block, then a lawn inset
    var road = new T.Mesh(new T.BoxGeometry(wW, .4, wH), k.toon('roof', '#2c3350')); road.position.y = -.2; road.receiveShadow = true; sc.add(road);
    var base = new T.Mesh(new T.BoxGeometry(wW + 1.4, 1.6, wH + 1.4), k.toon('roof', '#151c36')); base.position.y = -1.2; sc.add(base);
    var rim = new T.Mesh(new T.BoxGeometry(wW + 1.6, .18, wH + 1.6), k.toon('gold', '#d4af37')); rim.position.y = -.38; sc.add(rim);
    var lineM = k.toon('white', '#f2efe6'), crossM = k.toon('white', '#e9e5da');
    blocks.forEach(function (b, i) {
      var v = toV(b.x + B / 2, b.y + B / 2);
      var slab = new T.Mesh(new T.BoxGeometry(B / k.PX, .22, B / k.PX), k.toon('stone', '#d9cfbd')); slab.position.set(v.x, .11, v.z); slab.receiveShadow = true; slab.castShadow = true; sc.add(slab);
      var curb = new T.Mesh(new T.BoxGeometry(B / k.PX + .12, .14, B / k.PX + .12), k.toon('stoneDark', '#9a917f')); curb.position.set(v.x, .07, v.z); sc.add(curb);
      var lawn = new T.Mesh(new T.BoxGeometry((B - 60) / k.PX, .06, 150 / k.PX), k.toon('grass', '#66b866')); var lv = toV(b.x + B / 2, b.y + 405); lawn.position.set(lv.x, .25, lv.z); lawn.receiveShadow = true; sc.add(lawn);
    });
    // lane markings: dashed centre lines on every street, zebra crossings at the four inner junctions
    [M + B + ROAD / 2, M + 2 * B + ROAD * 1.5].forEach(function (p) {
      for (var d = 40; d < W - 40; d += 70) {
        var a = new T.Mesh(new T.BoxGeometry(.8, .02, .12), lineM); var va = toV(d, p); a.position.set(va.x, .01, va.z); sc.add(a);
        var b2 = new T.Mesh(new T.BoxGeometry(.12, .02, .8), lineM); var vb = toV(p, d); b2.position.set(vb.x, .01, vb.z); sc.add(b2);
      }
    });
    [[M + B + ROAD / 2, M + B + ROAD / 2], [M + 2 * B + ROAD * 1.5, M + B + ROAD / 2], [M + B + ROAD / 2, M + 2 * B + ROAD * 1.5], [M + 2 * B + ROAD * 1.5, M + 2 * B + ROAD * 1.5]].forEach(function (j) {
      for (var s = -3; s <= 3; s++) { var z = new T.Mesh(new T.BoxGeometry(.3, .025, 1.3), crossM); var vz = toV(j[0] + s * 14, j[1] - ROAD / 2 - 30); z.position.set(vz.x, .012, vz.z); sc.add(z); }
    });
    // the nine wing landmarks, their name plates, warm door lights, and the houses, trees and lamps of each block
    wings.forEach(function (w, i) {
      var col = w.w.color || k.WING_COLORS[i];
      k.occluders.push(put(pav.get('wing' + w.n, { accent: col }), w.x, w.y, 0, 1.0, .22));
      var tag = k.label(('0' + w.n).slice(-2) + ' · ' + w.w.name, { size: 34, scale: .0095 }); var v = toV(w.x, w.y); tag.position.set(v.x, 6.2, v.z); sc.add(tag); k.signs.push(tag);
      var pl = new T.PointLight(col, 7, 7, 2); pl.position.set(v.x, 1.5, v.z + 3); sc.add(pl);
      [[w.b.x + 70, w.b.y + 400, 1 + (i % 4)], [w.b.x + B - 70, w.b.y + 400, 1 + ((i + 2) % 4)]].forEach(function (h) { put(props.get('house' + h[2], { stone: ['#f1e4cc', '#f3c9a6', '#cfe0ef', '#ecd5ec', '#d9ecd2'][(i + h[2]) % 5], roof: ['#c2513f', '#33446f', '#6b4a8c', '#2f6f6a'][(i + h[2]) % 4], accent: ['#2f6f6a', '#c2513f', '#33446f', '#8c6b2f'][i % 4] }), h[0], h[1], 0, 1.05, .22); k.occluders.push(sc.children[sc.children.length - 1]); });
      [[w.b.x + 40, w.b.y + 40], [w.b.x + B - 40, w.b.y + 40], [w.b.x + 180, w.b.y + 410], [w.b.x + B - 180, w.b.y + 410]].forEach(function (t, q) { put(props.get(q < 2 ? 'tree' : 'bush'), t[0], t[1], q, q < 2 ? .9 : .8, .22); });
      [[w.b.x + 20, w.b.y + 470], [w.b.x + B - 20, w.b.y + 470], [w.b.x + 20, w.b.y + 20]].forEach(function (lp) { put(props.get('streetlight'), lp[0], lp[1], 0, 1.1, .22); });
      put(props.get('bench'), w.b.x + B / 2 - 120, w.b.y + 330, 0, .9, .22);
      put(props.get('hydrant'), w.b.x + B - 24, w.b.y + 300, 0, 1, .22);
    });
    // traffic: cars loop the inner ring road; a gold bus runs the outer ring
    var loops = [
      { pts: [[M + B + ROAD * .3, M + B + ROAD * .3], [M + 2 * B + ROAD * 1.7, M + B + ROAD * .3], [M + 2 * B + ROAD * 1.7, M + 2 * B + ROAD * 1.7], [M + B + ROAD * .3, M + 2 * B + ROAD * 1.7]], n: 4, speed: 130, model: 'car' },
      { pts: [[M / 2, M / 2], [W - M / 2, M / 2], [W - M / 2, H - M / 2], [M / 2, H - M / 2]], n: 1, speed: 95, model: 'bus' },
      { pts: [[M / 2 + 22, H - M / 2 - 22], [W - M / 2 - 22, H - M / 2 - 22], [W - M / 2 - 22, M / 2 + 22], [M / 2 + 22, M / 2 + 22]], n: 3, speed: 150, model: 'car' }
    ];
    var carCols = ['#ff6b6b', '#4fd1f0', '#ffd166', '#9b7bff', '#6fd6a0', '#ff9f5a'];
    loops.forEach(function (L2, li) {
      var segs = [], tot = 0; L2.pts.forEach(function (a, i) { var b = L2.pts[(i + 1) % L2.pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a: a, b: b, l: l, s: tot }); tot += l; });
      for (var q = 0; q < L2.n; q++) (function (q) {
        var o = props.get(L2.model, L2.model === 'car' ? { accent: carCols[(li * 3 + q) % carCols.length] } : null); o.scale.setScalar(L2.model === 'bus' ? 1.1 : 1.05); sc.add(o);
        var off = tot * q / L2.n;
        function place(t) {
          var d = ((RM ? off : t * L2.speed + off) % tot + tot) % tot, sg = segs[0];
          for (var i = 0; i < segs.length; i++) if (d >= segs[i].s && d < segs[i].s + segs[i].l) { sg = segs[i]; break; }
          var u = (d - sg.s) / sg.l, x = sg.a[0] + (sg.b[0] - sg.a[0]) * u, y = sg.a[1] + (sg.b[1] - sg.a[1]) * u, v = toV(x, y);
          o.position.set(v.x, 0, v.z); o.rotation.y = Math.atan2(sg.b[1] - sg.a[1], -(sg.b[0] - sg.a[0])) + Math.PI;
        }
        place(0); k.tickers.push(function (t) { place(t); });
      })(q);
    });
    // townsfolk strolling the pavements (scenery, not interactive)
    var K = k.avatarKit;
    for (var f = 0; f < 10; f++) (function (f) {
      var b = blocks[f % 9], lk = { skin: f % 6, hair: ['short', 'long', 'bun', 'curly'][f % 4], hairColor: f % 8, hat: ['none', 'cap', 'beanie', 'none', 'beret'][f % 5], outfit: ['tee', 'jacket', 'hoodie', 'labcoat'][f % 4], color: (f * 3) % 8, badge: ['none', 'backpack', 'scarf', 'none'][f % 4] };
      var a = k.avatar(K, lk); a.scale.setScalar(.95); sc.add(a);
      var x0 = b.x + 30, x1 = b.x + B - 30, y = b.y + B - 18, sp = 40 + f * 4, ph = f * 37;
      k.tickers.push(function (t) {
        var L3 = x1 - x0, d = ((RM ? ph : t * sp + ph) % (2 * L3)), fwd = d < L3, x = fwd ? x0 + d : x1 - (d - L3), v = toV(x, y);
        a.position.set(v.x, .22, v.z); a.rotation.y = fwd ? Math.PI / 2 : -Math.PI / 2; a.userData.pose(t * 9 + f, !RM, t);
      });
    })(f);
    // fountain at the very centre junction
    var fv = toV(W / 2, bx(1) - ROAD / 2);
    put(props.get('flowers'), W / 2 - 200, bx(1) - 40, 0, 1, .22);
  }

  var roam = X.Roam.create({ weather: true, canvas: cv, host: host, world: { w: W, h: H }, start: { x: wings[4].door.x, y: wings[4].door.y + 120 }, bounds: inside, solids: solids, npcs: npcs, spots: spots,
    scene3d: scene3d, camDist: 11, camPitch: .55, groundY: function (x, y) { for (var i = 0; i < blocks.length; i++) { var b = blocks[i]; if (x > b.x && x < b.x + B && y > b.y && y < b.y + B) return .22; } return 0; },
    mood: { sky: '#0e1838', horizon: '#6b5446', fog: '#2c3350', fogNear: 50, fogFar: 140, key: '#ffcf92', keyI: 2.5, fill: '#b5c8ff', fillI: 1.05 } });
  var tp = document.getElementById('city3d-tp');
  if (tp) {
    wings.forEach(function (w, i) { tp.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + X.esc('Wing ' + w.n + ' · ' + w.w.name) + '</option>'); });
    tp.addEventListener('change', function () { var w = wings[+tp.value]; if (w) { roam.teleport(w.door.x, w.door.y + 90); roam.say('Jumped to ' + w.w.name); cv.focus(); } tp.value = ''; });
  }
  window.LLL_CITY = roam;
})();
