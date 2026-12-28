/* Tratado Cero · fx.js — capa "cine" para las escenas de los Shorts.
   - Ocean: olas Gerstner procedurales (vértice + normales por píxel), espuma en crestas y estela,
            reflejo plano real (cámara espejo) distorsionado por las olas, Fresnel y brillo del sol.
   - pbr(kind): texturas PBR generadas (albedo + rugosidad + normal) para acero pintado, cubierta, arena…
   - halo(): luces con brillo (sprite con núcleo, halo y destello) que el bloom remata.
   - volCone()/volBeam(): luz volumétrica (conos y haces de ventana) + motas de polvo.
   - godRays: rayos de sol en postproceso (blur radial desde el sol, ocluido por la geometría).
   - grade: corrección de color final (lift/gamma/gain, curva, split-toning, saturación, viñeta, grano). */
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }';

/* ---------------- Gerstner waves ---------------- */
export const G = 2.4;  // gravity in scene units (1 u ≈ 4 m)
export const WAVES = [ // [dirDeg, wavelength, steepness]
  [18, 46, 0.16], [64, 29, 0.15], [-26, 19, 0.13], [104, 14, 0.11], [38, 9.5, 0.08], [-70, 7, 0.06]];
const WV = WAVES.map(([d, L, s]) => { const a = d * Math.PI / 180, k = 2 * Math.PI / L; return { dx: Math.cos(a), dz: Math.sin(a), k, c: Math.sqrt(G / k), amp: s / k, s }; });
export function waveH(x, z, t, scale = 1) { let h = 0; for (const w of WV) h += w.amp * Math.sin(w.k * (w.dx * x + w.dz * z - w.c * t)); return h * scale; }
export function waveTilt(x, z, t, scale = 1) { let nx = 0, nz = 0; for (const w of WV) { const c = Math.cos(w.k * (w.dx * x + w.dz * z - w.c * t)) * w.s; nx -= w.dx * c; nz -= w.dz * c; } return { rx: nz * scale, rz: -nx * scale }; }

const glslWaves = () => {
  let s = `const int NW=${WV.length};\nvec4 WAV[${WV.length}];\nvoid initW(){\n`;
  WV.forEach((w, i) => { s += `  WAV[${i}]=vec4(${w.dx.toFixed(5)},${w.dz.toFixed(5)},${w.k.toFixed(5)},${w.s.toFixed(4)});\n`; });
  return s + '}\n';
};

