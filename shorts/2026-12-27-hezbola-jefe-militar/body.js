/* ================= Hezbolá · jefe militar muerto (hora dorada, Monte Líbano) ================= */
const at=(o,p)=>{ o.position.copy(p); return o; };
renderer.localClippingEnabled=true;
scene.fog=new THREE.Fog(0xf0a070,90,520);
skyU.top.value.set(0x2c2a6e); skyU.mid.value.set(0xf2875a); skyU.bot.value.set(0xffd09a);
sun.color.set(0xffc08a); sun.intensity=2.0; hemi.color.set(0xffd6b0); hemi.groundColor.set(0x4a3a4a); hemi.intensity=1.15;
oceanMat.clearcoat=0; oceanMat.roughness=0.4; oceanMat.color.set(0x1d5f80);
ocean.position.set(-560,-0.4,0);

/* ---------- land, hillside town ---------- */
const landM=PM(0xc9a77a,{r:0.9,noise:81,rep:20,bump:0.6});
const landGeo=new THREE.PlaneGeometry(700,900,140,140); landGeo.rotateX(-Math.PI/2);
const landH=(x,z)=>Math.max(0,(x+110)*0.06)+Math.max(0,(x-120)*0.25)+Math.sin(z*0.03)*2*clamp((x-60)/80)+Math.sin(x*0.05+z*0.04)*0.6;
{ const p=landGeo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i)+240, z=p.getZ(i); p.setY(i,landH(x,z)); } landGeo.computeVertexNormals(); }
const land=new THREE.Mesh(landGeo,landM); land.position.x=240; land.receiveShadow=true; scene.add(land);
const town=new THREE.Group(); scene.add(town);
const wallCols=[0xe8d9bd,0xd9c3a0,0xf0e6d2,0xcdb592,0xe2cfae,0xd4c6b4];
const WT=[0,1,2,3].map(s=>windowsTex({cols:4,rows:1,lit:0.35,seed:s+3,frame:'#efe4d0',glass:'#3a3e48',light:'#ffd48a'}));
function building(w,d,fl,col,seed){ const g=new THREE.Group(); const H=fl*3;
  const tex=WT[seed%4].clone(); tex.needsUpdate=true; tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(Math.max(1,Math.round(w/8)),fl);
  const m=PM(col,{r:0.8,noise:90+seed%5,rep:2}); m.map=tex;
  const b=rbox(w,H,d,0.25,m); b.position.y=H/2; g.add(b);
  const roof=rbox(w+0.4,0.4,d+0.4,0.1,PM(0xb8a88f,{r:0.85})); roof.position.y=H+0.2; g.add(roof);
  for(let f=1;f<fl;f++){ if(rnd(seed*7+f)<0.55) continue; const bal=rbox(w*0.5,0.25,1.2,0.08,PM(0xd8ccb8,{r:0.7})); bal.position.set((rnd(seed+f)-0.5)*w*0.3,f*3,d/2+0.6); g.add(bal);
    const rail=rbox(w*0.5,0.9,0.08,0.03,PM(0x5a5550,{r:0.4,m:0.6})); rail.position.set(bal.position.x,f*3+0.55,d/2+1.15); g.add(rail); }
  const nt=1+Math.floor(rnd(seed+31)*3); for(let i=0;i<nt;i++){ const tk=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.7,1.4,14),PM(i%2?0x2a2a2a:0xe8e8e8,{r:0.45,cc:0.3})); tk.position.set((rnd(seed+i)-0.5)*w*0.6,H+1.1,(rnd(seed+i+9)-0.5)*d*0.6); g.add(tk); }
  if(rnd(seed+55)<0.5){ const sp=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.1,16),PM(0x444444,{r:0.4})); sp.rotation.x=1.0; sp.position.set(w*0.3,H+1.0,0); g.add(sp); }
  for(let i=0;i<3;i++){ const ac=rbox(0.9,0.6,0.5,0.06,PM(0xdedede,{r:0.5})); ac.position.set((rnd(seed+i*3)-0.5)*w*0.7,3+Math.floor(rnd(seed+i*5)*fl)*3-1.2,d/2+0.3); if(ac.position.y<H) g.add(ac); }
  return shadowAll(g); }
const TGT=new THREE.Group(); scene.add(TGT);
{ const w=12,d=10,fl=6; const b=building(w,d,fl,0xeadcc0,7); TGT.add(b);
  // top floor that gets destroyed
  const top=rbox(w,3,d,0.25,PM(0xeadcc0,{r:0.8})); top.material.map=WT[1].clone(); top.material.map.needsUpdate=true; top.material.map.wrapS=THREE.RepeatWrapping; top.material.map.repeat.set(3,1); top.position.y=fl*3+1.5; TGT.add(top); TGT.userData.top=top;
  const ruin=new THREE.Group(); const charM=PM(0x2a2522,{r:0.95,noise:95,rep:2}); const conc=PM(0x9a8e80,{r:0.9});
  for(let i=0;i<9;i++){ const bw=2+rnd(i)*3, bh=0.6+rnd(i+4)*2.4; const r=rbox(bw,bh,1.5+rnd(i+8)*2.5,0.15,i%2?charM:conc); r.position.set((rnd(i+1)-0.5)*(w-2),fl*3+bh/2,(rnd(i+2)-0.5)*(d-2)); r.rotation.set(rnd(i+3)*0.3,rnd(i)*1,rnd(i+6)*0.3); ruin.add(r); }
  const scorch=new THREE.Mesh(new THREE.PlaneGeometry(w*0.9,5),new THREE.MeshStandardMaterial({color:0x111111,transparent:true,opacity:0.75,roughness:1})); scorch.position.set(0,fl*3-1.2,d/2+0.31); ruin.add(scorch);
  shadowAll(ruin); TGT.add(ruin); TGT.userData.ruin=ruin; }
