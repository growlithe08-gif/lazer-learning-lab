/* three-lite.js (T8ce): a small, self-contained WebGL renderer that implements the part of the three.js API the 3D anatomy view uses.
   It loads only when the three.js CDN copy cannot be reached, so 3D Anatomy still renders offline. No external code or libraries.
   Covers: Vector2/3, Color, Box3, BufferGeometry and attributes, MeshStandardMaterial (as data), Mesh, Scene, PerspectiveCamera, lights (fixed Lambert + hemisphere + key light),
   Raycaster, CatmullRomCurve3, TubeGeometry, WebGLRenderer (opaque then sorted transparent pass) and OrbitControls. */
(function () {
  'use strict';
  var T = window.THREE || {}, lite = !window.THREE || !T.WebGLRenderer;
  if (lite) {
    var V3 = function (x, y, z) { this.x = x || 0; this.y = y || 0; this.z = z || 0; };
    V3.prototype = { set: function (x, y, z) { this.x = x; this.y = y; this.z = z; return this; }, copy: function (v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, clone: function () { return new V3(this.x, this.y, this.z); },
      add: function (v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }, sub: function (v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
      addVectors: function (a, b) { this.x = a.x + b.x; this.y = a.y + b.y; this.z = a.z + b.z; return this; }, subVectors: function (a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; },
      multiplyScalar: function (s) { this.x *= s; this.y *= s; this.z *= s; return this; }, dot: function (v) { return this.x * v.x + this.y * v.y + this.z * v.z; },
      cross: function (v) { var x = this.y * v.z - this.z * v.y, y = this.z * v.x - this.x * v.z, z = this.x * v.y - this.y * v.x; this.x = x; this.y = y; this.z = z; return this; },
      lengthSq: function () { return this.dot(this); }, length: function () { return Math.sqrt(this.dot(this)); }, normalize: function () { var l = this.length() || 1; return this.multiplyScalar(1 / l); },
      distanceTo: function (v) { var dx = this.x - v.x, dy = this.y - v.y, dz = this.z - v.z; return Math.sqrt(dx * dx + dy * dy + dz * dz); },
      lerpVectors: function (a, b, t) { this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t; this.z = a.z + (b.z - a.z) * t; return this; },
      min: function (v) { this.x = Math.min(this.x, v.x); this.y = Math.min(this.y, v.y); this.z = Math.min(this.z, v.z); return this; }, max: function (v) { this.x = Math.max(this.x, v.x); this.y = Math.max(this.y, v.y); this.z = Math.max(this.z, v.z); return this; } };
    T.Vector3 = V3; T.Vector2 = function (x, y) { this.x = x || 0; this.y = y || 0; };
    T.DoubleSide = 2; T.FrontSide = 0;
    T.Color = function (c) { this.r = 1; this.g = 1; this.b = 1; if (c !== undefined) this.set(c); };
    T.Color.prototype = { setHex: function (h) { this.r = (h >> 16 & 255) / 255; this.g = (h >> 8 & 255) / 255; this.b = (h & 255) / 255; return this; },
      set: function (c) { if (typeof c === 'number') return this.setHex(c); if (typeof c === 'string') { var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim()); if (m) { var h = m[1]; if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return this.setHex(parseInt(h, 16)); } } else if (c && c.r !== undefined) { this.r = c.r; this.g = c.g; this.b = c.b; } return this; } };
    T.Box3 = function () { this.min = new V3(Infinity, Infinity, Infinity); this.max = new V3(-Infinity, -Infinity, -Infinity); };
    T.Box3.prototype = { expandByPoint: function (p) { this.min.min(p); this.max.max(p); return this; }, getCenter: function (t) { return t.set((this.min.x + this.max.x) / 2, (this.min.y + this.max.y) / 2, (this.min.z + this.max.z) / 2); }, getSize: function (t) { return t.set(this.max.x - this.min.x, this.max.y - this.min.y, this.max.z - this.min.z); }, isEmpty: function () { return this.max.x < this.min.x; } };
    var BA = function (array, itemSize, normalized) { this.array = array; this.itemSize = itemSize; this.normalized = !!normalized; this.count = array.length / itemSize; this.version = 0; };
    Object.defineProperty(BA.prototype, 'needsUpdate', { set: function (v) { if (v) this.version++; } });
    T.BufferAttribute = BA;
    T.Float32BufferAttribute = function (a, s) { return new BA(a instanceof Float32Array ? a : new Float32Array(a), s); };
    T.Uint16BufferAttribute = function (a, s) { return new BA(a instanceof Uint16Array ? a : new Uint16Array(a), s); };
    T.Uint32BufferAttribute = function (a, s) { return new BA(a instanceof Uint32Array ? a : new Uint32Array(a), s); };
    var BG = T.BufferGeometry = function () { this.attributes = {}; this.index = null; this.boundingSphere = null; this.boundingBox = null; };
    BG.prototype = { setAttribute: function (n, a) { this.attributes[n] = a; return this; }, getAttribute: function (n) { return this.attributes[n]; }, setIndex: function (a) { if (Array.isArray(a)) { var big = a.some(function (v) { return v > 65535; }); a = new BA(big ? new Uint32Array(a) : new Uint16Array(a), 1); } this.index = a; return this; },
      computeBoundingBox: function () { var p = this.attributes.position.array, b = new T.Box3(), v = new V3(); for (var i = 0; i < p.length; i += 3) b.expandByPoint(v.set(p[i], p[i + 1], p[i + 2])); this.boundingBox = b; },
      computeBoundingSphere: function () { if (!this.boundingBox) this.computeBoundingBox(); var b = this.boundingBox, c = b.getCenter(new V3()), p = this.attributes.position.array, r = 0; for (var i = 0; i < p.length; i += 3) { var dx = p[i] - c.x, dy = p[i + 1] - c.y, dz = p[i + 2] - c.z; r = Math.max(r, dx * dx + dy * dy + dz * dz); } this.boundingSphere = { center: c, radius: Math.sqrt(r) }; },
      computeVertexNormals: function () { var P = this.attributes.position.array, n = P.length, N = new Float32Array(n), I = this.index ? this.index.array : null, cnt = I ? I.length : n / 3;
        for (var f = 0; f < cnt; f += 3) { var a = (I ? I[f] : f) * 3, b = (I ? I[f + 1] : f + 1) * 3, c = (I ? I[f + 2] : f + 2) * 3;
          var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          [a, b, c].forEach(function (k) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; }); }
        for (var i = 0; i < n; i += 3) { var l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
        this.attributes.normal = new BA(N, 3); } };
    T.MeshStandardMaterial = function (o) { o = o || {}; this.color = new T.Color(o.color !== undefined ? o.color : 0xffffff); this.emissive = new T.Color(0); this.emissiveIntensity = 1; this.opacity = o.opacity !== undefined ? o.opacity : 1; this.transparent = !!o.transparent; this.depthWrite = o.depthWrite !== false; this.side = o.side || 0; this.vertexColors = !!o.vertexColors; this.polygonOffset = !!o.polygonOffset; this.polygonOffsetFactor = o.polygonOffsetFactor || 0; this.polygonOffsetUnits = o.polygonOffsetUnits || 0; };
    T.Mesh = function (g, m) { this.geometry = g; this.material = m; this.visible = true; this.userData = {}; this.matrixAutoUpdate = true; this.position = new V3(); this.updateMatrix = function () {}; };
    T.Scene = function () { this.children = []; this.add = function (o) { if (this.children.indexOf(o) < 0) this.children.push(o); }; this.remove = function (o) { var i = this.children.indexOf(o); if (i >= 0) this.children.splice(i, 1); }; };
    ['AmbientLight', 'HemisphereLight', 'DirectionalLight'].forEach(function (n) { T[n] = function () { this.position = new V3(); this.isLight = true; }; });
    T.PerspectiveCamera = function (fov, aspect, near, far) { this.fov = fov; this.aspect = aspect; this.near = near; this.far = far; this.position = new V3(); this.up = new V3(0, 1, 0); this.children = []; this._t = new V3(); this.add = function (o) { this.children.push(o); }; this.updateProjectionMatrix = function () {}; this.lookAt = function (x, y, z) { if (typeof x === 'object') { this._t.copy(x); } else this._t.set(x, y, z); }; };
    T.CatmullRomCurve3 = function (pts) { this.points = pts; };
    T.CatmullRomCurve3.prototype.getPoint = function (t) { var p = this.points, n = p.length - 1, f = t * n, i = Math.min(Math.floor(f), n - 1), u = f - i, p0 = p[Math.max(i - 1, 0)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(i + 2, n)];
      var c = function (a, b, c2, d) { return 0.5 * ((2 * b) + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u); }; return new V3(c(p0.x, p1.x, p2.x, p3.x), c(p0.y, p1.y, p2.y, p3.y), c(p0.z, p1.z, p2.z, p3.z)); };
    T.TubeGeometry = function (curve, seg, rad, rseg) { var g = new BG(), pos = [], nor = [], idx = [], i, j, prev = null; seg = seg || 20; rseg = rseg || 8;
      for (i = 0; i <= seg; i++) { var p = curve.getPoint(i / seg), q = curve.getPoint(Math.min(1, (i + 1) / seg)), r0 = curve.getPoint(Math.max(0, (i - 1) / seg)), tg = new V3().subVectors(q, r0).normalize(); if (tg.length() === 0) tg = new V3(0, 1, 0);
        var ref = Math.abs(tg.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0), nx = new V3().copy(tg).cross(ref).normalize(), bx = new V3().copy(tg).cross(nx).normalize();
        for (j = 0; j < rseg; j++) { var a = j / rseg * Math.PI * 2, nn = new V3(nx.x * Math.cos(a) + bx.x * Math.sin(a), nx.y * Math.cos(a) + bx.y * Math.sin(a), nx.z * Math.cos(a) + bx.z * Math.sin(a)); pos.push(p.x + nn.x * rad, p.y + nn.y * rad, p.z + nn.z * rad); nor.push(nn.x, nn.y, nn.z); } }
      for (i = 0; i < seg; i++) for (j = 0; j < rseg; j++) { var a2 = i * rseg + j, b2 = i * rseg + (j + 1) % rseg, c2 = (i + 1) * rseg + j, d2 = (i + 1) * rseg + (j + 1) % rseg; idx.push(a2, b2, c2, b2, d2, c2); }
      g.setAttribute('position', new BA(new Float32Array(pos), 3)); g.setAttribute('normal', new BA(new Float32Array(nor), 3)); g.setIndex(idx); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
    T.Raycaster = function () { this.o = new V3(); this.d = new V3(0, 0, -1); };
    T.Raycaster.prototype = {
      set: function (o, d) { this.o.copy(o); this.d.copy(d); },
      setFromCamera: function (ndc, cam) { var f = new V3().subVectors(cam._t, cam.position).normalize(), r = new V3().copy(f).cross(cam.up).normalize(), u = new V3().copy(r).cross(f).normalize(), h = Math.tan(cam.fov * Math.PI / 360);
        this.o.copy(cam.position); this.d.set(f.x + r.x * ndc.x * h * cam.aspect + u.x * ndc.y * h, f.y + r.y * ndc.x * h * cam.aspect + u.y * ndc.y * h, f.z + r.z * ndc.x * h * cam.aspect + u.z * ndc.y * h).normalize(); },
      intersectObjects: function (objs) { var o = this.o, d = this.d, out = [];
        objs.forEach(function (m) { if (!m.visible) return; var g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); var b = g.boundingBox, t0 = -Infinity, t1 = Infinity, ok = true;
          ['x', 'y', 'z'].forEach(function (k) { if (Math.abs(d[k]) < 1e-12) { if (o[k] < b.min[k] || o[k] > b.max[k]) ok = false; } else { var a = (b.min[k] - o[k]) / d[k], c = (b.max[k] - o[k]) / d[k]; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); } });
          if (!ok || t1 < Math.max(t0, 0)) return;
          var P = g.attributes.position.array, I = g.index.array, best = Infinity;
          for (var f = 0; f < I.length; f += 3) { var a = I[f] * 3, b2 = I[f + 1] * 3, c = I[f + 2] * 3, e1x = P[b2] - P[a], e1y = P[b2 + 1] - P[a + 1], e1z = P[b2 + 2] - P[a + 2], e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2],
              px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) continue; var inv = 1 / det, tx = o.x - P[a], ty = o.y - P[a + 1], tz = o.z - P[a + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
            var qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * inv; if (v < 0 || u + v > 1) continue; var t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 0 && t < best) best = t; }
          if (best < Infinity) out.push({ object: m, distance: best }); });
        return out.sort(function (a, b) { return a.distance - b.distance; }); } };
    /* ---- renderer ---- */
    var VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uM;uniform mat4 uV;uniform mat4 uPr;uniform vec3 uOff;varying vec3 vN;varying vec3 vC;void main(){vN=mat3(uV)*aN;vC=aC;gl_Position=uPr*uV*vec4(aP+uOff,1.0);}';
    var FS = 'precision highp float;varying vec3 vN;varying vec3 vC;uniform vec3 uColor;uniform vec3 uEmis;uniform float uOp;uniform float uVC;uniform vec3 uUp;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 base=mix(uColor,vC,uVC);float h=0.5+0.5*dot(n,uUp);vec3 amb=vec3(0.62)+mix(vec3(0.267,0.314,0.4),vec3(1.0),h)*0.35;float d=max(dot(n,normalize(vec3(0.5,1.0,1.2))),0.0)*0.85;float sp=pow(max(dot(n,normalize(vec3(0.5,1.0,1.2)+vec3(0.0,0.0,1.0))),0.0),24.0)*0.08;gl_FragColor=vec4(clamp(base*(amb+vec3(d))+vec3(sp)+uEmis,0.0,1.0),uOp);}';
    T.WebGLRenderer = function (o) {
      var cv = document.createElement('canvas'); this.domElement = cv; var gl = cv.getContext('webgl2', { antialias: !(o && o.antialias === false), alpha: true }) || cv.getContext('webgl', { antialias: true, alpha: true }); if (!gl) throw new Error('WebGL is not available in this browser.');
      var ext = gl.getExtension('OES_element_index_uint'), pr = 1, W = 300, H = 300, cache = new WeakMap(), self = this;
      function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
      var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'aP'); gl.bindAttribLocation(P, 1, 'aN'); gl.bindAttribLocation(P, 2, 'aC'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
      var U = {}; ['uV', 'uPr', 'uOff', 'uColor', 'uEmis', 'uOp', 'uVC', 'uUp'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
      this.setPixelRatio = function (r) { pr = r; }; this.setSize = function (w, h) { W = w; H = h; cv.width = Math.round(w * pr); cv.height = Math.round(h * pr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; };
      function buf(attr, target, type) { var c = cache.get(attr); if (!c) { c = { b: gl.createBuffer(), v: -1 }; cache.set(attr, c); } if (c.v !== attr.version) { gl.bindBuffer(target, c.b); gl.bufferData(target, attr.array, gl.STATIC_DRAW); c.v = attr.version; } return c.b; }
      function mats(cam) { var e = cam.position, t = cam._t, f = [t.x - e.x, t.y - e.y, t.z - e.z], fl = Math.hypot(f[0], f[1], f[2]) || 1; f = f.map(function (v) { return v / fl; });
        var r = [f[1] * cam.up.z - f[2] * cam.up.y, f[2] * cam.up.x - f[0] * cam.up.z, f[0] * cam.up.y - f[1] * cam.up.x], rl = Math.hypot(r[0], r[1], r[2]) || 1; r = r.map(function (v) { return v / rl; });
        var u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
        var V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * e.x + r[1] * e.y + r[2] * e.z), -(u[0] * e.x + u[1] * e.y + u[2] * e.z), (f[0] * e.x + f[1] * e.y + f[2] * e.z), 1]);
        var fy = 1 / Math.tan(cam.fov * Math.PI / 360), n = cam.near, fa = cam.far, Pm = new Float32Array([fy / cam.aspect, 0, 0, 0, 0, fy, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]); return { V: V, P: Pm }; }
      function draw(m, M, cam) { var g = m.geometry, mt = m.material, pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color; if (!pos || !nor || !g.index) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, buf(pos, gl.ARRAY_BUFFER)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf(nor, gl.ARRAY_BUFFER)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, nor.array instanceof Int8Array ? gl.BYTE : gl.FLOAT, nor.array instanceof Int8Array, 0, 0);
        if (col && mt.vertexColors) { gl.bindBuffer(gl.ARRAY_BUFFER, buf(col, gl.ARRAY_BUFFER)); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0); } else { gl.disableVertexAttribArray(2); gl.vertexAttrib3f(2, 1, 1, 1); }
        var po = m.position; gl.uniform3f(U.uOff, po ? po.x : 0, po ? po.y : 0, po ? po.z : 0);
        gl.uniform3f(U.uColor, mt.color.r, mt.color.g, mt.color.b); var ei = mt.emissiveIntensity; gl.uniform3f(U.uEmis, mt.emissive.r * ei, mt.emissive.g * ei, mt.emissive.b * ei); gl.uniform1f(U.uOp, mt.transparent ? mt.opacity : 1); gl.uniform1f(U.uVC, col && mt.vertexColors ? 1 : 0);
        if (mt.polygonOffset) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(mt.polygonOffsetFactor, mt.polygonOffsetUnits); } else gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.depthMask(mt.transparent ? mt.depthWrite : true); var ia = g.index; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf(ia, gl.ELEMENT_ARRAY_BUFFER)); gl.drawElements(gl.TRIANGLES, ia.array.length, ia.array instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); }
      this.render = function (scene, cam) {
        gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(P);
        var M = mats(cam); gl.uniformMatrix4fv(U.uV, false, M.V); gl.uniformMatrix4fv(U.uPr, false, M.P); gl.uniform3f(U.uUp, M.V[4], M.V[5], M.V[6]);
        var op = [], tr = []; scene.children.forEach(function (m) { if (!m.geometry || !m.visible) return; (m.material.transparent ? tr : op).push(m); });
        gl.disable(gl.BLEND); op.forEach(function (m) { draw(m, M, cam); });
        if (tr.length) { var e = cam.position; tr.forEach(function (m) { var g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); var c = g.boundingSphere.center; m._d = (c.x - e.x) * (c.x - e.x) + (c.y - e.y) * (c.y - e.y) + (c.z - e.z) * (c.z - e.z); }); tr.sort(function (a, b) { return b._d - a._d; });
          gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); tr.forEach(function (m) { draw(m, M, cam); }); gl.disable(gl.BLEND); }
        gl.depthMask(true); };
    };
    T.isLite = true;
  }
  /* ---- orbit controls (also used with a CDN three.js whose OrbitControls file failed to load) ---- */
  if (!T.OrbitControls) {
    T.OrbitControls = function (cam, dom) {
      var c = this; c.object = cam; c.domElement = dom; c.target = new T.Vector3(); c.enableDamping = false; c.dampingFactor = 0.05; c.rotateSpeed = 1; c.zoomSpeed = 1; c.minDistance = 0; c.maxDistance = Infinity; c.screenSpacePanning = true;
      var dth = 0, dph = 0, scale = 1, pan = [0, 0, 0], ptrs = {}, last = null;
      dom.style.touchAction = 'none'; dom.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      function two() { var k = Object.keys(ptrs); if (k.length < 2) return null; var a = ptrs[k[0]], b = ptrs[k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
      function panBy(dx, dy) { var p = cam.position, t = c.target, f = [t.x - p.x, t.y - p.y, t.z - p.z], dist = Math.hypot(f[0], f[1], f[2]) || 1; f = f.map(function (v) { return v / dist; }); var r = [f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0]; var rl = Math.hypot(r[0], r[1], r[2]) || 1; r = r.map(function (v) { return v / rl; }); var u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
        var k = 2 * dist * Math.tan(cam.fov * Math.PI / 360) / (dom.clientHeight || 600); for (var i = 0; i < 3; i++) pan[i] += -dx * k * r[i] + dy * k * u[i]; }
      dom.addEventListener('pointerdown', function (e) { try { dom.setPointerCapture(e.pointerId); } catch (x) {} ptrs[e.pointerId] = { x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey || e.ctrlKey || e.metaKey }; last = two(); });
      dom.addEventListener('pointermove', function (e) { var p = ptrs[e.pointerId]; if (!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y, n = Object.keys(ptrs).length; p.x = e.clientX; p.y = e.clientY;
        if (n >= 2) { var t = two(); if (last && t) { scale *= last.d / Math.max(t.d, 1); panBy(t.x - last.x, t.y - last.y); } last = t; return; }
        if (p.b === 2 || p.sh) panBy(dx, dy); else { dth -= 2 * Math.PI * dx / (dom.clientHeight || 600) * c.rotateSpeed; dph -= 2 * Math.PI * dy / (dom.clientHeight || 600) * c.rotateSpeed; } });
      function up(e) { delete ptrs[e.pointerId]; last = null; try { dom.releasePointerCapture(e.pointerId); } catch (x) {} }
      dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up);
      dom.addEventListener('wheel', function (e) { e.preventDefault(); scale *= Math.pow(0.95, c.zoomSpeed * (e.deltaY < 0 ? 1 : -1) * Math.min(3, Math.max(1, Math.abs(e.deltaY) / 100))); }, { passive: false });
      c.update = function () { var p = cam.position, t = c.target, ox = p.x - t.x, oy = p.y - t.y, oz = p.z - t.z, rad = Math.hypot(ox, oy, oz) || 1e-6, th = Math.atan2(ox, oz), ph = Math.acos(Math.max(-1, Math.min(1, oy / rad))), df = c.enableDamping ? c.dampingFactor : 1;
        th += dth * df; ph += dph * df; ph = Math.max(1e-4, Math.min(Math.PI - 1e-4, ph)); rad = Math.max(c.minDistance, Math.min(c.maxDistance, rad * scale));
        t.x += pan[0] * df; t.y += pan[1] * df; t.z += pan[2] * df; var s = Math.sin(ph) * rad; p.set(t.x + s * Math.sin(th), t.y + Math.cos(ph) * rad, t.z + s * Math.cos(th));
        if (c.enableDamping) { dth *= 1 - df; dph *= 1 - df; pan = pan.map(function (v) { return v * (1 - df); }); } else { dth = 0; dph = 0; pan = [0, 0, 0]; } scale = 1; cam.lookAt(t); };
    };
  }
  window.THREE = T;
})();
