/* Observatory additions for milky-way.html: isometric observatory sprite (matches the Cosmos building on the Floating Island map),
   brightest-star table and a Messier selection with a type filter. Only long-established catalogue facts are used. */
(function () {
  'use strict';
  var main = document.querySelector('main'); if (!main || document.getElementById('lll-observatory')) return;
  var css = document.createElement('style');
  css.textContent = '#lll-observatory{max-width:1100px;margin:26px auto;padding:0 18px;color:#e9edf8}#lll-observatory h2{font-family:Georgia,serif;color:#79dcf7;margin:.2em 0 .4em}' +
    '.obs-hero{display:flex;gap:22px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,#143858,#141A2E);border:1px solid #79dcf7;border-top:4px solid #79dcf7;border-radius:14px;padding:16px}' +
    '.obs-hero canvas{width:240px;height:190px;max-width:100%;flex:none}.obs-hero>div{flex:1;min-width:220px}.obs-hero p{margin:0;line-height:1.55}' +
    '.obs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;margin-top:10px}.obs-card{background:#141A2E;border:1px solid #2b3a5c;border-radius:10px;padding:10px 12px}' +
    '.obs-card b{color:#D4AF37}.obs-card small{display:block;opacity:.8}.obs-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.obs-bar button{background:#141A2E;color:#e9edf8;border:1px solid #2b3a5c;border-radius:999px;padding:6px 12px;cursor:pointer}' +
    '.obs-bar button[aria-pressed=true]{background:#79dcf7;color:#0B1021;border-color:#79dcf7}.obs-table{width:100%;border-collapse:collapse;margin-top:8px}.obs-table th,.obs-table td{padding:7px 9px;border-bottom:1px solid #2b3a5c;text-align:left}.obs-table th{color:#D4AF37;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase}' +
    '@media(max-width:640px){.obs-table{font-size:.85rem}.obs-hero canvas{width:100%}}';
  document.head.appendChild(css);
  var STARS = [['Sirius', 'Canis Major', '−1.46'], ['Canopus', 'Carina', '−0.74'], ['Rigil Kentaurus (Alpha Centauri)', 'Centaurus', '−0.27 (combined)'], ['Arcturus', 'Boötes', '−0.05'], ['Vega', 'Lyra', '0.03'], ['Capella', 'Auriga', '0.08'], ['Rigel', 'Orion', '0.13'], ['Procyon', 'Canis Minor', '0.34'], ['Achernar', 'Eridanus', '0.46'], ['Betelgeuse', 'Orion', 'variable (about 0.4 to 1.6)']];
  var MES = [['M1', 'Crab Nebula', 'Taurus', 'Nebula'], ['M3', 'Globular cluster M3', 'Canes Venatici', 'Cluster'], ['M8', 'Lagoon Nebula', 'Sagittarius', 'Nebula'], ['M13', 'Hercules Cluster', 'Hercules', 'Cluster'], ['M20', 'Trifid Nebula', 'Sagittarius', 'Nebula'], ['M22', 'Sagittarius Cluster', 'Sagittarius', 'Cluster'], ['M27', 'Dumbbell Nebula', 'Vulpecula', 'Nebula'], ['M31', 'Andromeda Galaxy', 'Andromeda', 'Galaxy'], ['M33', 'Triangulum Galaxy', 'Triangulum', 'Galaxy'], ['M42', 'Orion Nebula', 'Orion', 'Nebula'], ['M44', 'Beehive Cluster', 'Cancer', 'Cluster'], ['M45', 'Pleiades', 'Taurus', 'Cluster'], ['M51', 'Whirlpool Galaxy', 'Canes Venatici', 'Galaxy'], ['M57', 'Ring Nebula', 'Lyra', 'Nebula'], ['M81', 'Bode’s Galaxy', 'Ursa Major', 'Galaxy'], ['M87', 'Virgo A', 'Virgo', 'Galaxy'], ['M97', 'Owl Nebula', 'Ursa Major', 'Nebula'], ['M101', 'Pinwheel Galaxy', 'Ursa Major', 'Galaxy'], ['M104', 'Sombrero Galaxy', 'Virgo', 'Galaxy']];
  var sec = document.createElement('section'); sec.id = 'lll-observatory'; sec.setAttribute('aria-label', 'Observatory');
  sec.innerHTML = '<div class="obs-hero"><canvas id="obs-cv" width="480" height="380" role="img" aria-label="Isometric observatory with a domed roof and a telescope pointing at the sky"></canvas><div><h2>The Observatory</h2><p>This room is deep sky: the galaxy above, then the telescope below with all 88 official constellations, the brightest stars, and a selection of Messier objects. Each constellation card links to its myths in <a href="mythology.html">the Mythology room</a>. Earth and the Solar System have their own rooms: <a href="astral.html">Astral Earth</a> and <a href="solar-system.html">The Solar System</a>.</p></div></div>' +
    '<h2>Ten brightest stars in our night sky</h2><table class="obs-table"><thead><tr><th>Star</th><th>Constellation</th><th>Apparent magnitude</th></tr></thead><tbody>' + STARS.map(function (s) { return '<tr><td>' + s[0] + '</td><td>' + s[1] + '</td><td>' + s[2] + '</td></tr>'; }).join('') + '</tbody></table><p><small>Lower magnitude means brighter. Rankings of close pairs and variable stars differ between catalogues.</small></p>' +
    '<h2>Messier deep-sky objects</h2><div class="obs-bar" id="obs-f" role="group" aria-label="Filter by object type"></div><div class="obs-grid" id="obs-g"></div><p><small>A selection of the 110 objects in Charles Messier’s catalogue.</small></p>';
  var tel = document.getElementById('station-telescope') || document.getElementById('stage');
  (tel && tel.parentNode === main ? tel.nextSibling ? main.insertBefore(sec, tel.nextSibling) : main.appendChild(sec) : main.appendChild(sec));
  var types = ['All', 'Galaxy', 'Nebula', 'Cluster'], cur = 'All', bar = document.getElementById('obs-f'), grid = document.getElementById('obs-g');
  function render() { grid.innerHTML = MES.filter(function (m) { return cur === 'All' || m[3] === cur; }).map(function (m) { return '<div class="obs-card"><b>' + m[0] + '</b> ' + m[1] + '<small>' + m[3] + ' · ' + m[2] + '</small></div>'; }).join(''); bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === cur)); }); }
  types.forEach(function (t) { var b = document.createElement('button'); b.textContent = t; b.type = 'button'; b.onclick = function () { cur = t; render(); }; bar.appendChild(b); });
  render();
  /* animated isometric observatory: galactic band, twinkling star clusters, bevelled walls, ribbed copper dome with a turning slit and a telescope */
  var cv = document.getElementById('obs-cv'), c = cv.getContext('2d'), RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, vis = true;
  function poly(p, col) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function sh(h, f) { var n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function k(v) { return Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)); } return 'rgb(' + k(r) + ',' + k(g) + ',' + k(b) + ')'; }
  var SD = []; for (var si = 0; si < 230; si++) SD.push({ x: (si * 97 + (si * si) % 31) % 480, y: (si * 53 + (si * 7) % 19) % 235, r: (si % 4) * .35 + .5, p: si * .9 });
  var CL = [[92, 58, 22], [388, 104, 17], [300, 36, 13]];
  function frame(now) {
    var t = RM ? 1.2 : now / 1000;
    var sk = c.createLinearGradient(0, 0, 0, 380); sk.addColorStop(0, '#04071a'); sk.addColorStop(.6, '#101c46'); sk.addColorStop(1, '#1d2f66'); c.fillStyle = sk; c.fillRect(0, 0, 480, 380);
    // Milky Way band with dust lanes
    c.save(); c.translate(240, 100); c.rotate(-.42);
    for (var b = 0; b < 5; b++) { var g = c.createRadialGradient(0, 0, 4, 0, 0, 300 - b * 28); g.addColorStop(0, 'rgba(255,238,205,' + (.2 + b * .05) + ')'); g.addColorStop(.5, 'rgba(160,185,255,' + (.07 + b * .015) + ')'); g.addColorStop(1, 'rgba(120,150,255,0)'); c.save(); c.scale(1, .17 - b * .016); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 300 - b * 28, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(6,8,22,.5)'; c.save(); c.scale(1, .045); c.beginPath(); c.arc(-30, -80, 220, 0, 7); c.fill(); c.restore(); c.restore();
    SD.forEach(function (st) { c.globalAlpha = .35 + .6 * (RM ? .5 : (.5 + .5 * Math.sin(t * 1.6 + st.p))); c.fillStyle = st.p % 5 < 1 ? '#bfe0ff' : st.p % 7 < 1 ? '#ffe2b0' : '#fff'; c.beginPath(); c.arc(st.x, st.y, st.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    CL.forEach(function (k, i) { var gl = c.createRadialGradient(k[0], k[1], 0, k[0], k[1], k[2] * 2.2); gl.addColorStop(0, 'rgba(190,220,255,' + (.55 + (RM ? 0 : .2 * Math.sin(t * 2 + i))) + ')'); gl.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(k[0], k[1], k[2] * 2.2, 0, 7); c.fill(); for (var q = 0; q < 7; q++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(k[0] + Math.cos(q * 2.4 + i) * k[2] * .6, k[1] + Math.sin(q * 2.4 + i) * k[2] * .45, 1.6, 0, 7); c.fill(); } });
    if (!RM) { var sp = (t * .22) % 1; if (sp < .12) { c.strokeStyle = 'rgba(255,255,255,' + (1 - sp / .12) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(60 + sp * 900, 20 + sp * 380); c.lineTo(60 + sp * 900 - 40, 20 + sp * 380 - 18); c.stroke(); } }
    // hill and ground shadow
    c.fillStyle = '#0a1230'; c.beginPath(); c.moveTo(0, 330); c.quadraticCurveTo(120, 290, 240, 318); c.quadraticCurveTo(380, 296, 480, 326); c.lineTo(480, 380); c.lineTo(0, 380); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(255, 342, 190, 26, 0, 0, 7); c.fill();
    // walls: lit west plane, shaded east plane, bevel highlights
    poly([[240, 345], [120, 285], [120, 205], [240, 265]], '#3a6fb0'); poly([[240, 345], [360, 285], [360, 205], [240, 265]], '#183c66');
    var wg = c.createLinearGradient(120, 0, 240, 0); wg.addColorStop(0, 'rgba(255,255,255,.16)'); wg.addColorStop(1, 'rgba(0,0,0,0)'); poly([[240, 345], [120, 285], [120, 205], [240, 265]], wg);
    poly([[120, 205], [240, 145], [360, 205], [240, 265]], '#2a5688');
    poly([[240, 265], [240, 275], [360, 215], [360, 205]], '#79dcf7'); poly([[240, 265], [240, 275], [120, 215], [120, 205]], '#b6f0ff');
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(120, 285); c.lineTo(120, 205); c.lineTo(240, 145); c.lineTo(360, 205); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(240, 345); c.lineTo(240, 265); c.stroke();
    for (var cl = 0; cl < 4; cl++) poly([[132 + cl * 26, 291 - cl * 0 - cl * 2 + 2], [138 + cl * 26, 294 - cl * 3 + 5], [138 + cl * 26, 214], [132 + cl * 26, 211]], 'rgba(255,255,255,.12)');
    poly([[225, 335], [225, 295], [255, 310], [255, 350]], '#070b1c'); poly([[218, 340], [262, 358], [262, 352], [218, 334]], '#8fb4de');
    var fl = .85 + (RM ? 0 : .12 * Math.sin(t * 1.3));
    [[150, 250], [190, 270]].forEach(function (p) { poly([[p[0] - 3, p[1] - 3], [p[0] + 21, p[1] + 9], [p[0] + 21, p[1] + 34], [p[0] - 3, p[1] + 22]], '#0a1226'); poly([[p[0], p[1]], [p[0] + 18, p[1] + 9], [p[0] + 18, p[1] + 31], [p[0], p[1] + 22]], 'rgba(255,226,140,' + fl + ')'); });
    [[282, 262], [318, 244]].forEach(function (p) { poly([[p[0], p[1]], [p[0] + 18, p[1] - 9], [p[0] + 18, p[1] + 13], [p[0], p[1] + 22]], 'rgba(255,226,140,' + (fl - .1) + ')'); });
    // flanking domes (Griffith style)
    [[150, 215, 34], [330, 215, 34]].forEach(function (d) { var g = c.createRadialGradient(d[0] - 10, d[1] - 26, 3, d[0], d[1] - 10, d[2] + 6); g.addColorStop(0, '#f4fffb'); g.addColorStop(.5, '#6fd3b9'); g.addColorStop(1, '#17564f'); c.fillStyle = g; c.beginPath(); c.ellipse(d[0], d[1], d[2], d[2] * .5, 0, Math.PI, 0); c.fill(); c.fillStyle = '#0d3b3a'; c.beginPath(); c.ellipse(d[0], d[1], d[2], d[2] * .22, 0, 0, Math.PI); c.fill(); });
    // central drum + copper dome with ribs and a turning slit
    c.fillStyle = '#c8d9ee'; c.beginPath(); c.ellipse(240, 190, 70, 30, 0, 0, Math.PI); c.lineTo(170, 160); c.lineTo(310, 160); c.closePath(); c.fill(); c.fillStyle = '#9db3d4'; c.beginPath(); c.ellipse(240, 190, 70, 30, 0, 0, Math.PI * .5); c.lineTo(240, 160); c.lineTo(310, 160); c.closePath(); c.fill();
    var dg = c.createRadialGradient(214, 118, 6, 240, 150, 88); dg.addColorStop(0, '#fff3dd'); dg.addColorStop(.35, '#e6a86f'); dg.addColorStop(.75, '#a86a3d'); dg.addColorStop(1, '#4f2f1c');
    c.fillStyle = dg; c.beginPath(); c.moveTo(168, 162); c.bezierCurveTo(168, 82, 312, 82, 312, 162); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,30,10,.4)'; c.lineWidth = 1.3; for (var rb = -3; rb <= 3; rb++) { c.beginPath(); c.moveTo(240, 99); c.quadraticCurveTo(240 + rb * 36, 128, 240 + rb * 24 + rb * 6, 162); c.stroke(); }
    var rot = RM ? 0 : Math.sin(t * .25) * 34, sx = 240 + rot; c.fillStyle = '#04081a'; c.beginPath(); c.moveTo(sx - 9, 100 + Math.abs(rot) * .1); c.lineTo(sx + 9, 100 + Math.abs(rot) * .1); c.lineTo(sx + 14 + rot * .15, 162); c.lineTo(sx - 14 + rot * .15, 162); c.closePath(); c.fill();
    var ang = RM ? -.8 : -.8 + Math.sin(t * .5) * .22; c.save(); c.translate(sx, 140); c.rotate(ang); c.fillStyle = '#e8f1ff'; c.fillRect(-5, -64, 13, 70); c.fillStyle = '#79dcf7'; c.fillRect(-7, -68, 17, 9); c.fillStyle = '#6f87ad'; c.fillRect(3, -64, 5, 70);
    var bm = c.createLinearGradient(0, -68, 0, -240); bm.addColorStop(0, 'rgba(160,230,255,.38)'); bm.addColorStop(1, 'rgba(160,230,255,0)'); c.fillStyle = bm; c.beginPath(); c.moveTo(-6, -68); c.lineTo(10, -68); c.lineTo(34, -240); c.lineTo(-30, -240); c.closePath(); c.fill(); c.restore();
    c.fillStyle = '#ffd166'; c.fillRect(239, 76, 2, 14); var pl = .5 + (RM ? .3 : .5 * Math.sin(t * 3)); c.fillStyle = 'rgba(255,209,102,' + pl + ')'; c.beginPath(); c.arc(240, 74, 6, 0, 7); c.fill(); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(240, 74, 2.6, 0, 7); c.fill();
  }
  frame(0);
  if (!RM) { var io = window.IntersectionObserver ? new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }) : null; if (io) io.observe(cv); (function loop(n) { if (vis && !document.hidden) frame(n); requestAnimationFrame(loop); })(0); }
})();
