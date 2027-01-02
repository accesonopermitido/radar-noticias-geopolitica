/* Tratado Cero · models.js — objetos modelados "de producto" (nivel de las referencias):
   formas reales por secciones (loft), biseles, materiales limpios, detalles montados sobre
   superficies (nada flota ni atraviesa: cada pieza se apoya en la cota de la pieza de debajo). */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, x) => a + (b - a) * x;
export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.55, metalness: 0.0 }, o));
export const glowMat = (c, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
export const rb = (w, h, d, r, m, x = 0, y = 0, z = 0, seg = 3) => { const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); b.position.set(x, y, z); return b; };
export const cy = (r1, r2, h, m, x = 0, y = 0, z = 0, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); return c; };
export const shadows = g => { g.traverse(o => { if (o.isMesh && !(o.material && (o.material.isMeshBasicMaterial || o.material.isSpriteMaterial || o.material.type === 'ShaderMaterial'))) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

/* ---------- generic loft: rings of points -> smooth surface ---------- */
export function loftGeo(nu, nv, P, { closed = false, capStart = false, capEnd = false } = {}) {
  const ringN = closed ? nv : nv + 1, pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j < ringN; j++) { const p = P(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * ringN + j, b = i * ringN + (j + 1) % ringN, c = (i + 1) * ringN + j, d = (i + 1) * ringN + (j + 1) % ringN; idx.push(a, b, c, b, d, c); }
  const cap = (i, flip) => { const base = pos.length / 3; let cx = 0, cy_ = 0, cz = 0; for (let j = 0; j < ringN; j++) { const k = (i * ringN + j) * 3; cx += pos[k]; cy_ += pos[k + 1]; cz += pos[k + 2]; }
    pos.push(cx / ringN, cy_ / ringN, cz / ringN); uv.push(0.5, 0.5); for (let j = 0; j < (closed ? nv : nv); j++) { const a = i * ringN + j, b = i * ringN + (j + 1) % ringN; flip ? idx.push(base, b, a) : idx.push(base, a, b); } };
  if (capStart) cap(0, false); if (capEnd) cap(nu, true);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------- ship hull (bow +x, waterline y=0, starboard +z) ---------- */
export function hullSpec({ L = 48, B = 9, T = 1.6, D = 3.2, sheer = 4, bowStart = 0.7, flareStart = 0.8, rake = 1.4, stern = 0.0 } = {}) {
  const s = { L, B, T, D };
  s.b = u => B / 2 * (u > bowStart ? Math.sqrt(Math.max(0, 1 - ((u - bowStart) / (1 - bowStart)) ** 2)) : 1) * (u < 0.04 ? mix(0.92, 1, u / 0.04) : 1);
  s.bd = u => B / 2 * (u > flareStart ? Math.sqrt(Math.max(0, 1 - ((u - flareStart) / (1 - flareStart)) ** 2)) : 1);
  s.t = u => T * (u > 0.9 ? 1 - (u - 0.9) / 0.1 * 0.55 : 1);
  s.dk = u => D + Math.max(0, u - 0.62) ** 2 * sheer;
  s.x = (u, y) => mix(-L / 2, L / 2, u) + (u > 0.88 ? (y + T) / (D + T) * rake * (u - 0.88) / 0.12 : 0);
  // half-section point: k in [0,1] from keel centre to deck edge
  s.pt = (u, k) => { const b = Math.max(s.b(u), 0.0005), bd = Math.max(s.bd(u), 0.0005), T_ = s.t(u), Dk = s.dk(u);
    if (k < 0.55) { const th = k / 0.55 * Math.PI / 2, p = 5; return [b * Math.pow(Math.sin(th), 2 / p), -T_ * Math.pow(Math.cos(th), 2 / p)]; }
    const q = (k - 0.55) / 0.45; return [mix(b, bd, Math.pow(q, 1.4)), Dk * q]; };
  s.edge = (u, side = 1, inset = 0) => { const [hz, y] = s.pt(u, 1); return V(s.x(u, y), y, side * Math.max(0, hz - inset)); };
  return s;
}
export function hullMesh(s, { cols = [0x7a2a24, 0x18191b, 0x7b838a], boot = [-0.05, 0.3], nu = 90, nv = 40 } = {}) {
  const g = loftGeo(nu, nv, (u, v) => { const k = v < 0.5 ? 1 - v * 2 : (v - 0.5) * 2; const side = v < 0.5 ? 1 : -1; const [hz, y] = s.pt(u, k); return V(s.x(u, y), y, side * hz); }, { capStart: true });
  const p = g.attributes.position, c = []; const C = cols.map(x => new THREE.Color(x));
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const col = y < boot[0] ? C[0] : (y < boot[1] ? C[1] : C[2]); c.push(col.r, col.g, col.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return new THREE.Mesh(g, mat(0xffffff, { vertexColors: true, roughness: 0.5, metalness: 0.15, clearcoat: 0.25, clearcoatRoughness: 0.4 }));
}
export function deckMesh(s, m, { u0 = 0, u1 = 1, nu = 60, lift = 0 } = {}) {
  const g = loftGeo(nu, 2, (u, v) => { const uu = mix(u0, u1, u); const e = s.edge(Math.min(uu, 0.999), 1); return V(e.x, e.y + lift, mix(e.z, -e.z, v)); });
  // loft winding faces down for this order: flip
  const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}
/* railing: posts + two rails following a polyline */
export function railing(pts, { h = 0.22, gap = 0.45, r = 0.012, m = mat(0xd4d8dc, { roughness: 0.35, metalness: 0.8 }) } = {}) {
  const g = new THREE.Group(); const posts = []; let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = a.distanceTo(b); for (let d = (gap - acc % gap) % gap; d <= L; d += gap) posts.push(a.clone().lerp(b, d / L)); acc += L;
    for (const yy of [h, h * 0.55]) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 6), m); seg.position.copy(a).add(b).multiplyScalar(0.5).add(V(0, yy, 0)); seg.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); g.add(seg); } }
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 6), m, posts.length); const M = new THREE.Matrix4(); posts.forEach((p, i) => { M.makeTranslation(p.x, p.y + h / 2, p.z); im.setMatrixAt(i, M); }); g.add(im);
  return g;
}
/* window band: dark glass with frames, some panes lit (canvas emissive) */
export function windowBand(w, h, { cols = 10, rows = 1, lit = 0.5, seed = 1, warm = '#ffcf8a', frame = '#c9ced3', k = 0.9, round = 0.1 } = {}) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.max(64, Math.round(512 * h / w)); const gx = cv.getContext('2d'); const W = cv.width, H = cv.height;
  const em = document.createElement('canvas'); em.width = W; em.height = H; const ge = em.getContext('2d'); ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  gx.fillStyle = frame; gx.fillRect(0, 0, W, H); const cw = W / cols, rh = H / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = Math.abs(Math.sin((r * 31 + c * 17 + seed) * 12.9898)) % 1 < lit; const x = c * cw + cw * 0.1, y = r * rh + rh * 0.14, ww = cw * 0.8, hh = rh * 0.72;
    const gr = gx.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#2a3a4a'); gr.addColorStop(1, '#0c141c'); gx.fillStyle = gr; gx.beginPath(); gx.roundRect(x, y, ww, hh, Math.min(ww, hh) * round); gx.fill();
    if (on) { ge.fillStyle = warm; ge.globalAlpha = 0.65 + 0.35 * (Math.abs(Math.sin(c * 7.1 + r * 3.3 + seed)) % 1); ge.beginPath(); ge.roundRect(x, y, ww, hh, Math.min(ww, hh) * round); ge.fill(); ge.globalAlpha = 1; } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const te = new THREE.CanvasTexture(em); te.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshPhysicalMaterial({ map: t, emissiveMap: te, emissive: 0xffffff, emissiveIntensity: k, roughness: 0.12, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/* ======================= MH-60 Black Hawk ======================= */
export function blackHawk({ color = 0x3a3f36 } = {}) {
  const g = new THREE.Group(); const body = mat(color, { roughness: 0.62, metalness: 0.15 }), dark = mat(0x1a1c1e, { roughness: 0.5, metalness: 0.3 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x0c1a22, roughness: 0.04, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.92 });
  const S = [[2.25, 0.03, 0.08, 0.02], [2.12, 0.24, 0.26, -0.24], [1.85, 0.42, 0.5, -0.42], [1.45, 0.55, 0.66, -0.5], [0.9, 0.62, 0.76, -0.54], [0.0, 0.64, 0.8, -0.55], [-0.8, 0.62, 0.77, -0.52], [-1.35, 0.46, 0.66, -0.25], [-2.0, 0.24, 0.55, 0.08], [-3.0, 0.15, 0.52, 0.24], [-3.9, 0.11, 0.54, 0.32], [-4.15, 0.08, 0.58, 0.38]];
  const prof = u => { const x = mix(S[0][0], S[S.length - 1][0], u); let i = 0; while (i < S.length - 2 && S[i + 1][0] > x) i++; const a = S[i], b = S[i + 1], k = (a[0] - x) / (a[0] - b[0]); return [x, mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)]; };
  const P = (u, v) => { const [x, w, top, bot] = prof(u); const th = v * Math.PI * 2; const c = Math.cos(th), s = Math.sin(th); const p = 3.2; const cx = Math.sign(c) * Math.pow(Math.abs(c), 2 / p), sy = Math.sign(s) * Math.pow(Math.abs(s), 2 / p);
    const mid = (top + bot) / 2, hh = (top - bot) / 2; return V(x, mid + sy * hh, cx * w); };
  const fus = loftGeo(80, 48, P, { closed: true, capStart: true, capEnd: true });
  g.add(new THREE.Mesh(fus, body));
  // cockpit glazing: a slightly larger copy limited to the nose top (separate mesh, offset outward 0.6%)
  const gl = loftGeo(24, 24, (u, v) => { const uu = mix(0.02, 0.2, u); const th = mix(0.12, 0.88, v) * Math.PI; const p = P(uu, th / (Math.PI * 2)); const [x, w, top, bot] = prof(uu); const mid = (top + bot) / 2; const n = V(0, p.y - mid, p.z).multiplyScalar(0.012); return p.add(n).add(V(0.004, 0, 0)); });
  g.add(new THREE.Mesh(gl, glass));
  // cabin windows (on the hull surface)
  for (const sd of [1, -1]) for (const x of [-0.25, 0.35]) { const wn = rb(0.36, 0.26, 0.02, 0.06, glass, x, 0.28, sd * 0.645); g.add(wn); }
  // engine nacelles + mast + hub
  for (const sd of [1, -1]) { const n = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.0, 6, 16), body); n.rotation.z = Math.PI / 2; n.position.set(-0.25, 0.92, sd * 0.27); g.add(n); const ex = cy(0.11, 0.14, 0.2, dark, -0.95, 0.95, sd * 0.3); ex.rotation.z = Math.PI / 2; g.add(ex); }
  g.add(rb(1.3, 0.16, 0.5, 0.07, body, -0.2, 0.86, 0));
  g.add(cy(0.07, 0.09, 0.32, dark, 0.15, 1.12, 0));
  const hub = cy(0.16, 0.16, 0.12, dark, 0.15, 1.3, 0); g.add(hub);
  const rot = new THREE.Group(); rot.position.set(0.15, 1.32, 0); g.add(rot);
  for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; const bl = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.025, 0.17), dark); bl.position.x = 1.72; bl.rotation.z = -0.025; p.add(bl); const tip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.026, 0.171), mat(0xd8c070, { roughness: 0.4 })); tip.position.x = 3.3; tip.rotation.z = -0.025; p.add(tip); rot.add(p); }
  // tail fin + stabilator + tail rotor
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(0.55, 0); fs.lineTo(0.35, 1.05); fs.lineTo(0.02, 1.1); fs.lineTo(-0.12, 0.3); fs.lineTo(0, 0);
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }), body); fin.position.set(-4.45, 0.42, -0.045); g.add(fin);
  const stab = rb(0.42, 0.03, 1.5, 0.012, body, -4.0, 0.5, 0); g.add(stab);
  const tr = new THREE.Group(); tr.position.set(-4.2, 1.36, -0.1); g.add(tr);
  for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.012), dark); b.position.y = 0.31; p.add(b); tr.add(p); }
  tr.add(cy(0.05, 0.05, 0.06, dark, 0, 0, 0.0).rotateX(Math.PI / 2));
  // landing gear (real layout): sponson faired into the fuselage -> oleo strut (sleeve + chrome piston) -> axle through the hub; drag brace back to the sponson.
  // WHEEL BOTTOM = y -0.82 (model floor)
  const chrome = mat(0xb9bec4, { metalness: 0.95, roughness: 0.22 }), hubM = mat(0x8a8e92, { metalness: 0.7, roughness: 0.4 });
  const link = (a, b, r, m, r2 = r) => { const L = a.distanceTo(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, L, 14), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return c; };
  const joint = (p, r, m = dark) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); s.position.copy(p); return s; };
  const wheel = (R = 0.17, W = 0.12) => { const w = new THREE.Group(); const tyre = new THREE.Mesh(new THREE.TorusGeometry(R - W / 2, W / 2, 14, 28), mat(0x151515, { roughness: 0.9 })); w.add(tyre);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(R - W * 0.55, R - W * 0.55, W * 0.82, 24), hubM); rim.rotation.x = Math.PI / 2; w.add(rim);
    for (const f of [1, -1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.22, R * 0.26, 0.012, 16), chrome); cap.rotation.x = Math.PI / 2; cap.position.z = f * W * 0.42; w.add(cap); } return w; };
  for (const sd of [1, -1]) {
    const C = V(1.0, -0.9 + 0.16, sd * 0.78), W = 0.12, pz = W / 2 + 0.022;
    g.add(rb(0.62, 0.15, 0.5, 0.06, body, 1.0, -0.42, sd * 0.655));               // sponson: inner end buried in the skin (z≈0.48), outer end right above the wheel
    const w = wheel(0.16, W); w.position.copy(C); g.add(w);
    for (const f of [-1, 1]) { const z = C.z + f * pz;                               // fork legs either side of the tyre, from the sponson underside to the axle
      g.add(rb(0.09, 0.012, 0.05, 0.004, dark, C.x, -0.496, z));                      // mounting plate flush under the sponson
      g.add(link(V(C.x, -0.5, z), V(C.x, -0.6, z), 0.026, dark, 0.026));              // oleo sleeve
      g.add(link(V(C.x, -0.6, z), V(C.x, C.y + 0.03, z), 0.017, chrome));             // piston
      g.add(rb(0.06, 0.07, 0.03, 0.01, dark, C.x, C.y + 0.01, z)); }                  // axle lug
    g.add(link(V(C.x, C.y, C.z - pz - 0.02), V(C.x, C.y, C.z + pz + 0.02), 0.014, chrome)); // axle
  }
  // tail wheel: fork with two plates either side of the tyre, axle, crown and a strut into the boom
  { const R = 0.12, W = 0.085, C = V(-3.55, -0.9 + R, 0); const tw = wheel(R, W); tw.position.copy(C); g.add(tw);
    for (const f of [1, -1]) g.add(rb(0.07, 0.2, 0.02, 0.008, dark, C.x, C.y + 0.08, f * (W / 2 + 0.018)));
    g.add(link(V(C.x, C.y, -(W / 2 + 0.03)), V(C.x, C.y, W / 2 + 0.03), 0.014, chrome));
    g.add(rb(0.08, 0.04, W + 0.08, 0.012, dark, C.x, C.y + 0.19, 0));
    const top = V(C.x, 0.31, 0), bot = V(C.x, C.y + 0.21, 0); g.add(link(bot, top.clone().lerp(bot, 0.78), 0.02, chrome), link(top.clone().lerp(bot, 0.78), top, 0.03, dark, 0.034)); }
  // beacon light under the tail boom (mounted on the skin)
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glowMat(0xff2a1a, 3)); beacon.position.set(-1.8, 0.67, 0); g.add(beacon);
  g.userData = { rot, tr, beacon, floor: -0.9 };
  return shadows(g);
}

/* ======================= Expeditionary sea base (ESB) ======================= */
export function seaBase() {
  const g = new THREE.Group(); const s = hullSpec({ L: 48, B: 9, T: 1.7, D: 3.0, sheer: 5, bowStart: 0.72, flareStart: 0.8, rake: 1.6 });
  const grey = mat(0x7d858c, { roughness: 0.5, metalness: 0.2, clearcoat: 0.2, clearcoatRoughness: 0.45 }), greyD = mat(0x5f666d, { roughness: 0.55, metalness: 0.25 }), white = mat(0xcfd2d5, { roughness: 0.5, metalness: 0.1, clearcoat: 0.15 });
  const deckM = mat(0x3f4449, { roughness: 0.85 }), steel = mat(0x9aa1a7, { roughness: 0.35, metalness: 0.85 });
  const hull = hullMesh(s, { cols: [0x6e2622, 0x17181a, 0x7b838a] }); g.add(hull);
  g.add(deckMesh(s, deckM, { lift: 0.002 }));
  // bulwark at the bow + railing along main deck edges
  for (const sd of [1, -1]) { const pts = []; for (let u = 0.03; u <= 0.97; u += 0.02) pts.push(s.edge(u, sd, 0.12)); g.add(railing(pts.filter(p => p.x < 3 || p.x > 15.2), { h: 0.26 })); }
  // hull number "4" painted on the bow (plane tangent to the hull side, 1 cm off the skin)
  const numT = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = '800 220px "Barlow Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText('4', 134, 142); c.fillStyle = '#f2f2ee'; c.fillText('4', 128, 136); });
  for (const sd of [1, -1]) { const u = 0.84, y = 1.7; let k = 0.55 + 0.45 * (y / s.dk(u)); const [hz] = s.pt(u, k); const u2 = 0.845; const [hz2] = s.pt(u2, k); const ang = Math.atan2(hz2 - hz, s.x(u2, y) - s.x(u, y));
    const n = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshStandardMaterial({ map: numT, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); n.position.set(s.x(u, y), y, sd * (hz + 0.012)); n.rotation.y = sd > 0 ? -ang : Math.PI + ang; g.add(n); }
  // anchors in hawse pockets
  for (const sd of [1, -1]) { const u = 0.93, y = 2.3; const [hz] = s.pt(u, 0.55 + 0.45 * y / s.dk(u)); const a = rb(0.5, 0.6, 0.12, 0.06, greyD, s.x(u, y), y, sd * (hz + 0.02)); g.add(a); }
  /* elevated flight deck (aft) on side girders with openings */
  const FD = { x0: -24.2, x1: 4.0, y: 7.6, t: 0.5, w: 10.4 }; g.userData.FD = FD;
  const fdT = canvasTex(2048, 768, (c, w, h) => { c.fillStyle = '#3b4045'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    c.strokeStyle = '#e8d070'; c.lineWidth = 10; c.beginPath(); c.moveTo(30, h / 2); c.lineTo(w - 30, h / 2); c.stroke(); c.strokeStyle = '#f2f0e8'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28);
    for (let i = 0; i < 4; i++) { const cx = 220 + i * 450; c.lineWidth = 12; c.strokeStyle = '#f2f0e8'; c.beginPath(); c.arc(cx, h / 2, 180, 0, 7); c.stroke(); c.fillStyle = '#f2f0e8'; c.font = '700 110px "Barlow Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), cx, h / 2 - 260 < 40 ? h / 2 + 250 : h / 2 - 250); } });
  const fdTop = rb(FD.x1 - FD.x0, FD.t, FD.w, 0.08, grey, (FD.x0 + FD.x1) / 2, FD.y, 0);
  fdTop.material = [grey, grey, new THREE.MeshStandardMaterial({ map: fdT, roughness: 0.85 }), grey, grey, grey]; g.add(fdTop);
  g.userData.deckTop = FD.y + FD.t / 2;
  // side girders: walls with rectangular openings from the main deck up to the flight deck
  const gh = FD.y - FD.t / 2 - s.dk(0.3); const gw = FD.x1 - FD.x0 - 0.6;
  const gs = new THREE.Shape(); gs.moveTo(0, 0); gs.lineTo(gw, 0); gs.lineTo(gw, gh); gs.lineTo(0, gh); gs.lineTo(0, 0);
  for (let i = 0; i < 6; i++) { const hx = 1.0 + i * (gw - 2) / 6, hw = (gw - 2) / 6 - 1.0; const hp = new THREE.Path(); hp.moveTo(hx, 0.6); hp.lineTo(hx + hw, 0.6); hp.lineTo(hx + hw, gh - 0.7); hp.lineTo(hx, gh - 0.7); hp.lineTo(hx, 0.6); gs.holes.push(hp); }
  for (const sd of [1, -1]) { const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(gs, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), grey);
    wall.position.set(FD.x0 + 0.3, s.dk(0.3) - 0.02, sd * (s.B / 2 - 0.5) - 0.175); g.add(wall); }
  // mission deck under the flight deck: crane + RHIB boats in cradles (resting on deck)
  const md = s.dk(0.3);
  const crane = new THREE.Group(); crane.add(cy(0.35, 0.45, 2.0, mat(0xd9a92a, { roughness: 0.45 }), 0, 1.0, 0)); const jib = rb(6.2, 0.35, 0.35, 0.1, mat(0xd9a92a, { roughness: 0.45 }), 3.0, 2.3, 0); jib.rotation.z = 0.32; crane.add(jib); crane.position.set(-20, md, -1.6); g.add(crane);
  for (const [x, z] of [[-12, 1.8], [-6, 1.8], [-12, -1.8]]) { const boat = new THREE.Group(); boat.add(rb(3.0, 0.45, 1.1, 0.22, mat(0x2a2d30, { roughness: 0.7 }), 0, 0.5, 0)); boat.add(rb(2.6, 0.3, 0.9, 0.15, mat(0x4a5560, { roughness: 0.5 }), 0, 0.82, 0)); boat.add(rb(0.6, 0.4, 0.6, 0.1, white, -0.3, 1.15, 0));
    for (const cx of [-1, 1]) boat.add(rb(0.12, 0.28, 1.2, 0.04, greyD, cx, 0.14, 0)); boat.position.set(x, md, z); g.add(boat); }
  // flight-deck edge railing (folding nets) and edge lights mounted in the deck edge
  const fy = g.userData.deckTop; g.userData.edgeLights = [];
  for (const sd of [1, -1]) { g.add(railing([V(FD.x0 + 0.2, fy, sd * (FD.w / 2 - 0.08)), V(FD.x1 - 0.2, fy, sd * (FD.w / 2 - 0.08))], { h: 0.18, gap: 0.6 }));
    for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), glowMat(0x7ad4ff, 2.6)); l.position.set(FD.x0 + 1 + i * 1.95, fy, sd * (FD.w / 2 - 0.35)); g.add(l); g.userData.edgeLights.push(l); } }
  /* forward superstructure: stacked deckhouses, bridge with wings, windows, mast */
  const SX = 9.6; const base = s.dk(0.7); g.userData.SX = SX;
  const L1 = rb(10.5, 3.0, s.B - 1.2, 0.18, white, SX, base + 1.5, 0); g.add(L1);
  const L2 = rb(9.6, 2.6, s.B - 1.4, 0.18, white, SX + 0.3, base + 3.0 + 1.3, 0); g.add(L2);
  const L3 = rb(8.6, 2.6, s.B - 1.6, 0.18, white, SX + 0.6, base + 5.6 + 1.3, 0); g.add(L3);
  const BR = rb(6.0, 2.0, s.B + 1.6, 0.16, white, SX + 1.4, base + 8.2 + 1.0, 0); g.add(BR);   // bridge with wings
  const L5 = rb(3.6, 1.2, 4.2, 0.12, white, SX + 0.4, base + 10.2 + 0.6, 0); g.add(L5);
  g.userData.bridgeTop = base + 10.2; g.userData.L5top = base + 11.4;
  const fw = (l, w, h, x, y, opt) => { for (const sd of [1, -1]) { const wb = windowBand(l, h, opt); wb.position.set(x, y, sd * (w / 2 + 0.006)); wb.rotation.y = sd > 0 ? 0 : Math.PI; g.add(wb); } };
  fw(9.2, s.B - 1.2, 0.9, SX, base + 1.7, { cols: 14, lit: 0.55, seed: 3 }); fw(8.4, s.B - 1.4, 0.9, SX + 0.3, base + 4.4, { cols: 13, lit: 0.6, seed: 5 }); fw(7.4, s.B - 1.6, 0.9, SX + 0.6, base + 7.0, { cols: 11, lit: 0.5, seed: 9 });
  // bridge: raked front windows (slanted panel)
  const bwin = windowBand(s.B + 1.2, 0.95, { cols: 12, lit: 0.25, seed: 2, warm: '#bfe8ff', k: 0.5, round: 0.04 }); bwin.position.set(SX + 4.42, base + 9.35, 0); bwin.rotation.y = Math.PI / 2; bwin.rotation.x = 0; g.add(bwin);
  for (const sd of [1, -1]) { const wb = windowBand(5.4, 0.8, { cols: 7, lit: 0.2, seed: 4 + sd, round: 0.04 }); wb.position.set(SX + 1.4, base + 9.35, sd * ((s.B + 1.6) / 2 + 0.006)); wb.rotation.y = sd > 0 ? 0 : Math.PI; g.add(wb); }
  // funnel behind the bridge (sits on L3 roof)
  const fun = rb(2.0, 2.8, 2.2, 0.5, greyD, SX - 2.6, base + 8.2 + 1.4, 0); g.add(fun); g.add(rb(1.8, 0.3, 2.0, 0.12, mat(0x1c1d1f), SX - 2.6, base + 8.2 + 2.8 + 0.13, 0));
  // mast on L5 roof: tapered pole, platforms, radar, domes on pedestals, nav lights mounted on brackets
  const mt = g.userData.L5top; const mast = cy(0.12, 0.2, 6.2, greyD, SX + 0.4, mt + 3.1, 0, 12); g.add(mast);
  g.add(rb(1.4, 0.12, 1.4, 0.04, greyD, SX + 0.4, mt + 2.2, 0)); g.add(rb(0.25, 0.25, 4.2, 0.06, greyD, SX + 0.4, mt + 4.4, 0));
  const radar = new THREE.Group(); radar.position.set(SX + 0.4, mt + 5.0, 0); radar.add(rb(0.25, 0.18, 3.4, 0.05, white, 0, 0.25, 0)); radar.add(cy(0.08, 0.1, 0.3, greyD, 0, 0, 0)); g.add(radar);
  const dome = new THREE.Group(); dome.add(cy(0.18, 0.22, 0.6, greyD, 0, 0.3, 0)); const dm = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 16), white); dm.position.y = 1.1; dome.add(dm); dome.position.set(SX - 1.0, g.userData.L5top, 1.2); g.add(dome);
  const dome2 = dome.clone(); dome2.position.set(SX - 1.0, g.userData.L5top, -1.2); g.add(dome2);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), glowMat(0xffffff, 3)); top.position.set(SX + 0.4, mt + 6.32, 0); g.add(top);
  const navR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), glowMat(0xff2a2a, 3)), navG = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), glowMat(0x2aff6a, 3));
  navR.position.set(SX + 1.4, base + 10.32, -(s.B + 1.6) / 2 + 0.2); navG.position.set(SX + 1.4, base + 10.32, (s.B + 1.6) / 2 - 0.2); g.add(navR, navG);
  for (const n of [navR, navG]) g.add(rb(0.3, 0.1, 0.3, 0.03, greyD, n.position.x, base + 10.22, n.position.z));
  // floodlight fixtures on the aft face of L3 (aimed at the flight deck)
  g.userData.floods = []; for (const sd of [1, -1]) { const fx = new THREE.Group(); fx.add(rb(0.5, 0.36, 0.4, 0.06, greyD)); const lens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), glowMat(0xffe8c0, 3)); lens.position.x = -0.26; lens.rotation.y = -Math.PI / 2; fx.add(lens);
    fx.position.set(SX + 0.6 - 4.3 - 0.25, base + 8.0, sd * 2.6); fx.rotation.z = 0.5; g.add(fx); g.userData.floods.push({ fx, lens, at: V(SX - 4.0, base + 8.0, sd * 2.6) }); }
  // portholes along the hull (flush discs on the skin)
  g.userData.ports = []; for (const sd of [1, -1]) for (let i = 0; i < 16; i++) { const u = 0.12 + i * 0.038; const y = 1.55; const k = 0.55 + 0.45 * y / s.dk(u); const [hz] = s.pt(u, k);
    const pz = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), glowMat(0xffd28a, 1.4)); pz.position.set(s.x(u, y), y, sd * (hz + 0.008)); pz.rotation.y = sd > 0 ? 0 : Math.PI; g.add(pz); g.userData.ports.push(pz); }
  g.userData.radar = radar; g.userData.spec = s; g.userData.searchAt = V(SX + 4.0, base + 10.4, (s.B + 1.6) / 2 - 0.4);
  g.add(rb(0.5, 0.4, 0.5, 0.08, greyD, g.userData.searchAt.x, base + 10.4, g.userData.searchAt.z));
  // helicopters parked on the spots: wheels exactly on the deck
  g.userData.helis = []; for (let i = 0; i < 4; i++) { const h = blackHawk(); const sc = 0.62; h.scale.setScalar(sc); h.position.set(FD.x0 + (220 + 450 * i) / 2048 * (FD.x1 - FD.x0), g.userData.deckTop - h.userData.floor * sc, 0); h.rotation.y = Math.PI; g.add(h); g.userData.helis.push(h); }
  return shadows(g);
}

