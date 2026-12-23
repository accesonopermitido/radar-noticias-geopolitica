/* ================= Cuba · maniobras (estilo low-poly vivo, cámara en movimiento) ================= */
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lin=(t,a,b)=>clamp((t-a)/(b-a));
const ease=x=>0.5-0.5*Math.cos(Math.PI*clamp(x));
const eout=x=>Math.sin(Math.PI/2*clamp(x));
const ein=x=>1-Math.cos(Math.PI/2*clamp(x));
const mix=(a,b,x)=>a+(b-a)*x;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const rnd=(i)=>{ const x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };

/* ---------- renderer / scene ---------- */
const canvas=document.getElementById('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1); renderer.setSize(1080,1920,false);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xf0a77a,60,260);
const cam=new THREE.PerspectiveCamera(50,1080/1920,0.1,1200);
const hemi=new THREE.HemisphereLight(0xffd9c2,0x2a3a55,1.0); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffc690,2.6); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:200}); sun.shadow.bias=-0.0008;
scene.add(sun); scene.add(sun.target);
const SUNDIR=V(-0.55,0.32,-0.77).normalize();

/* sky dome with gradient (dusk ⇄ night) */
const skyU={top:{value:new THREE.Color(0x3a2f7a)},mid:{value:new THREE.Color(0xe8756a)},bot:{value:new THREE.Color(0xffc98a)},sunDir:{value:SUNDIR},sunAmt:{value:1}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:`varying vec3 vd; void main(){ vd=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform vec3 top,mid,bot,sunDir; uniform float sunAmt; varying vec3 vd;
   void main(){ float h=vd.y; vec3 c = h>0.08? mix(mid,top,smoothstep(0.08,0.55,h)) : mix(bot,mid,smoothstep(-0.05,0.08,h));
     float s=max(dot(normalize(vd),normalize(sunDir)),0.0); c+=vec3(1.0,0.82,0.55)*(pow(s,900.0)*3.0+pow(s,12.0)*0.35)*sunAmt;
     gl_FragColor=vec4(c,1.0); }`}));
scene.add(sky);

/* ocean */
const oceanMat=new THREE.MeshStandardMaterial({color:0x2a6f9a,roughness:0.35,metalness:0.1,flatShading:true});
const oceanGeo=new THREE.PlaneGeometry(1400,1400,140,140); oceanGeo.rotateX(-Math.PI/2);
const OB=oceanGeo.attributes.position.array.slice();
const ocean=new THREE.Mesh(oceanGeo,oceanMat); ocean.receiveShadow=true; scene.add(ocean);
function waves(t){ const a=oceanGeo.attributes.position.array; for(let i=0;i<a.length;i+=3){ const x=OB[i], z=OB[i+2];
  a[i+1]=Math.sin(x*0.09+t*1.3)*0.22+Math.cos(z*0.11+t*1.1)*0.2+Math.sin((x+z)*0.05+t*0.7)*0.18; }
  oceanGeo.attributes.position.needsUpdate=true; oceanGeo.computeVertexNormals(); }

/* ---------- materials ---------- */
const M=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:0.7,metalness:0.05,flatShading:true},o));
const navy=M(0x7d8794,{roughness:0.55,metalness:0.2}), navyD=M(0x4b535e), deck=M(0x3a4048), white=M(0xf3f1ea), black=M(0x16191e);
const red=M(0xd23b2f), olive=M(0x55603a), sand=M(0xe9cf98), green=M(0x5d9a4a), greenD=M(0x3f7a3a), rock=M(0x8b7f6a);
const shadowAll=o=>{ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); return o; };
const box=(w,h,d,m,x=0,y=0,z=0)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); b.position.set(x,y,z); return b; };
const cyl=(r1,r2,h,m,x=0,y=0,z=0,seg=10)=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m); c.position.set(x,y,z); return c; };

/* canvas label plane (billboard) */
function label(txt,{size=120,color='#ffffff',bg='rgba(9,18,34,.92)',border='#3D8BFF',w=1024,h=256,font='800 {s}px "Barlow Condensed"',sub=null,subColor='#9fe9ff',dots=true}={}){
  const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d');
  const tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8;
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,fog:false});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w/h,1),mat); mesh.renderOrder=10;
  mesh.draw=(t1=txt,s1=sub)=>{ g.clearRect(0,0,w,h); g.font=font.replace('{s}',size); const tw=Math.min(w-80,g.measureText(t1).width);
    let sw=0; if(s1){ g.font='700 '+Math.round(size*0.42)+'px "IBM Plex Mono"'; sw=g.measureText(s1).width; }
    const bw=Math.max(tw,sw)+90, bh=s1?h-50:size*1.25+20, x0=(w-bw)/2, y0=(h-bh)/2;
    if(bg){ g.fillStyle=bg; g.fillRect(x0,y0,bw,bh); g.lineWidth=8; g.strokeStyle=border; g.strokeRect(x0,y0,bw,bh);
      if(dots){ for(const [dx,dy] of [[x0,y0],[x0+bw,y0+bh]]){ g.beginPath(); g.arc(dx,dy,15,0,7); g.fillStyle='#fff'; g.fill(); g.beginPath(); g.arc(dx,dy,10,0,7); g.fillStyle=border; g.fill(); } } }
    g.fillStyle=color; g.textAlign='center'; g.textBaseline='middle'; g.font=font.replace('{s}',size);
    g.fillText(t1,w/2,s1?y0+bh*0.4:h/2+4,w-80);
    if(s1){ g.font='700 '+Math.round(size*0.42)+'px "IBM Plex Mono"'; g.fillStyle=subColor; g.fillText(s1,w/2,y0+bh*0.8); }
    tex.needsUpdate=true; };
  mesh.draw(); scene.add(mesh); return mesh; }
function bill(m,pos,scale,op){ m.position.copy(pos); m.quaternion.copy(cam.quaternion); m.scale.setScalar(Math.max(0.0001,scale)); m.material.opacity=op; m.visible=op>0.005; }