for(let i=0;i<150;i++){ const gx=(i%15)-7, gz=Math.floor(i/15)-5; if(gx===0&&gz===0) continue; const x=gx*17+(rnd(i)-0.5)*5, z=gz*16+(rnd(i+3)-0.5)*5; { const u=clamp((x*45+z*60)/(45*45+60*60)); if(u>0.12&&Math.hypot(x-45*u,z-60*u)<15) continue; }
  const fl=2+Math.floor(rnd(i+7)*5); const b=building(9+rnd(i+11)*4,8+rnd(i+13)*3,fl,wallCols[i%6],i); b.position.set(x,landH(x,z)-0.2,z); b.rotation.y=(rnd(i+17)-0.5)*0.15; town.add(b); }
// palms / pines between houses
const trunkM=PM(0x6a4a30,{r:0.9}), leafM=PM(0x4a7a3a,{r:0.7});
for(let i=0;i<70;i++){ const x=(rnd(i+300)-0.5)*240, z=(rnd(i+400)-0.5)*170; if(Math.abs(x)<12&&Math.abs(z)<12) continue; { const u=clamp((x*45+z*60)/(45*45+60*60)); if(Math.hypot(x-45*u,z-8-60*u)<10) continue; } const g=new THREE.Group();
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.3,4,7),trunkM); tr.position.y=2; g.add(tr); const cr=new THREE.Mesh(new THREE.IcosahedronGeometry(1.8,1),leafM); cr.position.y=4.6; cr.scale.y=0.8; g.add(cr);
  g.position.set(x,landH(x,z),z+8); g.scale.setScalar(0.8+rnd(i)*0.6); town.add(shadowAll(g)); }

/* ---------- jet (Israeli roundel) + strike FX ---------- */
const jetM=PM(0x7d8690,{r:0.45,m:0.35,noise:62,rep:2}), jdark=PM(0x1a1d21,{r:0.4,m:0.3});
function ilTex(){ const c=document.createElement('canvas'); c.width=128; c.height=128; const g=c.getContext('2d'); g.fillStyle='#fff'; g.beginPath(); g.arc(64,64,62,0,7); g.fill(); g.strokeStyle='#1d4fa8'; g.lineWidth=9;
  for(const s of [1,-1]){ g.beginPath(); for(let k=0;k<3;k++){ const a=-Math.PI/2*s+k*Math.PI*2/3; const x=64+Math.cos(a)*40, y=64+Math.sin(a)*40*s; k?g.lineTo(x,y):g.moveTo(x,y); } g.closePath(); g.stroke(); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const ILT=ilTex();
function jet(){ const g=new THREE.Group(); const pts=[]; const L=9;
  for(let i=0;i<=24;i++){ const k=i/24; const r=k>0.82? 0.55*Math.pow((1-k)/0.18,0.7) : (k<0.1?0.42:0.55); pts.push(new THREE.Vector2(Math.max(0.001,r),k*L-L/2)); }
  const f=new THREE.Mesh(new THREE.LatheGeometry(pts,24),jetM); f.rotation.z=-Math.PI/2; f.scale.set(1,1,0.85); g.add(f);
  const can=new THREE.Mesh(new THREE.SphereGeometry(0.45,18,12),new THREE.MeshPhysicalMaterial({color:0x223344,roughness:0.05,clearcoat:1})); can.scale.set(2.2,0.8,0.8); can.position.set(2.0,0.42,0); g.add(can);
  const ws=new THREE.Shape(); ws.moveTo(1.4,0); ws.lineTo(-2.2,4.0); ws.lineTo(-3.2,4.0); ws.lineTo(-3.0,0); ws.lineTo(1.4,0);
  const wg=new THREE.ExtrudeGeometry(ws,{depth:0.1,bevelEnabled:true,bevelThickness:0.04,bevelSize:0.04,bevelSegments:2});
  for(const s of [-1,1]){ const w=new THREE.Mesh(wg,jetM); w.rotation.x=s>0?-Math.PI/2:Math.PI/2; w.position.y=-0.05; g.add(w);
    const r=new THREE.Mesh(new THREE.CircleGeometry(0.6,24),new THREE.MeshStandardMaterial({map:ILT,roughness:0.5})); r.rotation.x=-Math.PI/2; r.position.set(-1.6,0.12,s*2.4); g.add(r);
    const bomb=new THREE.Mesh(new THREE.CapsuleGeometry(0.18,1.2,6,12),jdark); bomb.rotation.z=Math.PI/2; bomb.position.set(-0.8,-0.4,s*1.6); g.add(bomb); }
  const ts=new THREE.Shape(); ts.moveTo(0,0); ts.lineTo(1.5,0); ts.lineTo(0.3,2.1); ts.lineTo(-0.4,2.1); ts.lineTo(0,0);
  const fin=new THREE.Mesh(new THREE.ExtrudeGeometry(ts,{depth:0.08,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:2}),jetM); fin.position.set(-4.1,0.3,-0.04); g.add(fin);
  const nz=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.36,0.5,16),jdark); nz.rotation.z=Math.PI/2; nz.position.set(-4.6,0,0); g.add(nz);
  const ab=Fire({n:10,w:0.45,h:1.8,light:false,seed:5,heat:0.8}); ab.rotation.z=Math.PI/2; ab.position.set(-5.1,0,0); g.add(ab); g.userData.ab=ab;
  return shadowAll(g); }