/* ======================= cruise ship ======================= */
export function cruiseShip() {
  const g = new THREE.Group(); const s = hullSpec({ L: 74, B: 12.4, T: 2.4, D: 4.2, sheer: 3, bowStart: 0.68, flareStart: 0.76, rake: 2.4 });
  g.add(hullMesh(s, { cols: [0x14203a, 0x14203a, 0xf3f2ee], boot: [1.0, 1.0] }));
  const white = mat(0xd9d7d0, { roughness: 0.5, clearcoat: 0.15 }), navy = mat(0x14203a, { roughness: 0.4, clearcoat: 0.4 }), deckW = mat(0xb08a5a, { roughness: 0.7 });
  g.add(deckMesh(s, deckW, { lift: 0.002 }));
  // superstructure: 7 decks, each slab overhangs the wall below it; balconies in the walls
  const balc = (len, seed) => windowBand(len, 1.6, { cols: Math.round(len / 1.4), rows: 1, lit: 0.6, seed, frame: '#d6d4ce', warm: '#ffd9a0', k: 0.6, round: 0.02 });
  let y = s.dk(0.5); const decks = []; g.userData.decks = decks;
  for (let d = 0; d < 7; d++) { const len = 58 - d * 4.2 - (d > 4 ? 6 : 0), wid = s.B - 0.6 - d * 0.25, x = -3 - d * 1.2, h = 2.1;
    g.add(rb(len, h - 0.25, wid - 0.8, 0.1, white, x, y + (h - 0.25) / 2, 0));
    for (const sd of [1, -1]) { const b = balc(len - 1.2, d * 7 + (sd > 0 ? 1 : 2)); b.position.set(x, y + 0.95, sd * ((wid - 0.8) / 2 + 0.006)); b.rotation.y = sd > 0 ? 0 : Math.PI; g.add(b); }
    g.add(rb(len + 0.4, 0.25, wid, 0.06, white, x, y + h - 0.125, 0)); decks.push({ x, y, len, wid }); y += h; }
  g.userData.topY = y;
  // bridge front windows
  const bw = windowBand(s.B - 2, 1.0, { cols: 14, lit: 0.3, seed: 77, round: 0.03 }); bw.position.set(decks[4].x + decks[4].len / 2 + 0.006, decks[4].y + 0.95, 0); bw.rotation.y = Math.PI / 2; g.add(bw);
  // funnel (rounded, swept) on the top deck + band
  const fs = new THREE.Shape(); fs.moveTo(-2.2, 0); fs.lineTo(2.4, 0); fs.quadraticCurveTo(2.6, 3.6, 1.2, 5.2); fs.lineTo(-2.8, 5.2); fs.quadraticCurveTo(-2.6, 2.4, -2.2, 0);
  const fg = new THREE.ExtrudeGeometry(fs, { depth: 3.0, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.35, bevelSegments: 4, curveSegments: 16 });
  const fm = mat(0x14203a, { roughness: 0.4, clearcoat: 0.4 }); fm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLy = position.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLy;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat bnd = smoothstep(3.48,3.52,vLy) * (1.0 - smoothstep(4.18,4.22,vLy)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62,0.04,0.03), bnd);'); };
  const fun = new THREE.Mesh(fg, fm); fun.position.set(-20, y, -1.5); g.add(fun);
  // pool deck: two pools inset in the top deck + loungers
  for (const px of [-6, 4]) { g.add(rb(6, 0.12, 4, 0.1, mat(0xdfe6e8), px, y + 0.06, 0)); const w = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.4), new THREE.MeshPhysicalMaterial({ color: 0x2a9ad0, roughness: 0.05, clearcoat: 1, emissive: 0x0a4060, emissiveIntensity: 0.5 })); w.rotation.x = -Math.PI / 2; w.position.set(px, y + 0.125, 0); g.add(w); }
  // lifeboats: a row in davits along deck 1 on each side (resting on cradles)
  for (const sd of [1, -1]) for (let i = 0; i < 9; i++) { const x = -24 + i * 5.2, d0 = decks[1]; const lb = new THREE.Group(); const hh = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.6, 8, 16), mat(0xff7a1a, { roughness: 0.4, clearcoat: 0.5 })); hh.rotation.z = Math.PI / 2; hh.scale.set(1, 1, 0.8); lb.add(hh); lb.add(rb(2.4, 0.3, 0.8, 0.1, white, 0, 0.5, 0));
    const wz = (d0.wid - 0.8) / 2, bz = wz + 0.75; lb.position.set(x, d0.y + 0.62, sd * bz); g.add(lb); const dav = mat(0x9aa0a6, { metalness: 0.8, roughness: 0.3 });
    for (const dx of [-1.1, 1.1]) { g.add(rb(0.12, 0.12, 1.05, 0.04, dav, x + dx, d0.y + 1.55, sd * (wz + 0.52))); g.add(rb(0.14, 1.5, 0.14, 0.04, dav, x + dx, d0.y + 0.8, sd * (wz + 0.07)));
      const fall = cy(0.012, 0.012, 1.49 - 1.27, mat(0x333333), x + dx, d0.y + (1.49 + 1.27) / 2, sd * bz, 6); g.add(fall); } }
  // mast + Christmas light strings (catenaries anchored on bow, mast top, stern)
  const mastX = 14, mastH = 9; const mBase = decks[4].y; g.add(cy(0.15, 0.22, mastH, mat(0xe8e8e8, { roughness: 0.3, metalness: 0.4 }), mastX, mBase + mastH / 2, 0));
  const lights = []; const cols = [0xff3b3b, 0x3bff6a, 0xffd23b, 0x3b9bff]; const bow = s.edge(0.995, 1); bow.z = 0; bow.y += 0.3; const sternP = V(-36.5, s.dk(0.01) + 0.3, 0); const mtop = V(mastX, mBase + mastH, 0);
  for (const [a, b] of [[bow, mtop]]) for (let i = 1; i < 30; i++) { const k = i / 30; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * 1.6; const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), glowMat(cols[i % 4], 3)); m.position.copy(p); g.add(m); lights.push(m); }
  for (const [a, b] of [[bow, mtop]]) { const pts = []; for (let i = 0; i <= 30; i++) { const k = i / 30; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * 1.6; pts.push(p); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.02, 4), mat(0x222222))); }
  g.userData.lights = lights;
  // top-deck railing at the stern-quarter viewpoint (camera stands behind it)
  const ry = s.dk(0.5) + 2.1 * 7; g.userData.railY = ry;
  for (const sd of [1, -1]) g.add(railing([V(-3 - 6 * 1.2 - (58 - 6 * 4.2 - 6) / 2 + 0.3, ry, sd * (decks[6].wid / 2 - 0.15)), V(-3 - 6 * 1.2 + (58 - 6 * 4.2 - 6) / 2 - 0.3, ry, sd * (decks[6].wid / 2 - 0.15))], { h: 0.22, gap: 0.3 }));
  g.userData.spec = s;
  return shadows(g);
}

/* ======================= smartphone on a clamp tripod (filming) ======================= */
export function phoneRig() {
  const g = new THREE.Group(); const W = 0.072, H = 0.152, D = 0.008;
  const frame = mat(0x1b1d20, { roughness: 0.3, metalness: 0.8, clearcoat: 1 });
  const body = rb(W, H, D, 0.009, frame, 0, 0, 0, 4); g.add(body);
  const scrM = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.005, H - 0.005), scrM); scr.position.z = D / 2 + 0.0004; g.add(scr);
  const uiT = canvasTex(512, 1080, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, w, 120); c.fillRect(0, h - 190, w, 190);
    c.fillStyle = '#fff'; c.font = '600 34px "IBM Plex Mono"'; c.fillText('00:00:14', 190, 78); c.beginPath(); c.arc(160, 66, 12, 0, 7); c.fillStyle = '#ff3030'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h - 95, 52, 0, 7); c.stroke(); c.fillStyle = '#ff3030'; c.beginPath(); c.roundRect(w / 2 - 24, h - 119, 48, 48, 8); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; for (const k of [1, 2]) { c.beginPath(); c.moveTo(w * k / 3, 120); c.lineTo(w * k / 3, h - 190); c.stroke(); c.beginPath(); c.moveTo(0, 120 + (h - 310) * k / 3); c.lineTo(w, 120 + (h - 310) * k / 3); c.stroke(); }
    c.fillStyle = '#ffd23a'; c.font = '700 30px "IBM Plex Mono"'; c.fillText('2×', w / 2 - 18, h - 220); });
  const ui = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.005, H - 0.005), new THREE.MeshBasicMaterial({ map: uiT, transparent: true, toneMapped: false, depthWrite: false })); ui.position.z = D / 2 + 0.0008; g.add(ui);
  // camera bump on the back
  g.add(rb(0.03, 0.03, 0.002, 0.006, frame, -0.016, 0.054, -D / 2 - 0.001));
  // clamp holding the phone sides + ball head + tripod legs resting on the rail
  const clampM = mat(0x2a2c2f, { roughness: 0.6 });
  g.add(rb(0.09, 0.012, 0.014, 0.004, clampM, 0, -0.02, -D / 2 - 0.007)); for (const sx of [-1, 1]) g.add(rb(0.008, 0.02, 0.016, 0.003, clampM, sx * (W / 2 + 0.004), -0.02, -0.004));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.009, 16, 12), clampM); head.position.set(0, -0.032, -D / 2 - 0.012); g.add(head);
  const legs = new THREE.Group(); legs.position.set(0, -0.04, -D / 2 - 0.012); g.add(legs);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + Math.PI / 6; const L = 0.06; const leg = cy(0.0025, 0.002, L, clampM, Math.cos(a) * 0.012, -L / 2 * 0.95, Math.sin(a) * 0.012, 6); leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); legs.add(leg); }
  g.userData = { screen: scrM, H, legLen: 0.06 * 0.95 + 0.04 };
  return g;
}

/* ======================= cars (side profile extruded across the width; wheels sit inside real arches) ======================= */
function profileShape(pts) { const s = new THREE.Shape(); pts.forEach((p, i) => { if (p.arc) s.absarc(p.arc[0], p.arc[1], p.arc[2], 0, Math.PI, false); else i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]); }); s.closePath(); return s; }
function extrudeX(shape, width, m, bevel = 0.05) { const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 20 }); g.translate(0, 0, -(width - bevel * 2) / 2); return new THREE.Mesh(g, m); }
const glassCar = () => new THREE.MeshPhysicalMaterial({ color: 0x0a0f14, roughness: 0.14, metalness: 0.1, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 0.55 });
export function carWheel(R = 0.37, W = 0.24, { rim = 0xb8bcc0, spokes = 5 } = {}) {
  // tyre (rounded torus) + rim barrel + spokes that run hub -> rim lip only + brake disc and caliper behind; outer face at +z
  const w = new THREE.Group(); const tw = W * 0.42, rr = R * 0.62;
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(R - tw, tw, 16, 40), mat(0x161616, { roughness: 0.9 })); tyre.scale.z = W / (2 * tw); w.add(tyre);
  const side = new THREE.Mesh(new THREE.RingGeometry(rr, R - tw * 0.9, 40), mat(0x111111, { roughness: 0.85 })); side.position.z = W * 0.44; w.add(side);
  const rimM = mat(rim, { metalness: 0.85, roughness: 0.28 }), darkM = mat(0x1c1d1f, { metalness: 0.5, roughness: 0.55 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, W * 0.86, 36, 1, true), mat(0x55585c, { metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide })); barrel.rotation.x = Math.PI / 2; w.add(barrel);
  const back = new THREE.Mesh(new THREE.CircleGeometry(rr, 36), darkM); back.position.z = -W * 0.1; w.add(back);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.78, rr * 0.78, 0.025, 32), mat(0x8a8c90, { metalness: 0.9, roughness: 0.35 })); disc.rotation.x = Math.PI / 2; disc.position.z = W * 0.08; w.add(disc);
  const cal = rb(rr * 0.42, rr * 0.3, 0.07, 0.02, mat(0x2a2c30, { roughness: 0.5 }), 0, rr * 0.58, W * 0.1); w.add(cal);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.016, 8, 40), rimM); lip.position.z = W * 0.4; w.add(lip);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.24, rr * 0.27, 0.05, 20), rimM); hub.rotation.x = Math.PI / 2; hub.position.z = W * 0.38; w.add(hub);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(rr * 0.12, 16), darkM); cap.position.z = W * 0.38 + 0.026; w.add(cap);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.6; const n = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 8), darkM); n.rotation.x = Math.PI / 2; n.position.set(Math.cos(a) * rr * 0.16, Math.sin(a) * rr * 0.16, W * 0.38 + 0.03); w.add(n); }
  if (spokes) { const L = rr * 0.76, sg = new THREE.BoxGeometry(L, 1, 1); sg.translate(L / 2, 0, 0);
    // taper: narrow at the rim, wide at the hub, and slope back toward the rim (concave face)
    const p = sg.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k) / L; p.setY(k, p.getY(k) * mix(rr * 0.2, rr * 0.11, x)); p.setZ(k, p.getZ(k) * 0.03 - x * 0.03); } sg.computeVertexNormals();
    for (let i = 0; i < spokes; i++) { const sp = new THREE.Mesh(sg, rimM); const a = i / spokes * Math.PI * 2 + Math.PI / 2; sp.rotation.z = a; sp.position.set(Math.cos(a) * rr * 0.2, Math.sin(a) * rr * 0.2, W * 0.37); w.add(sp); } }
  return w;
}
/* dark wheel-well liner: half cylinder inside an arch (centre x, radius r, axle height y0, half-width hw) so the arch is never see-through */
export function wheelWell(x, y0, r, hw, m = mat(0x0b0b0c, { roughness: 0.95, side: THREE.DoubleSide })) {
  const g = new THREE.CylinderGeometry(r, r, hw * 2, 28, 1, true, Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); const mm = new THREE.Mesh(g, m); mm.position.set(x, y0, 0); return mm;
}
/* modern SUV: 5.1 m long, 2.0 m wide; wheels touch y = 0; front = +x */
export function suv({ color = 0x0f1012, plate = 'CD 1234' } = {}) {
  const g = new THREE.Group(); const paint = mat(color, { roughness: 0.28, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08 }); const trim = mat(0x18191b, { roughness: 0.55 }), chrome = mat(0xc8ccd0, { metalness: 1, roughness: 0.15 });
  const R = 0.38, fx = 1.58, rx = -1.48, ar = R + 0.07;
  const lower = profileShape([[-2.5, 0.42], [-2.55, 0.92], [-2.45, 1.16], [1.5, 1.14], [2.38, 1.02], [2.56, 0.82], [2.52, 0.42], [fx + ar, 0.42], { arc: [fx, R, ar] }, [rx + ar, 0.42], { arc: [rx, R, ar] }]);
  g.add(extrudeX(lower, 2.0, paint, 0.07));
  const gh = profileShape([[-2.42, 1.12], [-2.28, 1.76], [-2.05, 1.82], [0.45, 1.82], [0.7, 1.76], [1.52, 1.12]]); const cab = extrudeX(gh, 1.74, paint, 0.06); g.add(cab);
  // windows: one panel per side split by B and C pillars (thin dark strips on top of the glass); windshield + rear glass on the sloped faces
  const sideWin = profileShape([[-2.2, 1.2], [-2.1, 1.7], [0.55, 1.7], [1.3, 1.2]]);
  for (const sd of [1, -1]) { const wm = new THREE.Mesh(new THREE.ShapeGeometry(sideWin), glassCar()); wm.position.z = sd * (0.87 + 0.007); if (sd < 0) wm.rotation.y = Math.PI, wm.scale.x = -1; g.add(wm);
    for (const px of [-0.95, 0.15]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.52), trim); p.position.set(px, 1.45, sd * (0.87 + 0.011)); if (sd < 0) p.rotation.y = Math.PI; g.add(p); }
    const mir = rb(0.22, 0.14, 0.2, 0.05, paint, 1.2, 1.22, sd * 1.06); g.add(mir); g.add(rb(0.06, 0.05, 0.08, 0.02, trim, 1.22, 1.2, sd * 0.985));
    for (const hx of [-0.6, 0.55]) g.add(rb(0.24, 0.04, 0.03, 0.012, chrome, hx, 1.06, sd * 1.012));
    g.add(rb(fx - rx - 2 * ar - 0.06, 0.12, 0.03, 0.02, trim, (fx + rx) / 2, 0.52, sd * 1.008)); }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.62, Math.hypot(0.82, 0.64) * 0.92), glassCar()); ws.position.set(1.12 + 0.045, 1.43 + 0.057, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-Math.atan2(0.82, 0.64)); g.add(ws);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.5), glassCar()); rw.position.set(-2.414, 1.475, 0); rw.rotation.set(0, -Math.PI / 2, 0); rw.rotateX(-0.21); g.add(rw);
  // front: grille, headlights, bumper; rear: tail lights, plate
  g.add(rb(0.05, 0.32, 1.1, 0.03, trim, 2.565, 0.74, 0)); for (let i = 0; i < 4; i++) g.add(rb(0.02, 0.025, 1.04, 0.01, chrome, 2.585, 0.62 + i * 0.08, 0));
  for (const sd of [1, -1]) { const hl = rb(0.06, 0.12, 0.36, 0.04, glowMat(0xf2efe6, 1.3), 2.47, 0.96, sd * 0.68); hl.rotation.z = -0.5; g.add(hl);
    g.add(rb(0.06, 0.2, 0.12, 0.03, glowMat(0xff2018, 1.0), -2.55, 1.0, sd * 0.88)); }
  g.add(rb(0.12, 0.2, 2.0, 0.06, trim, 2.56, 0.5, 0)); g.add(rb(0.12, 0.2, 2.0, 0.06, trim, -2.56, 0.5, 0));
  const pt = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#222'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = '#1a1a1a'; c.font = '700 40px "IBM Plex Mono"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(plate, w / 2, h / 2 + 2); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.13), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.5 })); pl.position.set(-2.585, 0.74, 0); pl.rotation.y = -Math.PI / 2; g.add(pl);
  for (const x of [fx, rx]) g.add(wheelWell(x, R, ar - 0.01, 0.98));
  const wheels = []; for (const x of [fx, rx]) for (const sd of [1, -1]) { const w = carWheel(R, 0.25); w.position.set(x, R, sd * 0.84); if (sd < 0) w.rotation.y = Math.PI; g.add(w); wheels.push(w); }
  g.userData = { wheels, R, len: 5.1 };
  return shadows(g);
}
/* 1950s sedan (Havana classic): long hood, fins, chrome; wheels touch y = 0 */
export function classicCar({ color = 0x2f6f9a, roof = 0xcfc8b8 } = {}) {
  const g = new THREE.Group(); const paint = mat(color, { roughness: 0.3, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }), roofM = mat(roof, { roughness: 0.35, clearcoat: 1 }), chrome = mat(0xd0d4d8, { metalness: 1, roughness: 0.12 }), trim = mat(0x1a1a1a, { roughness: 0.6 });
  const R = 0.36, fx = 1.62, rx = -1.55, ar = R + 0.06;
  const lower = profileShape([[-2.75, 0.4], [-2.8, 0.82], [-2.7, 1.02], [-1.9, 1.06], [2.5, 1.0], [2.72, 0.86], [2.74, 0.4], [fx + ar, 0.4], { arc: [fx, R, ar] }, [rx + ar, 0.4], { arc: [rx, R, ar] }]);
  g.add(extrudeX(lower, 1.98, paint, 0.08));
  for (const sd of [1, -1]) { const fin = profileShape([[-2.78, 0.98], [-2.6, 1.22], [-1.6, 1.04]]); const f = extrudeX(fin, 0.12, paint, 0.03); f.position.z = sd * 0.86; g.add(f); g.add(rb(0.05, 0.12, 0.1, 0.03, glowMat(0xff2018, 1.0), -2.79, 1.0, sd * 0.86)); }
  const gh = profileShape([[-1.5, 1.04], [-1.2, 1.56], [0.55, 1.58], [1.05, 1.04]]); g.add(extrudeX(gh, 1.62, roofM, 0.07));
  const sideWin = profileShape([[-1.3, 1.1], [-1.1, 1.5], [0.5, 1.52], [0.92, 1.1]]);
  for (const sd of [1, -1]) { const wm = new THREE.Mesh(new THREE.ShapeGeometry(sideWin), glassCar()); wm.position.z = sd * (0.81 + 0.006); if (sd < 0) wm.rotation.y = Math.PI, wm.scale.x = -1; g.add(wm);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.42), roofM); p.position.set(-0.3, 1.3, sd * (0.81 + 0.01)); if (sd < 0) p.rotation.y = Math.PI; g.add(p);
    g.add(rb(4.6, 0.04, 0.03, 0.015, chrome, 0, 0.78, sd * 1.0)); }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.5, Math.hypot(0.5, 0.54)), glassCar()); ws.position.set(0.808 + 0.059, 1.30 + 0.055, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-Math.atan2(0.5, 0.54)); g.add(ws);
  g.add(rb(0.16, 0.18, 2.06, 0.07, chrome, 2.76, 0.5, 0)); g.add(rb(0.16, 0.18, 2.06, 0.07, chrome, -2.82, 0.5, 0));
  g.add(rb(0.04, 0.22, 1.3, 0.03, chrome, 2.755, 0.74, 0));
  for (const sd of [1, -1]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), glowMat(0xfff2d0, 1.2)); hl.position.set(2.745, 0.86, sd * 0.72); hl.rotation.y = Math.PI / 2; g.add(hl); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 24), chrome); ring.position.copy(hl.position); ring.rotation.y = Math.PI / 2; g.add(ring); }
  for (const x of [fx, rx]) g.add(wheelWell(x, R, ar - 0.01, 0.95));
  const wheels = []; for (const x of [fx, rx]) for (const sd of [1, -1]) { const w = carWheel(R, 0.23, { rim: 0xe8e8e8, spokes: 0 }); const ww = new THREE.Mesh(new THREE.RingGeometry(R * 0.5, R * 0.75, 24), mat(0xece8de, { roughness: 0.5 })); ww.position.z = 0.118; w.add(ww); w.position.set(x, R, sd * 0.83); if (sd < 0) w.rotation.y = Math.PI; g.add(w); wheels.push(w); }
  g.userData = { wheels, R, len: 5.6 };
  return shadows(g);
}

