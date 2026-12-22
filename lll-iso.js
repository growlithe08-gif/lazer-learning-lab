/* Shared 2.5D drawing helpers (ground shadows, shaded walls with a side face, layered trees) so Airport, Campus Walk and the Zoo share the Floating Island look. */
(function () {
  'use strict';
  function shade(hex, k) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex; var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  function shadow(c, x, y, rx, ry, a) {
    var g = c.createRadialGradient(x, y, 1, x, y, rx); g.addColorStop(0, 'rgba(0,0,0,' + (a == null ? .38 : a) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.translate(0, y); c.scale(1, ry / rx); c.translate(0, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, 7); c.fill(); c.restore();
  }
  /* box: front wall (x,y,w,h) with a lit right-hand side face of depth d and a slanted roof slab */
  function box(c, x, y, w, h, d, col, roof) {
    shadow(c, x + w / 2 + d * .5, y + h + 3, w / 2 + d + 10, 11, .4);
    var wg = c.createLinearGradient(0, y, 0, y + h); wg.addColorStop(0, shade(col, .12)); wg.addColorStop(1, shade(col, -.35));
    c.fillStyle = wg; c.fillRect(x, y, w, h);
    c.fillStyle = shade(col, -.5); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + d, y - d * .55); c.lineTo(x + w + d, y + h - d * .55); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    var rc = roof || shade(col, .3);
    c.fillStyle = rc; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + d * .6, y - d * .75); c.lineTo(x + w + d + 4, y - d * .75); c.lineTo(x + w + 4, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x - 4, y - 2, w + 8, 2);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y, w, 5);
  }
  function tree(c, x, y, r, t, pal) {
    pal = pal || ['#1f6b43', '#2e8b57', '#49c786'];
    shadow(c, x + r * .5, y + 3, r * 1.2, r * .38, .4);
    c.fillStyle = '#4a3320'; c.fillRect(x - r * .13, y - r * .9, r * .26, r * .95);
    var sw = t ? Math.sin(t * 1.2 + x) * r * .04 : 0;
    [[0, -r * 1.35, r * 1.0, 0], [-r * .38, -r * 1.05, r * .78, 1], [r * .38, -r * 1.0, r * .74, 1], [sw, -r * 1.65, r * .72, 2]].forEach(function (b, i) {
      c.fillStyle = pal[b[3]]; c.beginPath(); c.arc(x + b[0] + sw, y + b[1], b[2], 0, 7); c.fill();
    });
    c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.arc(x - r * .3 + sw, y - r * 1.75, r * .3, 0, 7); c.fill();
  }
  /* orb: a flat-shaded sphere in the Floating Island style: dark base, lit crescent, rim outline, optional bands, ring (Saturn-style) and land patches (Earth-style) */
  function orb(c, x, y, r, col, o) {
    o = o || {};
    if (o.ring) { c.save(); c.strokeStyle = o.ring; c.lineWidth = Math.max(2, r * .22); c.beginPath(); c.ellipse(x, y, r * 1.9, r * .55, -.25, Math.PI, 0); c.stroke(); c.restore(); }
    c.fillStyle = shade(col, -.38); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    c.fillStyle = col; c.beginPath(); c.arc(x - r * .22, y - r * .22, r * .95, 0, 7); c.fill();
    if (o.bands) { c.fillStyle = 'rgba(80,50,30,.22)'; [-.45, -.05, .38].forEach(function (k) { c.fillRect(x - r, y + r * k - r * .09, r * 2, r * .18); }); }
    if (o.land) { c.fillStyle = o.land; [[-.3, -.2, .42], [.28, .22, .34], [-.05, .52, .22]].forEach(function (p) { c.beginPath(); c.arc(x + p[0] * r, y + p[1] * r, p[2] * r, 0, 7); c.fill(); }); c.fillStyle = 'rgba(8,12,40,.34)'; c.beginPath(); c.arc(x + r * .55, y + r * .5, r * 1.05, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.arc(x - r * .4, y - r * .42, r * .24, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = shade(col, -.62); c.lineWidth = 1; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
    if (o.ring) { c.save(); c.strokeStyle = o.ring; c.lineWidth = Math.max(2, r * .22); c.beginPath(); c.ellipse(x, y, r * 1.9, r * .55, -.25, 0, Math.PI); c.stroke(); c.restore(); }
  }
  /* sat: a small satellite in the same finish: lit box body, two solar-panel wings with cell lines */
  function sat(c, x, y, s) {
    s = s || 1; var w = 16 * s, h = 10 * s;
    [[-1, x - 10 * s - 14 * s], [1, x + 10 * s]].forEach(function (p) {
      c.fillStyle = '#2f5fc4'; c.fillRect(p[1], y - 5 * s, 14 * s, 8 * s); c.fillStyle = '#6f9cf0'; c.fillRect(p[1], y - 5 * s, 14 * s, 1.5 * s);
      c.strokeStyle = 'rgba(11,16,33,.55)'; c.lineWidth = 1; for (var k = 1; k < 4; k++) { c.beginPath(); c.moveTo(p[1] + k * 3.5 * s, y - 5 * s); c.lineTo(p[1] + k * 3.5 * s, y + 3 * s); c.stroke(); }
      c.strokeStyle = shade('#2f5fc4', -.55); c.strokeRect(p[1], y - 5 * s, 14 * s, 8 * s);
    });
    box(c, x - w / 2, y - h / 2 - 2 * s, w, h, 6 * s, '#cfd5e6', '#f2f5ff');
  }
  window.LLL_ISO = { shade: shade, shadow: shadow, box: box, tree: tree, orb: orb, sat: sat };
})();
