import * as THREE from 'three';
import { HQ, rbox, PM, glowM, noiseTex, Fire, Smoke, windowsTex } from './hq.js';
await document.fonts.load('800 70px Barlow'); await document.fonts.load('700 40px "Barlow Condensed"'); await document.fonts.load('800 40px "Barlow Condensed"');
await document.fonts.load('600 40px "IBM Plex Mono"'); await document.fonts.load('700 40px "IBM Plex Mono"');
const CU = await (await fetch('cues.json')).json();
const GEO = await (await fetch('geo.json')).json();
const C = (c, k) => CU.sent[c][k]; const ST = CU.starts; const END = CU.end; const GAP = CU.gap;

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lin=(t,a,b)=>clamp((t-a)/(b-a));
const ease=x=>0.5-0.5*Math.cos(Math.PI*clamp(x));
const eout=x=>Math.sin(Math.PI/2*clamp(x));
const mix=(a,b,x)=>a+(b-a)*x;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const rnd=(i)=>{ const x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };

const W=1920, H=1080;
const canvas=document.getElementById('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1); renderer.setSize(W,H,false);
const scene=new THREE.Scene(); scene.fog=new THREE.Fog(0x31446e,60,380);
const cam=new THREE.PerspectiveCamera(42,W/H,0.1,2500);
const hq=HQ(renderer,scene,cam,{env:0.55,bloom:0.5,bloomRadius:0.5,threshold:1.25,w:W,h:H});
const hemi=new THREE.HemisphereLight(0x9fb4e0,0x20263a,0.8); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xa8c0ff,1.6); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:300}); sun.shadow.bias=-0.0006; scene.add(sun); scene.add(sun.target);
const spot=new THREE.SpotLight(0xfff0dc,0,160,0.6,0.6,1.0); spot.castShadow=true; spot.shadow.mapSize.set(2048,2048); scene.add(spot); scene.add(spot.target);
const rim=new THREE.PointLight(0x7a6bff,0,80,1.2); scene.add(rim);
const warm=new THREE.PointLight(0xffb060,0,40,1.6); scene.add(warm);

/* sky dome (follows camera) */
const skyU={top:{value:new THREE.Color()},mid:{value:new THREE.Color()},bot:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1800,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
  vertexShader:`varying vec3 vd; void main(){ vd=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform vec3 top,mid,bot; varying vec3 vd; void main(){ float y=vd.y; vec3 c= y>0.04? mix(mid,top,smoothstep(0.04,0.55,y)) : mix(bot,mid,smoothstep(-0.08,0.04,y)); gl_FragColor=vec4(c,1.0); }`}));
scene.add(sky);
const moon=new THREE.Mesh(new THREE.CircleGeometry(30,40),new THREE.MeshBasicMaterial({color:new THREE.Color(0xeaf0ff).multiplyScalar(1.9),fog:false,toneMapped:false})); scene.add(moon);

const M=(color,o={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:0.6,metalness:0.05},o));
const shadowAll=o=>{ o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); return o; };
const cyl=(r1,r2,h,m,x=0,y=0,z=0,seg=16)=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m); c.position.set(x,y,z); return c; };
const sph=(r,m,x=0,y=0,z=0,s=24)=>{ const c=new THREE.Mesh(new THREE.SphereGeometry(r,s,Math.round(s*0.66)),m); c.position.set(x,y,z); return c; };
const tex=(w,h,draw)=>{ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d'); draw(g,w,h); const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
const dynTex=(w,h)=>{ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d'); const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; let last=null; return {t,g,cv,set(key,draw){ if(key===last) return; last=key; g.clearRect(0,0,w,h); draw(g,w,h); t.needsUpdate=true; }}; };

/* flags */
function flagTex(kind){ return tex(300,180,(g,w,h)=>{
  const hs=(cs)=>cs.forEach((c,i)=>{ g.fillStyle=c; g.fillRect(0,i*h/cs.length,w,h/cs.length+1); });
  const vs=(cs)=>cs.forEach((c,i)=>{ g.fillStyle=c; g.fillRect(i*w/cs.length,0,w/cs.length+1,h); });
  if(kind==='ru') hs(['#ffffff','#0039a6','#d52b1e']);
  else if(kind==='ua') hs(['#0057b7','#ffd700']);
  else if(kind==='de') hs(['#000000','#dd0000','#ffce00']);
  else if(kind==='fr') vs(['#0055a4','#ffffff','#ef4135']);
  else if(kind==='pl') hs(['#ffffff','#dc143c']);
  else if(kind==='ch'){ g.fillStyle='#da291c'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.fillRect(w/2-14,h/2-50,28,100); g.fillRect(w/2-50,h/2-14,100,28); }
  else if(kind==='se'){ g.fillStyle='#006aa7'; g.fillRect(0,0,w,h); g.fillStyle='#fecc00'; g.fillRect(90,0,34,h); g.fillRect(0,h/2-17,w,34); }
  else if(kind==='cs'){ hs(['#ffffff','#d7141a']); g.fillStyle='#11457e'; g.beginPath(); g.moveTo(0,0); g.lineTo(w*0.5,h/2); g.lineTo(0,h); g.fill(); }
  else if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#fff':'#b22234'; g.fillRect(0,i*h/13,w,h/13+1); } g.fillStyle='#3c3b6e'; g.fillRect(0,0,120,97); g.fillStyle='#fff'; for(let r=0;r<5;r++) for(let c=0;c<6;c++){ g.beginPath(); g.arc(12+c*19,12+r*18,3,0,7); g.fill(); } }
  else if(kind==='un'){ g.fillStyle='#4b92db'; g.fillRect(0,0,w,h); g.strokeStyle='#fff'; g.lineWidth=5; for(const r of [22,40,58]){ g.beginPath(); g.arc(w/2,h/2,r,0,7); g.stroke(); } g.beginPath(); g.moveTo(w/2-58,h/2); g.lineTo(w/2+58,h/2); g.moveTo(w/2,h/2-58); g.lineTo(w/2,h/2+58); g.stroke(); }
  // subtle cloth shading
  const gr=g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'rgba(0,0,0,.12)'); gr.addColorStop(.5,'rgba(255,255,255,.06)'); gr.addColorStop(1,'rgba(0,0,0,.14)'); g.fillStyle=gr; g.fillRect(0,0,w,h); }); }
const WAVE=[];
const goldM=PM(0xd9b44a,{r:0.28,m:0.9});
function poleFlag(kind,{h=7,fw=3,fh=1.8}={}){ const g=new THREE.Group(); g.add(cyl(0.07,0.07,h,goldM,0,h/2,0,12)); g.add(sph(0.16,goldM,0,h+0.1,0,16));
  const geo=new THREE.PlaneGeometry(fw,fh,24,10); const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:flagTex(kind),side:THREE.DoubleSide,roughness:0.85})); f.position.set(fw/2+0.06,h-fh/2-0.1,0); f.castShadow=true; g.add(f);
  WAVE.push({geo,base:geo.attributes.position.array.slice(),fw,ph:WAVE.length*1.7}); return g; }
function waveFlags(t){ for(const w of WAVE){ const a=w.geo.attributes.position.array, b=w.base; for(let i=0;i<a.length;i+=3){ const u=(b[i]+w.fw/2)/w.fw; a[i+2]=Math.sin(b[i]*2.0-t*3.4+w.ph)*0.2*u; a[i+1]=b[i+1]-u*u*0.15; } w.geo.attributes.position.needsUpdate=true; w.geo.computeVertexNormals(); } }

/* floating labels (overlay pass: crisp, never bloomed) */
function makeLabel(txt,{size=120,color='#ffffff',bg='rgba(9,18,34,.92)',border='#3D8BFF',sub=null,subColor='#9fe9ff'}={}){
  const w=1024, h=sub?400:256;
  const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d');
  const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8;
  const mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w/h,1),mat); mesh.renderOrder=10;
  const font='800 {s}px "Barlow Condensed"'; const maxW=w-150;
  let ms=Math.round(size*1.3); g.font=font.replace('{s}',ms); while(g.measureText(txt).width>maxW && ms>40){ ms-=4; g.font=font.replace('{s}',ms); } const tw=g.measureText(txt).width;
  let ss=Math.round(ms*0.4), sw=0; if(sub){ g.font='700 '+ss+'px "IBM Plex Mono"'; while(g.measureText(sub).width>maxW && ss>18){ ss-=2; g.font='700 '+ss+'px "IBM Plex Mono"'; } sw=g.measureText(sub).width; }
  const padX=44, padY=26, gap=sub?14:0;
  const bw=Math.max(tw,sw)+padX*2, bh=ms*0.92+(sub?gap+ss*1.1:0)+padY*2, x0=(w-bw)/2, y0=(h-bh)/2;
  g.fillStyle=bg; g.fillRect(x0,y0,bw,bh); g.lineWidth=8; g.strokeStyle=border; g.strokeRect(x0,y0,bw,bh);
  for(const [dx,dy] of [[x0,y0],[x0+bw,y0+bh]]){ g.beginPath(); g.arc(dx,dy,15,0,7); g.fillStyle='#fff'; g.fill(); g.beginPath(); g.arc(dx,dy,10,0,7); g.fillStyle=border; g.fill(); }
  g.textAlign='center'; g.textBaseline='middle';
  g.fillStyle=color; g.font=font.replace('{s}',ms); g.fillText(txt,w/2,y0+padY+ms*0.48);
  if(sub){ g.font='700 '+ss+'px "IBM Plex Mono"'; g.fillStyle=subColor; g.fillText(sub,w/2,y0+padY+ms*0.92+gap+ss*0.55); }
  tx.needsUpdate=true; mesh.userData.fill=bw/w; hq.overlay.add(mesh); mesh.visible=false; return mesh; }
const LCACHE={};
const LBL=(txt,sub,o={})=>{ const k=txt+'|'+sub+'|'+(o.border||''); return LCACHE[k]||(LCACHE[k]=makeLabel(txt,Object.assign({sub},o))); };
function SA(x,y,D=20){ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); const rt=V(1,0,0).applyQuaternion(cam.quaternion); const th=D*Math.tan(cam.fov*Math.PI/360);
  return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*th)).add(rt.multiplyScalar(x*th*cam.aspect)); }
function bill(m,pos,frac,op){ const d=cam.position.distanceTo(pos); const wv=2*d*Math.tan(cam.fov*Math.PI/360)*cam.aspect;
  m.position.copy(pos); m.quaternion.copy(cam.quaternion); m.scale.setScalar(Math.max(0.0001,frac*wv/m.geometry.parameters.width)); m.material.opacity=op; m.visible=op>0.005; }