/* ======================= narrow-body airliner (≈38 m), gear resting on y = 0, nose = +x ======================= */
export function airliner({ livery = 0x1f4f8a, name = '' } = {}) {
  const g = new THREE.Group(); const white = mat(0xd8dadc, { roughness: 0.35, metalness: 0.2, clearcoat: 0.6 }), belly = mat(0xa9adb2, { roughness: 0.4, metalness: 0.3 }), liv = mat(livery, { roughness: 0.35, clearcoat: 0.6 }), dark = mat(0x1d1f22, { roughness: 0.5, metalness: 0.4 }), chrome = mat(0xc0c4c8, { metalness: 0.95, roughness: 0.2 });
  const L = 38, Rf = 1.9, cyY = 3.75; // fuselage axis height: belly at cyY - Rf = 1.85
  const rr = u => u > 0.86 ? Rf * Math.pow(Math.max(0, 1 - (u - 0.86) / 0.14), 0.5) * 0.98 + 0.03 : (u < 0.2 ? Rf * (0.35 + 0.65 * Math.pow(u / 0.2, 0.45)) : Rf);
  const yo = u => u < 0.2 ? Rf * 0.62 * Math.pow(1 - u / 0.2, 1.6) : 0;
  const fus = loftGeo(90, 40, (u, v) => { const th = v * Math.PI * 2, r = rr(u); return V(mix(-L / 2, L / 2, u), cyY + yo(u) + Math.sin(th) * r * 1.03, Math.cos(th) * r); }, { closed: true, capStart: true, capEnd: true });
  { const p = fus.attributes.position, c = []; const W = new THREE.Color(0xd8dadc), Lc = new THREE.Color(livery), Bc = new THREE.Color(0xa9adb2); for (let i = 0; i < p.count; i++) { const y = p.getY(i) - cyY, x = p.getX(i); const col = y < -0.55 ? Bc : (y < -0.25 && x > -L / 2 + 6 && x < L / 2 - 5.5 ? Lc : W); c.push(col.r, col.g, col.b); } fus.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
  g.add(new THREE.Mesh(fus, mat(0xffffff, { vertexColors: true, roughness: 0.35, metalness: 0.2, clearcoat: 0.6 })));
  // cabin windows and doors (flush on the skin)
  const winT = canvasTex(2048, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 52; i++) { const x = 40 + i * 37.5; c.fillStyle = '#1a2028'; c.beginPath(); c.roundRect(x, 18, 16, 26, 7); c.fill(); } c.strokeStyle = '#8a8e94'; c.lineWidth = 3; c.strokeRect(6, 6, 28, 54); c.strokeRect(w - 34, 6, 28, 54); });
  for (const sd of [1, -1]) { const wp = new THREE.Mesh(new THREE.PlaneGeometry(26, 0.8), new THREE.MeshStandardMaterial({ map: winT, transparent: true, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); wp.position.set(-0.5, cyY + 0.42, sd * (Rf + 0.012)); if (sd < 0) wp.rotation.y = Math.PI; g.add(wp); }
  // forward passenger doors (both sides): panel flush on the skin, sill at cabin floor height; g.userData.door = sill centre (+z side)
  for (const sd of [1, -1]) { const seam = rb(0.98, 1.91, 0.02, 0.14, mat(0x2a2c30, { roughness: 0.6 }), 12.25, cyY - 0.65 + 0.925, sd * (Rf + 0.004)); g.add(seam); const dp = rb(0.92, 1.85, 0.03, 0.12, mat(0xc4c6c8, { roughness: 0.4, clearcoat: 0.6 }), 12.25, cyY - 0.65 + 0.925, sd * (Rf + 0.012)); g.add(dp); const hd = rb(0.16, 0.04, 0.03, 0.01, mat(0x6a6e72, { metalness: 0.7 }), 12.55, cyY + 0.25, sd * (Rf + 0.03)); g.add(hd); const sl = rb(1.0, 0.04, 0.03, 0.01, mat(0x8a8e94, { metalness: 0.7, roughness: 0.3 }), 12.25, cyY - 0.65, sd * (Rf + 0.02)); g.add(sl); }
  g.userData.door = V(12.25, cyY - 0.65, Rf);
  // cockpit windows
  for (const sd of [1, -1]) { const cg = loftGeo(8, 6, (u, v) => { const uu = mix(0.895, 0.935, u), th = mix(0.5, 0.78, v), r = rr(uu) + 0.012; return V(mix(-L / 2, L / 2, uu), cyY + yo(uu) + Math.sin(th) * r * 1.03, sd * Math.cos(th) * r); });
    const cw = new THREE.Mesh(cg, mat(0x10151b, { roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide })); g.add(cw); }
  // wings (swept, dihedral) attached at the lower fuselage, with engines on pylons
  const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.lineTo(-4.2, 0); wing.lineTo(-9.0, 15.5); wing.lineTo(-7.6, 15.5); wing.lineTo(1.6, 1.2); wing.lineTo(0, 0);
  for (const sd of [1, -1]) { const wg = new THREE.ExtrudeGeometry(wing, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }); const wm = new THREE.Mesh(wg, white); wm.rotation.x = sd * Math.PI / 2; wm.rotation.z = 0; wm.position.set(2.0, cyY - 1.15, sd * 0.2); const piv = new THREE.Group(); piv.add(wm); piv.rotation.x = -sd * 0.07; g.add(piv);
    const wl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.12), liv); wl.position.set(-7.0 + 2.0 + 0.3, cyY - 1.15 + 0.7 + 15.5 * Math.sin(0.07), sd * 15.55); wl.rotation.z = -0.2; g.add(wl);
    // engine: wing lower surface at span s=5 is ~ y = cyY-1.15-0.16+5*sin(0.07)
    const ez = sd * 5.2, ex = 2.0 + 1.6 - 5.2 * 0.31 + 1.6, wy = cyY - 1.15 - 0.2 + 5.2 * Math.sin(0.07);
    const nac = loftGeo(24, 24, (u, v) => { const th = v * Math.PI * 2; const r = u < 0.1 ? mix(0.78, 0.86, u / 0.1) : (u > 0.75 ? mix(0.86, 0.45, (u - 0.75) / 0.25) : 0.86); return V(mix(1.9, -1.9, u), Math.sin(th) * r, Math.cos(th) * r); }, { closed: true, capEnd: true });
    const eg = new THREE.Group(); eg.add(new THREE.Mesh(nac, white)); const intake = new THREE.Mesh(new THREE.CircleGeometry(0.76, 28), dark); intake.position.x = 1.88; intake.rotation.y = Math.PI / 2; eg.add(intake);
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 16), chrome); spin.rotation.z = -Math.PI / 2; spin.position.x = 1.9; eg.add(spin);
    const ecy = wy - 0.5 - 0.86; eg.position.set(ex, ecy, ez); g.add(eg);
    g.add(rb(2.2, wy - (ecy + 0.8) + 0.12, 0.25, 0.08, white, ex - 0.4, (wy + ecy + 0.8) / 2, ez)); }
  // tail: fin + stabilisers
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(5.6, 0); fin.lineTo(2.2, 7.0); fin.lineTo(0.6, 7.0); fin.lineTo(-1.0, 0.6); fin.lineTo(0, 0);
  const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(fin, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }), liv); fm.position.set(-L / 2 + 0.6, cyY + 1.1, -0.15); g.add(fm);
  const stab = new THREE.Shape(); stab.moveTo(0, 0); stab.lineTo(3.4, 0); stab.lineTo(0.9, 6.0); stab.lineTo(-0.3, 6.0); stab.lineTo(0, 0);
  for (const sd of [1, -1]) { const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(stab, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }), white); sm.rotation.x = sd * Math.PI / 2; sm.position.set(-L / 2 + 1.4, cyY + 0.6, sd * 0.1); g.add(sm); }
  if (name) { const nt = canvasTex(1024, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#' + livery.toString(16).padStart(6, '0'); c.font = '800 96px "Barlow Condensed"'; c.textBaseline = 'middle'; c.fillText(name, 10, h / 2); });
    for (const sd of [1, -1]) { const np = new THREE.Mesh(new THREE.PlaneGeometry(8, 1), new THREE.MeshStandardMaterial({ map: nt, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false })); np.position.set(4, cyY + 1.05, sd * (Rf * 0.93 + 0.02)); if (sd < 0) np.rotation.y = Math.PI; g.add(np); } }
  // landing gear: nose leg from the fuselage belly to the nose wheels; mains from the wing root to twin wheels. All wheels touch y = 0.
  const link = (a, b, r, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 12), m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return c; };
  const tyre = (Rw, W) => { const w = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(Rw - W * 0.45, W * 0.45, 12, 28), mat(0x141414, { roughness: 0.9 })); w.add(t); const h = new THREE.Mesh(new THREE.CylinderGeometry(Rw * 0.52, Rw * 0.52, W * 0.85, 20), mat(0x9aa0a6, { metalness: 0.7, roughness: 0.35 })); h.rotation.x = Math.PI / 2; w.add(h); return w; };
  { const nx = L / 2 - 5.2, Rw = 0.36; const top = V(nx, cyY - rr(0.85) * 1.03 + 0.35, 0); const ax = V(nx, Rw, 0); g.add(link(top, ax, 0.09, chrome)); g.add(link(V(nx, Rw, -0.3), V(nx, Rw, 0.3), 0.05, chrome)); for (const sd of [1, -1]) { const w = tyre(Rw, 0.22); w.position.set(nx, Rw, sd * 0.2); g.add(w); }
    g.add(rb(0.5, 0.3, 0.3, 0.06, dark, nx, top.y + 0.02, 0)); }
  for (const sd of [1, -1]) { const mx = -0.8, mz = sd * 2.9, Rw = 0.56; const top = V(mx, cyY - 1.15 - 0.15 + 2.9 * Math.sin(0.07), mz); const ax = V(mx, Rw, mz);
    g.add(link(top, ax, 0.14, chrome)); g.add(link(V(mx, Rw, mz - 0.45), V(mx, Rw, mz + 0.45), 0.07, chrome)); for (const f of [1, -1]) { const w = tyre(Rw, 0.36); w.position.set(mx, Rw, mz + f * 0.27); g.add(w); }
    g.add(link(V(mx, top.y - 0.1, mz), V(mx, top.y - 0.25, sd * 1.2), 0.06, dark)); }
  // beacon + nav lights mounted on skin / wing tips
  const bea = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), glowMat(0xff2a1a, 2)); bea.position.set(0, cyY + Rf * 1.03 - 0.02, 0); g.add(bea);
  g.userData = { beacon: bea, len: L, cyY, door: V(12.25, cyY - 0.65, Rf) };
  return shadows(g);
}

/* ======================= press lectern with microphones ======================= */
export function lectern({ wood = 0x5a3a24, seal = null } = {}) {
  const g = new THREE.Group(); const wm = mat(wood, { roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 }), dark = mat(0x161616, { roughness: 0.5, metalness: 0.4 });
  const prof = new THREE.Shape(); prof.moveTo(-0.3, 0); prof.lineTo(0.3, 0); prof.lineTo(0.34, 1.12); prof.lineTo(0.42, 1.2); prof.lineTo(-0.3, 1.26); prof.lineTo(-0.36, 1.18); prof.lineTo(-0.3, 0);
  g.add(extrudeX(prof, 0.85, wm, 0.03)); g.rotation.y = 0;
  g.add(rb(0.7, 0.06, 1.0, 0.02, wm, 0, 0.03, 0));               // base plinth on the floor
  if (seal) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshStandardMaterial({ map: seal, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 })); s.position.set(0.327, 0.78, 0); s.rotation.y = Math.PI / 2; s.rotation.x = 0; s.rotateX(-0.036); g.add(s); }
  // two gooseneck mics clamped on the top edge
  const top = V(0.3, 1.235, 0);
  for (const sd of [1, -1]) { const base = top.clone().add(V(0.02, 0.01, sd * 0.1)); g.add(rb(0.06, 0.03, 0.05, 0.01, dark, base.x, base.y + 0.005, base.z));
    const pts = [base.clone().add(V(0, 0.02, 0)), base.clone().add(V(0.02, 0.16, 0)), base.clone().add(V(0.1, 0.27, -sd * 0.02)), base.clone().add(V(0.2, 0.3, -sd * 0.03))];
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.007, 8), dark); g.add(tube);
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.05, 6, 12), dark); head.position.copy(pts[3]).add(V(0.025, 0.004, 0)); head.rotation.z = Math.PI / 2 - 0.2; g.add(head);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), glowMat(0xff3020, 1.2)); tip.position.copy(base).add(V(0.03, 0.03, 0)); g.add(tip); }
  g.userData = { top: 1.26 };
  return shadows(g);
}

/* ================= people: jointed figure (front = +z, feet on y = 0). Every limb is a tapered tube between two joint
   spheres of the same radius, so elbows/knees/shoulders read as real joints. pose: 'stand' | 'sit' (seat top at seatH) | 'walk' */
const limb = (a, b, r1, r2, m, seg = 12) => { const g = new THREE.Group(); const d = b.clone().sub(a), L = d.length();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, L, seg), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c);
  const j1 = new THREE.Mesh(new THREE.SphereGeometry(r1, seg, 8), m); j1.position.copy(a); g.add(j1); const j2 = new THREE.Mesh(new THREE.SphereGeometry(r2, seg, 8), m); j2.position.copy(b); g.add(j2); return g; };
const SKIN = [0xe0b896, 0xc8956c, 0xa8744e, 0x7a5236, 0xf0ccaa], HAIR = [0x1a1410, 0x3a2618, 0x6a4a2a, 0x8a8a88, 0x2a1a12, 0xb89060];
let _ht; const hairTex = () => _ht || (_ht = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { const r = k => { const x = Math.sin(i * 12.9 + k * 78.2) * 43758.5453; return x - Math.floor(x); }; const v = Math.round(60 + r(1) * 150); g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1 + r(2) * 1.6; const x = r(3) * 256, y = r(4) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r(5) - 0.5) * 14, y + 24, x + (r(6) - 0.5) * 18, y + 50 + r(7) * 30); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })());
export function human({ outfit = 'suit', top = 0x22262e, legs = null, skin = null, hair = null, style = null, h = 1.76, pose = 'stand', seatH = 0.5, seed = 1, female = null, tie = 0x7a2028, cap = null, hands = 'lap', tableY = 0.76, gait = null, boot = null, raise = 0 } = {}) {
  const r = k => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const fem = female ?? r(1) < 0.4; skin = skin ?? SKIN[Math.floor(r(2) * SKIN.length)]; hair = hair ?? HAIR[Math.floor(r(3) * HAIR.length)]; style = style ?? (fem ? (r(4) < 0.6 ? 'long' : 'bun') : (r(4) < 0.18 ? 'bald' : 'short'));
  legs = legs ?? (outfit === 'suit' ? top : [0x2a3040, 0x3a3a3a, 0x5a4a3a, 0x22242a][Math.floor(r(5) * 4)]);
  const g = new THREE.Group(); const S = h / 1.76;
  const topM = mat(top, { roughness: 0.75, sheen: 0.4, sheenRoughness: 0.8 }), legM = mat(legs, { roughness: 0.8 }), skM = mat(skin, { roughness: 0.55, sheen: 0.3 }), hairM = mat(hair, { roughness: 0.95, bumpMap: hairTex(), bumpScale: 1.6, sheen: 0.25, sheenRoughness: 0.6 }), shoeM = mat(0x121212, { roughness: 0.35, clearcoat: 0.6 });
  const sit = pose === 'sit', walk = pose === 'walk', sw = walk ? 0.35 : 0;
  const gt = walk && gait != null; const hipY = sit ? seatH + 0.088 : (gt ? 0.895 : 0.93), hipZ = 0;
  // pelvis + torso: lathe profile, elliptical section (wider than deep)
  const prof = [[0.0, -0.06], [0.15, -0.05], [0.165, 0.04], [0.15, 0.2], [0.168, 0.34], fem ? [0.17, 0.42] : [0.185, 0.44], fem ? [0.165, 0.5] : [0.19, 0.52], [0.13, 0.57], [0.06, 0.6], [0.0, 0.605]].map(([x, y]) => new THREE.Vector2(x, y));
  const tg = new THREE.LatheGeometry(prof, 28); tg.scale(1, 1, 0.62); const torso = new THREE.Mesh(tg, topM); torso.position.set(0, hipY, hipZ); g.add(torso);
  const chestY = hipY + 0.5, shY = hipY + 0.5, shX = fem ? 0.165 : 0.19;
  // shirt V + tie (suit) / collar (casual), lying on the torso front
  if (outfit === 'suit') { const v = new THREE.Mesh(new THREE.CircleGeometry(0.07, 3), mat(0xc8c8c4, { roughness: 0.8 })); v.rotation.z = -Math.PI / 2; v.scale.set(1.5, 1, 1); v.position.set(0, chestY - 0.02, 0.112); v.rotation.x = -0.18; g.add(v);
    if (!fem) { const t = new THREE.Mesh(new THREE.CircleGeometry(0.02, 4), mat(tie, { roughness: 0.5 })); t.scale.set(1, 4.2, 1); t.position.set(0, chestY - 0.08, 0.118); t.rotation.x = -0.16; g.add(t); }
    for (let k = 0; k < 2; k++) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.008, 10), mat(0x0a0a0a)); b.position.set(0.03, hipY + 0.22 + k * 0.09, 0.1); g.add(b); } }
  // neck + head (skull, jaw, nose, ears, eyes, brows) + hair
  const neck = cy(0.056, 0.064, 0.12, skM, 0, hipY + 0.62, 0.0, 14); g.add(neck);
  const head = new THREE.Group(); head.position.set(0, hipY + 0.755, 0.012); g.add(head);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), skM); sk.scale.set(0.92, 1.12, 1.0); head.add(sk);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), skM); jaw.scale.set(1.0, 0.85, 0.95); jaw.position.set(0, -0.045, 0.012); head.add(jaw);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 8), skM); nose.rotation.x = Math.PI / 2 + 0.5; nose.position.set(0, -0.005, 0.1); head.add(nose);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), skM); e.scale.set(0.45, 1, 0.8); e.position.set(s * 0.092, 0.0, 0.0); head.add(e);
    const eg = new THREE.Group(); eg.position.set(s * 0.034, 0.016, 0.0835); eg.rotation.y = s * 0.3; const sc = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 16, 12), mat(0xb8b2a8, { roughness: 0.4 })); sc.scale.set(1.2, 0.78, 0.6); eg.add(sc);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.0068, 14, 10), mat(0x1c120c, { roughness: 0.25 })); ir.scale.set(1, 1, 0.5); ir.position.set(-s * 0.002, 0, 0.0062); eg.add(ir); const ld = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.36), skM); ld.scale.set(1.22, 0.84, 0.72); ld.rotation.x = 0.0; eg.add(ld); head.add(eg);
    const br = rb(0.034, 0.007, 0.01, 0.003, hairM, s * 0.035, 0.042, 0.091); br.rotation.z = -s * 0.1; head.add(br); }
  const mouth = rb(0.03, 0.005, 0.006, 0.002, mat(0x7a4a40), 0, -0.05, 0.09); head.add(mouth);
  if (style !== 'bald') { const hc = new THREE.Mesh(new THREE.SphereGeometry(0.106, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM); hc.scale.set(0.95, 1.15, 1.04); hc.rotation.x = -0.35; hc.position.set(0, 0.012, -0.008); head.add(hc);
    if (style === 'long') { const bk = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.14, 6, 14), hairM); bk.scale.set(1.15, 1, 0.55); bk.position.set(0, -0.07, -0.055); head.add(bk); }
    if (style === 'bun') { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), hairM); bn.position.set(0, 0.06, -0.1); head.add(bn); } }
  else { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 24, Math.PI * 1.1), hairM); ring.rotation.set(Math.PI / 2, 0, Math.PI * 0.95); ring.position.set(0, -0.005, -0.01); head.add(ring); }
  if (cap) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.112, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(cap, { roughness: 0.7 })); c.position.y = 0.035; head.add(c); const vz = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.01, 20, 1, false, -0.9, 1.8), mat(0x111111)); vz.position.set(0, 0.04, 0.03); head.add(vz); }
  // arms: shoulder -> elbow -> wrist, hand
  for (const s of [-1, 1]) { const sh = V(s * shX, shY, 0); const ph = gt ? -s * 0.36 * Math.cos(gait * Math.PI * 2) : (walk ? -s * sw : 0);
    const lap = hands === 'lap'; const up = !sit && ((raise === 1 && s > 0) || raise === 2); const el = up ? V(s * (shX + 0.11), shY + 0.13, 0.12) : sit ? (lap ? V(s * (shX + 0.03), shY - 0.28, 0.05) : V(s * (shX + 0.05), shY - 0.27, 0.12)) : V(s * (shX + 0.035), shY - 0.29, Math.sin(ph) * 0.12);
    const wr = up ? V(s * (shX + 0.07), shY + 0.4, 0.17) : sit ? (lap ? V(s * 0.11, hipY + 0.13, 0.3) : V(s * (shX - 0.02), tableY + 0.045, 0.38)) : V(s * (shX + 0.045), shY - 0.55, Math.sin(ph) * 0.24 + 0.04);
    g.add(limb(sh, el, 0.064, 0.05, topM)); g.add(limb(el, wr, 0.05, 0.038, topM));
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.015, 12), mat(0xeeeeea)); cuff.position.copy(wr); cuff.quaternion.setFromUnitVectors(V(0, 1, 0), wr.clone().sub(el).normalize()); if (outfit === 'suit') g.add(cuff);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), skM); hd.scale.set(0.55, 1.25, 0.95); const dir = wr.clone().sub(el).normalize(); hd.position.copy(wr).addScaledVector(dir, 0.055); hd.quaternion.setFromUnitVectors(V(0, 1, 0), dir.negate()); g.add(hd);
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), skM); th.position.copy(hd.position).add(V(-s * 0.01, 0.01, 0.025)); th.rotation.x = 0.6; g.add(th); }
  // legs: hip -> knee -> ankle, shoe
  for (const s of [-1, 1]) { const hp = V(s * 0.09, hipY, hipZ); const ph = walk ? s * sw : 0;
    const kn = sit ? V(s * 0.1, seatH + 0.06, 0.44) : V(s * 0.095, 0.5, Math.sin(ph) * 0.18 + 0.01);
    const an = sit ? V(s * 0.1, 0.09, 0.5) : V(s * 0.095, 0.09, Math.sin(ph) * 0.3 - (walk && ph < 0 ? 0.05 : 0));
    if (gt) { const q = ((gait + (s > 0 ? 0 : 0.5)) % 1 + 1) % 1, A = 0.25; if (q < 0.6) { const u = q / 0.6; an.set(s * 0.095, 0.09 + 0.05 * Math.pow(Math.max(0, (u - 0.7) / 0.3), 2), A - 2 * A * u); } else { const u = (q - 0.6) / 0.4; an.set(s * 0.095, 0.09 + 0.05 * (1 - u) + 0.1 * Math.sin(u * Math.PI), -A + 2 * A * (0.5 - 0.5 * Math.cos(u * Math.PI))); }
      const l1 = 0.43, l2 = 0.42, dv = an.clone().sub(hp), dl = Math.min(dv.length(), l1 + l2 - 0.002), m0 = (l1 * l1 - l2 * l2 + dl * dl) / (2 * dl), hh = Math.sqrt(Math.max(0, l1 * l1 - m0 * m0)); const u1 = dv.clone().normalize(), fw = V(0, 0, 1).addScaledVector(u1, -u1.z).normalize(); kn.copy(hp).addScaledVector(u1, m0).addScaledVector(fw, hh); }
    if (boot != null) g.add(limb(kn.clone().lerp(an, 0.42), an.clone().add(V(0, -0.03, 0.004)), 0.066, 0.056, mat(boot, { roughness: 0.6 })));
    g.add(limb(hp, kn, 0.088, 0.062, legM)); g.add(limb(kn, an, 0.062, 0.045, legM));
    const ay = an.y - 0.09; if (boot != null) shoeM.color.set(boot); const shoe = rb(0.1, 0.075, 0.26, 0.035, shoeM, an.x, 0.0375 + ay, an.z + 0.06); g.add(shoe); const sole = rb(0.104, 0.02, 0.265, 0.008, mat(0x2a2420), an.x, 0.01 + ay, an.z + 0.06); g.add(sole); }
  g.scale.setScalar(S); shadows(g); g.userData.headY = (hipY + 0.755) * S; return g;
}