/* ---------- ships ---------- */
function destroyer(L=9){ const g=new THREE.Group(); const B=L*0.12;
  const s=new THREE.Shape(); s.moveTo(-L/2,-B/2); s.lineTo(L*0.28,-B/2); s.quadraticCurveTo(L*0.46,-B*0.3,L/2,0); s.quadraticCurveTo(L*0.46,B*0.3,L*0.28,B/2); s.lineTo(-L/2,B/2); s.closePath();
  const hg=new THREE.ExtrudeGeometry(s,{depth:L*0.075,bevelEnabled:false}); hg.rotateX(-Math.PI/2); hg.translate(0,-L*0.02,0);
  const hull=new THREE.Mesh(hg,navy); g.add(hull);
  const dk=new THREE.Mesh(new THREE.ShapeGeometry(s),deck); dk.rotation.x=-Math.PI/2; dk.position.y=L*0.056; g.add(dk);
  g.add(box(L*0.3,L*0.07,B*0.7,navy,-L*0.02,L*0.09,0)); g.add(box(L*0.14,L*0.07,B*0.55,navy,0.0,L*0.15,0));
  g.add(box(L*0.02,L*0.16,L*0.02,navyD,0.02*L,L*0.25,0)); g.add(box(L*0.08,L*0.01,L*0.012,navyD,0.02*L,L*0.3,0));
  g.add(cyl(L*0.022,L*0.026,L*0.07,navyD,-L*0.12,L*0.15,0,8));
  const gun=cyl(L*0.025,L*0.03,L*0.02,navy,L*0.3,L*0.07,0,12); g.add(gun); const bar=box(L*0.09,L*0.006,L*0.006,navyD,L*0.35,L*0.075,0); g.add(bar);
  g.add(box(L*0.08,L*0.01,B*0.8,M(0xbac2c9),-L*0.4,L*0.06,0)); // helipad
  // flag
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(L*0.05,L*0.03),new THREE.MeshBasicMaterial({map:flagTex('us'),side:THREE.DoubleSide})); fl.position.set(-L*0.49,L*0.11,0); g.add(fl); g.add(box(L*0.004,L*0.06,L*0.004,navyD,-L*0.49,L*0.09,0));
  return shadowAll(g); }
function flagTex(kind){ const cv=document.createElement('canvas'); cv.width=190; cv.height=100; const g=cv.getContext('2d');
  if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#fff':'#b22234'; g.fillRect(0,i*100/13,190,100/13+1); } g.fillStyle='#3c3b6e'; g.fillRect(0,0,76,54); g.fillStyle='#fff'; for(let r=0;r<5;r++) for(let c=0;c<6;c++){ g.fillRect(6+c*12,5+r*10,3,3); } }
  else { for(let i=0;i<5;i++){ g.fillStyle=i%2?'#fff':'#002a8f'; g.fillRect(0,i*20,190,20); } g.fillStyle='#cf142b'; g.beginPath(); g.moveTo(0,0); g.lineTo(87,50); g.lineTo(0,100); g.fill();
    g.fillStyle='#fff'; g.beginPath(); for(let k=0;k<5;k++){ const a=-Math.PI/2+k*4*Math.PI/5; g.lineTo(30+Math.cos(a)*14,50+Math.sin(a)*14); } g.fill(); }
  const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; return t; }
function wakeMesh(len=26,wid=6){ const cv=document.createElement('canvas'); cv.width=128; cv.height=512; const g=cv.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,512); gr.addColorStop(0,'rgba(255,255,255,.95)'); gr.addColorStop(1,'rgba(255,255,255,0)');
  for(let i=0;i<260;i++){ const y=rnd(i)*512, x=64+(rnd(i+9)-0.5)*(20+y*0.22); g.fillStyle=`rgba(255,255,255,${0.9*(1-y/512)})`; g.beginPath(); g.arc(x,y,2+rnd(i+3)*5*(1-y/700),0,7); g.fill(); }
  g.strokeStyle=gr; g.lineWidth=7; g.beginPath(); g.moveTo(58,0); g.lineTo(4,512); g.moveTo(70,0); g.lineTo(124,512); g.stroke();
  const tx=new THREE.CanvasTexture(cv); const m=new THREE.Mesh(new THREE.PlaneGeometry(wid,len),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,opacity:0.9}));
  m.rotation.x=-Math.PI/2; m.geometry.translate(0,-len/2,0); return m; }
function hover(){ const g=new THREE.Group(); g.add(box(3.2,0.35,1.7,M(0x3b3f45),0,0.2,0)); g.add(box(3.0,0.25,1.5,M(0x9aa2aa),0,0.48,0));
  g.add(box(0.9,0.5,0.5,M(0x9aa2aa),-0.4,0.85,0.45)); for(const z of [-0.45,0.45]){ const f=cyl(0.38,0.38,0.2,M(0x8a9099),-1.35,1.05,z,14); f.rotation.z=Math.PI/2; g.add(f); }
  g.add(box(0.5,0.08,1.2,M(0xd8d8d8),1.6,0.5,0)); return shadowAll(g); }
function heli(col=0x5a6152){ const g=new THREE.Group(); const m=M(col,{roughness:0.5});
  const body=new THREE.Mesh(new THREE.SphereGeometry(0.75,10,8),m); body.scale.set(1.5,0.85,0.8); g.add(body);
  const tail=box(2.4,0.22,0.22,m,-2.0,0.15,0); g.add(tail); g.add(box(0.3,0.7,0.08,m,-3.1,0.45,0));
  const win=new THREE.Mesh(new THREE.SphereGeometry(0.42,8,6),M(0x1b2633,{roughness:0.2,metalness:0.5})); win.position.set(0.75,0.12,0); win.scale.set(1,0.8,1.3); g.add(win);
  for(const z of [-0.5,0.5]) g.add(box(1.8,0.06,0.06,black,0,-0.78,z));
  const rot=new THREE.Group(); rot.position.y=0.72; for(let k=0;k<4;k++){ const b=box(4.6,0.04,0.18,black); b.rotation.y=k*Math.PI/4; rot.add(b); } g.add(rot); g.add(cyl(0.08,0.08,0.3,black,0,0.6,0));
  const tr=new THREE.Group(); tr.position.set(-3.1,0.5,0.12); for(let k=0;k<2;k++){ const b=box(0.9,0.04,0.08,black); b.rotation.z=k*Math.PI/2; tr.add(b); } g.add(tr);
  const beacon=new THREE.Mesh(new THREE.SphereGeometry(0.07,6,4),new THREE.MeshBasicMaterial({color:0xff2a2a,toneMapped:false})); beacon.position.set(-0.2,0.62,0); g.add(beacon);
  g.userData={rot,tr,beacon}; return shadowAll(g); }
