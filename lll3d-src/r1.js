/* R1 render pipeline for LLL3D (T34).
   One module, three quality tiers (low / balanced / high, chosen from the device and kept in localStorage):
   - surface(): procedural surfaces computed in the shader from world position, so they never stretch on boxes or instances:
     wood grain, stone and rock with fine detail, cobbled paths, roof courses, brushed metal, and texture-splatted ground
     (grass and soil blended by a noise mask). Each one also bumps the normal from the same height field, so light catches it.
   - season snow: falling snow (a particle field that follows the camera) that settles on every upward-facing surface,
     building up over about a minute, as real snow does; the light turns to a cold low sun with warm windows.
   - caustics: animated water-light patterns on surfaces under water (aquarium beds and walls).
   - godRays(): soft volumetric light shafts through water; plankton(): drifting bioluminescent particles that pulse.
   - glowMat(): emissive materials for bioluminescent creatures and lamps; bloom makes them glow.
   - rock(): rocks and boulders with real displacement (noise-displaced geometry, not a flat texture).
   - leafCards(): alpha-masked foliage cards (a cut-out leaf texture with alphaTest).
   - mirror(): planar reflections (three's Reflector) for still water and polished floors, on the high tier only.
   - composer(): post-processing: the toon outline render, ambient occlusion (GTAO, high tier) and bloom (balanced and high).
   Toy-diorama look is kept: detail is subtle, characters (skin, eyes, outfits) stay clean. Reduced motion: snow and
   caustics stand still, plankton stops drifting. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- quality tier ---------- */
export function tier() {
  if (tier.v) return tier.v;
  let t = null;
  try { const q = new URLSearchParams(location.search).get('gfx'); if (/^(low|balanced|high)$/.test(q || '')) t = q; } catch (e) {}
  if (!t) try { t = localStorage.getItem('lll_gfx'); } catch (e) {}
  if (!/^(low|balanced|high)$/.test(t || '')) {
    const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 900);
    const cores = navigator.hardwareConcurrency || 4;
    t = mobile ? (cores >= 8 ? 'balanced' : 'low') : (cores >= 8 ? 'high' : 'balanced');
  }
  return (tier.v = t);
}
export function setTier(t) { try { localStorage.setItem('lll_gfx', t); } catch (e) {} location.reload(); }

/* ---------- season: Christmas snow from 1 December to 6 January, or ?season=christmas / off ---------- */
export function season() {
  if (season.v !== undefined) return season.v;
  let s = null;
  try { s = new URLSearchParams(location.search).get('season') || localStorage.getItem('lll_season'); } catch (e) {}
  if (s === 'off') return (season.v = null);
  if (s === 'christmas') return (season.v = 'christmas');
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  return (season.v = (m === 11 && day >= 1) || (m === 0 && day <= 6) ? 'christmas' : null);
}

/* ---------- shared uniforms (one set for every patched material) ---------- */
export const U = { uTime: { value: 0 }, uSnow: { value: 0 }, uCaustic: { value: 1 } };

/* wind: a slow sway with a quicker flutter on top, stronger the higher a leaf stands. Shared by the surface and by its ink line. */
export const WIND = /* glsl */`
uniform float uTime; uniform float uWind;
vec3 r1sway(vec3 p){
  #ifdef USE_INSTANCING
    vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.0);
  #else
    vec4 w = modelMatrix * vec4(p, 1.0);
  #endif
  float a = uWind * smoothstep(0.1, 1.9, w.y), s = sin(uTime * 0.9 + w.x * 0.55 + w.z * 0.4), f = sin(uTime * 3.1 + w.x * 5.0 + w.y * 4.0 + w.z * 6.0);
  return p + vec3(s + 0.35 * f, 0.22 * f, 0.6 * sin(uTime * 0.7 + w.z * 0.6) + 0.3 * f) * a;
}`;
const NOISE = /* glsl */`
float r1h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float r1n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(r1h(i), r1h(i + vec3(1,0,0)), f.x), mix(r1h(i + vec3(0,1,0)), r1h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(r1h(i + vec3(0,0,1)), r1h(i + vec3(1,0,1)), f.x), mix(r1h(i + vec3(0,1,1)), r1h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float r1f(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * r1n(p); p *= 2.03; a *= 0.5; } return s; }
float r1cell(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y); vec2 o = vec2(r1h(vec3(i + g, 1.7)), r1h(vec3(i + g, 9.1)));
    d = min(d, length(g + o - f)); } return d; }
float r1flag(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8.0, b = 8.0;   // distance to the joint between two irregular slabs
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y); vec2 o = vec2(r1h(vec3(i + g, 1.7)), r1h(vec3(i + g, 9.1))) * 0.7 + 0.15; float d = length(g + o - f); if (d < a) { b = a; a = d; } else b = min(b, d); } return b - a; }
float r1caustic(vec2 p, float t){ float c = 0.0; vec2 q = p;
  for (int i = 0; i < 3; i++) { q += vec2(sin(q.y * 1.7 + t * 0.9 + float(i)), cos(q.x * 1.3 - t * 0.7 + float(i) * 1.9)) * 0.45;
    c += pow(abs(sin(q.x * 2.1) * sin(q.y * 2.3)), 6.0); } return c; }
`;

