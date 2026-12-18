/* Anatomy page: draws the body diagram (every part is a hoverable shape) and runs the modes, zoom, and info panel.
   Ids match anatomy-data.js. Right-side parts are drawn on the viewer's left, as in a medical diagram. */
(function () {
  const svg = document.getElementById('anat-svg');
  if (!svg || typeof BONES === 'undefined') return;
  const NS = 'http://www.w3.org/2000/svg', W = 600, H = 1530;
  const f = n => Math.round(n * 10) / 10;
  function mk(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  const circ = (cx, cy, r) => `M${f(cx - r)},${f(cy)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`;
  const ell = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0Z`;
  function cap(x1, y1, x2, y2, w) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, r = w / 2;
    return `M${f(x1 + nx)},${f(y1 + ny)}L${f(x2 + nx)},${f(y2 + ny)}A${r},${r} 0 0 0 ${f(x2 - nx)},${f(y2 - ny)}L${f(x1 - nx)},${f(y1 - ny)}A${r},${r} 0 0 0 ${f(x1 + nx)},${f(y1 + ny)}Z`;
  }
  const lb = (x1, y1, x2, y2, w, e1, e2) => cap(x1, y1, x2, y2, w) + circ(x1, y1, e1) + circ(x2, y2, e2);   // long bone with knobbly ends
  const rr = (cx, cy, w, h, r) => `M${f(cx - w / 2 + r)},${f(cy - h / 2)}h${f(w - 2 * r)}a${r},${r} 0 0 1 ${r},${r}v${f(h - 2 * r)}a${r},${r} 0 0 1 ${-r},${r}h${f(-(w - 2 * r))}a${r},${r} 0 0 1 ${-r},${-r}v${f(-(h - 2 * r))}a${r},${r} 0 0 1 ${r},${-r}Z`;

  const defs = mk('defs', {}, svg);
  const gSil = mk('g', { id: 'a-sil' }, svg), gDeco = mk('g', { id: 'a-deco', 'pointer-events': 'none' }, svg);
  const gBone = mk('g', { id: 'a-bones' }, svg), gMus = mk('g', { id: 'a-muscles' }, svg), gOrg = mk('g', { id: 'a-organs' }, svg);
  const gDecoSkin = mk('g', { id: 'a-deco-skin', 'pointer-events': 'none' }, svg), gSkin = mk('g', { id: 'a-skin' }, svg);
  const gLabels = mk('g', { id: 'a-labels', 'pointer-events': 'none' }, svg);
  const info = {}; BONES.forEach(b => info[b.id] = Object.assign({ systems: ['skeletal'], kind: 'bone' }, b));
  ORGANS.forEach(o => info[o.id] = Object.assign({ kind: 'organ' }, o));
  MUSCLES.concat(SKIN_PARTS).forEach(o => info[o.id] = Object.assign({}, o));
  const parts = {};
  const BONE_FILL = '#efe6cf', BONE_STROKE = '#8a7f62';

  function add(id, d, o) {
    o = o || {};
    const meta = info[id]; if (!meta) { console.warn('no data for', id); return; }
    const parent = { bone: gBone, muscle: gMus, skin: gSkin }[meta.kind] || gOrg;
    const attrs = { d, class: 'part' + (o.line ? ' line' : ''), 'data-id': id };
    if (o.line) Object.assign(attrs, { fill: 'none', stroke: o.stroke || BONE_FILL, 'stroke-width': o.w || 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    else Object.assign(attrs, { fill: o.fill || BONE_FILL, stroke: o.stroke || BONE_STROKE, 'stroke-width': o.sw || 0.8, 'stroke-linejoin': 'round' });
    if (o.axis != null) attrs.transform = `matrix(-1 0 0 1 ${2 * o.axis} 0)`;
    if (o.clip) attrs['clip-path'] = `url(#${o.clip})`;
    if (o.evenodd) attrs['fill-rule'] = 'evenodd';
    if (o.op) attrs['fill-opacity'] = o.op;
    const el = mk('path', attrs, parent);
    parts[id] = Object.assign({}, meta, { el, axis: o.axis, line: !!o.line, rib: /^rib\d/.test(id) });
  }
  // a left/right pair: right drawn as given (viewer's left), left mirrored about the axis
  function pair(base, d, o) { o = Object.assign({}, o); const ax = o.axis || 300; delete o.axis; add(base + '-r', d, o); add(base + '-l', d, Object.assign({}, o, { axis: ax })); }
  function deco(tag, attrs, extra) { const e = mk(tag, attrs, gDeco); if (extra) e.setAttribute('class', extra); return e; }
  function decoPair(tag, attrs, cls, axis) { deco(tag, attrs, cls); deco(tag, Object.assign({}, attrs, { transform: `matrix(-1 0 0 1 ${2 * (axis || 300)} 0)` }), cls); }

  /* ---------- body outline (background) ---------- */
  const sil = 'rgba(255,255,255,0.045)', silS = 'rgba(255,255,255,0.14)';
  function silShape(d) { mk('path', { d, fill: sil, stroke: silS, 'stroke-width': 1, 'stroke-linejoin': 'round' }, gSil); }
  silShape(ell(300, 120, 72, 90));
  silShape(`M262,190 H338 V268 H262Z`);
  silShape(`M214,262 C176,268 158,292 154,334 C156,420 176,520 190,600 C196,660 200,700 182,790 C176,830 182,860 190,884 H410 C418,860 424,830 418,790 C400,700 404,660 410,600 C424,520 444,420 446,334 C442,292 424,268 386,262 Z`);
  [-1, 1].forEach(s => {
    const X = x => 300 + s * (300 - x);
    silShape(cap(X(172), 342, X(148), 566, 74));
    silShape(cap(X(148), 566, X(134), 780, 58));
    silShape(ell(X(128), 862, 38, 94));
    silShape(cap(X(236), 872, X(254), 1130, 100));
    silShape(cap(X(254), 1130, X(244), 1380, 76));
    silShape(ell(X(248), 1462, 42, 58));
  });

  gSil.setAttribute('class', 'part'); gSil.setAttribute('data-id', 'skin');
  parts.skin = Object.assign({}, info.skin, { el: gSil, line: false, rib: false, special: true });

  /* ---------- SKULL ---------- */
  deco('path', { d: 'M238,100 C236,60 262,38 300,38 C338,38 364,60 362,100 L360,128 C358,150 352,168 344,176 L342,200 C336,214 318,220 300,220 C282,220 264,214 258,200 L256,176 C248,168 242,150 240,128Z', fill: '#2a2c33', stroke: 'none' });
  deco('path', { d: ell(268, 119, 13, 10), fill: '#0b101c' }); deco('path', { d: ell(332, 119, 13, 10), fill: '#0b101c' });
  deco('path', { d: 'M300,138 C309,140 313,158 311,172 L289,172 C287,158 291,140 300,138Z', fill: '#0b101c' });
  add('frontal', 'M240,92 C262,76 280,69 300,68 C320,69 338,76 360,92 L360,102 C346,112 334,106 320,106 L282,106 C268,106 254,112 240,102Z');
  pair('parietal', 'M300,38 C266,38 242,58 239,92 C258,78 280,70 300,68Z');
  pair('temporal', 'M236,100 L246,103 L247,138 C246,148 240,150 236,140 C232,124 232,110 236,100Z');
  add('sphenoid', 'M248,108 L262,108 L262,124 L250,128Z M352,108 L338,108 L338,124 L350,128Z');
  add('ethmoid', 'M292,104 L308,104 L306,124 L300,128 L294,124Z');
  pair('nasal', 'M292,122 L299,122 L299,148 L289,148Z');
  pair('lacrimal', 'M280,112 L287,114 L286,128 L279,125Z');
  pair('zygomatic', 'M246,128 C252,122 266,125 274,132 L273,146 C264,152 252,150 245,142Z');
  pair('maxilla', 'M276,134 C283,128 296,132 298,141 L298,168 L291,177 L279,177 C272,168 271,148 276,134Z');
  pair('concha', 'M291,150 L297,152 L296,164 L290,161Z');
  add('vomer', 'M298.5,140 L301.5,140 L301.5,172 L298.5,172Z');
  add('mandible', 'M259,168 C259,200 278,214 300,216 C322,214 341,200 341,168 L333,167 C333,190 320,204 300,206 C280,204 267,190 267,167Z');
  add('hyoid', 'M282,226 C284,238 316,238 318,226 L313,224 C311,231 289,231 287,224Z');

  // insets: ear bones (enlarged) and the skull from below
  [[102, 'Right ear bones (enlarged)'], [498, 'Left ear bones (enlarged)']].forEach(([cx, t]) => {
    deco('rect', { x: cx - 88, y: 22, width: 176, height: 104, rx: 8, fill: 'rgba(255,255,255,0.03)', stroke: 'rgba(255,255,255,0.18)', 'stroke-dasharray': '4 3' });
    deco('text', { x: cx, y: 38, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#9aa6b8', 'font-family': 'IBM Plex Mono, monospace' }).textContent = t;
  });
  pair('malleus', cap(62, 60, 86, 100, 6) + circ(61, 57, 8));
  pair('incus', 'M100,62 L120,58 L130,72 L117,92 L113,112 L105,112 L106,88 L98,76Z');
  pair('stapes', 'M68,118 C60,92 100,92 92,118 L88,118 C92,102 72,102 72,118Z' + ell(80, 120, 11, 3.5));
  deco('rect', { x: 392, y: 132, width: 196, height: 112, rx: 8, fill: 'rgba(255,255,255,0.03)', stroke: 'rgba(255,255,255,0.18)', 'stroke-dasharray': '4 3' });
  deco('text', { x: 490, y: 148, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#9aa6b8', 'font-family': 'IBM Plex Mono, monospace' }).textContent = 'Skull from below (front at top)';
  deco('path', { d: ell(490, 196, 66, 44), fill: '#2a2c33', stroke: 'rgba(255,255,255,0.18)' });
  deco('path', { d: 'M440,170 C448,156 532,156 540,170 L534,188 C516,182 464,182 446,188Z', fill: '#3a3a40' });
  deco('path', { d: ell(490, 222, 9, 6), fill: '#0b101c' });
  pair('palatine', 'M476,176 L489,176 L489,198 L478,198 C474,190 474,182 476,176Z', { axis: 490 });
  add('occipital', 'M452,208 C458,236 522,236 528,208 C514,214 466,214 452,208Z M481,216 L499,216 L499,228 L481,228Z', { fill: BONE_FILL });

  /* ---------- SPINE ---------- */
  for (let i = 0; i < 7; i++) add('c' + (i + 1), rr(300, 207 + i * 17, i === 0 ? 36 : 28 + i, 13, 4));
  for (let i = 0; i < 12; i++) add('t' + (i + 1), rr(300, 332 + i * 24, 40 + i, 20, 5));
  for (let i = 0; i < 5; i++) add('l' + (i + 1), rr(300, 626 + i * 28, 44 + i * 2, 24, 6));
  add('sacrum', 'M268,748 L332,748 C332,772 322,808 300,838 C278,808 268,772 268,748Z');
  add('coccyx', 'M294,842 L306,842 L303,866 L297,866Z');

  /* ---------- CHEST ---------- */
  const RIB_W = [62, 80, 96, 108, 118, 126, 130, 130, 124, 116, 98, 80], RIB_E = [30, 40, 50, 58, 64, 68, 70, 72, 70, 66];
  const cartPath = [];
  for (let k = 1; k <= 12; k++) {
    const y0 = 336 + 24 * (k - 1), w = RIB_W[k - 1]; let d;
    if (k <= 10) {
      const e = RIB_E[k - 1], ys = 348 + 28 * (k - 1), yf = k <= 7 ? ys + 20 : [560, 578, 592][k - 8];
      d = `M280,${y0} C${280 - w * 0.45},${y0 - 8} ${300 - w},${y0 + 10} ${300 - w},${y0 + 46} C${300 - w},${y0 + 76} ${300 - e - 26},${yf - 10} ${300 - e},${yf}`;
      if (k <= 7) cartPath.push(`M${300 - e},${yf} C${300 - e + 14},${yf - 6} ${300 - 20},${ys + 6} ${300 - 12},${ys}`);
      else { const pe = RIB_E[k - 2], py = k === 8 ? 536 : [0, 0, 560, 578][k - 7]; cartPath.push(`M${300 - e},${yf} L${300 - pe},${py}`); }
    } else {
      const ex = 300 - w + 14, ey = y0 + 62;
      d = `M280,${y0} C${280 - w * 0.45},${y0 - 6} ${300 - w},${y0 + 8} ${300 - w},${y0 + 34} C${300 - w},${y0 + 48} ${300 - w + 6},${ey - 6} ${ex},${ey}`;
    }
    pair('rib' + k, d, { line: true, w: 6 });
  }
  const cart = d => decoPair('path', { d, fill: 'none', stroke: 'rgba(239,230,207,0.5)', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, 'rib-deco');
  cartPath.forEach(cart);
  // sternum drawn as one bone made of three parts
  (function () {
    const g = mk('g', { class: 'part', 'data-id': 'sternum' }, gBone);
    ['M283,338 L317,338 L314,372 L286,372Z', 'M288,375 L312,375 L310,498 L290,498Z', 'M293,501 L307,501 L300,528Z'].forEach(d => mk('path', { d, fill: BONE_FILL, stroke: BONE_STROKE, 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, g));
    parts.sternum = Object.assign({}, info.sternum, { el: g, line: false, rib: false });
  })();

  /* ---------- SHOULDER, ARM, HAND ---------- */
  pair('scapula', 'M206,326 L160,334 C156,358 160,402 176,448 L192,438 C202,406 208,362 206,326Z');
  pair('clavicle', 'M289,342 C272,330 250,338 232,330 C214,322 196,326 178,326', { line: true, w: 8 });
  pair('humerus', lb(170, 346, 148, 560, 17, 14, 12));
  pair('radius', lb(140, 574, 127, 772, 10, 8, 10));
  pair('ulna', lb(157, 562, 147, 772, 10, 11, 7));
  const carp = { scaphoid: ell(121, 784, 8, 6), lunate: ell(135, 780, 7, 6), triquetrum: ell(150, 783, 7, 6), pisiform: circ(159, 793, 4.5), trapezium: ell(117, 802, 7, 6), trapezoid: ell(129, 802, 6, 5.5), capitate: ell(141, 801, 7, 7), hamate: ell(154, 803, 7, 6) };
  Object.keys(carp).forEach(k => pair(k, carp[k]));
  const mc = [[116, 806, 98, 840], [126, 808, 118, 866], [136, 808, 134, 870], [146, 808, 150, 866], [156, 808, 166, 856]];
  mc.forEach((m, i) => pair('mc' + (i + 1), lb(m[0], m[1], m[2], m[3], 7, 4.5, 4.5)));
  const fing = {
    thumb: [[98, 842, 86, 868, 8], [86, 870, 78, 892, 7]],
    index: [[118, 868, 114, 896, 6.5], [114, 898, 112, 918, 5.5], [112, 920, 111, 936, 5]],
    middle: [[134, 872, 133, 904, 6.5], [133, 906, 133, 930, 5.5], [133, 932, 133, 950, 5]],
    ring: [[150, 868, 152, 898, 6.5], [152, 900, 154, 922, 5.5], [154, 924, 155, 940, 5]],
    little: [[166, 858, 171, 880, 6], [171, 882, 174, 898, 5], [174, 900, 176, 912, 4.5]]
  };
  Object.keys(fing).forEach(k => fing[k].forEach((p, i) => pair('hp-' + k + '-' + (fing[k].length === 2 ? ['prox', 'dist'][i] : ['prox', 'mid', 'dist'][i]), cap(p[0], p[1], p[2], p[3], p[4]) )));

  /* ---------- PELVIS AND LEG ---------- */
  pair('hip', ell(258, 868, 8, 13) + 'M294,712 C266,684 224,682 190,706 C172,722 170,758 184,792 C194,816 214,830 224,846 C226,860 230,876 240,890 L262,904 C276,908 288,902 296,890 L294,860 C286,848 276,838 276,822 C286,806 294,778 294,750Z', { evenodd: true });
  pair('femur', lb(234, 850, 252, 1128, 24, 17, 19));
  pair('patella', ell(253, 1147, 13, 15));
  pair('tibia', lb(252, 1162, 246, 1362, 19, 16, 12));
  pair('fibula', lb(226, 1170, 228, 1352, 9, 7, 8));
  const tars = { calcaneus: ell(228, 1388, 12, 17), talus: ell(242, 1374, 16, 12), navicular: ell(255, 1396, 10, 8), cuboid: ell(228, 1408, 11, 10), cune1: ell(263, 1418, 7, 9), cune2: ell(250, 1421, 6.5, 7.5), cune3: ell(238, 1421, 6.5, 7.5) };
  Object.keys(tars).forEach(k => pair(k, tars[k]));
  const mt = [[264, 1428, 268, 1470, 11], [252, 1432, 254, 1474, 8], [240, 1432, 240, 1472, 8], [228, 1428, 226, 1468, 8], [216, 1420, 210, 1462, 8]];
  mt.forEach((m, i) => pair('mt' + (i + 1), lb(m[0], m[1], m[2], m[3], m[4], m[4] / 2 + 1, m[4] / 2 + 1)));
  const toes = {
    hallux: [[268, 1472, 269, 1490, 10], [269, 1492, 269, 1506, 9]],
    toe2: [[254, 1476, 254, 1488, 6], [254, 1489, 254, 1497, 5.5], [254, 1498, 254, 1505, 5]],
    toe3: [[240, 1474, 240, 1486, 6], [240, 1487, 240, 1495, 5.5], [240, 1496, 240, 1503, 5]],
    toe4: [[226, 1470, 226, 1482, 6], [226, 1483, 226, 1491, 5.5], [226, 1492, 226, 1499, 5]],
    toe5: [[210, 1464, 209, 1476, 6], [209, 1477, 209, 1485, 5.5], [209, 1486, 209, 1493, 5]]
  };
  Object.keys(toes).forEach(k => toes[k].forEach((p, i) => pair('fp-' + k + '-' + (toes[k].length === 2 ? ['prox', 'dist'][i] : ['prox', 'mid', 'dist'][i]), cap(p[0], p[1], p[2], p[3], p[4]))));

  /* ---------- ORGANS ---------- */
  const O = (id, d, fill, o) => add(id, d, Object.assign({ fill, stroke: 'rgba(20,16,12,0.55)', sw: 1, op: 0.92 }, o || {}));
  const V = (id, d, stroke, w, o) => add(id, d, Object.assign({ line: true, stroke, w }, o || {}));
  const clipPoly = (id, pts) => mk('clipPath', { id }, defs).appendChild(mk('polygon', { points: pts }));
  // Digestive
  O('mouth', 'M280,186 C290,180 310,180 320,186 C310,197 290,197 280,186Z', '#d9726f');
  O('tongue', ell(300, 190, 10, 4), '#b84c52', { sw: 0.6 });
  O('pharynx', 'M288,198 L312,198 L314,232 L286,232Z', '#d98c8c');
  V('esophagus', 'M306,234 L308,346 C310,420 312,470 316,512 L326,548', '#cf8a78', 8);
  O('liver', 'M222,548 C230,528 262,524 300,528 C330,532 346,540 346,552 C330,566 318,590 300,604 C268,622 238,612 224,590 C218,574 218,560 222,548Z', '#9a4f33');
  O('gallbladder', 'M284,600 C292,600 294,616 290,626 C286,632 280,626 280,616 C280,608 280,602 284,600Z', '#6aa84f');
  O('spleen', 'M372,540 C384,546 390,572 384,596 C378,606 366,604 364,594 C362,574 364,550 372,540Z', '#7b3f5e');
  O('stomach', 'M326,548 C350,540 378,552 380,582 C382,612 360,632 340,626 C322,620 322,600 330,596 C342,590 342,580 334,572 C326,564 322,556 326,548Z', '#e8a07a');
  O('pancreas', 'M262,640 C290,626 330,630 366,640 C372,646 366,654 358,654 C330,646 290,646 262,654 C256,650 256,644 262,640Z', '#e6c07b');
  V('small-intestine', 'M262,690 C272,676 290,676 300,690 C310,704 328,704 338,690 C348,676 350,700 340,716 C330,732 312,732 300,720 C288,708 272,712 262,724 C252,738 262,752 280,750 C296,748 306,756 320,752 C336,748 346,740 340,726', '#f0b98d', 13);
  O('cecum', circ(250, 750, 11), '#cf9a73');
  V('appendix', 'M247,760 C244,770 240,776 236,782', '#cf9a73', 4);
  V('ascending-colon', 'M250,742 L250,640', '#cf9a73', 15, { });
  V('transverse-colon', 'M250,640 C270,662 330,662 352,640', '#cf9a73', 15);
  V('descending-colon', 'M352,640 L352,742', '#cf9a73', 15);
  V('sigmoid-colon', 'M352,742 C352,772 330,766 322,782 C314,798 308,792 306,802', '#cf9a73', 13);
  V('rectum', 'M306,802 L302,846', '#cf9a73', 13);
  O('anus', ell(301, 858, 7, 5), '#b35c4a');
  // Respiratory
  const lungR = 'M296,350 C266,336 236,350 230,402 C226,452 234,498 258,520 C276,530 296,522 296,508Z';
  const lungL = 'M304,350 C334,336 364,350 370,402 C374,452 366,498 342,520 C324,530 304,522 304,508 L304,482 C322,476 332,452 322,426 C316,410 308,402 304,398Z';
  clipPoly('c-rul', '200,320 310,320 310,418 296,418 200,390'); clipPoly('c-rml', '200,390 296,418 310,418 310,468 200,458'); clipPoly('c-rll', '200,458 310,468 310,540 200,540');
  clipPoly('c-lul', '300,320 400,320 400,400 304,450 300,450'); clipPoly('c-lll', '304,450 400,400 400,540 300,540 300,450');
  O('rul', lungR, '#f3a6b8', { clip: 'c-rul' }); O('rml', lungR, '#eb93a8', { clip: 'c-rml' }); O('rll', lungR, '#f3a6b8', { clip: 'c-rll' });
  O('lul', lungL, '#f3a6b8', { clip: 'c-lul' }); O('lll', lungL, '#eb93a8', { clip: 'c-lll' });
  O('nasal-cavity', 'M300,140 C308,142 312,158 310,170 L290,170 C288,158 292,142 300,140Z', '#7ec8e3', { op: 0.55 });
  O('larynx', 'M289,236 L311,236 L309,262 L291,262Z', '#9fb8d6');
  V('trachea', 'M300,264 L300,346', '#9fb8d6', 12);
  V('bronchus-r', 'M300,346 L268,380', '#9fb8d6', 9); V('bronchus-l', 'M300,346 L332,380', '#9fb8d6', 9);
  O('diaphragm', 'M232,514 C250,498 280,492 300,492 C320,492 350,498 368,514 C350,528 320,536 300,536 C280,536 250,528 232,514Z', '#c58a8a', { op: 0.5 });
  // Circulatory
  const heart = 'M315,408 C300,396 280,404 282,428 C284,452 304,476 322,494 C340,476 354,452 352,428 C350,404 330,396 315,408Z';
  clipPoly('c-ra', '260,380 317,380 317,448 260,448'); clipPoly('c-rv', '260,448 320,448 320,520 260,520'); clipPoly('c-la', '317,380 380,380 380,444 317,444'); clipPoly('c-lv', '320,444 380,444 380,520 320,520');
  O('heart-ra', heart, '#5b8dd9', { clip: 'c-ra', op: 1 }); O('heart-rv', heart, '#4676c2', { clip: 'c-rv', op: 1 });
  O('heart-la', heart, '#e0575b', { clip: 'c-la', op: 1 }); O('heart-lv', heart, '#c43a47', { clip: 'c-lv', op: 1 });
  const RED = '#e5484d', BLUE = '#4a7bd8';
  V('svc', 'M294,372 L294,414', BLUE, 9); V('ivc', 'M294,456 L292,520 L292,760', BLUE, 9);
  V('pulmonary-arteries', 'M312,420 L316,400 L276,382 M316,400 L352,384', '#6f8fd8', 7);
  V('pulmonary-veins', 'M262,416 L300,428 M352,414 L332,426', '#e8757a', 6);
  V('aortic-arch', 'M318,414 L318,380 C318,354 344,354 344,380 L344,398', RED, 11);
  V('aorta-thoracic', 'M344,398 C346,440 334,482 322,516', RED, 10);
  V('aorta-abdominal', 'M322,516 C318,580 312,680 306,762', RED, 9);
  V('iliac-r', 'M306,762 L270,818', RED, 8); V('iliac-l', 'M306,762 L336,818', RED, 8);
  V('femoral-r', 'M270,818 C262,900 252,1000 246,1124', RED, 8); V('femoral-l', 'M336,818 C344,900 354,1000 360,1124', RED, 8);
  V('carotid-r', 'M292,376 C290,320 292,260 294,214', RED, 6); V('carotid-l', 'M332,366 C322,330 308,290 306,214', RED, 6);
  V('jugular-r', 'M284,372 C280,320 278,260 282,214', BLUE, 6); V('jugular-l', 'M316,372 C320,320 322,260 318,214', BLUE, 6);
  V('subclavian-r', 'M292,378 C262,364 214,340 178,334', RED, 6); V('subclavian-l', 'M338,372 C372,360 410,344 422,334', RED, 6);
  V('brachial-r', 'M178,334 C170,400 162,490 152,566', RED, 5); V('brachial-l', 'M422,334 C430,400 438,490 448,566', RED, 5);
  // Nervous
  O('cerebrum', 'M252,96 C250,60 276,44 300,44 C324,44 350,60 348,96 C346,110 330,114 300,112 C270,114 254,110 252,96Z', '#e9b4c4', { op: 0.95 });
  O('cerebellum', ell(300, 126, 26, 11), '#d99bb0');
  V('brainstem', 'M300,114 L300,162', '#c98aa0', 11);
  V('spinal-cord', 'M300,162 L300,640', '#f3e29b', 7);
  V('vagus-r', 'M289,206 L288,370 C290,420 296,470 306,520', '#f7d04a', 3.2); V('vagus-l', 'M311,206 L312,370 C310,420 304,470 294,520', '#f7d04a', 3.2);
  V('plexus-r', 'M296,334 C262,330 220,334 180,346 M290,338 C250,346 214,350 178,352 M292,330 C256,322 214,326 182,336', '#f7d04a', 3.4);
  V('plexus-l', 'M304,334 C338,330 380,334 420,346 M310,338 C350,346 386,350 422,352 M308,330 C344,322 386,326 418,336', '#f7d04a', 3.4);
  V('median-r', 'M180,350 C170,420 162,500 152,574 C146,640 140,720 132,800', '#f7d04a', 3.4); V('median-l', 'M420,350 C430,420 438,500 448,574 C454,640 460,720 468,800', '#f7d04a', 3.4);
  V('ulnar-r', 'M184,350 C176,420 170,500 160,570 C156,640 150,720 146,790', '#e8b92f', 3); V('ulnar-l', 'M416,350 C424,420 430,500 440,570 C444,640 450,720 454,790', '#e8b92f', 3);
  V('sciatic-r', 'M280,806 C264,880 248,1000 242,1130 L238,1180', '#f7d04a', 5); V('sciatic-l', 'M320,806 C336,880 352,1000 358,1130 L362,1180', '#f7d04a', 5);
  // Urinary
  const kid = 'M270,612 C252,614 246,640 252,664 C256,684 276,688 280,676 C270,664 270,650 280,640 C284,628 282,612 270,612Z';
  add('kidney-r', kid, { fill: '#a14a5a', stroke: 'rgba(20,16,12,0.55)', sw: 1 });
  add('kidney-l', kid, { fill: '#a14a5a', stroke: 'rgba(20,16,12,0.55)', sw: 1, axis: 300 });
  V('ureter-r', 'M280,656 C284,720 292,770 294,806', '#e7c35a', 3.5); V('ureter-l', 'M320,656 C316,720 308,770 306,806', '#e7c35a', 3.5);
  O('bladder', 'M282,812 C282,798 318,798 318,812 C322,832 312,850 300,850 C288,850 278,832 282,812Z', '#e7c35a');
  V('urethra', 'M300,848 L300,892', '#e7c35a', 4.5);


  // Endocrine
  O('hypothalamus', ell(300, 107, 7, 5), '#e0a34c'); O('pituitary', circ(300, 119, 4.5), '#d9822b'); O('pineal', circ(300, 98, 3.5), '#b07ad9');
  O('thyroid', 'M300,256 C292,250 280,252 278,264 C278,274 286,278 294,274 L300,270 L306,274 C314,278 322,274 322,264 C320,252 308,250 300,256Z', '#c9763a');
  O('parathyroids', circ(283, 262, 2.8) + circ(283, 270, 2.8) + circ(317, 262, 2.8) + circ(317, 270, 2.8), '#5fb36b', { sw: 0.6 });
  O('thymus', 'M300,352 C286,352 280,372 284,394 L300,398 L316,394 C320,372 314,352 300,352Z', '#c9a0e0');
  pair('adrenal', 'M262,604 C270,596 284,598 286,608 L280,618 C272,616 264,612 262,604Z', { fill: '#e0b050', stroke: 'rgba(20,16,12,0.55)', sw: 0.8, op: 0.95 });
  // Lymphatic and immune
  const LY = '#6fd3a2';
  pair('tonsil', ell(289, 205, 4, 6), { fill: '#e07a8a', stroke: 'rgba(20,16,12,0.5)', sw: 0.6 });
  V('thoracic-duct', 'M306,640 C312,600 316,520 322,430 C326,380 334,356 338,350', LY, 3);
  pair('nodes-cervical', circ(272, 236, 3.2) + circ(277, 248, 3.2) + circ(270, 258, 3.2), { fill: LY, stroke: 'rgba(10,40,30,0.7)', sw: 0.7 });
  pair('nodes-axillary', circ(204, 364, 4) + circ(213, 377, 4) + circ(199, 379, 4), { fill: LY, stroke: 'rgba(10,40,30,0.7)', sw: 0.7 });
  pair('nodes-inguinal', circ(262, 836, 4) + circ(250, 844, 4) + circ(257, 854, 4), { fill: LY, stroke: 'rgba(10,40,30,0.7)', sw: 0.7 });

  /* ---------- MUSCLES ---------- */
  const spin = (x1, y1, x2, y2, w) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w; return `M${f(x1)},${f(y1)}Q${f(mx + nx)},${f(my + ny)} ${f(x2)},${f(y2)}Q${f(mx - nx)},${f(my - ny)} ${f(x1)},${f(y1)}Z`; };
  const MS = (fill, o) => Object.assign({ fill: fill || '#b5413b', stroke: 'rgba(60,12,12,0.65)', sw: 0.8, op: 0.95 }, o || {});
  pair('external-oblique', 'M214,500 L266,506 L270,700 L262,766 L236,770 L214,716 C204,640 204,560 214,500Z', MS('#a83a35'));
  pair('rectus-abdominis', 'M268,502 L298,500 L298,862 L284,866 L272,700Z', MS('#c4504a'));
  pair('serratus', 'M212,424 L238,428 L246,474 L228,494 L210,466Z', MS('#c4504a'));
  pair('pectoralis', 'M291,350 C270,336 236,340 214,352 C208,380 216,408 238,424 C264,430 286,420 292,404Z', MS('#b5413b'));
  pair('trapezius', 'M282,226 L270,222 L184,320 L206,332 L278,264Z', MS('#a83a35'));
  pair('deltoid', 'M152,330 C150,300 190,292 214,312 C220,336 206,372 190,398 C168,386 154,360 152,330Z', MS('#c4504a'));
  pair('biceps', spin(164, 372, 152, 548, 30), MS('#b5413b'));
  pair('brachioradialis', spin(138, 572, 125, 712, 17), MS('#c4504a'));
  pair('forearm-flexors', spin(152, 576, 142, 742, 24), MS('#a83a35'));
  pair('masseter', spin(255, 152, 262, 196, 17), MS('#c4504a'));
  pair('orbicularis-oculi', ell(268, 119, 21, 17) + ell(268, 119, 13, 10), MS('#c4504a', { evenodd: true }));
  add('orbicularis-oris', ell(300, 187, 24, 11) + ell(300, 187, 13, 5), MS('#c4504a', { evenodd: true }));
  pair('scm', cap(268, 194, 292, 338, 9), MS('#b5413b'));
  pair('vastus-lateralis', spin(218, 892, 236, 1112, 28), MS('#a83a35'));
  pair('rectus-femoris', spin(238, 884, 250, 1100, 34), MS('#c4504a'));
  pair('vastus-medialis', spin(259, 960, 264, 1128, 26), MS('#b5413b'));
  pair('adductors', spin(272, 880, 266, 1034, 32), MS('#a83a35'));
  pair('sartorius', spin(214, 846, 262, 1112, 13), MS('#d65a52'));
  pair('tibialis-anterior', spin(238, 1172, 236, 1346, 20), MS('#c4504a'));
  pair('gastrocnemius', spin(266, 1180, 260, 1292, 22) + spin(223, 1176, 221, 1292, 20), MS('#a83a35'));

  /* ---------- SKIN, HAIR, NAILS ---------- */
  add('scalp-hair', 'M232,100 C228,44 262,24 300,24 C338,24 372,44 368,100 C360,80 340,66 300,64 C260,66 240,80 232,100Z', { fill: '#4a3426', stroke: 'rgba(0,0,0,0.5)', sw: 1 });
  const NAIL = { fill: '#f3dccd', stroke: 'rgba(90,60,40,0.8)', sw: 0.6 };
  pair('fingernails', ell(79, 889, 3.6, 4.6) + ell(111, 933, 3.1, 4) + ell(133, 947, 3.3, 4.2) + ell(155, 937, 3.1, 4) + ell(176, 909, 2.9, 3.8), NAIL);
  pair('toenails', ell(269, 1503, 5, 3.6) + ell(254, 1503, 3.4, 2.6) + ell(240, 1501, 3.4, 2.6) + ell(226, 1497, 3.4, 2.6) + ell(209, 1491, 3.2, 2.5), NAIL);
  // magnified slice of skin (inset)
  gDecoSkin.appendChild(mk('rect', { x: 14, y: 134, width: 176, height: 112, rx: 8, fill: 'rgba(255,255,255,0.03)', stroke: 'rgba(255,255,255,0.18)', 'stroke-dasharray': '4 3' }));
  mk('text', { x: 102, y: 148, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#9aa6b8', 'font-family': 'IBM Plex Mono, monospace' }, gDecoSkin).textContent = 'Skin cross-section (magnified)';
  add('epidermis', rr(102, 175, 156, 10, 3), { fill: '#e8b894', stroke: '#9c6f4f' });
  add('dermis', rr(102, 197, 156, 34, 3), { fill: '#d99a7a', stroke: '#9c6f4f' });
  add('hypodermis', rr(102, 226, 156, 24, 3), { fill: '#f2dc9a', stroke: '#a38a43' });
  add('hair', cap(60, 154, 60, 204, 3.2) + circ(60, 208, 6), { fill: '#4a3426', stroke: 'rgba(0,0,0,0.5)' });
  add('sebaceous-gland', ell(75, 196, 6, 4.5), { fill: '#f1e07a', stroke: '#8a7a2a' });
  add('sweat-gland', 'M130,172 L130,204 C120,204 120,216 130,216 C140,216 140,206 132,206', { line: true, stroke: '#5aa9d6', w: 3.2 });
  add('touch-receptor', ell(100, 189, 4.5, 3.2), { fill: '#f7d04a', stroke: '#8a6d12' });

  /* ---------- labels for the big regions ---------- */
  [['Rib cage', 442, 447, 436, 440, 372, 440], ['Pelvis', 442, 807, 436, 800, 366, 800]].forEach(([t, x, y, lx1, ly1, lx2, ly2]) => {
    mk('line', { x1: lx1, y1: ly1, x2: lx2, y2: ly2, stroke: '#45e8d6', 'stroke-width': 1.4 }, gLabels);
    mk('circle', { cx: lx2, cy: ly2, r: 3.4, fill: '#45e8d6' }, gLabels);
    mk('text', { x, y, 'text-anchor': 'start', 'font-size': 20, fill: '#c8d2e0', 'font-family': 'IBM Plex Mono, monospace' }, gLabels).textContent = t;
  });

  // sanity: every datum has a shape
  Object.keys(info).forEach(id => { if (!parts[id]) console.warn('no shape for', id); });

  /* ---------- UI ---------- */
  const $ = id => document.getElementById(id);
  const stage = $('anat-stage'), panel = $('anat-info'), tip = $('anat-tip'), listEl = $('anat-list'), searchEl = $('anat-search');
  let mode = 'skeletal', showSkel = true, hideRibs = false, pinned = null, hovered = null;
  const sysOn = {}; ANATOMY_MODES.filter(m => m.id !== 'all').forEach(m => sysOn[m.id] = !(m.id === 'muscular' || m.id === 'integumentary'));   // muscles and skin cover the rest, so they start off
  const modeOf = id => ANATOMY_MODES.find(m => m.id === id);
  let view = '2d';   // '2d' = the diagram, '3d' = the real 3D model
  const reg = () => (view === '3d' ? ANAT3D.parts : parts);
  function highlight(id, cls, on) { if (!id) return; if (view === '3d') { ANAT3D.highlight(id, cls, on); return; } const p = parts[id]; if (p) p.el.classList.toggle(cls, on); }

  function visibility(p) {
    if (p.rib && hideRibs) return 0;
    if (view === '3d' && mode === 'all' && p.region === 'Smaller vessels') return 0;   // hundreds of tiny vessels: kept to the Circulatory view so the combined view stays smooth
    if (mode === 'all') return p.systems.some(s => sysOn[s]) ? 1 : 0;
    if (p.systems.includes(mode)) return 1;
    if (p.kind === 'bone' && showSkel && mode !== 'integumentary') return 0.5;   // ghost
    return 0;
  }
  function run3D() {
    const box = $('anat-loading');
    ANAT3D.refresh(visibility, { mode }, msg => { box.hidden = false; box.textContent = msg; })
      .then(() => { box.hidden = true; })
      .catch(err => { box.hidden = false; box.textContent = '3D view problem: ' + err.message; });
  }
  function applyMode() {
    if (view === '3d') run3D(); else Object.keys(parts).forEach(id => {
      const p = parts[id], v = visibility(p);
      if (p.special) { p.el.style.display = ''; p.el.classList.toggle('skin-on', v === 1); return; }   // the body outline is always drawn; it only becomes 'the skin' in skin mode
      p.el.style.display = v ? '' : 'none';
      p.el.classList.toggle('ghost', v === 0.5);
    });
    gDeco.querySelectorAll('.rib-deco').forEach(e => { e.style.display = hideRibs ? 'none' : ''; });
    const boneVis = mode === 'skeletal' || (mode === 'all' && sysOn.skeletal);
    gDeco.style.display = (boneVis || (showSkel && mode !== 'all' && mode !== 'integumentary')) ? '' : 'none';
    gLabels.style.display = boneVis ? '' : 'none';
    gDecoSkin.style.display = visibility(parts.skin) === 1 ? '' : 'none';
    document.querySelectorAll('#anat-modes .week-tab').forEach(b => { const on = b.dataset.mode === mode; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    $('anat-blurb').textContent = modeOf(mode).blurb;
    $('anat-skel-toggle').hidden = (mode === 'skeletal' || mode === 'all' || mode === 'integumentary');
    $('anat-rib-toggle').hidden = !(mode === 'skeletal' || mode === 'all');
    $('anat-sys-toggles').hidden = mode !== 'all';
    buildList(); renderZoomChips(); select(null, true); showInfo();
  }

  function infoHTML(p) {
    const sysNames = p.systems.map(s => modeOf(s).label).join(' + ');
    let extra = '';
    if (p.kind === 'bone') extra = p.group.startsWith('Extra') ? `<p class="fossil-meta"><strong>Part of:</strong> ${p.group}</p>` : `<p class="fossil-meta"><strong>Part of:</strong> ${p.group} (${p.group.startsWith('Axial') ? 80 : 126} of the 206 bones)</p>`;
    if (view === '3d' && p.neutral) extra += `<p class="fossil-meta"><strong>Note:</strong> This 3D shape is a simple stand-in tube drawn for this site, so it looks the same for everyone.</p>`;
    if (view === '3d' && p.simplified) extra += `<p class="fossil-meta"><strong>Note:</strong> This 3D shape is a simplified stand-in drawn for this site. The 3D dataset does not include this part's surface.</p>`;
    if (view === '3d' && p.missing3d) extra += `<p class="fossil-meta"><strong>Not in the 3D model.</strong> The 3D dataset has no mesh for this part.</p>`;
    const rep = window.LLL_ANAT_REPORT_HTML ? `<details class="anat-rep"${pinned === p.id ? ' open' : ''}><summary>Detailed anatomical part report</summary>${window.LLL_ANAT_REPORT_HTML(p.name, sysNames, p.region, p.text, 'h4')}</details>` : '';
    return `<span class="case-tag">${sysNames} · ${p.region}</span><h3>${p.name}</h3><p class="teaser">${p.text}</p>${extra}${rep}`;
  }
  function showInfo() {
    const R = reg(), p = pinned ? R[pinned] : hovered ? R[hovered] : null;
    if (!p) {
      const vis = Object.keys(R).filter(id => visibility(R[id]) === 1).length;
      panel.innerHTML = `<span class="case-tag">${modeOf(mode).label}</span><h3>${modeOf(mode).label} system</h3><p class="teaser">${modeOf(mode).blurb}</p><p class="fossil-meta">${mode === 'skeletal' ? '<strong>206 bones:</strong> 80 in the axial skeleton (skull, ear bones, hyoid, spine, ribs, sternum) and 126 in the appendicular skeleton (shoulders, arms, hips, legs).' : vis + ' parts to explore.'}</p><p class="fossil-meta">Hover over a part, or tap it, to find out what it is. Use the zoom buttons for small parts like the hands, feet, and ear bones.</p>`;
      return;
    }
    panel.innerHTML = (pinned ? `<button type="button" class="panel-unpin" id="anat-unpin">📌 Pinned — click here or press Esc to release</button>` : '') + infoHTML(p);
    const u = $('anat-unpin'); if (u) u.addEventListener('click', () => select(null));
    const t2 = panel.querySelector('[data-act="to2d"]'); if (t2) t2.addEventListener('click', () => { const id = t2.dataset.id; setView('2d').then(() => { select(id); if (parts[id]) zoomToPart(id); }); });
  }
  function select(id, silent) {
    highlight(pinned, 'sel', false);
    pinned = id;
    highlight(id, 'sel', true);
    listEl.querySelectorAll('.anat-item').forEach(b => b.classList.toggle('on', b.dataset.id === id));
    if (!silent) showInfo();
  }
  function setHover(id) {
    highlight(hovered, 'hl', false);
    hovered = id; highlight(id, 'hl', true);
    showInfo();
  }

  svg.addEventListener('pointerover', ev => { const t = ev.target.closest('.part'); if (t && !t.classList.contains('ghost')) setHover(t.dataset.id); });
  svg.addEventListener('pointerout', ev => { const t = ev.target.closest('.part'); if (t) { tip.hidden = true; setHover(null); } });
  svg.addEventListener('pointermove', ev => {
    const t = ev.target.closest('.part');
    if (!t || t.classList.contains('ghost') || ev.pointerType === 'touch') { tip.hidden = true; return; }
    const r = stage.getBoundingClientRect();
    tip.textContent = parts[t.dataset.id].name; tip.hidden = false;
    tip.style.left = Math.min(ev.clientX - r.left + 14, r.width - tip.offsetWidth - 6) + 'px'; tip.style.top = (ev.clientY - r.top + 16) + 'px';
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') select(null); });

  /* ---------- zoom and pan ---------- */
  let vb = { x: 0, y: 0, w: W, h: H }, anim = null;
  const aspect = () => (svg.clientWidth || 440) / (svg.clientHeight || 760);
  function setVB(v) { vb = v; svg.setAttribute('viewBox', `${f(v.x)} ${f(v.y)} ${f(v.w)} ${f(v.h)}`); }
  function viewFor(cx, cy, h) { h = Math.max(50, Math.min(H, h)); const w = h * aspect(); return { x: cx - w / 2, y: cy - h / 2, w, h }; }
  function zoomTo(cx, cy, h, instant) {
    const to = viewFor(cx, cy, h), from = vb; if (anim) cancelAnimationFrame(anim);
    if (instant) { setVB(to); return; }
    const t0 = performance.now(), dur = 420;
    (function step(now) { const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setVB({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e });
      if (k < 1) anim = requestAnimationFrame(step); else anim = null; })(performance.now());
  }
  const center = () => ({ x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 });
  function zoomBy(k, px, py) {   // zoom keeping the point (px,py) fixed
    const h = Math.max(50, Math.min(H, vb.h / k)), w = h * aspect(), fx = (px - vb.x) / vb.w, fy = (py - vb.y) / vb.h;
    setVB({ x: px - fx * w, y: py - fy * h, w, h });
  }
  function toSvg(cx, cy) { const p = svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  svg.addEventListener('wheel', ev => { ev.preventDefault(); const p = toSvg(ev.clientX, ev.clientY); zoomBy(ev.deltaY < 0 ? 1.18 : 1 / 1.18, p.x, p.y); }, { passive: false });
  const ptrs = new Map(); let drag = null, moved = 0, pinch0 = 0;
  svg.addEventListener('pointerdown', ev => {
    ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); moved = 0;
    if (ptrs.size === 1) drag = { x: ev.clientX, y: ev.clientY, vx: vb.x, vy: vb.y };
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); drag = null; }
  });
  svg.addEventListener('pointermove', ev => {
    if (!ptrs.has(ev.pointerId)) return; ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) { const p = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2); zoomBy(d / pinch0, p.x, p.y); } pinch0 = d; moved = 99; return; }
    if (drag) { const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); if (moved > 5) { const s = vb.w / svg.clientWidth; setVB({ x: drag.vx - dx * s, y: drag.vy - dy * s, w: vb.w, h: vb.h }); } }
  });
  const endPtr = ev => { ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch0 = 0; if (ptrs.size === 0) drag = null; };
  svg.addEventListener('pointerup', endPtr); svg.addEventListener('pointercancel', endPtr); svg.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') endPtr(ev); });
  svg.addEventListener('click', ev => {
    if (moved > 5) return;
    const t = ev.target.closest('.part');
    if (t && !t.classList.contains('ghost')) select(pinned === t.dataset.id ? null : t.dataset.id);
    else select(null);
  });
  $('anat-zin').addEventListener('click', () => { if (view === '3d') { ANAT3D.zoomBy(1.5); return; } const c = center(); zoomBy(1.5, c.x, c.y); });
  $('anat-zout').addEventListener('click', () => { if (view === '3d') { ANAT3D.zoomBy(1 / 1.5); return; } const c = center(); zoomBy(1 / 1.5, c.x, c.y); });
  $('anat-zreset').addEventListener('click', () => { if (view === '3d') { ANAT3D.goto(ANAT3D.presets[0]); return; } zoomTo(300, H / 2, H); });

  const ZOOMS = [
    { label: 'Whole body', c: [300, H / 2, H], m: 'all' },
    { label: 'Head and neck', c: [300, 190, 300], m: 'all' },
    { label: 'Chest', c: [300, 450, 340], m: 'all' },
    { label: 'Belly and pelvis', c: [300, 720, 340], m: 'all' },
    { label: 'Skull', c: [300, 128, 270], m: 'bones' },
    { label: 'Ear bones (right)', c: [102, 76, 120], m: 'bones' },
    { label: 'Ear bones (left)', c: [498, 76, 120], m: 'bones' },
    { label: 'Skull from below', c: [490, 190, 130], m: 'bones' },
    { label: 'Rib cage and spine', c: [300, 470, 440], m: 'bones' },
    { label: 'Pelvis', c: [300, 800, 440], m: 'bones' },
    { label: 'Skin close-up', c: [102, 192, 130], m: 'skin' },
    { label: 'Right hand', c: [126, 868, 250], m: 'bones' },
    { label: 'Left hand', c: [474, 868, 250], m: 'bones' },
    { label: 'Right foot', c: [240, 1440, 230], m: 'bones' },
    { label: 'Left foot', c: [360, 1440, 230], m: 'bones' }
  ];
  function renderZoomChips() {
    if (view === '3d') { $('anat-zooms').innerHTML = ANAT3D.presets.map((z, i) => `<button type="button" class="anat-chip" data-z3="${i}">${z.label}</button>`).join(''); return; }
    const showBones = mode === 'skeletal' || mode === 'all';
    const showSkin = mode === 'integumentary' || (mode === 'all' && sysOn.integumentary);
    $('anat-zooms').innerHTML = ZOOMS.filter(z => z.m === 'all' || (z.m === 'bones' && showBones) || (z.m === 'skin' && showSkin)).map((z, i) => `<button type="button" class="anat-chip" data-z="${ZOOMS.indexOf(z)}">${z.label}</button>`).join('');
  }
  $('anat-zooms').addEventListener('click', ev => { const b3 = ev.target.closest('[data-z3]'); if (b3) { ANAT3D.goto(ANAT3D.presets[+b3.dataset.z3]); return; } const b = ev.target.closest('[data-z]'); if (b) { const z = ZOOMS[+b.dataset.z]; zoomTo(z.c[0], z.c[1], z.c[2]); } });

  function zoomToPart(id) {
    if (view === '3d') { ANAT3D.focus(id); return; }
    const p = parts[id]; if (p.special) { zoomTo(300, H / 2, H); return; }
    const bb = p.el.getBBox(); let cx = bb.x + bb.width / 2; const cy = bb.y + bb.height / 2;
    if (p.axis != null) cx = 2 * p.axis - cx;
    zoomTo(cx, cy, Math.max(90, Math.min(400, Math.max(bb.height, bb.width) * 3.2)));
  }

  /* ---------- list of parts ---------- */
  function buildList() {
    const q = (searchEl.value || '').trim().lllFold();
    const R = reg(), ids = Object.keys(R).filter(id => visibility(R[id]) === 1 && (!q || (R[id].name + ' ' + R[id].region).lllFold().includes(q)));
    const groups = {}; ids.forEach(id => { (groups[R[id].region] = groups[R[id].region] || []).push(id); });
    listEl.innerHTML = Object.keys(groups).map(r => `<h4 class="anat-group">${r} <span>${groups[r].length}</span></h4><div class="anat-items">${groups[r].map(id => `<button type="button" class="anat-item${id === pinned ? ' on' : ''}${view === '3d' && R[id].missing3d ? ' na' : ''}" data-id="${id}"${view === '3d' && R[id].missing3d ? ' title="Not in the 3D model: open it in the 2D diagram"' : ''}>${R[id].name}</button>`).join('')}</div>`).join('') || '<p class="sport-dim">No parts match.</p>';
    $('anat-count').textContent = mode === 'skeletal' && !q && view === '2d' ? '206 bones' : ids.length + (ids.length === 1 ? ' part' : ' parts');
  }
  listEl.addEventListener('click', ev => { const b = ev.target.closest('.anat-item'); if (!b) return; select(b.dataset.id); zoomToPart(b.dataset.id); });
  listEl.addEventListener('pointerover', ev => { const b = ev.target.closest('.anat-item'); if (b) setHover(b.dataset.id); });
  listEl.addEventListener('pointerout', ev => { if (ev.target.closest('.anat-item')) setHover(null); });
  searchEl.addEventListener('input', buildList);

  /* ---------- mode buttons and toggles ---------- */
  $('anat-modes').innerHTML = ANATOMY_MODES.map(m => `<button type="button" class="week-tab" role="tab" data-mode="${m.id}">${m.icon} ${m.label}</button>`).join('');
  $('anat-modes').addEventListener('click', ev => { const b = ev.target.closest('.week-tab'); if (!b) return; mode = b.dataset.mode; try { history.replaceState(null, '', '#' + mode); } catch (e) { /* ignore */ } applyMode(); });
  window.addEventListener('hashchange', () => { const m = location.hash.replace('#', ''); if (modeOf(m)) { mode = m; applyMode(); } });
  $('anat-skel-toggle').querySelector('input').addEventListener('change', ev => { showSkel = ev.target.checked; applyMode(); });
  $('anat-rib-toggle').querySelector('input').addEventListener('change', ev => { hideRibs = ev.target.checked; applyMode(); });
  $('anat-sys-toggles').innerHTML = ANATOMY_MODES.filter(m => m.id !== 'all').map(m => `<label class="map-toggle"><input type="checkbox" data-sys="${m.id}"${sysOn[m.id] ? ' checked' : ''}> ${m.icon} ${m.label}</label>`).join('');
  $('anat-sys-toggles').addEventListener('change', ev => { const c = ev.target.closest('[data-sys]'); if (c) { sysOn[c.dataset.sys] = c.checked; applyMode(); } });

  async function setView(v) {
    if (v === view) return;
    const box = $('anat-loading');
    if (v === '3d') {
      if (typeof ANAT3D === 'undefined') return;
      box.hidden = false; box.textContent = 'Loading the 3D view…';
      try { await ANAT3D.load(m => { box.textContent = m; }); }
      catch (err) { box.hidden = true; svg.style.display = ''; $('anat-credit3d').hidden = true; return; }   // T25: silent fallback when WebGL is missing
      ANAT3D.bind({ hover: id => setHover(id), select: id => select(id && pinned === id ? null : id) });
      view = '3d'; svg.style.display = 'none'; ANAT3D.activate();
    } else { view = '2d'; ANAT3D.deactivate(); svg.style.display = ''; box.hidden = true; }
    hovered = null; pinned = null;
    showSkel = (view === '2d'); $('anat-skel-toggle').querySelector('input').checked = showSkel;   // in 3D the faint skeleton starts off, to keep it light on phones
    document.querySelectorAll('#anat-view .pt-mode-btn').forEach(b => { const on = b.dataset.view === view; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    $('anat-credit3d').hidden = view !== '3d';
    $('anat-hint').textContent = view === '3d' ? 'Drag to turn the body, scroll or pinch to zoom, right-click and drag to move it, and click to pin a part.' : 'Scroll or pinch to zoom, drag to move around, click or tap to pin a part.';
    applyMode();
  }
  $('anat-view').addEventListener('click', ev => { const b = ev.target.closest('[data-view]'); if (b) setView(b.dataset.view); });

  const start = location.hash.replace('#', ''); if (modeOf(start)) mode = start;
  applyMode(); zoomTo(300, H / 2, H, true);
  // T25: the 3D body is the only view; the SVG stays only as a silent fallback without WebGL
  window.addEventListener('load', () => { if (typeof ANAT3D === 'undefined') { svg.style.display = ''; $('anat-credit3d').hidden = true; } else setView('3d'); });
  window.addEventListener('resize', () => { const c = center(); setVB(viewFor(c.x, c.y, vb.h)); });
  window.anatomyDebug = { setView, get view() { return view; }, parts, get mode() { return mode; }, get pinned() { return pinned; }, get vb() { return vb; }, get animating() { return !!anim; }, setMode: m => { mode = m; applyMode(); }, zoomTo, select, setHover, visibility };
})();