function smallBoat(col,load=false){ const g=new THREE.Group(); const s=new THREE.Shape(); s.moveTo(-1.6,-0.5); s.lineTo(0.9,-0.5); s.lineTo(1.7,0); s.lineTo(0.9,0.5); s.lineTo(-1.6,0.5); s.closePath();
  const hg=new THREE.ExtrudeGeometry(s,{depth:0.5,bevelEnabled:false}); hg.rotateX(-Math.PI/2); g.add(new THREE.Mesh(hg,M(col)));
  g.add(box(0.6,0.35,0.7,M(0xe8e8e8),-0.4,0.65,0)); g.add(box(0.25,0.4,0.5,black,-1.5,0.6,0));
  if(load) for(let i=0;i<6;i++) g.add(box(0.36,0.2,0.28,M(0xf4f0e2),0.3+(i%3)*0.38-0.4,0.6+Math.floor(i/3)*0.2,(i%2?0.17:-0.17)));
  return shadowAll(g); }
function plane(){ const g=new THREE.Group(); const m=M(0x6c7682,{roughness:0.5});
  const f=cyl(0.9,0.9,12,m,0,0,0,12); f.rotation.z=Math.PI/2; g.add(f);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.9,12,8),m); nose.scale.set(1.6,1,1); nose.position.x=6; g.add(nose);
  const tail=cyl(0.9,0.3,3,m,-7.4,0.35,0,12); tail.rotation.z=Math.PI/2; g.add(tail);
  g.add(box(2.4,0.15,16,m,0.6,0.85,0)); g.add(box(1.8,2.6,0.18,m,-8.2,1.9,0)); g.add(box(1.5,0.12,5.5,m,-8.4,3.1,0));
  for(const z of [-3.5,-6,3.5,6]){ const e=cyl(0.36,0.36,1.5,M(0x3f454d),0.9,0.35,z,10); e.rotation.z=Math.PI/2; g.add(e); }
  return shadowAll(g); }
function soldier(){ const g=new THREE.Group(); g.add(cyl(0.22,0.26,0.9,olive,0,0.45,0,8)); const h=new THREE.Mesh(new THREE.SphereGeometry(0.17,8,6),M(0x3d4530)); h.position.y=1.05; g.add(h);
  g.add(box(0.3,0.36,0.2,M(0x4a5233),-0.18,0.62,0)); return shadowAll(g); }

/* ---------- land: Cuba's coast (north of the sea, z<0) ---------- */
function terrain(w,d,sx,sz,seed,peak,shore){ const geo=new THREE.PlaneGeometry(w,d,sx,sz); geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position; const cols=[];
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i);
    const edge=(z+d/2)/d; // 0 at far side, 1 at sea side
    const n=Math.sin(x*0.05+seed)*0.5+Math.sin(x*0.13+z*0.09+seed*2)*0.35+Math.sin(x*0.31-z*0.21)*0.15;
    const sh=shore(x); let h = (1-edge)*peak*(0.6+0.4*n) + 1.6*n; if(edge>sh) h=-3; else h=Math.max(0.3,h*smooth((sh-edge)/0.12));
    p.setY(i,h); const c=new THREE.Color(h<1.0?0xe6cf96:h<peak*0.35?0x6aa84f:h<peak*0.7?0x4a8a3e:0x7a8b55); cols.push(c.r,c.g,c.b); }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3)); geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:0.85})); m.receiveShadow=true; m.castShadow=true; return m; }
function smooth(x){ x=clamp(x); return x*x*(3-2*x); }
// Guantánamo coast around origin x 0, shoreline z≈-70; bay opening at x∈[-14,14]
const coast=terrain(520,160,170,52,1.7,26,x=>{ const bay=Math.exp(-Math.pow(x/14,2)); return 0.92-0.42*bay+0.03*Math.sin(x*0.08); });
coast.position.set(0,0,-150); scene.add(coast);
// Havana coast far west (x -420)
const coastH=terrain(260,120,90,40,4.2,10,x=>0.9+0.02*Math.sin(x*0.1)); coastH.position.set(-420,0,-130); scene.add(coastH);

/* ---------- Guantánamo base (on the east shore of the bay) ---------- */
const base=new THREE.Group(); base.position.set(26,0,-86); scene.add(base);
{ const rw=box(42,0.12,5,M(0x2e3238),0,0.45,0); rw.rotation.y=0.12; base.add(rw);
  for(let i=0;i<10;i++){ const d=box(2.2,0.14,0.35,white,-18+i*4,0.47,0); d.rotation.y=0.12; d.position.applyAxisAngle(V(0,1,0),0.12); base.add(d); }
  for(let i=0;i<3;i++){ const hg=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,6,12,1,false,0,Math.PI),M(0xc9ccd0)); hg.rotation.set(0,0,Math.PI/2); hg.rotation.y=Math.PI/2; hg.position.set(-10+i*7,0.4,-7); base.add(hg); }
  for(let i=0;i<8;i++) base.add(box(2+rnd(i)*2,1+rnd(i+4)*2.5,2+rnd(i+8)*2,M([0xe8e2d4,0xd6d0c2,0xbfc6cc][i%3]),-16+i*4.5,0.9,-14-rnd(i+2)*5));
  const pole=cyl(0.08,0.08,7,M(0xdddddd),14,3.8,-6); base.add(pole);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.7),new THREE.MeshBasicMaterial({map:flagTex('us'),side:THREE.DoubleSide})); fl.position.set(15.6,6.4,-6); base.add(fl); base.userData.flag=fl;
  shadowAll(base); }
const troops=[]; for(let i=0;i<60;i++){ const s=soldier(); s.position.set(-8+(i%12)*1.3, 0.5, 4.5+Math.floor(i/12)*1.3); s.rotation.y=-Math.PI/2; base.add(s); troops.push(s); }
const crates=[]; for(let i=0;i<14;i++){ const c=box(1.6,1.2,1.1,M(0x6b7348),8+(i%7)*1.9,1.05,4+Math.floor(i/7)*1.6); base.add(shadowAll(c)); crates.push(c); }
const cargo=plane(); scene.add(cargo);
// Cuban flag on a hill west of the bay
const cuFlag=new THREE.Group(); { cuFlag.add(cyl(0.12,0.12,9,M(0xdddddd),0,4.5,0)); const f=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.2),new THREE.MeshBasicMaterial({map:flagTex('cu'),side:THREE.DoubleSide})); f.position.set(2.2,7.9,0); cuFlag.add(f); cuFlag.userData.f=f; }
cuFlag.position.set(-34,10,-96); scene.add(cuFlag);