/* role -> pattern id. 0 = none (characters, glass, water, glow) */
const PATTERN = { wood: 1, stone: 2, stoneDark: 2, rock: 2, rockDark: 2, roof: 4, path: 3, turf: 5, grass: 5, leaf: 6, leafDark: 6, petal: 10, petal2: 10, bloom: 10, soil: 5, trunk: 1, metal: 7, iron: 7, sand: 5, snow: 2, aquabed: 8, abyss: 2,   // abyss: deep-sea floor, no sunlight caustics
  cloth: 9, cloth2: 9, cloth3: 9, outfitA: 9, outfitB: 9, panel: 10, paint: 10, white: 10, accent: 10, pot: 10, paper: 10, tile: 10, lacquer: 10, enamel: 10, body: 10, cap: 10, bread: 10, food: 10, shoe: 10, wax: 10,
  fur: 11, fur2: 11, fur3: 11, hair: 11, gold: 12, copper: 12, floor: 13,
  mossrock: 14, timber: 1, bark: 1, shingle: 4, steel: 7, moss: 5, rope: 9, cane: 1, tyre: 10, flag: 15, brick: 16 };
const WINDY = { leaf: 0.03, leafDark: 0.03, petal: 0.03, petal2: 0.03, bloom: 0.02 };

/* Highlights on lit surfaces roll off below 1.0, so colours stay rich in strong light and only lamps and flames (drawn above 1.0) reach the glow pass. */
if (tier() !== 'low' && THREE.ShaderLib.toon.fragmentShader.indexOf('r1roll') < 0) THREE.ShaderLib.toon.fragmentShader = THREE.ShaderLib.toon.fragmentShader.replace('#include <opaque_fragment>', `
  { float r1roll = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (r1roll > 0.66) outgoingLight *= (0.66 + 0.33 * (1.0 - exp(-(r1roll - 0.66) / 0.5))) / r1roll; }
  #include <opaque_fragment>`);
