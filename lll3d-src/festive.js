/* Festive scenes (T34): each festival room gets a living diorama on a round museum plinth, drawn with the R1 pipeline.
   christmas  a winter village: snow falls and settles on roofs, the fir and the square; warm windows, a lit tree
   halloween  a pumpkin patch under an orange moon: carved jack-o'-lanterns flicker, ground fog drifts, bare trees
   lunar      a lantern street: red lanterns sway on strings, fireworks burst overhead
   midautumn  a moon garden: a huge full moon, sky lanterns rising, a still pond that mirrors them (high tier)
   holi       a sunny square: clouds of coloured powder burst and drift, petals on the ground
   obon       a river at dusk: tōrō nagashi lanterns drift on the water, a yagura tower hung with lanterns
   muertos    an ofrenda: candles flicker, a marigold path, papel picado banners sway
   hanukkah   a window at night: a menorah with its candles lit for the night, dreidels spinning, snow outside
   diwali     a courtyard of lights: rows of diyas, a rangoli, fireworks
   The scenes are illustrations, not records: the caption under each says what is shown. Drag to look around; it pauses
   when off screen; reduced motion stills every particle and the slow camera drift. */
import * as THREE from 'three';
import { OutlineEffect } from './outline.js';
import * as R1 from './r1.js';

const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);