/* ---------- fleet ---------- */
const fleet=[ {s:destroyer(11),x:-3,z:6,v:1.0}, {s:destroyer(9.5),x:9,z:20,v:1.0}, {s:destroyer(9.5),x:-15,z:24,v:1.0}, {s:destroyer(13),x:18,z:-8,v:0.6} ];
for(const f of fleet){ scene.add(f.s); f.w=wakeMesh(f.s===fleet[3].s?30:26,5); scene.add(f.w); }
const craft=[0,1,2].map(i=>{ const h=hover(); scene.add(h); const w=wakeMesh(14,3); scene.add(w); return {h,w}; });
const patrol=smallBoat(0x9aa4ad); scene.add(patrol); const pW=wakeMesh(10,2.4); scene.add(pW);
const narco=smallBoat(0xffffff,true); scene.add(narco); const nW=wakeMesh(12,2.6); scene.add(nW);
const helis=[heli(),heli(0x2a2e33),heli(0x2a2e33)]; helis.forEach(h=>scene.add(h));
const rope=box(0.04,6,0.04,M(0x222222)); scene.add(rope);
const swimmer=new THREE.Mesh(new THREE.SphereGeometry(0.3,8,6),M(0xff7a1a)); scene.add(swimmer);

/* ---------- Havana skyline (on coastH) ---------- */
const hav=new THREE.Group(); hav.position.set(-420,0,-80); scene.add(hav);
{ const pal=[0xf2c6a0,0x9fd0c7,0xf4e3a1,0xe8a1a1,0xb7c7e8,0xf6f1e6,0xd9b38c];
  for(let i=0;i<46;i++){ const w=3+rnd(i)*3, h=3+rnd(i+1)*7+(Math.abs(i-23)<4?6:0); hav.add(box(w,h,4,M(pal[i%pal.length]),-70+i*3.1,h/2+0.4,-6-rnd(i+3)*10)); }
  hav.add(box(150,1.4,1.2,M(0xd8d2c2),0,0.7,-1.5)); // Malecón
  const cap=new THREE.Group(); cap.add(box(18,6,8,M(0xe9e4d6),0,3,0)); cap.add(cyl(3.2,3.6,5,M(0xe9e4d6),0,8,0,16));
  const dome=new THREE.Mesh(new THREE.SphereGeometry(3.3,16,10,0,Math.PI*2,0,Math.PI/2),M(0xd9d2bd)); dome.scale.y=1.5; dome.position.y=10.5; cap.add(dome);
  cap.add(cyl(0.6,0.9,3,M(0xd9d2bd),0,16.5,0,10)); cap.position.set(6,0.4,-24); hav.add(cap);
  const mor=cyl(1.4,1.8,9,M(0xcab79a),-64,4.9,2,10); hav.add(mor); hav.add(cyl(1.8,1.6,1.5,M(0xffe7a0,{emissive:0xffcf6a,emissiveIntensity:0.6}),-64,10,2,10));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(6,3.2),new THREE.MeshBasicMaterial({map:flagTex('cu'),side:THREE.DoubleSide})); f.position.set(-40,13,-4); hav.add(f); hav.add(cyl(0.15,0.15,13,M(0xdddddd),-43,6.5,-4));
  shadowAll(hav); }
const cuTanks=[]; for(let i=0;i<5;i++){ const t=new THREE.Group(); t.add(box(3,0.9,1.8,M(0x5b6b45),0,0.6,0)); t.add(box(1.5,0.6,1.2,M(0x4f5e3c),-0.2,1.3,0)); t.add(box(2.2,0.18,0.18,M(0x3e4a30),1.4,1.35,0)); shadowAll(t); t.position.set(-438+i*7,1,-66); t.rotation.y=Math.PI/2*0.1; scene.add(t); cuTanks.push(t); }

/* ---------- studio sets (inside a gradient dome, far away) ---------- */
const STU=V(600,0,0);
const stuU={top:{value:new THREE.Color(0x0b1430)},bot:{value:new THREE.Color(0x24345e)}};
const stu=new THREE.Mesh(new THREE.SphereGeometry(80,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,uniforms:stuU,
  vertexShader:`varying vec3 vd; void main(){ vd=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform vec3 top,bot; varying vec3 vd; void main(){ gl_FragColor=vec4(mix(bot,top,smoothstep(-0.3,0.6,vd.y)),1.0); }`}));
stu.position.copy(STU); scene.add(stu);
const grid=new THREE.GridHelper(160,80,0x3D8BFF,0x23407a); grid.position.copy(STU).add(V(0,-0.01,0)); grid.material.transparent=true; grid.material.opacity=0.35; scene.add(grid);
const floor=new THREE.Mesh(new THREE.CircleGeometry(80,48),new THREE.MeshStandardMaterial({color:0x101a33,roughness:0.6})); floor.rotation.x=-Math.PI/2; floor.position.copy(STU).add(V(0,-0.03,0)); floor.receiveShadow=true; scene.add(floor);
const stuLight=new THREE.PointLight(0x7fb2ff,0,60,1.5); stuLight.position.copy(STU).add(V(-6,14,10)); scene.add(stuLight);

// Pentagon (set A, at STU)
const pent=new THREE.Group(); pent.position.copy(STU); scene.add(pent);
{ const outer=[],inner=[]; for(let k=0;k<5;k++){ const a=k*2*Math.PI/5-Math.PI/2; outer.push(new THREE.Vector2(Math.cos(a)*7,Math.sin(a)*7)); inner.push(new THREE.Vector2(Math.cos(a)*3.6,Math.sin(a)*3.6)); }
  const s=new THREE.Shape(outer); s.holes.push(new THREE.Path(inner.reverse())); const g=new THREE.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false}); g.rotateX(-Math.PI/2);
  pent.add(new THREE.Mesh(g,M(0xc9c5b8))); const top=new THREE.ExtrudeGeometry(s,{depth:0.1,bevelEnabled:false}); top.rotateX(-Math.PI/2); const tm=new THREE.Mesh(top,M(0x8c8f96)); tm.position.y=1.6; pent.add(tm);
  const court=new THREE.Mesh(new THREE.CircleGeometry(3.3,5),M(0x6aa84f)); court.rotation.x=-Math.PI/2; court.rotation.z=Math.PI/2*0.2; court.position.y=0.05; pent.add(court);
  const lawn=new THREE.Mesh(new THREE.CircleGeometry(11,40),M(0x4f8a42)); lawn.rotation.x=-Math.PI/2; lawn.position.y=0.02; pent.add(lawn); shadowAll(pent); }
// folders "OPCIONES"
const folders=[0,1,2].map(i=>{ const cv=document.createElement('canvas'); cv.width=512; cv.height=360; const g=cv.getContext('2d');
  g.fillStyle='#d9b45f'; g.fillRect(0,0,512,360); g.fillStyle='#c9a24c'; g.fillRect(0,0,512,40); g.fillStyle='#b8282b'; g.fillRect(40,90,432,70);
  g.fillStyle='#fff'; g.font='800 54px "Barlow Condensed"'; g.textAlign='center'; g.fillText('CLASIFICADO',256,145); g.fillStyle='#3a2a10'; g.font='700 52px "Barlow Condensed"'; g.fillText('CUBA · OPCIÓN '+(i+1),256,250);
  const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; const pm=M(0xd9b45f);
  const m=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.08,2.25),[pm,pm,new THREE.MeshStandardMaterial({map:tx,roughness:0.8}),pm,pm,pm]); shadowAll(m); scene.add(m); return m; });

