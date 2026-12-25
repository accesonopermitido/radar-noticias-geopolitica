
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