/* ================= palm (royal / coconut): ringed, tapered, slightly curved trunk; crownshaft; arching pinnate fronds */
export function palm({ H = 9, seed = 1, lean = 0.5 } = {}) {
  const r = k => { const x = Math.sin(seed * 91.3 + k * 47.1) * 43758.5453; return x - Math.floor(x); };
  const g = new THREE.Group(); const ang = r(1) * Math.PI * 2, L = lean * (0.6 + r(2) * 0.8);
  const P = t => V(Math.cos(ang) * L * t * t, H * t, Math.sin(ang) * L * t * t);
  const ringT = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#7d6a56'; x.fillRect(0, 0, 64, 512); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(60,46,34,${0.5 + r(i) * 0.3})`; x.fillRect(0, i * 12.8, 64, 3 + r(i + 9) * 2); x.fillStyle = 'rgba(160,140,115,.25)'; x.fillRect(0, i * 12.8 + 5, 64, 2); } return c; })());
  ringT.wrapS = ringT.wrapT = THREE.RepeatWrapping; ringT.colorSpace = THREE.SRGBColorSpace;
  const trunkG = loftGeo(40, 14, (u, v) => { const c = P(u); const rad = mix(0.34, 0.2, Math.pow(u, 0.7)) * (u < 0.06 ? 1 + (0.06 - u) * 6 : 1); const a = v * Math.PI * 2; return V(c.x + Math.cos(a) * rad, c.y, c.z + Math.sin(a) * rad); }, { closed: true });
  const trunk = new THREE.Mesh(trunkG, mat(0xffffff, { map: ringT, roughness: 0.95 })); g.add(trunk);
  const top = P(1); const cs = cy(0.2, 0.21, 1.0, mat(0x6a8a4a, { roughness: 0.7 }), top.x, top.y + 0.45, top.z, 16); g.add(cs);
  const crownY = top.y + 0.9; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const nut = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat(0x5a4a26, { roughness: 0.6 })); nut.position.set(top.x + Math.cos(a) * 0.24, crownY - 0.25, top.z + Math.sin(a) * 0.24); g.add(nut); }
  // fronds: rachis arches up then down; leaflets hang from both sides (one merged geometry)
  const pos = [], nrm = [], col = []; const cA = new THREE.Color(0x4f7a30), cB = new THREE.Color(0x6e9440), cD = new THREE.Color(0x8a8a40);
  const NF = 13; for (let f = 0; f < NF; f++) { const yaw = f / NF * Math.PI * 2 + r(f + 3) * 0.4, rise = 0.5 - (f % 3) * 0.35 + r(f + 7) * 0.2, Lf = 3.4 + r(f + 11) * 0.8; const dead = f === 4 || f === 10;
    const dir = V(Math.cos(yaw), 0, Math.sin(yaw)); const side = V(-dir.z, 0, dir.x);
    const R = t => { const d = t * Lf; return V(top.x, crownY, top.z).addScaledVector(dir, d).add(V(0, Math.sin(t * 1.6) * rise * 1.2 - t * t * (1.6 + (dead ? 1.4 : 0)), 0)); };
    for (let k = 0; k < 34; k++) { const t0 = 0.08 + k / 34 * 0.9, t1 = t0 + 0.9 / 34; const a = R(t0), b = R(t1); const ll = Math.sin(t0 * Math.PI) * 0.95 + 0.15;
      for (const s of [-1, 1]) { const droop = V(0, -0.55 - (dead ? 0.4 : 0), 0); const tip = a.clone().addScaledVector(side, s * ll * 0.85).addScaledVector(droop, ll * 0.6).addScaledVector(dir, 0.18 * ll);
        const quad = [a, b, tip]; const n = b.clone().sub(a).cross(tip.clone().sub(a)).normalize(); if (n.y < 0) n.negate();
        const c = (dead ? cD : cA).clone().lerp(cB, r(f * 50 + k + s)); for (const p of quad) { pos.push(p.x, p.y, p.z); nrm.push(n.x, n.y, n.z); col.push(c.r, c.g, c.b); } } }
    const rc = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(R)); const rach = new THREE.Mesh(new THREE.TubeGeometry(rc, 20, 0.035, 6), mat(dead ? 0x8a7a40 : 0x6a7a34, { roughness: 0.8 })); g.add(rach); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.add(new THREE.Mesh(lg, mat(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.75, sheen: 0.3 })));
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.12, 20), mat(0x6a5a46, { roughness: 1 })); base.position.y = 0.06; g.add(base);
  shadows(g); return g;
}

/* ================= broadleaf street tree: tapered trunk + 3-4 branches, leaf clusters (noisy blobs) at branch tips */
export function tree({ H = 6, seed = 1, leaf = 0x3f6a2c } = {}) {
  const r = k => { const x = Math.sin(seed * 71.7 + k * 19.3) * 43758.5453; return x - Math.floor(x); };
  const g = new THREE.Group(); const bark = mat(0x5a4636, { roughness: 0.95 }); const tH = H * 0.42;
  g.add(limb(V(0, 0, 0), V(0, tH, 0), 0.2 * H / 6, 0.14 * H / 6, bark, 10));
  const tips = [V(0, H * 0.82, 0)]; g.add(limb(V(0, tH, 0), tips[0], 0.14 * H / 6, 0.05, bark, 8));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + r(k) * 0.8; const e = V(Math.cos(a) * H * 0.26, tH + H * (0.2 + r(k + 4) * 0.15), Math.sin(a) * H * 0.26); g.add(limb(V(0, tH * (0.85 + k * 0.05), 0), e, 0.08 * H / 6, 0.035, bark, 8)); tips.push(e); }
  const c1 = new THREE.Color(leaf), c2 = new THREE.Color(leaf).offsetHSL(0.03, 0.05, 0.08);
  tips.forEach((p, i) => { for (let k = 0; k < 3; k++) { const geo = new THREE.IcosahedronGeometry(H * (0.17 + r(i * 7 + k) * 0.06), 3); const ps = geo.attributes.position;
      for (let v = 0; v < ps.count; v++) { const x = ps.getX(v), y = ps.getY(v), z = ps.getZ(v); const n = 1 + 0.18 * Math.sin(x * 9 + seed) * Math.sin(y * 11 + k) * Math.sin(z * 7 + i); ps.setXYZ(v, x * n, y * n * 0.85, z * n); } geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat(r(i + k * 3) < 0.5 ? c1 : c2, { roughness: 0.85, flatShading: true })); m.position.copy(p).add(V((r(i * 3 + k) - 0.5) * H * 0.18, (r(i + k + 20) - 0.3) * H * 0.12, (r(i * 5 + k) - 0.5) * H * 0.18)); g.add(m); } });
  shadows(g); return g;
}

/* ================= chairs (front = +z, seat top at seatH, sitter's hips at z = -0.02) */
export function chair({ style = 'conference', color = 0x2a3a5a, frame = 0x2a2c30, seatH = 0.5, arms = null } = {}) {
  const g = new THREE.Group(); const up = mat(color, { roughness: 0.8, sheen: 0.5, sheenRoughness: 0.7 }), fr = mat(frame, { roughness: 0.35, metalness: 0.8 });
  arms = arms ?? style === 'conference';
  // seat cushion and backrest (backrest tilted 8 deg, joined to the seat by a spine bracket)
  g.add(rb(0.5, 0.08, 0.48, 0.035, up, 0, seatH - 0.04, 0));
  const back = new THREE.Group(); back.add(rb(0.46, style === 'conference' ? 0.56 : 0.36, 0.07, 0.03, up, 0, 0, 0)); back.position.set(0, seatH + (style === 'conference' ? 0.36 : 0.32), -0.2); back.rotation.x = -0.14; g.add(back);
  if (style === 'conference') {
    g.add(rb(0.07, 0.3, 0.04, 0.015, fr, 0, seatH + 0.06, -0.235));                       // spine bracket seat -> back
    g.add(cy(0.025, 0.025, seatH - 0.17, fr, 0, 0.09 + (seatH - 0.17) / 2, 0, 12));           // gas lift
    g.add(cy(0.045, 0.045, 0.06, fr, 0, seatH - 0.11, 0, 14));                                 // mechanism under the seat
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const tip = V(Math.cos(a) * 0.3, 0.07, Math.sin(a) * 0.3); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.3, 8), fr); leg.position.set(tip.x / 2, 0.085, tip.z / 2); leg.quaternion.setFromUnitVectors(V(0, 1, 0), V(tip.x, -0.02, tip.z).normalize()); g.add(leg);
      const caster = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), mat(0x151515, { roughness: 0.5 })); caster.position.set(tip.x, 0.035, tip.z); g.add(caster); g.add(cy(0.008, 0.008, 0.03, fr, tip.x, 0.06, tip.z, 6)); }
    g.add(cy(0.05, 0.05, 0.04, fr, 0, 0.09, 0, 14));
    if (arms) for (const s of [-1, 1]) { g.add(rb(0.03, 0.16, 0.04, 0.01, fr, s * 0.29, seatH + 0.07, -0.02)); g.add(rb(0.07, 0.03, 0.28, 0.012, mat(0x18191b, { roughness: 0.6 }), s * 0.29, seatH + 0.165, 0.0)); g.add(rb(0.03, 0.03, 0.1, 0.008, fr, s * 0.27, seatH - 0.01, -0.02)); }
  } else {
    for (const [a, b] of [[-0.21, -0.2], [0.21, -0.2], [-0.21, 0.2], [0.21, 0.2]]) { g.add(cy(0.014, 0.014, seatH - 0.08, fr, a, (seatH - 0.08) / 2, b, 8)); g.add(cy(0.018, 0.018, 0.012, mat(0x111111), a, 0.006, b, 8)); }
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), fr); p.position.set(s * 0.2, seatH + 0.18, -0.215); p.rotation.x = -0.14; g.add(p); }
    g.add(cy(0.01, 0.01, 0.42, fr, 0, 0.18, 0.2, 6).rotateZ(Math.PI / 2)); g.add(cy(0.01, 0.01, 0.42, fr, 0, 0.18, -0.2, 6).rotateZ(Math.PI / 2));
  }
  shadows(g); return g;
}
/* a person sitting on a chair: one group, front = +z */
export function seated({ chairOpts = {}, humanOpts = {} } = {}) {
  const g = new THREE.Group(); const c = chair(chairOpts); g.add(c); const seatH = chairOpts.seatH ?? 0.5;
  const h = human(Object.assign({}, humanOpts, { pose: 'sit', seatH: seatH / ((humanOpts.h ?? 1.76) / 1.76) })); h.position.z = -0.02; g.add(h); g.userData.human = h; return g;
}
/* desk microphone: weighted base, gooseneck, head, red ring */
export function deskMic() { const g = new THREE.Group(); const m = mat(0x1c1d20, { roughness: 0.35, metalness: 0.6 });
  g.add(rb(0.09, 0.025, 0.12, 0.01, m, 0, 0.0125, 0)); const pts = [V(0, 0.025, 0.03), V(0, 0.15, 0.05), V(0, 0.26, 0.12), V(0, 0.3, 0.2)]; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.006, 6), m));
  const hd = cy(0.012, 0.009, 0.05, m, 0, 0.3, 0.22, 10); hd.rotation.x = Math.PI / 2 - 0.3; g.add(hd); const ring = cy(0.0125, 0.0125, 0.006, mat(0x8a1a14, { roughness: 0.4 }), 0, 0.302, 0.205, 10); ring.rotation.x = Math.PI / 2 - 0.3; g.add(ring); shadows(g); return g; }
/* folded tent name card standing on a table (two sloped faces); text faces +z */
export function tentCard(text, w = 0.3) { const g = new THREE.Group(); const t = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#dcd8cc'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#1a1a1a'; x.font = '700 56px "Barlow Condensed"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 68); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
  const h = 0.1, a = 0.28; for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), s > 0 ? mat(0xffffff, { map: t, roughness: 0.7 }) : mat(0xdcd8cc, { roughness: 0.7 })); p.position.set(0, Math.cos(a) * h / 2, s * Math.sin(a) * h / 2); p.rotation.x = -s * a; if (s < 0) p.rotation.y = Math.PI, p.rotation.x = -a; g.add(p); } shadows(g); return g; }

/* ================= mobile airstair: towed chassis on 4 wheels, two side stringers with the treads fixed between them,
   handrails on posts, top platform with side rails. Climb direction = +x; platform front edge at x = 0, its top at y = H */
export function airstair(H = 3.1) {
  const g = new THREE.Group(); const body = mat(0xd8d4c8, { roughness: 0.5 }), steel = mat(0x8a8e92, { metalness: 0.75, roughness: 0.35 }), tread = mat(0x3a3c40, { roughness: 0.8 });
  const n = Math.round(H / 0.2), rise = H / n, run = 0.27, Ls = n * run, W = 1.2, ch = 0.55;
  // chassis (under the whole stair + platform), wheels touching y = 0
  const cl = Ls + 1.4; g.add(rb(cl, 0.3, W + 0.3, 0.05, body, -cl / 2 + 0.2, ch, 0));
  for (const x of [-0.7, -cl + 1.0]) for (const s of [-1, 1]) { const w = carWheel(0.3, 0.2, { rim: 0x9a9ea2, spokes: 0 }); w.position.set(x, 0.3, s * (W / 2 + 0.3)); if (s < 0) w.rotation.y = Math.PI; g.add(w); g.add(rb(0.7, 0.06, 0.22, 0.02, body, x, 0.66, s * (W / 2 + 0.3))); }
  g.add(rb(1.2, 0.08, 0.12, 0.02, steel, -cl - 0.4, 0.45, 0));                                   // tow bar
  // platform (1.2 x 1.2) on two posts down to the chassis
  const pz = 1.2; g.add(rb(pz, 0.08, W, 0.02, tread, -pz / 2, H - 0.04, 0));
  for (const s of [-1, 1]) { g.add(cy(0.05, 0.05, H - ch - 0.15, steel, -0.15, (H - 0.08 + ch + 0.15) / 2, s * (W / 2 - 0.1), 10)); g.add(cy(0.05, 0.05, H - ch - 0.15, steel, -pz + 0.15, (H - 0.08 + ch + 0.15) / 2, s * (W / 2 - 0.1), 10)); }
  // stringers: parallelogram plates from the ground end up to the platform back edge
  const x0 = -pz - Ls, x1 = -pz; const sh = new THREE.Shape([new THREE.Vector2(x0, ch + 0.15), new THREE.Vector2(x1, H - 0.08), new THREE.Vector2(x1, H + 0.22), new THREE.Vector2(x0, ch + 0.45)]);
  for (const s of [-1, 1]) { const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }); const m = new THREE.Mesh(sg, body); m.position.z = s * (W / 2) - 0.025; g.add(m); }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const x = mix(x0, x1, u), y = mix(ch + 0.3, H - 0.06, u) ; g.add(rb(run * 0.95, 0.035, W - 0.05, 0.01, tread, x, y, 0)); }
  // handrails on posts fixed to the stringer tops, continuing round the platform sides
  for (const s of [-1, 1]) { const z = s * (W / 2); const pts = []; for (let k = 0; k <= 4; k++) { const u = k / 4; const x = mix(x0 + 0.2, x1, u), yb = mix(ch + 0.45, H + 0.22, (x - x0) / (x1 - x0)); g.add(cy(0.02, 0.02, 0.9, steel, x, yb + 0.45, z, 8)); pts.push(V(x, yb + 0.9, z)); }
    pts.push(V(-0.08, H + 0.9, z)); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 40, 0.025, 8), steel)); g.add(cy(0.02, 0.02, 0.9, steel, -0.08, H + 0.45, z, 8)); g.add(cy(0.02, 0.02, 0.9, steel, -pz / 2, H + 0.45, z, 8)); }
  shadows(g); return g;
}

/* ================= heavy truck, 3 axles (front + rear tandem). kind 'army' (canvas tarp over the bed) or 'fire' (lockers with
   roll-up shutters, roof ladder, blue light bar). Front = +x. Wheels touch y = 0. userData: wheels, R, beacons (fire) */
export function truck({ kind = 'army', color = null } = {}) {
  const g = new THREE.Group(); const fire = kind === 'fire';
  const paint = mat(color ?? (fire ? 0xa8161a : 0x4a5238), { roughness: fire ? 0.3 : 0.75, metalness: fire ? 0.4 : 0.1, clearcoat: fire ? 0.8 : 0 });
  const trim = mat(0x18191b, { roughness: 0.6 }), steel = mat(0x7a7e82, { metalness: 0.8, roughness: 0.35 }), chrome = mat(0xc0c4c8, { metalness: 1, roughness: 0.18 });
  const R = 0.5, W = 2.3, fx = 2.7, r1 = -1.15, r2 = -2.55, ar = R + 0.1;
  // chassis rails + cross members (top at y 1.05)
  for (const s of [-1, 1]) g.add(rb(6.9, 0.22, 0.14, 0.02, trim, -0.15, 0.94, s * 0.5));
  for (const x of [-3.3, -1.85, 0.2, 2.0]) g.add(rb(0.12, 0.16, 1.0, 0.02, trim, x, 0.94, 0));
  // cab: extruded side profile with the front wheel arch cut out; flat-ish front, sloped windscreen
  // profile inset by the 0.06 bevel so the finished skin lands on x 2.0..3.5, y 0.95..2.95
  const cab = profileShape([[2.06, 1.01], [2.06, 2.89], [3.02, 2.89], [3.37, 2.27], [3.44, 1.65], [3.44, 1.01], [fx + ar + 0.06, 1.01], { arc: [fx, R, ar + 0.06] }]);
  g.add(extrudeX(cab, W, paint, 0.06));
  g.add(wheelWell(fx, R, ar - 0.01, W / 2 - 0.02));
  const dx = 0.37, dy = 0.67, ln = Math.hypot(dx, dy), nx = dy / ln, ny = dx / ln;
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.25, ln * 0.86), glassCar()); ws.position.set(3.05 + dx / 2 + nx * 0.012, 2.95 - dy / 2 + ny * 0.012, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-Math.atan2(dx, dy)); g.add(ws);
  const sideWin = profileShape([[2.2, 2.0], [2.2, 2.8], [2.98, 2.8], [3.3, 2.25], [3.3, 2.0]]);
  for (const sd of [1, -1]) { const wm = new THREE.Mesh(new THREE.ShapeGeometry(sideWin), glassCar()); wm.position.z = sd * (W / 2 + 0.007); if (sd < 0) { wm.rotation.y = Math.PI; wm.scale.x = -1; } g.add(wm);
    g.add(rb(0.02, 0.95, 0.02, 0.005, trim, 2.18, 1.47, sd * (W / 2 + 0.006)));                     // door seam
    g.add(rb(0.24, 0.04, 0.04, 0.015, chrome, 2.45, 1.85, sd * (W / 2 + 0.02)));                    // handle
    const arm = rb(0.04, 0.04, 0.3, 0.01, steel, 3.3, 2.45, sd * (W / 2 + 0.15)); g.add(arm); g.add(rb(0.06, 0.42, 0.22, 0.03, trim, 3.3, 2.4, sd * (W / 2 + 0.33)));   // mirror on its arm
    g.add(rb(0.5, 0.05, 0.26, 0.02, steel, 2.35, 0.78, sd * (W / 2 - 0.08))); g.add(rb(0.05, 0.3, 0.05, 0.01, steel, 2.12, 0.92, sd * (W / 2 - 0.08)));   // step on a bracket
    const tank = cy(0.24, 0.24, 1.0, steel, 0.65, 0.78, sd * 0.9, 20); tank.rotation.z = Math.PI / 2; g.add(tank);
    for (const x of [0.3, 1.0]) g.add(rb(0.05, 0.36, 0.42, 0.01, trim, x, 0.85, sd * 0.74));              // tank straps + brackets to the rail
  }
  // grille, headlights, bumper, roof marker lights, exhaust stack behind the cab
  g.add(rb(0.04, 0.6, 1.3, 0.02, trim, 3.51, 1.35, 0)); for (let i = 0; i < 6; i++) g.add(rb(0.02, 0.03, 1.24, 0.01, fire ? chrome : steel, 3.535, 1.1 + i * 0.1, 0));
  for (const sd of [1, -1]) g.add(rb(0.05, 0.2, 0.32, 0.04, glowMat(0xf2efe6, 1.2), 3.51, 1.3, sd * 0.88));
  g.add(rb(0.22, 0.28, W + 0.1, 0.05, fire ? chrome : trim, 3.55, 0.82, 0));
  g.add(rb(0.16, 0.2, W, 0.04, trim, -3.75, 0.82, 0)); for (const sd of [1, -1]) { g.add(rb(0.05, 0.14, 0.3, 0.03, glowMat(0xff2018, 0.9), -3.84, 0.86, sd * 0.85)); g.add(rb(0.05, 0.1, 0.12, 0.02, glowMat(0xffa020, 0.9), -3.84, 0.86, sd * 0.6)); }
  const ex = cy(0.07, 0.07, 1.7, steel, 1.9, 2.15, W / 2 - 0.25, 14); g.add(ex);
  // bed / body
  const beacons = [];
  if (!fire) {
    const L0 = -3.65, L1 = 1.85, Lb = L1 - L0, xc = (L0 + L1) / 2;
    g.add(rb(Lb, 0.12, W + 0.1, 0.02, paint, xc, 1.11, 0));
    for (const sd of [1, -1]) { g.add(rb(Lb, 0.55, 0.06, 0.02, paint, xc, 1.42, sd * (W / 2 + 0.02))); for (let i = 0; i <= 6; i++) g.add(rb(0.06, 0.6, 0.04, 0.01, paint, L0 + 0.1 + i * (Lb - 0.2) / 6, 1.42, sd * (W / 2 + 0.06))); }
    g.add(rb(0.06, 0.55, W + 0.1, 0.02, paint, L1 - 0.03, 1.42, 0)); g.add(rb(0.06, 0.55, W + 0.1, 0.02, paint, L0 + 0.03, 1.42, 0));
    // tarp: vertical sides then a rounded roof, from the bed rails up to y 2.95; seams over the hoops
    const tarpM = mat(0x5a5e44, { roughness: 0.95, side: THREE.DoubleSide }), sec = (v) => { const th = v * Math.PI; const c = Math.cos(th), s = Math.sin(th); return [Math.sign(c) * Math.pow(Math.abs(c), 0.35) * (W / 2 + 0.06), 1.66 + Math.pow(s, 0.35) * 1.29]; };
    const tg = loftGeo(24, 30, (u, v) => { const [z, y] = sec(v); const sag = Math.sin(u * Math.PI * 5) * 0.012; return V(mix(L0 + 0.02, L1 - 0.02, u), y - Math.abs(sag), z * (1 - Math.abs(sag) * 0.5)); });
    g.add(new THREE.Mesh(tg, tarpM));
    for (let i = 0; i <= 5; i++) { const x = mix(L0 + 0.06, L1 - 0.06, i / 5); const pts = []; for (let k = 0; k <= 20; k++) { const [z, y] = sec(k / 20); pts.push(V(x, y + 0.012, z * 1.008)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.025, 6), mat(0x4a4e38, { roughness: 0.95 }))); }
    const back = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 21 }, (_, k) => { const [z, y] = sec(k / 20); return new THREE.Vector2(z, y); }))), mat(0x14150f, { roughness: 1, side: THREE.DoubleSide })); back.rotation.y = -Math.PI / 2; back.position.x = L0 + 0.03; g.add(back);
    const front = back.clone(); front.material = tarpM; front.position.x = L1 - 0.03; g.add(front);
  } else {
    const L0 = -3.7, L1 = 1.95, Lb = L1 - L0, xc = (L0 + L1) / 2, H1 = 2.7;
    g.add(rb(Lb, H1 - 1.05, W, 0.06, paint, xc, (H1 + 1.05) / 2, 0));
    const shT = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#b4b8bc'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = '#8a8e92'; c.fillRect(0, y, w, 3); } c.fillStyle = '#5a5e62'; c.fillRect(w / 2 - 30, h - 34, 60, 12); });
    for (const sd of [1, -1]) for (let i = 0; i < 3; i++) { const x = L0 + 0.95 + i * 1.85; const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.35), mat(0xffffff, { map: shT, metalness: 0.6, roughness: 0.4 })); sh.position.set(x, 1.95, sd * (W / 2 + 0.008)); if (sd < 0) sh.rotation.y = Math.PI; g.add(sh); }
    { const rs = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.4), mat(0xffffff, { map: shT, metalness: 0.6, roughness: 0.4 })); rs.position.set(L0 - 0.008, 1.95, 0); rs.rotation.y = -Math.PI / 2; g.add(rs); }
    for (const sd of [1, -1]) g.add(rb(Lb, 0.12, 0.04, 0.01, mat(0xd8c84a, { roughness: 0.5 }), xc, 1.18, sd * (W / 2 + 0.012)));   // reflective stripe
    // ladder on two saddles over the body
    for (const x of [-2.8, 0.9]) g.add(rb(0.12, 0.2, 1.3, 0.02, steel, x, H1 + 0.1, 0));
    for (const s of [-1, 1]) g.add(rb(5.4, 0.1, 0.06, 0.02, steel, -0.95, H1 + 0.25, s * 0.42));
    for (let i = 0; i < 18; i++) { const rg = cy(0.025, 0.025, 0.84, steel, -3.55 + i * 0.3, H1 + 0.25, 0, 8); rg.rotation.x = Math.PI / 2; g.add(rg); }
    // light bar on the cab roof
    g.add(rb(0.3, 0.12, 1.5, 0.04, trim, 2.6, 3.01, 0));
    for (const s of [-1, 1]) { const b = rb(0.26, 0.12, 0.62, 0.05, glowMat(0x2a5cff, 1.2), 2.6, 3.11, s * 0.38); g.add(b); beacons.push(b); }
  }
  // rear wheel set (tandem) + front wheels
  const wheels = []; for (const x of [fx, r1, r2]) for (const sd of [1, -1]) { const w = carWheel(R, 0.34, { rim: fire ? 0xc0c4c8 : 0x4a5238, spokes: 0 }); w.position.set(x, R, sd * (W / 2 - 0.22)); if (sd < 0) w.rotation.y = Math.PI; g.add(w); wheels.push(w); }
  for (const sd of [1, -1]) g.add(rb(2.6, 0.05, 0.5, 0.02, trim, (r1 + r2) / 2, 1.04 + 0.025 - 0.01 + (fire ? 0 : -0.07), sd * (W / 2 - 0.22)));   // mudguard over the tandem, under the bed
  g.userData = { wheels, R, beacons, len: 7.3 };
  return shadows(g);
}