// Hourglass (set B)
const HG=STU.clone().add(V(40,0,0));
const hour=new THREE.Group(); hour.position.copy(HG); scene.add(hour);
const sandTop=new THREE.Mesh(new THREE.ConeGeometry(1.5,2.1,24),M(0xf2b544,{emissive:0x5a3a00,emissiveIntensity:0.3,flatShading:false})); sandTop.rotation.x=Math.PI;
const sandBot=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.6,24),M(0xf2b544,{emissive:0x5a3a00,emissiveIntensity:0.3,flatShading:false}));
const stream=cyl(0.06,0.06,2.6,M(0xf2b544,{emissive:0x5a3a00,emissiveIntensity:0.4}),0,2.9,0,8);
{ const pts=[]; for(let i=0;i<=24;i++){ const y=i/24*6; const r=0.18+1.75*Math.pow(Math.abs(y-3)/3,1.4); pts.push(new THREE.Vector2(r,y)); }
  const glass=new THREE.Mesh(new THREE.LatheGeometry(pts,32),new THREE.MeshPhysicalMaterial({color:0xcfe8ff,transparent:true,opacity:0.28,roughness:0.05,metalness:0,side:THREE.DoubleSide,depthWrite:false}));
  glass.position.y=0.5; hour.add(glass);
  for(const y of [0.25,6.75]){ const p=cyl(2.4,2.4,0.5,M(0x8a5a2b),0,y,0,24); hour.add(p); }
  for(let k=0;k<3;k++){ const a=k*2*Math.PI/3; hour.add(cyl(0.12,0.12,6,M(0x8a5a2b),Math.cos(a)*2.1,3.5,Math.sin(a)*2.1,8)); }
  sandTop.position.y=5.0; hour.add(sandTop); sandBot.position.y=1.3; hour.add(sandBot); hour.add(stream); shadowAll(hour); }

// Calendar (set C)
const CAL=STU.clone().add(V(-40,0,0));
const calG=new THREE.Group(); calG.position.copy(CAL); scene.add(calG);
function pageTex(top,big,sub,col='#d23b2f'){ const cv=document.createElement('canvas'); cv.width=512; cv.height=560; const g=cv.getContext('2d');
  g.fillStyle='#fbfaf6'; g.fillRect(0,0,512,560); g.fillStyle=col; g.fillRect(0,0,512,130); g.fillStyle='#fff'; g.font='800 84px "Barlow Condensed"'; g.textAlign='center'; g.fillText(top,256,98);
  g.fillStyle='#1a1d22'; g.font='800 300px "Barlow Condensed"'; g.fillText(big,256,420); g.fillStyle='#6b7280'; g.font='700 46px "IBM Plex Mono"'; g.fillText(sub,256,515);
  const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; return t; }
const calBase=box(6.2,6.6,1.0,M(0x2b3440),0,3.3,-0.4); calG.add(shadowAll(calBase));
for(let i=0;i<6;i++) calG.add(cyl(0.14,0.14,1.2,M(0xb9c0c8,{metalness:0.6}),-2.4+i*0.96,6.7,0.15,10)).rotation.x=Math.PI/2;
const PAGES=[['DICIEMBRE','23','2026'],['DICIEMBRE','28','2026'],['DICIEMBRE','31','2026'],['ENERO','1','2027'],['ENERO','2','2027'],['ENERO','3','2027']];
const pages=PAGES.map((p,i)=>{ const piv=new THREE.Group(); piv.position.set(0,6.6,0.15); calG.add(piv);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(5.8,6.3),new THREE.MeshStandardMaterial({map:pageTex(...p),side:THREE.DoubleSide,roughness:0.9})); m.position.y=-3.2; m.position.z=0.02*(PAGES.length-i); piv.add(m); m.castShadow=true; return piv; }).reverse();
const ring=new THREE.Mesh(new THREE.TorusGeometry(2.0,0.16,8,40),new THREE.MeshBasicMaterial({color:0xd23b2f,toneMapped:false})); ring.position.set(0,2.6,0.5); calG.add(ring);

// Cheque (set D) — floats over the base later
function chequeTex(stamp){ const cv=document.createElement('canvas'); cv.width=1000; cv.height=420; const g=cv.getContext('2d');
  g.fillStyle='#dfe7dc'; g.fillRect(0,0,1000,420); g.strokeStyle='rgba(40,90,70,.18)'; g.lineWidth=2; for(let i=-420;i<1000;i+=14){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+420,420); g.stroke(); }
  g.fillStyle='#1d3b30'; g.font='700 40px "Barlow Condensed"'; g.fillText('TESORO DE LOS ESTADOS UNIDOS',40,64); g.font='600 22px "IBM Plex Mono"'; g.fillText('ARRENDAMIENTO · BAHÍA DE GUANTÁNAMO',40,100);
  g.fillStyle='#14181e'; g.font='500 22px "IBM Plex Mono"'; g.fillText('PÁGUESE A LA ORDEN DE',40,170); g.font='700 34px "Barlow Condensed"'; g.fillText('TESORERO GENERAL DE LA REPÚBLICA DE CUBA',40,212);
  g.fillStyle='#fff'; g.fillRect(690,140,270,80); g.strokeStyle='#1d3b30'; g.lineWidth=3; g.strokeRect(690,140,270,80);
  g.fillStyle='#14181e'; g.font='800 56px "Barlow Condensed"'; g.fillText('$4,085.00',712,202); g.font='500 22px "IBM Plex Mono"'; g.fillText('CUATRO MIL OCHENTA Y CINCO DÓLARES',40,290); g.fillRect(40,300,920,2);
  if(stamp>0){ g.save(); g.globalAlpha=stamp; g.translate(500,250); g.rotate(-0.16); g.scale(1+1.2*(1-stamp),1+1.2*(1-stamp)); g.strokeStyle='#c0392b'; g.lineWidth=10; g.strokeRect(-230,-62,460,124);
    g.fillStyle='#c0392b'; g.font='800 92px "Barlow Condensed"'; g.textAlign='center'; g.fillText('SIN COBRAR',0,32); g.restore(); }
  return cv; }
