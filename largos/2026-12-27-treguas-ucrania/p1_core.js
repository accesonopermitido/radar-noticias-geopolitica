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
