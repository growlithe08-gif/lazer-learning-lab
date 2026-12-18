/* LLL3D backdrops (T10): the scenery past the edge of every walkable room, so there is always a world around the explorer.
   'sky'  Floating Island: a sea of cloud below, distant floating islets, cloud banks, the moon.
   'town' City Map: ground to the horizon, rolling hills, a skyline with lit windows, a turning Ferris wheel, hot-air balloons, the moon.
   'hall' every other room: the diorama stands on the floor of a museum hall with night windows, gold-framed panels, columns and lanterns.
          The walls face inward, so the wall nearest the camera is never drawn, as in a dollhouse.
   Far layers are flat colours mixed toward the horizon and skip the fog, so they read as distance instead of vanishing. */
import * as THREE from 'three';

const NO_LINE = { visible: false };
let GRADIENT = null;
function shade(color, emi) { const c = new THREE.Color(color); const m = new THREE.MeshToonMaterial({ color: c, gradientMap: GRADIENT, fog: false, emissive: c.clone().multiplyScalar(emi == null ? 0.35 : emi) }); m.userData.outlineParameters = NO_LINE; return m; }
function flat(color, extra) { const m = new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(color), fog: false }, extra || {})); m.userData.outlineParameters = NO_LINE; return m; }
// mix a colour toward the horizon by t (0 = itself, 1 = horizon): cheap aerial perspective
function haze(color, horizon, t) { return new THREE.Color(color).lerp(new THREE.Color(horizon), t); }
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function glowSprite(color, size) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); const col = new THREE.Color(color);
  const rgb = `${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)}`;
  gr.addColorStop(0, `rgba(${rgb},0.55)`); gr.addColorStop(0.35, `rgba(${rgb},0.18)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  s.material.userData.outlineParameters = NO_LINE; s.scale.setScalar(size); return s;
}

function moon(scene, dir, horizon) {
  const g = new THREE.Group(); const p = dir.clone().normalize().multiplyScalar(330);
  const disc = new THREE.Mesh(new THREE.SphereGeometry(13, 32, 16), flat('#fff1cf'));
  const bite = new THREE.Mesh(new THREE.SphereGeometry(12.2, 32, 16), flat(haze('#0b1430', horizon, 0.15)));
  bite.position.set(5.5, 3, 4); // a crescent: a sky-coloured disc in front of the moon
  g.add(disc, bite); g.add(glowSprite('#ffd98a', 120)); g.position.copy(p); g.lookAt(0, p.y, 0);
  scene.add(g); return g;
}

// a soft cartoon cloud made of a few squashed spheres
function puff(mat, r, n, rand) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 14, 10);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); const s = r * (0.55 + rand() * 0.5); m.scale.set(s * 1.3, s * 0.75, s); m.position.set((i - n / 2) * r * 0.75 + rand() * r * 0.3, rand() * r * 0.3, rand() * r * 0.5 - r * 0.25); g.add(m); }
  return g;
}

/* ---------- Floating Island ---------- */
function sky(ctx, o) {
  const { scene, tickers } = ctx, hz = o.horizon || '#3a3f6e', rand = rnd(7), RM = ctx.RM;
  moon(scene, new THREE.Vector3(-0.55, 0.32, -0.75), hz);
  // the sea of cloud the island floats over: three layers, the lowest palest
  [[-26, 150, 34, 0.35], [-36, 230, 46, 0.5], [-48, 320, 60, 0.62]].forEach(([y, R, n, t], li) => {
    const mat = shade(haze('#b9c8f0', hz, t), 0.45), g = new THREE.Group();
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rand() * 0.3, r = R * (0.35 + rand() * 0.65); const c = puff(mat, 9 + rand() * 9 + li * 3, 4, rand); c.scale.y = 0.6; c.position.set(Math.cos(a) * r, y + rand() * 3, Math.sin(a) * r); c.rotation.y = rand() * 6; g.add(c); }
    scene.add(g); if (!RM) tickers.push((t) => { g.rotation.y = t * (0.004 + li * 0.002) * (li % 2 ? -1 : 1); });
  });
  // distant floating islets: rock cone, grass cap, a few trees, one with a tiny gold-domed pavilion
  const isl = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.35, r = 95 + rand() * 70, sz = 3 + rand() * 5, t = Math.min(0.75, (r - 70) / 120);
    const g = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.ConeGeometry(sz, sz * 2.2, 7), shade(haze('#6b5848', hz, t))); rock.rotation.x = Math.PI; rock.position.y = -sz * 1.1; g.add(rock);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(sz * 1.02, sz, sz * 0.25, 14), shade(haze('#5fb35f', hz, t))); g.add(cap);
    const leaf = shade(haze('#3f8f4f', hz, t));
    for (let k = 0; k < 2 + Math.floor(rand() * 3); k++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(sz * 0.22, sz * 0.7, 6), leaf); tr.position.set((rand() - 0.5) * sz * 1.2, sz * 0.45, (rand() - 0.5) * sz * 1.2); g.add(tr); }
    if (i % 3 === 0) { const hall = new THREE.Mesh(new THREE.BoxGeometry(sz * 0.6, sz * 0.4, sz * 0.5), shade(haze('#e8dcc4', hz, t))); hall.position.y = sz * 0.32; const dome = new THREE.Mesh(new THREE.SphereGeometry(sz * 0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), shade(haze('#d4af37', hz, t * 0.7), 0.5)); dome.position.y = sz * 0.52; g.add(hall, dome); }
    g.position.set(Math.cos(a) * r, -4 + rand() * 16, Math.sin(a) * r); g.rotation.y = rand() * 6; scene.add(g); isl.push({ g, y: g.position.y, p: rand() * 6 });
  }
  // cloud banks drifting at the island's own height, further out
  const bank = shade(haze('#dfe6ff', hz, 0.3), 0.5), banks = [];
  for (let i = 0; i < 12; i++) { const a = rand() * Math.PI * 2, r = 60 + rand() * 60; const c = puff(bank, 3 + rand() * 4, 3 + Math.floor(rand() * 3), rand); c.position.set(Math.cos(a) * r, 10 + rand() * 18, Math.sin(a) * r); c.lookAt(0, c.position.y, 0); scene.add(c); banks.push({ c, a, r }); }
  if (!RM) tickers.push((t) => {
    isl.forEach((o) => { o.g.position.y = o.y + Math.sin(t * 0.35 + o.p) * 0.9; });
    banks.forEach((b, i) => { const a = b.a + t * 0.006 * (i % 2 ? 1 : -1); b.c.position.x = Math.cos(a) * b.r; b.c.position.z = Math.sin(a) * b.r; });
  });
}

/* ---------- City Map ---------- */
function windowsTexture(seed) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), rand = rnd(seed);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 128);
  for (let y = 8; y < 124; y += 12) for (let x = 6; x < 60; x += 12) { const on = rand() < 0.42; g.fillStyle = on ? (rand() < 0.5 ? '#ffd98a' : '#ffe9b8') : '#3a4166'; g.fillRect(x, y, 7, 7); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
}
function town(ctx, o) {
  const { scene, tickers, toon } = ctx, hz = o.horizon || '#5a4a6e', rand = rnd(21), RM = ctx.RM;
  const R0 = o.radius || 40; // half the city's width in units
  moon(scene, new THREE.Vector3(0.6, 0.3, -0.75), hz);
  // ground to the horizon: a wide lawn ring under the city tray
  const field = new THREE.Mesh(new THREE.CircleGeometry(420, 64), flat(haze('#2f5442', hz, 0.25), { fog: true }));
  field.rotation.x = -Math.PI / 2; field.position.y = -1.3; scene.add(field);
  // a ring road around the map, then paved downtown ground under the skyline
  const ring = (r0, r1, col, y, fog) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 96), flat(col, { fog: fog !== false })); m.rotation.x = -Math.PI / 2; m.position.y = y; scene.add(m); return m; };
  ring(R0 + 4, R0 + 13, '#1f2440', -1.27);
  ring(R0 + 3, R0 + 4, '#d9cfb8', -1.26); ring(R0 + 13, R0 + 14, '#d9cfb8', -1.26);
  const dashes = new THREE.Group(), dm = flat('#f2d27a', { fog: true }), nD = Math.round((Math.PI * 2 * (R0 + 8.5)) / 3);
  for (let i = 0; i < nD; i++) { const a = (i / nD) * Math.PI * 2, d = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.22), dm); d.rotation.x = -Math.PI / 2; d.rotation.z = -a + Math.PI / 2; d.position.set(Math.cos(a) * (R0 + 8.5), -1.25, Math.sin(a) * (R0 + 8.5)); dashes.add(d); }
  scene.add(dashes);
  ring(R0 + 50, R0 + 128, '#3b4058', -1.28, false);
  // rolling hills, two rows, the back row paler
  [[R0 + 150, 26, 0.5, '#3d6b4f'], [R0 + 215, 20, 0.7, '#4a6f5a']].forEach(([r, n, t, col]) => {
    const m = flat(haze(col, hz, t));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rand() * 0.2, s = 22 + rand() * 30; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); h.scale.set(s * 1.6, s * (0.35 + rand() * 0.35), s); h.position.set(Math.cos(a) * r, -1.3, Math.sin(a) * r); h.lookAt(0, -1.3, 0); scene.add(h); }
  });
  // the skyline: towers with lit windows in a ring past the edge of the map, nearer ones darker and more saturated
  const texA = windowsTexture(3), texB = windowsTexture(9);
  [[R0 + 62, 44, 0.3], [R0 + 105, 60, 0.55]].forEach(([r, n, t], li) => {
    [texA, texB].forEach((tex, ti) => {
      const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
      const mat = new THREE.MeshBasicMaterial({ map: tex, fog: false }); mat.userData.outlineParameters = NO_LINE;
      const half = Math.ceil(n / 2), inst = new THREE.InstancedMesh(geo, mat, half), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      const tones = ['#3d4a78', '#2f5a6e', '#6a5848', '#4a5068'];
      for (let i = 0; i < half; i++) {
        const k = i * 2 + ti, a = (k / n) * Math.PI * 2 + rand() * 0.04, rr = r + rand() * 10;
        const w = 5 + rand() * 7, h = (li ? 12 : 5) + rand() * (li ? 22 : 10), d = 4 + rand() * 5;
        e.set(0, -a + Math.PI / 2, 0); q.setFromEuler(e); M.compose(new THREE.Vector3(Math.cos(a) * rr, -1.3, Math.sin(a) * rr), q, new THREE.Vector3(w, h, d));
        inst.setMatrixAt(i, M); inst.setColorAt(i, haze(tones[k % 4], hz, t));
      }
      scene.add(inst);
    });
  });
  // a Ferris wheel past the north-east corner, turning slowly
  const fw = new THREE.Group(), wheel = new THREE.Group(), gold = toon('gold', '#d4af37'), steel = toon('metal', '#c9cfe0');
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(9, 0.25, 8, 48), gold));
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.12, 6, 48), steel));
  const cabCols = ['#f08ac0', '#4fd1f0', '#f6c45a', '#6fd6a0', '#f3a35c', '#7cc7f5'], cabs = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 5), steel); sp.rotation.z = a; sp.position.set(Math.cos(a + Math.PI / 2) * 4.5, Math.sin(a + Math.PI / 2) * 4.5, 0); wheel.add(sp);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), toon('accent', cabCols[i % 6])); cab.position.set(Math.cos(a) * 9, Math.sin(a) * 9 - 0.7, 0); wheel.add(cab); cabs.push(cab);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), toon('glow', '#ffdc8c')); bulb.position.set(Math.cos(a + 0.26) * 9.1, Math.sin(a + 0.26) * 9.1, 0.3); wheel.add(bulb);
  }
  wheel.position.y = 11; fw.add(wheel);
  [-1, 1].forEach((s) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 12.5, 6), steel); leg.position.set(s * 2.6, 5.4, 0); leg.rotation.z = s * 0.22; fw.add(leg); });
  fw.position.set(R0 + 16, -1.3, -(R0 + 14)); fw.lookAt(0, -1.3, 0); scene.add(fw);
  if (!RM) tickers.push((t) => { wheel.rotation.z = t * 0.08; cabs.forEach((c) => { c.rotation.z = -wheel.rotation.z; }); });
  // hot-air balloons drifting in slow circles
  const bal = [];
  [['#db4545', '#f6c45a'], ['#4fd1f0', '#f7f4ec'], ['#6fd6a0', '#d4af37']].forEach(([a, b], i) => {
    const g = new THREE.Group();
    const env = new THREE.Mesh(new THREE.SphereGeometry(2, 18, 14), toon('accent', a)); env.scale.set(1, 1.18, 1); g.add(env);
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.22, 6, 24), toon('accent', b)); band.rotation.x = Math.PI / 2; band.position.y = 0.2; g.add(band);
    const neck = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.4, 12), toon('accent', a)); neck.rotation.x = Math.PI; neck.position.y = -2.4; g.add(neck);
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.75), toon('wood', '#8c5c33')); basket.position.y = -3.6; g.add(basket);
    scene.add(g); bal.push({ g, r: R0 + 8 + i * 12, a: i * 2.1, h: 16 + i * 5, s: 0.012 + i * 0.004 });
  });
  const place = (t) => bal.forEach((b) => { const a = b.a + t * b.s; b.g.position.set(Math.cos(a) * b.r, b.h + Math.sin(t * 0.4 + b.a) * 1.2, Math.sin(a) * b.r); });
  place(0); if (!RM) tickers.push(place);
}

/* ---------- museum hall around a generic room ---------- */
function hallTexture(accent) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d');
  g.fillStyle = '#1d2748'; g.fillRect(0, 0, 512, 640);                      // wall
  g.fillStyle = '#141b36'; g.fillRect(0, 470, 512, 170);                     // wainscot
  g.fillStyle = '#d4af37'; g.fillRect(0, 462, 512, 8); g.fillRect(0, 70, 512, 5); // dado rail and picture rail
  // an arched window onto the night sky
  const wx = 60, wy = 120, ww = 170, wh = 300;
  g.save(); g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + ww / 2); g.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww, wy + wh); g.closePath(); g.clip();
  const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, '#0b1430'); sk.addColorStop(1, '#3a3f6e'); g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
  const rand = rnd(5); g.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) g.fillRect(wx + rand() * ww, wy + rand() * wh * 0.7, 2, 2);
  g.fillStyle = '#2b3360'; g.beginPath(); g.moveTo(wx, wy + wh); for (let x = 0; x <= ww; x += 17) g.lineTo(wx + x, wy + wh - 30 - rand() * 45); g.lineTo(wx + ww, wy + wh); g.fill();
  g.restore();
  g.strokeStyle = '#d4af37'; g.lineWidth = 9; g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + ww / 2); g.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(wx + ww, wy + wh); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh * 0.55); g.lineTo(wx + ww, wy + wh * 0.55); g.stroke();
  // a gold-framed panel in the room's colour
  const px = 300, py = 170, pw = 150, ph = 200;
  g.fillStyle = '#d4af37'; g.fillRect(px - 10, py - 10, pw + 20, ph + 20);
  const pg = g.createLinearGradient(px, py, px + pw, py + ph); pg.addColorStop(0, accent); pg.addColorStop(1, '#1d2748'); g.fillStyle = pg; g.fillRect(px, py, pw, ph);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(px + pw * 0.62, py + ph * 0.38, 38, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(px, py + ph * 0.7, pw, ph * 0.3);
  // wainscot panels
  g.strokeStyle = '#2f3a66'; g.lineWidth = 4; for (let x = 20; x < 512; x += 128) g.strokeRect(x, 500, 96, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function hall(ctx, o) {
  const { scene, toon, tickers } = ctx, RM = ctx.RM;
  const w = o.w, h = o.h, m = o.margin || 11, HW = w / 2 + m, HD = h / 2 + m, Y0 = -1.22, HGT = 11, bay = 8;
  // the hall floor: dark parquet the tray stands on
  const fc = document.createElement('canvas'); fc.width = fc.height = 256; const fg = fc.getContext('2d');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { fg.fillStyle = (x + y) % 2 ? '#3a2a1e' : '#45321f'; fg.fillRect(x * 64 + (y % 2) * 32, y * 32, 64, 32); fg.fillRect(x * 64 + (y % 2) * 32 - 256, y * 32, 64, 32); }
  fg.strokeStyle = 'rgba(0,0,0,.35)'; fg.lineWidth = 2; for (let y = 0; y <= 256; y += 32) { fg.beginPath(); fg.moveTo(0, y); fg.lineTo(256, y); fg.stroke(); }
  const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(HW / 3, HD / 3); ft.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW * 2, HD * 2), new THREE.MeshToonMaterial({ map: ft, gradientMap: ctx.gradient() }));
  floor.material.userData.outlineParameters = NO_LINE; floor.rotation.x = -Math.PI / 2; floor.position.y = Y0; floor.receiveShadow = true; scene.add(floor);
  // a gold-edged runner rug under the tray
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(w + 4, h + 4), flat('#5a1f2e', { fog: true })); rug.rotation.x = -Math.PI / 2; rug.position.y = Y0 + 0.01; scene.add(rug);
  const rugEdge = new THREE.Mesh(new THREE.PlaneGeometry(w + 4.6, h + 4.6), flat('#d4af37', { fog: true })); rugEdge.rotation.x = -Math.PI / 2; rugEdge.position.y = Y0 + 0.005; scene.add(rugEdge);
  // four inward-facing walls; the one nearest the camera is culled
  const tex = hallTexture(o.accent || '#4fd1f0');
  const wall = (len, x, z, ry) => {
    const t = tex.clone(); t.needsUpdate = true; t.repeat.x = Math.max(1, Math.round(len / bay));
    const mt = new THREE.MeshBasicMaterial({ map: t, fog: true }); mt.userData.outlineParameters = NO_LINE;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(len, HGT), mt); p.position.set(x, Y0 + HGT / 2, z); p.rotation.y = ry; scene.add(p);
  };
  wall(HW * 2, 0, -HD, 0); wall(HW * 2, 0, HD, Math.PI); wall(HD * 2, -HW, 0, Math.PI / 2); wall(HD * 2, HW, 0, -Math.PI / 2);
  // columns along the walls, and lanterns hanging between them
  const colM = toon('stone', '#e3d9c6'), capM = toon('gold', '#d4af37'), glowM = toon('glow', '#ffdc8c'), lanterns = [];
  const column = (x, z) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, HGT, 14), colM); c.position.set(x, Y0 + HGT / 2, z); scene.add(c);
    [Y0 + 0.2, Y0 + HGT - 0.2].forEach((y) => { const k = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 1.3), capM); k.position.set(x, y, z); scene.add(k); });
  };
  const nx = Math.max(2, Math.round((HW * 2) / bay)), nz = Math.max(2, Math.round((HD * 2) / bay));
  for (let i = 0; i <= nx; i++) { const x = -HW + (i * HW * 2) / nx; column(x, -HD + 0.6); column(x, HD - 0.6); }
  for (let j = 1; j < nz; j++) { const z = -HD + (j * HD * 2) / nz; column(-HW + 0.6, z); column(HW - 0.6, z); }
  const lantern = (x, z) => {
    const g = new THREE.Group(); const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4), capM); cord.position.y = 1.2; g.add(cord);
    const cage = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), capM); g.add(cage);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), glowM); g.add(bulb); g.add(glowSprite('#ffcf80', 3.2));
    g.position.set(x, Y0 + HGT - 2.6, z); scene.add(g); lanterns.push({ g, p: x * 0.3 + z * 0.17 });
  };
  for (let i = 0; i < nx; i++) { const x = -HW + ((i + 0.5) * HW * 2) / nx; lantern(x, -HD + 3); lantern(x, HD - 3); }
  if (!RM) tickers.push((t) => lanterns.forEach((l) => { l.g.rotation.z = Math.sin(t * 0.6 + l.p) * 0.035; }));
}

export function backdrop(ctx, kind, o) {
  o = o || {}; GRADIENT = ctx.gradient();
  if (kind === 'sky') sky(ctx, o); else if (kind === 'town') town(ctx, o); else if (kind === 'hall') hall(ctx, o);
}