const chCv=chequeTex(0); const chTx=new THREE.CanvasTexture(chCv); chTx.colorSpace=THREE.SRGBColorSpace;
const cheque=new THREE.Mesh(new THREE.BoxGeometry(5,0.03,2.1),[white,white,new THREE.MeshStandardMaterial({map:chTx,roughness:0.85}),white,white,white]); shadowAll(cheque); scene.add(cheque);
let chStampKey=-1; function setStamp(v){ const k=Math.round(v*20); if(k===chStampKey) return; chStampKey=k; const c=chequeTex(v); chCv.getContext('2d').drawImage(c,0,0); chTx.needsUpdate=true; }

/* ---------- labels ---------- */
const LB={
  cuba:  label('CUBA',{size:150,border:'#3D8BFF'}),
  eeuu:  label('EE. UU.',{size:120}),
  gtmo:  label('GUANTÁNAMO',{size:130,sub:'BASE NAVAL DE EE. UU.'}),
  sc:    label('COMANDO SUR',{size:120,sub:'EJERCICIOS ANFIBIOS'}),
  inter: label('INTERCEPTAR',{size:120}),
  resc:  label('RESCATAR',{size:120}),
  evac:  label('EVACUAR',{size:120}),
  more:  label('+ MILITARES',{size:140,sub:'+ MEDIOS'}),
  narco: label('NARCOTRÁFICO',{size:130,sub:'VERSIÓN OFICIAL'}),
  cnn:   label('CNN',{size:150,sub:'OPCIONES PARA CUBA'}),
  sof:   label('FUERZAS ESPECIALES',{size:120}),
  quote: label('«ALGO MUY DRAMÁTICO»',{size:110,color:'#ffffff'}),
  years: label('2 AÑOS O ANTES',{size:130,color:'#F2B544'}),
  count: label('0',{size:200,sub:'EJERCICIOS DE DEFENSA · 2026',color:'#ffffff'}),
  hab:   label('LA HABANA',{size:120}),
  mad:   label('1 AÑO',{size:150,sub:'CAPTURA DE MADURO'}),
  y1903: label('1903',{size:170,sub:'CONTRATO DE ARRENDAMIENTO',color:'#F2B544'}),
};

/* ---------- beats ---------- */
const B=CFG.B;   // absolute beat starts
const beatOf=t=>{ let k='hook'; for(const [name,s] of Object.entries(B)) if(t>=s) k=name; return k; };
const dist=t=>Math.min(2.2*t,44+0.5*Math.max(0,t-20));
const shipPos=(f,t)=>V(f.x,0,f.z+40-dist(t)*f.v);

function setSky(night){ const n=night;
  skyU.top.value.setRGB(...mixC([0.23,0.18,0.48],[0.02,0.03,0.08],n)); skyU.mid.value.setRGB(...mixC([0.91,0.46,0.42],[0.06,0.09,0.2],n)); skyU.bot.value.setRGB(...mixC([1,0.79,0.54],[0.12,0.16,0.28],n));
  skyU.sunAmt.value=1-n; scene.fog.color.setRGB(...mixC([0.94,0.65,0.48],[0.05,0.07,0.14],n));
  sun.intensity=mix(2.6,0.5,n); sun.color.setRGB(...mixC([1,0.78,0.56],[0.55,0.68,1],n)); hemi.intensity=mix(1.0,0.35,n); oceanMat.color.setRGB(...mixC([0.16,0.44,0.6],[0.03,0.08,0.15],n)); }
const mixC=(a,b,x)=>a.map((v,i)=>mix(v,b[i],x));

function placeShip(obj,wake,pos,yaw,t,bob=0.08){ obj.position.copy(pos); obj.position.y=Math.sin(t*1.4+pos.x)*bob; obj.rotation.set(Math.sin(t*1.1+pos.z)*0.015,yaw,Math.sin(t*0.9+pos.x)*0.02);
  if(wake){ wake.position.set(pos.x,0.35,pos.z); wake.rotation.set(-Math.PI/2,0,yaw+Math.PI/2); } }