/* studio shell: gradient dome + neon grid + glossy floor */
function studio(group,R,top,bot){ const u={top:{value:new THREE.Color(top)},bot:{value:new THREE.Color(bot)}};
  const d=new THREE.Mesh(new THREE.SphereGeometry(R,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,uniforms:u,
    vertexShader:`varying vec3 vd; void main(){ vd=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`uniform vec3 top,bot; varying vec3 vd; void main(){ gl_FragColor=vec4(mix(bot,top,smoothstep(-0.3,0.6,vd.y)),1.0); }`}));
  group.add(d); const grid=new THREE.GridHelper(R*2,Math.round(R),0x3D8BFF,0x3a2f6a); grid.position.y=0.01; grid.material.transparent=true; grid.material.opacity=0.42; group.add(grid);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(R,64),new THREE.MeshPhysicalMaterial({color:0x100c22,roughness:0.25,metalness:0.2,clearcoat:1,clearcoatRoughness:0.1})); floor.rotation.x=-Math.PI/2; floor.position.y=-0.02; floor.receiveShadow=true; group.add(floor);
  return {u,grid,floor,dome:d}; }

/* paper document with bump + slight curl */
const paperBump=noiseTex(51,{repeat:3,contrast:0.8});
function paper(w,h,map,{color=0xc9c0ae}={}){ const geo=new THREE.PlaneGeometry(w,h,24,30); const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i); p.setZ(i,Math.sin(x*0.6)*0.05+Math.pow(Math.abs(y)/(h/2),3)*0.18); } geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color,map,roughness:0.85,bumpMap:paperBump,bumpScale:0.5,side:THREE.DoubleSide})); m.castShadow=true; m.receiveShadow=true; return m; }
function docTex(lines,{title='',top='',w=800,h=1060,list=null,sign=true}={}){ return tex(w,h,(g)=>{
  const gr=g.createRadialGradient(w/2,h/2,100,w/2,h/2,700); gr.addColorStop(0,'#f3ead6'); gr.addColorStop(1,'#d8c6a0'); g.fillStyle=gr; g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(120,90,50,.5)'; g.lineWidth=3; g.strokeRect(40,40,w-80,h-80);
  g.fillStyle='#1b1a18'; g.textAlign='center'; g.font='600 30px "IBM Plex Mono"'; g.fillText(top,w/2,118);
  g.font='800 84px "Barlow Condensed"'; g.fillText(title,w/2,220); g.fillRect(90,256,w-180,4);
  g.textAlign='left'; g.font='600 30px "IBM Plex Mono"'; g.fillStyle='#4f4a40'; lines.forEach((l,i)=>g.fillText(l,96,330+i*54));
  if(list){ g.font='700 30px "IBM Plex Mono"'; list.forEach((l,i)=>{ g.strokeStyle='#4f4a40'; g.lineWidth=3; g.strokeRect(96,300+i*52,28,28); g.fillText(l,142,325+i*52); }); }
  if(sign){ g.strokeStyle='#1b1a18'; g.lineWidth=3; g.beginPath(); g.moveTo(w-360,h-150); g.bezierCurveTo(w-310,h-200,w-250,h-100,w-120,h-170); g.stroke(); } }); }
function torn(w,h,map){ const g=new THREE.Group(); const halves=[];
  for(const s of [0,1]){ const geo=new THREE.PlaneGeometry(w/2,h,12,30); const uv=geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,uv.getX(i)*0.5+s*0.5);
    const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i); if((s===0&&x>w/4-1e-3)||(s===1&&x<-w/4+1e-3)) p.setX(i,x+Math.sin(y*7.3)*0.08+Math.sin(y*19)*0.04); }
    geo.computeVertexNormals(); const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0xc9c0ae,map,roughness:0.85,bumpMap:paperBump,bumpScale:0.5,side:THREE.DoubleSide})); m.castShadow=true; m.position.x=(s?1:-1)*w/4; g.add(m); halves.push(m); }
  g.rip=(k)=>{ halves.forEach((m,i)=>{ const s=i?1:-1; m.position.set(s*(w/4+k*w*0.35),-k*k*h*0.6,k*0.5); m.rotation.set(k*0.4,s*k*0.3,s*k*0.55); }); }; return g; }

const pipeM=PM(0xc9ced4,{r:0.3,m:0.85}), blackM=PM(0x15171a,{r:0.4}), whiteM=PM(0xf2f0ea,{r:0.35,cc:0.3}), redM=PM(0xd8261c,{r:0.35,cc:0.6});
const woodM=PM(0x6a4126,{r:0.5,cc:0.3,noise:31,bump:0.01,rep:3});

/* ======================= SET FRONT: snowy night front, Kyiv, pylons ======================= */
const SETS={}; const PROPS=[];
const prop=(o)=>{ PROPS.push(o); return o; };
const FRONT=new THREE.Group(); scene.add(FRONT); SETS.front=FRONT;
const snowM=PM(0xe9eef7,{r:0.88,noise:5,bump:0.04,rep:10});
{ const geo=new THREE.PlaneGeometry(700,500,160,110); geo.rotateX(-Math.PI/2); const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); p.setY(i,Math.sin(x*0.04)*1.2+Math.cos(z*0.05+x*0.01)*1.4+Math.sin(x*0.13+z*0.11)*0.35-0.6); }
  geo.computeVertexNormals(); const gr=new THREE.Mesh(geo,snowM); gr.receiveShadow=true; FRONT.add(gr); }
const gH=(x,z)=>Math.sin(x*0.04)*1.2+Math.cos(z*0.05+x*0.01)*1.4+Math.sin(x*0.13+z*0.11)*0.35-0.6;
/* trenches: berm + sandbags (instanced) + wire coils */
const bagGeo=new (await import('three/addons/geometries/RoundedBoxGeometry.js')).RoundedBoxGeometry(1.0,0.38,0.55,3,0.16);
function trench(z,len,col,flip){ const g=new THREE.Group();
  const sh=new THREE.Shape(); sh.moveTo(-3,0); sh.bezierCurveTo(-1.5,0.2,-1.2,1.6,0,1.7); sh.bezierCurveTo(1.2,1.6,1.5,0.2,3,0); sh.lineTo(-3,0);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false,curveSegments:16}); bg.rotateY(Math.PI/2); bg.translate(-len/2,0,0);
  const berm=new THREE.Mesh(bg,PM(0xdfe6f2,{r:0.9,noise:6,bump:0.05,rep:6})); g.add(berm);
  const n=Math.floor(len/1.05)*3; const bags=new THREE.InstancedMesh(bagGeo,PM(col,{r:0.85,noise:7,bump:0.02,rep:2}),n); const m4=new THREE.Matrix4(); let k=0;
  for(let row=0;row<3;row++) for(let i=0;i<n/3;i++){ const x=-len/2+i*1.05+(row%2)*0.5; m4.makeRotationY((rnd(i+row*99)-0.5)*0.15); m4.setPosition(x,1.75+row*0.36,(flip?-1:1)*(0.5-row*0.15)); bags.setMatrixAt(k++,m4); }
  bags.castShadow=bags.receiveShadow=true; g.add(bags);
  const path=new THREE.Curve(); path.getPoint=(u,o=new THREE.Vector3())=>o.set(-len/2+u*len,0.75+Math.sin(u*len*5.0)*0.55,(flip?-1:1)*4.2+Math.cos(u*len*5.0)*0.55);
  const wire=new THREE.Mesh(new THREE.TubeGeometry(path,Math.floor(len*14),0.035,5,false),pipeM); g.add(wire);
  for(let i=0;i<len/6;i++){ const post=cyl(0.07,0.07,1.8,woodM,-len/2+i*6,0.9,(flip?-1:1)*4.2,6); g.add(post); }
  g.position.set(0,0,z); return shadowAll(g); }
FRONT.add(trench(-14,180,0x8a8466,true)); FRONT.add(trench(14,180,0x7d7a5c,false));
const fRU=poleFlag('ru',{h:8}); fRU.position.set(-6,1.5,-19); FRONT.add(fRU);
const fUA=poleFlag('ua',{h:8}); fUA.position.set(4,1.5,19); FRONT.add(fUA);
/* howitzer */
function howitzer(col){ const g=new THREE.Group(); const m=PM(col,{r:0.55,m:0.35,noise:15,bump:0.01,rep:2});
  const pts=[]; for(const [r,y] of [[0,0],[0.32,0],[0.3,1.0],[0.24,1.2],[0.22,5.4],[0.28,5.5],[0.28,6.1],[0.2,6.2],[0,6.2]]) pts.push(new THREE.Vector2(r,y));
  const bar=new THREE.Mesh(new THREE.LatheGeometry(pts,24),m); bar.rotation.z=-Math.PI/2+0.42; bar.position.set(-0.6,1.7,0); g.add(bar);
  g.add(rbox(1.6,0.9,1.1,0.15,m,-0.4,1.6,0)); g.add(rbox(0.12,1.6,2.6,0.05,m,0.3,1.5,0));
  for(const z of [-1.0,1.0]){ const wh=new THREE.Group(); const tire=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.2,14,32),blackM); wh.add(tire); const hub=cyl(0.3,0.3,0.25,m,0,0,0,20); hub.rotation.x=Math.PI/2; wh.add(hub); wh.position.set(-0.4,0.8,z*1.05); g.add(wh); }
  for(const s of [-1,1]){ const tr=rbox(4.2,0.22,0.22,0.08,m,-2.6,0.55,s*0.6); tr.rotation.y=s*0.2; g.add(tr); }
  const flash=Fire({n:14,w:1.6,h:1.6,light:false,seed:col%97,heat:1.6}); flash.position.set(5.0,4.1,0); flash.rotation.z=-1.1; g.add(flash); g.userData.flash=flash; return shadowAll(g); }
const gunRU=howitzer(0x5a6148); gunRU.position.set(10,0.9,-22); gunRU.rotation.y=Math.PI/2+0.3; FRONT.add(gunRU);
const gunUA=howitzer(0x6a6a4a); gunUA.position.set(-12,0.9,22); gunUA.rotation.y=-Math.PI/2+0.25; FRONT.add(gunUA);
/* giant countdown clock */
const clk=prop(new THREE.Group()); FRONT.add(clk);
{ clk.add(rbox(15,4.6,1.4,0.5,PM(0x1a1f2b,{r:0.35,m:0.6,cc:0.8}),0,0,0)); clk.add(rbox(14.2,3.8,0.2,0.2,PM(0x05070c,{r:0.2}),0,0,0.66));
  for(const x of [-6.2,6.2]){ clk.add(cyl(0.12,0.12,8,pipeM,x,-5,0,10)); }
  const bell=new THREE.Mesh(new THREE.TorusGeometry(0.9,0.12,10,40),goldM); bell.position.set(0,2.9,0); clk.add(bell); }
const clkT=dynTex(1400,360); const clkFace=new THREE.Mesh(new THREE.PlaneGeometry(14,3.6),new THREE.MeshBasicMaterial({map:clkT.t,transparent:true,toneMapped:false,color:new THREE.Color(1.7,1.7,1.7)})); clkFace.position.z=0.78; clk.add(clkFace);
function setClock(sec,col='#ff5a3a'){ sec=Math.max(0,Math.floor(sec)); const hh=String(Math.floor(sec/3600)).padStart(2,'0'), mm=String(Math.floor(sec/60)%60).padStart(2,'0'), ss=String(sec%60).padStart(2,'0');
  clkT.set(hh+mm+ss+col,(g,w,h)=>{ g.font='700 250px "IBM Plex Mono"'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='rgba(255,90,58,.08)'; g.fillText('88:88:88',w/2,h/2+10); g.fillStyle=col; g.fillText(hh+':'+mm+':'+ss,w/2,h/2+10); }); }
/* snow particles around camera */
const SN=2600; const snowGeo=new THREE.BufferGeometry(); const snowP=new Float32Array(SN*3); snowGeo.setAttribute('position',new THREE.BufferAttribute(snowP,3));
const flake=tex(64,64,(g)=>{ const gr=g.createRadialGradient(32,32,0,32,32,30); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({size:0.22,map:flake,transparent:true,depthWrite:false,color:0xffffff,opacity:0.9})); snow.frustumCulled=false; scene.add(snow);
function snowAt(t,on){ snow.visible=on; if(!on) return; const c=cam.position; const wr=(v,R)=>((v+R)%(2*R)+2*R)%(2*R)-R;
  for(let i=0;i<SN;i++){ const bx=(rnd(i)-0.5)*70, bz=(rnd(i+1e4)-0.5)*70, y0=rnd(i+2e4)*40; const y=wr(y0-t*(1.6+rnd(i+3e4)),20);
    snowP[i*3]=c.x+wr(bx+t*0.6+Math.sin(t*0.7+i)*0.5-c.x,35); snowP[i*3+1]=c.y+y; snowP[i*3+2]=c.z+wr(bz-c.z,35); } snowGeo.attributes.position.needsUpdate=true; }

/* Kyiv at night (x=+170): windows, golden domes, christmas tree */
const CITY=V(170,0,0); const city=prop(new THREE.Group()); city.position.copy(CITY); FRONT.add(city);
{ const wt=[0,1,2,3].map(s=>windowsTex({cols:6,rows:10,lit:0.45,seed:s+3,frame:'#4a5060',glass:'#151b26',light:'#ffd98a'}));
  for(let i=0;i<46;i++){ const a=rnd(i)*Math.PI*2, r=14+rnd(i+5)*42; const x=Math.cos(a)*r, z=Math.sin(a)*r-10; if(Math.abs(x)<9&&Math.abs(z+4)<12) continue;
    const h=8+rnd(i+9)*26, w=5+rnd(i+2)*5; const t=wt[i%4].clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,h/14);
    const m=new THREE.MeshStandardMaterial({color:0x7a8496,map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0.7,roughness:0.5,metalness:0.2});
    const b=rbox(w,h,w,0.3,m,x,h/2,z); city.add(b); const cap=rbox(w*0.9,0.5,w*0.9,0.15,PM(0x2a2f3a,{r:0.5}),x,h+0.25,z); city.add(cap); }
  // church with golden onion domes
  const ch=new THREE.Group(); ch.add(rbox(10,7,8,0.3,whiteM,0,3.5,0));
  const dome=(r,h)=>{ const pts=[]; for(let i=0;i<=24;i++){ const u=i/24; const rr=r*Math.sin(Math.PI*Math.min(1,u*1.15))*(1-u*0.5)+(u>0.85?0:0); pts.push(new THREE.Vector2(Math.max(0.02,rr),u*h)); } return new THREE.Mesh(new THREE.LatheGeometry(pts,40),PM(0xe0b040,{r:0.18,m:1.0})); };
  for(const [x,z,s] of [[0,0,1.3],[-3.6,-2.6,0.8],[3.6,-2.6,0.8],[-3.6,2.6,0.8],[3.6,2.6,0.8]]){ const dr=cyl(1.2*s,1.2*s,2.4*s,whiteM,x,7+1.2*s,z,24); ch.add(dr); const d=dome(1.5*s,3.2*s); d.position.set(x,7+2.4*s,z); ch.add(d); const cr=rbox(0.12,1.2,0.12,0.03,goldM,x,7+5.8*s,z); ch.add(cr); const cr2=rbox(0.6,0.1,0.1,0.03,goldM,x,7+6.0*s,z); ch.add(cr2); }
  ch.position.set(-4,0,-4); city.add(ch);
  // big christmas tree with bulbs
  const tr=new THREE.Group(); const tm=PM(0x1f5a3a,{r:0.7,noise:8,bump:0.03,rep:2});
  for(let i=0;i<5;i++){ const c=new THREE.Mesh(new THREE.ConeGeometry(4.2-i*0.75,4.2,24),tm); c.position.y=3+i*2.4; tr.add(c); }
  tr.add(cyl(0.5,0.6,2,woodM,0,1,0,12)); const bulbs=[0xff4a3a,0xffd24a,0x4ab0ff,0xffffff].map(c=>glowM(c,3.2));
  for(let i=0;i<80;i++){ const y=2+rnd(i)*11.5; const r=(4.2-(y-1)/2.4*0.75)*0.95*(1-(y-2)/14)+0.2; const a=i*2.4; tr.add(sph(0.16,bulbs[i%4],Math.cos(a)*r,y,Math.sin(a)*r,10)); }
  const star=new THREE.Mesh(new THREE.OctahedronGeometry(0.8,0),glowM(0xffe08a,4)); star.position.y=15; tr.add(star); tr.position.set(10,0,6); city.add(shadowAll(tr)); }
/* missiles + attack drones (city attack) */
function missile(){ const g=new THREE.Group(); const pts=[]; for(const [r,y] of [[0,0],[0.32,0.1],[0.34,3.6],[0.3,4.3],[0.16,4.9],[0,5.2]]) pts.push(new THREE.Vector2(r,y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts,24),PM(0xe8e8e8,{r:0.35,m:0.3,cc:0.5}))); const tip=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.305,0),new THREE.Vector2(0.16,0.6),new THREE.Vector2(0,0.9)],24),redM); tip.position.y=4.3; g.add(tip);
  for(let i=0;i<4;i++){ const f=rbox(0.04,0.7,0.6,0.02,PM(0x3a3f48,{r:0.4}),0,0.35,0); f.position.set(Math.cos(i*Math.PI/2)*0.42,0.35,Math.sin(i*Math.PI/2)*0.42); f.rotation.y=-i*Math.PI/2; g.add(f); }
  const ex=Fire({n:12,w:0.6,h:1.6,light:false,seed:3,heat:1.3}); ex.rotation.x=Math.PI; ex.position.y=0.05; g.add(ex); g.userData.ex=ex; return shadowAll(g); }
function drone(){ const g=new THREE.Group(); const s=new THREE.Shape(); s.moveTo(2.2,0); s.lineTo(-1.2,1.6); s.lineTo(-1.0,0); s.lineTo(-1.2,-1.6); s.closePath();
  const wg=new THREE.ExtrudeGeometry(s,{depth:0.12,bevelEnabled:true,bevelSize:0.06,bevelThickness:0.05,bevelSegments:3}); wg.rotateX(Math.PI/2); g.add(new THREE.Mesh(wg,PM(0x3c4148,{r:0.5,m:0.3,noise:17,rep:2})));
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.22,2.6,6,16),PM(0x4a4f56,{r:0.45,m:0.3})); body.rotation.z=Math.PI/2; body.position.y=0.05; g.add(body);
  for(const z of [-1.3,1.3]) g.add(rbox(0.3,0.5,0.04,0.02,PM(0x3c4148,{r:0.5}),-1.1,0.25,z));
  const pr=rbox(0.06,0.9,0.12,0.03,blackM,-1.55,0.05,0); g.add(pr); g.userData.pr=pr; return shadowAll(g); }
const MIS=[], DRN=[], BOOM=[];
for(let i=0;i<6;i++){ const m=missile(); m.scale.setScalar(1.7); city.add(m); MIS.push(m); }
for(let i=0;i<10;i++){ const d=drone(); d.scale.setScalar(1.5); city.add(d); DRN.push(d); }
for(let i=0;i<7;i++){ const f=Fire({n:22,w:4,h:6,light:false,seed:40+i,heat:1.2}); const s=Smoke({n:14,w:3,h:30,seed:40+i,color:0x262830}); const x=(rnd(i+70)-0.5)*60, z=(rnd(i+80)-0.5)*40-14; f.position.set(x,0.5,z); s.position.set(x,1,z); city.add(f); city.add(s); BOOM.push({f,s,x,z,at:i*0.9}); }
function cityAttack(t,t0,on){ MIS.forEach((m,i)=>{ const st=t0+i*0.9, k=clamp((t-st)/2.4); const b=BOOM[i]; const from=V(b.x-40,60,b.z-110), to=V(b.x,1,b.z); m.visible=on&&k>0&&k<1;
    const p=from.clone().lerp(to,k); m.position.copy(p); m.lookAt(to); m.rotateX(Math.PI/2); m.userData.ex.update(t,m.visible,1); });
  DRN.forEach((d,i)=>{ const st=t0+i*0.55, k=clamp((t-st)/6); const x=(rnd(i+33)-0.5)*70; d.visible=on&&k>0&&k<0.98; d.position.set(x-30+k*30,30-k*22+Math.sin(t*2+i)*0.5,-120+k*110); d.rotation.set(0,-Math.PI/2-0.25,Math.sin(t*3+i)*0.1); d.userData.pr.rotation.x=t*40; });
  BOOM.forEach((b,i)=>{ const st=t0+i*0.9+2.4; const k=t-st; b.f.update(t,on&&k>0&&k<5,k<0?0:Math.max(0.35,1.3-k*0.25)); b.s.update(t,on&&k>0,Math.min(1,k*0.4+0.2)); }); }

/* satellite + scanning beam (US-led monitoring) */
function satellite(){ const g=new THREE.Group(); const foil=PM(0xd7a640,{r:0.25,m:1,noise:91,bump:0.02,rep:2}); g.add(rbox(2.2,2.6,2.2,0.15,foil,0,0,0));
  const pT=tex(512,256,(c,w,h)=>{ c.fillStyle='#0d2350'; c.fillRect(0,0,w,h); c.strokeStyle='#5f8fe0'; c.lineWidth=3; for(let x=0;x<=w;x+=42){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); } for(let y=0;y<=h;y+=42){ c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); } });
  for(const s of [-1,1]){ const pn=new THREE.Mesh(new THREE.BoxGeometry(6,0.08,2.4),[pipeM,pipeM,new THREE.MeshStandardMaterial({map:pT,roughness:0.2,metalness:0.6}),new THREE.MeshStandardMaterial({map:pT,roughness:0.2,metalness:0.6}),pipeM,pipeM]); pn.position.x=s*4.4; g.add(pn); { const ar=cyl(0.08,0.08,1.4,pipeM,s*1.2,0,0,8); ar.rotation.z=Math.PI/2; g.add(ar); } }
  const dish=new THREE.Mesh(new THREE.LatheGeometry([0,0.3,0.6,0.9,1.1].map((r,i)=>new THREE.Vector2(r*1.2,i*i*0.06)),32),PM(0xeeeeee,{r:0.3,m:0.4,side:THREE.DoubleSide})); dish.rotation.x=Math.PI; dish.position.y=-1.4; g.add(dish);
  const lamp=sph(0.15,glowM(0x3bd5ff,4),0,1.5,0,12); g.add(lamp); return shadowAll(g); }
const sat=prop(satellite()); FRONT.add(sat);
const beamM=new THREE.MeshBasicMaterial({color:new THREE.Color(0x3bd5ff).multiplyScalar(1.3),transparent:true,opacity:0.1,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
const beam=prop(new THREE.Mesh(new THREE.CylinderGeometry(0.5,16,44,40,1,true),beamM)); FRONT.add(beam);
const scanRing=prop(new THREE.Mesh(new THREE.RingGeometry(15.4,16,96),new THREE.MeshBasicMaterial({color:new THREE.Color(0x3bd5ff).multiplyScalar(2.6),toneMapped:false,transparent:true,side:THREE.DoubleSide,depthWrite:false}))); scanRing.rotation.x=-Math.PI/2; FRONT.add(scanRing);
const frozen=prop(missile()); frozen.scale.setScalar(1.6); FRONT.add(frozen);

/* power pylons (energy truce) at x=-170 */
const PYL=V(-170,0,0); const pylons=prop(new THREE.Group()); pylons.position.copy(PYL); FRONT.add(pylons); const SPARK=[];
{ const sm=PM(0x8a9099,{r:0.4,m:0.85});
  const tower=()=>{ const g=new THREE.Group(); const H=22; for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const leg=cyl(0.14,0.18,H,sm,0,H/2,0,6); const top=V(sx*0.6,H,sz*0.6), bot=V(sx*3,0,sz*3); leg.position.copy(top.clone().add(bot).multiplyScalar(0.5)); leg.quaternion.setFromUnitVectors(V(0,1,0),top.clone().sub(bot).normalize()); leg.scale.y=top.distanceTo(bot)/H; g.add(leg); }
    for(let i=0;i<7;i++){ const y=i*3.2+1, w=mix(3,0.6,y/H)*2; for(const r of [0,Math.PI/2]){ const b=rbox(w,0.12,0.12,0.04,sm,0,y,0); b.rotation.y=r; b.position.set(r?0:0,y,r?0:0); const b1=b.clone(); b1.position[r?'x':'z']=w/2; const b2=b.clone(); b2.position[r?'x':'z']=-w/2; g.add(b1); g.add(b2); } }
    for(const [y,w] of [[17,9],[21,6]]){ g.add(rbox(w,0.3,0.4,0.08,sm,0,y,0)); for(const x of [-w/2+0.3,w/2-0.3]){ g.add(cyl(0.12,0.12,1.4,PM(0x7fb0d8,{r:0.2,cc:1}),x,y-0.8,0,10)); } }
    return shadowAll(g); };
  const xs=[-60,-20,20,60]; xs.forEach(x=>{ const tw=tower(); tw.position.set(x,gH(PYL.x+x,0),0); tw.rotation.y=Math.PI/2; pylons.add(tw); });
  for(let k=0;k<3;k++) for(let i=0;i<3;i++){ const y=[16.2,16.2,20.2][k], z=[-4.2,4.2,-2.7][k]+(k===2?0:0); const a=V(xs[i],y,z), b=V(xs[i+1],y,z);
    const cur=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,0.5).add(V(0,-3.2,0)),b); pylons.add(new THREE.Mesh(new THREE.TubeGeometry(cur,40,0.06,6,false),blackM)); }
  for(let i=0;i<4;i++){ const f=Fire({n:10,w:0.9,h:1.4,light:false,seed:120+i,heat:1.8}); f.position.set(xs[i]+0.0,15.6,i%2?4.2:-4.2); pylons.add(f); SPARK.push(f); } }

/* ======================= SET MAP: studio with extruded Ukraine ======================= */
const MAPO=V(1000,0,0); const MAP=new THREE.Group(); MAP.position.copy(MAPO); scene.add(MAP); SETS.map=MAP;
const mapStu=studio(MAP,140,0x0e1838,0x241848);
const PX=(lon,lat)=>V((lon-31.5)*3.3,0,-(lat-48.5)*5);
function extrudeCountry(polys,mat,h,dec=1){ const g=new THREE.Group(); for(const ring of polys){ if(ring.length<6) continue; const pts=ring.filter((_,i)=>i%dec===0).map(([lo,la])=>{ const p=PX(lo,la); return new THREE.Vector2(p.x,-p.z); });
    const s=new THREE.Shape(pts); const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:0.12,bevelSize:0.12,bevelSegments:2,curveSegments:2}); geo.rotateX(-Math.PI/2); const m=new THREE.Mesh(geo,mat); m.castShadow=m.receiveShadow=true; g.add(m); } return g; }
const uaM=PM(0x2f6fd8,{r:0.35,cc:0.8,noise:81,rep:3}), nbM=PM(0x2a2f44,{r:0.55,cc:0.3,noise:82,rep:3}), ruM=PM(0x4a3040,{r:0.5,cc:0.3,noise:83,rep:3});
const mapUA=extrudeCountry(GEO['Ukraine'],uaM,1.2); MAP.add(mapUA);
for(const n of ['Belarus','Poland','Moldova','Romania','Slovakia','Hungary']) MAP.add(extrudeCountry(GEO[n],nbM,0.6,1));
MAP.add(extrudeCountry(GEO['Russia'].filter(r=>Math.min(...r.map(p=>p[0]))<60 && Math.max(...r.map(p=>p[0]))>20),ruM,0.8,2));
function zonePoly(pts,col,h,y){ const s=new THREE.Shape(pts.map(([lo,la])=>{ const p=PX(lo,la); return new THREE.Vector2(p.x,-p.z); })); const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:0.1,bevelSize:0.1,bevelSegments:2}); geo.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo,PM(col,{r:0.3,cc:0.8,emissive:col,ei:0.25})); m.position.y=y; m.castShadow=true; return m; }
const OCC=[[33.4,46.3],[33.9,46.6],[35.0,47.4],[36.3,47.7],[37.2,48.1],[37.6,48.5],[38.0,48.7],[38.1,49.2],[37.7,49.6],[38.0,50.0],[39.2,49.9],[40.1,49.6],[40.1,48.9],[39.7,47.9],[38.3,47.1],[36.9,46.7],[35.3,46.3],[34.6,46.1]];
const CRIMEA=[[33.6,46.1],[32.6,45.4],[33.5,44.5],[34.6,44.8],[35.6,45.1],[36.6,45.4],[35.4,45.9],[34.8,46.1]];
const DON14=[[37.8,47.1],[37.6,47.9],[38.1,48.25],[38.7,48.85],[39.4,48.9],[40.1,49.4],[40.2,48.8],[39.8,47.8],[38.3,47.1]];
const zOcc=prop(zonePoly(OCC,0xd8323a,0.3,1.25)); const zCri=prop(zonePoly(CRIMEA,0xd8323a,0.3,1.25)); const zDon=prop(zonePoly(DON14,0xd8323a,0.3,1.25)); MAP.add(zOcc); MAP.add(zCri); MAP.add(zDon);
function pin(col){ const g=new THREE.Group(); g.add(cyl(0.06,0.06,3,pipeM,0,1.5,0,8)); g.add(sph(0.5,PM(col,{r:0.25,cc:1}),0,3.2,0,24)); const ring=new THREE.Mesh(new THREE.RingGeometry(0.7,0.9,40),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(2.2),toneMapped:false,transparent:true,side:THREE.DoubleSide,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.position.y=0.05; g.add(ring); g.userData.ring=ring; return shadowAll(g); }
const PINS={kyiv:[30.52,50.45,0xffd24a],donetsk:[37.80,48.0,0xff5a3a],airport:[37.74,48.07,0xff5a3a],debal:[38.40,48.34,0xff5a3a]};
for(const k in PINS){ const [lo,la,c]=PINS[k]; const p=prop(pin(c)); p.position.copy(PX(lo,la)).add(V(0,1.3,0)); MAP.add(p); PINS[k]=p; }
const debFire=prop(Fire({n:20,w:1.6,h:2.6,light:false,seed:9,heat:1.3})); debFire.position.copy(PX(38.40,48.34)).add(V(0,1.5,0)); MAP.add(debFire);
const debSmoke=prop(Smoke({n:12,w:1.2,h:14,seed:9,color:0x303038})); debSmoke.position.copy(debFire.position); MAP.add(debSmoke);
/* OSCE white SUV + boom barrier */
function suv(){ const g=new THREE.Group(); const w=PM(0xf4f4f2,{r:0.25,m:0.2,cc:1}); g.add(rbox(4.4,1.2,2.0,0.35,w,0,0.9,0)); g.add(rbox(2.8,0.9,1.9,0.3,w,-0.3,1.8,0));
  const gl=PM(0x1a2533,{r:0.05,m:0.6}); g.add(rbox(2.6,0.7,1.95,0.25,gl,-0.3,1.85,0)); g.add(rbox(0.1,0.5,1.5,0.05,gl,1.12,1.85,0));
  const ot=tex(512,128,(c,w,h)=>{ c.fillStyle='#f4f4f2'; c.fillRect(0,0,w,h); c.fillStyle='#1a3a7a'; c.font='800 96px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('OSCE',w/2,h/2+4); });
  for(const s of [-1,1]){ const d=new THREE.Mesh(new THREE.PlaneGeometry(2.4,0.6),new THREE.MeshStandardMaterial({map:ot,roughness:0.4})); d.position.set(0,1.0,s*1.02); if(s<0) d.rotation.y=Math.PI; g.add(d); }
  for(const [x,z] of [[1.4,1],[1.4,-1],[-1.4,1],[-1.4,-1]]){ const tw=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.18,12,24),blackM); tw.position.set(x,0.45,z); g.add(tw); }
  g.add(sph(0.12,glowM(0xff8a2a,3),2.2,1.2,0.7,8)); g.add(sph(0.12,glowM(0xff8a2a,3),2.2,1.2,-0.7,8)); return shadowAll(g); }
const osce=prop(new THREE.Group()); { const s=suv(); osce.add(s); const bar=new THREE.Group(); bar.add(rbox(0.5,1.6,0.5,0.1,PM(0x333844,{r:0.4}),0,0.8,0));
  for(let i=0;i<6;i++) bar.add(rbox(1,0.25,0.25,0.06,i%2?redM:whiteM,0.55+i,1.4,0)); bar.position.set(4.2,0,-3); bar.rotation.y=Math.PI/2; osce.add(shadowAll(bar)); osce.userData.bar=bar; }
osce.position.copy(PX(37.95,48.05)).add(V(-2,1.3,4)); osce.scale.setScalar(0.55); MAP.add(osce);

/* ======================= SET STU: studio props ======================= */
const STUO=V(2000,0,0); const STU=new THREE.Group(); STU.position.copy(STUO); scene.add(STU); SETS.stu=STU;
const stuS=studio(STU,320,0x140f34,0x4a2248);
const P={ph:V(0,0,0),cal:V(45,0,0),sc:V(90,0,0),un:V(0,0,-45),mt:V(45,0,-45),d13:V(90,0,-45),torn:V(135,0,0),les:V(0,0,45),c30:V(45,0,45),hg:V(90,0,45),camr:V(135,0,45),keys:V(60,0,95)};
const at=(k,o)=>{ o.position.copy(P[k]); STU.add(o); return prop(o); };
/* A) three phones with call arcs */
function phone(city,flag){ const g=new THREE.Group(); g.add(rbox(2.6,5.2,0.36,0.4,PM(0x1c1e24,{r:0.2,m:0.8,cc:1}),0,0,0));
  const sc=tex(400,800,(c,w,h)=>{ const gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#14304f'); gr.addColorStop(1,'#0a1426'); c.fillStyle=gr; c.fillRect(0,0,w,h);
    c.fillStyle='#9fe9ff'; c.font='700 30px "IBM Plex Mono"'; c.textAlign='center'; c.fillText('LLAMADA',w/2,120); c.fillStyle='#fff'; c.font='800 64px "Barlow Condensed"'; c.fillText(city,w/2,520);
    c.beginPath(); c.arc(w/2,320,100,0,7); c.fillStyle='#24486e'; c.fill(); c.drawImage(flag.image,w/2-80,270,160,96);
    c.fillStyle='#2ecc71'; c.beginPath(); c.arc(w/2,680,52,0,7); c.fill(); });
  const s=new THREE.Mesh(new THREE.PlaneGeometry(2.36,4.9),new THREE.MeshBasicMaterial({map:sc,toneMapped:false,color:new THREE.Color(1.15,1.15,1.15)})); s.position.z=0.19; g.add(s);
  return shadowAll(g); }
const phones=at('ph',new THREE.Group()); const PH=[];
[['WASHINGTON','us',0],['MOSCÚ','ru',-7],['KIEV','ua',7]].forEach(([c,f,x],i)=>{ const p=phone(c,flagTex(f)); p.position.set(x,4.5+(i?0:2),i?-2:0); p.rotation.y=-x*0.03; phones.add(p); PH.push(p); });
const arcM=glowM(0x3bd5ff,2.6);
const arcs=[1,2].map(i=>{ const a=PH[0].position.clone().add(V(0,2.6,0)), b=PH[i].position.clone().add(V(0,2.6,0)); const cur=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,0.5).add(V(0,5,1)),b);
  const m=new THREE.Mesh(new THREE.TubeGeometry(cur,80,0.09,8,false),arcM); phones.add(m); return m; });
/* B) three calendar blocks (48 h truces) */
function calBlock(top,big,sub,col='#d8261c'){ const g=new THREE.Group(); const t=tex(600,640,(c,w,h)=>{ c.fillStyle='#f6f3ec'; c.fillRect(0,0,w,h); c.fillStyle=col; c.fillRect(0,0,w,150); c.fillStyle='#fff'; c.font='800 92px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(top,w/2,80);
    c.fillStyle='#1b1d22'; c.font='800 210px "Barlow Condensed"'; c.fillText(big,w/2,350); c.fillStyle='#55585f'; c.font='700 46px "IBM Plex Mono"'; c.fillText(sub,w/2,540); });
  const mats=[whiteM,whiteM,whiteM,whiteM,new THREE.MeshStandardMaterial({map:t,roughness:0.55}),whiteM];
  const b=new THREE.Mesh(new (bagGeo.constructor)(6,6.4,1.2,4,0.25),PM(0xe9e5dc,{r:0.6})); g.add(b); const face=new THREE.Mesh(new THREE.PlaneGeometry(5.7,6.1),mats[4]); face.position.z=0.61; g.add(face);
  for(const x of [-1.6,1.6]){ const r=new THREE.Mesh(new THREE.TorusGeometry(0.4,0.08,10,24),pipeM); r.position.set(x,3.2,0); g.add(r); } return shadowAll(g); }
const cals=at('cal',new THREE.Group()); const CAL=[calBlock('NAVIDAD','24–25','DICIEMBRE · 48 H'),calBlock('NOCHEVIEJA','31–1','DIC – ENE · 48 H'),calBlock('NAVIDAD ORTODOXA','5–7','ENERO · 48 H')];
CAL.forEach((c,i)=>{ c.position.set(-8+i*8,3.6,0); c.rotation.y=(1-i)*0.18; cals.add(c); });
/* C) two scoreboards */
function board(flag,col){ const g=new THREE.Group(); g.add(rbox(9,5.2,1.0,0.35,PM(0x1a1f2b,{r:0.3,m:0.6,cc:0.8}),0,0,0)); const d=dynTex(900,480);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(8.4,4.5),new THREE.MeshBasicMaterial({map:d.t,toneMapped:false,color:new THREE.Color(1.6,1.6,1.6)})); s.position.z=0.52; g.add(s);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.44),new THREE.MeshStandardMaterial({map:flagTex(flag),roughness:0.6})); f.position.set(0,3.6,0.1); g.add(f);
  g.add(cyl(0.15,0.15,5,pipeM,-3.6,-5,0,10)); g.add(cyl(0.15,0.15,5,pipeM,3.6,-5,0,10));
  g.setN=(n,lab)=>d.set(n+lab,(c,w,h)=>{ c.fillStyle='rgba(0,0,0,0)'; c.fillRect(0,0,w,h); c.fillStyle=col; c.font='700 230px "IBM Plex Mono"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(n,w/2,h/2-30); c.fillStyle='#cfd8e8'; c.font='700 44px "IBM Plex Mono"'; c.fillText(lab,w/2,h-50); });
  return shadowAll(g); }
const scores=at('sc',new THREE.Group()); const bUA=board('ua','#ffd24a'), bRU=board('ru','#ff5a3a'); bUA.position.set(-6,7.5,0); bRU.position.set(6,7.5,0); bUA.rotation.y=0.12; bRU.rotation.y=-0.12; scores.add(bUA); scores.add(bRU);
/* D) UN podium with emblem + flags */
const unP=at('un',new THREE.Group());
{ unP.add(rbox(4.2,4.0,2.4,0.18,PM(0x2c3e5a,{r:0.4,cc:0.6}),0,2.0,0)); unP.add(rbox(4.8,0.3,2.9,0.12,PM(0x2c3e5a,{r:0.4,cc:0.6}),0,4.1,-0.05));
  const em=tex(512,512,(c,w,h)=>{ c.fillStyle='#4b92db'; c.beginPath(); c.arc(256,256,250,0,7); c.fill(); c.strokeStyle='#fff'; c.lineWidth=12; for(const r of [60,120,180]){ c.beginPath(); c.arc(256,256,r,0,7); c.stroke(); } c.beginPath(); c.moveTo(76,256); c.lineTo(436,256); c.moveTo(256,76); c.lineTo(256,436); c.stroke();
    c.lineWidth=14; c.beginPath(); c.arc(256,256,215,2.3,4.0); c.stroke(); c.beginPath(); c.arc(256,256,215,-0.85,0.85); c.stroke(); });
  const seal=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,0.1,48),[PM(0xdfe6ee,{r:0.3,m:0.9}),new THREE.MeshStandardMaterial({map:em,roughness:0.35}),PM(0xdfe6ee,{r:0.3,m:0.9})]); seal.rotation.x=Math.PI/2; seal.position.set(0,2.3,1.24); unP.add(seal);
  for(const x of [-0.5,0.5]){ const mic=new THREE.Group(); mic.add(cyl(0.03,0.03,1.2,pipeM,0,0.6,0,8)); const hd=new THREE.Mesh(new THREE.CapsuleGeometry(0.09,0.22,6,12),blackM); hd.position.y=1.25; mic.add(hd); mic.position.set(x,4.3,0.5); mic.rotation.x=0.35; unP.add(mic); }
  const f1=poleFlag('un',{h:7}); f1.position.set(-4.6,0,-1.2); unP.add(f1); const wall=rbox(16,9,0.4,0.2,PM(0x1d3c66,{r:0.5,noise:84,rep:2}),0,4.5,-3); unP.add(wall);
  const big=new THREE.Mesh(new THREE.CircleGeometry(3,64),new THREE.MeshBasicMaterial({map:em,toneMapped:false,color:new THREE.Color(1.1,1.1,1.1)})); big.position.set(2.5,5.2,-2.78); unP.add(big); shadowAll(unP); }
const satMini=satellite(); satMini.scale.setScalar(0.6); const satS=at('un',new THREE.Group()); satS.add(satMini);
/* E) Minsk round table: 4 flags, document, pens */
const mt=at('mt',new THREE.Group());
{ const top=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(6.6,0),new THREE.Vector2(6.8,0.15),new THREE.Vector2(6.8,0.45),new THREE.Vector2(6.6,0.6),new THREE.Vector2(0,0.6)],64),PM(0x5a3520,{r:0.35,cc:0.8,noise:31,rep:3})); top.position.y=3.2; mt.add(top);
  mt.add(cyl(0.8,1.4,3.2,PM(0x3a2214,{r:0.4}),0,1.6,0,32)); const cloth=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,0.03,64),PM(0x1f3d2a,{r:0.9})); cloth.position.y=3.82; mt.add(cloth);
  [['ru',-4.4,-3.6],['ua',4.4,-3.6],['de',-4.4,3.6],['fr',4.4,3.6]].forEach(([f,x,z])=>{ const st=new THREE.Group(); st.add(cyl(0.04,0.04,2.2,goldM,0,1.1,0,8)); st.add(cyl(0.35,0.4,0.15,goldM,0,0.07,0,20));
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.84),new THREE.MeshStandardMaterial({map:flagTex(f),side:THREE.DoubleSide,roughness:0.8})); fl.position.set(0.72,1.75,0); st.add(fl); st.position.set(x,3.82,z); st.rotation.y=Math.atan2(-x,-z)+Math.PI/2; mt.add(st); });
  const d=paper(3.2,4.2,docTex(['Alto el fuego desde','el 15 de febrero.','Retirada de armas','pesadas. Observadores','de la OSCE.'],{top:'MINSK · 12 FEB 2015',title:'MINSK II'})); d.rotation.x=-Math.PI/2; d.position.set(0,3.9,0.6); mt.add(d);
  const pen=new THREE.Group(); pen.add(cyl(0.07,0.07,1.6,PM(0x111111,{r:0.2,cc:1}),0,0,0,12)); pen.add(cyl(0.075,0.075,0.3,goldM,0,0.6,0,12)); pen.rotation.set(0,0,Math.PI/2.3); pen.position.set(1.9,3.95,0.4); mt.add(pen); shadowAll(mt); }
/* F) 13-point document + torn versions */
const d13=at('d13',new THREE.Group());
const D13=paper(5.2,7,docTex([],{top:'MINSK II · 2015',title:'13 PUNTOS',list:['Alto el fuego','Retirar armas pesadas','Supervisión OSCE','Diálogo y elecciones','Amnistía','Intercambio de presos','Ayuda humanitaria','Lazos económicos','Control de frontera','Retirar tropas extranjeras','Reforma constitucional','Elecciones locales','Grupo de contacto'],sign:false})); D13.position.set(0,5.5,0); d13.add(D13);
const ticks=[]; for(let i=0;i<13;i++){ const x=new THREE.Mesh(new THREE.PlaneGeometry(0.28,0.28),new THREE.MeshBasicMaterial({map:tex(64,64,(c)=>{ c.strokeStyle='#d8261c'; c.lineWidth=10; c.beginPath(); c.moveTo(8,8); c.lineTo(56,56); c.moveTo(56,8); c.lineTo(8,56); c.stroke(); }),transparent:true})); x.position.set(-2.12,5.5+3.5-(300+i*52+14)/1060*7,0.25); d13.add(x); ticks.push(x); }
const tornM=torn(5.2,7,docTex(['Alto el fuego.','Retirada de armas.','Elecciones locales.','Control de frontera.'],{top:'MINSK · 2015',title:'MINSK II'})); tornM.position.set(14,5.5,0); d13.add(tornM);
const tornSet=at('torn',new THREE.Group()); const TORN=[['MINSK I','SEP 2014'],['MINSK II','FEB 2015'],['TREGUA','2025']].map(([a,b],i)=>{ const tr=torn(4.2,5.6,docTex(['Alto el fuego.','Las partes se','comprometen a...'],{top:b,title:a})); tr.position.set(-7+i*7,5,0); tr.rotation.y=(1-i)*0.15; tornSet.add(tr); return tr; });
/* G) lesson plaque: big number medallion */
function lesson(n,col){ const g=new THREE.Group(); const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,0.6,64),PM(col,{r:0.25,m:0.9})); disc.rotation.x=Math.PI/2; g.add(disc);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,0.25,16,64),PM(0xf2f0ea,{r:0.2,m:0.9})); g.add(ring);
  const nt=tex(512,512,(c,w,h)=>{ c.fillStyle='#fff'; c.font='800 380px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(n,w/2,h/2+20); });
  const num=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshBasicMaterial({map:nt,transparent:true,toneMapped:false,color:new THREE.Color(1.3,1.3,1.3)})); num.position.z=0.32; g.add(num);
  g.add(rbox(1.2,6,1.2,0.3,PM(0x241d48,{r:0.3,cc:0.8}),0,-6.4,0)); return shadowAll(g); }
const les=at('les',new THREE.Group()); const LES=[lesson('1',0x2b6fe0),lesson('2',0x9a3ad8),lesson('3',0x14a39a)]; LES.forEach(l=>{ l.position.set(0,7.2,0); les.add(l); });
/* H) 30-day calendar grid */
const c30=at('c30',new THREE.Group()); const C30=[];
{ const base=rbox(19,15,0.8,0.4,PM(0xf6f3ec,{r:0.6}),0,8.5,-0.5); c30.add(base); const head=rbox(19,2.6,1.0,0.4,redM,0,15.6,-0.4); c30.add(head);
  const ht=tex(1024,140,(c,w,h)=>{ c.fillStyle='#fff'; c.font='800 100px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('30 DÍAS · MARZO 2025',w/2,h/2+4); });
  const hp=new THREE.Mesh(new THREE.PlaneGeometry(17,2.3),new THREE.MeshBasicMaterial({map:ht,transparent:true})); hp.position.set(0,15.6,0.12); c30.add(hp);
  for(let i=0;i<30;i++){ const x=-7.5+(i%6)*3, y=13.1-Math.floor(i/6)*2.4; const cell=rbox(2.6,2.0,0.5,0.2,PM(0xe9e5dc,{r:0.6}),x,y,0); c30.add(cell);
    const nt=tex(128,128,(c,w,h)=>{ c.fillStyle='#2a2d33'; c.font='700 70px "IBM Plex Mono"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(String(i+1),w/2,h/2); }); const n=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshBasicMaterial({map:nt,transparent:true})); n.position.set(x,y,0.27); c30.add(n); C30.push(cell); }
  shadowAll(c30); }
const xMark=(()=>{ const g=new THREE.Group(); const m=glowM(0xff3a3a,2.6); for(const r of [0.785,-0.785]){ const b=rbox(9,1.3,0.6,0.3,m,0,0,0); b.rotation.z=r; g.add(b); } return g; })(); c30.add(xMark); xMark.position.set(0,8.6,1.5);
const okMark=(()=>{ const g=new THREE.Group(); const m=glowM(0x2ee07a,2.4); const a=rbox(3.2,1.1,0.6,0.3,m,-1.3,-0.6,0); a.rotation.z=-0.785; const b=rbox(6.4,1.1,0.6,0.3,m,1.2,0.6,0); b.rotation.z=0.9; g.add(a); g.add(b); return g; })();
/* I) hourglass 30 h */
const hgl=at('hg',new THREE.Group()); let sandTop, sandBot, sandStream;
{ const frame=PM(0x5a3520,{r:0.4,cc:0.7,noise:31,rep:2}); hgl.add(cyl(3.6,3.6,0.7,frame,0,0.35,0,48)); hgl.add(cyl(3.6,3.6,0.7,frame,0,12.65,0,48));
  for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; hgl.add(cyl(0.22,0.22,11.6,frame,Math.cos(a)*3.0,6.5,Math.sin(a)*3.0,12)); }
  const pts=[]; for(let i=0;i<=40;i++){ const u=i/40; const r=0.25+2.3*Math.pow(Math.abs(Math.cos(u*Math.PI)),0.7); pts.push(new THREE.Vector2(r,0.7+u*11.6)); }
  const glass=new THREE.Mesh(new THREE.LatheGeometry(pts,48),new THREE.MeshPhysicalMaterial({color:0xdfefff,roughness:0.05,metalness:0,transparent:true,opacity:0.22,clearcoat:1,side:THREE.DoubleSide,depthWrite:false})); hgl.add(glass);
  const sm=PM(0xe8b860,{r:0.85,noise:44,bump:0.02,rep:2}); sandTop=new THREE.Mesh(new THREE.ConeGeometry(2.1,3.2,40),sm); sandTop.rotation.x=Math.PI; hgl.add(sandTop);
  sandBot=new THREE.Mesh(new THREE.ConeGeometry(2.3,2.4,40),sm); hgl.add(sandBot); sandStream=cyl(0.07,0.07,5.4,sm,0,4.2,0,8); hgl.add(sandStream);
  const lt=tex(512,160,(c,w,h)=>{ c.fillStyle='#ffe7a8'; c.font='800 120px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('30 H',w/2,h/2+6); });
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.1),new THREE.MeshBasicMaterial({map:lt,transparent:true})); pl.position.set(0,0.36,3.62); hgl.add(pl); shadowAll(hgl); glass.castShadow=false; }
function sandAt(k){ const top=1-k; sandTop.scale.setScalar(Math.max(0.01,Math.cbrt(top))); sandTop.position.y=6.5+0.3+1.6*Math.cbrt(top); sandBot.scale.setScalar(Math.max(0.01,Math.cbrt(k))); sandBot.position.y=0.7+1.2*Math.cbrt(k); sandStream.visible=k>0.01&&k<0.99; }
/* J) press camera with flash */
const camr=at('camr',new THREE.Group()); let flashL;
{ const b=PM(0x1b1c20,{r:0.35,m:0.4,noise:21,bump:0.01,rep:2}); camr.add(rbox(6,3.8,2.6,0.4,b,0,6,0)); camr.add(rbox(2.2,1.2,2.2,0.3,b,-1.4,8.3,0));
  const lens=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[1.5,0],[1.55,0.2],[1.5,1.4],[1.3,1.6],[1.35,2.4],[1.1,2.6],[0,2.6]].map(([r,y])=>new THREE.Vector2(r,y)),48),PM(0x0e0f12,{r:0.25,m:0.7})); lens.rotation.x=Math.PI/2; lens.position.set(0.4,6,1.3); camr.add(lens);
  const glassL=sph(1.0,new THREE.MeshPhysicalMaterial({color:0x223355,roughness:0.02,metalness:0.5,clearcoat:1}),0.4,6,3.75,32); glassL.scale.z=0.3; camr.add(glassL);
  camr.add(rbox(2.6,1.6,1.2,0.2,PM(0xc9ced4,{r:0.3,m:0.85}),1.4,9.6,0.2)); flashL=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.2),glowM(0xffffff,1)); flashL.position.set(1.4,9.6,0.82); camr.add(flashL);
  camr.add(cyl(0.12,0.12,4,pipeM,0,2,0,10)); for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; const l=cyl(0.1,0.1,5,pipeM,Math.cos(a)*1.4,1.8,Math.sin(a)*1.4,8); l.rotation.set(Math.sin(a)*0.3,0,-Math.cos(a)*0.3); camr.add(l); } shadowAll(camr); }
/* K) four keys: pedestals with icons */
const keys=at('keys',new THREE.Group()); const KEY=[];
{ const ped=(col)=>{ const g=new THREE.Group(); g.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[3.2,0],[3.3,0.3],[2.6,0.6],[2.4,4.6],[2.9,4.9],[2.9,5.3],[0,5.3]].map(([r,y])=>new THREE.Vector2(r,y)),48),PM(0x241d48,{r:0.3,cc:0.9})));
    const ring=new THREE.Mesh(new THREE.TorusGeometry(2.92,0.07,8,64),glowM(col,2.4)); ring.rotation.x=Math.PI/2; ring.position.y=5.1; g.add(ring); g.userData.ring=ring; return g; };
  const icons=[
    ()=>{ const g=new THREE.Group(); g.add(cyl(0.32,0.32,4.6,PM(0x101114,{r:0.15,cc:1}),0,0,0,24)); g.add(cyl(0.34,0.34,0.5,goldM,0,1.6,0,24)); const nib=new THREE.Mesh(new THREE.ConeGeometry(0.32,1.1,24),goldM); nib.position.y=-2.85; nib.rotation.x=Math.PI; g.add(nib); g.rotation.z=0.6; return g; },
    ()=>{ const g=new THREE.Group(); const m=paper(4.6,3.4,tex(512,380,(c,w,h)=>{ c.fillStyle='#e9e2cc'; c.fillRect(0,0,w,h); c.strokeStyle='#9aa27a'; c.lineWidth=3; for(let i=0;i<8;i++){ c.beginPath(); c.moveTo(0,40+i*45); c.bezierCurveTo(150,20+i*45,300,70+i*45,w,30+i*45); c.stroke(); } c.strokeStyle='#d8261c'; c.lineWidth=14; c.setLineDash([26,14]); c.beginPath(); c.moveTo(20,240); c.bezierCurveTo(160,160,320,300,500,150); c.stroke(); }),{color:0xd8d0bc}); m.rotation.x=-0.5; g.add(m); return g; },
    ()=>{ const g=new THREE.Group(); const bm=PM(0x22252b,{r:0.35,m:0.4}); for(const x of [-0.85,0.85]){ const c=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[0.75,0],[0.75,1.6],[0.6,1.8],[0.6,2.8],[0,2.8]].map(([r,y])=>new THREE.Vector2(r,y)),32),bm); c.rotation.x=Math.PI/2; c.position.set(x,0,-1.4); g.add(c); const l=sph(0.62,new THREE.MeshPhysicalMaterial({color:0x335577,roughness:0.02,metalness:0.6,clearcoat:1}),x,0,1.42,24); l.scale.z=0.25; g.add(l); } g.add(rbox(0.8,0.6,1.2,0.2,bm,0,0,0)); return g; },
    ()=>{ const g=new THREE.Group(); g.add(cyl(0.12,0.12,4,goldM,0,0,0,12)); const beam=rbox(5,0.18,0.18,0.06,goldM,0,2,0); beam.rotation.z=0.18; g.add(beam);
      for(const s of [-1,1]){ const pan=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[1.1,0.05],[1.2,0.4]].map(([r,y])=>new THREE.Vector2(r,y)),32),goldM); pan.position.set(s*2.4,2-s*0.45-1.4,0); g.add(pan); for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; const st=cyl(0.02,0.02,1.4,pipeM,s*2.4+Math.cos(a)*0.6,2-s*0.45-0.7,Math.sin(a)*0.6,4); g.add(st); } }
      g.add(rbox(1.2,0.8,1.2,0.15,PM(0x8a1712,{r:0.4}),2.4,0.95-1.4+0.4,0)); g.add(cyl(1.4,1.6,0.4,goldM,0,-2,0,32)); return g; }];
  const cols=[0x3d8bff,0x3d8bff,0x3d8bff,0x3d8bff];
  for(let i=0;i<4;i++){ const g=new THREE.Group(); const p=ped(cols[i]); g.add(p); const ic=icons[i](); ic.position.y=8.4; g.add(ic); g.userData={ring:p.userData.ring,ic}; g.position.set(-21+i*14,0,0); keys.add(shadowAll(g)); KEY.push(g); } }
const markOK=[], markNO=[];
for(let i=0;i<4;i++){ const o=okMark.clone(); o.scale.setScalar(0.55); keys.add(o); markOK.push(o); const x=xMark.clone(); x.scale.setScalar(0.42); keys.add(x); markNO.push(x); o.position.set(-21+i*14,14.6,0); x.position.copy(o.position); }

/* ======================= SET TR: 1914 trenches ======================= */
const TRO=V(3000,0,0); const TR=new THREE.Group(); TR.position.copy(TRO); scene.add(TR); SETS.tr=TR;
const mudM=PM(0x4a3c2e,{r:0.92,noise:3,bump:0.06,rep:12});
{ const geo=new THREE.PlaneGeometry(500,400,150,110); geo.rotateX(-Math.PI/2); const p=geo.attributes.position; const cols=[];
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); let h=Math.sin(x*0.07)*0.5+Math.cos(z*0.09+x*0.03)*0.6+Math.sin(x*0.4+z*0.3)*0.12;
    for(const [cx,cz,r] of [[-14,-3,3.5],[9,2,3],[22,-1,2.6],[-30,4,3],[2,-5,2.2],[36,5,3.2]]){ const d=Math.hypot(x-cx,z-cz); if(d<r) h-=Math.cos(d/r*Math.PI/2)*1.4; else if(d<r*1.4) h+=Math.sin((d-r)/(r*0.4)*Math.PI)*0.35; }
    if(Math.abs(z+14)<2.2||Math.abs(z-14)<2.2) h-=2.2*Math.cos((Math.abs(z)-14)/2.2*Math.PI/2);
    p.setY(i,h); const frost=clamp(0.35+Math.sin(x*0.9+z*1.3)*0.25+Math.sin(x*0.21)*0.2); const c=new THREE.Color(0x4a3c2e).lerp(new THREE.Color(0xd8dde6),frost*0.55); cols.push(c.r,c.g,c.b); }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3)); geo.computeVertexNormals(); const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:0.92,roughnessMap:noiseTex(3,{repeat:12}),bumpMap:noiseTex(3,{repeat:12}),bumpScale:0.06})); m.receiveShadow=true; TR.add(m); }
function trench14(z,flip){ const g=new THREE.Group(); const plank=PM(0x5a4128,{r:0.8,noise:33,bump:0.02,rep:2});
  for(let i=0;i<60;i++){ const x=-90+i*3; g.add(rbox(2.9,0.3,0.12,0.05,plank,x,-0.4,(flip?-1:1)*1.9)); g.add(rbox(2.9,0.3,0.12,0.05,plank,x,-1.0,(flip?-1:1)*1.9)); g.add(cyl(0.1,0.1,2.6,plank,x-1.45,-0.6,(flip?-1:1)*1.95,6)); }
  const n=170*2; const bags=new THREE.InstancedMesh(bagGeo,PM(flip?0x8d8058:0x9a8a60,{r:0.9,noise:7,bump:0.02,rep:2}),n); const m4=new THREE.Matrix4(); let k=0;
  for(let row=0;row<2;row++) for(let i=0;i<n/2;i++){ m4.makeRotationY((rnd(i+row*50)-0.5)*0.2); m4.setPosition(-88+i*1.04+(row%2)*0.5,0.15+row*0.36,(flip?1:-1)*1.6); bags.setMatrixAt(k++,m4); }
  bags.castShadow=bags.receiveShadow=true; g.add(bags); g.position.z=z; return shadowAll(g); }
TR.add(trench14(-14,false)); TR.add(trench14(14,true));
/* barbed wire on X posts */
for(const zz of [-8,8]){ const g=new THREE.Group(); for(let i=0;i<30;i++){ const x=-80+i*5.5; for(const r of [0.5,-0.5]){ const p=cyl(0.06,0.06,2.0,woodM,x,0.8,0,5); p.rotation.x=r; g.add(p); } }
  const cur=new THREE.Curve(); cur.getPoint=(u,o=new THREE.Vector3())=>o.set(-80+u*160,0.9+Math.sin(u*160*4)*0.45,Math.cos(u*160*4)*0.45); g.add(new THREE.Mesh(new THREE.TubeGeometry(cur,2400,0.025,4,false),pipeM)); g.position.z=zz; TR.add(shadowAll(g)); }
/* candles + little trees on the German parapet */
const CANDLE=[]; const candleM=PM(0xf1ead6,{r:0.5,cc:0.3});
for(let i=0;i<14;i++){ const g=new THREE.Group(); g.add(cyl(0.09,0.1,0.42,candleM,0,0.21,0,12)); const f=Fire({n:5,w:0.14,h:0.32,light:false,seed:200+i,heat:1.5}); f.position.y=0.44; g.add(f); g.userData.f=f; g.position.set(-24+i*3.6+rnd(i)*1.2,0.9,-12.3); TR.add(g); CANDLE.push(g); }
const TREES=[]; for(let i=0;i<4;i++){ const g=new THREE.Group(); const tm=PM(0x2d5a32,{r:0.8,noise:8,bump:0.03,rep:2}); for(let k=0;k<3;k++){ const c=new THREE.Mesh(new THREE.ConeGeometry(0.75-k*0.2,0.8,16),tm); c.position.y=0.5+k*0.45; g.add(c); }
  for(let k=0;k<9;k++){ const a=k*2.3, y=0.3+rnd(k+i*9)*1.3; const r=(0.75-(y/1.6)*0.6); const s=sph(0.05,glowM(0xffc860,3.5),Math.cos(a)*r,y,Math.sin(a)*r,8); g.add(s); }
  g.position.set(-18+i*12,0.9,-12.5); TR.add(shadowAll(g)); TREES.push(g); }
const candleLight=new THREE.PointLight(0xffa850,0,30,1.5); TR.add(candleLight); candleLight.position.set(0,2.5,-10);
/* soldiers */
function soldier(side,seed,cc=null){ const g=new THREE.Group(); const cloth=cc!==null?PM(cc,{r:0.88,noise:73,bump:0.01,rep:2}):side==='de'?PM(0x6c7366,{r:0.88,noise:71,bump:0.01,rep:2}):PM(0x8c7c50,{r:0.88,noise:72,bump:0.01,rep:2});
  const skin=PM(0xd8a47c,{r:0.6}), boot=PM(0x2a2018,{r:0.5,cc:0.3});
  const legs=[], arms=[];
  for(const s of [-1,1]){ const lg=new THREE.Group(); const l=new THREE.Mesh(new THREE.CapsuleGeometry(0.13,0.62,6,12),cloth); l.position.y=-0.42; lg.add(l); const b=rbox(0.26,0.2,0.42,0.06,boot,0,-0.86,0.06); lg.add(b); lg.position.set(s*0.15,0.98,0); g.add(lg); legs.push(lg);
    const ag=new THREE.Group(); const a=new THREE.Mesh(new THREE.CapsuleGeometry(0.1,0.5,6,12),cloth); a.position.y=-0.32; ag.add(a); ag.add(sph(0.09,skin,0,-0.68,0,12)); ag.position.set(s*0.36,1.72,0); g.add(ag); arms.push(ag); }
  g.add(rbox(0.6,0.78,0.36,0.14,cloth,0,1.42,0)); const coat=cyl(0.3,0.36,0.42,cloth,0,1.0,0,16); g.add(coat); g.add(rbox(0.64,0.08,0.4,0.03,PM(0x3a2a1a,{r:0.5}),0,1.12,0));
  g.add(sph(0.17,skin,0,2.0,0,20));
  if(side==='de'){ const hm=PM(0x2a2a28,{r:0.3,m:0.4,cc:0.6}); const h=new THREE.Mesh(new THREE.SphereGeometry(0.2,20,12,0,Math.PI*2,0,Math.PI/2),hm); h.position.y=2.06; g.add(h); const brim=cyl(0.21,0.22,0.04,hm,0,2.05,0.04,20); g.add(brim);
    const sp=new THREE.Mesh(new THREE.LatheGeometry([[0.05,0],[0.03,0.14],[0,0.2]].map(([r,y])=>new THREE.Vector2(r,y)),12),goldM); sp.position.y=2.24; g.add(sp); }
  else if(side==='mod'){ const hm=PM(cc,{r:0.6,noise:74,rep:2}); const h=new THREE.Mesh(new THREE.SphereGeometry(0.23,20,12,0,Math.PI*2,0,Math.PI/1.9),hm); h.position.y=2.0; g.add(h); }
  else { const hm=PM(0x5a5a3e,{r:0.5,m:0.4}); const h=new THREE.Mesh(new THREE.SphereGeometry(0.19,20,10,0,Math.PI*2,0,Math.PI/2.6),hm); h.position.y=2.08; g.add(h); g.add(cyl(0.34,0.34,0.03,hm,0,2.08,0,24)); }
  g.userData={legs,arms}; return shadowAll(g); }
function pose(s,walk=0,raise=0,wave=0){ const u=s.userData; u.legs[0].rotation.x=Math.sin(walk)*0.5; u.legs[1].rotation.x=-Math.sin(walk)*0.5; u.arms[0].rotation.x=-Math.sin(walk)*0.35; u.arms[1].rotation.x=Math.sin(walk)*0.35-raise*1.4; u.arms[1].rotation.z=wave? Math.sin(wave)*0.3:0; }
const DE=[], GB=[];
for(let i=0;i<9;i++){ const s=soldier('de',i); s.position.set(-20+i*4.6+rnd(i)*1.5,-1.0,-14.6+rnd(i+3)*0.5); TR.add(s); DE.push(s); const b=soldier('gb',i+20); b.position.set(-19+i*4.6+rnd(i+9)*1.5,-1.0,14.6-rnd(i+5)*0.5); b.rotation.y=Math.PI; TR.add(b); GB.push(b); }
/* gifts + football + music notes + letters */
const gift=new THREE.Group(); { gift.add(rbox(0.5,0.18,0.3,0.04,PM(0x7a2a1a,{r:0.5}),-0.3,0,0)); gift.add(rbox(0.42,0.1,0.26,0.03,PM(0x3a2414,{r:0.5}),0.35,0,0)); gift.add(rbox(0.22,0.22,0.22,0.05,PM(0xb8a27a,{r:0.6}),0.05,0.2,0)); } TR.add(shadowAll(gift)); prop(gift);
const ballT=tex(512,256,(c,w,h)=>{ c.fillStyle='#8a5a32'; c.fillRect(0,0,w,h); c.strokeStyle='#4a2e18'; c.lineWidth=6; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(i*w/6,0); c.lineTo(i*w/6,h); c.stroke(); } c.beginPath(); c.moveTo(0,h/2); c.lineTo(w,h/2); c.stroke(); });
const ball=prop(sph(0.24,new THREE.MeshPhysicalMaterial({map:ballT,roughness:0.55,clearcoat:0.4}),0,0,0,32)); ball.castShadow=true; TR.add(ball);
const noteT=tex(128,128,(c)=>{ c.fillStyle='#ffe7a8'; c.font='700 110px serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('♪',64,70); });
const NOTES=[]; for(let i=0;i<16;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:noteT,transparent:true,depthWrite:false,color:new THREE.Color(1.5,1.4,1.1)})); s.scale.setScalar(0.9); TR.add(s); NOTES.push(s); }
const photoT=tex(256,300,(c,w,h)=>{ c.fillStyle='#efe6d2'; c.fillRect(0,0,w,h); const gr=c.createLinearGradient(0,0,0,220); gr.addColorStop(0,'#8a7a62'); gr.addColorStop(1,'#4a3e30'); c.fillStyle=gr; c.fillRect(16,16,w-32,210); c.fillStyle='#2e261c';
  for(let i=0;i<6;i++){ c.beginPath(); c.arc(40+i*36,150,13,0,7); c.fill(); c.fillRect(30+i*36,162,22,60); } c.fillStyle='#3b3226'; c.font='italic 600 24px serif'; c.fillText('Navidad, 1914',40,270); });
const letT=tex(256,300,(c,w,h)=>{ c.fillStyle='#efe6d2'; c.fillRect(0,0,w,h); c.strokeStyle='#40382c'; c.lineWidth=2; for(let i=0;i<10;i++){ c.beginPath(); c.moveTo(24,40+i*24); for(let x=24;x<w-24;x+=8) c.lineTo(x,40+i*24+Math.sin(x*0.3+i)*2); c.stroke(); } });
const LETTERS=[]; for(let i=0;i<10;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.76),new THREE.MeshStandardMaterial({map:i%2?photoT:letT,roughness:0.8,side:THREE.DoubleSide})); m.castShadow=true; TR.add(m); LETTERS.push(prop(m)); }
const muzzle=[]; for(let i=0;i<5;i++){ const f=Fire({n:8,w:0.8,h:0.8,light:false,seed:300+i,heat:2}); f.position.set(-30+i*14,0.8,i%2?13.2:-13.2); TR.add(f); muzzle.push(f); }

/* ======================= SET HQR: generals' office 1914–15 ======================= */
const HQO=V(4000,0,0); const HQR=new THREE.Group(); HQR.position.copy(HQO); scene.add(HQR); SETS.hqr=HQR;
let stampG, orderDoc, lampBulb;
{ const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),PM(0x4a2e1a,{r:0.55,cc:0.4,map:tex(512,512,(c,w,h)=>{ for(let i=0;i<16;i++){ c.fillStyle=i%2?'#7a5434':'#6c4a2c'; c.fillRect(0,i*32,w,32); c.fillStyle='rgba(0,0,0,.25)'; c.fillRect(0,i*32,w,2); } })})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; HQR.add(floor);
  const wallM=PM(0x5c4a3a,{r:0.9,noise:63,bump:0.02,rep:3}); const back=new THREE.Mesh(new THREE.PlaneGeometry(40,16),wallM); back.position.set(0,8,-8); back.receiveShadow=true; HQR.add(back);
  const side=back.clone(); side.rotation.y=Math.PI/2; side.position.set(-14,8,4); HQR.add(side);
  const wmap=tex(1024,640,(c,w,h)=>{ c.fillStyle='#d9ccaa'; c.fillRect(0,0,w,h); c.strokeStyle='#8a7a5a'; c.lineWidth=2; for(let i=0;i<14;i++){ c.beginPath(); c.moveTo(0,i*48); c.bezierCurveTo(300,i*48+30,700,i*48-20,w,i*48+10); c.stroke(); }
    c.strokeStyle='#b32018'; c.lineWidth=10; c.beginPath(); c.moveTo(420,20); c.bezierCurveTo(380,200,520,330,470,620); c.stroke(); c.fillStyle='#1b1a18'; c.font='700 40px serif'; c.fillText('FRENTE OCCIDENTAL',40,600); });
  const mp=new THREE.Mesh(new THREE.PlaneGeometry(12,7.5),new THREE.MeshStandardMaterial({map:wmap,roughness:0.85})); mp.position.set(0,9,-7.9); HQR.add(mp); HQR.add(rbox(12.6,8.1,0.2,0.05,woodM,0,9,-8.0));
  const desk=new THREE.Group(); desk.add(rbox(10,0.4,5,0.1,woodM,0,3.4,0)); for(const [x,z] of [[-4.6,-2.2],[4.6,-2.2],[-4.6,2.2],[4.6,2.2]]) desk.add(rbox(0.4,3.2,0.4,0.08,woodM,x,1.6,z)); desk.add(rbox(3,2.6,4.4,0.1,woodM,-3.2,2.0,0)); HQR.add(shadowAll(desk));
  const lamp=new THREE.Group(); lamp.add(cyl(0.6,0.7,0.2,goldM,0,3.7,0,24)); lamp.add(cyl(0.06,0.06,1.6,goldM,0,4.5,0,8)); const shade=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.9,0.7,32,1,true),PM(0x1f5a32,{r:0.2,cc:1,side:THREE.DoubleSide})); shade.position.y=5.3; lamp.add(shade);
  lampBulb=sph(0.22,glowM(0xffe0a0,4),0,5.1,0,12); lamp.add(lampBulb); lamp.position.set(3.4,0,-1.2); HQR.add(shadowAll(lamp));
  const phoneB=new THREE.Group(); phoneB.add(rbox(1.2,0.8,0.9,0.15,woodM,0,0,0)); const hs=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.9,6,12),blackM); hs.rotation.z=Math.PI/2; hs.position.y=0.55; phoneB.add(hs); phoneB.position.set(-3.6,4.0,-1); HQR.add(shadowAll(phoneB));
  orderDoc=paper(3.0,4.0,docTex(['Queda prohibida','toda confraternización','con el enemigo.','','Quien la permita','responderá ante','un consejo de guerra.'],{top:'CUARTEL GENERAL · 1914',title:'ORDEN'})); orderDoc.rotation.x=-Math.PI/2; orderDoc.position.set(0.2,3.62,0.6); HQR.add(orderDoc);
  stampG=new THREE.Group(); stampG.add(rbox(1.1,0.3,0.7,0.08,PM(0x8a1712,{r:0.5}),0,0,0)); stampG.add(cyl(0.18,0.24,0.8,woodM,0,0.55,0,16)); stampG.add(sph(0.3,woodM,0,1.05,0,16)); HQR.add(shadowAll(stampG));
  const ink=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.6),new THREE.MeshBasicMaterial({map:tex(512,192,(c,w,h)=>{ c.strokeStyle='#b32018'; c.lineWidth=12; c.strokeRect(8,8,w-16,h-16); c.fillStyle='#b32018'; c.font='800 120px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('PROHIBIDO',w/2,h/2+6); }),transparent:true})); ink.rotation.x=-Math.PI/2; ink.rotation.z=0.15; ink.position.set(0.5,3.66,1.5); HQR.add(prop(ink)); HQR.userData.ink=ink;
  const cal=new THREE.Group(); const ct=tex(400,480,(c,w,h)=>{ c.fillStyle='#efe6d2'; c.fillRect(0,0,w,h); c.fillStyle='#8a1712'; c.fillRect(0,0,w,110); c.fillStyle='#fff'; c.font='800 70px serif'; c.textAlign='center'; c.fillText('DIC 1915',w/2,80); c.fillStyle='#1b1a18'; c.font='800 220px serif'; c.fillText('25',w/2,340); });
  cal.add(rbox(2.2,2.7,0.15,0.04,woodM,0,0,-0.06)); const cp=new THREE.Mesh(new THREE.PlaneGeometry(2,2.4),new THREE.MeshStandardMaterial({map:ct,roughness:0.8})); cp.position.z=0.03; cal.add(cp); cal.position.set(-8,8.5,-7.8); HQR.add(cal);
  const win=new THREE.Mesh(new THREE.PlaneGeometry(4,6),glowM(0x2a3a6a,1)); win.rotation.y=Math.PI/2; win.position.set(-13.9,8,2); HQR.add(win); }

/* ======================= SET KOR: DMZ, Panmunjom huts, NNSC flags ======================= */
const KRO=V(5000,0,0); const KOR=new THREE.Group(); KOR.position.copy(KRO); scene.add(KOR); SETS.kor=KOR;
const kH=(x,z)=>{ const a=Math.abs(z); const hills=(Math.sin(x*0.05+z*0.03)*0.5+0.5)*10+Math.sin(x*0.13-z*0.09)*3+Math.sin(x*0.31+z*0.27)*0.8; return a<5?0.2:hills*clamp((a-5)/40)+(Math.sin(x*0.2)*0.3); };
{ const geo=new THREE.PlaneGeometry(600,340,200,120); geo.rotateX(-Math.PI/2); const p=geo.attributes.position; const cols=[];
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const h=kH(x,z); p.setY(i,h); const a=Math.abs(z); let c=new THREE.Color(0x5d7a3a).lerp(new THREE.Color(0xb07a3a),clamp(Math.sin(x*0.07+z*0.05)*0.5+0.4)*0.6).lerp(new THREE.Color(0x8a8a7a),clamp(h/14)*0.5);
    if(a<6) c=new THREE.Color(0x3f6a34).lerp(new THREE.Color(0x6a8a44),rnd(i)*0.4); cols.push(c.r,c.g,c.b); }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3)); geo.computeVertexNormals(); const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.9,bumpMap:noiseTex(4,{repeat:20}),bumpScale:0.6})); m.receiveShadow=true; KOR.add(m); }
/* trees as instanced rounded crowns in the DMZ */
{ const tg=new THREE.IcosahedronGeometry(1,2); const n=900; const im=new THREE.InstancedMesh(tg,PM(0x3a6a2e,{r:0.85,noise:9,bump:0.05,rep:2}),n); const m4=new THREE.Matrix4(); const q=new THREE.Quaternion();
  for(let i=0;i<n;i++){ const x=(rnd(i)-0.5)*560, z=(rnd(i+5000)-0.5)*9.6; if(Math.abs(x)<26) { m4.makeScale(0.001,0.001,0.001); im.setMatrixAt(i,m4); continue; } const s=0.8+rnd(i+7)*0.9; m4.compose(V(x,0.2+s*0.9,z),q,V(s,s*1.2,s)); im.setMatrixAt(i,m4); }
  im.castShadow=true; im.receiveShadow=true; KOR.add(im);
  const im2=new THREE.InstancedMesh(tg,PM(0x6a7a34,{r:0.85,noise:9,rep:2}),700); for(let i=0;i<700;i++){ const x=(rnd(i+90)-0.5)*560, side=rnd(i+91)<0.5?-1:1; const z=side*(12+rnd(i+92)*70); const s=0.9+rnd(i+93)*1.1; m4.compose(V(x,kH(x,z)+s,z),q,V(s,s*1.3,s)); im2.setMatrixAt(i,m4); } im2.castShadow=true; KOR.add(im2); }
/* fences at ±6 + military demarcation line */
for(const zz of [-6,6]){ const n=190; const posts=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08,0.08,2.4,6),pipeM,n); const m4=new THREE.Matrix4(); for(let i=0;i<n;i++){ m4.makeTranslation(-285+i*3,1.4,zz); posts.setMatrixAt(i,m4); } posts.castShadow=true; KOR.add(posts);
  for(const y of [0.8,1.5,2.2]){ const w=cyl(0.02,0.02,570,pipeM,0,y+0.2,zz,4); w.rotation.z=Math.PI/2; KOR.add(w); } }
const mdlM=new THREE.MeshBasicMaterial({color:new THREE.Color(0xffd24a).multiplyScalar(2.2),toneMapped:false,transparent:true,opacity:0.9});
const mdl=new THREE.Mesh(new THREE.PlaneGeometry(560,0.35),mdlM); mdl.rotation.x=-Math.PI/2; mdl.position.y=0.45; KOR.add(prop(mdl));
for(let i=0;i<40;i++){ const p=cyl(0.1,0.1,1.2,PM(0xf2c230,{r:0.4,cc:0.6}),-280+i*14,0.8,0,8); KOR.add(p); }
/* watchtowers */
function tower(col){ const g=new THREE.Group(); const m=PM(col,{r:0.6,noise:19,rep:2}); for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]) g.add(cyl(0.12,0.16,7,pipeM,x*1.2,3.5,z*1.2,8)); g.add(rbox(3.4,2.2,3.4,0.15,m,0,8,0)); g.add(rbox(4,0.3,4,0.1,PM(0x2a2a2a,{r:0.5}),0,9.3,0));
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,0.8),glowM(0xffe0a0,1.4)); gl.position.set(0,8.3,1.72); g.add(gl); const sl=sph(0.25,glowM(0xffffff,3),1.6,9.6,1.6,10); g.add(sl); return shadowAll(g); }
for(let i=0;i<8;i++){ const n=tower(0x6a6e5a); n.position.set(-210+i*60,kH(-210+i*60,-16),-16); KOR.add(n); const s=tower(0x7a7466); s.position.set(-180+i*60,kH(-180+i*60,16),16); KOR.add(s); }
/* Panmunjom-style blue huts across the line */
{ const blue=PM(0x4a86d6,{r:0.45,cc:0.6}), roof=PM(0xe8ecf0,{r:0.4}); const conc=PM(0xb8b4aa,{r:0.8,noise:22,rep:2});
  KOR.add(rbox(40,0.3,14,0.1,conc,0,0.35,0));
  for(let i=0;i<5;i++){ const g=new THREE.Group(); const isB=i!==2; g.add(rbox(4.6,3.6,8,0.12,isB?blue:PM(0xd8d4c8,{r:0.6}),0,2.1,0)); g.add(rbox(5.0,0.3,8.4,0.1,roof,0,4.05,0));
    for(const z of [-2,0,2]){ const w=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.0),new THREE.MeshStandardMaterial({color:0x223344,roughness:0.1,metalness:0.6})); w.position.set(2.31,2.4,z); w.rotation.y=Math.PI/2; g.add(w); }
    g.position.set(-14+i*7,0,0); KOR.add(shadowAll(g)); }
  const slab=rbox(36,0.1,0.5,0.04,PM(0xe8e4da,{r:0.6}),0,0.52,0); KOR.add(slab);
  [['ch',-10],['se',-4],['pl',4],['cs',10]].forEach(([f,x])=>{ const fl=poleFlag(f,{h:8,fw:2.6,fh:1.7}); fl.position.set(x,0.5,-11); KOR.add(fl); });
  for(const [x,z,s] of [[-10.5,-5.5,'kp'],[10.5,5.5,'kr'],[-3.5,-5.5,'kp'],[3.5,5.5,'kr']]){ const gd=soldier('mod',99,s==='kp'?0x5a6a44:0x3c4a30); gd.scale.setScalar(1.25); gd.position.set(x,0.5,z); gd.rotation.y=s==='kp'?0:Math.PI; KOR.add(gd); } }
const flashK=[]; for(let i=0;i<4;i++){ const f=Fire({n:10,w:1.0,h:1.2,light:false,seed:400+i,heat:2}); f.position.set(-120+i*70,1,i%2?6.5:-6.5); KOR.add(f); flashK.push(f); }

/* ======================= SET KMAP: Korean peninsula map ======================= */
const KMO=V(1400,0,0); const KMAP=new THREE.Group(); KMAP.position.copy(KMO); scene.add(KMAP); SETS.kmap=KMAP;
studio(KMAP,110,0x0e2430,0x18304a);
const PK=(lon,lat)=>V((lon-127.5)*4.2,0,-(lat-37.5)*5.3);
function extrudeK(polys,mat,h){ const g=new THREE.Group(); for(const ring of polys){ if(ring.length<6) continue; const s=new THREE.Shape(ring.map(([lo,la])=>{ const p=PK(lo,la); return new THREE.Vector2(p.x,-p.z); }));
  const geo=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:0.15,bevelSize:0.15,bevelSegments:2}); geo.rotateX(-Math.PI/2); const m=new THREE.Mesh(geo,mat); m.castShadow=m.receiveShadow=true; g.add(m); } return g; }
const kN=extrudeK(GEO['North Korea'],PM(0xc8443a,{r:0.35,cc:0.8,noise:85,rep:3}),1.4), kS=extrudeK(GEO['South Korea'],PM(0x2f6fd8,{r:0.35,cc:0.8,noise:86,rep:3}),1.4); KMAP.add(kN); KMAP.add(kS);
const dmzPts=[[126.1,37.75],[126.7,37.95],[127.1,38.25],[127.6,38.3],[128.1,38.3],[128.4,38.6]].map(([a,b])=>PK(a,b).add(V(0,1.75,0)));
const dmzLine=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dmzPts),80,0.22,8,false),glowM(0xffd24a,2.6)); KMAP.add(prop(dmzLine));

/* ======================= environments ======================= */
const ORIG={front:V(0,0,0),map:MAPO,stu:STUO,tr:TRO,hqr:HQO,kor:KRO,kmap:KMO};
const col=(h)=>new THREE.Color(h);
function envSet(set,o={}){
  const studioLike=set==='map'||set==='stu'||set==='kmap';
  sky.visible=moon.visible=!(studioLike||set==='hqr');
  spot.intensity=0; rim.intensity=0; warm.intensity=0; sun.intensity=0; candleLight.intensity=0;
  if(set==='front'){ skyU.top.value.set(0x0a1430); skyU.mid.value.set(0x24365e); skyU.bot.value.set(0x5a6e98); scene.fog.color.set(0x2a3a60); scene.fog.near=60; scene.fog.far=380; sun.color.set(0xa8c0ff); sun.intensity=1.6; hemi.color.set(0x9fb4e0); hemi.groundColor.set(0x20263a); hemi.intensity=0.8; hq.setEnv(0.45); }
  else if(set==='tr'){ const d=o.dawn||0; skyU.top.value.copy(col(0x060a1a).lerp(col(0x3a5a8a),d)); skyU.mid.value.copy(col(0x141c3a).lerp(col(0xe89a6a),d)); skyU.bot.value.copy(col(0x24304a).lerp(col(0xffd2a0),d));
    scene.fog.color.copy(col(0x141c3a).lerp(col(0xc89a80),d)); scene.fog.near=40; scene.fog.far=260; sun.color.copy(col(0x8aa0e0).lerp(col(0xffb878),d)); sun.intensity=mix(0.7,2.0,d); hemi.color.copy(col(0x6a80c0).lerp(col(0xffd8b0),d)); hemi.groundColor.set(0x1a1410); hemi.intensity=mix(0.45,0.9,d); hq.setEnv(mix(0.25,0.5,d)); }
  else if(set==='kor'){ skyU.top.value.set(0x3a6fc0); skyU.mid.value.set(0x9cc4ec); skyU.bot.value.set(0xe2ecf4); scene.fog.color.set(0xb8cde0); scene.fog.near=120; scene.fog.far=560; sun.color.set(0xfff0dc); sun.intensity=1.8; hemi.color.set(0xcfe0ff); hemi.groundColor.set(0x3a3a2a); hemi.intensity=0.8; hq.setEnv(0.38); }
  else if(set==='hqr'){ scene.fog.near=900; scene.fog.far=2000; hemi.color.set(0xffd0a0); hemi.groundColor.set(0x201410); hemi.intensity=0.35; warm.intensity=40; spot.intensity=12; spot.color.set(0x9fb4ff); hq.setEnv(0.3); }
  else { scene.fog.near=900; scene.fog.far=2200; spot.color.set(0xfff0dc); spot.intensity=55; rim.intensity=20; hemi.color.set(0xb0b8ff); hemi.groundColor.set(0x201830); hemi.intensity=0.5; hq.setEnv(0.55);
    if(o.tint){ stuS.u.top.value.set(o.tint[0]); stuS.u.bot.value.set(o.tint[1]); } }
}

/* ======================= shots ======================= */
const SHOTS=[]; const SFX=[];
const shot=(a,b,set,o)=>{ SHOTS.push(Object.assign({a,b,set},o)); };
const orb=(c,r,y,a)=>V(c.x+Math.sin(a)*r,c.y+y,c.z+Math.cos(a)*r);
const TINT={c1:[0x0f1a40,0x2a1a52],c3:[0x1a1030,0x3a1a2a],c4:[0x160f3a,0x44205a],c5:[0x0c2430,0x163e4a],c6:[0x101830,0x283a5a],c7:[0x1a0f34,0x4a1e48]};
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');

/* --- 0 · GANCHO --- */
shot(0,C(0,2),'front',{cam:(x)=>[V(mix(-14,8,x),mix(5,7,x),mix(32,26,x)),V(0,mix(6.5,7.5,x),0),44],
  fn:(t)=>{ clk.visible=true; clk.position.set(0,6.2,-2); setClock(48*3600-t*977); },
  lab:[[0.2,'TREGUA DE NAVIDAD','RUSIA · UCRANIA'],[C(0,1),'1 DE 3 TREGUAS','PACTADAS POR EE. UU.']]});
shot(C(0,2),C(0,5),'front',{cam:(x)=>[V(mix(4,-3,x),mix(9.5,10.2,x),mix(12,8.5,x)),V(0,9.5,-2),48],
  fn:(t)=>{ clk.visible=true; clk.position.set(0,9.5,-2); setClock(48*3600-t*977,(t>C(0,3)&&Math.floor(t*4)%2)?'#ffffff':'#ff5a3a'); },
  lab:[[C(0,3),'¿AGUANTARÁ?',null,{size:150}]]});
shot(C(0,5),C(0,6),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.torn.clone().add(V(mix(-3,3,x),6.5,mix(17,14,x))),P.torn.clone().add(V(0,4.6,0)),46],
  fn:(t)=>{ tornSet.visible=true; TORN.forEach((tr,i)=>tr.rip(clamp((t-C(0,5)-0.3-i*0.6)/1.3))); },
  lab:[[C(0,5)+0.3,'TODAS ROTAS','MINSK I · MINSK II · 2025',{border:'#E4502E'}]]});
shot(C(0,6),C(0,9),'kor',{cam:(x)=>[V(mix(-60,20,x),mix(22,15,x),mix(40,30,x)),V(mix(-30,30,x),0,0),48],
  lab:[[C(0,7),'+70 AÑOS','UNA TREGUA QUE AGUANTA'],[C(0,8),'2 DÍAS vs DÉCADAS',null]]});
shot(C(0,9),ST[1]-GAP,'tr',{env:{dawn:0},cam:(x)=>[V(mix(-10,-2,x),mix(1.6,2.2,x),mix(-4,-8,x)),V(mix(-6,4,x),0.9,-12.3),44],
  fn:(t)=>{ CANDLE.forEach((c,i)=>c.userData.f.update(t+i,true,1)); candleLight.intensity=12; },
  lab:[[C(0,10),'NAVIDAD DE 1914',null]]});

/* --- 1 · LA TREGUA DE NAVIDAD DE 2026 --- */
shot(ST[1]-GAP,C(1,4),'map',{cam:(x)=>[V(mix(-30,10,x),mix(62,48,x),mix(52,44,x)),V(mix(-4,8,x),0,mix(0,2,x)),40],
  fn:(t)=>{ zOcc.visible=zCri.visible=t>C(1,1)+0.5; PINS.kyiv.visible=true; const k=eout(lin(t,C(1,1)+0.5,C(1,1)+1.1)); zOcc.scale.y=zCri.scale.y=Math.max(0.01,k); },
  lab:[[C(1,1),'INVASIÓN A GRAN ESCALA','24 FEB 2022',{border:'#E4502E'}],[C(1,2),'CASI 4 AÑOS','NI UN ALTO EL FUEGO COMPLETO']]});
shot(C(1,4),C(1,5),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.ph.clone().add(V(mix(-4,4,x),mix(7,7.5,x),mix(14,12.5,x))),P.ph.clone().add(V(0,5.8,0)),44],
  fn:(t)=>{ phones.visible=true; PH.forEach((p,i)=>{ p.rotation.z=Math.sin(t*14+i)*0.03*(Math.floor(t*1.2+i)%2); }); arcs.forEach((a,i)=>{ const k=clamp((t-C(1,4)-0.8-i*0.7)/0.8); a.geometry.setDrawRange(0,Math.floor(k*a.geometry.index.count/3)*3); }); },
  lab:[[C(1,4)+0.2,'11 DE DICIEMBRE','TRUMP · PUTIN · ZELENSKI']]});
shot(C(1,5),C(1,9),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.cal.clone().add(V(mix(-12,12,x),mix(7,8,x),mix(20,19,x))),P.cal.clone().add(V(mix(-4,4,x),3.6,0)),44],
  fn:(t)=>{ cals.visible=true; CAL.forEach((c,i)=>{ const st=C(1,5)+0.2+i*0.3; const k=eout(lin(t,st,st+0.5)); const hs=[C(1,6),C(1,7),C(1,8)][i]-0.1; const hk=t>hs&&t<hs+3.2?eout(lin(t,hs,hs+0.3)):0; c.position.y=mix(-4,3.6,k)+hk*1.2; c.position.z=hk*2.5; c.visible=k>0.01; c.rotation.y=(1-i)*0.18*(1-hk)+Math.sin(t*0.8+i)*0.05; }); },
  lab:[[C(1,5),'3 PAUSAS DE 48 H',null]]});
shot(C(1,9),C(1,12),'front',{cam:(x)=>[CITY.clone().add(V(mix(-30,10,x),mix(34,26,x),mix(95,85,x))),CITY.clone().add(V(mix(-6,4,x),mix(14,10,x),-20)),46],
  fn:(t)=>{ city.visible=true; cityAttack(t,C(1,9)+0.2,true); },
  lab:[[C(1,10),'40 MISILES','+200 DRONES',{border:'#E4502E'}],[C(1,11),'AL MENOS 23 MUERTOS','SEGÚN UCRANIA',{border:'#E4502E'}]]});
shot(C(1,12),C(1,15),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.sc.clone().add(V(mix(-6,6,x),mix(8,9,x),mix(22,20,x))),P.sc.clone().add(V(0,7.5,0)),44],
  fn:(t)=>{ scores.visible=true; const a=eout(lin(t,C(1,13),C(1,13)+1.6)), b=eout(lin(t,C(1,14),C(1,14)+1.6)); bUA.setN((a>=1?'+':'')+Math.round(a*100),'VIOLACIONES RUSAS'); bRU.setN(String(Math.round(b*346)),'VIOLACIONES UCRANIANAS'); },
  lab:[[C(1,12)+0.2,'ACUSACIONES',null,{border:'#E4502E'}]]});
shot(C(1,15),C(1,18),'front',{cam:(x)=>[V(mix(-26,18,x),mix(12,18,x),mix(30,34,x)),V(0,mix(12,16,x),0),46],
  fn:(t)=>{ sat.visible=t>C(1,16)-0.3; sat.position.set(0,27,0); sat.scale.setScalar(1.3); sat.rotation.y=t*0.2; beam.visible=scanRing.visible=sat.visible; beam.position.set(0,13.5,0); beam.scale.y=0.62; beamM.opacity=0.08+0.03*Math.sin(t*3); scanRing.position.set(Math.sin(t*0.7)*6,0.6,Math.cos(t*0.5)*4);
    frozen.visible=true; frozen.position.set(-6,14+Math.sin(t*1.4)*0.15,-6); frozen.rotation.set(0,0,-1.25); frozen.userData.ex.update(t,false,0); },
  lab:[[C(1,15),'LARGO ALCANCE: EN PAUSA',null],[C(1,17),'VIGILANCIA DE EE. UU.','MECANISMO DE CONTROL']]});
shot(C(1,18),C(1,20),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.un.clone().add(V(mix(-7,5,x),mix(5,6,x),mix(17,14,x))),P.un.clone().add(V(0,4.4,0)),46],
  fn:(t)=>{ unP.visible=true; },
  lab:[[C(1,18)+0.3,'ANTÓNIO GUTERRES','SECRETARIO GENERAL DE LA ONU'],[C(1,19),'¿BASTA LA BUENA VOLUNTAD?',null]]});
shot(C(1,20),ST[2]-GAP,'stu',{env:{tint:TINT.c1},cam:(x)=>[P.un.clone().add(V(mix(14,9,x),mix(9,8,x),mix(10,8,x))),P.un.clone().add(V(8,7,0)),44],
  fn:(t)=>{ unP.visible=true; satS.visible=true; satMini.position.set(8,7+Math.sin(t)*0.3,0); satMini.rotation.y=t*0.5; },
  lab:[[C(1,20),'RECUERDA ESTO','EL MECANISMO DE VIGILANCIA']]});

/* --- 2 · 1914 --- */
shot(ST[2]-GAP,C(2,5),'tr',{env:{dawn:0.05},cam:(x)=>[V(mix(-40,10,x),mix(14,10,x),mix(30,26,x)),V(mix(-10,4,x),0,-2),44],
  fn:(t)=>{ TR_idle(t); },
  lab:[[C(2,0),'FRENTE OCCIDENTAL','DICIEMBRE DE 1914'],[C(2,3),'BENEDICTO XV','PIDE UNA TREGUA'],[C(2,4),'IGNORADA',null,{border:'#E4502E'}]]});
shot(C(2,5),C(2,9),'tr',{env:{dawn:0},cam:(x)=>[V(mix(-16,6,x),mix(1.8,2.4,x),mix(-5,-6,x)),V(mix(-12,8,x),1.0,-12.4),42],
  fn:(t)=>{ TR_idle(t); const n=Math.floor(clamp((t-C(2,6))/3)*CANDLE.length); CANDLE.forEach((c,i)=>c.userData.f.update(t+i,i<n,1)); candleLight.intensity=4+n*0.9;
    NOTES.forEach((s,i)=>{ const on=t>C(2,7); const p=((t-C(2,7))*0.25+i/NOTES.length)%1; s.visible=on; s.position.set(-20+rnd(i)*40+Math.sin(t+i)*0.5,1.5+p*8,-12+(t>C(2,8)&&i%2?24:0)-(i%2?p*10:-p*2)); s.material.opacity=Math.sin(p*Math.PI); }); },
  lab:[[C(2,5),'NOCHEBUENA','NADIE LO HABÍA ORDENADO'],[C(2,7),'VILLANCICOS','Y LOS BRITÁNICOS RESPONDEN']]});
shot(C(2,9),C(2,15),'tr',{dawn:true,envf:(t)=>({dawn:lin(t,C(2,9),C(2,9)+4)}),cam:(x)=>[V(mix(-12,8,x),mix(4,3.2,x),mix(10,8,x)),V(mix(-2,2,x),1.2,0),42],
  fn:(t)=>{ TR_idle(t,true); const k=eout(lin(t,C(2,9)+0.4,C(2,11))); const a=DE[4], b=GB[4];
    a.position.set(-1.6,mix(-1,0,clamp(k*3)),mix(-14.6,-0.9,k)); b.position.set(1.4,mix(-1,0,clamp(k*3)),mix(14.6,0.9,k)); a.rotation.y=0; b.rotation.y=Math.PI;
    pose(a,k<1?t*6:0,t>C(2,11)?1:0); pose(b,k<1?t*6:0,t>C(2,11)?1:0);
    const k2=eout(lin(t,C(2,9)+1.2,C(2,12))); [[DE[3],-1],[GB[5],1],[DE[5],-1],[GB[3],1]].forEach(([s,sg],i)=>{ s.position.set(-5+i*3.4,mix(-1,0,clamp(k2*3)),sg*mix(14.6,2.6,k2)); s.rotation.y=sg<0?0:Math.PI; pose(s,k2<1?t*6+i:0,0); });
    gift.visible=t>C(2,12); gift.position.set(0,mix(0.9,1.6,lin(t,C(2,12),C(2,12)+0.6)),0); ball.visible=t>C(2,14)-0.3; const kb=t-C(2,14); ball.position.set(mix(-8,6,clamp(kb/2.5)),0.24+Math.abs(Math.sin(kb*4))*0.6*Math.max(0,1-kb/2.5),4); ball.rotation.z=-kb*5; },
  lab:[[C(2,10),'SIN ARMAS',null],[C(2,11),'TIERRA DE NADIE','SE DAN LA MANO'],[C(2,12),'TABACO · CHOCOLATE','BOTONES DE UNIFORME'],[C(2,13),'ENTIERRAN A SUS MUERTOS',null],[C(2,14),'Y APARECE UN BALÓN',null]]});
shot(C(2,15),ST[3]-GAP,'tr',{env:{dawn:0.85},cam:(x)=>[V(mix(30,-20,x),mix(22,16,x),mix(34,30,x)),V(mix(6,-4,x),0,0),46],
  fn:(t)=>{ TR_idle(t,true); DE.forEach((s,i)=>{ s.position.set(-20+i*4.6,0,-3-rnd(i)*3); s.rotation.y=0.3; pose(s,0,0); }); GB.forEach((s,i)=>{ s.position.set(-18+i*4.6,0,3+rnd(i+3)*3); s.rotation.y=Math.PI-0.3; pose(s,0,0); });
    const ra=t-C(2,18); LETTERS.forEach((m,i)=>{ m.visible=ra>0; const p=clamp(ra*0.3-i*0.06); m.position.set(-14+i*3.1,2+p*9+Math.sin(t+i)*0.3,6-p*3); m.rotation.set(-0.3+Math.sin(t*0.7+i)*0.2,Math.sin(t*0.5+i)*0.4,Math.sin(t+i)*0.2); }); muzzle.forEach((f,i)=>f.update(t,t>C(2,16)&&t<C(2,18)&&(Math.floor(t*3+i*1.7)%4===0),1)); },
  lab:[[C(2,15),'HASTA 100.000 SOLDADOS','CIFRA INCIERTA'],[C(2,16),'NO EN TODO EL FRENTE','EN MUCHOS TRAMOS SE DISPARÓ',{border:'#E4502E'}],[C(2,18),'CARTAS Y FOTOS','LO CONFIRMAN'],[C(2,19),'ENEMIGOS, VECINOS',null]]});

/* --- 3 · POR QUÉ NO SE REPITIÓ --- */
shot(ST[3]-GAP,C(3,3),'hqr',{cam:(x)=>[V(mix(-5,4,x),mix(9,7.5,x),mix(12,9,x)),V(0,mix(4.6,3.8,x),0.4),44],
  fn:(t)=>{ const st=C(3,1)+2.2, k=t-st; stampG.position.set(0.5,k<0?6:k<0.25?mix(6,3.8,k/0.25):k<0.6?3.8:mix(3.8,6,clamp((k-0.6)/0.4)),1.5); stampG.rotation.y=0.15; HQR.userData.ink.visible=k>0.25; warm.position.copy(HQO).add(V(3.4,5,-1.2)); },
  lab:[[C(3,0),'LOS GENERALES','NO LO CELEBRARON'],[C(3,1),'SIR JOHN FRENCH','COMANDANTE BRITÁNICO'],[C(3,2),'ÓRDENES MÁS DURAS','1915']]});
shot(C(3,3),C(3,6),'tr',{env:{dawn:0},cam:(x)=>[V(mix(-30,30,x),mix(6,8,x),mix(22,20,x)),V(mix(-20,20,x),0,0),44],
  fn:(t)=>{ TR_idle(t); muzzle.forEach((f,i)=>f.update(t,Math.floor(t*4+i*1.3)%3===0,1.2)); },
  lab:[[C(3,4),'NAVIDAD DE 1915','SIN TREGUA',{border:'#E4502E'}],[C(3,5),'3 AÑOS MÁS DE GUERRA',null]]});
shot(C(3,6),ST[4]-GAP,'stu',{env:{tint:TINT.c3},cam:(x)=>[P.les.clone().add(V(mix(-6,6,x),mix(8,8.5,x),mix(18,16,x))),P.les.clone().add(V(0,6.5,0)),44],
  fn:(t)=>{ les.visible=true; LES.forEach((l,i)=>l.visible=i===0); LES[0].rotation.y=Math.sin(t*0.8)*0.25+(1-eout(lin(t,C(3,6),C(3,6)+0.8)))*3; },
  lab:[[C(3,6)+0.3,'LECCIÓN 1','LA FIRMAN QUIENES MANDAN'],[C(3,8),'LA BUENA VOLUNTAD','NO BASTA']]});

/* --- 4 · MINSK --- */
shot(ST[4]-GAP,C(4,4),'map',{cam:(x)=>[V(mix(10,26,x),mix(40,30,x),mix(40,30,x)),V(mix(12,20,x),0,mix(4,2,x)),40],
  fn:(t)=>{ zCri.visible=t>C(4,1); zDon.visible=t>C(4,1)+1.4; zCri.scale.y=Math.max(0.01,eout(lin(t,C(4,1),C(4,1)+0.6))); zDon.scale.y=Math.max(0.01,eout(lin(t,C(4,1)+1.4,C(4,1)+2.0))); },
  lab:[[C(4,0),'2014',null,{size:150}],[C(4,1),'CRIMEA · DONBÁS',null,{border:'#E4502E'}],[C(4,2),'MINSK I','5 SEP 2014']]});
shot(C(4,4),C(4,5),'map',{cam:(x)=>[PX(37.74,48.07).add(V(mix(-8,-4,x),mix(12,9,x),mix(12,10,x))),PX(37.74,48.07).add(V(0,1.5,0)),44],
  fn:(t)=>{ zCri.visible=zDon.visible=true; PINS.airport.visible=true; debFire.visible=true; debFire.position.copy(PX(37.74,48.07)).add(V(0,1.5,0)); debFire.update(t,true,0.8); debSmoke.position.copy(debFire.position); debSmoke.update(t,true,0.7); },
  lab:[[C(4,4)+0.2,'AEROPUERTO DE DONETSK','SE VUELVE A COMBATIR',{border:'#E4502E'}]]});
shot(C(4,5),C(4,9),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.mt.clone().add(V(Math.sin(mix(-0.6,0.6,x))*16,mix(10,9,x),Math.cos(mix(-0.6,0.6,x))*16)),P.mt.clone().add(V(0,3.8,0)),44],
  fn:(t)=>{ mt.visible=true; },
  lab:[[C(4,6),'MINSK II','12 FEB 2015 · RU · UA · DE · FR'],[C(4,7),'ALTO EL FUEGO','15 DE FEBRERO'],[C(4,8),'OBSERVADORES DE LA OSCE','Y RETIRADA DE ARMAS']]});
shot(C(4,9),C(4,13),'map',{cam:(x)=>[PX(38.2,48.2).add(V(mix(-10,6,x),mix(14,10,x),mix(14,12,x))),PX(38.2,48.2).add(V(0,1.5,0)),44],
  fn:(t)=>{ zCri.visible=zDon.visible=true; PINS.debal.visible=true; debFire.visible=true; debFire.position.copy(PX(38.40,48.34)).add(V(0,1.5,0)); debFire.update(t,t>C(4,10),0.9); debSmoke.position.copy(debFire.position); debSmoke.update(t,t>C(4,10),0.8);
    osce.visible=t>C(4,11)-0.3; osce.position.copy(PX(37.95,48.05)).add(V(-2,1.3,4)); const bar=osce.userData.bar; bar.rotation.z=0; },
  lab:[[C(4,9),'SOBRE EL PAPEL','TODO PREVISTO'],[C(4,10),'DEBÁLTSEVO','«FUERA DE LA TREGUA»',{border:'#E4502E'}],[C(4,11),'OSCE: SIN ACCESO',null,{border:'#E4502E'}],[C(4,12),'18 FEB 2015','UCRANIA SE RETIRA']]});
shot(C(4,13),C(4,17),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.d13.clone().add(V(mix(-4,2,x),mix(6.5,6,x),mix(13,10,x))),P.d13.clone().add(V(0,5.5,0)),44],
  fn:(t)=>{ d13.visible=true; tornM.visible=false; ticks.forEach((m,i)=>m.visible=t>C(4,15)+i*0.12); },
  lab:[[C(4,13),'13 PUNTOS',null],[C(4,15),'NUNCA SE CUMPLIÓ',null,{border:'#E4502E'}],[C(4,16),'7 AÑOS','VIOLACIONES CASI DIARIAS']]});
shot(C(4,17),C(4,20),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.d13.clone().add(V(14+mix(-3,3,x),6.5,mix(14,12,x))),P.d13.clone().add(V(14,5,0)),44],
  fn:(t)=>{ d13.visible=true; D13.visible=false; ticks.forEach(m=>m.visible=false); tornM.visible=true; tornM.rip(clamp((t-C(4,19))/1.4)); },
  lab:[[C(4,17),'FEB 2022','PUTIN RECONOCE A LAS REPÚBLICAS'],[C(4,19),'MINSK MUERE',null,{border:'#E4502E'}]]});
shot(C(4,20),ST[5]-GAP,'stu',{env:{tint:TINT.c4},cam:(x)=>[P.les.clone().add(V(mix(6,-6,x),mix(8,8.5,x),mix(18,16,x))),P.les.clone().add(V(0,6.5,0)),44],
  fn:(t)=>{ les.visible=true; LES.forEach((l,i)=>l.visible=i===1); LES[1].rotation.y=Math.sin(t*0.8)*0.25+(1-eout(lin(t,C(4,20),C(4,20)+0.8)))*3; },
  lab:[[C(4,20)+0.3,'LECCIÓN 2','OBSERVADORES QUE VEAN'],[C(4,21)+2.4,'Y UN COSTE','PARA QUIEN LA ROMPA']]});

/* --- 5 · 2025 --- */
shot(ST[5]-GAP,C(5,4),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.c30.clone().add(V(mix(-8,8,x),mix(10,9,x),mix(28,25,x))),P.c30.clone().add(V(0,8.5,0)),44],
  fn:(t)=>{ c30.visible=true; const n=Math.floor(clamp((t-C(5,2))/1.6)*30); C30.forEach((c,i)=>c.material=i<n?C30M[1]:C30M[0]); xMark.visible=t>C(5,3); xMark.scale.setScalar(eout(lin(t,C(5,3),C(5,3)+0.3))); },
  lab:[[C(5,0),'TREGUAS CORTAS','Y SIMBÓLICAS'],[C(5,1),'11 MAR 2025','UCRANIA ACEPTA 30 DÍAS'],[C(5,3),'RUSIA: NO',null,{border:'#E4502E'}]]});
shot(C(5,4),C(5,6),'front',{cam:(x)=>[PYL.clone().add(V(mix(-50,30,x),mix(10,14,x),mix(40,36,x))),PYL.clone().add(V(mix(-20,10,x),14,0)),46],
  fn:(t)=>{ pylons.visible=true; SPARK.forEach((f,i)=>f.update(t,t>C(5,5)&&Math.floor(t*5+i*2.1)%5===0,1)); },
  lab:[[C(5,4)+1.5,'PAUSA ENERGÉTICA','30 DÍAS SIN ATACAR LA RED'],[C(5,5),'ACUSACIONES MUTUAS',null,{border:'#E4502E'}]]});
shot(C(5,6),C(5,7),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.hg.clone().add(V(mix(-8,6,x),mix(8,9,x),mix(18,16,x))),P.hg.clone().add(V(0,6.5,0)),44],
  fn:(t)=>{ hgl.visible=true; sandAt(clamp((t-C(5,6))/(C(5,7)-C(5,6)))); hgl.rotation.y=t*0.15; },
  lab:[[C(5,6)+0.5,'PASCUA 2025','TREGUA DE 30 HORAS']]});
shot(C(5,7),C(5,9),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.sc.clone().add(V(mix(6,-6,x),mix(9,8,x),mix(20,22,x))),P.sc.clone().add(V(0,7.5,0)),44],
  fn:(t)=>{ scores.visible=true; const a=eout(lin(t,C(5,7),C(5,7)+1.6)), b=eout(lin(t,C(5,8),C(5,8)+1.6)); bUA.setN((a>=1?'≈':'')+fmt(Math.round(a*2935)),'VIOLACIONES RUSAS'); bRU.setN(fmt(Math.round(b*4900)),'VIOLACIONES UCRANIANAS'); },
  lab:[[C(5,7),'30 HORAS, MILES DE ACUSACIONES',null,{border:'#E4502E'}]]});
shot(C(5,9),C(5,11),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.hg.clone().add(V(mix(6,-4,x),mix(10,8,x),mix(16,14,x))),P.hg.clone().add(V(0,7,0)),44],
  fn:(t)=>{ hgl.visible=true; sandAt(1); hgl.rotation.y=t*0.15; },
  lab:[[C(5,9)+0.3,'«TITULARES, NO CONFIANZA»','ZELENSKI']]});
shot(C(5,11),ST[6]-GAP,'stu',{env:{tint:TINT.c5},cam:(x)=>[P.camr.clone().add(V(mix(-6,4,x),mix(8,9,x),mix(18,16,x))),P.camr.clone().add(V(0,7,0)),44],
  fn:(t)=>{ camr.visible=true; const f=t-C(5,12)-0.4; flashL.material.color.setScalar(f>0&&f<0.25?14:1); les.visible=false; },
  lab:[[C(5,11),'LECCIÓN 3',null],[C(5,12),'SOLO SIRVE PARA LA FOTO',null],[C(5,13),'NO CAMBIA NADA','EN EL FRENTE',{border:'#E4502E'}]]});

/* --- 6 · COREA --- */
shot(ST[6]-GAP,C(6,4),'kmap',{cam:(x)=>[V(mix(-14,10,x),mix(40,32,x),mix(34,28,x)),V(0,0,mix(-2,-4,x)),40],
  fn:(t)=>{ dmzLine.visible=t>C(6,1)+0.5; dmzLine.geometry.setDrawRange(0,Math.floor(eout(lin(t,C(6,1)+0.5,C(6,1)+2))*dmzLine.geometry.index.count/3)*3); },
  lab:[[C(6,1),'27 JUL 1953','ARMISTICIO DE COREA'],[C(6,2),'NO ES UN TRATADO DE PAZ',null,{border:'#E4502E'}],[C(6,3),'SIGUEN EN GUERRA','TÉCNICAMENTE']]});
shot(C(6,4),C(6,7),'kor',{cam:(x)=>[V(mix(-120,-40,x),mix(40,30,x),mix(60,50,x)),V(mix(-60,0,x),0,0),46],
  lab:[[C(6,4),'+70 AÑOS EN PIE',null],[C(6,5),'¿POR QUÉ?',null,{size:150}]]});
shot(C(6,7),C(6,9),'kor',{cam:(x)=>[V(mix(-60,-20,x),mix(6,5,x),mix(14,12,x)),V(mix(-20,20,x),1,0),46],
  lab:[[C(6,7),'UNA LÍNEA CLARA','4 KM × 250 KM']]});
shot(C(6,9),C(6,11),'kor',{cam:(x)=>[V(mix(-16,10,x),mix(9,7,x),mix(16,14,x)),V(0,3,-6),44],
  lab:[[C(6,9),'VIGILANCIA NEUTRAL','SUIZA · SUECIA · POLONIA · CHECOSLOVAQUIA']]});
shot(C(6,11),C(6,13),'kor',{cam:(x)=>[V(mix(-80,-40,x),mix(12,10,x),mix(-34,-30,x)),V(mix(-90,-30,x),7,-16),44],
  lab:[[C(6,11),'FUERZA DETRÁS','TROPAS DISPUESTAS A RESPONDER']]});
shot(C(6,13),C(6,18),'kor',{cam:(x)=>[V(mix(-160,-60,x),mix(26,22,x),mix(40,36,x)),V(mix(-110,-20,x),0,0),46],
  fn:(t)=>{ flashK.forEach((f,i)=>f.update(t,t<C(6,15)&&Math.floor(t*3+i*1.9)%4===0,1)); },
  lab:[[C(6,13),'INCIDENTES GRAVES','DISPAROS · TÚNELES · PROVOCACIONES',{border:'#E4502E'}],[C(6,15),'PERO NO HAY GUERRA TOTAL',null],[C(6,17),'ROMPERLA SALE CARO',null]]});
shot(C(6,18),ST[7]-GAP,'kmap',{cam:(x)=>[V(mix(14,-8,x),mix(30,36,x),mix(26,30,x)),V(0,0,-3),40],
  fn:(t)=>{ dmzLine.visible=true; dmzLine.geometry.setDrawRange(0,Infinity); const k=eout(lin(t,C(6,19),C(6,19)+1.5)); kN.position.z=-k*1.6; kS.position.z=k*1.0; },
  lab:[[C(6,19),'UN PAÍS PARTIDO EN DOS',null,{border:'#E4502E'}],[C(6,21),'PARA LA GUERRA','AUNQUE NO LA RESUELVA']]});

/* --- 7 · CLAVES --- */
shot(ST[7]-GAP,C(7,9),'stu',{env:{tint:TINT.c7},cam:(x,t)=>{ const fk=[C(7,1),C(7,3),C(7,5),C(7,7)]; let i=-1; fk.forEach((f,j)=>{ if(t>=f-0.3) i=j; }); const tx=i<0?0:-21+i*14; const sm=i<0?0:clamp((t-fk[i]+0.3)/0.8);
    const prev=i<=0?0:-21+(i-1)*14; const cx=i<0?0:mix(i===0?0:prev,tx,ease(sm)); return [P.keys.clone().add(V(cx+mix(-2,2,x),i<0?16:13,i<0?52:26)),P.keys.clone().add(V(cx,i<0?8:9,0)),i<0?46:40]; },
  fn:(t)=>{ keys.visible=true; const fk=[C(7,1),C(7,3),C(7,5),C(7,7)]; KEY.forEach((k,i)=>{ const on=t>fk[i]; k.userData.ring.material.color.set(on?0x3d8bff:0x2a2450).multiplyScalar(on?2.4:1); k.userData.ic.rotation.y=t*0.5+i; k.userData.ic.position.y=8.4+Math.sin(t*1.4+i)*0.2+(on?0:-0.6); }); markOK.forEach(m=>m.visible=false); markNO.forEach(m=>m.visible=false); },
  lab:[[C(7,0)+0.5,'4 CLAVES',null,{size:150}],[C(7,1),'1 · LA FIRMAN QUIENES MANDAN',null],[C(7,3),'2 · UNA LÍNEA CLARA','QUE SE VEA EN UN MAPA'],[C(7,5),'3 · OBSERVADORES','QUE PUEDAN ENTRAR'],[C(7,7),'4 · UN COSTE REAL','PARA QUIEN LA ROMPA']]});
shot(C(7,9),C(7,12),'stu',{env:{tint:TINT.c7},cam:(x)=>[P.keys.clone().add(V(mix(-10,10,x),mix(18,16,x),mix(48,44,x))),P.keys.clone().add(V(0,9,0)),46],
  fn:(t)=>{ keys.visible=true; KEY.forEach((k,i)=>{ k.userData.ic.rotation.y=t*0.5+i; k.userData.ring.material.color.set(0x3d8bff).multiplyScalar(2.4); });
    const st=[C(7,9)+0.8,C(7,10)+0.6,C(7,9)+3.0,C(7,10)+3.4]; const ok=[true,false,true,false];
    for(let i=0;i<4;i++){ const on=t>st[i]; markOK[i].visible=on&&ok[i]; markNO[i].visible=on&&!ok[i]; const s=eout(lin(t,st[i],st[i]+0.3)); markOK[i].scale.setScalar(0.55*s); markNO[i].scale.setScalar(0.42*s); markOK[i].rotation.y=markNO[i].rotation.y=Math.sin(t)*0.2; } },
  lab:[[C(7,9),'TREGUA 2026','FIRMA DE QUIEN MANDA + VIGILANCIA'],[C(7,10),'48 H · SIN LÍNEA · SIN COSTE',null,{border:'#E4502E'}],[C(7,11),'PAZ: SIN AVANCES','PUTIN ENDURECE SUS EXIGENCIAS',{border:'#E4502E'}]]});
shot(C(7,12),C(7,15),'stu',{env:{tint:TINT.c7},cam:(x)=>[P.cal.clone().add(V(mix(10,-10,x),mix(8,7,x),mix(19,20,x))),P.cal.clone().add(V(mix(4,-2,x),3.6,0)),44],
  fn:(t)=>{ cals.visible=true; CAL.forEach((c,i)=>{ c.position.y=3.6+(i>0?Math.sin(t*2+i)*0.25:0); c.visible=true; c.rotation.y=(1-i)*0.18; }); },
  lab:[[C(7,12),'PRÓXIMAS TREGUAS','NOCHEVIEJA · NAVIDAD ORTODOXA'],[C(7,13),'¿PRIMER PASO?',null],[C(7,14),'¿O UNA MÁS EN LA LISTA?',null,{border:'#E4502E'}]]});
shot(C(7,15),END+1,'front',{cam:(x)=>[V(mix(-6,6,x),mix(10,11,x),mix(18,15,x)),V(0,9.5,-2),46],
  fn:(t)=>{ clk.visible=true; clk.position.set(0,9.5,-2); setClock(30*3600-(t-C(7,15))*3); },
  lab:[[C(7,15),'¿PAZ O SOLO UNA FOTO?','DÉJALO EN LOS COMENTARIOS']]});

/* idle animation for the 1914 set */
function TR_idle(t,day=false){ DE.forEach((s,i)=>{ s.position.set(-20+i*4.6+rnd(i)*1.5,-1.0,-14.6+rnd(i+3)*0.5); s.rotation.y=0; pose(s,0,0); }); GB.forEach((s,i)=>{ s.position.set(-19+i*4.6+rnd(i+9)*1.5,-1.0,14.6-rnd(i+5)*0.5); s.rotation.y=Math.PI; pose(s,0,0); });
  if(day) CANDLE.forEach((c,i)=>c.userData.f.update(t+i,true,1)); NOTES.forEach(s=>s.visible=false); muzzle.forEach(f=>f.update(t,false,0)); }
const C30M=[PM(0xe9e5dc,{r:0.6}),PM(0x9fd8b0,{r:0.5,emissive:0x2ee07a,ei:0.35})];

/* ======================= captions ======================= */
let CAPS=[]; let capKey='';
window.setCaptions=c=>{CAPS=c;};
function drawCaps(t){
  const el=document.getElementById('caps');
  const g=CAPS.find(g=>t>=g.s && t<g.e);
  const k=g?g.s+'|'+g.w.filter(w=>t>=w.s).length:'';
  if(k===capKey) return; capKey=k;
  if(!g){ el.innerHTML=''; return; }
  const parts=[]; let i=0;
  while(i<g.w.length){
    const w=g.w[i];
    if(!w.k){ parts.push(`<span class="${t>=w.s?'on':''}">${w.d}</span>`); i++; continue; }
    const run=[]; while(i<g.w.length && g.w[i].k){ run.push(g.w[i]); i++; if(/[,.:;?!…»]$/.test(run[run.length-1].d)) break; }
    let txt=run.map(r=>r.d).join(' '), tail=''; const m=txt.match(/^(.*?)([,.:;?!…»]+)$/); if(m){ txt=m[1]; tail=m[2]; }
    const lit=t>=run[0].s;
    parts.push(`<span class="k ${lit?'on':''}">${txt}</span>`+(tail?`<span class="${lit?'on':''}">${tail}</span>`:''));
  }
  el.innerHTML='<div>'+parts.join(' ')+'</div>';
}

/* ======================= chapter cards ======================= */
const TITLES=['','La tregua de Navidad de 2026','1914: la tregua de los soldados','Por qué no se repitió','Minsk: el alto el fuego en papel','2025: treguas de treinta horas','Corea 1953: la tregua que dura 73 años','Las claves, y qué esperar'];
const cardEl=document.getElementById('card'); let cardKey=-1;
function cards(t){ let op=0, fade=0;
  for(let i=1;i<8;i++){ const a=ST[i]-GAP, b=ST[i]+0.5; if(t>=a-0.2&&t<b+0.4){ if(cardKey!==i){ cardKey=i; cardEl.querySelector('.n').textContent='CAPÍTULO '+i; cardEl.querySelector('.t').textContent=TITLES[i]; }
    op=Math.min(lin(t,a,a+0.35),1-lin(t,b-0.1,b+0.3)); fade=Math.min(lin(t,a-0.2,a+0.2),1-lin(t,b-0.2,b+0.4))*0.86; } }
  cardEl.style.opacity=op.toFixed(3); cardEl.style.transform=`translateX(${(1-eout(op))*-40}px)`; return fade; }

/* ======================= SFX list (exported for the mixer) ======================= */
{ let prevSet=null; for(const s of SHOTS){ if(s.a>0.1) SFX.push([prevSet===s.set?'swish2':'swish',+(s.a-0.05).toFixed(2),0.45]); prevSet=s.set; for(const l of (s.lab||[])) SFX.push(['pop',+l[0].toFixed(2),0.5]); }
  for(let i=1;i<8;i++) SFX.push(['ding',+(ST[i]-GAP+0.1).toFixed(2),0.5]);
  const sh=SHOTS.find(s=>s.fn&&String(s.fn).includes('cityAttack')); for(let i=0;i<6;i++) SFX.push(['impacto',+(sh.a+0.2+i*0.9+2.4).toFixed(2),0.35]);
  SFX.sort((a,b)=>a[1]-b[1]); window.SFX=SFX; }

/* ======================= render ======================= */
const FX=[gunRU.userData.flash,gunUA.userData.flash,...muzzle,...flashK,...SPARK,...BOOM.map(b=>b.f),...BOOM.map(b=>b.s),debFire,debSmoke,...CANDLE.map(c=>c.userData.f),...MIS.map(m=>m.userData.ex),frozen.userData.ex];
const SETNAMES=Object.keys(SETS);
window.renderAt=function(t){
  let s=SHOTS.find(x=>t>=x.a&&t<x.b)||SHOTS[SHOTS.length-1];
  for(const n of SETNAMES) SETS[n].visible=n===s.set; for(const p of PROPS) p.visible=false;
  envSet(s.set,s.envf?s.envf(t):(s.env||{}));
  waveFlags(t);
  for(const f of FX) f.update(t,false,0);
  NOTES.forEach(n=>n.visible=false); MIS.forEach(m=>m.visible=false); DRN.forEach(m=>m.visible=false);
  const x=ease(lin(t,s.a,s.b));
  if(s.fn) s.fn(t,x);
  const O=ORIG[s.set];
  let [p,q,fov]=s.cam(x,t); p=p.clone().add(O); q=q.clone().add(O);
  p.add(V(Math.sin(t*0.9)*0.08,Math.sin(t*1.3)*0.06,Math.cos(t*0.7)*0.05)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.updateProjectionMatrix();
  // lights follow the subject
  sun.target.position.copy(q); const sd=s.set==='tr'?V(-0.6,0.35,0.5):s.set==='kor'?V(0.4,0.7,0.5):V(-0.4,0.6,0.55); sun.position.copy(q).add(sd.normalize().multiplyScalar(120));
  spot.position.copy(q).add(s.set==='hqr'?V(-14,10,4):V(-10,26,20)); spot.target.position.copy(q); rim.position.copy(q).add(V(14,10,-16));
  if(s.set==='hqr') warm.position.copy(HQO).add(V(3.4,5,-1.2));
  if(s.set==='tr') candleLight.position.set(cam.position.x-TRO.x,2.5,-10.5);
  sky.position.copy(cam.position); moon.position.copy(cam.position).add(V(-500,380,-1100)); moon.lookAt(cam.position);
  snowAt(t,s.set==='front');
  // labels
  for(const k in LCACHE) LCACHE[k].visible=false;
  const L=s.lab||[]; let cur=null, ci=-1; L.forEach((l,i)=>{ if(t>=l[0]) { cur=l; ci=i; } });
  if(cur){ const [st,txt,sub,o]=cur; const m=LBL(txt,sub,o||{}); const nx=ci+1<L.length?L[ci+1][0]:s.b; const pop=eout(lin(t,st,st+0.28)); const out=1-lin(t,nx-0.18,nx);
    bill(m,SA(0,0.52),0.42*mix(0.85,1,pop),Math.min(pop,out)); }
  // fades: chapter cards + end
  let fade=cards(t);
  const endA=C(7,18)+1.2; const endK=ease(lin(t,endA,endA+0.8)); fade=Math.max(fade,endK*0.92);
  document.getElementById('fade').style.opacity=fade.toFixed(3);
  document.getElementById('end').style.opacity=endK.toFixed(3);
  document.getElementById('vig').style.opacity=(1-endK).toFixed(3);
  hq.render();
  drawCaps(t);
};
window.hideLabels=()=>{ hq.overlay.visible=false; };
window.SHOTLIST=SHOTS.map(s=>[s.a,s.b,s.set]);
window.READY=true;
