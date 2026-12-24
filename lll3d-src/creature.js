/* R2: living 3D animals for walkable rooms.
   lll-creature3d.js assembles a creature from parts (torso, hips, knees, neck, jaw, tail, wings, fins). Here each body becomes
   one skinned mesh with a real skeleton: every part is welded to its joint, colours are baked into the vertices, and the geometry
   is shared by all animals of that species, so an animal costs one draw call however many parts it has.
   The gait is driven by the distance walked, so feet do not slide: four-legged animals walk in a lateral sequence, two-legged ones
   alternate, insects use a tripod, snakes and fish pass a wave along the body, birds and bats spread and beat their wings.
   Toy models: body plans are shared between related species and are not anatomically exact. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const cache = new Map(), V = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color();
let MAT = null;
const h3 = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };

function template(key, r, pal) {
  if (cache.has(key)) return cache.get(key);
  const L = window.LLL_C3D; if (!L || !L.assemble) return null;
  const mats = new Map();
  const A = L.assemble(THREE, (col, o) => { const k = col + (o.e || ''); if (!mats.has(k)) { const m = new THREE.MeshBasicMaterial(); try { m.color.set(/^rgba/.test(col) ? '#cfe2f2' : col); } catch (e) { m.color.set('#999'); } mats.set(k, m); } return mats.get(k); }, r, pal);
  const root = A.root; root.position.set(0, 0, 0); root.position.copy(A.base); root.updateMatrixWorld(true);
  const joints = [], idx = new Map();
  (function walk(o, p) { let me = p; if (o.isGroup) { me = joints.length; idx.set(o, me); joints.push({ p, pos: o.position.clone(), rot: o.rotation.clone(), scl: o.scale.clone(), y: V.setFromMatrixPosition(o.matrixWorld).y }); } o.children.forEach(c => walk(c, me)); })(root, -1);
  const geos = [];
  root.traverse(o => {
    if (!o.isMesh) return; let g = o.parent; while (g && !g.isGroup) g = g.parent; const j = idx.get(g);
    let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(o.matrixWorld);
    if (o.matrixWorld.determinant() < 0) return;
    ['uv', 'uv1', 'color'].forEach(n => q.deleteAttribute(n));
    const n = q.attributes.position.count, P = q.attributes.position, N = q.attributes.normal, col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); C.copy(o.material.color);
    const small = (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)).radius * Math.max(o.scale.x, o.scale.y, o.scale.z) < 0.09;
    for (let i = 0; i < n; i++) {   // countershading and a fine coat mottle, fixed to the body
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), sh = small ? 1 : 0.93 + 0.1 * N.getY(i) * 0.5 + 0.09 * (h3(Math.round(x * 9), Math.round(y * 9), Math.round(z * 9)) - 0.5);
      col[i * 3] = C.r * sh; col[i * 3 + 1] = C.g * sh; col[i * 3 + 2] = C.b * sh; si[i * 4] = j; sw[i * 4] = 1;
    }
    q.setAttribute('color', new THREE.BufferAttribute(col, 3)); q.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); q.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); geos.push(q);
  });
  const geo = mergeGeometries(geos); geos.forEach(g => g.dispose()); geo.computeBoundingSphere();
  const ref = a => (a || []).map(o => idx.get(o)).filter(i => i != null), one = o => (o && idx.has(o) ? idx.get(o) : -1);
  const legs = ref(A.legs), T = { geo, joints, inv: null, legs, knees: (A.legs || []).map(l => one(l.userData.knee)), torso: one(A.torso), head: one(A.head), neck: one(A.neck), jaw: one(A.jaw), eyes: ref((A.eyes || []).filter(e => !e.userData.socket)), ears: ref((A.ears || []).filter(e => e.isGroup)), tail: ref(A.tail), wings: ref(A.wings), fins: ref(A.fins), trunk: ref(A.trunk), coils: ref(A.coils), arch: A.arch, kind: A.kind || '', height: A.height, hip: legs.length ? joints[legs[0]].y : 0.4 };
  cache.set(key, T); return T;
}

export function creature(gradient, r, pal) {
  const T = template(r[0] + '|' + r[4], r, pal); if (!T) return null;
  if (!MAT) { MAT = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradient() }); MAT.userData.outlineParameters = { thickness: 0.0028, color: [0.03, 0.04, 0.09], alpha: 1 }; }
  const B = T.joints.map(j => { const b = new THREE.Bone(); b.position.copy(j.pos); b.rotation.copy(j.rot); b.scale.copy(j.scl); return b; }); T.joints.forEach((j, i) => { if (j.p >= 0) B[j.p].add(B[i]); });
  const mesh = new THREE.SkinnedMesh(T.geo, MAT); mesh.add(B[0]); mesh.updateMatrixWorld(true);
  if (!T.inv) T.inv = B.map(b => b.matrixWorld.clone().invert());
  mesh.bind(new THREE.Skeleton(B, T.inv), new THREE.Matrix4());
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, T.height / 2, 0), 2.4); mesh.castShadow = mesh.receiveShadow = true;
  const seed = Math.random() * 20, R = T.joints; let ph = seed, amt = 0, fly = 0, graze = 0;
  const add = (i, x, y, z) => { if (i < 0) return; const q = R[i].rot; B[i].rotation.set(q.x + x, q.y + y, q.z + z); };
  const grazer = /hoof|pachy|ratite|wader|turtle/.test(T.arch), n = T.legs.length, quad = n === 4;
  const hopper = T.kind === 'hopper', OFF = hopper ? [0, 0, 0, 0] : quad ? [0.25, 0.75, 0, 0.5] : n === 6 ? [0, 0.5, 0.5, 0, 0, 0.5] : [0, 0.5];   // walk: hind foot, then the fore foot on the same side
  return { obj: mesh, height: T.height, arch: T.arch,
    /* s: { v: metres per second in room units, mode: walk | swim | fly | hang, scale } */
    update(t, dt, s) {
      t += seed; const mv = s.v > 0.02, k = Math.min(1, dt * 6); amt += ((mv ? 1 : 0) - amt) * k; fly += ((s.mode === 'fly' ? 1 : 0) - fly) * k;
      const sc = s.scale || 1, strideL = Math.max(0.25, T.hip * sc * 1.9); ph += (s.v || 0) * dt / strideL * Math.PI * 2;
      const br = Math.sin(t * 1.7), run = Math.min(1, (s.v || 0) / (strideL * 1.6));
      if (T.torso >= 0) { const J = R[T.torso]; B[T.torso].scale.set(J.scl.x * (1 + br * 0.008), J.scl.y * (1 + br * 0.02), J.scl.z * (1 + br * 0.014)); B[T.torso].position.y = J.pos.y + (hopper ? Math.max(0, Math.sin(ph)) * 0.42 : quad ? Math.cos(ph * 2) * 0.012 : Math.abs(Math.sin(ph)) * 0.03) * amt; }
      if (s.mode === 'swim') {
        const f = t * (mv ? 7 : 3), a = mv ? 1 : 0.5, up = T.arch === 'whale' || T.arch === 'seal';   // whales and seals beat up and down, fish side to side
        T.tail.forEach((i, j) => up ? add(i, 0, 0, Math.sin(f * 0.6 - j * 0.8) * 0.22 * a) : T.arch === 'octo' ? add(i, 0, 0, Math.sin(f * 0.5 + j * 0.4) * 0.3) : add(i, 0, Math.sin(f - j * 0.8) * (0.2 + j * 0.1) * a, 0));
        T.fins.forEach((i, j) => add(i, 0, Math.sin(t * 2.4 + j) * 0.2, Math.sin(t * 1.8 + j * 3) * 0.25)); T.legs.forEach((i, j) => { if (T.arch === 'turtle') add(i, 0, 0, Math.sin(t * 2 + (j % 2 ? 0 : 0.3) + (j > 1 ? 2 : 0)) * 0.7); });
        if (T.torso >= 0) add(T.torso, 0, up ? 0 : Math.sin(f + 1) * 0.06 * a, up ? Math.sin(f * 0.6 + 1) * 0.05 : 0);
      } else {
        T.legs.forEach((i, j) => {
          if (T.arch === 'octo') return; const p = ph + OFF[j % OFF.length] * Math.PI * 2, bugLeg = n === 6;
          if (hopper) { const a = Math.sin(ph), fore = j < 2; add(i, 0, 0, (fore ? -0.1 * a : 0.55 * a) * amt); if (!fore && T.knees[j] >= 0) add(T.knees[j], 0, 0, -Math.max(0, a) * 0.7 * amt); return; }
          if (T.arch === 'frog') { const hp = Math.max(0, Math.sin(ph)); add(i, 0, 0, (j > 1 ? -1 : 0.5) * hp * 0.9 * amt); return; }
          const sw = Math.sin(p) * (bugLeg ? 0.35 : quad ? 0.36 + run * 0.16 : 0.5) * amt; if (bugLeg) add(i, 0, 0, sw); else add(i, 0, 0, sw - fly * 0.9);
          if (T.knees[j] >= 0) add(T.knees[j], 0, 0, -Math.max(0, Math.cos(p)) * (0.55 + run * 0.3) * amt - (T.kind === 'theropod' ? 0.05 : 0));
        });
        if (T.coils.length) T.coils.forEach((i, j) => { const J = R[i], w = Math.sin(j * 0.42 - ph * 1.6 - t * 0.35) * 0.24; B[i].position.set(J.pos.x, J.pos.y, w); });
        T.tail.forEach((i, j) => add(i, 0, Math.sin(t * (mv ? 2.6 : 1.4) - j * 0.65) * (0.11 + j * 0.02), mv ? 0.03 : 0));
      }
      /* wings: folded at rest, spread and beating in the air; apes and monkeys swing their arms (their arms are listed as wings) */
      T.wings.forEach((i, j) => {
        const sd = j % 2 ? 1 : -1, J = R[i];
        if (T.arch === 'primate') { add(i, 0, 0, Math.sin(ph + (j ? Math.PI : 0) + Math.PI) * 0.45 * amt + (mv ? 0 : Math.sin(t * 0.8 + j) * 0.04)); return; }
        const fast = T.arch === 'bug' ? 34 : T.arch === 'bat' ? 13 : 9, beat = Math.sin(t * fast) * (T.arch === 'bug' ? 0.7 : 0.62) + 0.12, open = T.arch === 'bat' || T.arch === 'bug' ? 1 : fly;
        const live = Math.max(fly, T.arch === 'bug' && mv ? 1 : 0), fl = T.arch === 'bat' ? fly : live;
        if (T.arch === 'bat' || T.arch === 'bug') { add(i, -sd * (beat * fl + (1 - fl) * (T.arch === 'bat' ? -1.15 : 0.15)), 0, 0); return; }
        B[i].rotation.set(J.rot.x - sd * beat * fly, J.rot.y + sd * 1.35 * open, J.rot.z); B[i].scale.set(J.scl.x * (1 + 0.95 * open), J.scl.y, J.scl.z * (1 + 0.45 * open));
        if (!fly && T.arch === 'penguin') add(i, sd * (0.12 + Math.sin(t * 2) * 0.06), 0, 0);
      });
      /* head: looks about, bobs with the walk; grazing animals lower it while they stand */
      const want = !mv && grazer && Math.sin(t * 0.23) > 0.25 && s.mode !== 'swim' ? 1 : 0; graze += (want - graze) * Math.min(1, dt * 1.6);
      if (T.neck >= 0 && T.neck !== T.head) add(T.neck, 0, 0, -graze * (T.arch === 'pachy' ? 0.25 : 1.25) + Math.sin(ph * 2 + 0.6) * 0.05 * amt);
      const g = Math.sin(t * 0.45) * 0.5 + Math.sin(t * 0.17) * 0.5; add(T.head, 0, g * g * g * 0.8 * (1 - graze), graze * 0.5 - fly * 0.1);
      if (T.jaw >= 0) add(T.jaw, 0, 0, graze > 0.6 ? -Math.abs(Math.sin(t * 5)) * 0.14 : (t % 7.5) < 0.7 ? -Math.sin((t % 7.5) / 0.7 * Math.PI) * 0.3 : 0);
      const shut = (t % 3.9) < 0.11 ? 0.12 : 1; T.eyes.forEach(i => { B[i].scale.y = R[i].scl.y * shut; });
      T.ears.forEach((i, j) => add(i, 0, 0, T.arch === 'pachy' ? Math.sin(t * 1.3) * 0.05 : (t + j) % 4.7 < 0.25 ? Math.sin(t * 34) * 0.2 : 0)); if (T.arch === 'pachy') T.ears.forEach((i, j) => add(i, 0, (j ? 1 : -1) * (0.1 + Math.max(0, Math.sin(t * 1.1)) * 0.35), 0));
      T.trunk.forEach((i, j) => add(i, 0, Math.sin(t * 0.8 - j * 0.4) * 0.08, Math.sin(t * 1.2 - j * 0.5) * 0.1));
    },
    dispose() { mesh.skeleton.dispose(); } };
}