const JET=jet(); scene.add(JET);
const HIT=V(0,19.5,3);
const boomF=Fire({n:40,w:9,h:9,light:true,seed:21,heat:0.85}); boomF.position.copy(HIT); scene.add(boomF);
const boomS=Smoke({n:26,w:7,h:34,color:0x3a3430,seed:22,drift:4}); boomS.position.copy(HIT).add(V(0,1,0)); scene.add(boomS);
const debris=[]; { const dm=PM(0x8a7f72,{r:0.9}); for(let i=0;i<40;i++){ const d=rbox(0.3+rnd(i)*0.8,0.3+rnd(i+1)*0.6,0.3+rnd(i+2)*0.7,0.05,dm); d.castShadow=true; d.userData.v=V((rnd(i+3)-0.5)*16,4+rnd(i+4)*10,(rnd(i+5)-0.2)*14); d.userData.r=V(rnd(i)*8,rnd(i+1)*8,rnd(i+2)*8); scene.add(d); debris.push(d); } }
const bombG=new THREE.Group(); { const bm=new THREE.Mesh(new THREE.CapsuleGeometry(0.25,1.6,6,12),jdark); bm.rotation.z=Math.PI/2; bombG.add(bm); const gl=new THREE.Mesh(new THREE.SphereGeometry(0.35,12,8),glowM(0xffb060,4)); gl.position.x=-1.1; bombG.add(gl); } scene.add(bombG);
const bombT=Smoke({n:16,w:0.6,h:14,color:0xd8d0c8,seed:31,drift:0.4}); scene.add(bombT);
const boomL=new THREE.PointLight(0xff9a4a,0,120,1.2); boomL.position.copy(HIT).add(V(0,3,6)); scene.add(boomL);
const FXL=[JET.userData.ab,boomF,boomS,bombT];

/* ---------- map (Levant) ---------- */
const GEO=await (await fetch('geo.json')).json();
const MAPC=V(0,0,-900), K=30, LAT0=33.6, LON0=35.6;
const proj=(lon,lat)=>V(MAPC.x+(lon-LON0)*K*Math.cos(LAT0*Math.PI/180),0,MAPC.z-(lat-LAT0)*K);
const mapG=new THREE.Group(); scene.add(mapG);
const mapBase=new THREE.Mesh(new THREE.PlaneGeometry(700,700),PM(0x0f3550,{r:0.3,cc:0.6})); mapBase.rotation.x=-Math.PI/2; mapBase.position.copy(MAPC).add(V(0,-0.2,0)); mapG.add(mapBase);
const cCol={Lebanon:0xf4f1ea,Israel:0x5a7fa8,Palestine:0x6f8fa8,Syria:0x8a6a5a,Jordan:0x7a6f62,Cyprus:0x6a7a8a,'Northern Cyprus':0x6a7a8a,Egypt:0x7a6f62,Turkey:0x7a6f62};
const countryMesh={}; let lebShape=[];
for(const [n,rings] of Object.entries(GEO)){ const grp=new THREE.Group(); for(const r of rings){ const s=new THREE.Shape(); r.forEach(([lo,la],i)=>{ const p=proj(lo,la); const x=p.x-MAPC.x, y=-(p.z-MAPC.z); i?s.lineTo(x,y):s.moveTo(x,y); });
    if(n==='Lebanon') lebShape.push(s);
    const h=n==='Lebanon'?2.2:(n==='Israel'?1.4:1.0); const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:0.15,bevelSize:0.15,bevelSegments:2}); g.rotateX(-Math.PI/2);
    const m=new THREE.Mesh(g,PM(cCol[n]||0x777777,{r:0.55,cc:0.3})); m.position.copy(MAPC); m.castShadow=m.receiveShadow=true; grp.add(m); } mapG.add(grp); countryMesh[n]=grp; }
// south-of-Litani zone: Lebanon clipped by an E-W plane at the river's latitude
const zonePlane=new THREE.Plane(V(0,0,1),-(proj(35.5,33.36).z));   // keeps z > zLitani (south)
const zoneMat=glowM(0x3D8BFF,0.8,{transparent:true,opacity:0.0}); zoneMat.clippingPlanes=[zonePlane];
const zoneG=new THREE.Group(); mapG.add(zoneG);
for(const s of lebShape){ const g=new THREE.ExtrudeGeometry(s,{depth:0.35,bevelEnabled:false}); g.rotateX(-Math.PI/2); const m=new THREE.Mesh(g,zoneMat); m.position.copy(MAPC).add(V(0,2.45,0)); zoneG.add(m); }
// Litani river (approximate course) as a glowing tube that draws in
const litPts=[[36.17,33.97],[36.02,33.80],[35.86,33.64],[35.72,33.50],[35.62,33.39],[35.52,33.33],[35.38,33.35],[35.24,33.34]].map(([lo,la])=>proj(lo,la).add(V(0,2.6,0)));
const litTube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(litPts),120,0.32,10),glowM(0x3BD5FF,3.0)); mapG.add(litTube); litTube.geometry.setDrawRange(0,0);
const LITN=litTube.geometry.index.count;
// pins: Beirut (white) and Doha al-Hoss (red, pulsing)
function pin(col){ const g=new THREE.Group(); const c=new THREE.Mesh(new THREE.ConeGeometry(0.7,2.0,16),glowM(col,2.4)); c.rotation.x=Math.PI; c.position.y=1.3; g.add(c);
  const r=new THREE.Mesh(new THREE.RingGeometry(1.0,1.35,32),glowM(col,2.0,{side:THREE.DoubleSide,transparent:true})); r.rotation.x=-Math.PI/2; r.position.y=0.12; g.add(r); g.userData.ring=r; return g; }
