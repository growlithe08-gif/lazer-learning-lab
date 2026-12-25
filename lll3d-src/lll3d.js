/* LLL3D (T10): the Lab's 3D room engine.
   Cartoon toy-museum dioramas drawn with three.js from models built in Blender (qa/blender/build_assets.py -> assets/3d/*.glb).
   A third-person camera follows behind the explorer. Same room API as the 2D engine (LLLX.Roam.create), which stays as the fallback.
   Controls: W A S D or arrow keys move relative to the camera, drag to turn the camera, tap or click the ground to walk there,
   E, Enter or Space to talk or use. Built with scripts/build_lll3d.sh (esbuild) into lll3d.js. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OutlineEffect } from './outline.js';
import { backdrop } from './backdrop.js';
import * as R1 from './r1.js';
import { festive } from './festive.js';
import { makeBuild } from './build.js';
import { creature } from './creature.js';
import { makeRoom } from './room.js';
import { makeStd } from './std.js';
import { avatarPose } from './pose.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const PX = 40;                      // 2D pixels per 3D unit
const BASE = 'assets/3d/';
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAL = {
  skin: '#f2c29c', hair: '#5b3a22', outfitA: '#45e8d6', outfitB: '#0f6b66', shoe: '#2a2220', eye: '#0d0d14', white: '#f7f4ec',
  gold: '#d4af37', accent: '#4fd1f0', glow: '#ffdc8c', stone: '#e3d9c6', stoneDark: '#8f877d', roof: '#33446f', wood: '#8c5c33',
  leaf: '#5cb860', leafDark: '#33804c', trunk: '#6b472b', glass: '#8cd9f2', metal: '#a0a8bd', water: '#58b8f2', grass: '#66b866',
  soil: '#735435', ocean: '#3f8fd6', rock: '#7a6654', rockDark: '#47382b', snow: '#f3f7ff', cloud: '#f5f7ff', red: '#db4545', path: '#dcc79e'
};
/* the furniture kit's own look, until a room sets ctx.theme */
const THEME = { frame: 'wood|#8a5a34', frame2: 'wood|#5a3622', trim: 'gold|#d8b46a', cloth: 'cloth|#8a2430', cloth2: 'cloth|#2f5a4a', cloth3: 'cloth|#c98a3a', shade: 'metal|#2f6a5a', pot: 'pot|#c8683f', fur: 'fur|#c98a4a', fur2: 'fur|#a86a34', fur3: 'fur|#f1dfc4', petal: 'petal|#fbf6ee', petal2: 'petal|#f2b8c0' };
const WING_COLORS = ['#4fd1f0', '#f3a35c', '#f08ac0', '#6fd6a0', '#a8d870', '#f6c45a', '#b79cf2', '#7cc7f5', '#e8b66a'];

// Software-only WebGL (no GPU) compiles the toon shaders so slowly that the page freezes for a minute;
// those browsers (flagged by failIfMajorPerformanceCaveat or a software renderer name) take the 2D room instead.
function supported() {
  if (supported.v != null) return supported.v;
  try { if (/[?&]gl=force\b/.test(location.search)) return (supported.v = true); } catch (e) {}   // QA only: test the 3D rooms in a software-WebGL browser
  try { const c = document.createElement('canvas'); const g = window.WebGL2RenderingContext && c.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    const x = g && g.getExtension('WEBGL_debug_renderer_info');
    const name = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '';
    supported.v = !!g && !/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
  } catch (e) { supported.v = false; }
  return supported.v;
}

/* ---------- toon materials ---------- */
let GRAD = null;
function gradient() {
  if (GRAD) return GRAD;
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 235, 235, 235, 255, 255, 255, 255, 255]);
  GRAD = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter; GRAD.needsUpdate = true;
  return GRAD;
}
const matCache = new Map();
function toon(role, color) {
  const key = role + '|' + color;
  if (matCache.has(key)) return matCache.get(key);
  const c = new THREE.Color(color);
  let m;
  if (role === 'glow') m = new THREE.MeshBasicMaterial({ color: c });
  else if (role === 'pane') m = new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), transparent: true, opacity: 0.55 });
  else if (role === 'glass') m = new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), transparent: true, opacity: 0.62 });
  else if (role === 'water') m = new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), transparent: true, opacity: 0.86 });
  else m = new THREE.MeshToonMaterial({ color: c, gradientMap: gradient() });
  if (role !== 'glow') R1.surface(m, role);   // R1: procedural surface, bump, settled snow, caustics (by role)
  m.userData.outlineParameters = role === 'glow' || role === 'pane' || role === 'glass' || role === 'water' ? { visible: false } : { thickness: role === 'eye' ? 0 : 0.0035, color: [0.03, 0.04, 0.09], alpha: 1 };
  matCache.set(key, m);
  return m;
}
// a lamp bright enough to cross the bloom threshold
function lampMat(color, gain) { const key = 'lamp|' + color + '|' + (gain || 1.7); if (matCache.has(key)) return matCache.get(key); const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(gain || 1.7) }); m.userData.outlineParameters = { visible: false }; matCache.set(key, m); return m; }
const BK = makeBuild(toon, gradient, PAL);
function roleOf(m) { return String((m && m.name) || 'stone').replace(/\.\d+$/, ''); }
function paint(obj, over) {
  obj.traverse(o => {
    if (!o.isMesh) return;
    const r = o.userData.role || roleOf(o.material); o.userData.role = r;
    const hx = /^(.+)__([0-9a-f]{6})$/.exec(r);   // R2 kits: role__rrggbb fixes the colour
    if (hx) { const k = hx[1]; const ov = over && over[r], bar = ov ? ov.indexOf('|') : -1; o.material = ov ? (bar < 0 ? toon(k, ov) : toon(ov.slice(0, bar), ov.slice(bar + 1))) : k === 'glow' ? lampMat('#' + hx[2]) : toon(k, '#' + hx[2]); }
    else { const v = String((over && over[r]) || THEME[r] || PAL[r] || '#cccccc'), i = v.indexOf('|'); o.material = i < 0 ? toon(r, v) : toon(v.slice(0, i), v.slice(i + 1)); }
    o.castShadow = !/^glow/.test(r); o.receiveShadow = true;
  });
  return obj;
}

