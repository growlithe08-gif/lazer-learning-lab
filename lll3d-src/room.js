/* R2: helpers every walkable room shares: two-sided toon sheets, painted floors with an optional reflection, glows, fire, steam,
   fireflies, walls and roofs that step aside for the camera, and walkers who stop for the explorer. */
import * as THREE from 'three';
export function makeRoom(ctx, R1, gradient, lampMat) {
  const RM = ctx.RM, live = o => { o.userData.live = true; return o; };
  const face = (c, o) => { const m = new THREE.MeshToonMaterial({ color: c, gradientMap: gradient(), side: THREE.DoubleSide, transparent: !!(o && o.opacity), opacity: (o && o.opacity) || 1 }); m.userData.outlineParameters = o && (o.opacity || o.noLine) ? { visible: false } : { thickness: 0.0028, color: [0.03, 0.04, 0.09], alpha: 1 }; return m; };
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); draw(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const picture = (t, o) => { const m = new THREE.MeshToonMaterial({ map: t, gradientMap: gradient(), side: o && o.two ? THREE.DoubleSide : THREE.FrontSide }); m.userData.outlineParameters = { visible: false }; return m; };
  /* floor(parent, w, d, cx, cz, draw(g, W, H, pxPerUnit), { px, tint, y }) */
  const floor = (g, w, d, cx, cz, draw, o) => {
    o = o || {}; const px = o.px || Math.min(80, 2048 / Math.max(w, d)), t = tex(w * px, d * px, (c, W, H) => draw(c, W, H, px)), m = R1.surface(picture(t), 'floor'); if (o.lines) m.userData.outlineParameters = {};
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); q.rotation.x = -Math.PI / 2; q.position.set(cx, o.y || 0, cz); q.receiveShadow = true; g.add(q);
    const mr = o.tint && R1.mirror(w, d, o.tint); if (mr) { mr.position.set(cx, (o.y || 0) - 0.015, cz); g.add(mr); m.transparent = true; m.opacity = o.gloss || 0.86; } return q;
  };
  const glow = (g, x, y, z, c, s, o) => { const h = R1.halo(c, s, o); h.position.set(x, y, z); g.add(h); return h; };
  const light = (c, i, x, y, z, d) => { const p = new THREE.PointLight(c, i, d || 15, 1.65); p.position.set(x, y, z); ctx.scene.add(p); return p; };
  /* a flame that leans and breathes; returns { on(bool) } */
  const FG = new THREE.LatheGeometry([[0, -0.02], [0.034, 0.03], [0.04, 0.07], [0.022, 0.14], [0, 0.22]].map(p => new THREE.Vector2(p[0], p[1])), 10);
  const flames = [], wisp = [];
  const flame = (g, x, y, z, s, o) => { const f = live(new THREE.Mesh(FG, lampMat((o && o.color) || '#ffb84a', 1.7))); f.position.set(x, y, z); f.scale.setScalar(s || 1); g.add(f); const h = o && o.halo === 0 ? null : glow(g, x, y + 0.1 * (s || 1), z, '#ffb860', (o && o.halo) || 0.9, 0.42); const q = { f, h, s: s || 1, p: Math.random() * 9 }; flames.push(q); q.on = v => { f.visible = v; if (h) h.visible = v; }; return q; };
  ctx.tickers.push(t => { if (RM) return; for (const q of flames) { if (!q.f.visible) continue; const a = Math.sin(t * 9 + q.p) * 0.5 + Math.sin(t * 15.7 + q.p * 2) * 0.5; q.f.scale.set(q.s * (1 - a * 0.08), q.s * (1 + a * 0.16), q.s * (1 - a * 0.08)); q.f.rotation.z = Math.sin(t * 3 + q.p) * 0.09; if (q.h) q.h.material.opacity = 0.4 + a * 0.06; }
    for (const s of wisp) { const u = (s.u + t * s.v) % 1; s.h.position.set(s.x + Math.sin(u * 6 + s.u * 9) * 0.08, s.y + u * s.r, s.z); s.h.scale.setScalar((0.25 + u * 0.6) * s.s); s.h.material.opacity = 0.18 * Math.sin(u * Math.PI); } });
  const steam = (g, x, y, z, s, c) => { if (R1.tier() === 'low') return; for (let i = 0; i < 3; i++) { const h = R1.halo(c || '#fff6ea', 0.5, 0.15); g.add(h); wisp.push({ h, x, y, z, u: i / 3 + Math.random() * 0.1, v: 0.2, r: 0.9 * (s || 1), s: s || 1 }); } };
  const flies = (g, n, box, c) => { if (R1.tier() === 'low') return; const p = R1.plankton(box[3] - box[0], box[4] - box[1], box[5] - box[2], c, n); p.position.set((box[0] + box[3]) / 2, box[1], (box[2] + box[5]) / 2); g.add(p); return p; };
  /* wall(fn, show): builds a group, bakes it, and hides it whenever show(cameraPosition) is false */
  const wall = (fn, show) => { const g = new THREE.Group(); ctx.scene.add(g); fn(ctx.build(g), g); ctx.bake(g); ctx.cutaways.push({ o: g, show }); return g; };
  /* walkers stroll between x0 and x1 at depth z, pause at the ends and wait when the explorer is in their way */
  const walker = (look, z, x0, x1, o) => { o = o || {}; const a = ctx.avatar(ctx.avatarKit, look), w = { x: x0 + Math.random() * (x1 - x0), d: Math.random() < 0.5 ? 1 : -1, st: 0, w: 0, h: 0, a }; ctx.scene.add(a);
    ctx.tickers.push((t, dt) => { const P = ctx.playerPos(), by = Math.hypot(P.x - w.x, P.z - z) < 1.6; if (by && !w.met) a.userData.wave(); w.met = by; const stop = RM || w.w > 0 || (Math.abs(P.x - w.x) < 1 && Math.abs(P.z - z) < 0.7 && (P.x - w.x) * w.d > 0); w.w -= dt; if (!stop) { w.x += w.d * dt * (o.v || 0.8); w.st += dt * (o.v || 0.8) * 7.4; if (w.x < x0 || w.x > x1) { w.d *= -1; w.x = Math.max(x0, Math.min(x1, w.x)); w.w = 2 + Math.random() * 4; } else if (Math.random() < dt * (o.stop || 0.12)) w.w = 2 + Math.random() * 5; }
      const to = w.w > 0 && o.gaze != null ? o.gaze : w.d * Math.PI / 2; w.h += Math.atan2(Math.sin(to - w.h), Math.cos(to - w.h)) * Math.min(1, dt * 4); a.position.set(w.x, o.y || 0, z); a.rotation.y = w.h; a.userData.pose(w.st, !stop, t + (o.v || 1) * 9); }); return w; };
  /* a card of text drawn on a panel */
  const card = (b, w, h, x, y, z, ry, lines, o) => { o = o || {}; return b.screen(w, h, o.px || 220, (g, W, H) => { g.fillStyle = o.bg || '#14182c'; g.fillRect(0, 0, W, H); if (o.edge !== 0) { g.strokeStyle = o.edge || '#d8b46a'; g.lineWidth = Math.max(3, H * 0.03); g.strokeRect(g.lineWidth, g.lineWidth, W - g.lineWidth * 2, H - g.lineWidth * 2); } g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(l => { g.fillStyle = l[2] || '#ffeec2'; g.font = (l[3] || '700 ') + H * l[1] + 'px ' + (l[4] || 'Georgia,serif'); g.fillText(l[0], W / 2, H * l[5], W * 0.9); }); }, x, y, z, ry, { gain: o.gain || 1.05, alpha: o.alpha }); };
  return { live, face, tex, picture, floor, glow, light, flame, steam, flies, wall, walker, card };
}