const pinB=pin(0xffffff); pinB.position.copy(proj(35.50,33.89)).add(V(0,2.3,0)); mapG.add(pinB);
const pinD=pin(0xff3a2a); pinD.position.copy(proj(35.49,33.79)).add(V(0,2.3,0)); mapG.add(pinD);
const FONT=await new Promise(r=>new FontLoader().load('./node_modules/three/examples/fonts/helvetiker_bold.typeface.json',r));
const xtext=(s,size,mat,depth=0.6)=>{ const g=new TextGeometry(s,{font:FONT,size,depth,curveSegments:8,bevelEnabled:true,bevelThickness:0.12,bevelSize:0.06,bevelSegments:3}); g.center(); return new THREE.Mesh(g,mat); };
const txB=xtext('BEIRUT',1.1,PM(0xffffff,{r:0.4}),0.25); txB.position.copy(pinB.position).add(V(-4.6,0.6,0)); txB.rotation.x=-0.5; mapG.add(txB);
const txD=xtext('DOHA AL-HOSS',0.8,PM(0xff7a6a,{r:0.4,emissive:0x551010,ei:0.6}),0.2); txD.position.copy(pinD.position).add(V(5.6,0.5,0.6)); txD.rotation.x=-0.5; mapG.add(txD);
const txL=xtext('LITANI',1.0,PM(0x9fe9ff,{r:0.4,emissive:0x0a3a55,ei:0.8}),0.25); txL.position.copy(proj(35.45,33.29)).add(V(0,3.2,0)); txL.rotation.x=-0.6; mapG.add(txL);
const txIL=xtext('ISRAEL',1.8,PM(0xdfe8f2,{r:0.5}),0.3); txIL.position.copy(proj(35.05,32.75)).add(V(0,1.7,0)); txIL.rotation.x=-Math.PI/2; mapG.add(txIL);
// strike arc from the south (Israel) to Doha al-Hoss
const arcPts=[proj(34.9,32.4).add(V(0,6,0)),proj(35.1,33.0).add(V(0,22,0)),proj(35.4,33.55).add(V(0,14,0)),pinD.position.clone().add(V(0,1,0))];
const arcTube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts),90,0.22,8),glowM(0xff5a3a,2.4)); mapG.add(arcTube); arcTube.geometry.setDrawRange(0,0);
const ARCN=arcTube.geometry.index.count;
// small convoy vehicles for the Litani zone: white (UN) and olive (Lebanese army)
function truck(col,txt){ const g=new THREE.Group(); const body=rbox(2.4,1.1,1.2,0.12,PM(col,{r:0.5,cc:0.3})); body.position.y=0.95; g.add(body); const cab=rbox(0.9,0.8,1.1,0.1,PM(col,{r:0.5})); cab.position.set(1.5,0.8,0); g.add(cab);
  for(const x of [-0.8,0.8,1.5]) for(const z of [-0.6,0.6]){ const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,0.25,14),jdark); wh.rotation.x=Math.PI/2; wh.position.set(x,0.3,z); g.add(wh); }
  if(txt){ const c=document.createElement('canvas'); c.width=128; c.height=64; const x=c.getContext('2d'); x.fillStyle='#111'; x.font='900 48px "Barlow Condensed"'; x.textAlign='center'; x.fillText(txt,64,50); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
    const d=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.7),new THREE.MeshStandardMaterial({map:t,transparent:true})); d.rotation.x=-Math.PI/2; d.position.set(-0.2,1.52,0); g.add(d); }
  return shadowAll(g); }
const convoy=[]; [[35.30,33.20,0xf2f2f2,'UN'],[35.45,33.15,0x56603a,null],[35.60,33.25,0xf2f2f2,'UN'],[35.40,33.27,0x56603a,null],[35.55,33.12,0xf2f2f2,'UN'],[35.68,33.32,0x56603a,null]].forEach(([lo,la,c,tx],i)=>{
  const tr=truck(c,tx); tr.position.copy(proj(lo,la)).add(V(0,2.3,0)); tr.rotation.y=rnd(i)*6; tr.scale.setScalar(0.9); mapG.add(tr); convoy.push(tr); });