export function Ocean(renderer, scene, cam, { size = 1800, seg = 400, deep = 0x08283a, scatter = 0x1c7d86, rt = [540, 960], amp = 1 } = {}) {
  /* non-uniform grid: dense near the centre (the camera), coarse far away */
  const geo = new THREE.BufferGeometry(); const n = seg + 1, pos = new Float32Array(n * n * 3), idx = [];
  const f = u => Math.sign(u) * Math.pow(Math.abs(u), 1.7) * size / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 3; pos[k] = f(i / seg * 2 - 1); pos[k + 1] = 0; pos[k + 2] = f(j / seg * 2 - 1); }
  for (let j = 0; j < seg; j++) for (let i = 0; i < seg; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), size);

  const target = new THREE.WebGLRenderTarget(rt[0], rt[1], { type: THREE.HalfFloatType, samples: 2 });
  const tm = new THREE.Matrix4();
  const U = {
    t: { value: 0 }, amp: { value: amp }, tRef: { value: target.texture }, texM: { value: tm },
    deep: { value: new THREE.Color(deep) }, scatter: { value: new THREE.Color(scatter) },
    sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(1, 0.8, 0.6) }, sunK: { value: 1 },
    skyCol: { value: new THREE.Color(0.5, 0.5, 0.6) }, fogCol: { value: new THREE.Color() }, fogNF: { value: new THREE.Vector2(100, 500) },
    refK: { value: 1 }, foamK: { value: 1 }, microK: { value: 1 },
    ships: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, shipsB: { value: [new THREE.Vector2(0, 0), new THREE.Vector2(0, 0)] },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: U, fog: false, lights: false,
    vertexShader: glslWaves() + `
uniform float t, amp; uniform mat4 texM;
varying vec3 vW; varying vec2 vP; varying vec4 vRef; varying float vH;
void main(){ initW(); vec4 wp=modelMatrix*vec4(position,1.0); vec2 p=wp.xz; vec3 d=vec3(0.0);
  for(int i=0;i<NW;i++){ vec4 w=WAV[i]; float c=sqrt(${G.toFixed(3)}/w.z); float f=w.z*(dot(w.xy,p)-c*t); float a=w.w/w.z*amp;
    d.x+=w.x*a*cos(f)*0.6; d.z+=w.y*a*cos(f)*0.6; d.y+=a*sin(f); }
  vP=p; vH=d.y; vec3 W=vec3(p.x+d.x, d.y, p.y+d.z); vW=W;
  vRef=texM*vec4(p.x,0.0,p.y,1.0);
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.0); }`,
    fragmentShader: glslWaves() + `
uniform float t, amp, sunK, refK, foamK, microK; uniform sampler2D tRef;
uniform vec3 deep, scatter, sunDir, sunCol, skyCol, fogCol; uniform vec2 fogNF;
uniform vec4 ships[2]; uniform vec2 shipsB[2];
varying vec3 vW; varying vec2 vP; varying vec4 vRef; varying float vH;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*vnoise(p); p*=2.03; a*=0.5; } return v; }
void main(){ initW();
  vec3 V=cameraPosition-vW; float dist=length(V); V/=dist;
  /* normal from the Gerstner waves (analytic), per pixel */
  vec3 N=vec3(0.0,1.0,0.0);
  for(int i=0;i<NW;i++){ vec4 w=WAV[i]; float c=sqrt(${G.toFixed(3)}/w.z); float f=w.z*(dot(w.xy,vP)-c*t); float s=w.w*amp;
    N.x-=w.x*s*cos(f); N.z-=w.y*s*cos(f); N.y-=0.6*s*sin(f)*0.35; }
  /* micro ripples (capillary waves), faded with distance to avoid shimmer */
  float mf=exp(-dist/140.0)*microK;
  for(int i=0;i<7;i++){ float fi=float(i); float ang=fi*2.399+0.7; vec2 dd=vec2(cos(ang),sin(ang)); float k=6.2831/(0.55+fi*0.42); float c=sqrt(${G.toFixed(3)}/k)*1.4;
    float f=k*(dot(dd,vP)-c*t)+fi*1.7; float s=0.055*mf; N.x-=dd.x*s*cos(f); N.z-=dd.y*s*cos(f); }
  N=normalize(N);
  float NV=max(dot(N,V),0.0);
  float F=0.02+0.98*pow(1.0-NV,5.0);
  /* planar reflection, distorted by the waves */
  vec4 rc=vRef; rc.xy+=N.xz*rc.w*0.035;
  vec3 refl=texture2DProj(tRef,rc).rgb;
  if(any(isnan(refl))||any(isinf(refl))||rc.w<=0.0) refl=skyCol; refl=min(refl,vec3(6.0));
  refl=mix(skyCol,refl,refK);
  /* water body: deep colour + subsurface scatter on the sunlit side of crests */
  float crest=clamp(vH/(2.6*amp)+0.5,0.0,1.6);
  float sss=pow(max(dot(V,-sunDir+N*0.6),0.0),3.0)*crest;
  vec3 body=deep*(0.7+0.3*max(dot(N,sunDir),0.0))*sunK + scatter*(0.08*crest+0.22*sss)*sunK;
  vec3 col=mix(body,refl,F);
  /* sun: tight glint + broad sheen */
  vec3 H=normalize(sunDir+V); float nh=max(dot(N,H),0.0);
  float rough=mix(1.0,0.35,exp(-dist/220.0));
  col+=sunCol*sunK*(pow(nh,900.0*rough)*5.0+pow(nh,90.0)*0.10);
  /* foam: crests + ship wakes */
  float fn=fbm(vP*0.55+vec2(t*0.05,0.0)); float fn2=fbm(vP*2.1-vec2(0.0,t*0.11));
  float foam=smoothstep(1.22,1.45,crest+fn*0.15)*0.3;
  for(int s=0;s<2;s++){ vec4 sh=ships[s]; if(sh.w<=0.0) continue;
    vec2 rel=vP-sh.xy; float ca=cos(sh.z), sa=sin(sh.z); vec2 l=vec2(ca*rel.x+sa*rel.y, -sa*rel.x+ca*rel.y);   // l.x along heading
    float hl=sh.w*0.5, hb=shipsB[s].x*0.5;
    float hull=length(vec2(max(abs(l.x)-hl*0.8,0.0)/1.0, l.y/max(hb,0.1)));                 // ~1 at the hull side
    float contact=(1.0-smoothstep(1.0,1.6,hull))*smoothstep(0.0,1.0,abs(l.y)-hb*0.6+1.0);
    float behind=max(-l.x-hl*0.85,0.0); float width=hb*0.9+behind*0.32;
    float wake=(1.0-smoothstep(width*0.4,width,abs(l.y)))*exp(-behind/(shipsB[s].y+0.01))*step(0.001,behind);
    float kelvin=(1.0-smoothstep(0.0,1.4,abs(abs(l.y)-behind*0.34-hb)))*exp(-behind/(shipsB[s].y*1.6+0.01))*step(0.001,behind);
    foam=max(foam,(contact*0.9+wake*0.85+kelvin*0.55)*(0.55+0.6*fn2)); }
  foam=clamp(foam*foamK,0.0,1.0);
  vec3 foamCol=vec3(0.86,0.88,0.9)*(0.35+0.65*max(dot(N,sunDir),0.0))*sunK+skyCol*0.35;
  col=mix(col,foamCol,foam*smoothstep(0.35,0.8,fn2+0.2));
  /* fog */
  float fg=clamp((dist-fogNF.x)/(fogNF.y-fogNF.x),0.0,1.0);
  col=mix(col,fogCol,fg);
  gl_FragColor=vec4(col,1.0); }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = -1; scene.add(mesh);

  /* mirror camera (same maths as three's Reflector) */
  const vcam = new THREE.PerspectiveCamera(); const normal = new THREE.Vector3(0, 1, 0), mpos = new THREE.Vector3(), cpos = new THREE.Vector3(), rot = new THREE.Matrix4(),
    look = new THREE.Vector3(), view = new THREE.Vector3(), tgt = new THREE.Vector3(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
  const hideDuring = [];
  function update(t, { level = 0 } = {}) {
    U.t.value = t;
    mesh.position.set(Math.round(cam.position.x), level, Math.round(cam.position.z));
    if (scene.fog) { U.fogCol.value.copy(scene.fog.color); U.fogNF.value.set(scene.fog.near, scene.fog.far); }
    if (!mesh.visible || U.refK.value <= 0) return;
    mpos.set(cam.position.x, level, cam.position.z); cpos.setFromMatrixPosition(cam.matrixWorld);
    view.subVectors(mpos, cpos); if (view.dot(normal) > 0) return;
    view.reflect(normal).negate().add(mpos);
    rot.extractRotation(cam.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(cpos);
    tgt.subVectors(mpos, look).reflect(normal).negate().add(mpos);
    vcam.position.copy(view); vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal); vcam.lookAt(tgt);
    vcam.far = cam.far; vcam.near = cam.near; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(cam.projectionMatrix);
    tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); tm.multiply(vcam.projectionMatrix); tm.multiply(vcam.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(normal, mpos); plane.applyMatrix4(vcam.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = vcam.projectionMatrix;
    q.x = (Math.sign(clip.x) + pm.elements[8]) / pm.elements[0]; q.y = (Math.sign(clip.y) + pm.elements[9]) / pm.elements[5]; q.z = -1; q.w = (1 + pm.elements[10]) / pm.elements[14];
    clip.multiplyScalar(2 / clip.dot(q)); pm.elements[2] = clip.x; pm.elements[6] = clip.y; pm.elements[10] = clip.z + 1 - 0.003; pm.elements[14] = clip.w;
    mesh.visible = false; const hid = hideDuring.map(o => { const v = o.visible; o.visible = false; return v; });
    const old = renderer.getRenderTarget(), sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = sh;
    hideDuring.forEach((o, i) => o.visible = hid[i]); mesh.visible = true;
  }
  return { mesh, U, update, hideDuring, setShip(i, x, z, heading, len, beam, wakeLen = 40) { U.ships.value[i].set(x, z, heading, len); U.shipsB.value[i].set(beam, wakeLen); } };
}

/* ---------------- sky with sun glow + clouds (also used to light/reflect: env) ---------------- */
export function Sky({ radius = 1000 } = {}) {
  const U = { top: { value: new THREE.Color(0x15204a) }, mid: { value: new THREE.Color(0xd06a86) }, bot: { value: new THREE.Color(0xffab6e) },
    sunDir: { value: new THREE.Vector3(0, 0.1, -1) }, sunCol: { value: new THREE.Color(1, 0.75, 0.5) }, glow: { value: 1 }, cloud: { value: 1 }, cloudCol: { value: new THREE.Color(0xe7a0a0) }, t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vd; void main(){ vd=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z=gl_Position.w*0.99999; }',
    fragmentShader: `uniform vec3 top,mid,bot,sunDir,sunCol,cloudCol; uniform float glow,cloud,t; varying vec3 vd;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*vn(p); p*=2.07; a*=0.5; } return v; }
