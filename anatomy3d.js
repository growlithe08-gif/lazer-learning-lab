/* Anatomy page: the 3D model view.
   Real meshes come from BodyParts3D (CC BY 4.0), packed by us into six files that load only when a mode needs them.
   A few big organs the dataset lacks (lungs, liver, thyroid, spinal cord, abdominal muscles) are simplified stand-ins. */
(function () {
  const THREE_URL = 'vendor/three-0.128.0/three.min.js';
  const ORBIT_URL = 'vendor/three-0.128.0/OrbitControls.js';
  const A4 = n => (n + 3) & ~3;
  const api = window.ANAT3D = { ready: false, active: false, parts: {}, presets: [] };
  let T, scene, camera, renderer, controls, host, raf = 0, ray, manifest, tip, resizeObs;
  const groupBuf = {}, groupLoad = {}, reg = api.parts, meshes = {};   // meshes: manifest index -> THREE.Mesh
  let interactive = [], tween = null, hoverId = null, lastPick = 0, ghostMat;
  const callbacks = { hover: () => {}, select: () => {}, onFrame: () => {} };
  api.bind = (cb) => Object.assign(callbacks, cb);

  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); }); }
  async function fetchBuf(url) {
    const r = await fetch(url); if (!r.ok) throw new Error('Could not load ' + url + ' (' + r.status + ')');
    const buf = await r.arrayBuffer(), u = new Uint8Array(buf);
    if (u[0] === 0x1f && u[1] === 0x8b) {   // gzip: unpack in the browser
      if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot unpack the 3D files. Please use a recent version of Chrome, Edge, Firefox, or Safari.');
      return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
    return buf;
  }

  /* ---------- text for parts that come only from the 3D model ---------- */
  function genericText(e) {
    const id = e.id, n = (e.n || '').toLowerCase();
    if (/sesamoid/.test(n)) return 'A small sesamoid bone, set into a tendon under the base of the big toe. It protects the tendon and helps the toe push off the ground. These are not usually counted among the 206 bones.';
    if (/costal cartilage/.test(n)) return 'Costal cartilage joins the front end of a rib to the breastbone, or to the rib above. It is flexible, so the chest can expand when you breathe. Cartilage is not bone, so it is not one of the 206.';
    if (id === 'x-discs') return 'Intervertebral discs are tough, spongy cushions between the vertebrae. They absorb shocks and let the spine bend. They are not bones.';
    if (/tooth/.test(n)) return 'A tooth. Teeth are covered in enamel, the hardest substance in the body. A full adult set has 32 teeth, including four wisdom teeth, which this model does not show.';
    if (/gingiva/.test(n)) return 'The gums, or gingiva, are the soft tissue that holds the teeth in place around the jaw.';
    if (/gland/.test(n)) return 'A salivary gland. It makes saliva, which moistens food and starts to break down starch. The glands under the jaw and tongue are two of the three main pairs.';
    if (id === 'x-bile') return 'A network of small tubes, the bile ducts, that carries bile from the liver to the gallbladder and the small intestine. This piece also includes the caudate lobe, a small part of the liver, and the main duct of the pancreas.';
    if (id === 'x-bronchial') return 'The airways inside the lungs. The two main bronchi divide again and again into thousands of smaller tubes that end in tiny air sacs, where oxygen passes into the blood. The 3D dataset shows these branching airways but not the surface of the lungs.';
    if (id === 'x-nasalcart') return 'The flexible cartilages that shape the nose. The upper part of the nose is bone, but most of its shape comes from cartilage.';
    if (/^x-lung/.test(id)) return 'The lungs are the main organs of breathing. The right lung has three lobes and the left has two, with a notch to make room for the heart. Together they hold about 300 million tiny air sacs where oxygen passes into the blood.';
    if (/^wall of/.test(n)) return 'The muscular wall of part of the heart. The walls of the lower chambers, the ventricles, are much thicker than those of the upper chambers, the atria, because they pump blood further.';
    if (id === 'x-arteries') return 'Hundreds of smaller arteries that branch off the main ones. Arteries carry blood away from the heart, and they get narrower and narrower until they reach the capillaries.';
    if (id === 'x-veins') return 'Hundreds of smaller veins that branch off the main ones. Veins carry blood back to the heart, and many of them have little valves that stop the blood flowing backward.';
    if (id === 'x-cranialnerves') return 'The cranial nerves and other small nerves of the head. They connect the brain to the eyes, ears, nose, tongue, and face, and carry the senses of sight, hearing, smell, and taste.';
    return 'A muscle of the body. The body has more than 600 skeletal muscles. Each one is attached to bones by tendons and pulls on them when it tightens. This one comes from the 3D model, so it has a name but no longer description yet.';
  }

  /* ---------- colours ---------- */
  const SYS_COLOR = { skeletal: '#efe6cf', muscular: '#b5413b', digestive: '#d9a07a', respiratory: '#f3a6b8', circulatory: '#e5484d', nervous: '#e9b4c4', urinary: '#c98a5a', endocrine: '#e0b050', lymphatic: '#6fd3a2', integumentary: '#e6b896' };
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  function colorOf(e) {
    const p2 = window.anatomyDebug && window.anatomyDebug.parts[e.id];
    if (p2 && !e.simplified) { const el = p2.el, c = el.getAttribute('fill') !== 'none' && el.getAttribute('fill') ? el.getAttribute('fill') : el.getAttribute('stroke'); if (c && c[0] === '#') return c; if (el.firstChild && el.firstChild.getAttribute) return el.firstChild.getAttribute('fill'); }
    const n = (e.name || '').toLowerCase();
    if (/tooth/.test(n)) return '#f6f2e4'; if (/gingiva/.test(n)) return '#d98c8c'; if (/gland/.test(n)) return '#c79b6a';
    if (e.id === 'x-bile') return '#6aa84f'; if (e.id === 'x-bronchial') return '#c9d6e8'; if (e.id === 'x-nasalcart') return '#e9dcc8';
    if (/^x-lung|lung/.test(e.id)) return '#f3a6b8'; if (/^wall of/.test(n)) return '#d06070';
    if (e.id === 'x-arteries') return '#e5484d'; if (e.id === 'x-veins') return '#4a7bd8'; if (e.id === 'x-cranialnerves') return '#f7d04a';
    if (e.id === 'x-discs') return '#7fb3c8'; if (/cartilage/.test(n)) return '#cfe3e0';
    if (e.id === 'liver') return '#9a4f33'; if (e.id === 'thyroid') return '#c9763a'; if (e.id === 'spinal-cord') return '#f3e29b'; if (/rectus-abdominis/.test(e.id)) return '#c4504a';
    const base = SYS_COLOR[e.systems[0]] || '#cccccc';
    if (e.kind === 'muscle') { const k = hash(e.id) % 5; return ['#b5413b', '#a83a35', '#c4504a', '#bd4640', '#b03d38'][k]; }
    return base;
  }

  /* ---------- registry ---------- */
  function buildRegistry() {
    const ours = {};
    BONES.forEach(b => ours[b.id] = Object.assign({ systems: ['skeletal'], kind: 'bone' }, b));
    ORGANS.forEach(o => ours[o.id] = Object.assign({ kind: 'organ' }, o));
    MUSCLES.concat(SKIN_PARTS).forEach(o => ours[o.id] = Object.assign({}, o));
    manifest.entries.forEach(e => {
      const base = ours[e.id];
      const p = base ? Object.assign({}, base) : { id: e.id, name: e.n, systems: e.s, kind: e.k, region: e.r, text: genericText(e) };
      if (p.kind === 'bone' && !p.group) p.group = 'Extra part (not one of the 206 bones)';
      p.meshIdx = e.m || []; p.missing3d = !!e.miss; p.simplified = !!e.p; p.neutral = e.id === 'urethra'; p.rib = /^rib\d/.test(p.id); p.in3d = true;
      reg[p.id] = p;
    });
  }

  /* ---------- loading ---------- */
  api.load = async function (progress) {
    if (api.ready) return;
    if (location.protocol === 'file:') throw new Error('The 3D files cannot be loaded when the page is opened straight from a folder. Put the site on a web host (or run a local web server) and open it from there.');
    progress && progress('Loading the 3D engine…');
    /* The site's own copy of three.js (vendor/) is used; if it fails to load (offline, blocked network) the bundled three-lite.js renders the same scene. */
    const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
    if (!window.THREE) { try { await withTimeout(loadScript(THREE_URL), 7000); } catch (e) { await loadScript('three-lite.js'); } }
    if (!THREE.OrbitControls) { try { await withTimeout(loadScript(ORBIT_URL), 7000); } catch (e) { await loadScript('three-lite.js'); } }
    T = THREE;
    progress && progress('Loading the model list…');
    manifest = await (await fetch('anat3d-manifest.json')).json();
    patchUrethraBox();
    buildRegistry();
    api.ready = true;
  };
  function loadGroup(gi, progress) {
    const g = manifest.groups[gi]; if (groupBuf[gi]) return Promise.resolve();
    if (!groupLoad[gi]) { progress && progress(`Loading the ${g.name} model (${(g.gz / 1e6).toFixed(1)} MB)…`); groupLoad[gi] = fetchBuf(g.file).then(b => { groupBuf[gi] = b; }); }
    return groupLoad[gi];
  }
  /* ---------- a simple, gender-neutral urethra ----------
     The dataset's urethra follows one particular body's shape. We draw a short, gently curved tube instead: from the
     bottom of the bladder, down behind the pubic bone, to the floor of the pelvis. */
  const URETHRA_PATH = [[0, 0.8695, -0.0175], [0, 0.858, -0.0135], [0, 0.846, -0.0085], [0, 0.835, -0.004], [0, 0.826, -0.001]];
  function patchUrethraBox() {
    const e = manifest.entries.find(x => x.id === 'urethra'); if (!e || !e.m) return;
    e.m.forEach(mi => { const r = manifest.meshes[mi]; r[5] = 0; r[6] = 0.848; r[7] = -0.009; r[8] = 0.004; r[9] = 0.024; r[10] = 0.010; });
  }
  function urethraGeometry() {
    const curve = new T.CatmullRomCurve3(URETHRA_PATH.map(q => new T.Vector3(q[0], q[1], q[2])));
    const geo = new T.TubeGeometry(curve, 28, 0.0026, 12, false);
    geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo;
  }
  function buildMesh(mi, entry) {
    if (meshes[mi]) return meshes[mi];
    if (entry.id === 'urethra') {
      const mesh = new T.Mesh(urethraGeometry(), entry.mat); mesh.userData.id = entry.id; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      scene.add(mesh); meshes[mi] = mesh; return mesh;
    }
    const [g, off, vc, ic, f, cx, cy, cz, hx, hy, hz] = manifest.meshes[mi], buf = groupBuf[g];
    const q = new Int16Array(buf, off, vc * 3), pos = new Float32Array(vc * 3);
    for (let i = 0; i < vc * 3; i += 3) { pos[i] = cx + q[i] / 32767 * hx; pos[i + 1] = cy + q[i + 1] / 32767 * hy; pos[i + 2] = cz + q[i + 2] / 32767 * hz; }
    const nOff = off + A4(vc * 6), iOff = nOff + A4(vc * 3);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, nOff, vc * 3), 3, true));
    geo.setIndex(new T.BufferAttribute(f ? new Uint32Array(buf, iOff, ic) : new Uint16Array(buf, iOff, ic), 1));
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    const mesh = new T.Mesh(geo, entry.mat); mesh.userData.id = entry.id; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
    scene.add(mesh); meshes[mi] = mesh; return mesh;
  }

  /* ---------- scene ---------- */
  function setup() {
    host = document.getElementById('anat3d');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.className = 'anat3d-canvas'; host.appendChild(renderer.domElement);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(32, 1, 0.04, 30); camera.position.set(0, 1.05, 3.6);
    // studio three-point lighting: warm key, cool fill, a rim light from behind, soft ambient and a sky/ground hemisphere
    try { if (T.ACESFilmicToneMapping !== undefined) { renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18; } } catch (e) {}
    if (T.AmbientLight) scene.add(new T.AmbientLight(0xffffff, 0.4)); scene.add(new T.HemisphereLight(0xdfe9ff, 0x4a3a34, 0.42));
    const key = new T.DirectionalLight(0xfff1dc, 0.95); key.position.set(0.9, 1.1, 1.3); camera.add(key);
    const fill = new T.DirectionalLight(0xbcd2ff, 0.32); fill.position.set(-1.2, 0.2, 1); camera.add(fill);
    const rim = new T.DirectionalLight(0x9ee8ff, 0.55); rim.position.set(-0.6, 0.9, -2.2); camera.add(rim);
    const rim2 = new T.DirectionalLight(0xffd6a8, 0.3); rim2.position.set(1.3, 0.4, -1.6); camera.add(rim2); scene.add(camera);
    controls = new T.OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.88, 0); controls.enableDamping = true; controls.dampingFactor = 0.12; controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.9;
    controls.minDistance = 0.12; controls.maxDistance = 6; controls.screenSpacePanning = true; controls.update();
    ray = new T.Raycaster(); ghostMat = new T.MeshStandardMaterial({ color: 0xefe6cf, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide });
    tip = document.getElementById('anat-tip');
    const dom = renderer.domElement; let down = null;
    dom.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
    dom.addEventListener('pointerup', ev => {
      if (!down) return; const moved = Math.abs(ev.clientX - down.x) + Math.abs(ev.clientY - down.y), dt = performance.now() - down.t; down = null;
      if (moved < 6 && dt < 600) callbacks.select(pick(ev));
    });
    dom.addEventListener('pointermove', ev => {
      if (ev.buttons) { hideTip(); return; }
      const now = performance.now(); if (now - lastPick < 45) return; lastPick = now;
      const id = pick(ev); dom.style.cursor = id ? 'pointer' : 'grab';
      if (id !== hoverId) { hoverId = id; callbacks.hover(id); }
      if (id) { const r = host.getBoundingClientRect(); tip.textContent = reg[id].name; tip.hidden = false; tip.style.left = Math.min(ev.clientX - r.left + 14, r.width - tip.offsetWidth - 6) + 'px'; tip.style.top = (ev.clientY - r.top + 16) + 'px'; } else hideTip();
    });
    dom.addEventListener('pointerleave', () => { hideTip(); if (hoverId) { hoverId = null; callbacks.hover(null); } });
    resizeObs = new ResizeObserver(resize); resizeObs.observe(host);
  }
  const hideTip = () => { if (tip) tip.hidden = true; };
  function resize() { if (!renderer) return; const w = host.clientWidth || 440, h = host.clientHeight || 700; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  function pick(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), camera);
    const hit = ray.intersectObjects(interactive, false); return hit.length ? hit[0].object.userData.id : null;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (tween) {
      const k = Math.min(1, (now - tween.t0) / tween.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      controls.target.lerpVectors(tween.t1, tween.t2, e); camera.position.lerpVectors(tween.p1, tween.p2, e); if (k >= 1) tween = null;
    }
    stepExplode(); controls.update(); renderer.render(scene, camera); updatePin();
  }
  /* ---------- exploded view (T12): every visible part slides outward from the body's centre, so you can see how they fit together ---------- */
  const RMX = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let exTarget = 0, exNow = 0, exCount = -1;
  function centreOf(m) { if (!m.userData.c) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; m.userData.c = new T.Vector3((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2); } return m.userData.c; }
  function stepExplode() {
    const list = Object.values(meshes), n = list.length;
    if (Math.abs(exTarget - exNow) < 0.0005 && n === exCount) return;
    exNow = RMX ? exTarget : exNow + (exTarget - exNow) * 0.14; if (Math.abs(exTarget - exNow) < 0.0005) exNow = exTarget; exCount = n;
    const vis = list.filter(m => m.visible); if (!vis.length) return;
    const B = new T.Vector3(); vis.forEach(m => B.add(centreOf(m))); B.multiplyScalar(1 / vis.length);
    list.forEach(m => { const c = centreOf(m); m.position.set((c.x - B.x) * exNow * 0.7, (c.y - B.y) * exNow * 0.28, (c.z - B.z) * exNow * 1.1); m.updateMatrix(); });
  }
  api.setExplode = function (v) { exTarget = Math.max(0, Math.min(1, v)); if (!raf && api.active) raf = requestAnimationFrame(frame); };
  api.setPeel = function (layer, v) {
    PEEL[layer] = v; Object.values(reg).forEach(e => { if (e.mat && layerOf(e) === layer) { const base = e.id === 'skin' ? (peelCtx.mode === 'all' ? 0.22 : 1) : 1; const op = base * v; e.mat.transparent = op < 0.999; e.mat.opacity = op; e.mat.depthWrite = op > 0.85; e.mat.needsUpdate = true; } });
  };
  const peelCtx = { mode: '' }; let pinEl = null, pinId = null;
  function buildPanel() {
    if (document.getElementById('anat-peel')) return;
    const d = document.createElement('div'); d.id = 'anat-peel'; d.className = 'anat-peel';
    d.innerHTML = '<b>Peel layers</b>' + [['skin', 'Skin'], ['muscle', 'Muscle'], ['organ', 'Organs'], ['bone', 'Bone']].map(k => `<label>${k[1]}<input type="range" min="5" max="100" value="100" data-peel="${k[0]}" aria-label="${k[1]} opacity"></label>`).join('') + '<label class="anat-explode">Explode<input type="range" min="0" max="100" value="0" data-explode aria-label="Explode the body apart"></label>' + '<div class="anat-peel-row"><button type="button" data-peel-act="xray">X-ray</button><button type="button" data-peel-act="reset">Reset</button></div>';
    host.appendChild(d);
    d.addEventListener('input', ev => { const r = ev.target.closest('[data-peel]'); if (r) api.setPeel(r.dataset.peel, r.value / 100); const x = ev.target.closest('[data-explode]'); if (x) api.setExplode(x.value / 100); });
    d.addEventListener('click', ev => { const b = ev.target.closest('[data-peel-act]'); if (!b) return; const x = b.dataset.peelAct === 'xray'; d.querySelectorAll('[data-peel]').forEach(r => { const v = x ? (r.dataset.peel === 'skin' ? 12 : r.dataset.peel === 'bone' ? 55 : 100) : 100; r.value = v; api.setPeel(r.dataset.peel, v / 100); }); if (!x) { const ex = d.querySelector('[data-explode]'); if (ex) { ex.value = 0; api.setExplode(0); } } });
    pinEl = document.createElement('div'); pinEl.className = 'anat-pin'; pinEl.hidden = true; pinEl.innerHTML = '<i></i><span></span>'; host.appendChild(pinEl);
  }
  function updatePin() {
    if (!pinEl) return; const e = pinId && reg[pinId]; const m = e && e.meshIdx && meshes[e.meshIdx[0]];
    if (!m || !m.visible || !T.Vector3 || !T.Vector3.prototype.project) { pinEl.hidden = true; return; }
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
    const v = new T.Vector3((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2); m.localToWorld(v); v.project(camera);
    if (v.z > 1) { pinEl.hidden = true; return; }
    const r = host.getBoundingClientRect(); pinEl.hidden = false; pinEl.style.left = ((v.x + 1) / 2 * r.width) + 'px'; pinEl.style.top = ((1 - v.y) / 2 * r.height) + 'px'; pinEl.lastChild.textContent = e.name;
  }
  api.activate = function () {
    if (!renderer) setup();
    buildPanel(); host.hidden = false; api.active = true; resize(); if (!raf) raf = requestAnimationFrame(frame);
  };
  api.deactivate = function () { api.active = false; if (host) host.hidden = true; hideTip(); cancelAnimationFrame(raf); raf = 0; };

  /* ---------- showing the right parts for the current mode ---------- */
  const PEEL = { skin: 1, muscle: 1, organ: 1, bone: 1 };
  function layerOf(e) { return e.id === 'skin' ? 'skin' : e.kind === 'bone' ? 'bone' : e.kind === 'muscle' ? 'muscle' : 'organ'; }
  function makeMat(e) {
    const L = layerOf(e), Mat = T.MeshPhysicalMaterial || T.MeshStandardMaterial;
    const o = { color: colorOf(e), roughness: 0.62, metalness: 0.02, side: T.DoubleSide };
    if (L === 'organ') { o.roughness = 0.36; if (T.MeshPhysicalMaterial) { o.clearcoat = 0.45; o.clearcoatRoughness = 0.32; } }
    else if (L === 'muscle') { o.roughness = 0.52; if (T.MeshPhysicalMaterial) { o.clearcoat = 0.16; o.clearcoatRoughness = 0.6; } }
    else if (L === 'bone') { o.roughness = 0.5; o.metalness = 0; if (T.MeshPhysicalMaterial) { o.clearcoat = 0.1; o.clearcoatRoughness = 0.7; } }
    else if (L === 'skin') { o.roughness = 0.72; }
    if (/^x-(arteries|veins)/.test(e.id)) o.roughness = 0.3;
    return new Mat(o);
  }
  /* ---------- plain shorts for the skin model ----------
     Built from the skin mesh itself: the triangles of the hips and thighs between the waist and mid-thigh are copied,
     pushed out a few millimetres, and coloured like fabric. They are only drawn while the skin is shown, and they are
     not pickable, so hovering them still names the skin. */
  let shorts = null;
  function clipY(poly, y0, keepAbove) {   // cut a polygon along a horizontal plane, keeping the part above (or below) it
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], ain = keepAbove ? a.p[1] >= y0 : a.p[1] <= y0, bin = keepAbove ? b.p[1] >= y0 : b.p[1] <= y0;
      if (ain) out.push(a);
      if (ain !== bin) { const t = (y0 - a.p[1]) / (b.p[1] - a.p[1]); out.push({ p: [a.p[0] + (b.p[0] - a.p[0]) * t, y0, a.p[2] + (b.p[2] - a.p[2]) * t], n: [a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t, a.n[2] + (b.n[2] - a.n[2]) * t] }); }
    }
    return out;
  }
  /* The skin model is a thin shell (an outer and an inner surface a few millimetres apart), and the groin of the
     original data has a ragged opening where the anatomy was removed. To make clean fabric we take the outer
     surface only, cut out the groin, and fill the gap with a fresh, smooth patch, like the front panel of real shorts. */
  function cleanHips(P, idx, yLo, yHi, xMax) {
    const V = [], key = new Map(), F = [];
    const vid = (x, y, z) => { const k = Math.round(x * 2e4) + ',' + Math.round(y * 2e4) + ',' + Math.round(z * 2e4); let i = key.get(k); if (i === undefined) { i = V.length; V.push([x, y, z]); key.set(k, i); } return i; };
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t], b = idx[t + 1], c = idx[t + 2], cy = (P.getY(a) + P.getY(b) + P.getY(c)) / 3;
      if (cy < yLo || cy > yHi || Math.abs(P.getX(a)) >= xMax || Math.abs(P.getX(b)) >= xMax || Math.abs(P.getX(c)) >= xMax) continue;
      const i = vid(P.getX(a), P.getY(a), P.getZ(a)), j = vid(P.getX(b), P.getY(b), P.getZ(b)), k = vid(P.getX(c), P.getY(c), P.getZ(c));
      if (i !== j && j !== k && i !== k) F.push([i, j, k]);
    }
    // keep the outer surface: of the big connected pieces, the one furthest from the body's centre line
    const par = V.map((_, i) => i), root = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    F.forEach(f => { const r = root(f[0]); par[root(f[1])] = r; par[root(f[2])] = r; });
    const comp = new Map(); F.forEach(f => { const r = root(f[0]); const c = comp.get(r) || { n: 0, rad: 0 }; c.n++; f.forEach(v => { c.rad += Math.hypot(V[v][0], V[v][2] + 0.02); }); comp.set(r, c); });
    let best = null, bestRad = -1; comp.forEach((c, r) => { if (c.n < F.length * 0.15) return; const m = c.rad / (c.n * 3); if (m > bestRad) { bestRad = m; best = r; } });
    const inCut = v => Math.abs(V[v][0]) < 0.045 && V[v][1] > 0.735 && V[v][1] < 0.86 && V[v][2] > -0.035;
    let G = F.filter(f => root(f[0]) === best && !(inCut(f[0]) || inCut(f[1]) || inCut(f[2])));
    // find the edge of the opening we just made
    const edgeCount = new Map(), dirEdge = new Set(), ek = (a, b) => a < b ? a + '_' + b : b + '_' + a;
    G.forEach(f => { for (let k = 0; k < 3; k++) { const a = f[k], b = f[(k + 1) % 3]; edgeCount.set(ek(a, b), (edgeCount.get(ek(a, b)) || 0) + 1); dirEdge.add(a + '>' + b); } });
    const adj = new Map(); edgeCount.forEach((n, k) => { if (n !== 1) return; const [a, b] = k.split('_').map(Number); (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); });
    const seen = new Set(); let loop = null;
    adj.forEach((_, s) => {
      if (loop || seen.has(s)) return;
      const L = [s]; seen.add(s); let prev = -1, cur = s, ok = true;
      for (;;) { const nx = (adj.get(cur) || []).filter(v => v !== prev); if (adj.get(cur).length !== 2) { ok = false; } const nxt = nx[0]; if (nxt === undefined || nxt === s) break; if (seen.has(nxt)) { ok = false; break; } L.push(nxt); seen.add(nxt); prev = cur; cur = nxt; }
      const c = L.reduce((m, v) => [m[0] + V[v][0] / L.length, m[1] + V[v][1] / L.length, m[2] + V[v][2] / L.length], [0, 0, 0]);
      if (ok && L.length >= 8 && Math.abs(c[0]) < 0.03 && c[1] > 0.72 && c[1] < 0.84) loop = L;
    });
    if (loop) {
      // fill it with rings that shrink toward the middle, then relax them like a stretched sheet
      const K = 9, n = loop.length, ctr = loop.reduce((m, v) => [m[0] + V[v][0] / n, m[1] + V[v][1] / n, m[2] + V[v][2] / n], [0, 0, 0]);
      const rings = [loop], inner = [];
      for (let k = 1; k < K; k++) { const r = []; for (let i = 0; i < n; i++) { const b = V[loop[i]], t = k / K; r.push(V.length); inner.push(V.length); V.push([b[0] + (ctr[0] - b[0]) * t, b[1] + (ctr[1] - b[1]) * t, b[2] + (ctr[2] - b[2]) * t]); } rings.push(r); }
      const mid = V.length; inner.push(mid); V.push(ctr.slice());
      const flip = dirEdge.has(loop[0] + '>' + loop[1]), patch = [];   // match the way the surrounding triangles face
      for (let k = 0; k < K - 1; k++) for (let i = 0; i < n; i++) { const a = rings[k][i], b = rings[k][(i + 1) % n], c = rings[k + 1][(i + 1) % n], d = rings[k + 1][i]; patch.push([a, b, c], [a, c, d]); }
      for (let i = 0; i < n; i++) patch.push([rings[K - 1][i], rings[K - 1][(i + 1) % n], mid]);
      if (flip) patch.forEach(f => { const t = f[1]; f[1] = f[2]; f[2] = t; });
      const nb = new Map(); patch.forEach(f => { for (let k = 0; k < 3; k++) { const a = f[k]; if (!nb.has(a)) nb.set(a, new Set()); nb.get(a).add(f[(k + 1) % 3]); nb.get(a).add(f[(k + 2) % 3]); } });
      for (let it = 0; it < 400; it++) inner.forEach(v => { let x = 0, y = 0, z = 0; const s2 = nb.get(v); s2.forEach(u => { x += V[u][0]; y += V[u][1]; z += V[u][2]; }); V[v] = [x / s2.size, y / s2.size, z / s2.size]; });
      G = G.concat(patch);
    }
    return G.map(f => f.map(v => ({ p: V[v], n: [0, 0, 0] })));
  }
  function makeShorts(skin) {
    const g = skin.geometry, P = g.attributes.position, idx = g.index.array, WAIST = 1.0, HEM = 0.66, BAND = 0.04, XMAX = 0.19;
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    // How "groin" a point is (0..1), and how "inner thigh" it is: both fade in smoothly, so no edge or patch shows.
    const groinW = (x, y, z) => (1 - sm(0.05, 0.10, Math.abs(x))) * sm(0.69, 0.74, y) * (1 - sm(0.89, 0.95, y)) * sm(-0.06, -0.015, z);
    const innerW = (x, y) => (1 - sm(0.035, 0.075, Math.abs(x))) * (1 - sm(0.70, 0.78, y));
    const pieces = [{ lo: HEM, hi: WAIST - BAND, off: 0.006, c: new T.Color('#34507f') }, { lo: WAIST - BAND - 0.008, hi: WAIST, off: 0.011, c: new T.Color('#233757') }];   // the legs, and a slightly thicker, darker waistband
    const allPos = [], allCol = [], allInd = [], hips = cleanHips(P, idx, HEM - 0.03, WAIST + 0.03, XMAX);
    for (const pc of pieces) {
      // 1. cut the cleaned hips into the leg part and the waistband, welding shared corners so the fabric is one smooth surface
      const pos = [], ind = [], key = new Map();
      const vid = p => { const k = Math.round(p[0] * 2e4) + ',' + Math.round(p[1] * 2e4) + ',' + Math.round(p[2] * 2e4); let i = key.get(k); if (i === undefined) { i = pos.length / 3; pos.push(p[0], p[1], p[2]); key.set(k, i); } return i; };
      for (const tri of hips) {
        if (Math.max(tri[0].p[1], tri[1].p[1], tri[2].p[1]) < pc.lo || Math.min(tri[0].p[1], tri[1].p[1], tri[2].p[1]) > pc.hi) continue;   // hips and thighs only; the hands hang further out
        const poly = clipY(clipY(tri, pc.lo, true), pc.hi, false); if (poly.length < 3) continue;
        const ids = poly.map(v => vid(v.p));
        for (let k = 1; k < ids.length - 1; k++) if (ids[0] !== ids[k] && ids[k] !== ids[k + 1] && ids[0] !== ids[k + 1]) ind.push(ids[0], ids[k], ids[k + 1]);
      }
      const n = pos.length / 3; if (n < 50) continue;
      const nb = Array.from({ length: n }, () => new Set());
      for (let t = 0; t < ind.length; t += 3) for (let k = 0; k < 3; k++) { nb[ind[t + k]].add(ind[t + (k + 1) % 3]); nb[ind[t + k]].add(ind[t + (k + 2) % 3]); }
      const w = new Float32Array(n);
      for (let i = 0; i < n; i++) w[i] = groinW(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      // 2. smooth the groin area so the new panel blends into the rest (Taubin smoothing: it evens out lumps without shrinking the shape)
      const tmp = new Float32Array(n * 3);
      const pass = f => {
        for (let i = 0; i < n; i++) {
          if (!w[i] || !nb[i].size) { tmp[i * 3] = pos[i * 3]; tmp[i * 3 + 1] = pos[i * 3 + 1]; tmp[i * 3 + 2] = pos[i * 3 + 2]; continue; }
          let ax = 0, ay = 0, az = 0; nb[i].forEach(j => { ax += pos[j * 3]; ay += pos[j * 3 + 1]; az += pos[j * 3 + 2]; }); const c = nb[i].size, k = f * w[i];
          tmp[i * 3] = pos[i * 3] + k * (ax / c - pos[i * 3]); tmp[i * 3 + 1] = pos[i * 3 + 1] + k * (ay / c - pos[i * 3 + 1]); tmp[i * 3 + 2] = pos[i * 3 + 2] + k * (az / c - pos[i * 3 + 2]);
        }
        for (let i = 0; i < n * 3; i++) pos[i] = tmp[i];
      };
      for (let it = 0; it < 70; it++) { pass(0.6); pass(-0.63); }
      // 3. push the fabric out along its own (smoothed) surface direction; a little more over the groin and between the thighs
      const geo0 = new T.BufferGeometry(); geo0.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo0.setIndex(ind); geo0.computeVertexNormals();
      const NN = geo0.attributes.normal.array, base = allPos.length / 3;
      for (let i = 0; i < n; i++) {
        let nx = NN[i * 3], ny = NN[i * 3 + 1], nz = NN[i * 3 + 2]; const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gw = w[i], iw = innerW(x, y);
        const o = pc.off * (1 + 0.5 * gw + 0.8 * iw);
        allPos.push(x + nx * o, y + ny * o, z + nz * o); allCol.push(pc.c.r, pc.c.g, pc.c.b);
      }
      for (let t = 0; t < ind.length; t++) allInd.push(ind[t] + base);
    }
    if (allPos.length < 150) return null;
    // The skin under the shorts never shows, and in the original data it pokes through the fabric in places, so drop it.
    const under = v => Math.abs(P.getX(v)) < XMAX - 0.012 && P.getY(v) > HEM + 0.006 && P.getY(v) < WAIST - 0.006, keep = [];
    for (let t = 0; t < idx.length; t += 3) if (!(under(idx[t]) && under(idx[t + 1]) && under(idx[t + 2]))) keep.push(idx[t], idx[t + 1], idx[t + 2]);
    g.setIndex(new T.BufferAttribute(idx instanceof Uint32Array ? new Uint32Array(keep) : new Uint16Array(keep), 1));
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(allPos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(allCol, 3));
    geo.setIndex(allPos.length / 3 > 65535 ? new T.Uint32BufferAttribute(allInd, 1) : new T.Uint16BufferAttribute(allInd, 1));
    geo.computeVertexNormals();
    // even out the shading over the front panel, so its centre and edges do not catch the light
    { const NA = geo.attributes.normal.array, nv = allPos.length / 3, nbs = Array.from({ length: nv }, () => []), gws = new Float32Array(nv);
      for (let t = 0; t < allInd.length; t += 3) for (let k = 0; k < 3; k++) { const a = allInd[t + k]; nbs[a].push(allInd[t + (k + 1) % 3], allInd[t + (k + 2) % 3]); }
      for (let i = 0; i < nv; i++) gws[i] = groinW(allPos[i * 3], allPos[i * 3 + 1], allPos[i * 3 + 2]);
      const tmpN = new Float32Array(NA.length);
      for (let it = 0; it < 25; it++) {
        for (let i = 0; i < nv; i++) { let x = NA[i * 3], y = NA[i * 3 + 1], z = NA[i * 3 + 2]; if (gws[i] > 0) { let ax = 0, ay = 0, az = 0; nbs[i].forEach(j => { ax += NA[j * 3]; ay += NA[j * 3 + 1]; az += NA[j * 3 + 2]; }); const c = nbs[i].length || 1, k = gws[i]; x += k * (ax / c - x); y += k * (ay / c - y); z += k * (az / c - z); const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; } tmpN[i * 3] = x; tmpN[i * 3 + 1] = y; tmpN[i * 3 + 2] = z; }
        NA.set(tmpN);
      }
      geo.attributes.normal.needsUpdate = true; }
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));   // the fabric always wins over the skin underneath
    mesh.userData.shorts = true; mesh.userData.id = 'skin'; mesh.matrixAutoUpdate = false; mesh.updateMatrix(); return mesh;   // hovering the shorts names the skin
  }
  function syncShorts(skinMesh, on, ctx) {
    if (!on || !skinMesh || !skinMesh.visible) { if (shorts) shorts.visible = false; return; }
    if (!shorts) { shorts = makeShorts(skinMesh); if (!shorts) return; scene.add(shorts); }
    const see = ctx && ctx.mode === 'all';   // when the skin is shown faintly, show the shorts faintly too
    shorts.material.transparent = see; shorts.material.opacity = see ? 0.35 : 1; shorts.material.depthWrite = !see; shorts.visible = true;
    if (!interactive.includes(shorts)) interactive.push(shorts);
  }
  api.shorts = () => shorts;

  api.refresh = async function (visFn, ctx, progress) {
    hideTip(); hoverId = null;   // a label must not outlive the part it named
    ctx = ctx || {}; peelCtx.mode = ctx.mode; const entries = Object.values(reg);
    const vis = new Map(); const need = new Set();
    entries.forEach(e => { const v = e.missing3d ? 0 : (e.id === 'skin' ? (visFn(e) === 1 ? 1 : 0) : visFn(e)); vis.set(e.id, v); if (v) e.meshIdx.forEach(mi => need.add(manifest.meshes[mi][0])); });
    for (const gi of need) await loadGroup(gi, progress);
    interactive = [];
    entries.forEach(e => {
      const v = vis.get(e.id); if (!e.mat) e.mat = makeMat(e);
      e.meshIdx.forEach(mi => {
        const m = v ? buildMesh(mi, e) : meshes[mi]; if (!m) return;
        m.visible = !!v; if (!v) return;
        const ghost = v === 0.5;
        const trans = e.id === 'skin' ? (ctx.mode === 'all' ? 0.22 : 0) : (e.simplified && /lung|^x-lung/.test(e.id)) ? 0.6 : (/^wall of/.test((e.name || '').toLowerCase()) ? 0.32 : 0);
        const pk = PEEL[layerOf(e)], op = (trans || 1) * pk;
        e.mat.transparent = op < 0.999; e.mat.opacity = op; e.mat.depthWrite = op > 0.85; e.mat.needsUpdate = true;
        if (e.id === 'skin') e.mat.color.set('#e6b896');
        m.material = ghost ? ghostMat : e.mat; if (!ghost) interactive.push(m);
      });
      applyHL(e);
    });
    syncShorts(reg.skin && reg.skin.meshIdx.length ? meshes[reg.skin.meshIdx[0]] : null, vis.get('skin') === 1, ctx);
  };
  const hlState = {};
  function applyHL(e) {
    if (!e.mat) return; const s = hlState[e.id] || {};
    e.mat.emissive.setHex(s.sel ? 0xff4fa0 : s.hl ? 0x45e8d6 : 0x000000); e.mat.emissiveIntensity = s.sel ? 0.75 : s.hl ? 0.6 : 0;
  }
  api.highlight = function (id, cls, on) { const e = reg[id]; if (!e) return; if (cls === 'sel') { if (on) pinId = id; else if (pinId === id) pinId = null; } (hlState[id] = hlState[id] || {})[cls] = on; applyHL(e); };
  api.clearHighlights = function () { Object.keys(hlState).forEach(id => { hlState[id] = {}; applyHL(reg[id]); }); };

  /* ---------- camera ---------- */
  function boxOf(ids) {
    const b = new T.Box3(); let any = false;
    ids.forEach(id => { const e = reg[id]; if (!e) return; e.meshIdx.forEach(mi => { const m = manifest.meshes[mi]; b.expandByPoint(new T.Vector3(m[5] - m[8], m[6] - m[9], m[7] - m[10])); b.expandByPoint(new T.Vector3(m[5] + m[8], m[6] + m[9], m[7] + m[10])); any = true; }); });
    return any ? b : null;
  }
  function flyTo(target, dist, dirOverride, instant) {
    const dir = dirOverride ? dirOverride.clone() : camera.position.clone().sub(controls.target).normalize();
    const p2 = target.clone().add(dir.multiplyScalar(dist));
    if (instant) { controls.target.copy(target); camera.position.copy(p2); controls.update(); return; }
    tween = { t0: performance.now(), dur: 650, t1: controls.target.clone(), t2: target.clone(), p1: camera.position.clone(), p2 };
  }
  // Fly to a part, and turn the camera to a side where the part is actually visible (not hidden behind other bones or muscles)
  api.focus = function (id, instant) {
    const b = boxOf([id]); if (!b) return false;
    const c = b.getCenter(new T.Vector3()), sz = b.getSize(new T.Vector3()), size = sz.length(), dist = Math.max(0.22, Math.min(3.2, size * 2.4));
    const cur = camera.position.clone().sub(controls.target).normalize();
    const dirs = [cur, new T.Vector3(0, 0.05, 1), new T.Vector3(0, 0.05, -1), new T.Vector3(-1, 0.08, 0), new T.Vector3(1, 0.08, 0), new T.Vector3(0.7, 0.3, 0.7), new T.Vector3(-0.7, 0.3, 0.7), new T.Vector3(0.7, 0.3, -0.7), new T.Vector3(-0.7, 0.3, -0.7), new T.Vector3(0, 1, 0.25), new T.Vector3(0, -0.6, 1)].map(d => d.normalize());
    const samples = [c.clone()]; [[0.25, 0, 0], [-0.25, 0, 0], [0, 0.25, 0], [0, -0.25, 0]].forEach(o => samples.push(c.clone().add(new T.Vector3(o[0] * sz.x, o[1] * sz.y, o[2] * sz.z))));
    let best = null, bestScore = -1; const far = Math.max(dist, 1.2);
    for (const d of dirs) {
      let score = 0;
      for (const s of samples) { const from = c.clone().add(d.clone().multiplyScalar(far)); ray.set(from, s.clone().sub(from).normalize()); const h = ray.intersectObjects(interactive, false); if (h.length && h[0].object.userData.id === id) score++; }
      if (score > bestScore) { bestScore = score; best = d; if (score >= 3) break; }
    }
    flyTo(c, dist, bestScore > 0 ? best : cur, instant); return true;
  };
  api.goto = function (preset, instant) {
    const dirFront = new T.Vector3(0, 0.05, 1).normalize();
    if (preset.whole) { flyTo(new T.Vector3(0, 0.88, 0), 3.7, preset.back ? new T.Vector3(0, 0.05, -1).normalize() : dirFront, instant); return; }
    if (preset.dir) { const t = controls.target.clone(), d = camera.position.distanceTo(t); flyTo(t, d, new T.Vector3(...preset.dir).normalize(), instant); return; }
    const b = boxOf(preset.ids); if (!b) return;
    const c = b.getCenter(new T.Vector3()), size = b.getSize(new T.Vector3()).length();
    flyTo(c, Math.max(0.3, size * (preset.k || 1.9)), dirFront, instant);
  };
  api.zoomBy = function (k) {
    const off = camera.position.clone().sub(controls.target), d = Math.max(controls.minDistance, Math.min(controls.maxDistance, off.length() / k));
    camera.position.copy(controls.target).add(off.normalize().multiplyScalar(d));
  };
  const L = id => [id + '-r', id + '-l'];
  api.presets = [
    { label: 'Whole body', whole: true }, { label: 'Back view', whole: true, back: true },
    { label: 'Head', ids: ['frontal', 'mandible', 'occipital'], k: 2.6 }, { label: 'Chest', ids: ['sternum', 'rib7-r', 'rib7-l', 'rib1-r', 'rib1-l'], k: 1.6 },
    { label: 'Belly', ids: ['l1', 'l5', 'hip-r', 'hip-l', 'rib10-r', 'rib10-l'], k: 1.5 }, { label: 'Pelvis', ids: ['hip-r', 'hip-l', 'sacrum'], k: 1.8 },
    { label: 'Right hand', ids: ['scaphoid-r', 'hp-middle-dist-r', 'hp-thumb-dist-r', 'hp-little-dist-r'], k: 1.8 }, { label: 'Left hand', ids: ['scaphoid-l', 'hp-middle-dist-l', 'hp-thumb-dist-l', 'hp-little-dist-l'], k: 1.8 },
    { label: 'Right foot', ids: ['calcaneus-r', 'fp-hallux-dist-r', 'fp-toe5-dist-r'], k: 2.0 }, { label: 'Left foot', ids: ['calcaneus-l', 'fp-hallux-dist-l', 'fp-toe5-dist-l'], k: 2.0 }
  ];
  api.tri = () => Object.values(meshes).filter(m => m.visible).reduce((n, m) => n + m.geometry.index.count / 3, 0);
  api.debug = () => ({ camera, controls, meshes, interactive, manifest, scene, renderer });
})();