window.renderAt=function(t){
  const bt=beatOf(t); waves(t);
  const night = bt==='sof'? ease(lin(t,B.sof,B.sof+0.5)) : 0; setSky(night);
  const studio = ['cnn','trump','cal'].includes(bt);
  stu.visible=grid.visible=floor.visible=studio; stuLight.intensity=studio?2.5:0; sky.visible=!studio; ocean.visible=coast.visible=!studio;
  coastH.visible=hav.visible= bt==='hav'; cuTanks.forEach(k=>k.visible=bt==='hav');
  pent.visible=bt==='cnn'; folders.forEach(f=>f.visible=bt==='cnn'); hour.visible=bt==='trump'; calG.visible=bt==='cal';
  scene.fog.near = studio?400:60; scene.fog.far=studio?900:(bt==='hav'?320:260);
  for(const k in LB) LB[k].visible=false;

  // fleet (always sailing)
  const shipsOn=['hook','sc','gtmo','acts','more','narco','sof','y1903','cheque'].includes(bt);
  fleet.forEach((f,i)=>{ f.s.visible=f.w.visible=shipsOn && !(bt==='sof'); placeShip(f.s,f.w,shipPos(f,t),Math.PI/2,t); });
  // hovercraft: launched from big ship toward western beach
  craft.forEach((c,i)=>{ const st=B.sc+0.4+i*0.5; const on=t>=st && ['sc','gtmo','acts','more','y1903','cheque'].includes(bt);
    c.h.visible=c.w.visible=on; if(!on) return; const a=shipPos(fleet[3],st).add(V(-3,0,4)); const b=V(-22+i*6,0,-64); const x=clamp((t-st)/14);
    const pos=a.clone().lerp(b,x); placeShip(c.h,c.w,pos,Math.atan2(-(b.z-a.z),b.x-a.x),t,0.03); c.h.position.y=0.15; });
  // patrol + small boat (interception) and narco chase
  patrol.visible=pW.visible=narco.visible=nW.visible=false;
  if(bt==='acts' && t<B.acts+1.25){ const k=t-B.acts; patrol.visible=pW.visible=narco.visible=nW.visible=true;
    placeShip(narco,nW,V(-30+k*5.5,0,12),0,t,0.05); placeShip(patrol,pW,V(-36+k*7.6,0,15.5-k*2.2),0.25,t,0.05); }
  if(bt==='narco'){ const k=t-B.narco; patrol.visible=pW.visible=narco.visible=nW.visible=true;
    placeShip(narco,nW,V(-80+k*14,0,30),0,t,0.12); placeShip(patrol,pW,V(-92+k*14.2,0,31.5),0,t,0.12); }
  // helicopters
  helis.forEach(h=>h.visible=false); rope.visible=swimmer.visible=false;
  const spin=h=>{ h.userData.rot.rotation.y=t*40; h.userData.tr.rotation.z=t*55; h.userData.beacon.visible=Math.floor(t*2.5)%2===0; };
  if(bt==='acts' && t>=B.acts+1.25){ const h=helis[0]; h.visible=true; spin(h); const k=t-(B.acts+1.25); const lift=Math.max(0,t-B.evac);
    h.position.set(-20+lift*6,7.5+Math.sin(t*2)*0.15+lift*2.2,4-lift*3); h.rotation.set(0,-0.4+lift*0.1,-0.06*Math.min(1,lift));
    rope.visible=swimmer.visible=true; const ropeL=t<B.evac?6.6:mix(6.6,2.2,ease(lift/1.2)); rope.scale.y=ropeL/6; rope.position.set(h.position.x,h.position.y-0.8-ropeL/2,h.position.z);
    swimmer.position.set(h.position.x,t<B.evac?0.2+Math.sin(t*3)*0.05:h.position.y-0.8-ropeL,h.position.z); }
  if(bt==='sof'){ const k=t-B.sof; [helis[1],helis[2]].forEach((h,i)=>{ h.visible=true; spin(h); h.position.set(-6+i*7,4.2+Math.sin(t*1.7+i)*0.2,30-k*13-i*5); h.rotation.set(0.12,Math.PI/2,0); }); }
  // cargo plane landing + troops
  cargo.visible=bt==='more';
  { const k=clamp((t-B.more)/3.2); const runway=V(26,0,-86); const dir=V(Math.cos(0.12),0,-Math.sin(0.12));
    const pos=runway.clone().add(dir.clone().multiplyScalar(mix(-70,6,eout(k)))); pos.y=mix(16,1.4,ease(Math.min(1,k*1.25)));
    cargo.position.copy(pos); cargo.rotation.set(0,0.12,mix(-0.12,0,ease(k*1.3))); }
  const tk=bt==='more'||bt==='y1903'||bt==='cheque';
  troops.forEach((s,i)=>{ const st=B.more+0.8+i*0.045; const v=tk?(bt==='more'?eout(lin(t,st,st+0.25)):1):0; s.visible=v>0.01; s.scale.setScalar(Math.max(0.01,v)); });
  crates.forEach((c,i)=>{ const st=B.more+1.6+i*0.1; const v=tk?(bt==='more'?eout(lin(t,st,st+0.3)):1):0; c.visible=v>0.01; c.position.y=1.05+(1-v)*6; });
  base.userData.flag.rotation.y=Math.sin(t*3)*0.08; cuFlag.userData.f.rotation.y=Math.sin(t*3+1)*0.1;
  // pentagon folders
  folders.forEach((f,i)=>{ const st=B.cnn+1.1+i*0.45; const k=eout(lin(t,st,st+0.9)); f.position.copy(STU).add(V(mix(0,(i-1)*4.2,k),mix(0.3,6.2+Math.abs(i-1)*0.1,k),mix(0,4.5,k))); f.rotation.set(mix(0,1.15,k),0,(i-1)*-0.08*k); });
  // hourglass
  { const k=lin(t,B.trump,B.hav); sandTop.scale.set(mix(1,0.25,k),mix(1,0.2,k),mix(1,0.25,k)); sandTop.position.y=mix(5.0,4.2,k); sandBot.scale.setScalar(mix(0.35,1,k)); sandBot.position.y=mix(0.9,1.3,k); hour.rotation.y=t*0.25; }
  // calendar
  pages.forEach((pv,i)=>{ const st=B.cal+0.25+i*0.42; pv.rotation.x= i<5? -ease(lin(t,st,st+0.4))*Math.PI*0.95 : 0; });
  ring.scale.setScalar(eout(lin(t,B.cal+2.5,B.cal+2.9))||0.001); ring.visible=t>=B.cal+2.5;
  // cheque
  cheque.visible=bt==='cheque';

  /* ---------- camera ---------- */
  let p,q,fov=50,sunAt;
  const L0=shipPos(fleet[0],t);
  if(bt==='hook'){ const x=ease(t/B.sc); p=L0.clone().add(V(mix(7.5,3.5,x),mix(1.4,3.2,x),mix(9,-3,x))); q=L0.clone().add(V(0,mix(1.6,3,x),mix(-3,-20,x))); fov=mix(58,48,x); sunAt=L0; }
  else if(bt==='sc'){ const x=ease((t-B.sc)/(B.gtmo-B.sc)); const c=shipPos(fleet[3],t); p=V(mix(52,34,x),mix(30,22,x),mix(36,18,x)).add(V(0,0,-dist(t)*0.4)); q=c.clone().lerp(V(-10,0,-50),0.35*x); fov=48; sunAt=c; }
  else if(bt==='gtmo'){ const x=ease((t-B.gtmo)/(B.acts-B.gtmo)); p=V(mix(70,52,x),mix(34,26,x),mix(-30,-48,x)); q=V(20,3,-86); fov=46; sunAt=V(20,0,-86); }
  else if(bt==='acts'){ if(t<B.acts+1.25){ const k=t-B.acts; p=V(-24+k*6.5,2.2,22); q=V(-28+k*6.5,1,13); fov=50; sunAt=V(-26,0,13); }
    else { const k=t-(B.acts+1.25); p=V(-11+k*0.8,4.5+k*0.6,15+k*0.3); q=V(-20+Math.max(0,t-B.evac)*4,4.5+Math.max(0,t-B.evac)*1.8,3); fov=52; sunAt=V(-20,0,3); } }
  else if(bt==='more'){ const x=ease((t-B.more)/(B.narco-B.more)); p=V(mix(44,38,x),mix(3,7,x),mix(-70,-66,x)); q=cargo.position.clone().lerp(V(20,1,-80),ease(lin(t,B.more+3,B.more+4))); fov=55; sunAt=V(24,0,-84); }
  else if(bt==='narco'){ const k=t-B.narco; p=V(-82+k*14+4,2.6,40); q=V(-80+k*14+1,0.8,30); fov=50; sunAt=V(-78+k*14,0,30); }
  else if(bt==='cnn'){ const x=ease((t-B.cnn)/(B.sof-B.cnn)); const a=mix(-0.6,0.3,x); p=STU.clone().add(V(Math.sin(a)*mix(22,15,x),mix(20,11,x),Math.cos(a)*mix(22,15,x))); q=STU.clone().add(V(0,mix(0.5,4,ease(lin(t,B.cnn+1,B.cnn+2.5))),0)); fov=46; sunAt=STU; }
  else if(bt==='sof'){ const k=t-B.sof; const h=helis[1].position; p=V(h.x+5,h.y+1.3,h.z+11); q=V(h.x-1,h.y,h.z-12); fov=55; sunAt=h.clone(); }
  else if(bt==='trump'){ const x=ease((t-B.trump)/(B.hav-B.trump)); p=HG.clone().add(V(mix(-3,3,x),mix(5.5,4.6,x),mix(16,11.5,x))); q=HG.clone().add(V(0,3.6,0)); fov=48; sunAt=HG; }
  else if(bt==='hav'){ const x=ease((t-B.hav)/(B.cal-B.hav)); p=V(mix(-445,-412,x),mix(9,14,x),mix(-20,-28,x)); q=V(mix(-430,-408,x),6,-100); fov=52; sunAt=V(-420,0,-90); }
  else if(bt==='cal'){ const x=ease((t-B.cal)/(B.y1903-B.cal)); p=CAL.clone().add(V(mix(-3,1.2,x),mix(5,3.8,x),mix(13,9.5,x))); q=CAL.clone().add(V(0,3.3,0)); fov=46; sunAt=CAL; }
  else if(bt==='y1903'){ const x=ease((t-B.y1903)/(B.cheque-B.y1903)); p=V(mix(-20,10,x),mix(58,40,x),mix(-30,-40,x)); q=V(mix(6,16,x),0,-88); fov=50; sunAt=V(10,0,-88); }
  else { const x=ease(lin(t,B.cheque,B.cheque+1.6)); p=V(14,34,-46); q=V(18,0,-86).lerp(V(14,28,-52),x); fov=50; sunAt=V(14,0,-80); }
  // gentle handheld drift
  p.add(V(Math.sin(t*0.9)*0.12,Math.sin(t*1.3)*0.1,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.updateProjectionMatrix();
  sun.target.position.copy(sunAt); sun.position.copy(sunAt).add(SUNDIR.clone().multiplyScalar(90)); stuLight.position.copy(sunAt).add(V(-8,16,12));

  /* ---------- labels (billboards) ---------- */
  const pop=(st,dur=0.3)=>eout(lin(t,st,st+dur));
  if(bt==='hook'){ bill(LB.cuba,V(-8,26,-100),9*pop(2.2),pop(2.2,0.2)); }
  if(bt==='sc'){ const c=shipPos(fleet[3],t); bill(LB.sc,c.clone().add(V(0,9,0)),5.5*pop(B.sc+0.4),pop(B.sc+0.4,0.2)); }
  if(bt==='gtmo'){ bill(LB.gtmo,V(24,14,-86),11*pop(B.gtmo+0.3),pop(B.gtmo+0.3,0.2)); }
  if(bt==='acts'){ if(t<B.resc) bill(LB.inter,narco.position.clone().add(V(0,3.6,0)),2.6*pop(B.acts+0.1),1);
    else if(t<B.evac) bill(LB.resc,helis[0].position.clone().add(V(0,3.2,0)),2.8*pop(B.resc),1);
    else bill(LB.evac,helis[0].position.clone().add(V(0,3.2,0)),2.8*pop(B.evac),1); }
  if(bt==='more'){ bill(LB.more,V(24,9,-84),4.2*pop(B.more+1.2),pop(B.more+1.2,0.2)); }
  if(bt==='narco'){ bill(LB.narco,narco.position.clone().add(V(0,3.3,0)),2.6*pop(B.narco+0.2),1); }
  if(bt==='cnn'){ bill(LB.cnn,STU.clone().add(V(0,12.5,0)),5*pop(B.cnn+0.2),1); }
  if(bt==='sof'){ bill(LB.sof,helis[1].position.clone().add(V(0,3.5,-6)),3.2*pop(B.sof+0.2),1); }
  if(bt==='trump'){ bill(LB.quote,HG.clone().add(V(0,8.6,0)),2.6*pop(B.quote),pop(B.quote,0.2)); bill(LB.years,HG.clone().add(V(0,-0.4,2.8)),2.4*pop(B.years),pop(B.years,0.2)); }
  if(bt==='hav'){ bill(LB.hab,V(-416,22,-104),7*pop(B.hav+0.2),1);
    const k=ease(lin(t,B.count,B.count+2.4)); const n=Math.round(1762*k); const txt=n.toLocaleString('es-ES').replace(/\u00a0|\s/g,'.'); if(LB.count.userData.last!==txt){ LB.count.draw(n>=1000?txt:String(n),'EJERCICIOS DE DEFENSA · 2026'); LB.count.userData.last=txt; }
    bill(LB.count,p.clone().add(cam.getWorldDirection(V(0,0,0)).multiplyScalar(22)).add(V(0,-2.5,0)),4.2*pop(B.count-0.2),pop(B.count-0.2,0.2)); }
  if(bt==='cal'){ bill(LB.mad,CAL.clone().add(V(0,8.6,0.5)),3.4*pop(B.cal+2.6),pop(B.cal+2.6,0.2)); }
  if(bt==='y1903'){ bill(LB.y1903,V(14,10,-86),9*pop(B.c1903),pop(B.c1903,0.2)); }
  if(bt==='cheque'){ const k=eout(lin(t,B.cheque,B.cheque+0.8)); const dir=cam.getWorldDirection(V(0,0,0));
    const front=p.clone().add(dir.clone().multiplyScalar(mix(30,7.2,k))).add(V(0,mix(-6,0,k),0));
    cheque.position.copy(front); cheque.quaternion.copy(cam.quaternion); cheque.rotateX(Math.PI/2); cheque.rotateY(mix(1.2,0.06,k)+Math.sin(t*1.2)*0.02); cheque.rotateZ(Math.sin(t*0.8)*0.03);
    setStamp(eout(lin(t,B.stamp,B.stamp+0.22))); }

  const endK=ease(lin(t,B.end+0.3,B.end+1.0)); const fade=t>=B.end? ease(lin(t,B.end,B.end+0.45)) : 0;
  let cf=0; for(const s of Object.values(B)){ const d=t-s; if(d>=0&&d<0.18&&s>0.3) cf=Math.max(cf,(1-d/0.18)*0.0); }
  document.getElementById('fade').style.opacity=Math.max(fade,cf).toFixed(3);
  document.getElementById('end').style.opacity=endK.toFixed(3);
  document.getElementById('vig').style.opacity=(1-endK).toFixed(3);
  renderer.render(scene,cam);
  drawCaps(t);
};
window.READY=true;
</script>
</body>
</html>