void main(){ vec3 d=normalize(vd); float y=d.y;
  vec3 c= y>0.06? mix(mid,top,smoothstep(0.06,0.6,y)) : mix(bot,mid,smoothstep(-0.08,0.06,y));
  float sd=max(dot(d,normalize(sunDir)),0.0);
  c+=sunCol*(pow(sd,8.0)*0.35+pow(sd,64.0)*0.6)*glow;            // mie glow around the sun
  if(y>0.0 && cloud>0.0){ vec2 uv=d.xz/(y+0.12)*1.3+vec2(t*0.004,0.0); float n=fbm(uv*1.4); float cm=smoothstep(0.52,0.78,n)*smoothstep(0.0,0.1,y)*(1.0-smoothstep(0.35,0.75,y))*cloud;
    vec3 cc=mix(cloudCol*0.55,cloudCol*1.15+sunCol*0.4*pow(sd,6.0),smoothstep(0.55,0.85,n)); c=mix(c,cc,cm*0.85); }
  gl_FragColor=vec4(c,1.0); }` }));
  m.frustumCulled = false; m.renderOrder = -2; return { mesh: m, U };
}
export function envFrom(renderer, skyMesh) {
  const s = new THREE.Scene(); const m = skyMesh.clone(); m.material = skyMesh.material; s.add(m);
  const pm = new THREE.PMREMGenerator(renderer); const tex = pm.fromScene(s, 0.02, 0.1, 1100).texture; pm.dispose(); return tex;
}

/* ---------------- PBR textures (canvas): albedo + roughness + normal ---------------- */
const _tex = {};
function vnoise2(seed) { const r = i => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); }; const N = 64, g = []; for (let i = 0; i < N * N; i++) g.push(r(i));
  const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = t => t * t * (3 - 2 * t); const X = ((xi % N) + N) % N, Y = ((yi % N) + N) % N, X1 = (X + 1) % N, Y1 = (Y + 1) % N;
    const a = g[Y * N + X], b = g[Y * N + X1], c = g[Y1 * N + X], d = g[Y1 * N + X1]; return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf); };
  return (x, y, oct = 4) => { let s = 0, a = 0.5, f = 1; for (let o = 0; o < oct; o++) { s += a * v(x * f, y * f); f *= 2; a *= 0.5; } return s; }; }
export function pbr(kind, { size = 512, seed = 1, color = null, rep = 1, rep2 = null } = {}) {
  const key = [kind, size, seed, color].join(); if (!_tex[key]) _tex[key] = makePBR(kind, size, seed, color);
  const T = _tex[key]; const out = {}; for (const k in T) { const t = T[k].clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep2 ?? rep); t.anisotropy = 8; out[k] = t; } return out; }
function makePBR(kind, S, seed, color) {
  const n = vnoise2(seed); const alb = new Float32Array(S * S * 3), rough = new Float32Array(S * S), hgt = new Float32Array(S * S);
  const base = new THREE.Color(color ?? ({ paint: 0x6f777e, deck: 0x34383c, sand: 0xd9bc8c, grass: 0x4f7a3a, concrete: 0xb7b2a8, stone: 0xcdbfa4, wood: 0x5a3720, carpet: 0x3c4a6a, cloth: 0x1f5a3a, asphalt: 0x2a2c30, hullred: 0x6e2420, white: 0xd6d8da, roof: 0x8a8a86 })[kind]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S, v = y / S; let c = base.clone(), r = 0.6, h = 0;
    const nn = n(u * 8, v * 8), fine = n(u * 64, v * 64, 2);
    if (kind === 'paint' || kind === 'hullred' || kind === 'white') {
      // steel plates (seams), weld lines, rust/grime streaks running down from seams, roughness variation
      const pw = 0.25, ph = 0.125; const sx = Math.min(u % pw, pw - u % pw) / pw, sy = Math.min(v % ph, ph - v % ph) / ph;
      const seam = Math.min(sx * 40, sy * 40, 1); h = seam * 0.6 + fine * 0.15 + nn * 0.1;
      const streak = Math.pow(n(u * 40, v * 2.5, 3), 3) * (0.5 + 0.5 * Math.sin(v * 50 + u * 3)) * 1.6;
      const grime = Math.pow(nn, 2) * 0.35 + streak * (kind === 'white' ? 0.35 : 0.45);
      const rust = Math.max(0, n(u * 22 + 5, v * 4, 3) - 0.62) * 2.6;
      c.multiplyScalar(0.9 + fine * 0.18 - grime * 0.3); c.lerp(new THREE.Color(0x6a3a22), Math.min(0.55, rust * 0.6)); if (seam < 1) c.multiplyScalar(0.8 + seam * 0.2);
      r = 0.42 + nn * 0.25 + grime * 0.25 + rust * 0.2;
    } else if (kind === 'deck') {
      const grit = n(u * 160, v * 160, 2); h = grit * 0.7 + nn * 0.1; c.multiplyScalar(0.8 + grit * 0.35 - Math.pow(n(u * 5, v * 3), 2) * 0.4); r = 0.78 + grit * 0.2;
      const tyre = Math.exp(-Math.pow((v - 0.5 - Math.sin(u * 6) * 0.08) * 9, 2)); c.multiplyScalar(1 - tyre * 0.25); r -= tyre * 0.15;
    } else if (kind === 'sand') {
      const rip = Math.sin((u * 40 + n(u * 4, v * 4) * 6) * 6.28) * 0.5 + 0.5; h = rip * 0.4 + fine * 0.6; c.multiplyScalar(0.88 + rip * 0.08 + fine * 0.12 - Math.pow(nn, 3) * 0.2); r = 0.92 - fine * 0.1;
    } else if (kind === 'grass') {
      const bl = n(u * 120, v * 120, 2); h = bl; const dry = Math.max(0, n(u * 6 + 3, v * 6) - 0.5) * 2; c.lerp(new THREE.Color(0x8a8a4a), dry * 0.6).multiplyScalar(0.7 + bl * 0.5 + nn * 0.2); r = 0.85 + bl * 0.1;
    } else if (kind === 'concrete' || kind === 'asphalt') {
      const pore = Math.pow(fine, 3); h = fine * 0.5 + nn * 0.2 - pore * 0.6; c.multiplyScalar(0.85 + nn * 0.25 - pore * 0.2); r = 0.82 + fine * 0.15;
      if (kind === 'concrete') { const j = Math.min((u % 0.5) / 0.5, (v % 0.5) / 0.5); if (j < 0.008) { c.multiplyScalar(0.6); h -= 0.5; } }
    } else if (kind === 'stone') {
      const bw = 0.25, bh = 0.125; const row = Math.floor(v / bh); const uu = (u + (row % 2) * bw / 2) % bw; const j = Math.min(uu / bw, (bw - uu) / bw, (v % bh) / bh, (bh - v % bh) / bh);
      const mortar = j < 0.035; h = mortar ? 0 : 0.7 + fine * 0.3; c.multiplyScalar((mortar ? 0.72 : 0.92 + n(row * 7.1 + Math.floor((u + (row % 2) * bw / 2) / bw) * 3.3, 0.5, 1) * 0.15) + fine * 0.08 - Math.pow(nn, 3) * 0.25); r = mortar ? 0.95 : 0.75 + fine * 0.15;
    } else if (kind === 'wood') {
      const ring = Math.sin((v * 30 + n(u * 2, v * 8) * 5) * 6.28) * 0.5 + 0.5; h = ring * 0.3 + fine * 0.2; c.multiplyScalar(0.75 + ring * 0.3 + fine * 0.1); r = 0.35 + ring * 0.15;
    } else if (kind === 'carpet' || kind === 'cloth') {
      const w = (Math.sin(u * S * 0.9) * Math.sin(v * S * 0.9)) * 0.5 + 0.5; h = w * 0.5 + fine * 0.3; c.multiplyScalar(0.85 + w * 0.12 + fine * 0.1); r = 0.95;
    } else if (kind === 'roof') {
      const gravel = n(u * 90, v * 90, 2); h = gravel; c.multiplyScalar(0.75 + gravel * 0.4 - Math.pow(nn, 2) * 0.2); r = 0.9;
    }
    alb[i * 3] = c.r; alb[i * 3 + 1] = c.g; alb[i * 3 + 2] = c.b; rough[i] = Math.min(1, Math.max(0.05, r)); hgt[i] = h;
  }
  const mk = (fill, srgb) => { const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); const im = g.createImageData(S, S); fill(im.data); g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const toS = v => Math.round(255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2));
  const map = mk(d => { for (let i = 0; i < S * S; i++) { d[i * 4] = toS(alb[i * 3]); d[i * 4 + 1] = toS(alb[i * 3 + 1]); d[i * 4 + 2] = toS(alb[i * 3 + 2]); d[i * 4 + 3] = 255; } }, true);
  const roughnessMap = mk(d => { for (let i = 0; i < S * S; i++) { const v = Math.round(rough[i] * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } }, false);
  const H = (x, y) => hgt[((y + S) % S) * S + ((x + S) % S)];
  const normalMap = mk(d => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; const dx = (H(x + 1, y) - H(x - 1, y)) * 2.0, dy = (H(x, y + 1) - H(x, y - 1)) * 2.0; const l = Math.hypot(dx, dy, 1);
    d[i * 4] = Math.round((-dx / l * 0.5 + 0.5) * 255); d[i * 4 + 1] = Math.round((-dy / l * 0.5 + 0.5) * 255); d[i * 4 + 2] = Math.round((1 / l * 0.5 + 0.5) * 255); d[i * 4 + 3] = 255; } }, false);
  return { map, roughnessMap, normalMap };
}
/* physical material with PBR maps */
export function PBR(kind, { rep = 1, rep2 = null, m = 0, color = null, tint = 0xffffff, ns = 1, cc = 0, ccr = 0.3, env = 1, seed = 1, side = THREE.FrontSide } = {}) {
  const t = pbr(kind, { rep, rep2, color, seed });
  return new THREE.MeshPhysicalMaterial({ map: t.map, roughnessMap: t.roughnessMap, roughness: 1, normalMap: t.normalMap, normalScale: new THREE.Vector2(ns, ns), metalness: m, color: tint, clearcoat: cc, clearcoatRoughness: ccr, envMapIntensity: env, side });
}

/* ---------------- glowing lights: halo sprite ---------------- */
let _halo = null;
function haloTex() { if (_halo) return _halo; const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  let gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.06, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.28)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.06)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter'; for (const [w, h, a] of [[S, 3, 0.35], [3, S * 0.5, 0.18]]) { const l = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, Math.max(w, h) / 2); l.addColorStop(0, `rgba(255,255,255,${a})`); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(S / 2 - w / 2, S / 2 - h / 2, w, h); }
  _halo = new THREE.CanvasTexture(cv); _halo.colorSpace = THREE.SRGBColorSpace; return _halo; }
export function halo(color, size = 1.5, k = 1.4) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(color).multiplyScalar(k), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  s.scale.set(size, size, 1); s.renderOrder = 5; return s; }

/* ---------------- volumetric light ---------------- */
const volMat = (color, k) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  uniforms: { col: { value: new THREE.Color(color) }, k: { value: k }, t: { value: 0 }, len: { value: 1 } },
  vertexShader: 'varying vec3 vL; varying vec3 vN; varying vec3 vV; void main(){ vL=position; vec4 w=modelMatrix*vec4(position,1.0); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `uniform vec3 col; uniform float k,t,len; varying vec3 vL; varying vec3 vN; varying vec3 vV;
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
void main(){ float a=clamp(-vL.y/len,0.0,1.0); float fall=pow(1.0-a,1.6)*smoothstep(0.0,0.06,a);
  float edge=pow(abs(dot(normalize(vN),vV)),1.6);
  float dust=0.75+0.25*vn(vec2(vL.x*0.6+t*0.3,vL.y*0.25-t*0.2))+0.15*vn(vec2(vL.z*1.3-t*0.5,vL.y*0.8));
  gl_FragColor=vec4(col*k*fall*edge*dust,1.0); }` });
/* cone pointing down -Y from its apex at the origin; aim it with lookAt-like helpers */
export function volCone(color, len = 30, radius = 6, k = 0.25) {
  const g = new THREE.ConeGeometry(radius, len, 40, 1, true); g.translate(0, -len / 2, 0);   // apex at the origin, base at y=-len
  const m = volMat(color, k); m.uniforms.len.value = len; const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; mesh.userData.mat = m;
  mesh.aim = (from, to) => { mesh.position.copy(from); const d = to.clone().sub(from).normalize(); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); };
  return mesh; }
export function volBeam(color, len = 20, w = 3, h = 5, k = 0.18) {
  const g = new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 * 1.25, 1, 4, 1, true); g.rotateY(Math.PI / 4); g.translate(0, -0.5, 0); g.scale(w, len, h);
  const m = volMat(color, k); m.uniforms.len.value = len; const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 6; mesh.userData.mat = m;
  mesh.aim = (from, to) => { mesh.position.copy(from); const d = to.clone().sub(from).normalize(); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); };
  return mesh; }
export function dust(n = 300, box = [10, 8, 10], color = 0xfff0d0, size = 0.06, seed = 3) {
  const r = i => { const x = Math.sin(i * 91.7 + seed * 13.1) * 43758.5453; return x - Math.floor(x); };
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (r(i) - 0.5) * box[0]; p[i * 3 + 1] = r(i + 77) * box[1]; p[i * 3 + 2] = (r(i + 151) - 0.5) * box[2]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const base = p.slice();
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: haloTex(), color: new THREE.Color(color).multiplyScalar(0.9), size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  pts.update = t => { for (let i = 0; i < n; i++) { p[i * 3] = base[i * 3] + Math.sin(t * 0.2 + i) * 0.15; p[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.13 + i * 1.7) * 0.12; } g.attributes.position.needsUpdate = true; };
  return pts; }

/* ---------------- post: god rays + colour grade ---------------- */
export function GodRays() {
  return new ShaderPass({ uniforms: { tDiffuse: { value: null }, sun: { value: new THREE.Vector2(0.5, 0.5) }, on: { value: 0 }, thr: { value: 1.0 }, k: { value: 0.5 }, tint: { value: new THREE.Color(1, 0.85, 0.7) } },
    vertexShader: VS, fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 sun; uniform float on,thr,k; uniform vec3 tint; varying vec2 vUv;
void main(){ vec3 base=texture2D(tDiffuse,vUv).rgb; if(on<=0.0){ gl_FragColor=vec4(base,1.0); return; }
  const int N=48; vec2 d=(vUv-sun)*0.92/float(N); vec2 uv=vUv; float il=1.0; vec3 acc=vec3(0.0);
  for(int i=0;i<N;i++){ uv-=d; vec3 s=texture2D(tDiffuse,clamp(uv,0.001,0.999)).rgb; float l=dot(s,vec3(0.2126,0.7152,0.0722)); acc+=min(s,vec3(4.0))*smoothstep(thr,thr*1.8,l)*il; il*=0.955; }
  float fall=1.0-smoothstep(0.2,1.1,length((vUv-sun)*vec2(0.5625,1.0)));
  gl_FragColor=vec4(base+acc/float(N)*k*on*tint*(0.5+0.5*fall),1.0); }` });
}
export function Grade() {
  return new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, lift: { value: new THREE.Vector3(0.012, 0.016, 0.03) }, gamma: { value: new THREE.Vector3(1.0, 1.0, 1.0) }, gain: { value: new THREE.Vector3(1.0, 0.98, 0.95) },
    contrast: { value: 0.18 }, sat: { value: 1.08 }, shadowT: { value: new THREE.Color(0x1e5a6a) }, highT: { value: new THREE.Color(0xffb070) }, split: { value: 1 }, vig: { value: 0.32 }, grain: { value: 0.022 } },
    vertexShader: VS, fragmentShader: `uniform sampler2D tDiffuse; uniform float t,contrast,sat,split,vig,grain; uniform vec3 lift,gamma,gain,shadowT,highT; varying vec2 vUv;
float lum(vec3 c){ return dot(c,vec3(0.2126,0.7152,0.0722)); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 q=vUv-0.5;
  /* slight chromatic aberration at the edges */
  float ca=dot(q,q)*0.004; vec3 c=vec3(texture2D(tDiffuse,vUv+q*ca).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-q*ca).b);
  c=pow(max(c*gain+lift*(1.0-c),0.0),1.0/gamma);
  c=mix(c,c*c*(3.0-2.0*c),contrast);
  float l=lum(c); c+=split*(shadowT*(1.0-smoothstep(0.0,0.45,l))*0.07+highT*smoothstep(0.55,1.0,l)*0.05);
  c=mix(vec3(lum(c)),c,sat);
  c*=1.0-vig*smoothstep(0.3,0.95,length(q*vec2(1.0,0.75))*1.35);
  c+=(hash(vUv*vec2(1080.0,1920.0)+fract(t*7.13))-0.5)*grain;
  gl_FragColor=vec4(clamp(c,0.0,1.0),1.0); }` });
}
export function installPost(hq) {
  const gr = GodRays(), cg = Grade(); const ps = hq.composer.passes; const bi = ps.indexOf(hq.bloom);
  hq.composer.insertPass(gr, bi); hq.composer.addPass(cg); return { godRays: gr, grade: cg };
}
