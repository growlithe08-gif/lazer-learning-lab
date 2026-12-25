/* The Lab's one furniture kit (assets/3d/museum.glb, built by qa/blender/build_museum.py). Every room places the same bench, chair, lamp, plant or
   tree through these helpers; a room only sets ctx.theme, so wood may turn to iron or stone and cloth change colour, never the model.
     k.theme = { frame: 'wood|#7a4a2a', cloth: 'cloth|#1f5a50', ... }
     k.std(name, over)                          a model in the room's theme
     k.put(b, name, x, z, ry, s, y, over)       the same, placed in a builder's group (it is baked with the rest)
     k.rope(b, x0, z0, x1, z1)                  a sagging velvet rope between two stanchions; k.ropeLine(b, points) also sets the stanchions
     k.lampAt / k.lantern / k.lamppost / k.pendant   the light fittings with their halo; k.candle returns { on(bool) }
     k.globe(x, z, o), k.cat(x, z, ry, o), k.fountain(b, x, z, s)   models with moving parts */
export function makeStd(ctx, R1) {
  const T = ctx.THREE, RM = ctx.RM, R = ctx.room, PI = Math.PI;
  ctx.theme = ctx.theme || {};
  ctx.std = (n, over) => ctx.museum.get(n, Object.assign({}, ctx.theme, over));
  /* floor-standing pieces are solid: width and depth of the part you would bump into */
  const FOOT = { plant: [0.5, 0.5], bench: [1.8, 0.55], armchair: [0.9, 0.8], tree: [0.3, 0.3], pine: [0.4, 0.4], counter: [2.6, 0.7], desk: [2.3, 0.8], table_long: [3.2, 1.0], table_round: [0.9, 0.9], lamppost: [0.24, 0.24], stanchion: [0.16, 0.16], barstool: [0.3, 0.3], fountain: [2.6, 2.6], globestand: [0.8, 0.8] }, v = new T.Vector3();
  ctx.footprint = (n, x, z, ry, s) => { const f = FOOT[n]; if (!f || !ctx.solids) return; const c = Math.abs(Math.cos(ry || 0)), q = Math.abs(Math.sin(ry || 0)), w = (f[0] * c + f[1] * q) * (s || 1) * ctx.PX, h = (f[0] * q + f[1] * c) * (s || 1) * ctx.PX; ctx.solids.push({ x: x * ctx.PX + ctx.W / 2 - w / 2, y: z * ctx.PX + ctx.H / 2 - h / 2, w, h, kit: n }); };
  ctx.put = (b, n, x, z, ry, s, y, over) => { const g = b.group; if (!(y > 0.35) && FOOT[n]) { g.updateWorldMatrix(true, false); v.set(x, y || 0, z).applyMatrix4(g.matrixWorld); const k = g.matrixWorld.getMaxScaleOnAxis(); if (v.y < 0.35 && k > 0.8) ctx.footprint(n, v.x, v.z, ry, s); } return b.put(ctx.std(n, over), x, z, ry, s, y); };
  ctx.rope = (b, x0, z0, x1, z1, m) => { const p = []; for (let i = 0; i <= 10; i++) { const u = i / 10; p.push([x0 + (x1 - x0) * u, 0.82 - Math.sin(u * PI) * 0.3, z0 + (z1 - z0) * u]); } b.tube(p, 0.036, m || ctx.theme.cloth || 'cloth|#8a1a2c', { seg: 18, rad: 8 }); };
  ctx.ropeLine = (b, pts, m, over) => pts.forEach((q, i) => { ctx.put(b, 'stanchion', q[0], q[1], 0, 1, 0, over); if (i) ctx.rope(b, pts[i - 1][0], pts[i - 1][1], q[0], q[1], m); });
  const lit = (b, x, y, z, c, s, o) => R.glow(b.group, x, y, z, c || '#ffd898', s, o);
  ctx.lampAt = (b, x, y, z, ry, over) => { ctx.put(b, 'lamp', x, z, ry, 1, y, over); lit(b, x + Math.sin(ry || 0) * 0.14, y + 0.36, z + Math.cos(ry || 0) * 0.14, '#ffdc9c', 1.35, 0.38); };
  ctx.lantern = (b, x, z, s, y, o) => { o = o || {}; s = s || 1; y = y || 0; ctx.put(b, 'lantern', x, z, o.ry || 0, s, y, o.over); if (o.lit !== false) { ctx.put(b, 'flame', x, z, 0, s, y); lit(b, x, y + 0.17 * s, z, '#ffb45a', 1.7 * s, 0.42); } };
  ctx.lamppost = (b, x, z, s, over) => { s = s || 1; ctx.put(b, 'lamppost', x, z, 0, s, 0, over); lit(b, x, 2.5 * s, z, '#ffc878', 2.3, 0.45); };
  ctx.pendant = (b, x, y, z, s, over) => { ctx.put(b, 'pendant', x, z, 0, s || 1, y, over); lit(b, x, y + 0.05, z, '#ffcf8a', 1.6 * (s || 1), 0.42); };
  ctx.candle = (b, x, y, z, s, over) => { s = s || 1; ctx.put(b, 'candle', x, z, 0, s, y, over); return R.flame(b.group, x, y + 0.2 * s, z, 0.55 * s, { halo: 0.9 }); };
  /* the world as the Lab draws it: one map, one ocean, for every globe */
  let EARTH = null;
  ctx.earth = (hi) => { const W = window.LLL_WORLD && window.LLL_WORLD.c; if (EARTH && !hi) return EARTH; const t = R.tex(1024, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#dcecf6'); g.addColorStop(0.1, '#2f82c8'); g.addColorStop(0.9, '#246aa8'); g.addColorStop(1, '#eef6fb'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); if (W && window.Path2D) { c.scale(1.024, 1.024); c.strokeStyle = 'rgba(30,60,50,.35)'; c.lineWidth = 0.6; Object.keys(W).forEach((i, n) => { c.fillStyle = i === hi ? '#ffd76a' : ['#6fae5a', '#86b85f', '#c9b06a', '#5f9f58'][n % 4]; const p = new Path2D(W[i].p); c.fill(p); c.stroke(p); }); } }); if (!hi) EARTH = t; return t; };
  ctx.globe = (parent, x, z, o) => { o = o || {}; const s = o.s || 1, g = new T.Group(), tilt = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(0.62, 44, 28), R1.surface(R.picture(ctx.earth(o.hi)), 'floor')); ball.castShadow = true; tilt.add(ball); tilt.rotation.z = -0.41; tilt.position.y = 1.35; g.add(tilt); g.add(ctx.std('globestand', o.over)); R.live(g); g.position.set(x, o.y || 0, z); g.scale.setScalar(s); (parent.add ? parent : ctx.scene).add(g);
    const st = { ball, v: o.v || 0.22, kick: 0 }; if (!RM) ctx.tickers.push((t, dt) => { st.kick *= Math.exp(-dt * 0.9); ball.rotation.y += dt * (st.v + st.kick); }); return st; };
  ctx.cat = (x, z, ry, o) => { o = o || {}; const c = ctx.std('cat', o.over), g = new T.Group(); ctx.bake(c); g.add(c); g.position.set(x, o.y || 0, z); g.rotation.y = ry || 0; g.scale.setScalar(o.s || 1); ctx.scene.add(g); if (!RM) ctx.tickers.push(t => { const b = Math.sin(t * 1.5), tw = (t * 0.13) % 1 < 0.02 ? Math.sin(t * 40) * 0.02 : 0; c.scale.set(1 - b * 0.012, 1 + b * 0.04, 1 - b * 0.012); c.rotation.z = tw; }); return g; };
  ctx.fountain = (b, x, z, s, over) => { s = s || 1; ctx.put(b, 'fountain', x, z, 0, s, 0, over); if (RM) return; const n = R1.tier() === 'low' ? 70 : 190, g = new T.BufferGeometry(), p = new Float32Array(n * 3), q = []; for (let i = 0; i < n; i++) q.push([Math.random() * PI * 2, Math.random(), i % 3]);
    g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: '#dcf4ff', size: 0.05 * s, transparent: true, opacity: 0.85, depthWrite: false })); m.frustumCulled = false; R.live(m); b.group.add(m);
    const rings = [0, 1, 2].map(i => { const r = new T.Mesh(new T.RingGeometry(0.96, 1, 48), new T.MeshBasicMaterial({ color: '#e4f7ff', transparent: true, depthWrite: false })); r.material.userData.outlineParameters = { visible: false }; r.rotation.x = -PI / 2; r.position.set(x, 0.385 * s, z); R.live(r); b.group.add(r); return r; });
    ctx.tickers.push(t => { for (let i = 0; i < n; i++) { const u = (q[i][1] + t * 0.8) % 1, a = q[i][0]; let r, y; if (q[i][2]) { r = 0.62 + u * 0.38; y = 1.18 + 0.12 * u - 0.93 * u * u; } else { r = u * 0.3; y = 1.68 + 1.1 * u - 1.3 * u * u; } p[i * 3] = x + Math.cos(a) * r * s; p[i * 3 + 1] = y * s; p[i * 3 + 2] = z + Math.sin(a) * r * s; } g.attributes.position.needsUpdate = true;
      rings.forEach((r, i) => { const u = (t * 0.45 + i / 3) % 1; r.scale.setScalar((0.35 + u * 0.78) * s); r.material.opacity = 0.42 * (1 - u); }); }); };
  /* the kit's geometry by role, for forests drawn as instances */
  ctx.parts = (n) => { const out = {}, o = ctx.museum.map[n]; o.updateMatrixWorld(true); o.traverse(m => { if (m.isMesh) out[String(m.material.name).replace(/\.\d+$/, '')] = m.geometry.clone(); }); return out; };
  /* many copies of one model as instances: list of { x, y, z, ry, s, tint }; tint colours the leaves of that copy */
  ctx.many = (n, list, over) => { if (!list.length) return []; list.forEach(o => ctx.footprint(n, o.x, o.z, o.ry, o.s)); const src = ctx.std(n, over), M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(0, 1, 0), C = new T.Color(), out = []; src.updateMatrixWorld(true);
    src.traverse(m => { if (!m.isMesh) return; const leafy = /^leaf/.test(m.userData.role || ''), mat = leafy && list[0].tint ? ctx.toon(m.userData.role, '#ffffff') : m.material, q = new T.InstancedMesh(m.geometry, mat, list.length);
      list.forEach((o, i) => { M.compose(new T.Vector3(o.x, o.y || 0, o.z), Q.setFromAxisAngle(U, o.ry || 0), new T.Vector3(o.s || 1, (o.s || 1) * (o.sy || 1), o.s || 1)); q.setMatrixAt(i, M.multiply(m.matrixWorld)); if (leafy && o.tint) q.setColorAt(i, C.set(o.tint).multiplyScalar(m.userData.role === 'leafDark' ? 0.72 : 1)); });
      q.castShadow = m.castShadow; q.receiveShadow = true; q.computeBoundingSphere(); ctx.scene.add(q); out.push(q); }); return out; };
}