export function surface(mat, role) {
  if (tier() === 'low') return mat;
  const pid = PATTERN[role] || 0;
  if (!pid || mat.userData.r1) return mat;
  mat.userData.r1 = true; if (WINDY[role]) mat.userData.wind = WINDY[role];
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uWind = { value: WINDY[role] || 0 }; sh.uniforms.uSnow = U.uSnow; sh.uniforms.uCaustic = U.uCaustic;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vR1P; varying vec3 vR1N;\n' + (WINDY[role] ? WIND : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>' + (WINDY[role] ? '\n transformed = r1sway(transformed);' : ''))
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 r1w = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          r1w = instanceMatrix * r1w;
        #endif
        r1w = modelMatrix * r1w; vR1P = r1w.xyz;
        vec3 r1n0 = objectNormal;
        #ifdef USE_INSTANCING
          r1n0 = mat3(instanceMatrix) * r1n0;
        #endif
        vR1N = normalize(mat3(modelMatrix) * r1n0);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vR1P; varying vec3 vR1N; uniform float uTime; uniform float uSnow; uniform float uCaustic;\n' + NOISE + `
        float r1height(vec3 p){
          #if R1P == 1
            // long, soft grain: it runs up posts and panels and along boards and floors
            vec3 q = abs(vR1N.y) > 0.6 ? vec3(p.x * 0.5, p.y * 5.0, p.z * 6.5) : vec3(p.x * 6.5, p.y * 0.5, p.z * 6.5);
            return 0.5 + 0.35 * sin(q.x * 0.6 + q.z * 0.6 + r1n(q * 0.55) * 5.0) * 0.6 + 0.3 * (r1n(q) - 0.5);
          #elif R1P == 2
            return r1f(p * 0.9) * 0.6 + r1n(p * 7.0) * 0.4;
          #elif R1P == 3
            return smoothstep(0.05, 0.28, r1cell(p.xz * 2.4)) * (0.8 + 0.2 * r1n(p * 9.0));
          #elif R1P == 4
            return smoothstep(0.0, 0.18, fract(p.y * 5.0)) * (0.85 + 0.15 * r1n(p * 6.0));
          #elif R1P == 5
            return r1f(p * 3.2);
          #elif R1P == 6
            return r1f(p * 1.8);
          #elif R1P == 7
            return 0.4 + 0.3 * r1n(vec3(p.x * 9.0, p.y * 1.2, p.z * 9.0));
          #elif R1P == 9
            // woven cloth: warp and weft, with a slub in the yarn
            vec3 q = p * 135.0; float u = abs(vR1N.y) > 0.6 ? q.x : q.x + q.z, v = abs(vR1N.y) > 0.6 ? q.z : q.y;
            return 0.5 + 0.2 * sin(u) * sin(v) * (1.0 - smoothstep(4.0, 9.0, length(cameraPosition - p))) + 0.6 * (r1n(p * vec3(24.0, 9.0, 24.0)) - 0.5);
          #elif R1P == 10
            // matte clay and paint: a fine tooth, and the slow unevenness of a hand-finished surface
            return 0.5 + 0.5 * (r1n(p * 26.0) - 0.5) + 0.7 * (r1f(p * 1.7) - 0.5);
          #elif R1P == 11
            return 0.5 + 0.8 * (r1n(vec3(p.x * 30.0, p.y * 7.0, p.z * 30.0)) - 0.5) + 0.3 * (r1n(p * 5.0) - 0.5);
          #elif R1P == 12
            return 0.5 + 0.5 * (r1n(p * 15.0) - 0.5) + 0.25 * (r1n(p * 48.0) - 0.5);
          #elif R1P == 16
            { vec2 q = abs(vR1N.y) > 0.6 ? p.xz * vec2(1.7, 3.6) : vec2((p.x + p.z) * 1.7, p.y * 3.6); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q); float m = smoothstep(0.0, 0.07, f.x) * smoothstep(1.0, 0.93, f.x) * smoothstep(0.0, 0.14, f.y) * smoothstep(1.0, 0.86, f.y); return m * (0.82 + 0.18 * r1n(vec3(floor(q) * 1.7, 3.0)) ) * (0.92 + 0.08 * r1n(p * 14.0)); }
          #elif R1P == 15
            return smoothstep(0.03, 0.14, r1flag(p.xz * 0.95)) * (0.86 + 0.14 * r1n(p * 8.0));
          #elif R1P == 14
            // weathered rock: rough strata with cracks
            return r1f(p * vec3(1.1, 2.6, 1.1)) * 0.62 + r1n(p * 6.5) * 0.38;
          #elif R1P == 13
            return 0.5 + 0.5 * (r1n(p * 21.0) - 0.5) + 0.6 * (r1f(p * 0.7) - 0.5);
          #else
            return r1f(p * 3.0);
          #endif
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          float h = r1height(vR1P);
          #if R1P == 5
            float soil = smoothstep(0.56, 0.72, r1f(vR1P * 0.32 + 4.0));          // texture splatting: grass, with soil patches
            float dry = smoothstep(0.5, 0.8, r1f(vR1P * 0.11 + 9.0));
            vec3 grass = diffuseColor.rgb * (0.86 + 0.28 * h) * mix(vec3(1.0), vec3(1.08, 1.05, 0.82), dry);
            vec3 earth = diffuseColor.rgb * vec3(0.78, 0.64, 0.46) * (0.9 + 0.2 * r1n(vR1P * 14.0));
            diffuseColor.rgb = mix(grass, earth, soil * 0.55);
          #elif R1P == 6
            diffuseColor.rgb *= 0.88 + 0.24 * h;
          #elif R1P == 8
            diffuseColor.rgb *= 0.9 + 0.2 * h;
          #else
            diffuseColor.rgb *= 0.91 + 0.18 * h;
          #endif
          #if R1P == 14
            {                                                                     // moss gathers on ledges, in hollows and low down; wet streaks run from the top
              float ledge = smoothstep(0.1, 0.62, vR1N.y + (r1f(vR1P * 1.2 + 3.0) - 0.5) * 0.9), hollow = smoothstep(0.5, 0.36, h);
              float mossy = clamp(ledge * 0.85 + hollow * 0.45, 0.0, 1.0) * smoothstep(0.34, 0.56, r1f(vR1P * 0.45 + 11.0));
              diffuseColor.rgb *= mix(0.72, 1.12, smoothstep(0.3, 0.7, r1f(vR1P * vec3(0.5, 1.7, 0.5))));
              diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.62, 0.8, r1n(vec3(vR1P.x * 2.4, vR1P.y * 0.22, vR1P.z * 2.4)));
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.24, 0.06) * (0.75 + 0.7 * r1n(vR1P * 17.0)), mossy * 0.8);
            }
          #endif
          #if R1P == 16
            diffuseColor.rgb *= mix(0.68, 1.06, h);
          #endif
          #if R1P == 15
            { vec2 fi = floor(vR1P.xz * 0.95); diffuseColor.rgb *= mix(0.6, 1.0, h) * (0.9 + 0.2 * r1n(vec3(vR1P.xz * 0.6, 3.0))) * mix(vec3(1.0), vec3(1.05, 0.98, 0.88), r1n(vec3(fi, 5.0))); }
          #endif
          #if R1P == 3
            diffuseColor.rgb *= mix(0.62, 1.0, h);                                // grout between cobbles
          #endif
          // settled snow: upward faces whiten as uSnow rises, broken up by noise so it gathers unevenly on ledges and roofs
          #if R1P != 9 && R1P != 11
          float up = vR1N.y + (r1f(vR1P * 1.4) - 0.5) * 0.38;
          #if R1P == 6
            float s0 = smoothstep(0.22, 0.5, up);                                   // conifer branches hold snow on their slopes
          #else
            float s0 = smoothstep(0.52, 0.82, up);
          #endif
          float s = s0 * smoothstep(0.0, 1.0, uSnow * 1.15 - r1n(vR1P * 0.6) * 0.25);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 1.0), clamp(s, 0.0, 1.0));
          #endif
          #if R1P == 8
            float c = r1caustic(vR1P.xz * 1.5, uTime * 1.2) * uCaustic;        // caustics: light focused by the moving water surface
            diffuseColor.rgb += vec3(0.55, 0.9, 1.0) * c * 0.28;
          #endif
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          float hh = r1height(vR1P);
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), n0 = normal;
          vec3 r1 = cross(sy, n0), r2 = cross(n0, sx); float det = dot(sx, r1);
          vec3 grad = sign(det) * (dFdx(hh) * r1 + dFdy(hh) * r2);
          float k = ${pid === 3 ? '1.4' : pid === 2 ? '0.28' : pid === 7 ? '0.06' : pid === 1 ? '0.2' : pid === 6 ? '0.3' : pid === 9 ? '0.012' : pid === 10 ? '0.035' : pid === 11 ? '0.035' : pid === 12 ? '0.014' : pid === 13 ? '0.05' : pid === 14 ? '0.5' : pid === 15 || pid === 16 ? '0.35' : '0.45'};
          k *= 1.0 - smoothstep(7.0, 22.0, length(vViewPosition));                      // fine relief fades with distance, so it never shimmers
          normal = normalize(abs(det) * n0 - grad * k);
        }`)
      .replace('{ float r1roll', `{
          vec3 rv = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, rv), 0.0, 1.0), 3.0), lum = clamp(dot(outgoingLight, vec3(0.4)) * 1.8, 0.0, 1.0);
          #if R1P == 7 || R1P == 12
            vec3 rf = reflect(-rv, normal); float hz = smoothstep(0.02, 0.2, rf.y) * (1.0 - smoothstep(0.3, 0.75, rf.y)), lo = smoothstep(0.0, -0.45, rf.y);   // a painted room reflection: dark floor, bright horizon
            outgoingLight = outgoingLight * (1.0 - 0.34 * lo) + mix(diffuseColor.rgb, vec3(1.0, 0.97, 0.9), 0.55) * hz * 0.42 * lum;
          #endif
          outgoingLight += diffuseColor.rgb * fr * 0.2 * (0.25 + 0.75 * lum);      // a soft rim lifts every shape off its background
        }
        { float r1roll`);
    sh.defines = Object.assign(sh.defines || {}, { R1P: pid });
  };
  mat.customProgramCacheKey = () => 'r1-' + pid + (WINDY[role] ? 'w' : '');
  mat.needsUpdate = true;
  return mat;
}

/* ---------- emissive / bioluminescent materials ---------- */
export function glowMat(color, intensity) {
  const m = new THREE.MeshStandardMaterial({ color: '#0b1020', emissive: new THREE.Color(color), emissiveIntensity: intensity || 2.2, roughness: 0.6 });
  m.userData.outlineParameters = { visible: false };
  return m;
}

/* ---------- displaced rock ---------- */
export function rock(radius, seed, detail) {
  const g = new THREE.IcosahedronGeometry(radius, detail == null ? 3 : detail), p = g.attributes.position, v = new THREE.Vector3();
  const s = (seed || 1) * 12.9898;
  const n = (x, y, z) => { const a = Math.sin(x * 1.7 + s) * Math.cos(y * 2.3 - s) + Math.sin(z * 1.9 + y * 0.7 + s * 0.5); return a; };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const d = v.clone().normalize();
    const k = 1 + 0.16 * n(d.x * 2.2, d.y * 2.2, d.z * 2.2) + 0.06 * n(d.x * 6, d.y * 6, d.z * 6);
    v.copy(d).multiplyScalar(radius * k); v.y *= 0.72; p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}

/* ---------- alpha-masked foliage cards ---------- */
let LEAF = null;
function leafTexture() {
  if (LEAF) return LEAF;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.random() * 46, cx = 64 + Math.cos(a) * r, cy = 64 + Math.sin(a) * r * 0.9, L = 10 + Math.random() * 12;
    x.save(); x.translate(cx, cy); x.rotate(Math.random() * Math.PI * 2);
    const g = x.createLinearGradient(0, -L, 0, L); g.addColorStop(0, '#9fd27a'); g.addColorStop(1, '#3f7f3a'); x.fillStyle = g;
    x.beginPath(); x.ellipse(0, 0, L * 0.38, L, 0, 0, Math.PI * 2); x.fill(); x.restore();
  }
  LEAF = new THREE.CanvasTexture(c); LEAF.colorSpace = THREE.SRGBColorSpace; return LEAF;
}
export function leafCards(size, color) {
  const m = new THREE.MeshToonMaterial({ map: leafTexture(), color: new THREE.Color(color || '#ffffff'), alphaTest: 0.5, side: THREE.DoubleSide });
  m.userData.outlineParameters = { visible: false };
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); q.rotation.y = (i / 3) * Math.PI; q.castShadow = true; g.add(q); }
  return g;
}

/* ---------- planar reflection (high tier) ---------- */
export function mirror(w, d, color, renderer) {
  if (tier() !== 'high') return null;
  const px = Math.min(1024, Math.round((renderer ? renderer.domElement.width : 1024) * 0.5));
  const m = new Reflector(new THREE.PlaneGeometry(w, d), { color: new THREE.Color(color || '#8aa0b8'), textureWidth: px, textureHeight: px, clipBias: 0.003 });
  m.rotation.x = -Math.PI / 2; return m;
}

/* ---------- volumetric light shafts through water ---------- */
const RAY_V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const RAY_F = `uniform float uTime; uniform vec3 uColor; uniform float uSeed; varying vec2 vUv;
  void main(){ float x = vUv.x + sin(vUv.y * 3.0 + uTime * 0.5 + uSeed) * 0.06;
    float band = smoothstep(0.0, 0.35, x) * smoothstep(1.0, 0.65, x);
    float streaks = 0.55 + 0.45 * sin(x * 23.0 + uSeed * 4.0 + uTime * 0.3) * sin(x * 7.0 - uTime * 0.2);
    float a = band * streaks * smoothstep(0.0, 0.25, vUv.y) * (0.55 + 0.45 * vUv.y) * 0.5;
    gl_FragColor = vec4(uColor * a, a); }`;
export function godRays(w, h, d, color, count) {
  const g = new THREE.Group(), n = count || 5;
  for (let i = 0; i < n; i++) {
    const mat = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uColor: { value: new THREE.Color(color || '#bfefff') }, uSeed: { value: i * 1.7 } },
      vertexShader: RAY_V, fragmentShader: RAY_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    mat.userData.outlineParameters = { visible: false };
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w * (0.25 + Math.random() * 0.2), h), mat);
    q.position.set((Math.random() - 0.5) * w * 0.8, h / 2, (Math.random() - 0.5) * d * 0.6); q.rotation.y = Math.random() * Math.PI; q.rotation.z = (Math.random() - 0.5) * 0.35;
    q.renderOrder = 5; g.add(q);
  }
  return g;
}

/* ---------- bioluminescent plankton ---------- */
const PK_V = `uniform float uTime; attribute float aSeed; varying float vA;
  void main(){ vec3 p = position; float t = uTime * 0.25 + aSeed * 6.28;
    p += vec3(sin(t + aSeed * 3.0), sin(t * 0.7 + aSeed) * 0.6, cos(t * 0.8 + aSeed * 2.0)) * 0.25;
    vA = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 20.0), 3.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0); vA *= smoothstep(0.8, 2.5, -mv.z); gl_PointSize = clamp((2.0 + aSeed * 3.0) * (40.0 / -mv.z), 1.5, 9.0); gl_Position = projectionMatrix * mv; }`;
const PK_F = `uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA; gl_FragColor = vec4(uColor * a * 1.6, a); }`;
export function plankton(w, h, d, color, count) {
  const n = count || 220, pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * w; pos[i * 3 + 1] = Math.random() * h; pos[i * 3 + 2] = (Math.random() - 0.5) * d; seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uColor: { value: new THREE.Color(color || '#5ff2ff') } }, vertexShader: PK_V, fragmentShader: PK_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  m.userData.outlineParameters = { visible: false };
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; return pts;
}

/* ---------- falling snow that follows the camera ---------- */
const SN_V = `uniform float uTime; uniform vec3 uCam; attribute float aSeed; varying float vA;
  void main(){ vec3 p = position; float fall = mod(p.y - uTime * (0.9 + aSeed * 0.6), 22.0);
    vec3 w = vec3(mod(p.x - uCam.x + 20.0 + sin(uTime * 0.4 + aSeed * 9.0) * 0.6, 40.0) - 20.0 + uCam.x, fall - 2.0 + uCam.y * 0.0, mod(p.z - uCam.z + 20.0 + cos(uTime * 0.3 + aSeed * 7.0) * 0.6, 40.0) - 20.0 + uCam.z);
    vec4 mv = modelViewMatrix * vec4(w, 1.0); float z = -mv.z;
    vA = smoothstep(40.0, 10.0, z) * smoothstep(1.2, 3.5, z);                 // fade at the far edge and right at the lens
    gl_PointSize = clamp((1.2 + aSeed * 2.0) * (38.0 / z), 1.0, 7.0); gl_Position = projectionMatrix * mv; }`;
const SN_F = `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.1, d) * vA * 0.75; if (a < 0.02) discard; gl_FragColor = vec4(vec3(0.82, 0.86, 0.92), a); }`;
export function snowfall(count) {
  const n = count || (tier() === 'high' ? 5200 : 2800), pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = Math.random() * 40; pos[i * 3 + 1] = Math.random() * 22; pos[i * 3 + 2] = Math.random() * 40; seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const uCam = { value: new THREE.Vector3() };
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uCam }, vertexShader: SN_V, fragmentShader: SN_F, transparent: true, depthWrite: false, fog: false });
  m.userData.outlineParameters = { visible: false };
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.userData.uCam = uCam; return pts;
}

/* ---------- post-processing ---------- */
class OutlineRender extends Pass {
  constructor(outline, scene, camera) { super(); this.o = outline; this.s = scene; this.c = camera; this.needsSwap = false; }
  render(renderer, writeBuffer, readBuffer) { renderer.setRenderTarget(this.renderToScreen ? null : readBuffer); renderer.clear(); this.o.render(this.s, this.c); }
}
export function composer(renderer, outline, scene, camera) {
  const t = tier(); if (t === 'low') return null;
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const c = new EffectComposer(renderer, rt);
  c.addPass(new OutlineRender(outline, scene, camera));
  let ao = null;
  if (t === 'high') {
    ao = new GTAOPass(scene, camera, 1, 1); ao.blendIntensity = 0.85; ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1 });
    // occlusion comes only from solid surfaces: glass, water, light shafts, labels, sprites, particles and mirrors are left out of its depth and normals
    const cache = ao._visibilityCache;
    ao.overrideVisibility = function () {
      scene.traverse(o => { cache.set(o, o.visible); const m = o.material;
        if (o.isPoints || o.isLine || o.isSprite || o.isReflector || (m && (Array.isArray(m) ? m.some(x => x.transparent) : (m.transparent || m.blending === THREE.AdditiveBlending)))) o.visible = false; });
    };
    c.addPass(ao);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.36, 0.5, 1.0);   // only lamps and emissive materials cross the threshold
  c.addPass(bloom);
  c.addPass(new OutputPass());
  return { c, ao, bloom, size: (w, h, dpr) => { c.setPixelRatio(dpr); c.setSize(w, h); bloom.resolution.set(w / 2, h / 2); }, render: () => c.render() };
}

/* ---------- a soft halo for lamps, flames and signs ---------- */
let HT = null;
export function halo(color, size, opacity) {
  if (!HT) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); HT = new THREE.CanvasTexture(c); }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: HT, color: new THREE.Color(color), transparent: true, opacity: opacity == null ? 0.4 : opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s;
}

/* ---------- T38: living water: drifting ripple lines, a sky sheen at low angles, and the scene's own haze ---------- */
const WTV = 'varying vec3 vP; varying float vD; uniform float uTime; uniform float uAmp; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); w.y += uAmp * (sin(w.x * 1.3 + uTime * 1.1) + sin(w.z * 1.7 - uTime * 0.9)); vP = w.xyz; vec4 m = viewMatrix * w; vD = -m.z; gl_Position = projectionMatrix * m; }';
const WTF = `uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uO; uniform vec3 uF; uniform vec2 uFR; uniform float uL; varying vec3 vP; varying float vD;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main(){ vec2 p = vP.xz; float a = n(p * 0.4 + uTime * 0.1), b = n(p * 1.2 + vec2(uTime * 0.3, -uTime * 0.22) + a * 2.0), c = n(p * 1.2 - vec2(uTime * 0.26, uTime * 0.2) + 7.0);
    float line = smoothstep(0.07, 0.0, abs(b - c)); vec3 v = normalize(cameraPosition - vP); float fr = pow(1.0 - clamp(v.y, 0.0, 1.0), 2.5);
    vec3 col = mix(uA, uB, a * 0.55 + fr * 0.35) + line * uL * vec3(0.4, 0.5, 0.52); float f = smoothstep(uFR.x, uFR.y, vD);
    gl_FragColor = vec4(mix(col, uF, f), min(1.0, uO + fr * 0.12 + line * 0.15));
    #include <colorspace_fragment>
  }`;
export function waterMat(fog, a, b, o, line, still) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uAmp: { value: still ? 0 : 0.012 }, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) }, uO: { value: o == null ? 0.8 : o }, uL: { value: line == null ? 0.6 : line }, uF: { value: fog.color }, uFR: { value: new THREE.Vector2(fog.near, fog.far) } }, vertexShader: WTV, fragmentShader: WTF });
  m.userData.outlineParameters = { visible: false }; return m;
}