/* ---------- studio (violet gradient + neon grid) ---------- */
const STU=V(0,0,800);
const stu=new THREE.Group(); scene.add(stu);
const stuBg=new THREE.Mesh(new THREE.SphereGeometry(170,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(0x07061a)},b:{value:new THREE.Color(0x3a1650)}},
  vertexShader:`varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`uniform vec3 a,b; varying vec3 vp; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(-0.15,0.6,vp.y)),1.0); }`})); stu.add(stuBg);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(400,400),PM(0x0c0a18,{r:0.35,m:0.2,cc:0.4})); floor.rotation.x=-Math.PI/2; floor.position.copy(STU); floor.receiveShadow=true; stu.add(floor);
const grid=new THREE.GridHelper(400,100,0x3BD5FF,0x3BD5FF); grid.material.color.multiplyScalar(1.4); grid.material.transparent=true; grid.material.opacity=0.4; grid.material.toneMapped=false; grid.position.copy(STU).add(V(0,0.02,0)); stu.add(grid);
const stuLight=new THREE.SpotLight(0xfff1dd,0,140,0.55,0.5,1.2); stuLight.castShadow=true; stuLight.shadow.mapSize.set(2048,2048); scene.add(stuLight); scene.add(stuLight.target);
const rim=new THREE.PointLight(0xd06bff,0,90,1.4); scene.add(rim);
const ped=(r=4,h=1.6,col=0x3D8BFF)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.05,h,48),PM(0x161428,{r:0.3,m:0.4,cc:0.6})); const e=new THREE.Mesh(new THREE.TorusGeometry(r*1.02,0.07,8,64),glowM(col,2.6)); e.rotation.x=Math.PI/2; e.position.y=h/2; m.add(e); m.userData.edge=e; return m; };
const bustM=PM(0x1c2233,{r:0.35,m:0.2,cc:0.9});
function bust(mat=bustM){ const g=new THREE.Group(); const head=new THREE.Mesh(new THREE.SphereGeometry(1.15,40,28),mat); head.scale.set(0.9,1.1,0.95); head.position.y=4.3; g.add(head);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.6,0.9,20),mat); neck.position.y=3.1; g.add(neck);
  const pts=[]; for(let i=0;i<=16;i++){ const k=i/16; pts.push(new THREE.Vector2(0.6+2.0*Math.sin(k*Math.PI/2)**0.6,2.8-k*2.4)); } pts.push(new THREE.Vector2(0.001,0.4));
  const sh=new THREE.Mesh(new THREE.LatheGeometry(pts,40),mat); sh.scale.z=0.55; g.add(sh); return shadowAll(g); }
function flagTex2(kind){ const c=document.createElement('canvas'); c.width=300; c.height=200; const g=c.getContext('2d');
  if(kind==='lb'){ g.fillStyle='#ed1c24'; g.fillRect(0,0,300,50); g.fillRect(0,150,300,50); g.fillStyle='#fff'; g.fillRect(0,50,300,100); g.fillStyle='#00a651';
    for(let k=0;k<4;k++){ const w=70-k*14, y=138-k*20; g.beginPath(); g.moveTo(150-w/2,y); g.lineTo(150,y-30); g.lineTo(150+w/2,y); g.closePath(); g.fill(); } g.fillRect(145,136,10,10); }
  else if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#fff':'#b22234'; g.fillRect(0,i*200/13,300,200/13+1); } g.fillStyle='#3c3b6e'; g.fillRect(0,0,120,108); g.fillStyle='#fff'; for(let i=0;i<5;i++) for(let j=0;j<6;j++){ g.beginPath(); g.arc(12+j*19,12+i*20,3,0,7); g.fill(); } }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function poleFlag(kind,h=9){ const g=new THREE.Group(); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.1,h,10),PM(0xd8dde2,{r:0.25,m:0.9})); pole.position.y=h/2; g.add(pole);
  const geo=new THREE.PlaneGeometry(3.3,2.2,24,8); const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:flagTex2(kind),side:THREE.DoubleSide,roughness:0.7})); f.position.set(1.7,h-1.2,0); g.add(f); g.userData={f,base:geo.attributes.position.array.slice()}; return shadowAll(g); }
function wave(pf,t){ const a=pf.userData.f.geometry.attributes.position.array, b=pf.userData.base; for(let i=0;i<a.length;i+=3){ const x=b[i]+1.65; a[i+2]=Math.sin(x*1.8-t*4)*0.18*x/3.3; } pf.userData.f.geometry.attributes.position.needsUpdate=true; pf.userData.f.geometry.computeVertexNormals(); }
function frameRect(w,h,th=0.12,col=0x3D8BFF){ const g=new THREE.Group(); const m=glowM(col,2.4); for(const [x,y,ww,hh] of [[0,h/2,w,th],[0,-h/2,w,th],[w/2,0,th,h],[-w/2,0,th,h]]){ const bb=new THREE.Mesh(new THREE.BoxGeometry(ww,hh,th),m); bb.position.set(x,y,0); g.add(bb); } return g; }
function stamp(txt,col='#e0262b',w=900,h=260){ const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.strokeStyle=col; g.lineWidth=18; g.strokeRect(14,14,w-28,h-28); g.fillStyle=col; g.font='900 170px "Barlow Condensed"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,w/2,h/2+8);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w/h*1.6,1.6),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false})); }

// A) dossier: silhouette + CONFIRMADO stamp
const CONF=STU.clone().add(V(-70,0,0)); const confG=new THREE.Group(); confG.position.copy(CONF); stu.add(confG);
{ const panel=rbox(9,12,0.6,0.3,PM(0x1a1830,{r:0.4,cc:0.6})); panel.position.set(0,7,-1.5); confG.add(panel);
  const frame=frameRect(8.2,11.2); frame.position.set(0,7,-1.1); confG.add(frame);
  const bs=bust(PM(0x0b0d16,{r:0.3,cc:1})); bs.position.set(0,2.4,-0.4); bs.scale.setScalar(1.15); confG.add(bs);
  confG.add(at(ped(5.5,1.0),V(0,0.5,1.5)));
  const st=stamp('CONFIRMADO'); st.position.set(0,5.2,0.9); st.rotation.z=-0.18; confG.add(st); confG.userData.st=st; }
// B) chain of command pyramid + rearmament gears
const JEFE=STU.clone().add(V(-35,0,0)); const jefeG=new THREE.Group(); jefeG.position.copy(JEFE); stu.add(jefeG);
const tiers=[]; { const tierM=PM(0x232a44,{r:0.35,cc:0.7}); const rows=[[5,0],[3,1],[1,2]];
  for(const [n,lv] of rows) for(let i=0;i<n;i++){ const b=rbox(3.2,2.2,3.2,0.3,lv===2?PM(0x8a1a22,{r:0.3,cc:0.9,emissive:0x5a0a10,ei:0.7}):tierM); b.position.set((i-(n-1)/2)*4.0,1.1+lv*2.6,0); b.castShadow=true; jefeG.add(b); tiers.push(b);
    const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.25,2.25,3.25)),new THREE.LineBasicMaterial({color:lv===2?0xff4a3a:0x3D8BFF,toneMapped:false})); e.position.copy(b.position); jefeG.add(e); }
  const crown=bust(PM(0x0b0d16,{r:0.3,cc:1})); crown.scale.setScalar(0.55); crown.position.set(0,7.4,0); jefeG.add(crown); jefeG.userData.crown=crown; }
function gear(R,n,depth,mat){ const s=new THREE.Shape(); const r1=R, r2=R*0.84; for(let i=0;i<n*4;i++){ const a=i/(n*4)*Math.PI*2; const r=(i%4<2)?r1:r2; const x=Math.cos(a)*r, y=Math.sin(a)*r; i?s.lineTo(x,y):s.moveTo(x,y); } s.closePath();
  const h=new THREE.Path(); h.absarc(0,0,R*0.25,0,Math.PI*2,true); s.holes.push(h);
  const g=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:0.15,bevelSize:0.12,bevelSegments:3,curveSegments:24}),mat); g.geometry.center(); g.castShadow=true; return g; }
const GEAR=JEFE.clone().add(V(0,0,-30)); const gearG=new THREE.Group(); gearG.position.copy(GEAR); stu.add(gearG);
const G1=gear(4.2,14,1.0,PM(0xb08a3a,{r:0.3,m:0.9})); G1.position.set(-2.6,6.5,0); gearG.add(G1);
const G2=gear(2.8,10,1.0,PM(0x9aa3ad,{r:0.3,m:0.9})); G2.position.set(3.75,8.6,0); gearG.add(G2);
const G3=gear(2.2,8,1.0,PM(0x8a1a22,{r:0.35,m:0.6})); G3.position.set(3.6,3.4,0.2); gearG.add(G3);
// crates + rockets
const crateM=PM(0x4d5a32,{r:0.75,noise:97,rep:2});
function crateTex(){ const c=document.createElement('canvas'); c.width=512; c.height=256; const g=c.getContext('2d'); g.fillStyle='#4d5a32'; g.fillRect(0,0,512,256); g.strokeStyle='#3a4426'; g.lineWidth=10; g.strokeRect(10,10,492,236);
  g.fillStyle='#e8e0c0'; g.font='800 70px "IBM Plex Mono"'; g.fillText('▲ 122MM',40,110); g.font='600 40px "IBM Plex Mono"'; g.fillText('LOT 07-26  ·  ×4',40,180); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const CT=crateTex();
function rocket(){ const g=new THREE.Group(); const pts=[]; const L=4.2; for(let i=0;i<=20;i++){ const k=i/20; const r=k>0.85?0.22*Math.sqrt((1-k)/0.15):0.22; pts.push(new THREE.Vector2(Math.max(0.001,r),k*L-L/2)); }
  const b=new THREE.Mesh(new THREE.LatheGeometry(pts,20),PM(0x6b7350,{r:0.5,m:0.3})); b.rotation.z=-Math.PI/2; g.add(b);
  for(let i=0;i<4;i++){ const f=rbox(0.6,0.03,0.4,0.01,PM(0x3a3f30,{r:0.5})); const p=new THREE.Group(); p.rotation.x=i*Math.PI/2; f.position.set(0,0,0.3); p.add(f); p.position.x=-L/2+0.3; g.add(p); }
  const band=new THREE.Mesh(new THREE.TorusGeometry(0.225,0.02,6,20),PM(0xd8b030,{r:0.4})); band.rotation.y=Math.PI/2; band.position.x=L/2-1.0; g.add(band); return shadowAll(g); }
function crate(){ const g=new THREE.Group(); const b=rbox(4,1.8,2.4,0.12,crateM); b.position.y=0.9; g.add(b);
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.5),new THREE.MeshStandardMaterial({map:CT,roughness:0.8})); lab.position.set(0,0.9,1.215); g.add(lab);
  for(const x of [-1.6,1.6]){ const s=rbox(0.18,1.84,2.44,0.04,PM(0x3a4426,{r:0.7})); s.position.set(x,0.9,0); g.add(s); } return shadowAll(g); }
const rise=[]; for(let i=0;i<6;i++){ const c=crate(); c.position.set(-7+(i%3)*4.4,0,6+Math.floor(i/3)*3); gearG.add(c); rise.push(c); }
// C) three predecessors
const TRES=STU.clone(); const tresG=new THREE.Group(); tresG.position.copy(TRES); stu.add(tresG);
const busts=[], xs=[], peds=[]; for(let i=0;i<3;i++){ const pd=ped(2.6,1.4); pd.position.set((i-1)*8,0.7,0); tresG.add(pd); peds.push(pd);
  const b=bust(PM(i<2?0x2a2e3a:0x1c2233,{r:0.35,cc:0.9})); b.position.set((i-1)*8,1.4,0); tresG.add(b); busts.push(b);
  const x=new THREE.Group(); for(const s of [-1,1]){ const bar=rbox(0.55,6.5,0.4,0.15,glowM(0xff3a2a,2.2)); bar.rotation.z=s*0.75; x.add(bar); } x.position.set((i-1)*8,4.4,1.6); x.userData.s=0.62; tresG.add(x); xs.push(x); }
// D) government of Lebanon (facade) + crates to hand over
const GOB=STU.clone().add(V(35,0,0)); const gobG=new THREE.Group(); gobG.position.copy(GOB); stu.add(gobG);
{ const stoneM=PM(0xe6dcc6,{r:0.6,noise:99,rep:2}), stoneD=PM(0xcfc3a8,{r:0.6});
  for(let i=0;i<3;i++){ const st=rbox(16-i*0.8,0.5,6-i*0.8,0.08,stoneD); st.position.set(0,0.25+i*0.5,-6+i*0.4); gobG.add(st); }
  const base=rbox(14,0.6,4.4,0.1,stoneM); base.position.set(0,1.8,-5.4); gobG.add(base);
  for(let i=0;i<6;i++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.5,6,24),stoneM); c.position.set(-6+i*2.4,5.1,-4.0); gobG.add(c); const cap=rbox(1.2,0.35,1.2,0.05,stoneD); cap.position.set(-6+i*2.4,8.2,-4.0); gobG.add(cap); }
  const ent=rbox(15,1.0,4.8,0.1,stoneM); ent.position.set(0,8.9,-5.0); gobG.add(ent);
  const ps=new THREE.Shape(); ps.moveTo(-7.6,0); ps.lineTo(7.6,0); ps.lineTo(0,2.6); ps.closePath(); const ped2=new THREE.Mesh(new THREE.ExtrudeGeometry(ps,{depth:4.2,bevelEnabled:true,bevelThickness:0.1,bevelSize:0.1,bevelSegments:2}),stoneM); ped2.position.set(0,9.4,-7.1); gobG.add(ped2);
  const wall=rbox(13,6,0.4,0.1,PM(0xb8a888,{r:0.7})); wall.position.set(0,5.1,-7.0); gobG.add(wall);
  const door=rbox(2.4,4,0.2,0.05,PM(0x5a3a22,{r:0.5,cc:0.5})); door.position.set(0,4.1,-6.75); gobG.add(door);
  const fl=poleFlag('lb',13); fl.position.set(-1.7,9.9,-5.4); gobG.add(fl); gobG.userData.fl=fl;
  const fu=poleFlag('us',8); fu.position.set(10.5,0,-2); gobG.add(fu); gobG.userData.fu=fu;
  shadowAll(gobG); }
const gobCr=[]; for(let i=0;i<3;i++){ const c=crate(); c.position.set(-3.6+i*4.4,0,5.5); c.rotation.y=(rnd(i)-0.5)*0.2; gobG.add(c); gobCr.push(c); const r=rocket(); r.position.set(0,2.05,0); c.add(r); }
const arrow=new THREE.Group(); { const sh=new THREE.Shape(); sh.moveTo(-2.4,-0.35); sh.lineTo(1.0,-0.35); sh.lineTo(1.0,-0.9); sh.lineTo(2.4,0); sh.lineTo(1.0,0.9); sh.lineTo(1.0,0.35); sh.lineTo(-2.4,0.35); sh.closePath();
  const a=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:0.3,bevelEnabled:true,bevelThickness:0.08,bevelSize:0.06,bevelSegments:2}),glowM(0x3BD5FF,2.2)); a.rotation.y=Math.PI/2; arrow.add(a); } arrow.position.set(0,3.2,1.8); gobG.add(arrow);
// E) UN Resolution 1701: blue globe + document
const CERO=STU.clone().add(V(70,0,0)); const ceroG=new THREE.Group(); ceroG.position.copy(CERO); stu.add(ceroG);
ceroG.add(at(ped(5.2,1.4),V(0,0.7,0)));
const globe=new THREE.Group(); { const s=new THREE.Mesh(new THREE.SphereGeometry(3.2,64,40),PM(0x2a6fd0,{r:0.25,cc:1,emissive:0x0a2a66,ei:0.5})); globe.add(s);
  const lm=glowM(0xdff4ff,1.6); for(let i=-2;i<=2;i++){ const r=3.22*Math.cos(i*0.5); const t=new THREE.Mesh(new THREE.TorusGeometry(r,0.04,6,64),lm); t.rotation.x=Math.PI/2; t.position.y=3.22*Math.sin(i*0.5); globe.add(t); }
  for(let i=0;i<6;i++){ const t=new THREE.Mesh(new THREE.TorusGeometry(3.22,0.04,6,64),lm); t.rotation.y=i/6*Math.PI; globe.add(t); }
  for(const s2 of [-1,1]){ const pts=[]; for(let k=0;k<=20;k++){ const a=-Math.PI*0.45+k/20*Math.PI*0.8; pts.push(V(s2*Math.cos(a)*4.4,Math.sin(a)*4.4,0)); } const br=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,0.16,8),PM(0xe8f0ff,{r:0.3,m:0.6})); globe.add(br);
    for(let k=1;k<10;k++){ const a=-Math.PI*0.45+k/10*Math.PI*0.8; const lf=new THREE.Mesh(new THREE.SphereGeometry(0.42,12,8),PM(0xe8f0ff,{r:0.3,m:0.6})); lf.scale.set(0.45,1,0.25); lf.position.set(s2*Math.cos(a)*4.4+s2*0.35,Math.sin(a)*4.4,0); lf.rotation.z=a*s2+(s2>0?0.6:-0.6); globe.add(lf); } } }
globe.position.set(0,6.6,0); shadowAll(globe); ceroG.add(globe);
const resDoc=new THREE.Group(); { const c=document.createElement('canvas'); c.width=720; c.height=960; const g=c.getContext('2d'); g.fillStyle='#f6f3ea'; g.fillRect(0,0,720,960);
  g.fillStyle='#1d4fa8'; g.fillRect(0,0,720,90); g.fillStyle='#fff'; g.font='700 44px "IBM Plex Mono"'; g.textAlign='center'; g.fillText('NACIONES UNIDAS',360,60);
  g.fillStyle='#111'; g.font='800 96px "Barlow Condensed"'; g.fillText('RESOLUCIÓN',360,220); g.font='800 210px "Barlow Condensed"'; g.fillText('1701',360,420); g.font='600 38px "IBM Plex Mono"'; g.fillText('11 DE AGOSTO DE 2006',360,500); g.fillText('CONSEJO DE SEGURIDAD',360,550);
  g.textAlign='left'; for(let i=0;i<7;i++){ g.fillStyle='#777'; g.fillRect(70,620+i*42,460+rnd(i+40)*120,14); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const p=new THREE.Mesh(new THREE.BoxGeometry(4.5,6,0.06),[PM(0xf6f3ea),PM(0xf6f3ea),PM(0xf6f3ea),PM(0xf6f3ea),new THREE.MeshStandardMaterial({map:t,roughness:0.85}),PM(0xf6f3ea)]); resDoc.add(p);
  const stand=rbox(5.2,0.3,1.4,0.08,PM(0x2a2a40,{r:0.3,m:0.6})); stand.position.set(0,-3.0,0.3); resDoc.add(stand); }
resDoc.position.set(9,4.6,2); resDoc.rotation.set(-0.15,-0.45,0); shadowAll(resDoc); ceroG.add(resDoc);
const y1701=xtext('1701',2.2,PM(0xe8c15a,{r:0.25,m:0.9,cc:1}),0.8); y1701.position.set(0,12.4,0); y1701.castShadow=true; ceroG.add(y1701);
// F) disarmament: crate stack + prohibition ring, then 2006 -> 2026
const DES=STU.clone().add(V(105,0,0)); const desG=new THREE.Group(); desG.position.copy(DES); stu.add(desG);
{ const pos=[[-4.4,0,0],[0,0,0],[4.4,0,0],[-2.2,1.8,0],[2.2,1.8,0],[0,3.6,0],[-4.4,0,3],[0,0,3],[4.4,0,3]]; pos.forEach(([x,y,z],i)=>{ const c=crate(); c.position.set(x,y,z); c.rotation.y=(rnd(i+70)-0.5)*0.12; desG.add(c); if(i===5){ const r=rocket(); r.position.set(0,2.05,0); c.add(r); } });
  for(let i=0;i<3;i++){ const r=rocket(); r.position.set(-5+i*5,0.25,6.2); r.rotation.y=0.2*(i-1); desG.add(r); } }
const ban=new THREE.Group(); { const m=glowM(0xff3a2a,2.0,{transparent:true}); const ring=new THREE.Mesh(new THREE.TorusGeometry(7.5,0.55,16,80),m); ban.add(ring); const bar=rbox(14.5,1.0,0.8,0.3,m); bar.rotation.z=-Math.PI/4; ban.add(bar); ban.userData.m=m; }
ban.position.set(0,3.6,5.5); ban.scale.setScalar(0.62); desG.add(ban);
const calG=new THREE.Group(); { const pnl=rbox(9,5,0.8,0.4,PM(0x1a1830,{r:0.35,cc:0.6})); calG.add(pnl); const e=frameRect(8.4,4.4); e.position.z=0.45; calG.add(e);
  const t06=xtext('2006',2.4,PM(0xffffff,{r:0.3}),0.5); t06.position.z=0.6; calG.add(t06); const t26=xtext('2026',2.4,PM(0xe8c15a,{r:0.25,m:0.9,cc:1}),0.5); t26.position.z=0.6; calG.add(t26); calG.userData={t06,t26}; }
calG.position.set(0,9.8,-3.5); shadowAll(calG); desG.add(calG);

/* ---------- labels ---------- */
const LB={
  hook:  label('JEFE MILITAR DE HEZBOLÁ',{size:100,sub:'MUERTO EN UN ATAQUE ISRAELÍ'}),
  conf:  label('HEZBOLÁ LO CONFIRMA',{size:110,sub:'SU JEFE MILITAR HA MUERTO'}),
  name:  label('MOHAMMED ALI SHARAF',{size:100,sub:'ALIAS «ABU ISSA»'}),
  map:   label('DOHA AL-HOSS',{size:130,sub:'MONTE LÍBANO · AL SUR DE BEIRUT'}),
  near:  label('EL MÁS CERCANO A BEIRUT',{size:100,sub:'DESDE EL ALTO EL FUEGO DE JUNIO'}),
  jefe:  label('JEFE DEL ESTADO MAYOR',{size:105,sub:'DESDE NOVIEMBRE DE 2025 · SEGÚN ISRAEL'}),
  motor: label('EL MOTOR DEL REARME',{size:110,sub:'SEGÚN ISRAEL'}),
  tres:  label('EL TERCERO',{size:140,sub:'DESDE OCTUBRE DE 2023 · SEGÚN ISRAEL'}),
  gob:   label('GOBIERNO LIBANÉS',{size:120,sub:'CON EL RESPALDO DE EE. UU.'}),
  armas: label('ENTREGAR LAS ARMAS',{size:115,sub:'LA PRESIÓN SOBRE HEZBOLÁ'}),
  cero:  label('TRATADO CERO',{size:140,sub:'LO QUE DIJO LA ONU EN 2006'}),
  res:   label('RESOLUCIÓN 1701',{size:120,sub:'CONSEJO DE SEGURIDAD · 11-08-2006'}),
  guerra:label('FIN DE LA GUERRA',{size:125,sub:'ISRAEL – HEZBOLÁ · 2006 · 34 DÍAS'}),
  zona:  label('AL SUR DEL LITANI',{size:120,sub:'SOLO EJÉRCITO LIBANÉS Y CASCOS AZULES'}),
  des:   label('DESARMAR',{size:150,sub:'A TODOS LOS GRUPOS ARMADOS'}),
  veinte:label('20 AÑOS DESPUÉS',{size:120,sub:'HEZBOLÁ SIGUE ARMADO'}),
};