/* ---------- model kits (GLB from Blender) ---------- */
const kits = {};
const loader = new GLTFLoader();
function kit(name) {
  if (!kits[name]) kits[name] = new Promise((res, rej) => loader.load(BASE + name + '.glb', g => {
    const map = {}; g.scene.children.forEach(c => { map[c.name] = c; });
    res({ map, get(n, over) { const src = map[n]; if (!src) return new THREE.Group(); const o = src.clone(true); o.position.set(0, 0, 0); return paint(o, over); } });
  }, undefined, rej));
  return kits[name];
}

/* ---------- explorer avatar ---------- */
function look(av) { const X = window.LLLX || {}; return Object.assign({ skin: 2, hair: 'short', hairColor: 1, hat: 'none', outfit: 'jacket', color: 0, badge: 'compass' }, av || {}); }
function avatar(K, av) {
  const X = window.LLLX || {}; av = look(av);
  const SK = X.SKINS || ['#fbd9bd'], HC = X.HAIRC || ['#2a1b12'], CO = X.COLORS || [['#45e8d6', '#0f6b66']];
  const pal = CO[av.color % CO.length];
  const over = { skin: SK[av.skin % SK.length], hair: HC[av.hairColor % HC.length], outfitA: pal[0], outfitB: pal[1] };
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const add = n => { const o = K.get(n, over); body.add(o); return o; };
  const torso = add('torso_' + av.outfit);
  const head = new THREE.Group(); head.position.set(0, 0.78, 0); body.add(head);
  ['head', 'eyes', 'cheeks'].forEach(n => { const o = K.get(n, over); o.position.set(0, 0, 0); head.add(o); });
  const hatOn = av.hat && av.hat !== 'none';
  if (av.hair && av.hair !== 'none' && (!hatOn || av.hair === 'long' || av.hair === 'bun')) { const h = K.get('hair_' + av.hair, over); head.add(h); g.userData.hair = h; }
  if (hatOn) head.add(K.get('hat_' + av.hat, over));
  if (av.badge === 'goggles') head.add(K.get('acc_goggles', over)); else if (av.badge && av.badge !== 'none') g.userData.acc = add('acc_' + av.badge);
  const limbs = {};
  [['arm_L', -0.26, 0.7], ['arm_R', 0.26, 0.7], ['leg_L', -0.1, 0.38], ['leg_R', 0.1, 0.38]].forEach(([n, x, y]) => { const piv = new THREE.Group(); piv.position.set(x, y, 0); const o = K.get(n, over); piv.add(o); body.add(piv); limbs[n] = piv; });
  // the Blender parts carry their joint as origin, so the clone sits at the joint already
  avatarPose(g, body, head, limbs, RM);
  g.userData.head = head;
  return g;
}

/* ---------- labels: crisp canvas sprites ---------- */
function label(text, opt) {
  opt = opt || {};
  const c = document.createElement('canvas'), x = c.getContext('2d'), f = (opt.size || 30), pad = 14;
  x.font = '600 ' + f + 'px Inter, system-ui, sans-serif';
  const w = Math.ceil(x.measureText(text).width) + pad * 2, h = f + pad * 1.4;
  c.width = w; c.height = h; x.font = '600 ' + f + 'px Inter, system-ui, sans-serif';
  x.fillStyle = opt.bg || 'rgba(7,10,20,.82)'; const r = h / 2; x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.fill();
  x.strokeStyle = opt.edge || 'rgba(212,175,55,.85)'; x.lineWidth = 3; x.stroke();
  x.fillStyle = opt.color || '#f5f2eb'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 1);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  const sc = (opt.scale || 0.011); sp.scale.set(w * sc, h * sc, 1); sp.renderOrder = 10;
  sp.onBeforeRender = (r, s, cam) => { const e = sp.matrixWorld.elements, d = Math.hypot(e[12] - cam.position.x, e[13] - cam.position.y, e[14] - cam.position.z); sp.material.opacity = Math.max(0, Math.min(1, (d - 2.6) / 1.4)); };   // a sign the camera passes fades out instead of filling the view
  return sp;
}