export function festive(cv, kind, dep) {
  const toon = dep.toon;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const outline = new OutlineEffect(renderer, { defaultThickness: 0.004, defaultColor: [0.03, 0.04, 0.09] });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 400);
  const fx = R1.composer(renderer, outline, scene, camera);
  const tick = [];   // per-frame animators: f(t, dt)
  const lights = [];

  /* ---------- shared pieces ---------- */
  const glow = (c, i) => R1.glowMat(c, i);
  const add = (o, x, y, z) => { o.position.set(x || 0, y || 0, z || 0); scene.add(o); return o; };
  const mesh = (g, m, x, y, z, shadow) => { const o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = shadow !== false; o.receiveShadow = true; return o; };
  function sky(top, bottom, stars) {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(bottom) } },
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 a; uniform vec3 b; varying vec3 v; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-0.1, 0.7, v.y)), 1.0); }' });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), m));
    if (stars) { const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const th = Math.random() * 6.283, y = 0.15 + Math.random() * 0.85, r = Math.sqrt(1 - y * y); p.set([Math.cos(th) * r * 180, y * 180, Math.sin(th) * r * 180], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false }))); }
  }
  function plinth(groundRole, groundColor, r) {
    r = r || 9;
    add(mesh(new THREE.CylinderGeometry(r + 0.6, r + 0.9, 1.4, 64), toon('roof', '#1a2342')), 0, -0.72, 0);
    add(mesh(new THREE.TorusGeometry(r + 0.62, 0.09, 8, 96), toon('gold', '#d4af37'), 0, 0, 0, false), 0, -0.02, 0).rotation.x = Math.PI / 2;
    const g = add(mesh(new THREE.CylinderGeometry(r, r, 0.2, 64), toon(groundRole, groundColor)), 0, -0.1, 0); g.castShadow = false; return g;
  }
  function lightsUp(key, keyI, fill, fillI, ground) {
    scene.add(new THREE.HemisphereLight(fill, ground, fillI));
    const k = new THREE.DirectionalLight(key, keyI); k.position.set(-9, 14, 7); k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
    const sc = k.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; k.shadow.bias = -0.0005; k.shadow.normalBias = 0.03; scene.add(k);
  }
  function lamp(color, i, d, x, y, z) { if (lights.length >= 5) return null; const L = new THREE.PointLight(color, i, d || 9, 1.6); L.position.set(x, y, z); scene.add(L); lights.push(L); return L; }
  function house(x, z, w, d, h, wall, roof, ry) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.BoxGeometry(w, h, d), toon('stone', wall), 0, h / 2, 0));
    const rg = new THREE.CylinderGeometry(0.01, w * 0.74, h * 0.7, 4, 1); rg.rotateY(Math.PI / 4); const rf = mesh(rg, toon('roof', roof), 0, h + h * 0.35, 0); rf.scale.z = d / w; g.add(rf);
    const win = glow('#ffcf7a', 2.6);
    for (const sx of [-1, 1]) { const wv = mesh(new THREE.PlaneGeometry(w * 0.22, h * 0.26), win, sx * w * 0.24, h * 0.55, d / 2 + 0.01, false); g.add(wv); }
    g.add(mesh(new THREE.BoxGeometry(w * 0.22, h * 0.42, 0.06), toon('wood', '#6b4426'), 0, h * 0.21, d / 2 + 0.03));
    g.position.set(x, 0, z); g.rotation.y = ry || 0; scene.add(g); return g;
  }
  /* the Lab's own pine from the shared furniture kit, the same tree as in every other room */
  function fir(x, z, s, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = x * 1.7 + z; scene.add(g);
    dep.kit('museum').then(K => { const o = K.get('pine', { leaf: 'leaf|' + (col || '#3a7a50'), leafDark: 'leaf|' + new THREE.Color(col || '#3a7a50').multiplyScalar(0.72).getStyle() }); o.scale.setScalar(1.22 * s); g.add(o); }); return g; }
  function bareTree(x, z, s) { const g = new THREE.Group(), m = toon('wood', '#3b2a22'); g.add(mesh(new THREE.CylinderGeometry(0.1 * s, 0.2 * s, 2.4 * s, 7), m, 0, 1.2 * s, 0));
    for (let i = 0; i < 5; i++) { const b = mesh(new THREE.CylinderGeometry(0.03 * s, 0.07 * s, 1.2 * s, 5), m, 0, (1.3 + i * 0.2) * s, 0); b.rotation.z = (i % 2 ? 1 : -1) * (0.6 + Math.random() * 0.5); b.rotation.y = i * 1.3; b.position.x = Math.sin(b.rotation.z) * -0.5 * s; g.add(b); }
    g.position.set(x, 0, z); scene.add(g); return g; }
  function flicker(m, base, amp, speed) { const seed = Math.random() * 100; tick.push(t => { m.emissiveIntensity = base + (RM ? 0 : amp * (Math.sin(t * speed + seed) * 0.5 + Math.sin(t * speed * 2.7 + seed * 2) * 0.3 + Math.sin(t * speed * 6.1) * 0.2)); }); }
  function lantern(color, r, h) { const g = new THREE.Group(), m = glow(color, 1.5); g.add(halo(color, r * 7, 0.42)); g.add(mesh(new THREE.SphereGeometry(r, 16, 12), m, 0, 0, 0, false)); g.children[0].scale.y = h || 1.15;
    g.add(mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, r * 0.18, 12), toon('gold', '#d4af37'), 0, r * (h || 1.15), 0, false)); g.add(mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, r * 0.18, 12), toon('gold', '#d4af37'), 0, -r * (h || 1.15), 0, false));
    g.userData.m = m; return g; }
  function string(points, sag, color) { const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 5), toon('metal', color || '#2a2a2a')); scene.add(m); return curve; }
  /* particles: bursts (fireworks), puffs (powder), rising (sky lanterns) */
  function fireworks(colors, count) {
    const N = 140, bursts = [];
    for (let b = 0; b < (count || 3); b++) {
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = [];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const m = new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
      const B = { g, m, vel, pos, col, t: -b * 1.4 - 0.5, life: 2.6 };
      B.reset = () => { const c = new THREE.Color(colors[Math.floor(Math.random() * colors.length)]), o = new THREE.Vector3(rnd(-6, 6), rnd(8, 12), rnd(-7, -2));
        for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(rnd(2.2, 3.4)); vel[i] = v; pos.set([o.x, o.y, o.z], i * 3); const cc = c.clone().offsetHSL(rnd(-0.03, 0.03), 0, rnd(-0.1, 0.15)); col.set([cc.r, cc.g, cc.b], i * 3); }
        g.attributes.color.needsUpdate = true; B.t = 0; };
      B.reset(); bursts.push(B);
    }
    tick.push((t, dt) => { if (RM) { bursts.forEach(B => { B.m.opacity = 0.9; }); return; }
      bursts.forEach(B => { B.t += dt; if (B.t < 0) { B.m.opacity = 0; return; } if (B.t > B.life) { B.reset(); B.t = -rnd(0.3, 1.6); return; }
        const k = B.t / B.life; B.m.opacity = (1 - k) * (1 - k);
        for (let i = 0; i < N; i++) { const v = B.vel[i]; v.y -= 2.2 * dt; v.multiplyScalar(1 - 0.9 * dt); B.pos[i * 3] += v.x * dt; B.pos[i * 3 + 1] += v.y * dt; B.pos[i * 3 + 2] += v.z * dt; }
        B.g.attributes.position.needsUpdate = true; }); });
  }
  let puffTex = null;
  function puffTexture() { if (puffTex) return puffTex; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    puffTex = new THREE.CanvasTexture(c); return puffTex; }
  function halo(color, size, op) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexture(), color: new THREE.Color(color), transparent: true, opacity: op || 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.set(size, size, 1); return sp; }
  function fog(color, n, y, spread) { const mats = [];
    for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: puffTexture(), color: new THREE.Color(color), transparent: true, opacity: 0.14, depthWrite: false });
      const s = new THREE.Sprite(m); const a = Math.random() * 6.28, r = Math.random() * spread; s.position.set(Math.cos(a) * r, y + Math.random() * 0.4, Math.sin(a) * r); const sz = rnd(4, 7.5); s.scale.set(sz, sz * 0.32, 1); scene.add(s);
      s.userData = { a, r, sp: rnd(0.03, 0.08) * (Math.random() < 0.5 ? -1 : 1) }; mats.push(s); }
    tick.push((t, dt) => { if (RM) return; mats.forEach(s => { s.userData.a += s.userData.sp * dt; s.position.x = Math.cos(s.userData.a) * s.userData.r; s.position.z = Math.sin(s.userData.a) * s.userData.r; }); });
  }
  function moon(color, size, x, y, z, halo) { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), fog: false }); const d = new THREE.Mesh(new THREE.CircleGeometry(size, 48), m); d.position.set(x, y, z); d.lookAt(0, 2, 0); scene.add(d);
    if (halo) { const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexture(), color: new THREE.Color(color), transparent: true, opacity: 0.45, depthWrite: false, fog: false })); hs.position.copy(d.position); hs.scale.set(size * 5, size * 5, 1); scene.add(hs); }
    return d; }

  /* ---------- the scenes ---------- */
  let caption = '', snow = null, camR = 17, camH = 7.5, look = new THREE.Vector3(0, 1.6, 0);
  const S = {
    christmas() {
      sky('#0a1430', '#2a3c6a', true); lightsUp('#cfdcff', 1.2, '#9fb6ff', 0.75, '#c9d4e6'); plinth('path', '#d9d2c4');
      house(-4.6, -2.6, 2.6, 2.2, 2.1, '#e8dcc4', '#7a3a3a', 0.35); house(4.4, -3.0, 3.0, 2.4, 2.4, '#d9c8a8', '#3a4a7a', -0.4); house(-1.4, -5.6, 2.4, 2.0, 2.6, '#efe2c8', '#5a3a2a', 0.1); house(5.6, 2.6, 2.2, 2.0, 1.9, '#e3d2b4', '#2f5a46', -1.2);
      for (const [x, z, s] of [[-6.6, 2.2, 0.9], [-5.4, 4.8, 0.75], [2.6, -6.6, 0.8], [7.2, -0.6, 0.7], [-7.4, -1.2, 0.7]]) fir(x, z, s, '#2a5e3e');
      // the town tree with twinkling bulbs and a star
      const tree = fir(0, 0.6, 1.6, '#2f6b45'), bulbs = [], cols = ['#ff5a4a', '#ffd36a', '#5ad1ff', '#7dff9a', '#ff8ad8'];
      for (let i = 0; i < 46; i++) { const h = rnd(0.5, 3.6), rr = (1.75 - h * 0.42) * 1.0 + 0.05, a = i * 2.4; const m = glow(cols[i % cols.length], 2.2);
        const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), m, Math.cos(a) * rr, 1.2 + h, Math.sin(a) * rr, false); tree.add(b); bulbs.push(m); }
      const star = mesh(new THREE.OctahedronGeometry(0.28, 0), glow('#ffe39a', 3.2), 0, 5.75, 0, false); tree.add(star);
      tick.push(t => { bulbs.forEach((m, i) => { m.emissiveIntensity = RM ? 2 : 1.2 + 1.4 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7)); }); if (!RM) star.rotation.y = t * 0.6; });
      lamp('#ffcf7a', 7, 8, 0, 2.5, 2.5); lamp('#ffcf7a', 5, 7, -4.6, 1.4, -1.2); lamp('#ffcf7a', 5, 7, 4.4, 1.4, -1.6);
      snow = R1.snowfall(2600); snow.material.uniforms.uCam.value.set(0, 0, 0); scene.add(snow); R1.U.uSnow.value = RM ? 1 : 0.35;
      caption = 'A winter village on Christmas Eve. Snow falls and settles on the roofs, the firs and the square; the town tree twinkles and the windows glow.';
    },
    halloween() {
      sky('#120c24', '#5a2a20', true); lightsUp('#ffb070', 0.7, '#5a4a8a', 0.55, '#2a1a14'); plinth('soil', '#4a3a2a');
      moon('#ffb35a', 1.9, -6, 9.2, -24, true); camH = 4.6; look.set(0, 3.2, 0);
      for (const [x, z, s] of [[-5.8, -3.8, 1.2], [5.4, -4.6, 1.35], [-3, -6.4, 1], [6.6, 1.6, 1.05]]) bareTree(x, z, s);
      house(0.4, -5.8, 3, 2.4, 2.6, '#5a5068', '#2a2438', 0.1);
      const pumpkinM = toon('accent', '#e8742a'); const faceM = glow('#ffb347', 2.8);
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + 0.3, r = rnd(2.4, 6.2), x = Math.cos(a) * r, z = Math.sin(a) * r + 1, s = rnd(0.45, 0.8);
        const g = new THREE.Group(); const body = mesh(new THREE.SphereGeometry(s, 18, 12), pumpkinM, 0, s * 0.8, 0); body.scale.y = 0.78; g.add(body);
        g.add(mesh(new THREE.CylinderGeometry(s * 0.08, s * 0.1, s * 0.35, 6), toon('leaf', '#4a6a2a'), 0, s * 1.5, 0));
        const face = new THREE.Group(); for (const ex of [-0.34, 0.34]) { const eye = mesh(new THREE.CircleGeometry(s * 0.2, 3), faceM, ex * s, s * 0.98, s * 0.78, false); eye.rotation.z = Math.PI / 2 * (ex < 0 ? 1 : -1) + Math.PI / 6; face.add(eye); }
        const nose = mesh(new THREE.CircleGeometry(s * 0.1, 3), faceM, 0, s * 0.78, s * 0.8, false); face.add(nose);
        const mouth = mesh(new THREE.PlaneGeometry(s * 0.72, s * 0.16), faceM, 0, s * 0.56, s * 0.76, false); face.add(mouth); g.add(face);
        const hl = halo('#ff9a3a', s * 3.2, 0.35); hl.position.set(0, s * 0.8, s * 0.9); g.add(hl);
        g.position.set(x, 0, z); g.rotation.y = rnd(-0.6, 0.6) + (z < -1 ? 0 : 0); scene.add(g); }
      flicker(faceM, 2.4, 1.1, 7);
      lamp('#ff9a3a', 6, 9, 0, 1.2, 2); lamp('#ff9a3a', 4, 8, -3, 1, -1); fog('#8f7fb0', 34, 0.18, 7.8);
      caption = 'A pumpkin patch on Halloween night. Carved jack-o\u2019-lanterns flicker under an orange moon while ground fog drifts between the bare trees.';
    },
    lunar() {
      sky('#120a1e', '#5a1424', true); lightsUp('#ffd0a0', 0.8, '#7a4a6a', 0.6, '#2a1210'); plinth('path', '#c9b89a');
      house(-4.8, -3.6, 3.2, 2.4, 2.4, '#d8c4a0', '#7a1f1f', 0.25); house(4.8, -3.8, 3.2, 2.4, 2.4, '#d8c4a0', '#7a1f1f', -0.25); house(0, -6.2, 3.6, 2.4, 2.8, '#e0ccaa', '#8a2424', 0);
      const ls = [];
      for (const row of [[[-6, 4.2, 2], [0, 3.6, 1], [6, 4.2, 2]], [[-6, 4.6, -1.4], [0, 4.0, -2.2], [6, 4.6, -1.4]]]) {
        const curve = string(row, 0, '#3a1a14');
        for (let i = 1; i < 8; i++) { const p = curve.getPoint(i / 8); const L = lantern('#e0241a', 0.32, 1.2); L.position.set(p.x, p.y - 0.45, p.z); scene.add(L); ls.push(L);
          const tassel = mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.3, 5), toon('gold', '#d4af37'), 0, -0.55, 0, false); L.add(tassel); } }
      tick.push(t => { if (RM) return; ls.forEach((L, i) => { L.rotation.z = Math.sin(t * 1.3 + i) * 0.08; L.rotation.x = Math.cos(t * 1.1 + i * 0.7) * 0.05; }); });
      lamp('#ff5a3a', 6, 10, 0, 3, 1); lamp('#ff5a3a', 4, 8, -5, 3, 0.5); lamp('#ff5a3a', 4, 8, 5, 3, 0.5);
      fireworks(['#ff4a3a', '#ffd36a', '#ff8a4a', '#fff1b0'], 3);
      caption = 'A lantern street for the Lunar New Year: strings of red lanterns sway between the houses and fireworks burst overhead.';
    },
    midautumn() {
      sky('#0a1430', '#24345e', true); lightsUp('#e6eeff', 1.0, '#8fa6e0', 0.6, '#1a2030'); plinth('turf', '#3f6a46');
      moon('#fff3d0', 2.6, 5, 9.6, -26, true); camH = 4.6; look.set(0, 3.4, 0);
      const pond = mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.06, 48), toon('glass', '#3a6a9a'), 0, 0.03, 1.6, false); scene.add(pond);
      const mr = R1.mirror(6.8, 6.8, '#8fa6c8', renderer); if (mr) { mr.geometry.dispose(); mr.geometry = new THREE.CircleGeometry(3.4, 48); mr.position.set(0, 0.04, 1.6); scene.add(mr); pond.material = pond.material.clone(); pond.material.opacity = 0.35; }
      for (const [x, z] of [[-5.6, -3], [5.8, -2.6], [-3, -6], [3.4, -6.2]]) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 7), toon('wood', '#4a3424'), 0, 1.1, 0)); g.add(mesh(new THREE.SphereGeometry(1.3, 14, 10), toon('leaf', '#2f5a3e'), 0, 2.7, 0)); g.position.set(x, 0, z); scene.add(g); }
      const pav = new THREE.Group(); for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) pav.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 2, 8), toon('wood', '#7a2a1a'), x, 1, z));
      const proof = new THREE.CylinderGeometry(0.01, 2.2, 1, 4); proof.rotateY(Math.PI / 4); pav.add(mesh(proof, toon('roof', '#2a3a5a'), 0, 2.5, 0)); pav.position.set(-4.6, 0, 2.8); scene.add(pav);
      const sky0 = [];
      for (let i = 0; i < 16; i++) { const L = lantern(['#ffb04a', '#ff8a3a', '#ffd36a'][i % 3], 0.22, 1.3); L.position.set(rnd(-6, 6), rnd(1, 12), rnd(-6, 3)); L.userData.v = rnd(0.25, 0.5); L.userData.ph = Math.random() * 6; scene.add(L); sky0.push(L); }
      tick.push((t, dt) => { if (RM) return; sky0.forEach(L => { L.position.y += L.userData.v * dt; L.position.x += Math.sin(t * 0.3 + L.userData.ph) * 0.12 * dt; if (L.position.y > 14) { L.position.y = 0.6; L.position.x = rnd(-5, 5); L.position.z = rnd(-5, 3); } }); });
      for (let i = 0; i < 5; i++) { const L = lantern('#ff6a3a', 0.26, 1.2); L.position.set(-4.6 + (i - 2) * 0.5, 1.9, 2.8 + (i % 2 ? 0.9 : -0.9)); scene.add(L); }
      lamp('#ffb04a', 5, 9, -4.6, 2, 2.8); lamp('#fff3d0', 2, 14, 0, 6, 2);
      caption = 'A moon garden at the Mid-Autumn Festival: the full moon rises, lanterns drift upward and the still pond mirrors the night.';
    },
    holi() {
      sky('#6fb6f0', '#ffe7c0', false); lightsUp('#fff1d8', 2.6, '#bfe0ff', 1.0, '#c9a27a'); plinth('path', '#e8d7b6'); camH = 6.5;
      house(-4.6, -3.6, 3, 2.4, 2.4, '#f4d6a8', '#c9542a', 0.3); house(4.6, -3.8, 3, 2.4, 2.6, '#f0c8d0', '#2a7a8a', -0.3); house(0, -6.2, 3.4, 2.2, 2.4, '#fff0c8', '#e0a82a', 0);
      const petals = new THREE.InstancedMesh(new THREE.CircleGeometry(0.09, 6), toon('accent', '#ffffff'), 400), mm = new THREE.Matrix4(), col = new THREE.Color(), pc = ['#ff4fa0', '#ffd23a', '#3ad1ff', '#7ae04a', '#ff7a2a', '#a05aff'];
      for (let i = 0; i < 400; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 8; mm.makeRotationX(-Math.PI / 2).setPosition(Math.cos(a) * r, 0.02, Math.sin(a) * r); petals.setMatrixAt(i, mm); petals.setColorAt(i, col.set(pc[i % pc.length])); }
      petals.receiveShadow = true; scene.add(petals);
      const puffs = [];
      for (let i = 0; i < 26; i++) { const m = new THREE.SpriteMaterial({ map: puffTexture(), color: new THREE.Color(pc[i % pc.length]), transparent: true, opacity: 0, depthWrite: false }); const s = new THREE.Sprite(m); scene.add(s);
        s.userData = { t: -i * 0.35, life: rnd(2.6, 4) }; s.userData.reset = () => { s.position.set(rnd(-5.5, 5.5), rnd(0.6, 1.6), rnd(-4, 4)); s.userData.v = new THREE.Vector3(rnd(-0.4, 0.4), rnd(0.5, 1.1), rnd(-0.4, 0.4)); s.userData.t = 0; }; s.userData.reset(); puffs.push(s); }
      tick.push((t, dt) => { puffs.forEach(s => { const u = s.userData; if (RM) { s.material.opacity = 0.5; s.scale.setScalar(2.2); return; } u.t += dt; if (u.t < 0) return; if (u.t > u.life) { u.reset(); return; }
        const k = u.t / u.life; s.material.opacity = Math.sin(Math.PI * Math.min(1, k * 1.3)) * 0.75; s.scale.setScalar(0.6 + k * 3.4); s.position.addScaledVector(u.v, dt * (1 - k)); }); });
      caption = 'A square on the morning of Holi: clouds of coloured powder burst and drift over the square, and flower petals cover the ground.';
    },
    obon() {
      sky('#141a3a', '#e07a4a', true); lightsUp('#ffb88a', 0.9, '#7a8ad0', 0.6, '#1a1a24'); plinth('turf', '#3a5a3a');
      const river = mesh(new THREE.BoxGeometry(18, 0.05, 4.2), toon('glass', '#2a4a7a'), 0, 0.04, 2.6, false); scene.add(river);
      const mr = R1.mirror(18, 4.2, '#7f90b8', renderer); if (mr) { mr.position.set(0, 0.07, 2.6); scene.add(mr); river.material = river.material.clone(); river.material.opacity = 0.35; }
      const ls = [];
      for (let i = 0; i < 18; i++) { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.3, 0.05, 0.3), toon('wood', '#6b4426'), 0, 0, 0, false));
        const m = glow(i % 3 ? '#ffd38a' : '#ff9a5a', 2.6); g.add(mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), m, 0, 0.18, 0, false));
        g.position.set(rnd(-8, 8), 0.1, 2.6 + rnd(-1.5, 1.5)); g.userData = { v: rnd(0.25, 0.45), ph: Math.random() * 6, m }; scene.add(g); ls.push(g); flicker(m, 2.4, 0.6, 3); }
      tick.push((t, dt) => { if (RM) return; ls.forEach(g => { g.position.x += g.userData.v * dt; g.position.y = 0.1 + Math.sin(t * 1.4 + g.userData.ph) * 0.02; g.rotation.y += 0.1 * dt; if (g.position.x > 8.5) g.position.x = -8.5; }); });
      // the yagura: the stage tower for the Bon Odori, hung with lanterns
      const y = new THREE.Group(); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) y.add(mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), toon('wood', '#7a5a3a'), x, 1.2, z));
      y.add(mesh(new THREE.BoxGeometry(2.4, 0.14, 2.4), toon('wood', '#8a6a44'), 0, 1.4, 0)); const yr = new THREE.CylinderGeometry(0.01, 1.9, 0.8, 4); yr.rotateY(Math.PI / 4); y.add(mesh(yr, toon('roof', '#3a2a2a'), 0, 2.8, 0));
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const L = lantern('#ffeed0', 0.17, 1.25); L.position.set(Math.cos(a) * 1.3, 2.15, Math.sin(a) * 1.3); y.add(L); }
      y.position.set(0, 0, -3.6); scene.add(y);
      for (const [x, z] of [[-6, -3.8], [6, -3.4], [-4, -6.2], [4.2, -6.4]]) fir(x, z, 0.9, '#2a4e3a');
      lamp('#ffd38a', 5, 9, 0, 1.2, 2.6); lamp('#ffeed0', 4, 8, 0, 2.4, -3.6);
      caption = 'A river at dusk on the last night of Obon. T\u014dr\u014d nagashi lanterns drift on the water while lanterns hang from the yagura where the Bon Odori is danced.';
    },
    muertos() {
      sky('#1a0e2a', '#6a2a3a', true); lightsUp('#ffc08a', 0.7, '#8a5a9a', 0.55, '#2a1a14'); plinth('path', '#c9a882');
      // the ofrenda: stepped altar with candles, marigolds and pan de muerto
      const alt = new THREE.Group(), cloth = ['#f4f0e6', '#e84a8a', '#f4a23a'];
      for (let i = 0; i < 3; i++) alt.add(mesh(new THREE.BoxGeometry(5 - i * 1.2, 0.7, 1.6 - i * 0.35), toon('stone', cloth[i]), 0, 0.35 + i * 0.7, -i * 0.3));
      const flames = [];
      for (let i = 0; i < 14; i++) { const tier = i % 3, x = (i / 13 - 0.5) * (4.4 - tier * 1.2), z = 0.62 - tier * 0.5;
        const c = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 8), toon('stone', '#f6efe0'), x, 0.86 + tier * 0.7, z); alt.add(c);
        const fm = glow('#ffb347', 3); const f = mesh(new THREE.ConeGeometry(0.05, 0.14, 8), fm, x, 1.1 + tier * 0.7, z, false); alt.add(f); flames.push(f); flicker(fm, 2.6, 1.2, 9);
        const h = halo('#ffb347', 0.75, 0.45); h.position.set(x, 1.12 + tier * 0.7, z + 0.02); alt.add(h); }
      tick.push(t => { if (RM) return; flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 11 + i * 2) * 0.18; }); });
      alt.position.set(0, 0, -3.4); scene.add(alt);
      // marigold path
      const mg = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 0), toon('accent', '#ffffff'), 220), mm = new THREE.Matrix4(), col = new THREE.Color();
      for (let i = 0; i < 220; i++) { const u = Math.random(), x = Math.sin(u * 5) * 1.2 + rnd(-0.5, 0.5), z = 6 - u * 8.4; mm.makeScale(1, 0.7, 1).setPosition(x, 0.06, z); mg.setMatrixAt(i, mm); mg.setColorAt(i, col.set(Math.random() < 0.7 ? '#ff9a1a' : '#ffc21a')); }
      scene.add(mg);
      // papel picado banners on two strings
      const flags = [], pc = ['#e84a8a', '#3ad1c8', '#f4d23a', '#8a5aff', '#ff6a3a', '#5ad16a'];
      for (const row of [[[-6, 3.6, -1], [0, 3.2, -1.4], [6, 3.6, -1]], [[-6, 4.2, -4.6], [0, 3.8, -4.8], [6, 4.2, -4.6]]]) { const cu = string(row, 0, '#3a2a2a');
        for (let i = 1; i < 14; i++) { const p = cu.getPoint(i / 14); const m = toon('accent', pc[i % pc.length]).clone(); m.side = THREE.DoubleSide; m.transparent = true; m.opacity = 0.92; m.userData.outlineParameters = { visible: false };
          const f = mesh(new THREE.PlaneGeometry(0.62, 0.48), m, p.x, p.y - 0.28, p.z, false); scene.add(f); flags.push(f); } }
      tick.push(t => { if (RM) return; flags.forEach((f, i) => { f.rotation.x = Math.sin(t * 2 + i * 0.6) * 0.25; }); });
      lamp('#ffb347', 6, 9, 0, 1.6, -2.4); lamp('#ffb347', 3, 7, 0, 0.6, 2);
      caption = 'An ofrenda for the Day of the Dead: candles flicker on the stepped altar, a path of marigolds leads to it and papel picado banners sway overhead.';
    },
    hanukkah() {
      sky('#0a1230', '#22325a', true); lightsUp('#cfdcff', 0.8, '#7a8ac0', 0.5, '#1a1a24'); plinth('path', '#cfc4b2');
      // a window wall with snow outside, the menorah on the sill
      const wall = mesh(new THREE.BoxGeometry(11, 5, 0.4), toon('stone', '#3a4468'), 0, 2.5, -2.6); scene.add(wall);
      const winM = toon('glass', '#7aa0d8'); const w = mesh(new THREE.BoxGeometry(5.2, 2.6, 0.1), winM, 0, 2.7, -2.38, false); scene.add(w);
      scene.add(mesh(new THREE.BoxGeometry(6, 0.24, 1), toon('wood', '#6b4426'), 0, 1.3, -2));
      const night = 1 + Math.floor(Math.random() * 8);   // a random night of the eight; the shamash is always lit
      const men = new THREE.Group(), gold = toon('gold', '#d4af37');
      men.add(mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.16, 16), gold, 0, 0.08, 0)); men.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.0, 10), gold, 0, 0.6, 0));
      men.add(mesh(new THREE.BoxGeometry(3.2, 0.1, 0.12), gold, 0, 1.1, 0));
      for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.38, sh = i === 4, y = sh ? 1.45 : 1.25;
        men.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), gold, x, y - 0.12, 0));
        men.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), toon('stone', '#9ac4ff'), x, y + 0.06, 0));
        const rank = i > 4 ? 8 - i : 7 - i, lit = sh || rank < night;   // candles are added from the right, one more each night
        if (lit) { const fm = glow('#ffc04a', 3); const f = mesh(new THREE.ConeGeometry(0.045, 0.15, 8), fm, x, y + 0.29, 0, false); men.add(f); flicker(fm, 2.6, 1, 9); const h = halo('#ffb347', 0.42, 0.3); h.position.set(x, y + 0.3, 0.02); men.add(h); } }
      men.position.set(0, 1.42, -2); scene.add(men);
      const dreidels = [];
      for (const [x, z] of [[-1.4, 1.2], [1.6, 0.4], [0.2, 2.6]]) { const d = new THREE.Group(); d.add(mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), toon('accent', '#3a7ad8'), 0, 0.42, 0)); d.add(mesh(new THREE.ConeGeometry(0.25, 0.3, 4), toon('accent', '#3a7ad8'), 0, 0.12, 0)); d.children[1].rotation.x = Math.PI; d.children[1].rotation.y = Math.PI / 4;
        d.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 6), toon('wood', '#d8b46a'), 0, 0.7, 0)); d.position.set(x, 0, z); scene.add(d); dreidels.push(d); }
      tick.push((t, dt) => { if (RM) return; dreidels.forEach((d, i) => { d.rotation.y += (8 + i * 2) * dt; d.rotation.z = Math.sin(t * 3 + i) * 0.12; }); });
      lamp('#ffc04a', 6, 8, 0, 3, -1.2); lamp('#ffc04a', 3, 7, 0, 1.2, 1.6); camR = 12; camH = 4.2; look.set(0, 2.2, -1.2);
      caption = 'A window on a night of Hanukkah: the menorah is lit for night ' + night + ' of eight with the shamash, the helper candle, above the rest; dreidels spin on the floor.';
    },
    diwali() {
      sky('#0e0a24', '#3a1a4a', true); lightsUp('#ffc08a', 0.6, '#6a5aa0', 0.45, '#1a1010'); plinth('path', '#c9b08a');
      // rangoli: a painted disc of colour rings and petals
      const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256);
      const rc = ['#ff4a8a', '#ffd23a', '#3ad1c8', '#ff7a2a', '#8a5aff', '#5ad16a'];
      for (let ring = 6; ring >= 1; ring--) { x.fillStyle = rc[ring % rc.length]; x.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, a2 = (k + 0.5) / 16 * 6.283, r1 = ring * 38, r2 = ring * 38 + 18; x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2); } x.closePath(); x.fill(); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const rg = mesh(new THREE.CircleGeometry(2.4, 48), new THREE.MeshToonMaterial({ map: tx, gradientMap: dep.gradient() }), 0, 0.02, 1.4, false); rg.rotation.x = -Math.PI / 2; scene.add(rg);
      house(-4.6, -3.8, 3.2, 2.4, 2.4, '#e8d2a8', '#8a3a2a', 0.3); house(4.6, -3.8, 3.2, 2.4, 2.6, '#f0d8b8', '#3a2a6a', -0.3);
      // rows of diyas along the steps and the edge of the square
      const diyaM = toon('stone', '#b8642a');
      for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, r = 7.6, dx = Math.cos(a) * r, dz = Math.sin(a) * r; const g = new THREE.Group();
        g.add(mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, 6.283, Math.PI / 2, Math.PI / 2), diyaM, 0, 0.26, 0)); const fm = glow('#ffc04a', 3); g.add(mesh(new THREE.ConeGeometry(0.06, 0.22, 8), fm, 0, 0.4, 0, false)); flicker(fm, 2.6, 1, 8); const hl = halo('#ffb347', 1.1, 0.5); hl.position.y = 0.42; g.add(hl);
        g.position.set(dx, 0, dz); scene.add(g); }
      for (let i = 0; i < 10; i++) { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, 6.283, Math.PI / 2, Math.PI / 2), diyaM, 0, 0.26, 0)); const fm = glow('#ffc04a', 3); g.add(mesh(new THREE.ConeGeometry(0.06, 0.22, 8), fm, 0, 0.4, 0, false)); flicker(fm, 2.6, 1, 8); const hl = halo('#ffb347', 1.1, 0.5); hl.position.y = 0.42; g.add(hl);
        g.position.set(Math.cos(i / 10 * 6.283) * 2.8, 0, 1.4 + Math.sin(i / 10 * 6.283) * 2.8); scene.add(g); }
      lamp('#ffb347', 6, 9, 0, 1.4, 1.4); lamp('#ffb347', 4, 10, 0, 2, -3);
      fireworks(['#ffd36a', '#ff6ab0', '#6ad1ff', '#ffffff'], 3);
      caption = 'A courtyard of lights for Diwali: rows of clay diyas glow around a painted rangoli while fireworks burst over the rooftops.';
    }
  };
  (S[kind] || S.christmas)();
  scene.fog = new THREE.Fog(kind === 'holi' ? '#ffe7c0' : '#141a34', 30, 120);

  /* ---------- camera: a slow drift around the plinth; drag to look around ---------- */
  const st = { yaw: 0.35, pitch: Math.atan2(camH, camR), dist: Math.hypot(camR, camH), drag: null, idle: 0 };
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { st.drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener('pointermove', e => { if (!st.drag || st.drag.id !== e.pointerId) return; st.yaw -= (e.clientX - st.drag.x) * 0.006; st.pitch = Math.max(0.12, Math.min(1.0, st.pitch + (e.clientY - st.drag.y) * 0.004)); st.drag.x = e.clientX; st.drag.y = e.clientY; st.idle = 0; });
  const end = () => { st.drag = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); st.dist = Math.max(8, Math.min(26, st.dist * (e.deltaY > 0 ? 1.08 : 0.93))); }, { passive: false });
  function size() { const w = cv.clientWidth || 800, h = cv.clientHeight || 450; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 1.75)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 640 ? 52 : 42; camera.updateProjectionMatrix(); if (fx) fx.size(w, h, renderer.getPixelRatio()); }
  size(); addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(size).observe(cv);
  const clock = new THREE.Clock(); let running = true, visible = true, paused = false;
  if (window.IntersectionObserver) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && running && !paused) { clock.getDelta(); requestAnimationFrame(frame); } }, { threshold: 0.05 }).observe(cv);
  function frame() {
    if (!running || !visible || paused || document.hidden) return;
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    if (!RM) { R1.U.uTime.value += dt; st.idle += dt; if (!st.drag && st.idle > 2.5) st.yaw += dt * 0.05; }
    if (snow && !RM && R1.U.uSnow.value < 1 && kind === 'christmas') R1.U.uSnow.value = Math.min(1, R1.U.uSnow.value + dt / 60);   // settles over about a minute
    tick.forEach(f => f(t, dt));
    camera.position.set(look.x + Math.sin(st.yaw) * Math.cos(st.pitch) * st.dist, look.y + Math.sin(st.pitch) * st.dist, look.z + Math.cos(st.yaw) * Math.cos(st.pitch) * st.dist);
    camera.lookAt(look);
    if (fx) fx.render(); else outline.render(scene, camera);
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && running && visible && !paused) { clock.getDelta(); requestAnimationFrame(frame); } });
  requestAnimationFrame(frame);
  return {
    caption,
    pause: on => { paused = on; if (!on && visible) { clock.getDelta(); requestAnimationFrame(frame); } else if (on) { if (fx) fx.render(); else outline.render(scene, camera); } },
    stop: () => { running = false; renderer.dispose(); }
  };
}
