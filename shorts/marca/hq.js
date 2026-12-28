/* Tratado Cero · módulo de CALIDAD para las escenas 3D de los Shorts.
   Uso en scene.html (importmap con "three" y "three/addons/"):
     import { HQ, rbox, PM, glowM, noiseTex, Fire, Smoke, windowsTex } from './hq.js';
     const hq = HQ(renderer, scene, cam, { env:0.9, bloom:0.7, ao:true });
     ... en renderAt: hq.render();   (en vez de renderer.render)
   Qué aporta (como las referencias):
     - luz de entorno (RoomEnvironment → reflejos suaves en plástico y metal)
     - MSAA ×4 en HalfFloat + bloom solo para lo que brilla de verdad (color > 1)
     - oclusión de ambiente (GTAO) opcional
     - geometría redondeada, materiales físicos con textura de rugosidad,
       fuego y humo con sprites suaves (nada de conos planos). */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { RoundedBoxGeometry };

export function HQ(renderer, scene, cam, { env = 0.9, bloom = 0.55, bloomRadius = 0.5, threshold = 1.25, ao = false, w = 1080, h = 1920 } = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const pm = new THREE.PMREMGenerator(renderer);
  const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex; scene.environmentIntensity = env;
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(1); composer.setSize(w, h);
  const rp = new RenderPass(scene, cam); composer.addPass(rp);
  let gtao = null;
  if (ao) { gtao = new GTAOPass(scene, cam, w, h); gtao.blendIntensity = 0.8; gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.5, scale: 1 }); composer.addPass(gtao); }
  // SANITIZE: a NaN/Inf pixel (degenerate normal, specular at a grazing angle) would be spread by the bloom into a big white blob.
  const san = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); bvec4 bad=bvec4(c.r!=c.r||c.r>1e4, c.g!=c.g||c.g>1e4, c.b!=c.b||c.b>1e4, c.a!=c.a); if(any(bad)) c=vec4(0.0,0.0,0.0,1.0); gl_FragColor=vec4(min(c.rgb,vec3(12.0)),c.a); }' }); composer.addPass(san);
  const bp = new UnrealBloomPass(new THREE.Vector2(w, h), bloom, bloomRadius, threshold); composer.addPass(bp);
  composer.addPass(new OutputPass());
  /* overlay scene for floating labels: drawn AFTER bloom/tone mapping so they stay crisp and pure white */
  const overlay = new THREE.Scene();
  const render = () => { composer.render(); const ac = renderer.autoClear; renderer.autoClear = false; renderer.clearDepth(); const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.render(overlay, cam); renderer.toneMapping = tm; renderer.autoClear = ac; };
  return { composer, bloom: bp, gtao, overlay, render, setEnv: v => { scene.environmentIntensity = v; } };
}

/* rounded box */
export const rbox = (w, h, d, r, m, x = 0, y = 0, z = 0, seg = 3) => {
  const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); b.position.set(x, y, z); return b; };

/* procedural roughness / bump texture */
const _noise = {};
export function noiseTex(seed = 1, { size = 256, scale = 6, contrast = 0.5, base = 0.55, repeat = 1 } = {}) {
  const k = [seed, size, scale, contrast, base].join(); if (_noise[k]) return _noise[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); const img = g.createImageData(size, size);
  const r = (i) => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const N = 32, grid = []; for (let i = 0; i < N * N; i++) grid.push(r(i));
  const val = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const s = t => t * t * (3 - 2 * t);
    const a = grid[(yi % N) * N + (xi % N)], b = grid[(yi % N) * N + ((xi + 1) % N)], c = grid[((yi + 1) % N) * N + (xi % N)], d = grid[((yi + 1) % N) * N + ((xi + 1) % N)];
    return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf); };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0, amp = 0.5, f = scale / size; for (let o = 0; o < 4; o++) { v += amp * val(x * f * (1 << o) % N, y * f * (1 << o) % N); amp *= 0.5; }
    const c = Math.max(0, Math.min(255, (base + (v - 0.5) * contrast * 2) * 255)); const i = (y * size + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = c; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); _noise[k] = t; return t; }

/* physical material: PM(0xff0000,{r:.4,m:0,cc:.6,bump:.02,noise:1}) */
export function PM(color, { r = 0.5, m = 0, cc = 0, ccr = 0.2, bump = 0, noise = 0, rep = 1, flat = false, emissive = 0x000000, ei = 0, map = null, side = THREE.FrontSide, transparent = false, opacity = 1 } = {}) {
  const o = { color, roughness: r, metalness: m, clearcoat: cc, clearcoatRoughness: ccr, flatShading: flat, emissive, emissiveIntensity: ei, side, transparent, opacity };
  if (map) o.map = map;
  if (noise) { const t = noiseTex(noise, { repeat: rep }); o.roughnessMap = t; if (bump) { o.bumpMap = t; o.bumpScale = bump; } }
  return new THREE.MeshPhysicalMaterial(o); }