/* soldado en uniforme de campaña: human() + guerrera con faldón, cinturón con hebilla, cuello, bolsillos, botonadura, hombreras, gorra con visera y estrella, botas altas */
export function soldier({ col = 0x4a5236, legs = null, seed = 1, skin = null, h = 1.76, star = 0xa8202a } = {}) {
  const p = human({ outfit: 'casual', top: col, legs: legs ?? col, seed, female: false, skin, h, style: 'short' }); const S = h / 1.76; const k = new THREE.Group(); p.add(k); const hy = 0.93;
  const dk = new THREE.Color(col).multiplyScalar(0.8).getHex(); const cm = mat(col, { roughness: 0.82, side: THREE.DoubleSide }), dm = mat(dk, { roughness: 0.85 }), lm = mat(0x2a2018, { roughness: 0.5, clearcoat: 0.3 }), br = mat(0xa88a44, { roughness: 0.35, metalness: 0.8 }), bm = mat(0x141414, { roughness: 0.4, clearcoat: 0.4 });
  const el = (pts, m, zs = 0.66) => { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 36); g.scale(1, 1, zs); return new THREE.Mesh(g, m); };
  const sk = el([[0.157, 0.2], [0.178, 0.06], [0.2, -0.06], [0.206, -0.1], [0.202, -0.102]], cm, 0.7); sk.position.y = hy; k.add(sk);
  const bl = el([[0.154, 0.178], [0.166, 0.18], [0.166, 0.224], [0.154, 0.226]], lm, 0.68); bl.position.y = hy; k.add(bl); k.add(rb(0.052, 0.046, 0.01, 0.004, br, 0, hy + 0.202, 0.166 * 0.68 + 0.003));
  const zf = y => { const P = [[0.2, 0.15], [0.34, 0.168], [0.44, 0.185], [0.52, 0.19]]; for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1][0]) return (P[i][1] + (P[i + 1][1] - P[i][1]) * (y - P[i][0]) / (P[i + 1][0] - P[i][0])) * 0.62; return 0.117; };
  k.add(rb(0.026, 0.3, 0.006, 0.002, dm, 0, hy + 0.375, zf(0.375) + 0.003)); k.children.at(-1).rotation.x = 0.07;
  for (let i = 0; i < 5; i++) { const y = 0.26 + i * 0.058; const b = cy(0.0065, 0.0065, 0.004, br, 0, hy + y, zf(y) + 0.0085, 12); b.rotation.x = Math.PI / 2; k.add(b); }
  for (const s of [-1, 1]) { const xx = 0.082, y = 0.39, z = zf(y) * Math.sqrt(1 - (xx / 0.176) ** 2); const pk = new THREE.Group(); pk.add(rb(0.08, 0.085, 0.012, 0.004, cm, 0, 0, 0)); pk.add(rb(0.084, 0.03, 0.007, 0.003, dm, 0, 0.034, 0.007)); const bt = cy(0.0055, 0.0055, 0.004, br, 0, 0.026, 0.012, 10); bt.rotation.x = Math.PI / 2; pk.add(bt); pk.position.set(s * xx, hy + y, z + 0.002); pk.rotation.y = s * 0.36; k.add(pk);
    const cl = rb(0.062, 0.03, 0.012, 0.004, dm, s * 0.036, hy + 0.583, 0.068); cl.rotation.set(-0.5, s * 0.5, s * -0.35); k.add(cl);
    const sh = rb(0.05, 0.01, 0.075, 0.004, dm, s * 0.165, hy + 0.556, 0); sh.rotation.z = -s * 0.42; k.add(sh); k.add(cy(0.047, 0.047, 0.03, cm, s * 0.236, hy - 0.035, 0.036, 18));
    const bo = cy(0.062, 0.056, 0.2, bm, s * 0.095, 0.17, 0.003, 18); k.add(bo); const wl = cy(0.066, 0.066, 0.02, bm, s * 0.095, 0.27, 0.003, 18); k.add(wl); }
  const hd = new THREE.Group(); hd.position.set(0, hy + 0.755, 0.012); k.add(hd); const cap = cy(0.122, 0.112, 0.085, cm, 0, 0.098, -0.004, 30); hd.add(cap); hd.add(cy(0.1135, 0.113, 0.022, dm, 0, 0.064, -0.004, 30)); const vz = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.118, 0.008, 28, 1, false, -1.05, 2.1), dm); vz.scale.z = 1.5; vz.position.set(0, 0.057, 0.0); vz.rotation.x = 0.16; hd.add(vz);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.007 : 0.017; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const sm = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.003, bevelEnabled: false }), mat(star, { roughness: 0.4 })); sm.position.set(0, 0.106, 0.1165); hd.add(sm);
  shadows(p); return p;
}

/* ======= hombre con thobe (Golfo) o ropa yemení: faldón hasta el tobillo, ghutra con agal o turbante, bisht con ribete dorado, jambiya al cinto, barba ======= */
export function arabMan({ thobe = 0xc4c0b4, bisht = null, head = 'ghutra', check = false, seed = 1, h = 1.76, pose = 'stand', skin = null, beard = true, jambiya = false, jacket = null } = {}) {
  const p = human({ outfit: 'casual', top: jacket ?? thobe, legs: thobe, seed, female: false, skin: skin ?? [0xc8956c, 0xb8845c, 0xa8744e][seed % 3], hair: 0x1a1410, style: 'short', h, pose }); const k = new THREE.Group(); p.add(k); const hy = 0.93;
  const cm = mat(thobe, { roughness: 0.85, side: THREE.DoubleSide, sheen: 0.3 }), gold = mat(0xb08a3a, { roughness: 0.4, metalness: 0.7 }), blk = mat(0x121212, { roughness: 0.7 }), hairM = mat(0x1a1410, { roughness: 0.8 });
  const el = (pts, m, zs, a = 0, b = Math.PI * 2, n = 48) => { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), n, a, b); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), an = Math.atan2(x, z), f = 1 + 0.035 * Math.sin(an * 9 + seed) * Math.min(1, Math.max(0, (0.9 - y) / 0.7)); P.setXYZ(i, x * f, y, z * f * zs); } g.computeVertexNormals(); return new THREE.Mesh(g, m); };
  const wk = pose === 'walk' ? 0.05 : 0;
  k.add(el([[0.152, hy + 0.22], [0.176, hy + 0.05], [0.186, hy - 0.08], [0.192, 0.6], [0.2, 0.35], [0.215 + wk, 0.1], [0.21 + wk, 0.098]], cm, 0.74 + wk * 2));
  if (bisht !== null) { const bm = mat(bisht, { roughness: 0.8, side: THREE.DoubleSide, sheen: 0.4 }); const pf = [[0.07, hy + 0.6], [0.17, hy + 0.578], [0.252, hy + 0.545], [0.296, hy + 0.47], [0.312, hy + 0.36], [0.322, hy + 0.1], [0.328, hy - 0.1], [0.332, 0.5], [0.34, 0.14]]; const ga = 0.42; k.add(el(pf, bm, 0.66, ga, Math.PI * 2 - 2 * ga));
    for (const s of [-1, 1]) { const pts = pf.map(([r, y]) => { const an = s * ga, f = 1 + 0.035 * Math.sin(an * 9 + seed) * Math.min(1, Math.max(0, (0.9 - y) / 0.7)); return V(Math.sin(an) * r * f, y, Math.cos(an) * r * f * 0.66 + 0.003); }); k.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0085, 8), gold)); } }
  const hd = new THREE.Group(); hd.position.set(0, hy + 0.755, 0.012); k.add(hd);
  if (beard) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), hairM); b.scale.set(1.04, 0.82, 0.96); b.position.set(0, -0.068, 0.016); hd.add(b); const mu = rb(0.044, 0.008, 0.008, 0.003, hairM, 0, -0.034, 0.093); hd.add(mu); }
  if (head === 'ghutra') {
    let hm; if (check) { const t = canvasTex(256, 256, (c, w) => { c.fillStyle = '#c8c2b8'; c.fillRect(0, 0, w, w); c.fillStyle = '#a03028'; for (let y = 0; y < w; y += 16) for (let x = 0; x < w; x += 16) if (((x + y) / 16) % 2) c.fillRect(x, y, 12, 12); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); hm = mat(0xffffff, { map: t, roughness: 0.85, side: THREE.DoubleSide }); } else hm = mat(0xc6c2b8, { roughness: 0.85, side: THREE.DoubleSide });
    const dm = new THREE.Mesh(new THREE.SphereGeometry(0.114, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hm); dm.scale.set(0.98, 1.12, 1.06); dm.position.set(0, 0.022, -0.004); hd.add(dm);
    const nu = 48, nv = 14, a0 = 0.62, g = new THREE.PlaneGeometry(1, 1, nu, nv), P = g.attributes.position; let i = 0; for (let j = 0; j <= nv; j++) for (let q = 0; q <= nu; q++, i++) { const u = q / nu, v = j / nv, an = a0 + u * (Math.PI * 2 - 2 * a0); const back = 0.5 - 0.5 * Math.cos(an); const r = 0.1135 + 0.095 * Math.pow(v, 1.3) * (0.75 + 0.25 * back) + 0.008 * v * Math.sin(an * 8 + seed); P.setXYZ(i, Math.sin(an) * r * (0.98 + 0.35 * v * (1 - back * 0.4)), 0.024 - v * (0.25 + 0.08 * back), Math.cos(an) * r * (1.06 - 0.12 * v) - 0.004 - 0.01 * v); } g.computeVertexNormals(); hd.add(new THREE.Mesh(g, hm));
    for (const y of [0.056, 0.074]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1135 - (y - 0.056) * 0.35, 0.0085, 10, 40), blk); t.rotation.x = Math.PI / 2 + 0.12; t.scale.set(0.98, 1.06, 1); t.position.set(0, y, -0.004); hd.add(t); }
  } else { const tc = mat(head === 'turban' ? 0xb8b0a0 : 0x8a7a60, { roughness: 0.9 }); const dm = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), tc); dm.scale.set(0.98, 1.2, 1.05); dm.position.y = 0.03; hd.add(dm);
    for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.098 - i * 0.007, 0.024, 12, 36), tc); t.rotation.set(Math.PI / 2 + (i % 2 ? 0.16 : -0.1), (i % 2 ? 0.1 : -0.12), 0); t.scale.set(0.98, 1.08, 1); t.position.set(0, 0.052 + i * 0.022, -0.006); hd.add(t); } }
  if (jambiya) { const lm = mat(0x4a3018, { roughness: 0.6 }); const bl = new THREE.LatheGeometry([[0.168, 0], [0.184, 0], [0.184, 0.06], [0.166, 0.06]].map(q => new THREE.Vector2(...q)), 40); bl.scale(1, 1, 0.74); const bm = new THREE.Mesh(bl, gold); bm.position.y = hy + 0.06; k.add(bm);
    const cv = new THREE.CatmullRomCurve3([V(0, hy + 0.14, 0.152), V(0, hy + 0.04, 0.156), V(0.012, hy - 0.04, 0.156), V(0.06, hy - 0.075, 0.15)]); k.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.019, 10), lm)); const hl = cy(0.013, 0.018, 0.09, mat(0xc8b080, { roughness: 0.4 }), 0, hy + 0.18, 0.152, 12); k.add(hl); k.add(cy(0.022, 0.022, 0.012, gold, 0, hy + 0.13, 0.152, 14)); }
  k.scale.setScalar(1); shadows(p); return p; }

/* ======= misil balístico (tipo Scud alargado): cuerpo por secciones, ojiva, juntas remachadas, 4 aletas con timón y tobera. Morro en +x ======= */
export function ballisticMissile({ L = 11, R = 0.44, col = 0x6e6f58, nose = 0x4a4c44 } = {}) {
  const g = new THREE.Group(); const body = mat(col, { roughness: 0.5, metalness: 0.25, clearcoat: 0.25 }), nm = mat(nose, { roughness: 0.4, metalness: 0.3, clearcoat: 0.4 }), dk = mat(0x1c1d1c, { roughness: 0.5, metalness: 0.5 }), st = mat(0x8a8c88, { roughness: 0.35, metalness: 0.8 });
  const la = (pts, m) => { const q = new THREE.Mesh(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(a[0], a[1])), 40), m); q.rotation.z = -Math.PI / 2; g.add(q); return q; };
  const xb = -L / 2, xn = L / 2 - 2.6; la([[R * 0.96, xb], [R, xb + 0.15], [R, xn]], body); const np = []; for (let i = 0; i <= 24; i++) { const u = i / 24; np.push([Math.max(0.004, R * Math.pow(1 - u, 0.72)), xn + 2.6 * u]); } la(np, nm);
  for (const x of [xb + 1.7, -2.0, 0.9, xn]) { la([[R + 0.002, x - 0.035], [R + 0.012, x - 0.02], [R + 0.012, x + 0.02], [R + 0.002, x + 0.035]], dk); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), st); b.position.set(x + 0.07, Math.cos(a) * R, Math.sin(a) * R); g.add(b); } }
  for (const s of [0, Math.PI]) { const cd = rb(5.6, 0.05, 0.1, 0.02, dk, -0.9, 0, 0); const pv = new THREE.Group(); cd.position.y = R + 0.012; pv.rotation.x = s + 0.5; pv.add(cd); g.add(pv); }
  const fs = new THREE.Shape([[0, 0], [1.5, 0], [0.55, 0.78], [0, 0.78]].map(a => new THREE.Vector2(...a))); const fg = new THREE.ExtrudeGeometry(fs, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.02, bevelSegments: 2 }); fg.translate(0, 0, -0.025);
  for (let i = 0; i < 4; i++) { const pv = new THREE.Group(); pv.rotation.x = i * Math.PI / 2 + Math.PI / 4; const f = new THREE.Mesh(fg, body); f.position.set(xb + 0.12, R - 0.04, 0); pv.add(f); pv.add(rb(0.22, 0.6, 0.075, 0.02, dk, xb + 0.2, R + 0.4, 0)); g.add(pv); }
  la([[0.001, xb - 0.02], [R * 0.9, xb - 0.02], [R * 0.9, xb + 0.02]], dk); const nz = la([[0.2, xb], [0.24, xb - 0.12], [0.3, xb - 0.3], [0.32, xb - 0.34], [0.28, xb - 0.33], [0.18, xb - 0.05]], mat(0x2a2826, { roughness: 0.4, metalness: 0.8, side: THREE.DoubleSide }));
  g.userData = { tail: xb - 0.34, L, R }; return shadows(g); }

/* ======= lanzador antiaéreo remolcado (tipo Patriot): chasis de semirremolque, estabilizadores, torreta, bastidor basculante y 4 contenedores ======= */
export function samLauncher({ col = 0xa89a78, elev = 0.66 } = {}) {
  const g = new THREE.Group(); const p = mat(col, { roughness: 0.75 }), p2 = mat(new THREE.Color(col).multiplyScalar(0.78).getHex(), { roughness: 0.75 }), dk = mat(0x1d1d1b, { roughness: 0.7 }), st = mat(0x9a9c9a, { roughness: 0.3, metalness: 0.85 });
  for (const s of [-1, 1]) g.add(rb(8.4, 0.34, 0.2, 0.03, p2, 0, 1.12, s * 0.62)); for (const x of [-3.9, -2.2, 0, 2, 3.9]) g.add(rb(0.2, 0.26, 1.2, 0.03, p2, x, 1.12, 0)); g.add(rb(8.4, 0.08, 2.4, 0.02, p, 0, 1.33, 0));
  for (const x of [-2.4, -3.6]) { const ax = cy(0.09, 0.09, 2.3, st, x, 0.52, 0, 14); ax.rotation.x = Math.PI / 2; g.add(ax); for (const s of [-1, 1]) { const w = carWheel(0.52, 0.36, { rim: col, spokes: 0 }); w.position.set(x, 0.52, s * 1.0); if (s < 0) w.rotation.y = Math.PI; g.add(w); g.add(rb(0.14, 0.44, 0.1, 0.02, p2, x, 0.8, s * 0.62)); } } for (const s of [-1, 1]) g.add(rb(2.5, 0.05, 0.42, 0.02, p, -3.0, 1.12, s * 1.02));
  for (const x of [3.3, -0.9]) for (const s of [-1, 1]) { g.add(rb(0.2, 0.2, 1.5, 0.03, p2, x, 1.08, s * 1.35)); g.add(cy(0.09, 0.09, 0.62, p2, x, 0.8, s * 2.0, 14)); g.add(cy(0.055, 0.055, 0.5, st, x, 0.32, s * 2.0, 14)); g.add(cy(0.3, 0.34, 0.08, p2, x, 0.04, s * 2.0, 20)); g.add(cy(0.12, 0.12, 0.06, p2, x, 0.1, s * 2.0, 16)); }
  g.add(rb(1.5, 1.05, 2.1, 0.06, p, 3.25, 1.9, 0)); for (let i = 0; i < 6; i++) g.add(rb(0.02, 0.05, 1.5, 0.008, dk, 4.01, 1.6 + i * 0.11, 0)); g.add(rb(0.6, 0.02, 0.6, 0.01, dk, 3.2, 2.44, 0));
  const tt = new THREE.Group(); tt.position.set(-0.7, 1.37, 0); g.add(tt); tt.add(cy(0.95, 1.05, 0.22, p2, 0, 0.11, 0, 36)); for (const s of [-1, 1]) { const ar = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[-1.35, 0], [0.7, 0], [-0.75, 1.0], [-1.2, 1.0]].map(a => new THREE.Vector2(...a))), { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), p2); ar.position.set(0, 0.2, s * 0.8 - 0.06); tt.add(ar); }
  const piv = new THREE.Group(); piv.position.set(-0.95, 1.05, 0); piv.rotation.z = elev; tt.add(piv); const pin = cy(0.09, 0.09, 1.9, st, 0, 0, 0, 16); pin.rotation.x = Math.PI / 2; piv.add(pin); piv.add(rb(5.4, 0.16, 1.8, 0.03, p2, 1.2, 0.12, 0));
  for (const y of [0, 1]) for (const z of [-1, 1]) { const b = new THREE.Group(); b.position.set(1.25, 0.2 + 0.52 + y * 1.06, z * 0.53); b.add(rb(5.8, 1.0, 1.0, 0.04, p, 0, 0, 0)); for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) b.add(rb(0.09, 1.04, 1.04, 0.02, p2, x, 0, 0)); b.add(rb(0.04, 0.84, 0.84, 0.02, (y === 1 && z === 1) ? dk : p2, 2.9, 0, 0)); piv.add(b); }
  for (const s of [-1, 1]) { const a = V(0.75, 0.26, s * 0.62), b = V(-0.95 + Math.cos(elev) * 2.0, 1.05 + Math.sin(elev) * 2.0 - 0.02, s * 0.62), m = a.clone().lerp(b, 0.55); const c1 = limb(a, m, 0.09, 0.09, p2, 14), c2 = limb(m, b, 0.05, 0.05, st, 14); tt.add(c1, c2); }
  g.userData = { muzzle: V(-0.7 - 0.95 + Math.cos(elev) * 4.2 - Math.sin(elev) * 1.78, 1.37 + 1.05 + Math.sin(elev) * 4.2 + Math.cos(elev) * 1.78, 0.53), dir: V(Math.cos(elev), Math.sin(elev), 0) }; return shadows(g); }

/* ======= rascacielos retorcido: 54 plantas de vidrio con canto de forjado, giro total de 135°, aristas iluminadas y coronación ======= */
export function twistTower({ H = 244, fl = 54, R = 18.5, twist = 135 * Math.PI / 180, seed = 3, lit = 0.42 } = {}) {
  const g = new THREE.Group(); const n = 72; const sec = a => { const c = Math.cos(a), s = Math.sin(a), e = 0.42; return [Math.sign(c) * Math.pow(Math.abs(c), e), Math.sign(s) * Math.pow(Math.abs(s), e)]; };
  const nv = fl * 2, pos = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) { const v = j / nv, th = v * twist, r = R * (1 - 0.1 * v); for (let i = 0; i <= n; i++) { const [x, z] = sec(i / n * Math.PI * 2); const X = x * r, Z = z * r; pos.push(X * Math.cos(th) - Z * Math.sin(th), v * H, X * Math.sin(th) + Z * Math.cos(th)); uv.push(i / n, v); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const cols = 72, em = canvasTex(cols * 14, fl * 22, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); const r = k => { const x = Math.sin(seed * 91.7 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; for (let f = 0; f < fl; f++) for (let i = 0; i < cols; i++) { const on = r(f * cols + Math.floor(i / (2 + f % 3))) < lit; if (!on) continue; const b = 0.35 + 0.65 * r(f * 31 + i * 7); c.fillStyle = r(f * 13 + Math.floor(i / 4)) < 0.72 ? `rgba(255,206,140,${b})` : `rgba(170,205,240,${b})`; c.fillRect(i * 14 + 1.5, f * 22 + 6, 11, 14); } });
  em.anisotropy = 16; const gm = new THREE.MeshPhysicalMaterial({ color: 0x1c2a38, roughness: 0.14, metalness: 0.45, clearcoat: 0.8, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0.75, side: THREE.DoubleSide }); g.add(new THREE.Mesh(geo, gm));
  const sh = new THREE.Shape(), ho = new THREE.Path(); for (let i = 0; i <= n; i++) { const [x, z] = sec(i / n * Math.PI * 2); i ? sh.lineTo(x * R * 1.018, z * R * 1.018) : sh.moveTo(x * R * 1.018, z * R * 1.018); i ? ho.lineTo(x * R * 0.96, z * R * 0.96) : ho.moveTo(x * R * 0.96, z * R * 0.96); } sh.holes.push(ho);
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: false }); sg.rotateX(Math.PI / 2); const N = fl + 4, im = new THREE.InstancedMesh(sg, mat(0x8a949c, { roughness: 0.35, metalness: 0.6 }), N); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(); for (let f = 0; f < N; f++) { const v = f / fl, k = 1 - 0.1 * v; Q.setFromAxisAngle(V(0, 1, 0), -v * twist); M.compose(V(0, v * H + 0.3, 0), Q, V(k, 1, k)); im.setMatrixAt(f, M); } im.castShadow = im.receiveShadow = true; g.add(im);
  const led = new THREE.MeshStandardMaterial({ color: 0x9ab8d0, emissive: 0x8ac4f0, emissiveIntensity: 0.9, roughness: 0.4 }); g.userData.led = led; g.userData.glass = gm; for (let c = 0; c < 4; c++) { const pts = []; for (let j = 0; j <= 80; j++) { const v = j / 80 * (N - 1) / fl, a = Math.PI / 4 + c * Math.PI / 2, th = v * twist, r = R * (1 - 0.1 * v) * 1.03; const [x, z] = sec(a); pts.push(V((x * Math.cos(th) - z * Math.sin(th)) * r, v * H, (x * Math.sin(th) + z * Math.cos(th)) * r)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.24, 8), led)); }
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.86, 0.6, 40), mat(0x2a3038, { roughness: 0.8 })); rf.position.y = H + 0.1; g.add(rf); const core = cy(R * 0.3, R * 0.3, 14, mat(0x6a747c, { roughness: 0.5, metalness: 0.4 }), 0, H + 7, 0, 30); g.add(core);
  return g; }
/* remolcador de puerto: proa hacia +x, flotación en y=0 */
export function tugBoat({ L = 27, B = 9, hull = 0x6e2a22, seed = 1 } = {}) {
  const g = new THREE.Group(); const s = hullSpec({ L, B, T: 2, D: 2.5, sheer: 9, bowStart: 0.55, flareStart: 0.62, rake: 1.6 });
  const h = hullMesh(s, { cols: [0x5a1f1a, 0x141517, hull] }); h.material.side = THREE.DoubleSide; g.add(h); g.add(deckMesh(s, mat(0x4e5a50, { roughness: 0.85 }), { lift: 0.01 })); { const q = transom(s, mat(hull, { roughness: 0.5, clearcoat: 0.25 })); g.add(q); g.add(rb(0.1, 0.62, B * 0.9, 0.02, mat(0xb0641c, { roughness: 0.5 }), -L / 2 + 0.05, 2.8, 0, 2)); }
  const wh = mat(0xc4c0b4, { roughness: 0.5, clearcoat: 0.3 }), dk = mat(0x1a1b1d, { roughness: 0.6 }), or = mat(0xb0641c, { roughness: 0.5 }), rub = mat(0x121213, { roughness: 0.95 }), st = mat(0x8e949a, { roughness: 0.4, metalness: 0.7 });
  const y0 = 2.5;
  // amurada y neumáticos de defensa siguiendo el casco
  for (const side of [1, -1]) { const N = 44; for (let i = 0; i < N; i++) { const a = s.edge(0.03 + i / N * 0.955, side, 0.05), b = s.edge(0.03 + (i + 1) / N * 0.955, side, 0.05); const d = b.clone().sub(a); const w = rb(d.length() + 0.06, 0.62, 0.1, 0.02, or, 0, 0, 0, 2); w.position.copy(a).add(b).multiplyScalar(0.5); w.position.y += 0.3; w.quaternion.setFromUnitVectors(V(1, 0, 0), d.normalize()); g.add(w); }
    for (let i = 0; i < 11; i++) { const u = 0.07 + i * 0.083; const e = s.edge(u, side, 0), e2 = s.edge(u + 0.01, side, 0); const t = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.19, 12, 26), rub); const dir = e2.clone().sub(e); dir.y = 0; dir.normalize(); const n = V(dir.z, 0, -dir.x).multiplyScalar(-side); t.position.copy(e).addScaledVector(n, 0.2); t.position.y -= 0.6; t.quaternion.setFromUnitVectors(V(0, 0, 1), n); g.add(t); } }
  // caseta, puente acristalado, chimeneas, palo y cabrestante
  g.add(rb(10.5, 2.7, 5.6, 0.18, wh, 0.6, y0 + 1.35, 0)); g.add(rb(10.9, 0.14, 6.0, 0.05, or, 0.6, y0 + 2.75, 0));
  g.add(rb(5.0, 2.3, 4.6, 0.2, wh, 2.6, y0 + 3.95, 0)); g.add(rb(5.7, 0.18, 5.3, 0.06, or, 2.6, y0 + 5.2, 0));
  const wb = (w, hh, x, y, z, ry, c) => { const b = windowBand(w, hh, { cols: c, lit: 0.5, seed: seed + c + x, frame: '#8f8c84', k: 0.6 }); const m = b.isObject3D ? b : new THREE.Mesh(new THREE.PlaneGeometry(w, hh), b); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
  wb(4.5, 1.1, 2.6, y0 + 4.3, 2.33, 0, 5); wb(4.5, 1.1, 2.6, y0 + 4.3, -2.33, Math.PI, 5); wb(4.1, 1.1, 5.13, y0 + 4.3, 0, Math.PI / 2, 5); wb(4.1, 1.1, 0.07, y0 + 4.3, 0, -Math.PI / 2, 4); wb(8.4, 0.75, 0.6, y0 + 1.6, 2.83, 0, 6); wb(8.4, 0.75, 0.6, y0 + 1.6, -2.83, Math.PI, 6);
  for (const z of [1.7, -1.7]) { g.add(rb(1.3, 3.0, 1.1, 0.2, or, -3.2, y0 + 4.2, z)); g.add(cy(0.28, 0.28, 0.7, dk, -3.2, y0 + 5.9, z, 20)); }
  g.add(cy(0.09, 0.13, 4.6, st, 1.6, y0 + 7.5, 0, 14)); g.add(rb(0.1, 0.1, 2.2, 0.03, st, 1.6, y0 + 8.6, 0)); g.add(rb(0.24, 0.16, 1.7, 0.05, wh, 1.6, y0 + 9.6, 0));
  const dr = cy(0.6, 0.6, 1.8, dk, -8.0, y0 + 0.95, 0, 26); dr.rotation.x = Math.PI / 2; g.add(dr); for (const z of [1.0, -1.0]) { const f = cy(0.95, 0.95, 0.12, st, -8.0, y0 + 0.97, z, 28); f.rotation.x = Math.PI / 2; g.add(f); } g.add(rb(1.6, 0.1, 2.5, 0.03, st, -8.0, y0 + 0.06, 0));
  return g;
}
/* espejo de popa: cierra el casco con una tapa plana del mismo contorno */
export function transom(s, m) {
  const sh = new THREE.Shape(); const N = 26; for (let i = 0; i <= N; i++) { const [z, y] = s.pt(0, i / N); i ? sh.lineTo(z, y) : sh.moveTo(z, y); } for (let i = N; i >= 0; i--) { const [z, y] = s.pt(0, i / N); sh.lineTo(-z, y); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }); const q = new THREE.Mesh(g, m); q.rotation.y = -Math.PI / 2; q.position.x = s.x(0, 0) + 0.02; return q;
}

