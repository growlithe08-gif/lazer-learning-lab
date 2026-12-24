/* R2 room building kit. ctx.build(group) returns short helpers that add bevelled solids, lathes, extrusions, tubes, live canvas screens and
   signs to a group; ctx.bake(group) then merges everything static in it into one mesh per material, so a furnished room costs
   a few dozen draw calls. Meshes flagged userData.live (moving parts) and textured meshes are left alone. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const DEF = { gold: '#d8b46a', leaf: '#3f8a4a', metal: '#aab4c8', trunk: '#6a4526', wood: '#8a5a34', stone: '#d9d3c8', cloth: '#7b1022', snow: '#f7faff' };   // a role named without a colour
export function makeBuild(toon, gradient, pal) {
  const M = m => (typeof m === 'string' ? (([r, c]) => toon(r, c || DEF[r] || (pal && pal[r]) || '#cccccc'))(m.split('|')) : m);   // 'wood|#8a5a34' -> toon material
  const build = group => {
    const add = (geo, m, x, y, z, ry, o) => {
      const q = new THREE.Mesh(geo, M(m)); q.position.set(x || 0, y || 0, z || 0); if (ry) q.rotation.y = ry;
      const see = q.material.transparent || q.material.type === 'MeshBasicMaterial'; q.castShadow = !(see || (o && o.noShadow)); q.receiveShadow = true;
      if (o) { if (o.rx) q.rotation.x = o.rx; if (o.rz) q.rotation.z = o.rz; if (o.live) q.userData.live = true; }
      group.add(q); return q;
    };
    const b = {
      group, add, M,
      box: (w, h, d, m, x, y, z, ry, o) => { const r = Math.min(o && o.r != null ? o.r : 0.05, w / 2.1, h / 2.1, d / 2.1); return add(r > 0.008 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, ry, o); },   // y is the base
      cyl: (rt, rb, h, m, x, y, z, seg, o) => add(new THREE.CylinderGeometry(rt, rb, h, seg || 24), m, x, y + h / 2, z, 0, o),
      sph: (r, m, x, y, z, sc, o) => { const q = add(new THREE.SphereGeometry(r, 24, 16), m, x, y, z, 0, o); if (sc) q.scale.set(sc[0], sc[1], sc[2]); return q; },
      torus: (R, r, m, x, y, z, o) => add(new THREE.TorusGeometry(R, r, 10, (o && o.seg) || 40, (o && o.arc) || Math.PI * 2), m, x, y, z, o && o.ry, o),
      lathe: (pts, m, x, y, z, seg, o) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg || 32), m, x, y, z, 0, o),
      // an outline in x/y, d deep along z, with a small bevel. holes: list of outlines
      ext: (pts, d, m, x, y, z, ry, o) => { let ar = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; ar += p[0] * q[1] - q[0] * p[1]; } if (ar < 0) pts = pts.slice().reverse();   // three only corrects the winding of holes when the outline runs anticlockwise
        const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); ((o && o.holes) || []).forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))));
        const v = o && o.bevel != null ? o.bevel : 0.03, g = new THREE.ExtrudeGeometry(s, { depth: d - v * 2, bevelEnabled: v > 0, bevelSize: v, bevelThickness: v, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, v - d / 2); return add(g, m, x, y, z, ry, o); },
      tube: (pts, r, m, o) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), !!(o && o.closed)), (o && o.seg) || 32, r, (o && o.rad) || 8, !!(o && o.closed)), m, 0, 0, 0, 0, o),
      // a height field: y = f(x, z) over a grid
      sheet: (x0, x1, z0, z1, nx, nz, f, m, o) => { const g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = x0 + (p.getX(i) + 0.5) * (x1 - x0), z = z0 + (0.5 - p.getY(i)) * (z1 - z0); p.setXYZ(i, x, f(x, z), z); } g.computeVertexNormals(); return add(g, m, 0, 0, 0, 0, o); },
      put: (obj, x, z, ry, s, y) => { obj.position.set(x, y || 0, z); obj.rotation.y = ry || 0; if (s) obj.scale.setScalar(s); group.add(obj); return obj; },
      // a lit canvas panel; draw(ctx2d, w, h, t). Returns the mesh with .redraw(t)
      screen: (w, h, px, draw, x, y, z, ry, o) => { const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; draw(g, c.width, c.height, 0);
        const lit = !(o && o.paint), mt = lit ? new THREE.MeshBasicMaterial({ map: tx, transparent: !!(o && o.alpha) }) : new THREE.MeshToonMaterial({ map: tx, gradientMap: gradient(), transparent: !!(o && o.alpha) }); if (lit) mt.color.setScalar((o && o.gain) || 1.15);
        mt.userData.outlineParameters = { visible: false }; const q = add(new THREE.PlaneGeometry(w, h), mt, x, y, z, ry, Object.assign({ noShadow: true }, o)); q.redraw = t => { draw(g, c.width, c.height, t); tx.needsUpdate = true; }; return q; }
    };
    return b;
  };
  const bake = group => {
    group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), gone = [];
    (function walk(o) {
      if (o.userData.live && o !== group) return;
      if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.material.map && !o.material.alphaMap && !o.material.isShaderMaterial && !o.isReflector) {
        const key = o.material.uuid + (o.castShadow ? 's' : ''); if (!by.has(key)) by.set(key, { m: o.material, sh: o.castShadow, g: [] });
        const s = o.geometry, g = new THREE.BufferGeometry(), n = s.attributes.position.count; g.setAttribute('position', s.attributes.position.clone()); g.setAttribute('normal', s.attributes.normal.clone());
        if (s.index) g.setIndex(Array.from(s.index.array)); else { const ix = new Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(ix); }
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); by.get(key).g.push(g); gone.push(o);
      }
      o.children.slice().forEach(walk);
    })(group);
    gone.forEach(o => { if (o.children.length) { o.geometry = new THREE.BufferGeometry(); o.visible = true; } else if (o.parent) o.parent.remove(o); });
    by.forEach(v => { const q = new THREE.Mesh(mergeGeometries(v.g), v.m); q.castShadow = v.sh; q.receiveShadow = true; q.userData.baked = true; group.add(q); });
    return group;
  };
  return { build, bake };
}
