/* One way of moving for every figure in the Lab, after the twelve principles of animation: the walk has squash and stretch, starts with a small
   wind-up and ends with a settle; hair, bags and scarves arrive a beat late; at rest a figure breathes, blinks, shifts its weight and looks about;
   wave() lifts the right arm in an arc. Each part follows a damped spring, so nothing starts or stops dead. Reduced motion: figures stand still. */
const spring = (s, to, dt, k, c) => { s.v += ((to - s.x) * k - s.v * c) * dt; s.x += s.v * dt; return s.x; };
export function avatarPose(g, body, head, limbs, RM) {
  const P = { last: null, m: 0, was: false, ry: null, wv: -9, seed: (g.id * 0.61803) % 1 }, L = { x: 0, v: 0 }, Q = { x: 1, v: 0 }, H = { x: 0, v: 0 }, T = { x: 0, v: 0 }, B = { x: 0, v: 0 };
  g.userData.wave = () => { P.want = true; };
  g.userData.pose = (step, moving, t) => {
    if (RM) { g.userData.lift = 0; return; }
    let dt = P.last == null ? 0 : t - P.last; P.last = t; if (!(dt > 0) || dt > 0.2) dt = dt > 0.2 ? 0.05 : 0.0001; dt = Math.min(dt, 0.05);
    if (P.want) { P.want = false; if (t - P.wv > 6) P.wv = t; }
    if (moving !== P.was) { P.was = moving; L.v += moving ? -1.5 : 1.0; Q.v += moving ? -1.7 : -1.3; }   // anticipation, then follow-through
    P.m += ((moving ? 1 : 0) - P.m) * Math.min(1, dt * 11); const m = P.m, i = 1 - m;
    const ry = g.rotation.y; let w = P.ry == null ? 0 : Math.atan2(Math.sin(ry - P.ry), Math.cos(ry - P.ry)) / Math.max(dt, 0.008); P.ry = ry; w = Math.max(-7, Math.min(7, w));
    const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let j = 0; j < n; j++) { spring(L, moving ? 0.085 : 0, h, 130, 12); spring(Q, 1, h, 210, 13); spring(T, -w * 0.05, h, 90, 9); spring(B, w * 0.022, h, 120, 12); spring(H, L.x - T.x * 0.2, h, 95, 6.5); }
    const s = Math.sin(step), C = Math.abs(Math.cos(step)), late = Math.sin(step - 0.55), br = Math.sin(t * 2.1 + P.seed * 6), sh = Math.sin(t * 0.55 + P.seed * 9);
    limbs.leg_L.rotation.x = s * 0.72 * m; limbs.leg_R.rotation.x = -s * 0.72 * m;
    limbs.arm_L.rotation.x = -late * 0.62 * m + br * 0.03 * i; limbs.arm_R.rotation.x = late * 0.62 * m - br * 0.03 * i;
    limbs.arm_L.rotation.z = -0.05 - 0.03 * br * i - 0.1 * m; limbs.arm_R.rotation.z = 0.05 + 0.03 * br * i + 0.1 * m;
    const wu = (t - P.wv) / 1.9; let wv = 0; if (wu > 0 && wu < 1) { wv = Math.sin(Math.min(1, wu * 3.2) * Math.PI / 2) * Math.min(1, (1 - wu) * 4); limbs.arm_R.rotation.z += wv * (2.45 + Math.sin(t * 11) * 0.26); limbs.arm_R.rotation.x *= 1 - wv; }
    const sy = Q.x * (1 + (C * 0.08 - 0.04) * m + br * 0.016 * i), sx = 1 / Math.sqrt(Math.max(0.6, sy)); body.scale.set(sx, sy, sx);
    body.position.y = C * 0.055 * m; body.position.x = s * 0.024 * m + sh * 0.012 * i;
    body.rotation.x = L.x; body.rotation.y = s * 0.09 * m; body.rotation.z = -s * 0.035 * m + B.x + sh * 0.014 * i - wv * 0.05;
    /* the head leads a turn, looks round now and then, and tilts while it listens */
    const g0 = (t * 0.11 + P.seed) % 1, lk = g0 < 0.16 ? Math.sin(g0 / 0.16 * Math.PI) * (Math.floor(t * 0.11 + P.seed) % 2 ? 0.42 : -0.42) : 0;
    head.rotation.y = -T.x * 0.8 + lk * i - s * 0.06 * m; head.rotation.x = -L.x * 0.6 + Math.sin(t * 0.45 + P.seed * 4) * 0.035 * i + C * 0.03 * m; head.rotation.z = late * 0.035 * m + Math.sin(t * 0.9 + P.seed * 5) * 0.028 * i + wv * 0.09;
    const hr = g.userData.hair, ac = g.userData.acc; if (hr) { hr.rotation.x = -H.x * 0.55 + Math.sin(step * 2 - 1.1) * 0.022 * m; hr.rotation.z = T.x * 0.35 - late * 0.03 * m; }
    if (ac) { ac.position.y = -Math.abs(Math.cos(step - 0.7)) * 0.016 * m; ac.rotation.z = -late * 0.03 * m + T.x * 0.12; }
    const eyes = head.children[1]; if (eyes) { const b = (t + P.seed * 5) % 3.9, q = b < 0.14 ? Math.max(0.1, Math.abs(b - 0.07) / 0.07) : 1; eyes.scale.y = q; }
    g.userData.lift = C * m;
  };
}