/* ======= casco convexo por secciones (blindados): secciones a lo largo de x, media sección [z,y] de abajo arriba, sombreado plano ======= */
export function facet(secs, m) { const P = [], ring = ({ x, p }) => [...p.map(([z, y]) => [x, y, z]), ...p.slice().reverse().map(([z, y]) => [x, y, -z])]; const R = secs.map(ring), n = R[0].length; const tri = (a, b, c) => P.push(...a, ...b, ...c);
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const a = R[i][k], b = R[i + 1][k], c = R[i + 1][(k + 1) % n], d = R[i][(k + 1) % n]; tri(a, c, b); tri(a, d, c); }
  const A = R[0], Z = R[R.length - 1]; for (let k = 1; k < n - 1; k++) { tri(A[0], A[k + 1], A[k]); tri(Z[0], Z[k], Z[k + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const uv = []; for (let i = 0; i < P.length; i += 3) uv.push((P[i] + P[i + 2] * 0.3) * 0.2, (P[i + 1] + P[i + 2] * 0.5) * 0.2); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return new THREE.Mesh(g, m); }
/* camuflaje pixelado de campaña */
const _camo = {}; export function camoTex(k = 'arid') { if (_camo[k]) return _camo[k]; const C = { arid: ['#a08c68', '#7c6a4a', '#5c5238', '#b8a684'], wood: ['#5c6244', '#3c4630', '#6e5c40', '#7c8058'] }[k]; const t = canvasTex(256, 256, (g) => { g.fillStyle = C[0]; g.fillRect(0, 0, 256, 256); const r = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); }; for (let i = 0; i < 150; i++) { let x = Math.floor(r(i) * 64), y = Math.floor(r(i + 200) * 64); g.fillStyle = C[1 + i % 3]; for (let j = 0; j < 26; j++) { g.fillRect((x % 64) * 4, (y % 64) * 4, 4 + (j % 3) * 2, 4); x += Math.floor(r(i * 7 + j) * 3) - 1 + 64; y += Math.floor(r(i * 11 + j) * 3) - 1 + 64; } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.6, 1.6); return _camo[k] = t; }
/* fusil colgado al pecho con su portafusil */
export function rifle() { const g = new THREE.Group(); const b = mat(0x1c1d1e, { roughness: 0.5, metalness: 0.35 }), p = mat(0x26282a, { roughness: 0.7 }); g.add(rb(0.05, 0.3, 0.032, 0.008, b, 0, 0, 0)); g.add(cy(0.009, 0.009, 0.3, b, 0.006, 0.3, 0, 12)); g.add(rb(0.044, 0.19, 0.036, 0.012, p, 0.002, 0.2, 0)); g.add(cy(0.013, 0.013, 0.05, b, 0.006, 0.47, 0, 12)); g.add(rb(0.06, 0.2, 0.03, 0.01, p, 0.004, -0.24, 0)); const mg = rb(0.15, 0.045, 0.024, 0.006, p, -0.09, 0.03, 0); mg.rotation.z = 0.2; g.add(mg); const gp = rb(0.1, 0.034, 0.026, 0.01, p, -0.065, -0.1, 0); gp.rotation.z = -0.35; g.add(gp); g.add(rb(0.03, 0.15, 0.03, 0.006, b, 0.05, 0.02, 0)); g.add(rb(0.02, 0.03, 0.01, 0.003, b, 0.03, 0.33, 0)); return g; }
/* casco azul: uniforme de campaña, chaleco portaplacas, casco y pañuelo celestes de la ONU, parche, botas, fusil al pecho. gait 0..1 = fase de la marcha */
export function peacekeeper({ camo = 'arid', seed = 1, gait = null, gun = true, skin = null, h = 1.78, patch = null, vestCol = null, helmet = 0x2f8ccc, beret = false, scarf = true, mark = true, plain = null } = {}) {
  const base = camo === 'wood' ? 0x565c40 : 0x94825e; const p = human({ outfit: 'casual', top: base, legs: base + 1, seed, female: false, skin, h, style: 'short', pose: gait != null ? 'walk' : 'stand', gait, boot: camo === 'wood' ? 0x1e1c1a : 0x5a4630 }); const S = h / 1.76;
  const cm = plain != null ? mat(plain, { roughness: 0.9 }) : mat(0xffffff, { roughness: 0.88, map: camoTex(camo) }); p.traverse(o => { if (o.isMesh && o.material.color && (o.material.color.getHex() === base || o.material.color.getHex() === base + 1)) o.material = cm; });
  const k = new THREE.Group(); p.add(k); const hy = gait != null ? 0.895 : 0.93; const vc = vestCol ?? (camo === 'wood' ? 0x464c34 : 0x7a6a4a); const vm = mat(vc, { roughness: 0.92 }), vd = mat(new THREE.Color(vc).multiplyScalar(0.78).getHex(), { roughness: 0.92 }), bu = mat(helmet, { roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5 }), bk = mat(0x1a1b1c, { roughness: 0.6 });
  const el = (pts, m, zs) => { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), 40); g.scale(1, 1, zs); return new THREE.Mesh(g, m); };
  const v = el([[0.15, 0.17], [0.176, 0.175], [0.19, 0.26], [0.198, 0.36], [0.2, 0.45], [0.186, 0.53], [0.15, 0.565], [0.1, 0.585]], vm, 0.72); v.position.y = hy; k.add(v);
  const blt = el([[0.15, 0.12], [0.178, 0.122], [0.178, 0.168], [0.15, 0.17]], bk, 0.72); blt.position.y = hy; k.add(blt);
  const zf = y => 0.2 * 0.72 * (y < 0.26 ? 0.92 : y < 0.5 ? 0.985 : 0.9);
  for (let i = -1; i <= 1; i++) { const pk = rb(0.082, 0.125, 0.036, 0.01, vm, i * 0.088, hy + 0.255, zf(0.26) * Math.sqrt(1 - (i * 0.088 / 0.195) ** 2) + 0.012); pk.rotation.y = i * 0.34; k.add(pk); const fl = rb(0.086, 0.04, 0.008, 0.003, vd, i * 0.088 + i * 0.006, hy + 0.305, zf(0.26) * Math.sqrt(1 - (i * 0.088 / 0.195) ** 2) + 0.031); fl.rotation.y = i * 0.34; k.add(fl); }
  for (let r = 0; r < 2; r++) k.add(rb(0.2, 0.02, 0.006, 0.002, vd, 0, hy + 0.36 + r * 0.045, zf(0.4) + 0.001));
  { const rd = rb(0.05, 0.11, 0.032, 0.008, bk, 0.115, hy + 0.43, zf(0.4) * 0.86); rd.rotation.y = 0.45; k.add(rd); k.add(cy(0.004, 0.004, 0.16, bk, 0.122, hy + 0.55, zf(0.4) * 0.84, 8)); }
  if (scarf) { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.024, 12, 28), bu); sc.rotation.x = Math.PI / 2; sc.scale.set(1, 0.95, 1.1); sc.position.set(0, hy + 0.598, 0.004); k.add(sc); }
  // parche ONU y bandera en el brazo
  const pt = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24), mat(0x3a92cc, { roughness: 0.8 })); pt.position.set(0.252, hy + 0.38, 0); pt.rotation.y = Math.PI / 2; if (mark) k.add(pt); if (patch) { const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.044), mat(0xffffff, { map: patch, roughness: 0.85 })); fp.position.set(-0.252, hy + 0.38, 0); fp.rotation.y = -Math.PI / 2; k.add(fp); }
  const hd = new THREE.Group(); hd.position.set(0, hy + 0.755, 0.012); k.add(hd);
  if (!beret) { const P = [[0.136, -0.012], [0.139, 0.0], [0.133, 0.03], [0.126, 0.07], [0.108, 0.115], [0.075, 0.148], [0.035, 0.163], [0, 0.166]]; const sh = el(P, bu, 1.1); sh.position.set(0, 0.032, -0.01); sh.rotation.x = -0.09; hd.add(sh); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1375, 0.0045, 8, 44), bu); rim.scale.set(1, 1.1, 1); rim.rotation.x = Math.PI / 2 - 0.09; rim.position.set(0, 0.02, -0.01); hd.add(rim); for (const s of [-1, 1]) { const ear = rb(0.016, 0.075, 0.1, 0.008, bu, s * 0.122, -0.012, -0.018); ear.rotation.z = s * 0.1; hd.add(ear); hd.add(limb(V(s * 0.118, -0.04, 0.0), V(s * 0.05, -0.105, 0.045), 0.005, 0.005, bk, 8)); } hd.add(limb(V(-0.05, -0.105, 0.045), V(0.05, -0.105, 0.045), 0.006, 0.006, bk, 8));
    if (mark) { const ut = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.05), mat(0xb4babc, { map: unTex(), transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 })); ut.position.set(0, 0.088, 0.1365); ut.rotation.x = -0.3; hd.add(ut); } }
  else { const br = new THREE.Mesh(new THREE.SphereGeometry(0.118, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), bu); br.scale.set(1.02, 0.55, 1.1); br.position.set(0.012, 0.055, -0.005); br.rotation.z = -0.16; hd.add(br); const bd = new THREE.Mesh(new THREE.TorusGeometry(0.107, 0.008, 10, 40), bk); bd.rotation.x = Math.PI / 2; bd.scale.set(1, 1.08, 1); bd.position.set(0, 0.052, -0.005); hd.add(bd); hd.add(cy(0.014, 0.014, 0.004, mat(0xb8923e, { roughness: 0.3, metalness: 0.9 }), 0.035, 0.085, 0.108, 16)); hd.children.at(-1).rotation.x = Math.PI / 2 - 0.3; }
  if (gun) { const rf = rifle(); rf.scale.setScalar(0.92); rf.position.set(0.03, hy + 0.27, 0.215); rf.rotation.z = Math.PI - 0.72; k.add(rf); const e1 = V(0.03 + Math.sin(-0.72) * 0.26 * -1, hy + 0.27 + Math.cos(0.72) * 0.26, 0.205); const pts = [e1, V(0.15, hy + 0.53, 0.11), V(0.125, hy + 0.595, 0.0), V(0.05, hy + 0.56, -0.13), V(-0.1, hy + 0.36, -0.155), V(-0.212, hy + 0.2, -0.02), V(-0.15, hy + 0.12, 0.16), V(-0.13, hy + 0.1, 0.205)]; const st = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, 0.007, 6), bk); k.add(st); }
  p.traverse(o => { if (o.parent === k) return; }); shadows(p); return p; }
let _un; export function unTex(col = '#f2f4f4', bg = null) { if (!bg && _un) return _un; const t = canvasTex(256, 150, (g, w, h) => { g.clearRect(0, 0, w, h); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px "Barlow Condensed", Arial'; g.fillText('UN', w / 2, h / 2 + 8); }); if (!bg) _un = t; return t; }
const decal = (w, h, map, m = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(0xffffff, Object.assign({ map, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }, m)));

/* ======= blindado 6x6 de la ONU (tipo BMR): casco facetado blanco, pasos de rueda reales bajo el voladizo, torreta con ametralladora, rótulos UN. Morro hacia +x ======= */
export function apc6({ col = 0xc9cbc6, seed = 1 } = {}) { const g = new THREE.Group(); const w = mat(col, { roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5, side: THREE.DoubleSide, flatShading: true }), wd = mat(0xaeb1ac, { roughness: 0.6 }), dk = mat(0x1a1b1c, { roughness: 0.7 }), st = mat(0x5a5e60, { roughness: 0.45, metalness: 0.6 }), gl = mat(0x1a2a30, { roughness: 0.08, clearcoat: 1 }); const blk = unTex('#15181a', null), un = (ww, hh) => decal(ww, hh, unBlk());
  // cubeta entre ruedas y cuerpo superior con voladizo
  g.add(facet([{ x: -2.95, p: [[0.55, 0.78], [0.8, 0.9], [0.8, 1.3]] }, { x: -2.7, p: [[0.6, 0.5], [0.8, 0.62], [0.8, 1.3]] }, { x: 2.3, p: [[0.6, 0.5], [0.8, 0.62], [0.8, 1.3]] }, { x: 3.05, p: [[0.55, 0.9], [0.78, 0.98], [0.78, 1.3]] }], w));
  g.add(facet([{ x: -3.05, p: [[1.22, 1.24], [1.25, 1.5], [1.02, 2.1]] }, { x: 1.35, p: [[1.22, 1.24], [1.25, 1.5], [1.02, 2.1]] }, { x: 2.35, p: [[1.22, 1.24], [1.25, 1.5], [1.08, 1.82]] }, { x: 3.25, p: [[1.12, 1.24], [1.14, 1.4], [1.1, 1.46]] }], w));
  const wheels = []; for (const x of [-2.1, -0.15, 2.0]) for (const s of [1, -1]) { const q = carWheel(0.56, 0.36, { rim: 0xb4b8b4, spokes: 0 }); q.position.set(x, 0.56, s * 1.02); if (s < 0) q.rotation.y = Math.PI; g.add(q); wheels.push(q); g.add(rb(1.34, 0.05, 0.42, 0.02, dk, x, 1.215, s * 1.02)); g.add(limb(V(x, 0.58, s * 0.62), V(x, 0.58, s * 0.86), 0.07, 0.07, st, 12)); }
  for (const s of [1, -1]) { g.add(rb(6.1, 0.06, 0.03, 0.01, wd, -0.05, 1.5, s * 1.262)); // cordón de soldadura
    for (const x of [-2.2, -1.2, -0.2]) { const pw = rb(0.34, 0.16, 0.03, 0.015, gl, x, 1.84, s * 1.13); pw.rotation.x = -s * 0.365; g.add(pw); const fr = rb(0.42, 0.24, 0.02, 0.015, wd, x, 1.84, s * 1.122); fr.rotation.x = -s * 0.365; g.add(fr); }
    const d = un(0.95, 0.52); d.position.set(0.72, 1.78, s * 1.157); d.rotation.set(-s * 0.365, s > 0 ? 0 : Math.PI, 0); if (s < 0) d.rotation.set(0.365 * 1, Math.PI, 0, 'YXZ'), d.rotation.x = -0.365; g.add(d);
    const ht = new THREE.Group(); ht.add(rb(0.22, 0.16, 0.2, 0.03, st, 0, 0, 0)); const ln = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), glowMat(0xfff2d8, 1.1)); ln.rotation.y = Math.PI / 2; ln.position.x = 0.112; ht.add(ln); ht.position.set(3.02, 1.62, s * 0.86); g.add(ht);
    g.add(rb(0.06, 0.2, 0.3, 0.02, mat(0xa8281c, { roughness: 0.4 }), -3.08, 1.42, s * 0.98)); const arm = limb(V(1.72, 2.0, s * 1.04), V(1.84, 2.16, s * 1.42), 0.014, 0.014, st, 8); g.add(arm); g.add(rb(0.05, 0.28, 0.19, 0.02, dk, 1.84, 2.18, s * 1.46));
    g.add(cy(0.04, 0.04, 0.12, st, 3.14, 1.14, s * 0.55, 12)); for (const x of [-2.5, -1.75]) { const jc = rb(0.34, 0.44, 0.15, 0.04, mat(0x5a6048, { roughness: 0.7 }), x, 2.325, s * 0.72); g.add(jc); } }
  // parabrisas blindado y escotillas
  const nx = V(-0.28, 1, 0).normalize(); for (const z of [-0.5, 0.5]) { const pw = rb(0.03, 0.26, 0.72, 0.02, gl, 1.88, 1.985, z); pw.rotation.z = -1.3 + Math.PI / 2 * 0; pw.rotation.z = 1.3; g.add(pw); const hc = cy(0.34, 0.36, 0.07, w, 0.85, 2.135, z, 26); g.add(hc); g.add(rb(0.1, 0.05, 0.05, 0.015, st, 0.85 - 0.3, 2.19, z)); }
  for (let i = 0; i < 3; i++) g.add(rb(0.12, 0.1, 0.2, 0.02, gl, 1.28, 2.14, -0.5 + i * 0.5)); const df = un(0.66, 0.36); df.position.set(2.79, 1.673, 0); df.rotation.set(-Math.PI / 2, 0, -Math.PI / 2, 'XYZ'); { const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-0.928, 0.371, 0), V(0.371, 0.928, 0))); df.quaternion.copy(q); df.position.addScaledVector(V(0.371, 0.928, 0), 0.006); } g.add(df);
  const tr = new THREE.Group(); tr.add(cy(0.46, 0.5, 0.1, w, 0, 0.05, 0, 30)); tr.add(rb(0.5, 0.34, 0.06, 0.02, w, 0.1, 0.3, 0.34)); tr.add(rb(0.5, 0.34, 0.06, 0.02, w, 0.1, 0.3, -0.34)); tr.add(rb(0.05, 0.4, 0.74, 0.02, w, 0.36, 0.32, 0)); tr.add(rb(0.62, 0.12, 0.1, 0.02, dk, 0.45, 0.44, 0)); const br = cy(0.02, 0.022, 0.95, dk, 1.2, 0.45, 0, 12); br.rotation.z = Math.PI / 2; tr.add(br); tr.add(limb(V(0.25, 0.1, 0), V(0.3, 0.4, 0), 0.03, 0.025, dk, 10)); tr.position.set(-0.55, 2.1, 0); g.add(tr);
  for (const s of [1, -1]) { g.add(cy(0.03, 0.03, 0.1, dk, -2.85, 2.15, s * 0.85, 10)); const an = cy(0.005, 0.009, 2.4, dk, -2.85, 3.35, s * 0.85, 8); g.add(an); } g.add(rb(0.5, 0.3, 1.0, 0.06, mat(0x6a6a50, { roughness: 0.95 }), -2.6, 2.25, 0)); const ex = cy(0.07, 0.07, 0.9, st, -0.9, 1.15, 1.34, 14); ex.rotation.z = Math.PI / 2; g.add(rb(0.05, 0.05, 0.14, 0.01, st, -0.7, 1.3, 1.3), rb(0.05, 0.05, 0.14, 0.01, st, -1.15, 1.3, 1.3)); ex.position.y = 1.34; ex.position.z = 1.36; g.add(ex);
  g.add(rb(0.03, 0.11, 0.48, 0.01, mat(0xd0d2ce, { roughness: 0.5 }), 3.262, 1.33, 0)); g.userData = { wheels, R: 0.56, len: 6.4 }; return shadows(g); }
let _ub; const unBlk = () => _ub || (_ub = (() => { const t = canvasTex(256, 140, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#16191b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 148px "Barlow Condensed", Arial'; g.fillText('UN', w / 2, h / 2 + 9); }); return t; })());

/* ======= carro de combate israelí (tipo Merkava): casco bajo, faldones, cadenas con eslabones, torre en cuña, cañón con manguito, cesto y cadenas traseras. Morro hacia +x ======= */
export function merkava({ col = 0x7c7460 } = {}) { const g = new THREE.Group(); const b = mat(col, { roughness: 0.85, side: THREE.DoubleSide, flatShading: true }), bd = mat(new THREE.Color(col).multiplyScalar(0.8).getHex(), { roughness: 0.9 }), dk = mat(0x1c1c1a, { roughness: 0.75 }), st = mat(0x3e3e3a, { roughness: 0.6, metalness: 0.5 }), gl = mat(0x16242a, { roughness: 0.1, clearcoat: 1 });
  g.add(facet([{ x: -3.7, p: [[1.1, 0.75], [1.15, 1.0], [1.15, 1.62]] }, { x: -3.3, p: [[1.1, 0.48], [1.15, 0.7], [1.15, 1.66]] }, { x: 2.3, p: [[1.1, 0.48], [1.15, 0.7], [1.15, 1.6]] }, { x: 3.75, p: [[1.1, 0.86], [1.15, 0.95], [1.15, 1.12]] }], b)); // bañera
  g.add(facet([{ x: -3.72, p: [[1.8, 1.3], [1.84, 1.4], [1.7, 1.66]] }, { x: 1.2, p: [[1.8, 1.3], [1.84, 1.4], [1.7, 1.68]] }, { x: 3.55, p: [[1.78, 1.12], [1.8, 1.16], [1.72, 1.22]] }], b));
  const wheels = []; for (const s of [1, -1]) { const sh = new THREE.Shape(), R = 0.42; const top = 1.06, x0 = -3.05, x1 = 3.05; sh.moveTo(x0 + 0.35, 0.03); sh.lineTo(x1 - 0.55, 0.03); sh.quadraticCurveTo(x1 - 0.2, 0.06, x1 + 0.22, 0.5); sh.quadraticCurveTo(x1 + 0.42, 0.9, x1, top); sh.lineTo(x0, top); sh.quadraticCurveTo(x0 - 0.45, 0.92, x0 - 0.3, 0.52); sh.quadraticCurveTo(x0, 0.06, x0 + 0.35, 0.03); const hp = new THREE.Path(); const q = 0.085; hp.moveTo(x0 + 0.4, 0.03 + q); hp.lineTo(x1 - 0.58, 0.03 + q); hp.quadraticCurveTo(x1 - 0.26, 0.14, x1 + 0.13, 0.54); hp.quadraticCurveTo(x1 + 0.3, 0.86, x1 - 0.02, top - q); hp.lineTo(x0 + 0.02, top - q); hp.quadraticCurveTo(x0 - 0.33, 0.86, x0 - 0.2, 0.56); hp.quadraticCurveTo(x0 + 0.06, 0.14, x0 + 0.4, 0.03 + q); sh.holes.push(hp); const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.58, bevelEnabled: false, curveSegments: 14 }); const tk = new THREE.Mesh(tg, st); tk.position.z = s > 0 ? 1.19 : -1.77; g.add(tk);
    const pts = sh.getSpacedPoints(74); const im = new THREE.InstancedMesh(new RoundedBoxGeometry(0.13, 0.05, 0.6, 2, 0.012), dk, pts.length); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c0 = new THREE.Vector2(0, 0.55); pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length], pr = pts[(i - 1 + pts.length) % pts.length]; const a = Math.atan2(n.y - pr.y, n.x - pr.x); Q.setFromAxisAngle(V(0, 0, 1), a); const nx = Math.sin(a), ny = -Math.cos(a); M.compose(V(p.x + nx * 0.008, p.y + ny * 0.008, s * 1.48), Q, V(1, 1, 1)); im.setMatrixAt(i, M); }); im.castShadow = true; g.add(im);
    for (let i = 0; i < 6; i++) for (const zz of [1.32, 1.63]) { const w = cy(0.37, 0.37, 0.14, bd, -2.3 + i * 0.88, 0.49, s * zz, 28); w.rotation.x = Math.PI / 2; g.add(w); const t = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.035, 8, 30), dk); t.position.set(-2.3 + i * 0.88, 0.49, s * zz); g.add(t); wheels.push(w); } for (const x of [-3.0, 3.0]) { const w = cy(0.31, 0.31, 0.4, bd, x, 0.66, s * 1.48, 24); w.rotation.x = Math.PI / 2; g.add(w); }
    for (let i = 0; i < 7; i++) { g.add(rb(0.84, 0.62, 0.05, 0.02, b, -2.72 + i * 0.87, 1.0, s * 1.83)); for (const q of [-0.3, 0.3]) { const bo = cy(0.025, 0.025, 0.02, st, -2.72 + i * 0.87 + q, 1.2, s * 1.862, 8); bo.rotation.x = Math.PI / 2; g.add(bo); } } 
    g.add(rb(0.12, 0.14, 0.24, 0.03, st, 3.58, 1.28, s * 1.5)); const ln = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), gl); ln.rotation.y = Math.PI / 2; ln.position.set(3.645, 1.28, s * 1.5); g.add(ln); }
  const T = new THREE.Group(); T.add(cy(1.25, 1.3, 0.12, bd, 0, 0.05, 0, 44)); T.add(facet([{ x: -2.5, p: [[1.15, 0.22], [1.3, 0.4], [1.0, 0.8]] }, { x: -1.9, p: [[1.35, 0.1], [1.55, 0.36], [1.12, 0.86]] }, { x: 0.3, p: [[1.35, 0.1], [1.58, 0.34], [1.0, 0.86]] }, { x: 1.95, p: [[0.5, 0.18], [0.58, 0.3], [0.4, 0.42]] }], b));
  const gun = new THREE.Group(); gun.add(rb(0.6, 0.34, 0.5, 0.08, b, 1.9, 0, 0)); const cr = (r0, r1, L, x, m) => { const c = cy(r0, r1, L, m, x, 0, 0, 24); c.rotation.z = -Math.PI / 2; gun.add(c); }; cr(0.105, 0.125, 1.3, 2.75, b); cr(0.095, 0.1, 1.5, 4.1, b); cr(0.14, 0.14, 0.62, 3.9, bd); cr(0.075, 0.08, 1.3, 5.45, b); cr(0.09, 0.09, 0.14, 6.05, bd); for (const x of [3.15, 3.5, 4.35, 4.8]) cr(0.112, 0.112, 0.03, x, dk); const mz = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), mat(0x050505)); mz.rotation.y = Math.PI / 2; mz.position.x = 6.125; gun.add(mz); gun.position.set(0, 0.34, 0); gun.rotation.z = 0.02; T.add(gun);
  for (const [x, z] of [[-0.5, 0.45], [-0.3, -0.45]]) { T.add(cy(0.34, 0.38, 0.12, b, x, 0.9, z, 26)); T.add(cy(0.3, 0.3, 0.05, bd, x, 0.975, z, 26)); } T.add(rb(0.3, 0.3, 0.34, 0.04, b, 0.55, 0.92, -0.5)); const op = rb(0.02, 0.16, 0.22, 0.01, gl, 0.705, 0.95, -0.5); T.add(op);
  { const m = new THREE.Group(); m.add(rb(0.5, 0.12, 0.09, 0.02, dk, 0, 0, 0)); const c = cy(0.018, 0.018, 0.7, dk, 0.58, 0.01, 0, 10); c.rotation.z = Math.PI / 2; m.add(c); m.add(rb(0.16, 0.14, 0.12, 0.02, st, -0.02, -0.05, 0.11)); m.position.set(0.1, 1.17, 0.45); T.add(m); T.add(limb(V(-0.05, 0.96, 0.45), V(0.05, 1.12, 0.45), 0.03, 0.025, st, 10)); }
  // cesto trasero con bultos y bolas con cadena
  const wire = (a, c) => T.add(limb(a, c, 0.018, 0.018, st, 8)); for (const y of [0.32, 0.72]) { wire(V(-2.5, y, -1.2), V(-3.2, y, -1.1)); wire(V(-2.5, y, 1.2), V(-3.2, y, 1.1)); wire(V(-3.2, y, -1.1), V(-3.2, y, 1.1)); } for (let i = 0; i <= 8; i++) wire(V(-3.2, 0.32, -1.1 + i * 0.275), V(-3.2, 0.72, -1.1 + i * 0.275)); T.add(rb(0.62, 0.03, 2.1, 0.01, st, -2.86, 0.33, 0)); for (let i = 0; i < 4; i++) { const r = cy(0.15, 0.15, 0.44, mat([0x5e6248, 0x6e6650, 0x525640, 0x7a7058][i], { roughness: 0.95 }), -2.86, 0.5, -0.78 + i * 0.52, 18); r.rotation.x = Math.PI / 2; T.add(r); }
  for (let i = 0; i < 15; i++) { const z = -1.05 + i * 0.15; T.add(limb(V(-2.42, 0.24, z), V(-2.44, 0.02, z), 0.008, 0.008, st, 6)); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), st); bl.position.set(-2.44, 0.0, z); T.add(bl); }
  for (const s of [1, -1]) { T.add(cy(0.03, 0.04, 0.12, dk, -2.2, 0.88, s * 0.8, 10)); T.add(cy(0.006, 0.01, 2.6, dk, -2.2, 2.2, s * 0.8, 8)); } T.add(cy(0.05, 0.05, 0.36, b, 0.9, 0.72, 0.62, 12)); for (let i = 0; i < 4; i++) { const sm = cy(0.045, 0.045, 0.2, dk, 0.35 + i * 0.13, 0.62 - i * 0.03, 1.36 - i * 0.14, 12); sm.rotation.set(0.9, 0, -0.5); T.add(sm); }
  T.position.set(-0.35, 1.68, 0); g.add(T); g.add(rb(0.9, 0.05, 1.0, 0.02, bd, 2.0, 1.53, -0.5)); g.children.at(-1).rotation.z = -0.21; for (let i = 0; i < 6; i++) { const l = rb(0.06, 0.05, 0.9, 0.01, dk, 1.7 + i * 0.12, 1.61 - i * 0.025, -0.5); g.add(l); } g.userData = { turret: T, wheels }; return shadows(g); }