/* ---------- the room ---------- */
function roam(opts) {
  const X = window.LLLX, cv = opts.canvas, host = opts.host || cv.parentNode;
  const W = opts.world.w, H = opts.world.h, speed = opts.speed || 190;
  const P = { x: opts.start.x, y: opts.start.y, dir: 1, step: 0, moving: false, heading: Math.PI, v: 0, dx: 0, dy: 0 };
  let target = null, keys = {}, near = null, pendingUse = null, running = true, paused = false;
  const Dlg = X.Roam.Dialogue, dlg = Dlg(host);
  const prompt = document.createElement('button'); prompt.type = 'button'; prompt.className = 'lllx-prompt'; prompt.hidden = true; host.appendChild(prompt);
  const live = document.createElement('div'); live.className = 'lllx-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); host.appendChild(live);
  const hint = document.createElement('div'); hint.className = 'lll3d-hint'; hint.textContent = 'W/S or ↑↓ walk · A/D step aside · Q/E, ← → or drag to turn · Shift to run · E near a person or sign to talk'; host.appendChild(hint);
  host.classList.add('lll3d-on');
  if (host.parentNode && !host.parentNode.querySelector('.lll3d-note')) { const nt = document.createElement('p'); nt.className = 'lll3d-note'; nt.setAttribute('role', 'note'); nt.textContent = 'Toy-style room: models and animations are not 1:1 with real life.'; host.after(nt); }
  {
    // R1: a quiet graphics chip (Low / Balanced / High) and, in season, a snow switch for outdoor scenes
    const bar = document.createElement('div'); bar.className = 'lll3d-gfx';
    const names = { low: 'Low', balanced: 'Balanced', high: 'High' }, order = ['low', 'balanced', 'high'];
    const gb = document.createElement('button'); gb.type = 'button'; gb.textContent = 'Graphics: ' + names[R1.tier()];
    gb.setAttribute('aria-label', 'Graphics quality ' + names[R1.tier()] + '. Press to change; the room reloads.');
    gb.addEventListener('click', () => R1.setTier(order[(order.indexOf(R1.tier()) + 1) % 3])); bar.appendChild(gb);
    if (opts.weather && R1.season() === 'christmas') {
      const sb = document.createElement('button'); sb.type = 'button'; sb.textContent = 'Snow: on'; sb.setAttribute('aria-label', 'Turn the falling snow off');
      sb.addEventListener('click', () => { try { localStorage.setItem('lll_season', 'off'); } catch (e) {} location.reload(); }); bar.appendChild(sb);
    } else if (opts.weather) {
      try { if (localStorage.getItem('lll_season') === 'off') { const sb = document.createElement('button'); sb.type = 'button'; sb.textContent = 'Snow: off'; sb.addEventListener('click', () => { try { localStorage.removeItem('lll_season'); } catch (e) {} location.reload(); }); bar.appendChild(sb); } } catch (e) {}
    }
    const rb = document.createElement('button'); rb.type = 'button'; rb.textContent = 'Reset camera'; rb.addEventListener('click', () => { camS.yaw = P.heading + Math.PI; camS.pitch = opts.camPitch || 0.45; camS.dist = opts.camDist || 7.2; if (shot) { shot = null; camPos = null; if (opts.onShotEnd) opts.onShotEnd(); } cv.focus({ preventScroll: true }); }); bar.appendChild(rb);
    host.appendChild(bar);
  }
  const solids = (opts.solids || []).concat(opts.solids3 || []);   // solids3 / bounds3: furniture and floor area that exist only in the 3D room
  const bounds = opts.bounds3 || opts.bounds;
  if (opts.scene3d) host.classList.add('lll3d-room');
  const ground = opts.groundY || (() => 0);
  const toV = (x, y, h) => new THREE.Vector3((x - W / 2) / PX, h == null ? ground(x, y) : h, (y - H / 2) / PX);

  // renderer
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.14;
  const outline = new OutlineEffect(renderer, { defaultThickness: 0.0035, defaultColor: [0.03, 0.04, 0.09] });
  const scene = new THREE.Scene();
  const mood = Object.assign({ sky: '#0b1430', horizon: '#26365f', fog: '#141f40', fogNear: 30, fogFar: 95, key: '#ffe2b0', keyI: 2.4, fill: '#8fb0ff', fillI: 0.9, ground: '#3a2c1c', stars: true }, opts.mood || {});
  const SNOW = !!opts.weather && R1.season() === 'christmas';
  // R1 winter light: a low, cold moonlit key, a blue sky fill and a pale bounce from the snow on the ground; warm lamps stay warm
  if (SNOW) Object.assign(mood, { key: '#d6e2ff', keyI: mood.keyI * 0.78, fill: '#9fb6ff', fillI: mood.fillI * 1.05, ground: '#c9d4e6', fog: '#1c2747', fogNear: mood.fogNear * 0.8, horizon: '#34466e' });
  scene.fog = new THREE.Fog(mood.fog, mood.fogNear, mood.fogFar);
  // sky dome: a vertical gradient with stars
  {
    const geo = new THREE.SphereGeometry(400, 32, 16);
    const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(mood.sky) }, b: { value: new THREE.Color(mood.horizon) } },
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 a; uniform vec3 b; varying vec3 v; void main(){ float t = smoothstep(-0.15, 0.6, v.y); gl_FragColor = vec4(mix(b, a, t), 1.0);\n#include <colorspace_fragment>\n }' });
    mat.userData.outlineParameters = { visible: false };   // the outline pass had been inking the inside of the dome a flat navy
    const dome = new THREE.Mesh(geo, mat); dome.frustumCulled = false; scene.add(dome); scene.userData.dome = dome;   // it travels with the camera, so very large grounds never walk out of the sky
    if (mood.stars) {
      const n = 700, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, y = Math.abs(u) * 0.95 + 0.05, r = Math.sqrt(1 - y * y); pos[i * 3] = Math.cos(th) * r * 380; pos[i * 3 + 1] = y * 380; pos[i * 3 + 2] = Math.sin(th) * r * 380; }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
    }
  }
  scene.add(new THREE.HemisphereLight(mood.fill, mood.ground, mood.fillI));
  const key = new THREE.DirectionalLight(mood.key, mood.keyI);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03;
  const sc = key.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 80;
  scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight('#9ec8ff', 0.6); rim.position.set(20, 14, -25); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
  const fx = R1.composer(renderer, outline, scene, camera);   // R1 post-processing (null on the low tier)
  let snow = null;
  if (SNOW) { snow = R1.snowfall(); scene.add(snow); R1.U.uSnow.value = RM ? 1 : 0.12; }
  const occRay = new THREE.Raycaster(); var tmpV = new THREE.Vector3();
  const camS = { yaw: opts.camYaw || 0, pitch: opts.camPitch || 0.45, dist: opts.camDist || 7.2, minD: 3.5, maxD: opts.maxDist || 13 };
  let camPos = null; const lastLook = new THREE.Vector3();

  const ctx = { THREE, scene, toV, PX, W, H, kit, paint, toon, label, avatar, PAL, WING_COLORS, RM, renderer, tickers: [], key, camera, occluders: [], signs: [], gradient, solids };
  /* hold the camera at a chosen place, for a view from a seat or a balcony; walking, tapping or Reset camera gives it back */
  let shot = null; ctx.shot = (pos, look) => { shot = pos ? { p: new THREE.Vector3(...pos), l: new THREE.Vector3(...look), n: now3(look) } : null; keys = {}; };
  const now3 = l => new THREE.Vector3(...l);
  ctx.playerPos = () => toV(P.x, P.y);
  ctx.merge = list => mergeGeometries(list);
  ctx.creature = (r, pal) => creature(gradient, r, pal);
  ctx.build = BK.build; ctx.bake = BK.bake; ctx.lamp = lampMat; ctx.halo = R1.halo;
  ctx.cutaways = [];   // R2 enclosed rooms: { o, show(cameraPosition) }: walls and roofs step aside when the camera passes outside them
  ctx.fx = { tier: R1.tier(), snow: SNOW, U: R1.U, glowMat: R1.glowMat, rock: R1.rock, leafCards: R1.leafCards, godRays: R1.godRays, plankton: R1.plankton,
    surface: R1.surface, water: (a, b, o, l) => R1.waterMat(scene.fog, a, b, o, l, RM), mirror: (w, d, c) => R1.mirror(w, d, c, renderer) };
  ctx.room = makeRoom(ctx, R1, gradient, lampMat); makeStd(ctx, R1);
  /* T12 click momentum: balls you can kick by walking into them, or flick by clicking. They roll, slow down and bounce off walls. */
  const balls = [];
  ctx.ball = (x, y, o) => {
    o = o || {}; const r = o.r || 0.32, g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), toon('accent', o.color || '#f7f4ec')); m.castShadow = true; g.add(m);
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * 1.001, r * 0.12, 8, 32), toon('accent', o.band || '#db4545')); g.add(band);
    const band2 = band.clone(); band2.material = toon('accent', o.band2 || '#4fd1f0'); band2.rotation.y = Math.PI / 2; g.add(band2);
    scene.add(g); const b = { x, y, vx: 0, vy: 0, r, g, spin: new THREE.Quaternion() }; balls.push(b); return b;
  };
  const qTmp = new THREE.Quaternion(), axTmp = new THREE.Vector3();
  function stepBalls(dt, pv) {
    balls.forEach(b => {
      const d = Math.hypot(P.x - b.x, P.y - b.y), reach = b.r * PX + 14;
      if (d < reach && P.moving) { const nx = (b.x - P.x) / (d || 1), ny = (b.y - P.y) / (d || 1); const k = speed * 1.6; b.vx += (nx * k - b.vx) * 0.6; b.vy += (ny * k - b.vy) * 0.6; }
      const f = Math.exp(-1.4 * dt); b.vx *= f; b.vy *= f;
      let nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
      if (blocked(nx, b.y)) { b.vx *= -0.6; nx = b.x; }
      if (blocked(b.x, ny)) { b.vy *= -0.6; ny = b.y; }
      const dx = nx - b.x, dy = ny - b.y; b.x = nx; b.y = ny;
      const dist = Math.hypot(dx, dy) / PX;
      if (dist > 1e-5) { axTmp.set(dy, 0, -dx).normalize(); qTmp.setFromAxisAngle(axTmp, dist / b.r); b.g.quaternion.premultiply(qTmp); }
      const v = toV(b.x, b.y); b.g.position.set(v.x, v.y + b.r, v.z);
    });
  }
  /* T38: one still picture of the scene through any camera (the isometric campus map is made this way) */
  ctx.capture = (cam, w, h) => { const hide = [player, player && player.userData.blob, playerMarker].concat(npcObjs.map(o => o.a), spotObjs.map(o => o.ring), spotObjs.map(o => o.tag)).filter(Boolean), was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const pr = renderer.getPixelRatio(), sz = renderer.getSize(new THREE.Vector2()); renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.setRenderTarget(null); outline.render(scene, cam); const u = cv.toDataURL('image/png'); renderer.setPixelRatio(pr); renderer.setSize(sz.x, sz.y, false); hide.forEach((o, i) => { o.visible = was[i]; }); return u; };
  ctx.backdrop = (kind, o) => backdrop(ctx, kind, Object.assign({ horizon: mood.horizon }, o || {}));

  // player and residents
  let player = null, npcObjs = [], spotObjs = [];
  const playerMarker = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 32), new THREE.MeshBasicMaterial({ color: '#45e8d6', transparent: true, opacity: 0.85, depthWrite: false }));
  playerMarker.rotation.x = -Math.PI / 2; playerMarker.visible = false; scene.add(playerMarker);
  const blob = (r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; };

  const ready = kit('avatar').then(async K => {
    ctx.avatarKit = K; ctx.museum = await kit('museum');
    player = avatar(K, X.getAvatar()); player.scale.setScalar(opts.avatarScale || 1.05); scene.add(player);
    player.userData.blob = blob(0.42); scene.add(player.userData.blob);
    (opts.npcs || []).forEach(n => {
      const a = avatar(K, n.look); a.scale.setScalar(opts.avatarScale || 1.05);
      const v = toV(n.x, n.y); a.position.copy(v); a.rotation.y = (n.face || 1) < 0 ? Math.PI * 0.75 : Math.PI * 1.25; a.rotation.y = 0;
      const tag = label(n.name, { size: 26, scale: .0085 }); tag.position.set(0, 1.7, 0); a.add(tag);
      const b = blob(0.4); b.position.set(v.x, v.y + 0.02, v.z); scene.add(b);
      scene.add(a); npcObjs.push({ n, a, phase: Math.random() * 6 });
    });
    let worn = JSON.stringify(X.getAvatar());
    document.addEventListener('lllx:change', () => { const now = JSON.stringify(X.getAvatar()); if (now === worn || !running) return; worn = now;   // a new trophy also fires this event: rebuild only when the explorer's look changed
      const sh = player.userData.blob, p = player.position.clone(), r = player.rotation.y; scene.remove(player); player = avatar(K, X.getAvatar()); player.scale.setScalar(opts.avatarScale || 1.05); player.userData.blob = sh; player.position.copy(p); player.rotation.y = r; scene.add(player); });
    (opts.spots || []).forEach(s => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), new THREE.MeshBasicMaterial({ color: '#d4af37', transparent: true, opacity: 0.0, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; const v = toV(s.x, s.y); ring.position.set(v.x, v.y + 0.04, v.z); scene.add(ring);
      const tag = label(s.label || 'Use', { color: '#ffe9a8', size: 26, scale: .0085 }); tag.position.set(v.x, v.y + (s.ly || 1.6), v.z); tag.visible = false; scene.add(tag);
      spotObjs.push({ s, ring, tag });
    });
    if (opts.scene3d) await opts.scene3d(ctx); else await defaultRoom(ctx, opts);
    host.classList.add('lll3d-ready');
  }).catch(e => { if (window.console) console.warn('LLL3D assets', e); });

  function blocked(x, y) {
    if (bounds && !bounds(x, y)) return true;
    for (let i = 0; i < solids.length; i++) { const s = solids[i]; if (x > s.x - 8 && x < s.x + s.w + 8 && y > s.y - 6 && y < s.y + s.h + 6) return true; }
    if (opts.block3 && opts.block3(x, y, P)) return true;
    const ns = opts.npcs || []; for (let j = 0; j < ns.length; j++) { const n = ns[j]; if (Math.hypot(x - n.x, y - n.y) < 16) return true; }
    return false;
  }
  function stepMove(dt) {
    let ix = 0, iy = 0;
    // T34 controls: arrows and Q/R turn the camera smoothly while held; A/D step aside; W/S and up/down walk; Shift runs
    const turn = ((keys.ArrowLeft || keys.q) ? 1 : 0) - ((keys.ArrowRight || keys.r || keys.e) ? 1 : 0);
    if (turn) { camS.yaw += turn * 2.1 * dt; hint.classList.add('gone'); }
    if (keys.a) ix -= 1; if (keys.d) ix += 1; if (keys.ArrowUp || keys.w) iy += 1; if (keys.ArrowDown || keys.s) iy -= 1;
    let dx = 0, dy = 0;
    if (ix || iy) {
      target = null; pendingUse = null;
      const fx = -Math.sin(camS.yaw), fz = -Math.cos(camS.yaw), rx = Math.cos(camS.yaw), rz = -Math.sin(camS.yaw);
      dx = fx * iy + rx * ix; dy = fz * iy + rz * ix;
    } else if (target) {
      const ddx = target.x - P.x, ddy = target.y - P.y, d = Math.hypot(ddx, ddy);
      if (d < 6) { target = null; if (pendingUse) { const u = pendingUse; pendingUse = null; use(u); } } else { dx = ddx / d; dy = ddy / d; }
    }
    /* slow in, slow out: the explorer gathers speed over about a sixth of a second and coasts to a stop instead of switching on and off */
    const go = !!(dx || dy), top = !go ? 0 : target ? Math.min(1, 0.35 + Math.hypot(target.x - P.x, target.y - P.y) / 60) : keys.Shift ? 1.75 : 1;
    P.v = RM ? top : P.v + (top - P.v) * Math.min(1, dt * (go ? 9 : 13)); if (P.v < 0.06) P.v = 0;
    if (go) { const m = Math.hypot(dx, dy) || 1; P.dx = dx / m; P.dy = dy / m; } else { dx = P.dx; dy = P.dy; }
    P.moving = P.v > 0;
    if (P.moving) {
      const vx = P.dx * speed * P.v * dt, vy = P.dy * speed * P.v * dt;
      let moved = false;
      if (!blocked(P.x + vx, P.y)) { P.x += vx; moved = true; }
      if (!blocked(P.x, P.y + vy)) { P.y += vy; moved = true; }
      if (dx) P.dir = dx > 0 ? 1 : -1;
      const want = Math.atan2(dx, dy);
      let dh = want - P.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); P.heading += dh * Math.min(1, dt * 12);
      P.step += dt * 11 * (0.35 + 0.65 * P.v); if (!moved) P.v = Math.min(P.v, 0.3);
      if (!moved && target) { target = null; pendingUse = null; }
      // the camera swings gently behind the explorer when walking forward (not when strafing or dragging)
      if (go && !drag && !RM) { const behind = P.heading + Math.PI; let dy2 = behind - camS.yaw; dy2 = Math.atan2(Math.sin(dy2), Math.cos(dy2)); const fwd = iy > 0 && !ix ? 1 : (target ? 0.5 : 0.15); camS.yaw += dy2 * Math.min(1, dt * 1.6 * fwd); }
    }
    if (!opts.bounds3) { P.x = Math.max(0, Math.min(W, P.x)); P.y = Math.max(0, Math.min(H, P.y)); }
  }
  function nearest() {
    let best = null, bd = 1e9;
    (opts.npcs || []).forEach(n => { const d = Math.hypot(n.x - P.x, n.y - P.y); if (d < 70 && d < bd) { bd = d; best = { kind: 'npc', e: n }; } });
    (opts.spots || []).forEach(s => { const d = Math.hypot(s.x - P.x, s.y - P.y); if (d < (s.r || 60) && d < bd) { bd = d; best = { kind: 'spot', e: s }; } });
    return best;
  }
  function use(o) {
    if (!o) return;
    if (o.kind === 'npc') { dlg.open(o.e, typeof o.e.tree === 'function' ? o.e.tree() : o.e.tree); live.textContent = 'Talking to ' + o.e.name; }
    else if (o.e.use) o.e.use();
  }

  function size() {
    const w = cv.clientWidth || 800, h = cv.clientHeight || 500;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 1.75));
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 640 ? 58 : 50; camera.updateProjectionMatrix();
    if (fx) fx.size(w, h, renderer.getPixelRatio());
  }
  const clock = new THREE.Clock();
  function frame() {
    if (!running) return;
    if (document.hidden) { paused = true; return; }
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    if (!RM) R1.U.uTime.value += dt;
    // R1 adaptive quality: if the first ~150 frames average slower than ~30 fps, drop ambient occlusion and render resolution
    if (fx && !fx.eased) { fx.n = (fx.n || 0) + 1; fx.sum = (fx.sum || 0) + dt; if (fx.n === 150) { fx.eased = true; if (fx.sum / fx.n > 0.034) { if (fx.ao) fx.ao.enabled = false; renderer.setPixelRatio(1); size(); } } }
    if (snow) { snow.userData.uCam.value.copy(camera.position); if (!RM && R1.U.uSnow.value < 1) R1.U.uSnow.value = Math.min(1, R1.U.uSnow.value + dt / 75); }   // snow settles over about 75 s
    if (!dlg.isOpen()) stepMove(dt);
    const nr = dlg.isOpen() ? null : nearest();
    if ((nr && nr.e) !== (near && near.e)) {
      near = nr;
      if (nr) { const lbl = nr.kind === 'npc' ? 'Talk to ' + nr.e.name : (nr.e.label || 'Use'); prompt.textContent = lbl + '  [E]'; prompt.hidden = false; live.textContent = lbl; } else prompt.hidden = true;
    }
    const pv = toV(P.x, P.y);
    if (player) {
      player.position.copy(pv); player.rotation.y = P.heading; player.userData.pose(P.step, P.moving, t);
      player.userData.blob.position.set(pv.x, pv.y + 0.02, pv.z);
    }
    npcObjs.forEach(o => {
      const d = Math.hypot(o.n.x - P.x, o.n.y - P.y);
      if ((o.a.visible = d < 1700) === false) return;   // residents far beyond the haze are not drawn
      const want = d < 160 ? Math.atan2(P.x - o.n.x, P.y - o.n.y) : Math.sin(t * 0.3 + o.phase) * 0.6;
      let dh = want - o.a.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); o.a.rotation.y += dh * Math.min(1, dt * 4);
      if (d < 150 && !o.met) { o.met = true; o.a.userData.wave(); } else if (d > 320) o.met = false;   // idle, notice, greet, listen
      o.a.userData.pose(0, false, t + o.phase);
    });
    spotObjs.forEach(o => { if ((o.ring.visible = Math.hypot(o.s.x - P.x, o.s.y - P.y) < 1100) === false) { o.tag.visible = false; return; } const on = !!(near && near.e === o.s); o.ring.material.opacity += ((on ? 0.95 : 0.28) - o.ring.material.opacity) * Math.min(1, dt * 8); o.ring.scale.setScalar(1 + (on && !RM ? Math.sin(t * 4) * 0.06 : 0)); o.tag.visible = on && !o.s.noTag; });
    if (target) { const tv = toV(target.x, target.y); playerMarker.position.set(tv.x, tv.y + 0.05, tv.z); playerMarker.visible = true; playerMarker.scale.setScalar(1 + (RM ? 0 : Math.sin(t * 6) * 0.12)); } else playerMarker.visible = false;
    ctx.tickers.forEach(f => f(t, dt));
    if (balls.length) stepBalls(dt, pv);
    // follow camera: behind and above the explorer, eased
    const look = new THREE.Vector3(pv.x, pv.y + 1.1, pv.z);
    const cp = new THREE.Vector3(pv.x + Math.sin(camS.yaw) * Math.cos(camS.pitch) * camS.dist, pv.y + 1.1 + Math.sin(camS.pitch) * camS.dist, pv.z + Math.cos(camS.yaw) * Math.cos(camS.pitch) * camS.dist);
    if (opts.camFloor != null) cp.y = Math.max(cp.y, opts.camFloor);
    // keep the explorer in view: if a building sits between the camera and the explorer, pull the camera in front of it
    if (ctx.occluders.length) {
      const dir = cp.clone().sub(look), len = dir.length(); dir.normalize(); occRay.set(look, dir); occRay.far = len;
      const hit = occRay.intersectObjects(ctx.occluders, true)[0];
      if (hit) cp.copy(look).addScaledVector(dir, Math.max(1.6, hit.distance - 0.4));
    }
    if (opts.camBox) {   // [x0, x1, z0, z1] (null = open): the camera pulls in and rises instead of passing through a solid wall
      const b = typeof opts.camBox === 'function' ? opts.camBox(pv.x, pv.z) : opts.camBox, dx = cp.x - pv.x, dz = cp.z - pv.z; let u = 1;
      if (b[0] != null && cp.x < b[0] && dx < 0) u = Math.min(u, (b[0] - pv.x) / dx); if (b[1] != null && cp.x > b[1] && dx > 0) u = Math.min(u, (b[1] - pv.x) / dx);
      if (b[2] != null && cp.z < b[2] && dz < 0) u = Math.min(u, (b[2] - pv.z) / dz); if (b[3] != null && cp.z > b[3] && dz > 0) u = Math.min(u, (b[3] - pv.z) / dz);
      if (u < 1) { u = Math.max(0.12, u); cp.x = pv.x + dx * u; cp.z = pv.z + dz * u; cp.y = pv.y + 1.1 + Math.min(cp.y - pv.y - 1.1 + (1 - u) * 0.5, 0.3 + Math.hypot(cp.x - pv.x, cp.z - pv.z) * 0.6); }   // stay low behind the explorer; from very close they are hidden instead of filling the view
    }
    if (opts.groundY) cp.y = Math.max(cp.y, ground(cp.x * PX + W / 2, cp.z * PX + H / 2) + (opts.minPitch != null ? 0.45 : 0.8));   // never inside a hillside
    if (!camPos || RM) camPos = cp.clone(); else camPos.lerp(cp, Math.min(1, dt * 6));
    if (shot && (P.moving || target)) { shot = null; camPos = null; if (opts.onShotEnd) opts.onShotEnd(); }
    if (shot) { camPos.copy(RM ? shot.p : camera.position.clone().lerp(shot.p, Math.min(1, dt * 3.2))); if (!RM) { shot.n.lerpVectors(shot.n0 || (shot.n0 = lastLook.clone()), shot.l, Math.min(1, shot.u = (shot.u || 0) + dt * 1.1)); } look.copy(shot.n); }
    lastLook.copy(look); if (!camPos) camPos = cp.clone(); if (player) player.visible = !shot && Math.hypot(camPos.x - pv.x, camPos.z - pv.z) > 1.15;
    camera.position.copy(camPos); camera.lookAt(look); scene.userData.dome.position.set(camPos.x, 0, camPos.z);
    ctx.cutaways.forEach(c => { c.o.visible = c.show(camera.position); });
    // signs above buildings fade out when the camera is close, so they never fill the screen
    ctx.signs.forEach(sg => { const d = camera.position.distanceTo(sg.getWorldPosition(tmpV)); if (!sg.userData.s0) sg.userData.s0 = sg.scale.clone(); sg.scale.copy(sg.userData.s0).multiplyScalar(Math.max(0.3, Math.min(1, d / 30))); const o = Math.max(0, Math.min(1, (d - 9) / 5)); sg.material.opacity = o; sg.visible = o > 0.02; });
    { const q = 36 / 2048 * 6, sx = Math.round(pv.x / q) * q, sz = Math.round(pv.z / q) * q; key.position.set(sx - 14, pv.y + 22, sz - 8); key.target.position.set(sx, pv.y, sz); }   // moves in steps, so shadow edges do not crawl
    if (fx) fx.render(); else outline.render(scene, camera);
    requestAnimationFrame(frame);
  }

  // input
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let drag = null;
  function groundHit(e) {
    const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    // NPCs first (generous hit box), then the ground plane near the explorer's height
    let hit = null, hd = 1e9;
    npcObjs.forEach(o => { const c = o.a.position.clone().add(new THREE.Vector3(0, 0.8, 0)); const d = ray.ray.distanceToPoint(c); if (d < 0.8 && d < hd) { hd = d; hit = { kind: 'npc', e: o.n }; } });
    if (hit) return hit;
    balls.forEach(b => { const d = ray.ray.distanceToPoint(b.g.position); if (d < b.r * 1.8 && d < hd) { hd = d; hit = { kind: 'ball', e: b }; } });
    if (hit) return hit;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -toV(P.x, P.y).y), pt = new THREE.Vector3();
    if (!ray.ray.intersectPlane(plane, pt)) return null;
    const x = pt.x * PX + W / 2, y = pt.z * PX + H / 2;
    let sp = null, sd = 1e9;
    (opts.spots || []).forEach(s => { const d = Math.hypot(s.x - x, s.y - y); if (d < Math.max(40, (s.r || 60) * 0.7) && d < sd) { sd = d; sp = s; } });
    if (sp) return { kind: 'spot', e: sp };
    return { kind: 'ground', x, y };
  }
  cv.style.touchAction = 'none';
  /* two fingers: pinch to zoom */
  const tp = new Map(); let pin = 0;
  const gap = () => { const a = [...tp.values()]; return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); };
  cv.addEventListener('pointerdown', e => { tp.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (tp.size === 2) { pin = gap(); drag = null; } }, true);
  cv.addEventListener('pointermove', e => { if (!tp.has(e.pointerId)) return; tp.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (tp.size === 2 && pin) { const g = gap(); camS.dist = Math.max(camS.minD, Math.min(camS.maxD, camS.dist * pin / (g || pin))); pin = g; } }, true);
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, e => { tp.delete(e.pointerId); pin = 0; }, true));
  cv.addEventListener('pointerdown', e => { if (dlg.isOpen() || tp.size > 1) return; drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} cv.focus({ preventScroll: true }); });
  cv.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    if (drag.moved > 6) { camS.yaw -= dx * 0.008; camS.pitch = Math.max(opts.minPitch != null ? opts.minPitch : 0.12, Math.min(1.15, camS.pitch + dy * 0.005)); hint.classList.add('gone'); }
  });
  cv.addEventListener('pointerup', e => {
    if (!drag) return; const was = drag; drag = null;
    if (was.moved > 6) return;
    const h = groundHit(e); if (!h) return;
    if (h.kind === 'ball') { const b = h.e, cp = camera.position, dx = b.g.position.x - cp.x, dz = b.g.position.z - cp.z, l = Math.hypot(dx, dz) || 1; b.vx += dx / l * speed * 2.2; b.vy += dz / l * speed * 2.2; hint.classList.add('gone'); return; }
    if (h.kind === 'npc') { target = { x: h.e.x, y: h.e.y + 30 }; pendingUse = { kind: 'npc', e: h.e }; }
    else if (h.kind === 'spot') { target = { x: h.e.x, y: h.e.y + (h.e.stand || 0) }; pendingUse = { kind: 'spot', e: h.e }; }
    else { target = { x: h.x, y: h.y }; pendingUse = null; if (bounds && !bounds(h.x, h.y)) target = null; }
    hint.classList.add('gone');
  });
  cv.addEventListener('pointercancel', () => { drag = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); camS.dist = Math.max(camS.minD, Math.min(camS.maxD, camS.dist * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: false });
  if (!cv.hasAttribute('tabindex')) cv.setAttribute('tabindex', '0');
  cv.style.outline = 'none';
  cv.dataset.walk = '1';   // lll-universal.js routes the keyboard here while this room is on screen: no click needed to start walking
  cv.addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (dlg.isOpen()) return;
    if (/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|w|a|s|d|q|r|Shift)$/.test(k) || (k === 'e' && !near)) { keys[k] = true; e.preventDefault(); hint.classList.add('gone'); }
    else if (k === 'e' || k === 'Enter' || k === ' ') { e.preventDefault(); if (near) use(near); }
  });
  cv.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete keys[k]; });
  cv.addEventListener('blur', () => { keys = {}; });
  prompt.addEventListener('click', () => { if (near) use(near); });
  dlg.onClose(() => cv.focus({ preventScroll: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && paused && running) { paused = false; clock.getDelta(); requestAnimationFrame(frame); } });
  addEventListener('resize', size); size();
  if (window.ResizeObserver) new ResizeObserver(() => size()).observe(cv);
  requestAnimationFrame(frame);
  const api = {
    player: P, three: ctx, ready, shot: (p, l) => ctx.shot(p, l),
    balls: () => balls.map(b => ({ x: Math.round(b.x), y: Math.round(b.y) })),
    view: (yaw, pitch, dist) => { if (yaw != null) camS.yaw = yaw; if (pitch != null) camS.pitch = pitch; if (dist != null) camS.dist = Math.max(camS.minD, Math.min(camS.maxD, dist)); camPos = null; },
    cam: () => ({ x: P.x - (cv.clientWidth || 800) / 2, y: P.y - (cv.clientHeight || 500) / 2, zoom: 1 }),
    dialogue: dlg,
    talk: id => { const n = (opts.npcs || []).filter(x => x.id === id)[0]; if (n) use({ kind: 'npc', e: n }); },
    teleport: (x, y) => { P.x = x; P.y = y; P.v = 0; target = null; pendingUse = null; camPos = null; },
    walkTo: (x, y) => { target = { x, y }; pendingUse = null; },
    stop: () => { running = false; try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) {} },   // a closed room gives its graphics memory back
    say: s => { live.textContent = s; },
    resize: size
  };
  try { if (/[?&]gl=force\b/.test(location.search)) (window.LLL_ROOM_QA = window.LLL_ROOM_QA || {})[cv.id || 'room'] = Object.assign({ blocked, opts }, api); } catch (e) {}   // QA only: the browser checks stand at a given spot
  return api;
}