/* emissive "light" material that blooms: k>1 = brighter than white */
export const glowM = (c, k = 3, o = {}) => { const m = new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false }, o)); return m; };

/* window grid texture for buildings / ships (lit windows bloom) */
export function windowsTex({ cols = 6, rows = 3, lit = 0.7, seed = 1, frame = '#d9dde3', glass = '#24313f', light = '#ffd98a' } = {}) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = frame; g.fillRect(0, 0, 256, 128); const cw = 256 / cols, rh = 128 / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = Math.abs(Math.sin((r * 31 + c * 17 + seed) * 12.9898)) % 1 < lit;
    g.fillStyle = on ? light : glass; g.fillRect(c * cw + cw * 0.18, r * rh + rh * 0.2, cw * 0.64, rh * 0.55); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }

/* soft sprite textures */
function puffTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', lumpy = true, seed = 3) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
  const n = lumpy ? 7 : 1; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + seed, rr = lumpy ? 18 : 0; const x = 64 + Math.cos(a) * rr * (i ? 1 : 0), y = 64 + Math.sin(a) * rr * (i ? 1 : 0);
    const gr = g.createRadialGradient(x, y, 0, x, y, lumpy ? 44 : 62); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const FIRE_T = () => (FIRE_T.t ||= puffTex('rgba(255,255,255,1)', 'rgba(255,255,255,0)', false));
const SMOKE_T = () => (SMOKE_T.t ||= puffTex('rgba(255,255,255,.95)', 'rgba(255,255,255,0)', true));

/* Fire: a group of additive flickering sprites + point light. fire.update(t, on, strength) */
export function Fire({ n = 26, w = 3, h = 4, light = true, seed = 1, heat = 1.0 } = {}) {
  const g = new THREE.Group(); const sp = [];
  const rr = (i) => { const x = Math.sin(i * 91.7 + seed * 13.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: FIRE_T(), color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false });
    const s = new THREE.Sprite(m); s.userData = { ph: rr(i), x: (rr(i + 7) - 0.5) * w, z: (rr(i + 11) - 0.5) * w * 0.5, sp: 0.8 + rr(i + 3) * 0.9 }; g.add(s); sp.push(s); }
  let L = null; if (light) { L = new THREE.PointLight(0xff7a2a, 0, 40, 1.6); L.position.y = h * 0.5; g.add(L); }
  g.update = (t, on = true, k = 1) => { g.visible = on && k > 0; if (!g.visible) { if (L) L.intensity = 0; return; }
    sp.forEach(s => { const u = s.userData; const p = (t * u.sp + u.ph) % 1; // 0 base → 1 top
      s.position.set(u.x * (1 - p * 0.6), p * h * k, u.z * (1 - p * 0.6)); const sc = (1.25 - p * 0.95) * w * 0.38 * k; s.scale.set(sc, sc * 1.5, 1);
      const c = new THREE.Color().setHSL(0.015 + 0.1 * (1 - p) * (1 - p), 1, 0.42 + 0.14 * (1 - p)); s.material.color.copy(c).multiplyScalar(heat * (1 - p * 0.7)); s.material.opacity = Math.min(1, p * 8) * (1 - p) * 0.7; });
    if (L) L.intensity = (8 + Math.sin(t * 17) * 2 + Math.sin(t * 7.3) * 1.5) * k; };
  return g; }

/* Smoke column of soft lit sprites. smoke.update(t, on) */
export function Smoke({ n = 18, w = 2.5, h = 18, color = 0x2b2b30, seed = 2, drift = 3 } = {}) {
  const g = new THREE.Group(); const sp = [];
  const rr = (i) => { const x = Math.sin(i * 51.3 + seed * 7.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: SMOKE_T(), color, depthWrite: false, transparent: true, rotation: rr(i) * 6.28 });
    const s = new THREE.Sprite(m); s.userData = { ph: i / n, x: (rr(i) - 0.5) * w }; g.add(s); sp.push(s); }
  g.update = (t, on = true, k = 1) => { g.visible = on; if (!on) return;
    sp.forEach(s => { const u = s.userData; const p = (t * 0.09 + u.ph) % 1; s.position.set(u.x + p * drift, 1 + p * h * k, p * drift * 0.4);
      const sc = (w * 1.2 + p * w * 3.2) * k; s.scale.set(sc, sc, 1); s.material.opacity = Math.min(1, p * 6) * (1 - p) * 0.85; s.material.rotation += 0.002; }); };
  return g; }