/* ======= torre de observación de la ONU: fuste de hormigón, cabina blanca acristalada, pasarela con barandilla, escalera, foco y rótulos ======= */
export function watchTower({ H = 7 } = {}) { const g = new THREE.Group(); const c = PMx(0xb4afa2), w = mat(0xc8cac4, { roughness: 0.6 }), st = mat(0x6a6e70, { roughness: 0.45, metalness: 0.7 }), gl = mat(0x20343c, { roughness: 0.08, clearcoat: 1 }), bl = mat(0x2f8ccc, { roughness: 0.55 });
  g.add(rb(3.6, 0.5, 3.6, 0.05, c, 0, 0.25, 0)); g.add(rb(2.1, H - 0.4, 2.1, 0.08, c, 0, 0.4 + (H - 0.4) / 2, 0)); for (let y = 1.7; y < H; y += 1.3) g.add(rb(2.13, 0.04, 2.13, 0.01, mat(0x8c887c, { roughness: 0.95 }), 0, y, 0)); g.add(rb(4.2, 0.22, 4.2, 0.04, c, 0, H + 0.1, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(limb(V(sx * 1.0, H - 1.1, sz * 1.0), V(sx * 1.85, H, sz * 1.85), 0.07, 0.07, st, 10));
  g.add(rb(2.9, 1.0, 2.9, 0.05, w, 0, H + 0.71, 0)); g.add(rb(2.7, 1.05, 2.7, 0.02, gl, 0, H + 1.73, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(rb(0.16, 1.1, 0.16, 0.02, w, sx * 1.34, H + 1.75, sz * 1.34)); for (const a of [0, 1, 2, 3]) { const q = new THREE.Group(); q.rotation.y = a * Math.PI / 2; for (const x of [-0.45, 0.45]) q.add(rb(0.06, 1.06, 0.05, 0.01, w, x, H + 1.73, 1.36)); const s = decal(1.5, 0.82, unBlk()); s.position.set(0, H + 0.72, 1.456); q.add(s); g.add(q); }
  g.add(rb(3.5, 0.18, 3.5, 0.05, w, 0, H + 2.34, 0)); g.add(rb(3.1, 0.1, 3.1, 0.03, bl, 0, H + 2.47, 0));
  const R = 2.02, y0 = H + 0.21; for (const a of [0, 1, 2, 3]) { const q = new THREE.Group(); q.rotation.y = a * Math.PI / 2; for (const y of [0.5, 1.0]) q.add(limb(V(-R, y0 + y, R), V(R, y0 + y, R), 0.02, 0.02, st, 8)); for (let i = 0; i < 5; i++) q.add(limb(V(-R + i * R / 2, y0, R), V(-R + i * R / 2, y0 + 1.0, R), 0.018, 0.018, st, 8)); g.add(q); }
  for (const s of [-1, 1]) g.add(limb(V(s * 0.24, 0.5, 1.28), V(s * 0.24, H + 1.1, 1.28), 0.025, 0.025, st, 8)); for (let y = 0.8; y < H; y += 0.32) g.add(limb(V(-0.24, y, 1.28), V(0.24, y, 1.28), 0.014, 0.014, st, 8)); for (let y = 1.4; y < H; y += 1.6) for (const s of [-1, 1]) g.add(limb(V(s * 0.24, y, 1.04), V(s * 0.24, y, 1.28), 0.016, 0.016, st, 6));
  const ant = cy(0.02, 0.035, 3.2, st, -1.1, H + 4.1, -1.1, 10); g.add(ant); for (let i = 0; i < 6; i++) g.add(rb(0.02, 0.02, 0.9 - i * 0.1, 0.006, st, -1.1 + i * 0.2, H + 5.3, -1.1)); g.add(rb(1.25, 0.03, 0.03, 0.008, st, -0.55, H + 5.3, -1.1)); for (const q of [0, 1, 2]) g.add(limb(V(-1.1, H + 4.6, -1.1), V(-1.1 + Math.cos(q * 2.09) * 0.55, H + 2.52, -1.1 + Math.sin(q * 2.09) * 0.55), 0.008, 0.008, st, 6)); const sl = new THREE.Group(); sl.add(cy(0.17, 0.14, 0.24, st, 0, 0, 0, 22)); const ln = new THREE.Mesh(new THREE.CircleGeometry(0.15, 22), glowMat(0xfff0d0, 1.0)); ln.rotation.x = -Math.PI / 2; ln.position.y = 0.123; sl.add(ln); sl.rotation.x = 1.25; sl.position.set(1.2, H + 2.76, 1.2); g.add(sl); g.add(cy(0.03, 0.03, 0.2, st, 1.2, H + 2.6, 1.15, 10));
  g.userData = { lens: ln, H }; return shadows(g); }
const PMx = c => mat(c, { roughness: 0.92 });
/* saco terrero, bidón azul de la Línea Azul, bloque de hormigón del muro */
export function sandbags(n = 8, rows = 4, r0 = 0) { const g = new THREE.Group(); const ms = [0xa8966c, 0x9c8a62, 0xb2a078].map(c => mat(c, { roughness: 0.97 })); for (let y = 0; y < rows; y++) for (let i = 0; i < n - (y % 2); i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), ms[(i * 7 + y * 3) % 3]); const P = b.geometry.attributes.position; for (let v = 0; v < P.count; v++) { const f = a => Math.sign(a) * Math.pow(Math.abs(a) * 2, 0.55) / 2; P.setXYZ(v, f(P.getX(v)) * 0.62, f(P.getY(v)) * 0.2, f(P.getZ(v)) * 0.36); } b.geometry.computeVertexNormals(); b.position.set((i - (n - 1) / 2 + (y % 2) * 0.5) * 0.6, 0.1 + y * 0.18, Math.sin(i * 3 + y) * 0.015); b.rotation.y = Math.sin(i * 5 + y * 2) * 0.05; g.add(b); } return shadows(g); }
export function blueBarrel() { const g = new THREE.Group(); const b = mat(0x1f7ab8, { roughness: 0.55, clearcoat: 0.15 }); const pr = [[0, 0], [0.285, 0], [0.295, 0.02], [0.285, 0.05], [0.285, 0.28], [0.3, 0.3], [0.285, 0.32], [0.285, 0.56], [0.3, 0.58], [0.285, 0.6], [0.285, 0.84], [0.295, 0.87], [0.285, 0.89], [0.27, 0.875], [0, 0.87]].map(p => new THREE.Vector2(...p)); const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 40), b); m.position.y = 0.72; g.add(m); g.add(rb(0.8, 0.3, 0.8, 0.05, PMx(0xb8b2a4), 0, 0.15, 0)); g.add(cy(0.07, 0.07, 0.44, mat(0x8a8e90, { roughness: 0.5, metalness: 0.6 }), 0, 0.5, 0, 14)); g.add(cy(0.16, 0.16, 0.02, mat(0x8a8e90, { roughness: 0.5, metalness: 0.6 }), 0, 0.715, 0, 20)); const t = unTex(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2875, 0.2875, 0.22, 24, 1, true, -0.62, 1.24), mat(0xffffff, { map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); c.position.y = 1.16; g.add(c); return shadows(g); }

/* ======= jeep de 1949 (tipo Willys). Morro hacia +x ======= */
export function jeep49({ col = 0x5a5c3e, un = false } = {}) { const g = new THREE.Group(); const b = mat(un ? 0xc4c4bc : col, { roughness: 0.6, side: THREE.DoubleSide }), dk = mat(0x1c1c1a, { roughness: 0.8 }), st = mat(0x6e7070, { roughness: 0.4, metalness: 0.7 }), cv = mat(0x6e6648, { roughness: 0.95 }), gl = mat(0xb8c8c8, { roughness: 0.05, transparent: true, opacity: 0.22 });
  for (const s of [1, -1]) { g.add(rb(3.0, 0.12, 0.08, 0.02, dk, 0, 0.5, s * 0.36)); g.add(rb(1.75, 0.5, 0.04, 0.02, b, -0.72, 0.84, s * 0.7)); g.add(rb(0.5, 0.16, 0.04, 0.02, b, 0.2, 0.68, s * 0.7)); g.add(rb(0.95, 0.04, 0.34, 0.02, b, 1.12, 0.84, s * 0.6)); g.add(rb(0.04, 0.24, 0.34, 0.02, b, 0.67, 0.73, s * 0.6)); const hl = cy(0.09, 0.09, 0.06, st, 1.585, 0.86, s * 0.3, 22); hl.rotation.z = Math.PI / 2; g.add(hl); const ln = new THREE.Mesh(new THREE.CircleGeometry(0.08, 22), mat(0xd8d4c0, { roughness: 0.15, clearcoat: 1 })); ln.rotation.y = Math.PI / 2; ln.position.set(1.617, 0.86, s * 0.3); g.add(ln); g.add(rb(0.5, 0.1, 0.46, 0.04, cv, -0.35, 0.8, s * 0.36)); const bk = rb(0.1, 0.48, 0.46, 0.04, cv, -0.62, 1.04, s * 0.36); bk.rotation.z = 0.14; g.add(bk); g.add(rb(0.06, 0.24, 0.06, 0.01, st, -0.35, 0.66, s * 0.36)); }
  g.add(rb(1.9, 0.05, 1.36, 0.02, b, -0.65, 0.58, 0)); g.add(rb(0.05, 0.5, 1.42, 0.02, b, -1.6, 0.84, 0)); g.add(facet([{ x: 0.3, p: [[0.5, 0.55], [0.56, 0.7], [0.5, 1.02], [0.3, 1.07]] }, { x: 1.55, p: [[0.42, 0.55], [0.46, 0.7], [0.42, 0.97], [0.26, 1.02]] }], b)); for (let i = 0; i < 9; i++) g.add(rb(0.02, 0.34, 0.035, 0.008, dk, 1.556, 0.78, -0.2 + i * 0.05)); g.add(rb(0.1, 0.12, 1.3, 0.03, st, 1.72, 0.54, 0)); g.add(rb(0.05, 0.46, 1.38, 0.02, b, 0.3, 0.83, 0));
  const ws = new THREE.Group(); for (const s of [-1, 1]) ws.add(rb(0.03, 0.52, 0.04, 0.01, b, 0, 0.26, s * 0.64)); ws.add(rb(0.03, 0.04, 1.32, 0.01, b, 0, 0.52, 0), rb(0.03, 0.04, 1.32, 0.01, b, 0, 0.02, 0), rb(0.03, 0.5, 0.03, 0.01, b, 0, 0.26, 0)); const pg = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.48), gl); pg.rotation.y = Math.PI / 2; pg.position.y = 0.26; ws.add(pg); ws.position.set(0.3, 1.06, 0); ws.rotation.z = 0.2; g.add(ws);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.013, 10, 34), dk); sw.rotation.y = Math.PI / 2; sw.rotation.z = 0; const swg = new THREE.Group(); swg.add(sw); for (let i = 0; i < 3; i++) { const a = i * 2.094; swg.add(limb(V(0, 0, 0), V(0, Math.cos(a) * 0.185, Math.sin(a) * 0.185), 0.008, 0.008, dk, 6)); } swg.rotation.z = 0.55; swg.position.set(0.02, 1.13, 0.36); g.add(swg); g.add(limb(V(0.02, 1.13, 0.36), V(0.32, 0.95, 0.36), 0.018, 0.018, dk, 8));
  const wheels = []; for (const x of [-1.05, 1.1]) for (const s of [1, -1]) { const w = carWheel(0.37, 0.17, { rim: un ? 0xb8b8b0 : col, spokes: 0 }); w.position.set(x, 0.37, s * 0.6); if (s < 0) w.rotation.y = Math.PI; g.add(w); wheels.push(w); } for (const x of [-1.05, 1.1]) g.add(limb(V(x, 0.37, -0.52), V(x, 0.37, 0.52), 0.04, 0.04, dk, 10)); const sp = carWheel(0.36, 0.16, { rim: un ? 0xb8b8b0 : col, spokes: 0 }); sp.rotation.y = -Math.PI / 2; sp.position.set(-1.72, 0.92, -0.28); g.add(sp); g.add(rb(0.14, 0.34, 0.24, 0.03, b, -1.7, 0.86, 0.36));
  if (un) for (const s of [1, -1]) { const d = decal(0.62, 0.34, unBlk()); d.position.set(-0.85, 0.86, s * 0.724); if (s < 0) d.rotation.y = Math.PI; g.add(d); } g.userData = { wheels, R: 0.37 }; return shadows(g); }

/* ======= olivo: tronco retorcido y hueco, ramas, copa de hojas sueltas (miles de hojitas con normal de copa) sobre un núcleo oscuro. far=true: versión ligera para el fondo ======= */
export function oliveTree({ H = 4.4, seed = 1, far = false } = {}) { const r = k => { const x = Math.sin(seed * 71.7 + k * 19.37) * 43758.5453; return x - Math.floor(x); }; const g = new THREE.Group(); const bark = mat(0x6a5c4a, { roughness: 0.97 }); const tH = H * 0.34;
  const tg = new THREE.CylinderGeometry(0.15 * H / 4.4, 0.27 * H / 4.4, tH, far ? 8 : 26, far ? 2 : 16); { const a = tg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i) / tH + 0.5, z = a.getZ(i); const an = Math.atan2(z, x) + y * 1.6, k = 1 + 0.2 * Math.sin(an * 3 + seed) + 0.1 * Math.sin(an * 7 + y * 6) + 0.35 * Math.pow(1 - y, 4); const R = Math.hypot(x, z) * k; const b = Math.atan2(z, x); a.setXYZ(i, Math.cos(b) * R + 0.1 * Math.sin(y * 2.6 + seed), y * tH - 0.05, Math.sin(b) * R + 0.08 * Math.sin(y * 3 + seed * 2)); } tg.computeVertexNormals(); } g.add(new THREE.Mesh(tg, bark)); const top = V(0.1 * Math.sin(2.6 + seed), tH - 0.1, 0.08 * Math.sin(3 + seed * 2));
  const tips = []; const nb = 6; for (let k = 0; k < nb; k++) { const a = k / nb * 6.28 + r(k) * 0.7, L = k === 0 ? 0.1 : 0.27 + r(k + 9) * 0.1; const e = V(Math.cos(a) * H * L, tH + H * (k === 0 ? 0.42 : 0.2 + r(k + 4) * 0.2), Math.sin(a) * H * L); const m = top.clone().lerp(e, 0.5).add(V(0, -0.12 * H * 0.3, 0)); g.add(limb(top, m, 0.1 * H / 4.4, 0.065 * H / 4.4, bark, far ? 6 : 10)); g.add(limb(m, e, 0.065 * H / 4.4, 0.025, bark, far ? 6 : 10)); tips.push([e, H * (0.17 + r(k + 30) * 0.05)]); }
  for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.6; tips.push([V(Math.cos(a) * H * 0.14, tH + H * (0.34 + 0.08 * r(k + 50)), Math.sin(a) * H * 0.14), H * 0.17]); }
  const core = mat(0x3c4630, { roughness: 1 }); for (const [p, R] of tips) { const ig = new THREE.IcosahedronGeometry(R * (far ? 1.06 : 0.8), far ? 2 : 2); const a = ig.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = 1 + 0.16 * Math.sin(x * 11 + seed) * Math.sin(y * 13) * Math.sin(z * 12 + 1); a.setXYZ(i, x * n, y * n * 0.82, z * n); } const nn = ig.attributes.normal; for (let i = 0; i < a.count; i++) { const v = V(a.getX(i), a.getY(i), a.getZ(i)).normalize(); nn.setXYZ(i, v.x, v.y, v.z); } const m = new THREE.Mesh(ig, far ? mat(0x64704c, { roughness: 1 }) : core); m.position.copy(p); g.add(m); }
  { const P = [], N = [], C = []; const c1 = new THREE.Color(0x707c56), c2 = new THREE.Color(0x98a482), c3 = new THREE.Color(0x56643e), c = new THREE.Color(); const per = far ? 60 : 420; let q = 0; for (const [p, R] of tips) for (let i = 0; i < per; i++) { q++; const u = r(q) * 2 - 1, a = r(q + 0.31) * 6.283, s = Math.sqrt(1 - u * u); const n = V(Math.cos(a) * s, u, Math.sin(a) * s); const rr = R * (0.78 + 0.34 * r(q + 0.77)); const o = V(p.x + n.x * rr, p.y + n.y * rr * 0.84, p.z + n.z * rr); const t = V(r(q + 0.11) - 0.5, r(q + 0.57) - 0.65, r(q + 0.91) - 0.5).addScaledVector(n, 0.45).normalize(); const w = t.clone().cross(V(r(q + 0.2) - 0.5, r(q + 0.4) - 0.5, r(q + 0.6) - 0.5)).normalize(); const L = (far ? 0.34 : 0.15) * (0.7 + 0.6 * r(q + 0.5)) * H / 4.4, W = L * (far ? 0.34 : 0.2); const A = o, B = o.clone().addScaledVector(t, L * 0.5).addScaledVector(w, W), D = o.clone().addScaledVector(t, L * 0.5).addScaledVector(w, -W), E = o.clone().addScaledVector(t, L); for (const v of [A, B, E, A, E, D]) { P.push(v.x, v.y, v.z); N.push(n.x, n.y * 0.9 + 0.25, n.z); } const k = r(q + 0.67); c.copy(k < 0.5 ? c1 : k < 0.8 ? c2 : c3).multiplyScalar(0.72 + 0.34 * (n.y * 0.5 + 0.5)); for (let j = 0; j < 6; j++) C.push(c.r, c.g, c.b); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.add(new THREE.Mesh(lg, mat(0xffffff, { vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }))); }
  return shadows(g); }