/* ---------- a generic room: the 2D room's floor art laid out as a diorama board, its furniture raised into 3D blocks ---------- */
async function defaultRoom(ctx, opts) {
  const { THREE, scene, toV, PX, W, H } = ctx;
  const maxT = 2048, s = Math.min(1, maxT / Math.max(W, H));
  const c = document.createElement('canvas'); c.width = Math.round(W * s); c.height = Math.round(H * s);
  const g = c.getContext('2d'); g.scale(s, s);
  try { if (opts.drawBack) opts.drawBack(g, { x: 0, y: 0 }, 0, W, H); } catch (e) { g.fillStyle = '#1c2442'; g.fillRect(0, 0, W, H); }
  try { const items = opts.items ? opts.items(0) : []; items.slice().sort((a, b) => a.y - b.y).forEach(it => { try { it.draw(g, 0); } catch (_) {} }); } catch (_) {}
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const w = W / PX, h = H / PX;
  // the museum hall around the diorama, so there is a world past the edge of the room
  ctx.backdrop('hall', { w, h, accent: opts.accent3d || '#4fd1f0' });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex, gradientMap: gradient() }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // R1 (high tier): a polished museum floor; a planar reflection sits just under the floor art, which lets 14% of it through
  { const mr = ctx.fx && ctx.fx.mirror(w, h, '#9aa6c4'); if (mr) { mr.position.y = -0.012; scene.add(mr); floor.material.transparent = true; floor.material.opacity = 0.86; } }
  // the tray the diorama sits in: a deep navy base with a gold rim
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1.2, h + 1.2), toon('roof', '#1a2342')); base.position.y = -0.62; base.receiveShadow = true; scene.add(base);
  const rimM = toon('gold', '#d4af37');
  [[0, -(h / 2 + 0.6), w + 1.3, 0.14], [0, h / 2 + 0.6, w + 1.3, 0.14], [-(w / 2 + 0.6), 0, 0.14, h + 1.3], [w / 2 + 0.6, 0, 0.14, h + 1.3]].forEach(([x, z, sx, sz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.16, sz), rimM); m.position.set(x, 0.02, z); scene.add(m); });
  // low walls around the room edge so it reads as a room, not a tile
  const wallM = toon('stone', '#2a3558');
  [[0, -h / 2 - 0.25, w + 1, 0.5], [-(w / 2 + 0.25), 0, 0.5, h], [w / 2 + 0.25, 0, 0.5, h]].forEach(([x, z, sx, sz]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 2.2, sz), wallM); m.position.set(x, 1.1, z); m.castShadow = m.receiveShadow = true; scene.add(m); });
  // furniture: each solid is raised into a block whose top carries the room's own drawing of it, with shaded sides and a brass edge
  const topMat = new THREE.MeshToonMaterial({ map: tex, gradientMap: gradient() });
  (opts.solids || []).forEach(sd => {
    if (sd.w * sd.h > W * H * 0.4 || sd.w < 6 || sd.h < 6) return;
    const hgt = Math.max(0.45, Math.min(1.5, Math.sqrt(sd.w * sd.h) / PX * 0.4));
    let col = '#6b5a8a';
    try { const d = g.getImageData(Math.round((sd.x + sd.w / 2) * s), Math.round((sd.y + sd.h / 2) * s), 1, 1).data; col = '#' + new THREE.Color(d[0] / 255, d[1] / 255, d[2] / 255).multiplyScalar(0.72).getHexString(); } catch (_) {}
    const geo = new THREE.BoxGeometry(sd.w / PX, hgt, sd.h / PX);
    const v = toV(sd.x + sd.w / 2, sd.y + sd.h / 2);
    const uv = geo.attributes.uv, pos = geo.attributes.position, nor = geo.attributes.normal;
    for (let i = 0; i < uv.count; i++) if (nor.getY(i) > 0.5) { const x = pos.getX(i) + v.x, z = pos.getZ(i) + v.z; uv.setXY(i, (x + w / 2) / w, 1 - (z + h / 2) / h); }
    const side = toon('stone', '#' + col.replace('#', ''));
    const m = new THREE.Mesh(geo, [side, side, topMat, side, side, side]);
    m.position.set(v.x, hgt / 2, v.z); m.castShadow = m.receiveShadow = true; scene.add(m);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(sd.w / PX + 0.05, 0.05, sd.h / PX + 0.05), toon('gold', '#d4af37')); trim.position.set(v.x, 0.03, v.z); scene.add(trim);
  });
  // warm ceiling lights over the room so every corner is readable
  scene.add(new THREE.HemisphereLight('#ffffff', '#5a4a3a', 0.85));
  const nx = Math.max(1, Math.round(w / 12)), nz = Math.max(1, Math.round(h / 12));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const L = new THREE.PointLight('#ffe2b0', 10, 16, 2); L.position.set(-w / 2 + (i + 0.5) * w / nx, 4.5, -h / 2 + (j + 0.5) * h / nz); scene.add(L); }
  // spots get a small brass plinth so every interactive point has a 3D landmark
  const props = await kit('props');
  (opts.spots || []).forEach(sp => { if (sp.noPlinth) return; const p = props.get('plinth'); const v = toV(sp.x, sp.y); p.position.set(v.x, 0, v.z - 0.9); p.scale.setScalar(0.6); scene.add(p); });
}

window.LLL3D = { supported, roam, kit, paint, toon, label, avatar, THREE, PX, PAL, WING_COLORS, festive: (cv, kind) => festive(cv, kind, { toon, gradient, kit }) };
