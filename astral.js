/* ============================================================
   ASTRAL VIEW — the World Map as a 3D globe, plus the Moon, Sun, and planets.
   Loaded by map.html. Three.js is fetched only when someone opens this view.
   Uses the same cards, pins, and colors as the flat map (script.js / data.js).
   ============================================================ */
(function () {
  'use strict';
  const THREE_URL = 'vendor/three-0.128.0/three.min.js';
  const ORBIT_URL = 'vendor/three-0.128.0/OrbitControls.js';
  const DEG = Math.PI / 180;

  // Distances and sizes are squeezed so everything fits on screen, so this is NOT to scale.
  // radius/dist are display units; years = real orbital period; the rest are real facts.
  const BODIES = [
    { id: 'mercury', name: 'Mercury', r: 0.38, dist: 9,  years: 0.241, color: ['#9b948c', '#6f6a64'], diameter: '4,879 km', fromSun: '57.9 million km', day: '176 Earth days from one sunrise to the next', year: '88 Earth days', moons: 'None', fact: 'The smallest planet. Its sunrise-to-sunrise day lasts twice as long as its year, and temperatures swing from about −180 °C to 430 °C.' },
    { id: 'venus',   name: 'Venus',   r: 0.95, dist: 12.5, years: 0.615, color: ['#e8cf9a', '#c9a76a'], diameter: '12,104 km', fromSun: '108.2 million km', day: '243 Earth days to spin once, and it spins backwards', year: '225 Earth days', moons: 'None', fact: 'The hottest planet, at about 465 °C, thanks to a thick carbon-dioxide atmosphere that traps heat.' },
    { id: 'earth',   name: 'Earth',   r: 1.0,  dist: 16.5, years: 1.0,   color: ['#3a6ea5', '#2b8a6e'], diameter: '12,742 km', fromSun: '149.6 million km', day: '24 hours', year: '365.25 days', moons: '1 (the Moon)', fact: 'The only world we know of with life. About 71% of its surface is covered by water.' },
    { id: 'mars',    name: 'Mars',    r: 0.53, dist: 21, years: 1.881, color: ['#c1623d', '#8f3f26'], diameter: '6,779 km', fromSun: '227.9 million km', day: '24 hours 37 minutes', year: '687 Earth days', moons: '2 (Phobos and Deimos)', fact: 'Home to Olympus Mons, the tallest volcano in the solar system at about 22 km high.' },
    { id: 'jupiter', name: 'Jupiter', r: 2.7,  dist: 30, years: 11.86, color: ['#d8b48a', '#a9744f'], bands: true, diameter: '139,820 km', fromSun: '778.5 million km', day: 'About 10 hours', year: '11.9 Earth years', moons: 'More than 90 known', fact: 'The biggest planet. Its Great Red Spot is a storm that has raged for centuries.' },
    { id: 'saturn',  name: 'Saturn',  r: 2.3,  dist: 41, years: 29.46, color: ['#e6d3a3', '#c8b07a'], bands: true, rings: true, diameter: '116,460 km', fromSun: '1.43 billion km', day: 'About 10.5 hours', year: '29.4 Earth years', moons: 'More than 270 known', fact: 'So light for its size that, on average, it is less dense than water. Its bright rings are made mostly of ice.' },
    { id: 'uranus',  name: 'Uranus',  r: 1.5,  dist: 51, years: 84.0,  color: ['#a7e3e8', '#7fc8d2'], diameter: '50,724 km', fromSun: '2.87 billion km', day: 'About 17 hours', year: '84 Earth years', moons: 'More than 25 known', fact: 'Tipped over on its side, it rolls around the Sun like a ball. Its atmosphere is the coldest of any planet, near −224 °C.' },
    { id: 'neptune', name: 'Neptune', r: 1.45, dist: 60, years: 164.8, color: ['#4a6fe0', '#2f4cb0'], diameter: '49,244 km', fromSun: '4.5 billion km', day: 'About 16 hours', year: '165 Earth years', moons: 'About 16 known', fact: 'The windiest world, with gusts of around 2,000 km/h. It takes 165 years to circle the Sun once.' },
  ];
  const SUN = { id: 'sun', name: 'The Sun', r: 5.2, diameter: '1,392,700 km', fact: 'A star holding 99.86% of all the mass in the solar system. About 109 Earths would fit across it, and its surface is roughly 5,500 °C.' };
  const MOON = { id: 'moon', name: 'The Moon', diameter: '3,474 km', fromEarth: '384,400 km', orbit: '27.3 days', fact: 'Always shows Earth the same face, and drifts about 3.8 cm farther away every year.' };

  // The five oceans. Borders between oceans are drawn by people, so the hover areas are approximate.
  const OCEANS = [
    { id: 'pacific', name: 'Pacific Ocean', labels: [[8, -150], [22, 165]], area: 'About 165 million km²', deepest: 'Challenger Deep, Mariana Trench: about 10,900 m', fact: 'The biggest and deepest ocean. It covers about a third of Earth, more than all the land put together, and it is ringed by so many volcanoes that its edge is called the Ring of Fire.' },
    { id: 'atlantic', name: 'Atlantic Ocean', labels: [[22, -42], [-22, -18]], area: 'About 106 million km²', deepest: 'Milwaukee Deep, Puerto Rico Trench: about 8,400 m', fact: 'The second-biggest ocean. A huge underwater mountain range, the Mid-Atlantic Ridge, runs down its middle, and the ocean gets a few centimetres wider every year as the plates on each side pull apart.' },
    { id: 'indian', name: 'Indian Ocean', labels: [[-18, 78]], area: 'About 70 million km²', deepest: 'Java (Sunda) Trench: about 7,200 m', fact: 'The third-biggest ocean, and the warmest. Its monsoon winds flip direction with the seasons, which sailors used for thousands of years to trade between Africa, Arabia, India, and Asia.' },
    { id: 'southern', name: 'Southern Ocean', labels: [[-64, 25], [-64, -120]], area: 'About 22 million km²', deepest: 'South Sandwich Trench: about 7,400 m', fact: 'The ocean that wraps all the way around Antarctica, south of 60° south. The Antarctic Circumpolar Current flows around it nonstop and is the strongest ocean current on Earth. National Geographic only began counting it as the fifth ocean in 2021.' },
    { id: 'arctic', name: 'Arctic Ocean', labels: [[84, -10]], area: 'About 14 million km²', deepest: 'Molloy Deep: about 5,500 m', fact: 'The smallest and shallowest ocean. Much of it is covered by floating sea ice, so the North Pole sits on ice over open water, not on land.' },
  ];
  const oceanById = id => OCEANS.find(o => o.id === id);
  // Which ocean a point in the water belongs to (approximate borders, good enough for hovering)
  function oceanAt(lat, lon) {
    if (lon >= 46 && lon <= 55 && lat >= 36.5 && lat <= 47.5) return 'caspian';
    if (lat < -60) return 'southern';
    if (lat > 66 || (lat > 50 && lon > -96 && lon < -75)) return 'arctic';   // Hudson Bay counts as Arctic
    const atlWest = lat >= 17 ? -100 : lat >= 8 ? -84 : lat >= -5 ? -78 : lat >= -50 ? -70 : -67;
    const atlEast = lat >= 30 ? 45 : 20;
    if (lon >= atlWest && lon <= atlEast) return 'atlantic';
    if (lat < 30 && lon > 20 && (lat > -8 ? lon < 100 : lon < 147)) return 'indian';
    return 'pacific';
  }

  // Places that have an outline on the globe but are not on our 195-country roster
  const NOT_LISTED_BY_SHAPE = { 'Greenland': 'greenland', 'Taiwan': 'taiwan', 'W. Sahara': 'western-sahara', 'Somaliland': 'somaliland', 'N. Cyprus': 'northern-cyprus',
    'Kosovo': 'kosovo', 'New Caledonia': 'new-caledonia', 'Puerto Rico': 'puerto-rico', 'Falkland Is.': 'falkland-islands', 'French Guiana': 'french-guiana' };

  const S = { active: false, ready: false, loading: false, mode: 'earth', spin: true, colors: 'earth', hoverShape: null, hoverOcean: null, yearsPerSec: 0.25, selected: null, hover: null,
              running: false, fly: null, follow: null, lastHoverKey: '' };
  let T, renderer, scene, camera, controls, raycaster, clock, wrap, host, tipEl, labelLayer, toolbar;
  let earthCanvas, earthTex, earthMesh, atmos, pinsGroup, earthGroup, solarGroup, moonPivot, moonMesh, sunGlowFar;
  let planetMeshes = [], orbitLines = [], labels = [], shapes = [], earthBase = null, earthBaseMode = '';

  /* ---------- helpers ---------- */
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); }); }
  function latLonToVec3(lat, lon, r) { const la = lat * DEG, lo = lon * DEG; return new T.Vector3(r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo)); }
  function vec3ToLatLon(p) { const r = p.length(); return { lat: Math.asin(p.y / r) / DEG, lon: Math.atan2(-p.z, p.x) / DEG }; }
  const countryByCodeSafe = c => (typeof countryByCode === 'function' ? countryByCode(c) : null);

  /* ---------- country outlines: painting and hit-testing ---------- */
  // Outlines that cross the 180° line (Russia, Fiji) are made continuous, and Antarctica, which wraps right around
  // the South Pole, is closed off at the pole. Without this, they smear a band around the globe and leave a hole at the pole.
  function prepareShapes() {
    shapes = WORLD_SHAPES.map(([code, name, rings]) => {
      const rs = rings.map(raw => {
        const flat = raw.slice();
        for (let i = 2; i < flat.length; i += 2) { while (flat[i] - flat[i - 2] > 180) flat[i] -= 360; while (flat[i] - flat[i - 2] < -180) flat[i] += 360; }
        const wrap = Math.abs(flat[flat.length - 2] - flat[0]) > 180;   // the ring goes all the way round a pole
        if (wrap) { let sumLat = 0; for (let i = 1; i < flat.length; i += 2) sumLat += flat[i]; const pole = sumLat < 0 ? -90 : 90; flat.push(flat[flat.length - 2], pole, flat[0], pole); }
        let minX = 999, maxX = -999, minY = 999, maxY = -999;
        for (let i = 0; i < flat.length; i += 2) { const x = flat[i], y = flat[i + 1]; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
        return { flat, minX, maxX, minY, maxY, area: (maxX - minX) * (maxY - minY) };
      });
      return { code, name, rings: rs };
    });
  }
  function ringContains(r, lon, lat) {
    if (lat < r.minY || lat > r.maxY) return false;
    if (lon < r.minX || lon > r.maxX) { if (lon + 360 >= r.minX && lon + 360 <= r.maxX) lon += 360; else if (lon - 360 >= r.minX && lon - 360 <= r.maxX) lon -= 360; else return false; }
    const f = r.flat; let inside = false;
    for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) {
      const xi = f[i], yi = f[i + 1], xj = f[j], yj = f[j + 1];
      if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function shapeAt(lon, lat) {
    for (const s of shapes) { let n = 0; for (const r of s.rings) if (ringContains(r, lon, lat)) n++; if (n % 2 === 1) return s; }
    return null;
  }
  // Trace a shape onto a canvas, repeating it one map-width left or right when it pokes past the 180° line
  function traceShape(ctx, s, W, H) {
    const py = lat => (90 - lat) / 180 * H;
    s.rings.forEach(r => {
      const offs = [0]; if (r.minX < -180) offs.push(360); if (r.maxX > 180) offs.push(-360);
      offs.forEach(o => { const f = r.flat, px = lon => (lon + o + 180) / 360 * W; ctx.moveTo(px(f[0]), py(f[1])); for (let i = 2; i < f.length; i += 2) ctx.lineTo(px(f[i]), py(f[i + 1])); ctx.closePath(); });
    });
  }
  const isSelected = s => S.selected && (s.code === S.selected || (!s.code && S.selected === 'shape:' + s.name));

  // Natural colours: blue oceans, land shaded by climate (ice, tundra, forest, grassland, desert, rainforest)
  /* T24 toy-diorama clay palette: matte, low-contrast bands like painted modelling clay */
  const LAND_BANDS = [[90, '#f3efe6'], [81, '#e9e5d8'], [77, '#c9c6a4'], [71, '#b4b68e'], [65, '#9cb07a'], [60, '#8aa86e'], [50, '#86a86a'], [42, '#9ab474'], [33, '#b9bb7e'], [24, '#c9b886'], [14, '#a9b46e'], [7, '#7fa863'], [0, '#74a05e'], [-8, '#7aa462'], [-16, '#9cb072'], [-26, '#bdb47c'], [-38, '#9db474'], [-48, '#a9b08a'], [-56, '#c6c5aa'], [-62, '#f1eee6'], [-90, '#f6f3ec']];
  const DESERTS = [[12, 23, 27, 8.5, '#dcc08a'], [47, 22, 10, 7, '#d9bb82'], [57, 31, 7, 4, '#ccb07e'], [71, 27, 4.5, 3, '#cfb27c'], [83, 39, 8, 3, '#d6bd88'], [104, 43, 14, 4.5, '#c8b183'], [65, 45, 13, 5, '#b6ae7c'], [46, 7, 5, 4, '#c6a873'], [20, -24, 7, 6, '#c8a670'], [16, -21, 2.5, 6, '#d8bd8a'], [133, -25, 16, 8, '#c99a5e'], [-70, -23, 2.2, 7, '#cfb48a'], [-112, 33, 6, 5, '#c9a874'], [-69, -45, 4, 6, '#a8a27c'], [-104, 28, 4, 4, '#c3a676']];
  function paintEarthBase(W, H) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
    const py = lat => (90 - lat) / 180 * H, px = lon => (lon + 180) / 360 * W;
    if (S.colors === 'notes') {
      ctx.fillStyle = '#0b1424'; ctx.fillRect(0, 0, W, H);
      shapes.forEach(s => {
        const cc = s.code ? countryByCodeSafe(s.code) : null;
        ctx.beginPath(); traceShape(ctx, s, W, H); ctx.fillStyle = cc ? (cc.doc ? '#45e8d6' : '#3a4666') : '#5b5560'; ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(14,20,32,0.95)'; ctx.lineWidth = 1.1; ctx.stroke();
      });
      return c;
    }
    // ocean: deep blue, a little darker toward the poles, with lighter shallow water along the coasts
    const og = ctx.createLinearGradient(0, 0, 0, H);
    og.addColorStop(0, '#3d6f93'); og.addColorStop(0.18, '#3a7aa6'); og.addColorStop(0.5, '#3a84b0'); og.addColorStop(0.82, '#3a7aa6'); og.addColorStop(1, '#3d6f93');
    ctx.fillStyle = og; ctx.fillRect(0, 0, W, H);
    const allLand = () => { ctx.beginPath(); shapes.forEach(s => traceShape(ctx, s, W, H)); };
    ctx.save(); ctx.filter = 'blur(6px)'; ctx.globalAlpha = 0.6; ctx.strokeStyle = '#8cc7e0'; ctx.lineWidth = 10; allLand(); ctx.stroke(); ctx.restore();
    // clay thickness: a soft drop shadow under every landmass so continents read as raised pieces
    ctx.save(); ctx.translate(2, 3); ctx.filter = 'blur(2px)'; ctx.fillStyle = 'rgba(16,32,48,.55)'; allLand(); ctx.fill('evenodd'); ctx.restore();
    // land colours on their own layer, then cut to the coastlines
    const L = document.createElement('canvas'); L.width = W; L.height = H; const lx = L.getContext('2d');
    const lg = lx.createLinearGradient(0, 0, 0, H); LAND_BANDS.forEach(([lat, col]) => lg.addColorStop((90 - lat) / 180, col));
    lx.fillStyle = lg; lx.fillRect(0, 0, W, H);
    lx.filter = 'blur(18px)';
    DESERTS.forEach(([lon, lat, rx, ry, col]) => { lx.fillStyle = col; lx.globalAlpha = 0.9; lx.beginPath(); lx.ellipse(px(lon), py(lat), rx / 360 * W, ry / 180 * H, 0, 0, Math.PI * 2); lx.fill(); });
    lx.filter = 'none'; lx.globalAlpha = 1;
    // Greenland is almost all ice sheet; its coast is a thin strip of rock and tundra
    shapes.filter(s => s.name === 'Greenland').forEach(s => { lx.beginPath(); traceShape(lx, s, W, H); lx.fillStyle = '#eef3f6'; lx.fill('evenodd'); lx.strokeStyle = '#a4ab98'; lx.lineWidth = 2; lx.stroke(); });
    lx.globalCompositeOperation = 'destination-in'; lx.beginPath(); shapes.forEach(s => traceShape(lx, s, W, H)); lx.fillStyle = '#000'; lx.fill('evenodd');
    ctx.drawImage(L, 0, 0);
    // bevel light on the coast, then soft clay seams between countries
    ctx.save(); ctx.translate(-1, -1); ctx.strokeStyle = 'rgba(255,248,226,.55)'; ctx.lineWidth = 1.2; allLand(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(70,64,44,0.42)'; ctx.lineWidth = 0.9; allLand(); ctx.stroke();
    return c;
  }
  function paintEarth() {
    const W = earthCanvas.width, H = earthCanvas.height, ctx = earthCanvas.getContext('2d');
    if (!earthBase || earthBaseMode !== S.colors) { earthBase = paintEarthBase(W, H); earthBaseMode = S.colors; }
    ctx.drawImage(earthBase, 0, 0);
    // highlights go on top: the country under the pointer, and the pinned one
    const hov = S.hoverShape && !isSelected(S.hoverShape) ? S.hoverShape : null;
    if (hov) { ctx.beginPath(); traceShape(ctx, hov, W, H); ctx.fillStyle = 'rgba(69,232,214,0.32)'; ctx.fill('evenodd'); ctx.strokeStyle = 'rgba(69,232,214,0.95)'; ctx.lineWidth = 1.6; ctx.stroke(); }
    const sel = shapes.find(isSelected);
    if (sel) {
      ctx.beginPath(); traceShape(ctx, sel, W, H);
      ctx.fillStyle = S.colors === 'notes' ? '#ffffff' : 'rgba(255,255,255,0.55)'; ctx.fill('evenodd');
      ctx.save(); ctx.shadowColor = '#45e8d6'; ctx.shadowBlur = 10; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore();
    }
    if (earthTex) earthTex.needsUpdate = true;
  }
  function centroidOf(code) {
    if (typeof MAP_MARKERS !== 'undefined' && MAP_MARKERS[code]) return { lat: MAP_MARKERS[code][0], lon: MAP_MARKERS[code][1] };
    const s = shapes.find(x => x.code === code); if (!s || !s.rings.length) return null;
    const big = s.rings.slice().sort((a, b) => b.area - a.area)[0];
    return { lat: (big.minY + big.maxY) / 2, lon: (big.minX + big.maxX) / 2 };
  }

  /* ---------- textures ---------- */
  function planetTexture(b) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = b.color[0]; x.fillRect(0, 0, 256, 128);
    if (b.bands) { for (let y = 0; y < 128; y += 6 + Math.random() * 8) { x.fillStyle = b.color[Math.random() > 0.5 ? 1 : 0]; x.globalAlpha = 0.35 + Math.random() * 0.4; x.fillRect(0, y, 256, 4 + Math.random() * 8); } x.globalAlpha = 1; }
    else { for (let i = 0; i < 60; i++) { x.fillStyle = b.color[1]; x.globalAlpha = 0.18 + Math.random() * 0.25; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 128, 3 + Math.random() * 14, 0, 7); x.fill(); } x.globalAlpha = 1; }
    return new T.CanvasTexture(c);
  }
  function moonTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#b9b6ae'; x.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 90; i++) { x.fillStyle = i % 3 ? '#8c8981' : '#d8d5cc'; x.globalAlpha = 0.25 + Math.random() * 0.35; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 128, 2 + Math.random() * 11, 0, 7); x.fill(); }
    return new T.CanvasTexture(c);
  }
  function glowTexture(inner, outer) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(0.35, outer); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
  }
  function ringTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d');
    for (let i = 0; i < 256; i++) { const t = i / 256; const a = (t > 0.08 && t < 0.97) ? (0.35 + 0.5 * Math.abs(Math.sin(t * 38))) * (t > 0.62 && t < 0.68 ? 0.1 : 1) : 0; x.fillStyle = `rgba(222,205,165,${a.toFixed(3)})`; x.fillRect(i, 0, 1, 8); }
    return new T.CanvasTexture(c);
  }

  /* ---------- scene ---------- */
  function buildScene() {
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(45, 1, 0.01, 6000);
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.appendChild(renderer.domElement);
    renderer.domElement.className = 'astral-canvas';
    controls = new T.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.6; controls.zoomSpeed = 0.7;
    raycaster = new T.Raycaster(); clock = new T.Clock();

    // stars
    const starPos = []; for (let i = 0; i < 1600; i++) { const v = new T.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1); if (v.length() < 0.2) { i--; continue; } v.normalize().multiplyScalar(2500 + Math.random() * 1500); starPos.push(v.x, v.y, v.z); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(starPos, 3));
    scene.add(new T.Points(sg, new T.PointsMaterial({ color: 0xcfe9ff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.8 })));

    /* Earth view */
    earthGroup = new T.Group(); scene.add(earthGroup);
    earthCanvas = document.createElement('canvas'); earthCanvas.width = 2048; earthCanvas.height = 1024;
    paintEarth();
    earthTex = new T.CanvasTexture(earthCanvas); earthTex.anisotropy = renderer.capabilities.getMaxAnisotropy(); earthTex.needsUpdate = true;
    earthMesh = new T.Mesh(new T.SphereGeometry(1, 96, 64), new T.MeshBasicMaterial({ map: earthTex }));
    earthGroup.add(earthMesh);
    atmos = new T.Mesh(new T.SphereGeometry(1.07, 64, 48), new T.ShaderMaterial({
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vN; void main(){ float i = pow(0.66 - dot(vN, vec3(0.0, 0.0, 1.0)), 3.0); gl_FragColor = vec4(0.85, 0.68, 0.38, 1.0) * i; }',
      blending: T.AdditiveBlending, side: T.BackSide, transparent: true, depthWrite: false }));
    earthGroup.add(atmos);
    /* T24 toy diorama: a camera-relative studio light baked over the clay (warm key from the upper left, navy shade lower right) */
    const clay = new T.Mesh(new T.SphereGeometry(1.0015, 96, 64), new T.ShaderMaterial({
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vN; void main(){ float l = dot(vN, normalize(vec3(-0.55, 0.6, 0.6))); float sh = clamp(0.35 - l, 0.0, 1.0); float hi = clamp(l - 0.55, 0.0, 1.0); float rim = pow(1.0 - max(vN.z, 0.0), 4.0); vec3 c = mix(vec3(0.05, 0.07, 0.16), vec3(1.0, 0.93, 0.78), step(0.001, hi)); float a = max(sh * 0.62, hi * 0.35); c = mix(c, vec3(0.85, 0.7, 0.42), rim * 0.6); a = max(a, rim * 0.45); gl_FragColor = vec4(c, a); }',
      transparent: true, depthWrite: false }));
    earthGroup.add(clay);
    /* cloud ring: soft clay puffs circling the globe on a tilted orbit */
    const cloudRing = new T.Group(); cloudRing.rotation.set(0.42, 0, 0.18);
    const puffMat = new T.MeshLambertMaterial({ color: 0xfffaf0, emissive: 0x8a8478 });
    for (let i = 0; i < 18; i++) {
      const t = i / 18 * Math.PI * 2, cl = new T.Group();
      for (let k = 0; k < 3; k++) { const pf = new T.Mesh(new T.SphereGeometry(0.016 + ((i * 7 + k * 3) % 5) * 0.003, 12, 10), puffMat); pf.position.set((k - 1) * 0.02, ((k * 5 + i) % 3) * 0.008, 0); cl.add(pf); }
      cl.position.set(Math.cos(t) * 1.22, 0, Math.sin(t) * 1.22); cl.rotation.y = -t; cloudRing.add(cl);
    }
    const ringKey = new T.DirectionalLight(0xffe6c0, 0.9); ringKey.position.set(-2, 3, 3); cloudRing.add(ringKey);
    cloudRing.add(new T.AmbientLight(0x8090b0, 0.45));
    earthGroup.add(cloudRing); earthGroup.userData.cloudRing = cloudRing;
    pinsGroup = new T.Group(); earthGroup.add(pinsGroup);
    moonPivot = new T.Group(); earthGroup.add(moonPivot);
    moonMesh = new T.Mesh(new T.SphereGeometry(0.2727, 40, 28), new T.MeshBasicMaterial({ map: moonTexture() }));
    moonMesh.position.set(4.2, 0, 0); moonMesh.userData.body = MOON; moonPivot.add(moonMesh);
    sunGlowFar = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('rgba(255,244,200,1)', 'rgba(255,190,70,0.55)'), blending: T.AdditiveBlending, depthWrite: false }));
    sunGlowFar.position.set(-70, 28, -55); sunGlowFar.scale.set(34, 34, 1); earthGroup.add(sunGlowFar);

    /* Solar system view */
    solarGroup = new T.Group(); scene.add(solarGroup);
    const sunMat = new T.MeshBasicMaterial({ color: 0xffc247 });
    const sun = new T.Mesh(new T.SphereGeometry(SUN.r, 48, 36), sunMat); sun.userData.body = SUN; solarGroup.add(sun); planetMeshes.push({ mesh: sun, body: SUN, isSun: true });
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTexture('rgba(255,236,170,1)', 'rgba(255,170,50,0.5)'), blending: T.AdditiveBlending, depthWrite: false })); glow.scale.set(SUN.r * 5.2, SUN.r * 5.2, 1); solarGroup.add(glow);
    solarGroup.add(new T.AmbientLight(0xffffff, 0.35)); solarGroup.add(new T.PointLight(0xfff1cf, 1.7, 0, 0));
    BODIES.forEach(b => {
      const pivot = new T.Group(); solarGroup.add(pivot);
      const tex = b.id === 'earth' ? earthTex : planetTexture(b);
      const m = new T.Mesh(new T.SphereGeometry(b.r, 40, 28), new T.MeshLambertMaterial({ map: tex }));
      m.position.set(b.dist, 0, 0); m.userData.body = b; pivot.add(m);
      if (b.rings) { const rg = new T.Mesh(new T.RingGeometry(b.r * 1.35, b.r * 2.4, 96), new T.MeshBasicMaterial({ map: ringTexture(), side: T.DoubleSide, transparent: true, depthWrite: false })); rg.rotation.x = Math.PI / 2 - 0.45; m.add(rg); }
      const path = new T.Line(new T.BufferGeometry().setFromPoints(Array.from({ length: 181 }, (_, i) => new T.Vector3(Math.cos(i / 180 * 2 * Math.PI) * b.dist, 0, Math.sin(i / 180 * 2 * Math.PI) * b.dist))), new T.LineBasicMaterial({ color: 0x45e8d6, transparent: true, opacity: 0.16 }));
      solarGroup.add(path);
      planetMeshes.push({ mesh: m, pivot, body: b, angle: Math.random() * Math.PI * 2 });
    });
    solarGroup.visible = false;

    // text labels follow their objects on screen
    labelLayer = document.createElement('div'); labelLayer.className = 'astral-labels'; wrap.appendChild(labelLayer);
    const mk = (text, obj) => { const el = document.createElement('div'); el.className = 'astral-label'; el.textContent = text; labelLayer.appendChild(el); labels.push({ el, obj, group: null }); return labels[labels.length - 1]; };
    mk('Moon', moonMesh).group = 'earth';
    OCEANS.forEach(o => o.labels.forEach(([la, lo]) => {
      const anchor = new T.Object3D(); anchor.position.copy(latLonToVec3(la, lo, 1.0)); earthGroup.add(anchor);
      const l = mk(o.name, anchor); l.group = 'earth'; l.surface = true; l.ocean = o.id; l.el.classList.add('astral-ocean');
    }));
    planetMeshes.forEach(p => mk(p.body.name.replace('The ', ''), p.mesh).group = 'solar');

    tipEl = document.createElement('div'); tipEl.className = 'astral-tip'; tipEl.hidden = true; wrap.appendChild(tipEl);
    bindPointer();
    resize();
  }

  /* ---------- pins: the same layers as the flat map ---------- */
  function buildPins() {
    if (!pinsGroup) return;
    while (pinsGroup.children.length) { const o = pinsGroup.children.pop(); o.geometry.dispose(); o.material.dispose(); }
    const add = (lat, lon, color, name, meta) => {
      const m = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), new T.MeshBasicMaterial({ color }));
      m.position.copy(latLonToVec3(lat, lon, 1.03));
      const stem = new T.Mesh(new T.CylinderGeometry(0.0025, 0.0025, 0.03, 6), new T.MeshBasicMaterial({ color: 0xd8b46a })); m.lookAt(0, 0, 0); stem.rotation.x = Math.PI / 2; stem.position.z = 0.015; m.add(stem); m.userData.pin = { name, meta }; pinsGroup.add(m);
    };
    if (typeof MAP_MARKERS !== 'undefined') Object.keys(MAP_MARKERS).forEach(code => { const c = countryByCodeSafe(code); add(MAP_MARKERS[code][0], MAP_MARKERS[code][1], 0xffc94a, c ? c.name : code, { type: 'country', code }); });
    if (typeof NOT_LISTED !== 'undefined') NOT_LISTED.forEach(n => add(n.coords[0], n.coords[1], 0x8a93a8, n.name, { type: 'notlisted', id: n.id }));
    if (typeof showFossilMarkers !== 'undefined' && showFossilMarkers && typeof FOSSILS !== 'undefined') FOSSILS.forEach(f => add(f.coords[0], f.coords[1], 0xff4fa0, f.name, { type: 'fossil', id: f.id }));
    if (typeof showF1Markers !== 'undefined' && showF1Markers && typeof F1_DATA !== 'undefined') F1_DATA.circuits.forEach(c => add(c.coords[0], c.coords[1], 0xff9f43, c.name, { type: 'circuit', id: c.id }));
    if (typeof showWonderMarkers !== 'undefined' && showWonderMarkers && typeof WONDERS !== 'undefined') WONDERS.forEach(w => {
      const ghost = w.kind === 'ancient' && !w.standing;
      const m = new T.Mesh(new T.SphereGeometry(0.019, 12, 10), new T.MeshBasicMaterial({ color: 0xff3b5c, transparent: ghost, opacity: ghost ? 0.4 : 1 }));
      m.position.copy(latLonToVec3(w.coords[0], w.coords[1], 1.014)); m.userData.pin = { name: w.name, meta: { type: 'wonder', id: w.id } }; pinsGroup.add(m);
    });
    if (typeof showElementMarkers !== 'undefined' && showElementMarkers && typeof ELEMENT_SITES !== 'undefined') ELEMENT_SITES.forEach(s => add(s.coords[0], s.coords[1], 0xb388ff, s.name, { type: 'site', id: s.id }));
  }
  function showPanelForMeta(meta) {
    mapPanelPinned = true;
    if (meta.type === 'country') { const c = countryByCodeSafe(meta.code); if (c) { S.selected = c.code; paintEarth(); updateMapInfoPanel(c); } }
    else if (meta.type === 'notlisted') showNotListedInPanel(NOT_LISTED.find(x => x.id === meta.id));
    else if (meta.type === 'fossil') showFossilInPanel(FOSSILS.find(x => x.id === meta.id));
    else if (meta.type === 'circuit') showCircuitInPanel(circuitById(meta.id));
    else if (meta.type === 'site') showSiteInPanel(siteById(meta.id));
    else if (meta.type === 'wonder') showWonderInPanel(wonderById(meta.id));
  }

  /* ---------- planet and moon cards ---------- */
  function showBodyPanel(b) {
    const panel = document.getElementById('map-info-panel'); if (!panel) return;
    mapPanelPinned = true;
    const rows = b === SUN ? [['Width', b.diameter]] : b === MOON ? [['Width', b.diameter], ['Distance from Earth', b.fromEarth], ['One orbit', b.orbit]] :
      [['Width', b.diameter], ['Distance from the Sun', b.fromSun], ['One day', b.day], ['One year', b.year], ['Moons', b.moons]];
    panel.innerHTML = `${typeof panelPinBarHTML === 'function' ? panelPinBarHTML() : ''}
      <span class="case-tag">${b === SUN ? 'Star' : b === MOON ? 'Moon' : 'Planet'}</span>
      <h3>${b.name}</h3>
      ${rows.map(r => `<p class="fossil-meta"><strong>${r[0]}:</strong> ${r[1]}</p>`).join('')}
      <p class="teaser">${b.fact}</p>
      <p class="astral-note-small">Sizes and distances are squeezed to fit on screen, so this view is not to scale.</p>`;
  }

  function showOceanPanel(o) {
    const panel = document.getElementById('map-info-panel'); if (!panel) return;
    mapPanelPinned = true;
    panel.innerHTML = `${typeof panelPinBarHTML === 'function' ? panelPinBarHTML() : ''}
      <span class="case-tag">Ocean</span>
      <h3>${o.name}</h3>
      <p class="fossil-meta"><strong>Area:</strong> ${o.area}</p>
      <p class="fossil-meta"><strong>Deepest point:</strong> ${o.deepest}</p>
      <p class="teaser">${o.fact}</p>
      <p class="astral-note-small">Earth has one connected ocean; the five names are borders people agreed on, so the edges here are approximate.</p>`;
  }

  /* ---------- camera moves ---------- */
  function flyToLatLon(lat, lon, dist) {
    if (tipEl) tipEl.hidden = true;
    const target = latLonToVec3(lat, lon, dist || camera.position.length());
    S.fly = { from: camera.position.clone(), to: target, t: 0 };
  }
  function resetView() {
    S.follow = null;
    if (S.mode === 'earth') { controls.target.set(0, 0, 0); camera.position.copy(latLonToVec3(20, 20, 3.3)); }
    else { controls.target.set(0, 0, 0); camera.position.set(0, 62, 98); }
    controls.update();
  }
  function setMode(m) {
    if (tipEl) tipEl.hidden = true;
    S.mode = m; S.follow = null; S.fly = null;
    earthGroup.visible = m === 'earth'; solarGroup.visible = m === 'solar';
    if (m === 'earth') { controls.minDistance = 1.35; controls.maxDistance = 14; controls.autoRotate = S.spin; controls.autoRotateSpeed = 0.5; }
    else { controls.minDistance = 4; controls.maxDistance = 420; controls.autoRotate = false; }
    resetView();
    toolbar.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
    toolbar.querySelector('.astral-time').hidden = m !== 'solar';
    toolbar.querySelector('[data-act="spin"]').hidden = m !== 'earth';
    toolbar.querySelector('[data-act="colors"]').hidden = m !== 'earth';
    const hint = wrap.querySelector('.astral-hint');
    hint.textContent = m === 'earth' ? (S.colors === 'earth' ? 'Drag to spin the globe, scroll to zoom, click a country, ocean, or pin for its card. Use 🎨 to see which countries have field notes.' : 'Field-notes colours: cyan countries have notes ready, blue ones are coming soon.') : 'Drag to look around, scroll to zoom, click a planet, the Sun, or the Moon. Not to scale.';
  }

  /* ---------- input ---------- */
  function setRay(ev) { const r = renderer.domElement.getBoundingClientRect(); raycaster.setFromCamera(new T.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), camera); }
  function pickEarth(ev) {
    setRay(ev);
    const eh = raycaster.intersectObject(earthMesh, false)[0];
    const ph = raycaster.intersectObjects(pinsGroup.children, false).filter(h => !eh || h.distance <= eh.distance + 0.03)[0];
    if (ph) return { kind: 'pin', pin: ph.object.userData.pin };
    if (!eh) return null;
    const { lat, lon } = vec3ToLatLon(eh.point);
    const s = shapeAt(lon, lat);
    if (!s) return { kind: 'ocean', ocean: oceanAt(lat, lon), lat, lon };
    return { kind: 'country', shape: s, lat, lon };
  }
  function pickBody(ev) {
    setRay(ev);
    const objs = S.mode === 'solar' ? planetMeshes.map(p => p.mesh) : [moonMesh];
    const h = raycaster.intersectObjects(objs, false)[0];
    return h ? h.object.userData.body : null;
  }
  function bindPointer() {
    const dom = renderer.domElement; let down = null;
    dom.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; S.follow = S.follow; });
    dom.addEventListener('pointerup', e => {
      if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null; if (moved > 5) return;
      if (S.mode === 'solar') { const b = pickBody(e); if (b) { showBodyPanel(b); if (b !== SUN) focusBody(b); } return; }
      const mb = pickBody(e); if (mb) { showBodyPanel(mb); return; }
      const p = pickEarth(e); if (!p) return;
      if (p.kind === 'pin') { showPanelForMeta(p.pin.meta); return; }
      if (p.kind === 'ocean') { const o = oceanById(p.ocean); if (o) { S.selected = 'ocean:' + o.id; paintEarth(); showOceanPanel(o); } return; }
      const s = p.shape; if (!s) return;
      if (s.code) { const c = countryByCodeSafe(s.code); if (c) { mapPanelPinned = true; S.selected = c.code; paintEarth(); updateMapInfoPanel(c); } }
      else if (NOT_LISTED_BY_SHAPE[s.name] && typeof NOT_LISTED !== 'undefined') { const n = NOT_LISTED.find(x => x.id === NOT_LISTED_BY_SHAPE[s.name]); if (n) { mapPanelPinned = true; S.selected = 'shape:' + s.name; paintEarth(); showNotListedInPanel(n); } }
    });
    dom.addEventListener('pointermove', e => {
      if (down) { tipEl.hidden = true; return; }
      let label = '', key = '';
      if (S.mode === 'solar') { const b = pickBody(e); if (b) { label = b.name; key = 'b:' + b.id; } }
      else {
        const mb = pickBody(e);
        if (mb) { label = mb.name; key = 'b:moon'; }
        else { const p = pickEarth(e);
          if (p && p.kind === 'pin') { label = p.pin.name; key = 'p:' + p.pin.name; }
          else if (p && p.kind === 'ocean') { const o = oceanById(p.ocean); label = o ? o.name : 'Caspian Sea (the world\'s largest lake)'; key = 'o:' + p.ocean; }
          else if (p && p.shape) { const c = p.shape.code ? countryByCodeSafe(p.shape.code) : null; label = c ? c.name + (c.doc ? '' : ' (Coming Soon)') : p.shape.name; key = 's:' + p.shape.name;
            if (c && !mapPanelPinned && key !== S.lastHoverKey) updateMapInfoPanel(c); } }
      }
      if (S.mode === 'earth') {
        const p2 = key[0] === 's' ? shapes.find(x => 's:' + x.name === key) : null, oc = key[0] === 'o' ? key.slice(2) : null;
        if (p2 !== S.hoverShape) { S.hoverShape = p2; paintEarth(); }
        S.hoverOcean = oc;
      }
      S.lastHoverKey = key; dom.style.cursor = label ? 'pointer' : 'grab';
      if (!label) { tipEl.hidden = true; return; }
      const r = wrap.getBoundingClientRect(); tipEl.textContent = label; tipEl.hidden = false;
      tipEl.style.left = (e.clientX - r.left + 14) + 'px'; tipEl.style.top = (e.clientY - r.top + 14) + 'px';
    });
    dom.addEventListener('pointerleave', () => { tipEl.hidden = true; S.hoverOcean = null; if (S.hoverShape) { S.hoverShape = null; paintEarth(); } });
  }
  function focusBody(b) { S.follow = planetMeshes.find(p => p.body === b); S.fly = null; }

  /* ---------- loop ---------- */
  function resize() {
    if (!renderer) return;
    const w = host.clientWidth || 600, h = host.clientHeight || 480;
    renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  function updateLabels() {
    const w = host.clientWidth, h = host.clientHeight, v = new T.Vector3();
    labels.forEach(l => {
      const show = (l.group === 'earth' && S.mode === 'earth') || (l.group === 'solar' && S.mode === 'solar');
      if (!show) { l.el.style.display = 'none'; return; }
      l.obj.getWorldPosition(v);
      if (l.surface) {   // only label the side of the globe facing us
        const facing = v.clone().normalize().dot(camera.position.clone().normalize());
        if (facing < 0.2) { l.el.style.display = 'none'; return; }
        l.el.style.opacity = Math.min(1, (facing - 0.2) * 4).toFixed(2); l.el.classList.toggle('on', S.hoverOcean === l.ocean || S.selected === 'ocean:' + l.ocean);
      }
      v.project(camera);
      if (v.z > 1) { l.el.style.display = 'none'; return; }
      l.el.style.display = 'block';
      l.el.style.transform = l.surface ? `translate(-50%, -50%) translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)` : `translate(${(v.x * 0.5 + 0.5) * w + 10}px, ${(-v.y * 0.5 + 0.5) * h - 18}px)`;
    });
  }
  function frame() {
    if (!S.running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.1);
    if (S.mode === 'earth') {
      if (earthGroup.userData.cloudRing && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) earthGroup.userData.cloudRing.rotation.y += dt * 0.05;
      moonPivot.rotation.y += dt * (2 * Math.PI / 40);
      controls.autoRotate = S.spin;
    } else {
      planetMeshes.forEach(p => {
        if (p.isSun) return;
        p.angle += dt * S.yearsPerSec * 2 * Math.PI / p.body.years; p.pivot.rotation.y = -p.angle; p.mesh.rotation.y += dt * 0.6;
      });
    }
    if (S.follow) { const pos = S.follow.mesh.getWorldPosition(new T.Vector3()); const d = pos.clone().sub(controls.target); controls.target.add(d); camera.position.add(d); }
    if (S.fly) {
      S.fly.t = Math.min(1, S.fly.t + dt / 0.9); const k = S.fly.t < 0.5 ? 2 * S.fly.t * S.fly.t : 1 - Math.pow(-2 * S.fly.t + 2, 2) / 2;
      const len = S.fly.from.length() + (S.fly.to.length() - S.fly.from.length()) * k;
      camera.position.lerpVectors(S.fly.from, S.fly.to, k).setLength(len);
      if (S.fly.t >= 1) S.fly = null;
    }
    controls.update(); renderer.render(scene, camera); updateLabels();
  }

  /* ---------- UI ---------- */
  function buildUI() {
    wrap.innerHTML = '';
    toolbar = document.createElement('div'); toolbar.className = 'astral-toolbar';
    toolbar.innerHTML = `
      <button type="button" class="astral-btn active" data-mode="earth">🌍 Earth</button>
      <button type="button" class="astral-btn" data-mode="solar">☀️ Solar system</button>
      <button type="button" class="astral-btn" data-act="spin">⏸ Stop spin</button>
      <button type="button" class="astral-btn" data-act="colors" title="Switch between natural Earth colours and the field-notes colours from the flat map">🎨 Field-notes colours</button>
      <button type="button" class="astral-btn" data-act="reset">↺ Reset view</button>
      <label class="astral-time" hidden>Time-lapse <input type="range" min="0" max="2" step="0.05" value="${S.yearsPerSec}"><span class="astral-time-label"></span></label>`;
    wrap.appendChild(toolbar);
    host = document.createElement('div'); host.className = 'astral-host'; wrap.appendChild(host);
    const hint = document.createElement('div'); hint.className = 'astral-hint'; wrap.appendChild(hint);
    const tl = toolbar.querySelector('.astral-time-label'), slider = toolbar.querySelector('input[type=range]');
    const upd = () => { S.yearsPerSec = Number(slider.value); tl.textContent = S.yearsPerSec === 0 ? 'paused' : `1 Earth year = ${(1 / S.yearsPerSec).toFixed(1)} s`; };
    slider.addEventListener('input', upd); upd();
    toolbar.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b || !T) return;
      if (b.dataset.mode) setMode(b.dataset.mode);
      if (b.dataset.act === 'spin') { S.spin = !S.spin; b.textContent = S.spin ? '⏸ Stop spin' : '▶ Spin'; }
      if (b.dataset.act === 'reset') { resetView(); }
      if (b.dataset.act === 'colors') { S.colors = S.colors === 'earth' ? 'notes' : 'earth'; b.textContent = S.colors === 'earth' ? '🎨 Field-notes colours' : '🌎 Natural colours'; paintEarth(); wrap.querySelector('.astral-hint').textContent = S.colors === 'earth' ? 'Drag to spin the globe, scroll to zoom, click a country, ocean, or pin for its card. Use 🎨 to see which countries have field notes.' : 'Field-notes colours: cyan countries have notes ready, blue ones are coming soon.'; }
    });
  }

  async function enter() {
    wrap = document.getElementById('astral-wrap'); if (!wrap) return;
    S.active = true;
    document.getElementById('world-map').style.display = 'none'; wrap.hidden = false;
    document.querySelectorAll('#view-switch .pt-mode-btn').forEach(b => { const on = b.dataset.view === 'astral'; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (!S.ready) {
      if (S.loading) return; S.loading = true;
      buildUI(); host.innerHTML = '<p class="astral-msg">Loading the astral view…</p>';
      try {
        const test = document.createElement('canvas'); if (!(test.getContext('webgl') || test.getContext('experimental-webgl'))) throw new Error('WebGL is not available in this browser.');
        if (!window.THREE) await loadScript(THREE_URL);
        if (!THREE.OrbitControls) await loadScript(ORBIT_URL);
        if (typeof WORLD_SHAPES === 'undefined') await loadScript('world-data.js');
        T = window.THREE; host.innerHTML = ''; prepareShapes(); buildScene(); buildPins(); setMode('earth');
        S.ready = true; window.addEventListener('resize', resize);
        if (window.ResizeObserver) new ResizeObserver(resize).observe(wrap);
      } catch (err) {
        host.innerHTML = `<p class="astral-msg">The astral view couldn't start: ${err.message} Check your connection, or go back to the flat map.</p>`;
        S.loading = false; return;
      }
      S.loading = false;
    }
    S.running = true; clock.start(); resize(); frame();
  }
  function leave() {
    S.active = false; S.running = false;
    const map = document.getElementById('world-map'); if (map) map.style.display = '';
    if (wrap) wrap.hidden = true;
    document.querySelectorAll('#view-switch .pt-mode-btn').forEach(b => { const on = b.dataset.view === 'flat'; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (typeof worldMapInstance !== 'undefined' && worldMapInstance && worldMapInstance.updateSize) { try { worldMapInstance.updateSize(); } catch (e) { /* ignore */ } }
  }

  // hooks the flat-map code calls (script.js)
  window.astralClearSelection = () => { if (S.ready) { S.selected = null; paintEarth(); } };
  window.astralFocusCountry = code => {
    if (!S.active || !S.ready) return false;
    const c = centroidOf(code); if (!c) return false;
    S.selected = code; paintEarth(); if (S.mode !== 'earth') setMode('earth'); flyToLatLon(c.lat, c.lon, 2.4); return true;
  };
  window.astralRefreshPins = () => { if (S.ready) buildPins(); };
  window.astralIsActive = () => S.active;
  window.astralDebug = () => ({ S, planetMeshes, shapesCount: shapes.length, camera, T, latLonToVec3, earthMesh, moonMesh, pinCount: pinsGroup ? pinsGroup.children.length : 0 });

  document.addEventListener('DOMContentLoaded', () => {
    const sw = document.getElementById('view-switch'); if (!sw) return;
    sw.addEventListener('click', ev => { const b = ev.target.closest('.pt-mode-btn'); if (!b) return; if (b.dataset.view === 'astral') enter(); else leave(); });
    document.addEventListener('visibilitychange', () => { if (S.ready && S.active) { S.running = !document.hidden; if (S.running) { clock.getDelta(); frame(); } } });
    if (new URLSearchParams(location.search).get('view') === 'astral') enter();
  });
})();
