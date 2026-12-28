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