/* ================= 2 ene 2027: caza furtivo, lanzador móvil (TEL) de misil balístico, ambulancia, torres Azadi y Milad, azotea */
/* ala o deriva: dos cuerdas {le,te,t} unidas por un perfil aerodinámico; up = normal del plano */
export function foil(A, B, up, m, n = 8) { const g = loftGeo(n, 28, (u, v) => { const le = A.le.clone().lerp(B.le, u), te = A.te.clone().lerp(B.te, u), t = A.t + (B.t - A.t) * u; const top = v < 0.5, c = top ? 1 - v * 2 : (v - 0.5) * 2; const th = t * (1.48 * Math.sqrt(c + 1e-4) - 0.63 * c - 1.76 * c * c + 1.42 * c * c * c - 0.51 * c * c * c * c) * 0.95; return le.lerp(te, c).addScaledVector(up, top ? th : -th); }, { closed: true, capStart: true, capEnd: true }); const k = new THREE.Mesh(g, m); m.side = THREE.DoubleSide; return k; }
let _pan; const panelTex = () => _pan || (_pan = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#8c9197'; g.fillRect(0, 0, 1024, 1024); const r = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); }; for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r(i) < 0.5 ? '60,64,70' : '170,176,182'},${0.05 + r(i + 7) * 0.08})`; g.fillRect(r(i + 1) * 1000, r(i + 2) * 1000, 60 + r(i + 3) * 200, 40 + r(i + 4) * 120); } g.strokeStyle = 'rgba(40,44,50,.55)'; g.lineWidth = 2; for (let i = 0; i < 17; i++) { const x = 40 + i * 60 + r(i) * 20; g.beginPath(); g.moveTo(x, 0); let y = 0; while (y < 1024) { y += 50 + r(i + y) * 60; g.lineTo(x + (r(y + i) < 0.3 ? 12 : 0), y); } g.stroke(); } for (let i = 0; i < 9; i++) { const y = 60 + i * 110; g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } g.fillStyle = 'rgba(40,44,50,.5)'; for (let i = 0; i < 700; i++) g.fillRect(40 + Math.floor(r(i) * 17) * 60 + 6, r(i + 50) * 1024, 2, 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })());
/* caza furtivo monomotor: morro +x, 15,7 m de largo, 10,7 m de envergadura */
export function fighterJet({ col = 0xb4b8bc, stores = true } = {}) { const g = new THREE.Group(); const sk = () => mat(col, { map: panelTex(), roughness: 0.48, metalness: 0.35, clearcoat: 0.15 }); const dk = mat(0x15171a, { roughness: 0.6, metalness: 0.5 }), noz = mat(0x4a4642, { roughness: 0.4, metalness: 0.85 });
  const S = [[7.85, 0.03, 0.02, -0.02], [7.3, 0.27, 0.19, -0.19], [6.4, 0.55, 0.42, -0.4], [5.2, 0.8, 0.66, -0.58], [3.9, 1.0, 0.86, -0.7], [2.6, 1.3, 0.98, -0.8], [0.8, 1.55, 1.0, -0.88], [-1.5, 1.55, 0.94, -0.88], [-3.6, 1.35, 0.8, -0.78], [-5.2, 0.98, 0.68, -0.68], [-6.2, 0.68, 0.6, -0.6]];
  const at = x => { let i = 0; while (i < S.length - 2 && x < S[i + 1][0]) i++; const a = S[i], b = S[i + 1]; let u = (a[0] - x) / (a[0] - b[0]); u = u * u * (3 - 2 * u) * 0.35 + u * 0.65; return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * u); };
  const body = new THREE.Mesh(loftGeo(70, 44, (u, v) => { const x = 7.85 - u * 14.05, [w, t, b] = at(x), a = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = 0.84; const sg = q => Math.sign(q) * Math.pow(Math.abs(q), n); return V(x, sg(s) * (s > 0 ? t : -b), sg(c) * w); }, { closed: true, capStart: true, capEnd: true }), sk()); body.material.side = THREE.DoubleSide; g.add(body);
  // tomas de aire laterales con boca oscura inclinada
  for (const s of [-1, 1]) { const po = new THREE.Mesh(loftGeo(16, 24, (u, v) => { const a = v * Math.PI * 2, x = 3.7 - u * 4.6, k = Math.sin(Math.min(1, 1 - u) * Math.PI / 2); const c = Math.cos(a), q = Math.sin(a), sg = y => Math.sign(y) * Math.pow(Math.abs(y), 0.55); return V(x - (u < 0.05 ? sg(q) * 0.22 : 0), 0.0 + sg(q) * 0.56 * (0.5 + 0.5 * k), s * (1.2 + sg(c) * 0.42 * k)); }, { closed: true }), sk()); po.material.side = THREE.DoubleSide; g.add(po); dk.side = THREE.DoubleSide; const mo = new THREE.Mesh(loftGeo(1, 24, (u, v) => { const a = v * Math.PI * 2, r = (1 - u) * 0.96, sg = y => Math.sign(y) * Math.pow(Math.abs(y), 0.55); const q = sg(Math.sin(a)), c = sg(Math.cos(a)); return V(3.66 - q * r * 0.22 - 0.06, q * 0.56 * r, s * (1.2 + c * 0.42 * r)); }, { closed: true }), dk); g.add(mo); }
  // cabina: burbuja de cristal ahumado con arco
  const cg = new THREE.Mesh(loftGeo(26, 24, (u, v) => { const x = 6.1 - u * 3.1, k = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.62); const a = v * Math.PI; return V(x, at(x)[1] * 0.72 + Math.sin(a) * 0.72 * k + (u - 0.3) * 0.12, Math.cos(a) * 0.47 * k); }), new THREE.MeshPhysicalMaterial({ color: 0x3a2c14, roughness: 0.06, metalness: 0.55, clearcoat: 1, side: THREE.DoubleSide })); g.add(cg);
  for (const s of [-1, 1]) { const up = V(0, 1, 0);
    g.add(foil({ le: V(2.9, 0.12, s * 1.1), te: V(-3.5, 0.06, s * 1.1), t: 0.2 }, { le: V(-1.95, 0.1, s * 5.35), te: V(-3.05, 0.08, s * 5.35), t: 0.05 }, up, sk()));
    g.add(foil({ le: V(-3.9, 0.02, s * 0.9), te: V(-6.7, 0.0, s * 0.95), t: 0.12 }, { le: V(-6.1, 0.02, s * 3.35), te: V(-7.35, 0.0, s * 3.35), t: 0.04 }, up, sk()));
    const n = V(0, -0.42, s * 0.9).normalize(); g.add(foil({ le: V(-2.5, 0.5, s * 0.95), te: V(-5.7, 0.4, s * 0.9), t: 0.12 }, { le: V(-4.9, 2.55, s * 1.95), te: V(-6.35, 2.5, s * 1.95), t: 0.04 }, n, sk()));
    if (stores) for (const z of [2.5, 3.7]) { g.add(rb(1.5, 0.34, 0.1, 0.04, mat(0x7c8186, { roughness: 0.5, metalness: 0.3 }), -1.0 - (z - 2.5) * 0.9, -0.14, s * z)); const bm = new THREE.Mesh(new THREE.LatheGeometry([[0, -1.25], [0.11, -1.2], [0.15, -0.7], [0.17, 0.3], [0.14, 0.9], [0.06, 1.25], [0, 1.3]].map(p => new THREE.Vector2(...p)), 20), mat(0x555a4c, { roughness: 0.55 })); bm.rotation.z = -Math.PI / 2; bm.position.set(-1.0 - (z - 2.5) * 0.9, -0.44, s * z); g.add(bm); for (let k = 0; k < 4; k++) { const f = rb(0.42, 0.02, 0.5, 0.008, mat(0x4a4e42, { roughness: 0.6 }), -2.05 - (z - 2.5) * 0.9, -0.44, s * z); f.rotation.x = k * Math.PI / 4; if (k < 2) g.add(f); } } }
  // tobera con pétalos dentados y fuego interior
  const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 1.0, 30, 1, true), noz); noz.side = THREE.DoubleSide; nz.rotation.z = Math.PI / 2; nz.position.x = -6.65; g.add(nz); for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2; const p = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), noz); p.position.set(-7.22, Math.sin(a) * 0.5, Math.cos(a) * 0.5); p.rotation.z = Math.PI / 2; g.add(p); }
  const hot = new THREE.Mesh(new THREE.CircleGeometry(0.46, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.62, 0.22), toneMapped: false, side: THREE.DoubleSide })); hot.rotation.y = -Math.PI / 2; hot.position.x = -6.85; g.add(hot); g.userData = { hot }; return shadows(g); }

/* lanzador móvil 8x8 con mesa de lanzamiento trasera; mesa en userData.pad (apoyo de la base del misil vertical) */
export function telLauncher({ col = 0xa08c66 } = {}) { const g = new THREE.Group(); const ct = camoTex('arid'); const p = mat(0xffffff, { map: ct, roughness: 0.85 }), p2 = mat(col, { roughness: 0.8 }), dk = mat(0x1b1c1b, { roughness: 0.7 }), st = mat(0x8a8e90, { roughness: 0.35, metalness: 0.85 });
  for (const s of [-1, 1]) g.add(rb(10.6, 0.36, 0.2, 0.03, dk, -0.1, 1.12, s * 0.5)); for (const x of [-5, -3.2, -1.2, 0.6, 2.4, 4.4]) g.add(rb(0.2, 0.28, 0.9, 0.03, dk, x, 1.12, 0));
  const wh = []; for (const x of [4.0, 2.35, -1.7, -3.2]) { const ax = cy(0.09, 0.09, 2.3, st, x, 0.62, 0, 14); ax.rotation.x = Math.PI / 2; g.add(ax); for (const s of [-1, 1]) { const w = carWheel(0.62, 0.42, { rim: col, spokes: 0 }); w.position.set(x, 0.62, s * 1.12); if (s < 0) w.rotation.y = Math.PI; g.add(w); wh.push(w); g.add(rb(0.16, 0.36, 0.12, 0.02, dk, x, 0.88, s * 0.52)); } }
  for (const [x, l] of [[3.18, 3.1], [-2.45, 3.1]]) for (const s of [-1, 1]) g.add(rb(l, 0.06, 0.62, 0.02, p2, x, 1.34, s * 1.12));
  // cabina doble con luna central, faros, parachoques, escalera y focos
  for (const s of [-1, 1]) { g.add(rb(1.95, 1.5, 0.92, 0.1, p, 4.45, 2.1, s * 0.84)); const ws = rb(0.05, 0.62, 0.74, 0.02, glassCar(), 5.42, 2.4, s * 0.84); g.add(ws); for (const x of [4.0, 4.85]) g.add(rb(0.66, 0.56, 0.05, 0.02, glassCar(), x, 2.42, s * 1.3)); g.add(rb(0.02, 1.2, 0.02, 0.005, dk, 4.43, 2.05, s * 1.305)); g.add(rb(0.2, 0.04, 0.05, 0.015, st, 4.62, 1.98, s * 1.31)); const fl = cy(0.13, 0.13, 0.08, st, 5.46, 1.62, s * 0.95, 20); fl.rotation.z = Math.PI / 2; g.add(fl); const ln = cy(0.1, 0.1, 0.03, mat(0xb8b8a8, { roughness: 0.1, clearcoat: 1 }), 5.5, 1.62, s * 0.95, 20); ln.rotation.z = Math.PI / 2; g.add(ln); g.add(rb(0.05, 0.36, 0.2, 0.03, dk, 5.2, 2.45, s * 1.5)); g.add(rb(0.04, 0.04, 0.22, 0.01, st, 5.2, 2.6, s * 1.4)); }
  g.add(rb(0.3, 0.34, 2.5, 0.05, dk, 5.55, 1.2, 0)); g.add(rb(1.2, 0.9, 0.78, 0.05, p2, 4.2, 1.75, 0)); g.add(rb(0.9, 1.35, 2.3, 0.06, p, 2.75, 2.03, 0)); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(rb(0.7, 0.05, 0.03, 0.01, dk, 2.75, 1.6 + i * 0.14, s * 1.155));
  // plataforma con cajones, bastidor elevador tumbado y cilindros
  g.add(rb(7.4, 0.1, 2.3, 0.02, p2, -1.5, 1.42, 0)); for (const s of [-1, 1]) { for (const x of [0.9, -0.2]) g.add(rb(1.0, 0.62, 0.6, 0.03, p, x, 1.0, s * 1.0)); g.add(rb(6.6, 0.24, 0.16, 0.03, p2, -1.3, 1.95, s * 0.52)); g.add(rb(0.24, 0.5, 0.2, 0.03, p2, -4.5, 1.7, s * 0.52)); g.add(rb(0.24, 0.5, 0.2, 0.03, p2, 1.6, 1.7, s * 0.52)); const c = cy(0.1, 0.1, 2.6, p2, -1.4, 1.66, s * 0.3, 14); c.rotation.z = Math.PI / 2; g.add(c); const c2 = cy(0.055, 0.055, 1.4, st, 0.55, 1.66, s * 0.3, 14); c2.rotation.z = Math.PI / 2; g.add(c2); }
  for (let i = 0; i < 7; i++) g.add(rb(0.12, 0.12, 1.0, 0.02, p2, -4.3 + i * 1.0, 1.95, 0)); for (const x of [-3.4, -0.6]) { const cl = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 10, 24, Math.PI), p2); cl.rotation.y = Math.PI / 2; cl.rotation.x = 0; cl.rotation.z = Math.PI; cl.position.set(x, 2.5, 0); g.add(cl); }
  for (const x of [1.45, -5.0]) for (const s of [-1, 1]) { g.add(rb(0.22, 0.22, 1.0, 0.03, p2, x, 1.05, s * 1.0)); g.add(cy(0.1, 0.1, 0.66, p2, x, 0.82, s * 1.48, 14)); g.add(cy(0.06, 0.06, 0.5, st, x, 0.32, s * 1.48, 14)); g.add(cy(0.3, 0.34, 0.08, p2, x, 0.04, s * 1.48, 20)); }
  // mesa de lanzamiento detrás: anillo, deflector de llama y gatos
  const tb = new THREE.Group(); tb.position.set(-6.1, 0, 0); g.add(tb); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 12, 32), dk); rg.rotation.x = Math.PI / 2; rg.position.y = 1.2; tb.add(rg); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; tb.add(cy(0.07, 0.07, 1.1, st, Math.cos(a) * 0.62, 0.62, Math.sin(a) * 0.62, 12)); tb.add(cy(0.2, 0.24, 0.07, dk, Math.cos(a) * 0.62, 0.035, Math.sin(a) * 0.62, 16)); tb.add(rb(0.22, 0.14, 0.14, 0.02, dk, Math.cos(a) * 0.5, 1.3, Math.sin(a) * 0.5)); } const df = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.5, 4), dk); df.position.y = 0.27; df.rotation.y = Math.PI / 4; tb.add(df); for (const s of [-1, 1]) tb.add(rb(1.2, 0.18, 0.14, 0.02, dk, 0.6, 1.12, s * 0.5));
  g.userData = { pad: V(-6.1, 1.37, 0), wheels: wh }; return shadows(g); }

/* furgón ambulancia: morro +x */
export function ambulance({ col = 0xd0cec8 } = {}) { const g = new THREE.Group(); const w = mat(col, { roughness: 0.32, clearcoat: 0.7 }), rd = mat(0xa8201c, { roughness: 0.4, clearcoat: 0.5 }), dk = mat(0x17181a, { roughness: 0.6 }), st = mat(0x9a9ea2, { roughness: 0.3, metalness: 0.8 }); const R = 0.37, fx = 1.85, rx = -1.55, ar = R + 0.07;
  const lower = profileShape([[-2.75, 0.42], [-2.8, 2.5], [0.75, 2.56], [1.35, 2.38], [2.05, 1.5], [2.75, 1.22], [2.9, 0.95], [2.9, 0.42], [fx + ar, 0.42], { arc: [fx, R, ar] }, [rx + ar, 0.42], { arc: [rx, R, ar] }]); g.add(extrudeX(lower, 2.0, w, 0.09)); g.add(wheelWell(fx, R, ar - 0.01, 0.97)); g.add(wheelWell(rx, R, ar - 0.01, 0.97));
  for (const x of [fx, rx]) for (const s of [-1, 1]) { const q = carWheel(R, 0.24, { rim: 0x9a9ea2, spokes: 5 }); q.position.set(x, R, s * 0.9); if (s < 0) q.rotation.y = Math.PI; g.add(q); }
  const dx = 0.7, dy = 0.88, ln = Math.hypot(dx, dy); const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.7, ln * 0.86), glassCar()); ws.position.set(1.7 + 0.09 * dy / ln + 0.006, 1.94 + 0.09 * dx / ln + 0.006, 0); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-Math.atan2(dx, dy)); g.add(ws);
  const sw = profileShape([[0.55, 1.6], [0.55, 2.28], [1.2, 2.24], [1.72, 1.6]]); for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(sw), glassCar()); m.position.z = s * 1.006; if (s < 0) { m.rotation.y = Math.PI; m.scale.x = -1; } g.add(m); g.add(rb(1.15, 0.5, 0.02, 0.03, glassCar(), -0.55, 1.95, s * 1.0)); g.add(rb(1.1, 0.5, 0.02, 0.03, mat(0xb0b4b4, { roughness: 0.5 }), -2.0, 1.95, s * 1.0)); g.add(rb(5.3, 0.2, 0.02, 0.008, rd, 0.02, 1.34, s * 1.0)); g.add(rb(3.2, 0.06, 0.02, 0.008, rd, -1.05, 1.14, s * 1.0)); for (const x of [0.42, 1.55]) g.add(rb(0.014, 1.55, 0.016, 0.004, dk, x - (x > 1 ? 0.0 : 0), 1.3, s * 1.0)); g.add(rb(0.2, 0.04, 0.05, 0.015, dk, 0.62, 1.5, s * 1.02));
    const sl = new THREE.Group(); for (let k = 0; k < 3; k++) { const b = rb(0.13, 0.44, 0.014, 0.01, mat(0x1c4a94, { roughness: 0.4 }), 0, 0, 0); b.rotation.z = k * Math.PI / 3; sl.add(b); } sl.position.set(-2.0, 1.95, s * 1.018); g.add(sl); g.add(rb(0.05, 0.3, 0.2, 0.04, dk, 1.62, 1.72, s * 1.16)); g.add(rb(0.05, 0.05, 0.14, 0.01, dk, 1.62, 1.66, s * 1.04)); const hl = rb(0.12, 0.2, 0.42, 0.04, mat(0xb4b8b8, { roughness: 0.08, clearcoat: 1 }), 2.93, 1.0, s * 0.68); g.add(hl); g.add(rb(0.03, 0.3, 0.12, 0.01, rd, -2.89, 1.3, s * 0.88)); }
  g.add(rb(0.16, 0.26, 1.9, 0.05, dk, 2.96, 0.55, 0)); g.add(rb(0.06, 0.18, 0.8, 0.02, dk, 2.98, 1.0, 0)); g.add(rb(0.16, 0.2, 1.9, 0.04, dk, -2.9, 0.55, 0)); g.add(rb(0.02, 1.8, 0.016, 0.004, dk, -2.9, 1.5, 0)); for (const s of [-1, 1]) g.add(rb(0.02, 0.5, 0.66, 0.02, glassCar(), -2.9, 1.95, s * 0.45));
  g.add(rb(0.34, 0.06, 1.5, 0.02, dk, 0.45, 2.66, 0)); const bar = []; for (const s of [-1, 1]) { const m = new THREE.MeshBasicMaterial({ color: 0x1a3aa8 }); const b = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.14, 0.58, 3, 0.05), m); b.position.set(0.45, 2.76, s * 0.4); g.add(b); bar.push(m); } g.userData = { bar, blink: t => { bar.forEach((m, i) => { const on = Math.sin(t * 15 + i * Math.PI) > 0; m.color.set(i ? 0xd02818 : 0x2050e0).multiplyScalar(on ? 1.1 : 0.25); }); } }; shadows(g); return g; }

/* torre Azadi de Teherán (1971): mármol claro, gran arco, 45 m de alto */
export function azadiTower() { const g = new THREE.Group(); const tx = canvasTex(1024, 1024, (q, w, h) => { q.fillStyle = '#c6c1b4'; q.fillRect(0, 0, w, h); const r = i => { const x = Math.sin(i * 77.7 + 1.3) * 43758.5453; return x - Math.floor(x); }; for (let y = 0; y < 32; y++) for (let x = 0; x < 20; x++) { const v = 184 + Math.round(r(x + y * 31) * 22); q.fillStyle = `rgb(${v},${v - 4},${v - 16})`; q.fillRect(x * 51.2 + (y % 2) * 25.6 + 1, y * 32 + 1, 49, 30); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; const mb = mat(0xd2cec4, { map: tx, roughness: 0.55, side: THREE.DoubleSide }), in_ = mat(0x8fb0b0, { roughness: 0.5, side: THREE.DoubleSide }), dk = mat(0x2a3038, { roughness: 0.3 });
  const H = 42, wo = y => 9.2 + 23.5 * Math.exp(-y / 8.2) - 0.02 * y, dd = y => 6.8 + 13.5 * Math.exp(-y / 8.5), AT = 21, wi = y => y >= AT ? 0 : 11.5 * Math.pow(1 - Math.pow(y / AT, 1.7), 0.62); const N = 60, K = 10;
  const sheet = (f, m, nu, nv) => { g.add(new THREE.Mesh(loftGeo(nu, nv, f), m)); };
  for (const s of [-1, 1]) { for (const z of [-1, 1]) { const ge = loftGeo(N, K, (u, v) => { const y = Math.pow(u, 1.15) * H, a = wi(y), b = wo(y), x = a + (b - a) * v; return V(s * x, y, z * (dd(y) - 0.9 * Math.sin(v * Math.PI) * (1 - u) * 0.0)); }); const uv = ge.attributes.uv, ps = ge.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 14, ps.getY(i) / 14); g.add(new THREE.Mesh(ge, mb)); }
    const so = loftGeo(N, 6, (u, v) => { const y = Math.pow(u, 1.15) * H; return V(s * wo(y), y, (v * 2 - 1) * dd(y)); }); { const uv = so.attributes.uv, ps = so.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getZ(i) / 14, ps.getY(i) / 14); } g.add(new THREE.Mesh(so, mb)); sheet((u, v) => { const y = u * AT * 0.9999; return V(s * wi(y), y, (v * 2 - 1) * (dd(y) - 0.02)); }, in_, 40, 6);
    // nervios que suben por las patas y flanquean el arco
    for (const z of [-1, 1]) for (const k of [0.0, 0.34, 0.68, 1.0]) { const pts = []; for (let i = 0; i <= 26; i++) { const y = Math.pow(i / 26, 1.15) * H; const a = wi(y) + 0.25, b = wo(y) - 0.25; pts.push(V(s * (a + (b - a) * k), y, z * (dd(y) + 0.06))); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.3, 8), mb)); } }
  // segundo arco apuntado, friso turquesa y remate con almenas
  for (const z of [-1, 1]) { for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, y = 12 + u * 17.5; pts.push(V(s * 10.2 * Math.pow(1 - Math.pow(u, 1.8), 0.6), y, z * (dd(y) + 0.12))); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.28, 8), in_)); } for (let i = 0; i < 4; i++) for (const s of [-1, 1]) if (i < 3 || s > 0) g.add(rb(0.7, 5.2, 0.3, 0.1, dk, s * (i === 3 ? 0 : 1.5 + i * 2.1), 35.2, z * (dd(35) - 0.02))); }
  g.add(rb(2 * wo(H) + 0.8, 1.3, 2 * dd(H) + 0.8, 0.2, mb, 0, H + 0.6, 0)); for (let i = 0; i < 8; i++) for (const z of [-1, 1]) g.add(rb(1.2, 1.5, 0.8, 0.12, mb, -7.4 + i * 2.1, H + 1.9, z * (dd(H) - 0.1))); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.add(rb(0.8, 1.5, 1.2, 0.12, mb, s * (wo(H) - 0.1), H + 1.9, -5 + i * 2.5)); const dm = new THREE.Mesh(new THREE.SphereGeometry(4.2, 32, 14, 0, 7, 0, Math.PI / 2), in_); dm.position.y = H + 1.2; dm.scale.y = 0.75; g.add(dm);
  return shadows(g); }

/* torre Milad (435 m): fuste octogonal, cabeza de doce plantas con ventanas iluminadas, antena */
export function miladTower() { const g = new THREE.Group(); const c = mat(0x9a968e, { roughness: 0.85 }), dk = mat(0x3a3e44, { roughness: 0.4, metalness: 0.5 }); const sh = new THREE.Mesh(new THREE.LatheGeometry([[24, 0], [17, 14], [14, 40], [12.5, 120], [11.5, 246]].map(p => new THREE.Vector2(...p)), 8), c); c.flatShading = true; g.add(sh); g.add(cy(46, 50, 12, mat(0x8a867e, { roughness: 0.8 }), 0, 6, 0, 32));
  const wt = canvasTex(1024, 256, (q, w, h) => { q.fillStyle = '#1a1e26'; q.fillRect(0, 0, w, h); const r = i => { const x = Math.sin(i * 47.7) * 43758.5453; return x - Math.floor(x); }; for (let y = 0; y < 7; y++) for (let x = 0; x < 64; x++) { q.fillStyle = r(x + y * 64) < 0.62 ? '#c89a58' : '#39404a'; q.fillRect(x * 16 + 2, y * 36 + 6, 12, 22); } }); const pm = new THREE.MeshBasicMaterial({ map: wt, color: 0xb8b4ac }); const pod = new THREE.Mesh(new THREE.LatheGeometry([[13, 244], [22, 254], [29, 266], [29.5, 284], [26, 290]].map(p => new THREE.Vector2(...p)), 40), pm); g.add(pod); for (const y of [254, 260, 266, 272, 278, 284]) { const t = new THREE.Mesh(new THREE.TorusGeometry(y < 262 ? 24 + (y - 254) * 0.55 : 29.6, 0.7, 8, 40), dk); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); } g.add(cy(20, 26, 6, c, 0, 293, 0, 40)); g.add(cy(12, 18, 12, dk, 0, 302, 0, 32)); g.add(cy(4, 6, 40, c, 0, 328, 0, 12)); g.add(cy(2, 3.4, 45, mat(0xa84a34, { roughness: 0.6 }), 0, 370, 0, 10)); g.add(cy(0.6, 1.6, 43, mat(0xb8b4ac, { roughness: 0.6 }), 0, 413, 0, 8)); g.userData = { beacon: V(0, 436, 0) }; return g; }
/* enfriador evaporativo de azotea (típico de Teherán) y antena parabólica */
export function roofCooler(seed = 1) { const g = new THREE.Group(); const m = mat(0xa8aaa4, { roughness: 0.55, metalness: 0.4 }), dk = mat(0x3a3c3c, { roughness: 0.7 }), fr = mat(0x5a5048, { roughness: 0.6, metalness: 0.5 }); for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) g.add(rb(0.05, 0.4, 0.05, 0.01, fr, x, 0.2, z)); g.add(rb(1.0, 1.0, 1.0, 0.03, m, 0, 0.9, 0)); for (const [ry] of [[0], [Math.PI / 2], [-Math.PI / 2]]) { const q = new THREE.Group(); q.rotation.y = ry; for (let i = 0; i < 9; i++) { const l = rb(0.84, 0.035, 0.05, 0.008, dk, 0, 0.54 + i * 0.09, 0.5); l.rotation.x = 0.5; q.add(l); } g.add(q); } g.add(rb(0.42, 0.42, 0.7, 0.02, m, 0, 0.9, -0.82)); g.add(rb(0.42, 0.9, 0.42, 0.02, m, 0, 0.47, -1.12)); return shadows(g); }
export function satDish() { const g = new THREE.Group(); const m = mat(0xb0b0aa, { roughness: 0.5, side: THREE.DoubleSide }), st = mat(0x6a6e70, { roughness: 0.4, metalness: 0.7 }); g.add(rb(0.5, 0.06, 0.5, 0.02, st, 0, 0.03, 0)); g.add(cy(0.03, 0.03, 0.8, st, 0, 0.42, 0, 12)); const d = new THREE.Group(); const p = []; for (let i = 0; i <= 12; i++) { const r = i / 12 * 0.5; p.push(new THREE.Vector2(r, r * r * 0.55)); } d.add(new THREE.Mesh(new THREE.LatheGeometry(p, 36), m)); const a = V(0, 0.55, 0); for (let k = 0; k < 3; k++) { const q = k / 3 * Math.PI * 2; d.add(limb(V(Math.cos(q) * 0.48, 0.13, Math.sin(q) * 0.48), a, 0.008, 0.008, st, 6)); } d.add(cy(0.03, 0.04, 0.1, st, 0, 0.55, 0, 12)); d.position.y = 0.85; d.rotation.x = 0.85; g.add(d); return shadows(g); }
