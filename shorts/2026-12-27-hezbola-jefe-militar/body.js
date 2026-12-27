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

/* ---------- realistic sets (newsroom, bunker, tunnel, Grand Serail street, UN chamber) ---------- */
const STU=V(0,0,800);
const stu=new THREE.Group(); scene.add(stu);
const stuLight=new THREE.SpotLight(0xfff1dd,0,140,0.6,0.55,1.2); stuLight.castShadow=true; stuLight.shadow.mapSize.set(2048,2048); stuLight.shadow.bias=-0.0004; scene.add(stuLight); scene.add(stuLight.target);
const rim=new THREE.PointLight(0xffb070,0,60,1.5); rim.castShadow=false; scene.add(rim);
const concM=PM(0x8f8a82,{r:0.92,noise:101,rep:3,bump:0.8}), plasterM=PM(0xd9cfbf,{r:0.85,noise:102,rep:2,bump:0.3}), woodM=PM(0x6a4426,{r:0.5,cc:0.35,noise:103,rep:2,bump:0.2}),
      metalM=PM(0x5a6068,{r:0.4,m:0.8,noise:104,rep:2}), tileM=PM(0x6f6a60,{r:0.7,noise:105,rep:6,bump:0.5}), darkM=PM(0x1c1e22,{r:0.45,m:0.2}), paperM=PM(0xf2eee4,{r:0.9});
const canvasTex=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
const texPlane=(tex,w,h,emi=false)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),emi?new THREE.MeshBasicMaterial({map:tex,toneMapped:true}):new THREE.MeshStandardMaterial({map:tex,roughness:0.8}));
function room(c,w,d,h,wallM,floorM,ceilM=null){ const g=new THREE.Group(); g.position.copy(c);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),floorM); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; g.add(fl);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wallM); back.position.set(0,h/2,-d/2); back.receiveShadow=true; g.add(back);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(d,h),wallM); sw.rotation.y=-s*Math.PI/2; sw.position.set(s*w/2,h/2,0); sw.receiveShadow=true; g.add(sw); }
  if(ceilM){ const ce=new THREE.Mesh(new THREE.PlaneGeometry(w,d),ceilM); ce.rotation.x=Math.PI/2; ce.position.y=h; g.add(ce); }
  stu.add(g); return g; }
function lamp(len=2.5){ const g=new THREE.Group(); const cord=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,len,6),darkM); cord.position.y=-len/2; g.add(cord);
  const pts=[]; for(let i=0;i<=10;i++){ const k=i/10; pts.push(new THREE.Vector2(0.15+k*0.75,-k*0.5)); } const sh=new THREE.Mesh(new THREE.LatheGeometry(pts,24),PM(0x2a3a30,{r:0.5,m:0.6,side:THREE.DoubleSide})); sh.position.y=-len; g.add(sh);
  const b=new THREE.Mesh(new THREE.SphereGeometry(0.2,14,10),glowM(0xffd9a0,3.2)); b.position.y=-len-0.3; g.add(b); return g; }
function person(col=0x2a2f38,h=1){ const g=new THREE.Group(); const m=PM(col,{r:0.7}); const sk=PM(0x8a6a52,{r:0.6});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.32,0.9,6,12),m); body.position.y=1.25; g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.22,16,12),sk); head.position.y=2.05; g.add(head);
  for(const s of [-1,1]){ const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.75,4,8),PM(0x22242a,{r:0.7})); leg.position.set(s*0.14,0.45,0); g.add(leg); const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.09,0.7,4,8),m); arm.position.set(s*0.42,1.3,0); arm.rotation.z=s*0.12; g.add(arm); }
  g.scale.setScalar(h); return shadowAll(g); }
function chair(){ const g=new THREE.Group(); const s=rbox(1.1,0.12,1.1,0.04,darkM); s.position.y=1.0; g.add(s); const b=rbox(1.1,1.1,0.1,0.04,darkM); b.position.set(0,1.6,-0.5); g.add(b);
  for(const [x,z] of [[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,1,6),metalM); l.position.set(x,0.5,z); g.add(l); } return shadowAll(g); }
const silPhoto=(n,cross=false)=>canvasTex(300,380,(g,w,h)=>{ g.fillStyle='#f4f1ea'; g.fillRect(0,0,w,h); g.fillStyle='#b9b6b0'; g.fillRect(16,16,w-32,h-90);
  g.fillStyle='#3a3d44'; g.beginPath(); g.ellipse(w/2,130,52,64,0,0,7); g.fill(); g.beginPath(); g.ellipse(w/2,300,110,96,0,Math.PI,0); g.fill();
  g.fillStyle='#222'; g.font='700 34px "IBM Plex Mono"'; g.textAlign='center'; g.fillText(n,w/2,h-30);
  if(cross){ g.strokeStyle='#d0201a'; g.lineWidth=16; g.lineCap='round'; g.beginPath(); g.moveTo(40,40); g.lineTo(w-40,h-100); g.moveTo(w-40,40); g.lineTo(40,h-100); g.stroke(); } });
function stamp(txt,col='#e0262b',w=900,h=260){ const t=canvasTex(w,h,(g)=>{ g.strokeStyle=col; g.lineWidth=18; g.strokeRect(14,14,w-28,h-28); g.fillStyle=col; g.font='900 170px "Barlow Condensed"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,w/2,h/2+8); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w/h*1.6,1.6),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:0.9,depthWrite:false})); }
function flagTex2(kind){ return canvasTex(300,200,(g)=>{
  if(kind==='lb'){ g.fillStyle='#ed1c24'; g.fillRect(0,0,300,50); g.fillRect(0,150,300,50); g.fillStyle='#fff'; g.fillRect(0,50,300,100); g.fillStyle='#00a651';
    for(let k=0;k<4;k++){ const w=70-k*14, y=138-k*20; g.beginPath(); g.moveTo(150-w/2,y); g.lineTo(150,y-30); g.lineTo(150+w/2,y); g.closePath(); g.fill(); } g.fillRect(145,136,10,10); } }); }
function poleFlag(kind,h=9){ const g=new THREE.Group(); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.1,h,10),PM(0xd8dde2,{r:0.25,m:0.9})); pole.position.y=h/2; g.add(pole);
  const geo=new THREE.PlaneGeometry(3.3,2.2,24,8); const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:flagTex2(kind),side:THREE.DoubleSide,roughness:0.7})); f.position.set(1.7,h-1.2,0); g.add(f); g.userData={f,base:geo.attributes.position.array.slice()}; return shadowAll(g); }
function wave(pf,t){ const a=pf.userData.f.geometry.attributes.position.array, b=pf.userData.base; for(let i=0;i<a.length;i+=3){ const x=b[i]+1.65; a[i+2]=Math.sin(x*1.8-t*4)*0.18*x/3.3; } pf.userData.f.geometry.attributes.position.needsUpdate=true; pf.userData.f.geometry.computeVertexNormals(); }
// crates + rockets
const crateM=PM(0x4d5a32,{r:0.75,noise:97,rep:2,bump:0.3});
const CT=canvasTex(512,256,(g)=>{ g.fillStyle='#4d5a32'; g.fillRect(0,0,512,256); g.strokeStyle='#3a4426'; g.lineWidth=10; g.strokeRect(10,10,492,236); for(let i=0;i<300;i++){ g.fillStyle=`rgba(30,30,20,${rnd(i)*0.15})`; g.fillRect(rnd(i+1)*512,rnd(i+2)*256,4,4); }
  g.fillStyle='#e8e0c0'; g.font='800 70px "IBM Plex Mono"'; g.fillText('▲ 122MM',40,110); g.font='600 40px "IBM Plex Mono"'; g.fillText('LOT 07-26  ·  ×4',40,180); });
function rocket(){ const g=new THREE.Group(); const pts=[]; const L=4.2; for(let i=0;i<=20;i++){ const k=i/20; const r=k>0.85?0.22*Math.sqrt((1-k)/0.15):0.22; pts.push(new THREE.Vector2(Math.max(0.001,r),k*L-L/2)); }
  const b=new THREE.Mesh(new THREE.LatheGeometry(pts,20),PM(0x6b7350,{r:0.5,m:0.3,noise:98,rep:2})); b.rotation.z=-Math.PI/2; g.add(b);
  for(let i=0;i<4;i++){ const f=rbox(0.6,0.03,0.4,0.01,PM(0x3a3f30,{r:0.5})); const p=new THREE.Group(); p.rotation.x=i*Math.PI/2; f.position.set(0,0,0.3); p.add(f); p.position.x=-L/2+0.3; g.add(p); }
  const band=new THREE.Mesh(new THREE.TorusGeometry(0.225,0.02,6,20),PM(0xd8b030,{r:0.4})); band.rotation.y=Math.PI/2; band.position.x=L/2-1.0; g.add(band); return shadowAll(g); }
function crate(){ const g=new THREE.Group(); const b=rbox(4,1.8,2.4,0.12,crateM); b.position.y=0.9; g.add(b);
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.5),new THREE.MeshStandardMaterial({map:CT,roughness:0.8})); lab.position.set(0,0.9,1.215); g.add(lab);
  for(const x of [-1.6,1.6]){ const s=rbox(0.18,1.84,2.44,0.04,PM(0x3a4426,{r:0.7})); s.position.set(x,0.9,0); g.add(s); } return shadowAll(g); }
const mapTex=canvasTex(1200,900,(g,w,h)=>{ g.fillStyle='#cfe0e6'; g.fillRect(0,0,w,h); const P=(lo,la)=>[(lo-33.4)/4.6*w,(35.2-la)/3.6*h];
  const cols={Lebanon:'#f3ead2',Israel:'#d9d2bf',Syria:'#e2d6b8',Palestine:'#ddd4c0',Jordan:'#e6dcc4','Northern Cyprus':'#e6dcc4',Cyprus:'#e6dcc4',Egypt:'#e6dcc4',Turkey:'#e6dcc4'};
  for(const [n,rings] of Object.entries(GEO)){ for(const r of rings){ g.beginPath(); r.forEach(([lo,la],i)=>{ const [x,y]=P(lo,la); i?g.lineTo(x,y):g.moveTo(x,y); }); g.closePath(); g.fillStyle=cols[n]||'#e6dcc4'; g.fill(); g.strokeStyle='#6a5a40'; g.lineWidth=3; g.stroke(); } }
  g.strokeStyle='rgba(60,80,100,0.25)'; g.lineWidth=1; for(let i=0;i<12;i++){ g.beginPath(); g.moveTo(i*w/12,0); g.lineTo(i*w/12,h); g.stroke(); g.beginPath(); g.moveTo(0,i*h/9); g.lineTo(w,i*h/9); g.stroke(); }
  g.fillStyle='#3a3020'; g.font='700 30px "IBM Plex Mono"'; const [bx,by]=P(35.5,33.89); g.fillText('BEIRUT',bx-150,by); g.beginPath(); g.arc(bx,by,8,0,7); g.fill();
  g.strokeStyle='#c8201a'; g.lineWidth=5; g.setLineDash([14,10]); g.beginPath(); const lit=[[36.17,33.97],[35.86,33.64],[35.62,33.39],[35.24,33.34]]; lit.forEach(([lo,la],i)=>{ const [x,y]=P(lo,la); i?g.lineTo(x,y):g.moveTo(x,y); }); g.stroke(); g.setLineDash([]);
  for(let i=0;i<14;i++){ const [x,y]=P(35.2+rnd(i)*1.0,33.1+rnd(i+5)*0.9); g.fillStyle='#d0201a'; g.beginPath(); g.arc(x,y,7,0,7); g.fill(); } });

// A) newsroom desk (conf): dossier with photo + CONFIRMADO stamp, laptop with breaking news, Beirut window
const CONF=STU.clone().add(V(-120,0,0)); const confG=room(CONF,26,18,9,plasterM,tileM,plasterM);
{ const skyline=canvasTex(1400,700,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#2d2a5e'); gr.addColorStop(0.55,'#e67a4e'); gr.addColorStop(1,'#f7c07a'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle='#24233a'; for(let i=0;i<70;i++){ const bw=20+rnd(i)*60, bh=60+rnd(i+3)*260, x=rnd(i+7)*w; g.fillRect(x,h-bh,bw,bh); g.fillStyle='rgba(255,210,140,0.8)'; for(let k=0;k<8;k++) if(rnd(i*9+k)<0.4) g.fillRect(x+4+rnd(k+i)*(bw-10),h-bh+10+rnd(k*3+i)*(bh-20),4,6); g.fillStyle='#24233a'; }
    g.fillStyle='#1f4f6a'; g.fillRect(0,h-40,w*0.35,40); });
  const win=texPlane(skyline,14,6.4,true); win.position.set(0,5.2,-8.95); confG.add(win);
  for(const [x,y,ww,hh] of [[0,8.45,14.6,0.3],[0,1.95,14.6,0.3],[-7.15,5.2,0.3,6.8],[7.15,5.2,0.3,6.8],[0,5.2,0.18,6.4],[-3.5,5.2,0.12,6.4],[3.5,5.2,0.12,6.4]]){ const f=rbox(ww,hh,0.3,0.05,PM(0xe8e4dc,{r:0.5})); f.position.set(x,y,-8.8); confG.add(f); }
  const desk=rbox(12,0.35,5.5,0.08,woodM); desk.position.set(0,3.0,0); confG.add(desk);
  for(const [x,z] of [[-5.6,-2.4],[5.6,-2.4],[-5.6,2.4],[5.6,2.4]]){ const l=rbox(0.3,3,0.3,0.05,metalM); l.position.set(x,1.5,z); confG.add(l); }
  const folder=rbox(5.2,0.06,3.6,0.03,PM(0xd8b87a,{r:0.8,noise:106,rep:2})); folder.position.set(-0.6,3.21,0.6); folder.rotation.y=0.08; confG.add(folder);
  const ph=texPlane(silPhoto('ARCHIVO'),1.7,2.15); ph.rotation.x=-Math.PI/2; ph.rotation.z=0.1; ph.position.set(-1.7,3.25,0.4); confG.add(ph);
  const doc=texPlane(canvasTex(600,800,(g,w,h)=>{ g.fillStyle='#f5f2ea'; g.fillRect(0,0,w,h); g.fillStyle='#111'; g.font='800 54px "Barlow Condensed"'; g.fillText('PERFIL · «ABU ISSA»',40,90); g.font='600 28px "IBM Plex Mono"'; ['Cargo: jefe militar','Organización: Hezbolá','Estado: —'].forEach((s,i)=>g.fillText(s,40,170+i*50)); for(let i=0;i<9;i++){ g.fillStyle='#888'; g.fillRect(40,360+i*42,380+rnd(i+20)*120,12); } }),2.4,3.2);
  doc.rotation.x=-Math.PI/2; doc.rotation.z=-0.05; doc.position.set(0.9,3.25,0.7); confG.add(doc);
  const st=stamp('CONFIRMADO'); st.scale.setScalar(0.55); st.rotation.x=-Math.PI/2; st.rotation.z=0.2; st.position.set(-0.4,3.3,0.8); confG.add(st); confG.userData.st=st;
  // laptop
  const base=rbox(3.2,0.12,2.2,0.05,PM(0x9aa0a8,{r:0.3,m:0.8})); base.position.set(3.6,3.24,-0.9); base.rotation.y=-0.35; confG.add(base);
  const news=canvasTex(800,500,(g,w,h)=>{ g.fillStyle='#0d1a2a'; g.fillRect(0,0,w,h); g.fillStyle='#2a3d55'; g.fillRect(30,40,w-60,260); g.fillStyle='#c8201a'; g.fillRect(0,330,w,70); g.fillStyle='#fff'; g.font='800 46px "Barlow Condensed"'; g.fillText('ÚLTIMA HORA',24,382); g.fillStyle='#fff'; g.fillRect(0,400,w,80); g.fillStyle='#111'; g.font='700 34px "Barlow Condensed"'; g.fillText('HEZBOLÁ CONFIRMA LA MUERTE DE SU JEFE MILITAR',24,452); });
  const scr=new THREE.Group(); const lid=rbox(3.2,2.1,0.1,0.05,PM(0x9aa0a8,{r:0.3,m:0.8})); lid.position.y=1.05; scr.add(lid); const sc=texPlane(news,2.95,1.85,true); sc.position.set(0,1.05,0.06); scr.add(sc); scr.position.set(3.95,3.3,-1.85); scr.rotation.set(-0.15,-0.35,0); confG.add(scr);
  const mug=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.28,0.75,24),PM(0xf2f2f2,{r:0.3,cc:0.6})); mug.position.set(-4.2,3.55,-1.0); confG.add(mug); const hd=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.05,8,16),PM(0xf2f2f2,{r:0.3})); hd.position.set(-3.85,3.55,-1.0); confG.add(hd);
  for(let i=0;i<4;i++){ const p=texPlane(canvasTex(200,260,(g)=>{ g.fillStyle='#f6f3ea'; g.fillRect(0,0,200,260); for(let k=0;k<9;k++){ g.fillStyle='#999'; g.fillRect(16,20+k*24,120+rnd(k+i)*50,7); } }),1.3,1.7); p.rotation.x=-Math.PI/2; p.rotation.z=rnd(i+50)*1.2-0.6; p.position.set(-4.4+i*0.5+rnd(i)*0.5,3.19+i*0.005,1.2+rnd(i+3)*0.6); confG.add(p); }
  const tv=rbox(7,4,0.3,0.1,darkM); tv.position.set(-12.8,6.0,-2); tv.rotation.y=Math.PI/2; confG.add(tv); const tvs=texPlane(news,6.6,3.6,true); tvs.position.set(-12.62,6.0,-2); tvs.rotation.y=Math.PI/2; confG.add(tvs);
  const lp=lamp(2.2); lp.position.set(0,9,0.5); confG.add(lp); const ch=chair(); ch.position.set(0,0,4.2); ch.rotation.y=Math.PI; confG.add(ch);
  shadowAll(confG); }

// B) command bunker (jefe) with wall map, radios, monitors + intelligence corkboard (tres)
const JEFE=STU.clone().add(V(-40,0,0)); const jefeG=room(JEFE,26,20,8,concM,concM,concM);
{ const mp=texPlane(mapTex,9.6,7.2); mp.position.set(-2,4.4,-9.95); jefeG.add(mp); const fr=rbox(10.1,7.7,0.15,0.05,woodM); fr.position.set(-2,4.4,-10.05); jefeG.add(fr);
  const table=rbox(10,0.3,4.5,0.06,woodM); table.position.set(-1,2.8,-3); jefeG.add(table);
  for(const [x,z] of [[-5.6,-5],[3.6,-5],[-5.6,-1],[3.6,-1]]){ const l=rbox(0.25,2.8,0.25,0.04,woodM); l.position.set(x,1.4,z); jefeG.add(l); }
  const radio=new THREE.Group(); const rb=rbox(2.2,1.2,1.0,0.08,PM(0x4a5236,{r:0.6,noise:107,rep:2})); rb.position.y=0.6; radio.add(rb); for(let i=0;i<4;i++){ const k=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.12,12),darkM); k.rotation.x=Math.PI/2; k.position.set(-0.7+i*0.45,0.5,0.52); radio.add(k); }
  const ant=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,2,6),metalM); ant.position.set(0.9,2.1,0); radio.add(ant); const dial=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.3),glowM(0x7aff9a,1.2)); dial.position.set(-0.2,0.9,0.51); radio.add(dial); radio.position.set(-4.5,2.95,-4); jefeG.add(shadowAll(radio));
  const rad=canvasTex(400,300,(g,w,h)=>{ g.fillStyle='#03140a'; g.fillRect(0,0,w,h); g.strokeStyle='#2aff7a'; g.lineWidth=2; for(let r=30;r<160;r+=35){ g.beginPath(); g.arc(w/2,h/2,r,0,7); g.stroke(); } g.beginPath(); g.moveTo(w/2,0); g.lineTo(w/2,h); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke(); for(let i=0;i<6;i++){ g.fillStyle='#ff5a3a'; g.beginPath(); g.arc(80+rnd(i)*240,60+rnd(i+4)*180,5,0,7); g.fill(); } });
  for(let i=0;i<2;i++){ const mo=rbox(2.6,1.8,0.2,0.06,darkM); mo.position.set(1.2+i*2.8,4.0,-4.8); jefeG.add(mo); const s=texPlane(rad,2.35,1.6,true); s.position.set(1.2+i*2.8,4.0,-4.68); jefeG.add(s); const st2=rbox(0.3,1.0,0.3,0.04,darkM); st2.position.set(1.2+i*2.8,3.0,-4.8); jefeG.add(st2); }
  for(let i=0;i<5;i++){ const p=texPlane(canvasTex(200,260,(g)=>{ g.fillStyle='#efe9dc'; g.fillRect(0,0,200,260); for(let k=0;k<9;k++){ g.fillStyle='#888'; g.fillRect(16,20+k*24,120+rnd(k+i*3)*50,7); } }),1.2,1.6); p.rotation.x=-Math.PI/2; p.rotation.z=rnd(i+60)-0.5; p.position.set(-2.5+i*1.0,2.97,-2.2+rnd(i)*0.6); jefeG.add(p); }
  const phone=rbox(1.0,0.5,0.8,0.1,PM(0x2a2a24,{r:0.5})); phone.position.set(-0.5,3.2,-4.2); jefeG.add(phone);
  for(let i=0;i<3;i++){ const c=chair(); c.position.set(-4+i*3,0,-0.2); c.rotation.y=Math.PI+(rnd(i)-0.5)*0.4; jefeG.add(c); }
  const lp=lamp(1.8); lp.position.set(-1,8,-3); jefeG.add(lp); const lp2=lamp(1.6); lp2.position.set(-2,8,-8); jefeG.add(lp2);
  for(let i=0;i<4;i++){ const cb=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,20,6),darkM); cb.rotation.x=Math.PI/2; cb.position.set(12.9,6.8-i*0.2,0); jefeG.add(cb); }
  for(let i=0;i<6;i++){ const sb=new THREE.Mesh(new THREE.CapsuleGeometry(0.45,1.1,4,10),PM(0xa08a62,{r:0.95,noise:108,rep:2})); sb.rotation.z=Math.PI/2; sb.position.set(-10+(i%3)*1.8,0.45+Math.floor(i/3)*0.85,-9.3); jefeG.add(sb); }
  const off=person(0x3a4030,1.25); off.position.set(-4.5,0,-7.6); off.rotation.y=Math.PI; jefeG.add(off);
  // corkboard on the right wall
  const cork=rbox(0.2,6.0,10,0.05,PM(0xa0784a,{r:0.95,noise:109,rep:4,bump:0.6})); cork.position.set(12.85,4.3,-1); jefeG.add(cork); const cf=rbox(0.25,6.4,10.4,0.05,woodM); cf.position.set(12.95,4.3,-1); jefeG.add(cf);
  jefeG.userData.photos=[]; [[-4.2,5.0,'1',true],[-1,3.4,'2',true],[2.4,5.0,'3',false]].forEach(([z,y,n,c],i)=>{ const p=texPlane(silPhoto(n,c),2.2,2.8); p.rotation.y=-Math.PI/2; p.position.set(12.72,y,z); jefeG.add(p); jefeG.userData.photos.push(p);
    const pin=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),PM(0xd0201a,{r:0.3})); pin.position.set(12.65,y+1.25,z); jefeG.add(pin); });
  const strPts=[[12.66,6.2,-4.2],[12.66,4.6,-1],[12.66,6.2,2.4]].map(a=>V(...a)); for(let i=0;i<2;i++){ const s=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([strPts[i],strPts[i].clone().lerp(strPts[i+1],0.5).add(V(0,-0.4,0)),strPts[i+1]]),20,0.025,6),PM(0xc8201a,{r:0.5})); jefeG.add(s); }
  for(let i=0;i<5;i++){ const n=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.9),PM([0xf7e27a,0xf2f2f2,0x9fd3f7][i%3],{r:0.9})); n.rotation.y=-Math.PI/2; n.position.set(12.72,2.0+rnd(i)*0.3,-5+i*2.2); n.rotation.x=rnd(i+3)*0.2-0.1; jefeG.add(n); }
  const xm=new THREE.Group(); for(const s of [-1,1]){ const b=rbox(0.06,3.0,0.22,0.03,PM(0xd0201a,{r:0.5,emissive:0x400505,ei:0.5})); b.rotation.x=s*0.65; xm.add(b); } xm.position.set(12.6,5.0,2.4); jefeG.add(xm); jefeG.userData.xm=xm;
  shadowAll(jefeG); }
const TRES=JEFE.clone().add(V(12.7,4.3,-1));

// C) tunnel arsenal (motor del rearme, desarme, 20 años)
const TUN=STU.clone().add(V(40,0,0)); const tunG=room(TUN,12,64,7,concM,PM(0x4a4640,{r:0.55,noise:110,rep:8,bump:0.6}),concM);
const tunCr=[], rise=[];
{ for(let i=0;i<10;i++){ const z=26-i*6; const rib=rbox(12,0.8,0.9,0.1,PM(0x7a7670,{r:0.9,noise:111,rep:2})); rib.position.set(0,6.6,z); tunG.add(rib); for(const s of [-1,1]){ const c=rbox(0.8,7,0.9,0.1,PM(0x7a7670,{r:0.9,noise:111,rep:2})); c.position.set(s*5.6,3.5,z); tunG.add(c); }
    const lp=lamp(0.8); lp.position.set(0,6.2,z-3); tunG.add(lp); }
  const cab=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:12},(_,i)=>V(-5.4,6.0-Math.abs(Math.sin(i*1.3))*0.4,30-i*5.5))),80,0.06,6),darkM); tunG.add(cab);
  for(let i=0;i<9;i++){ const pd=new THREE.Mesh(new THREE.CircleGeometry(0.6+rnd(i)*1.2,24),new THREE.MeshPhysicalMaterial({color:0x2a2a2a,roughness:0.05,metalness:0.2,clearcoat:1})); pd.rotation.x=-Math.PI/2; pd.position.set((rnd(i+1)-0.5)*4,0.02,24-i*6); tunG.add(pd); }
  // racks with crates on both sides
  for(const s of [-1,1]) for(let k=0;k<5;k++){ const z=20-k*9; const rack=new THREE.Group(); for(const y of [0.1,2.2,4.3]){ const sh=rbox(2.8,0.15,8,0.03,metalM); sh.position.y=y; rack.add(sh); } for(const zz of [-3.9,3.9]) for(const xx of [-1.3,1.3]){ const p=rbox(0.12,5,0.12,0.02,metalM); p.position.set(xx,2.5,zz); rack.add(p); }
    for(const y of [0.18,2.28]) for(const zz of [-2,2]){ const c=crate(); c.rotation.y=Math.PI/2; c.scale.setScalar(0.62); c.position.set(0,y,zz); rack.add(c); tunCr.push(c); }
    const r=rocket(); r.rotation.y=Math.PI/2; r.position.set(0,4.55,0); rack.add(r);
    rack.position.set(s*3.8,0,z); tunG.add(rack); }
  // pallet stack in the middle that grows (motor del rearme)
  for(let i=0;i<6;i++){ const c=crate(); c.position.set(-2.1+(i%2)*4.2-2.1,Math.floor(i/2)*1.8,22); c.scale.setScalar(0.9); tunG.add(c); rise.push(c); }
  const pal=rbox(8,0.3,3,0.03,woodM); pal.position.set(-2.1,0.15,22); tunG.add(pal);
  const guard=person(0x3a4030,1.25); guard.position.set(2.5,0,10); guard.rotation.y=0.6; tunG.add(guard);
  shadowAll(tunG); }
const calPages=[2006,2026].map(y=>texPlane(canvasTex(500,640,(g,w,h)=>{ g.fillStyle='#f3efe4'; g.fillRect(0,0,w,h); g.fillStyle='#c8201a'; g.fillRect(0,0,w,150); g.fillStyle='#fff'; g.font='900 120px "Barlow Condensed"'; g.textAlign='center'; g.fillText(String(y),w/2,122);
  g.fillStyle='#333'; g.font='600 26px "IBM Plex Mono"'; for(let r=0;r<5;r++) for(let c=0;c<7;c++) g.fillText(String(r*7+c+1).padStart(2,'0'),45+c*68,220+r*80); if(y===2006){ g.fillStyle='rgba(90,80,60,0.25)'; g.fillRect(0,0,w,h); } }),2.6,3.3));
const calG=new THREE.Group(); calPages.forEach((p,i)=>{ p.position.z=i?0.002:0.01; calG.add(p); }); const nail=new THREE.Mesh(new THREE.SphereGeometry(0.08,8,6),metalM); nail.position.set(0,1.75,0.05); calG.add(nail);
calG.position.copy(TUN).add(V(5.15,3.8,-22)); calG.rotation.y=-Math.PI/2; stu.add(calG);
calPages[0].geometry.translate(0,-1.65,0); calPages[0].position.y=1.65;

// D) Grand Serail street (gob) — outdoors under the dusk sky
const GOB=V(0,0,1250); const gobG=new THREE.Group(); gobG.position.copy(GOB); scene.add(gobG);
const gobCr=[];
{ const asph=new THREE.Mesh(new THREE.PlaneGeometry(260,260),PM(0x3a3a3c,{r:0.85,noise:112,rep:30,bump:0.4})); asph.rotation.x=-Math.PI/2; asph.receiveShadow=true; gobG.add(asph);
  for(let i=0;i<14;i++){ const ln=new THREE.Mesh(new THREE.PlaneGeometry(2.5,0.25),PM(0xe8e8e0,{r:0.7})); ln.rotation.x=-Math.PI/2; ln.position.set(-40+i*6,0.02,14); gobG.add(ln); }
  const walk=rbox(120,0.35,8,0.05,PM(0xb8b0a0,{r:0.8,noise:113,rep:10})); walk.position.set(0,0.17,6); gobG.add(walk);
  const plaza=new THREE.Mesh(new THREE.PlaneGeometry(60,16),PM(0xc9b48a,{r:0.85,noise:114,rep:6})); plaza.rotation.x=-Math.PI/2; plaza.position.set(0,0.36,-6); gobG.add(plaza);
  const stoneM=PM(0xd8c29a,{r:0.75,noise:115,rep:3,bump:0.4});
  const arch=canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#d8c29a'; g.fillRect(0,0,w,h); for(let i=0;i<600;i++){ g.fillStyle=`rgba(120,90,50,${rnd(i)*0.08})`; g.fillRect(rnd(i+1)*w,rnd(i+2)*h,6,3); }
    for(let r=0;r<2;r++) for(let c=0;c<4;c++){ const x=28+c*124, y=40+r*240; g.fillStyle='#3a2f28'; g.beginPath(); g.moveTo(x,y+180); g.lineTo(x,y+50); g.arc(x+40,y+50,40,Math.PI,0); g.lineTo(x+80,y+180); g.closePath(); g.fill();
      g.fillStyle=rnd(r*7+c)<0.45?'rgba(255,200,120,0.85)':'#4a5660'; g.beginPath(); g.moveTo(x+8,y+174); g.lineTo(x+8,y+52); g.arc(x+40,y+52,32,Math.PI,0); g.lineTo(x+72,y+174); g.closePath(); g.fill(); g.strokeStyle='#3a2f28'; g.lineWidth=4; g.beginPath(); g.moveTo(x+40,y+22); g.lineTo(x+40,y+174); g.stroke(); } });
  arch.wrapS=THREE.RepeatWrapping; arch.repeat.set(6,1);
  const facM=PM(0xd8c29a,{r:0.75,noise:115,rep:3,bump:0.3}); facM.map=arch;
  const main=rbox(48,12,12,0.2,stoneM); main.position.set(0,6.36,-18); gobG.add(main); const fac=new THREE.Mesh(new THREE.PlaneGeometry(47.4,11.4),facM); fac.position.set(0,6.36,-11.98); fac.receiveShadow=true; gobG.add(fac);
  for(let i=0;i<40;i++){ const cr=rbox(0.8,0.9,0.8,0.05,stoneM); cr.position.set(-23.6+i*1.21,12.8,-12.2); gobG.add(cr); }
  const tower=rbox(5,22,5,0.15,stoneM); tower.position.set(0,11.4,-15.5); gobG.add(tower);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(3.9,4.5,4),PM(0x8a3a2a,{r:0.6,noise:116,rep:2})); roof.rotation.y=Math.PI/4; roof.position.set(0,24.6,-15.5); gobG.add(roof);
  const clock=new THREE.Group(); const face=new THREE.Mesh(new THREE.CircleGeometry(1.5,40),PM(0xf2efe6,{r:0.5})); clock.add(face); const rimc=new THREE.Mesh(new THREE.TorusGeometry(1.55,0.12,8,40),PM(0x2a2622,{r:0.4,m:0.5})); clock.add(rimc);
  const h1=rbox(0.12,1.0,0.05,0.02,darkM); h1.geometry.translate(0,0.45,0); h1.position.z=0.05; h1.rotation.z=-1.9; clock.add(h1); const h2=rbox(0.08,1.35,0.05,0.02,darkM); h2.geometry.translate(0,0.6,0); h2.position.z=0.06; clock.add(h2); clock.position.set(0,18.5,-12.97); gobG.add(clock);
  const door=rbox(4,6,0.3,0.1,PM(0x4a3020,{r:0.5,noise:117,rep:1})); door.position.set(0,3.4,-11.9); gobG.add(door);
  const fl=poleFlag('lb',7); fl.position.set(-1.6,24,-15.5); gobG.add(fl); gobG.userData.fl=fl;
  const fl2=poleFlag('lb',9); fl2.position.set(-14,0.36,-8); gobG.add(fl2); gobG.userData.fl2=fl2;
  // palms, street lamps
  for(let i=0;i<8;i++){ const g=new THREE.Group(); const x=-28+i*8;
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.42,9,10),PM(0x7a5a3a,{r:0.95,noise:118,rep:3,bump:0.8})); tr.position.y=4.5; tr.rotation.z=(rnd(i)-0.5)*0.12; g.add(tr);
    for(let k=0;k<8;k++){ const fr=rbox(4.2,0.08,0.9,0.03,PM(0x3f6e2e,{r:0.7})); fr.geometry.translate(2.0,0,0); const a=k/8*Math.PI*2; fr.rotation.set(0,a,-0.45-rnd(k+i)*0.3); fr.position.y=9; g.add(fr); }
    g.position.set(x,0.36,2.8); gobG.add(shadowAll(g));
    if(i%2===0){ const lpG=new THREE.Group(); const p=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,7,8),PM(0x2a2c30,{r:0.4,m:0.7})); p.position.y=3.5; lpG.add(p); const a2=rbox(1.6,0.1,0.1,0.02,PM(0x2a2c30,{r:0.4,m:0.7})); a2.position.set(0.7,7,0); lpG.add(a2);
      const b=new THREE.Mesh(new THREE.SphereGeometry(0.28,12,8),glowM(0xffd9a0,2.6)); b.position.set(1.4,6.8,0); lpG.add(b); lpG.position.set(x+4,0.36,9.6); gobG.add(shadowAll(lpG)); } }
  // parked cars
  const carCols=[0xe8e8e8,0x2a3a5a,0x8a1a22,0xc9c9c9,0x1a1a1a,0xd8c060];
  for(let i=0;i<7;i++){ const g=new THREE.Group(); const m=PM(carCols[i%6],{r:0.3,m:0.6,cc:1}); const b=rbox(4.2,1.0,1.9,0.3,m); b.position.y=0.8; g.add(b); const c=rbox(2.3,0.8,1.7,0.3,m); c.position.set(-0.2,1.6,0); g.add(c);
    const gl=rbox(2.35,0.6,1.75,0.25,new THREE.MeshPhysicalMaterial({color:0x1a2430,roughness:0.08,clearcoat:1})); gl.position.set(-0.2,1.62,0); gl.scale.set(0.98,0.85,1.01); g.add(gl);
    for(const x of [-1.35,1.35]) for(const z of [-0.95,0.95]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,0.3,16),darkM); w.rotation.x=Math.PI/2; w.position.set(x,0.4,z); g.add(w); }
    const hl=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.2),glowM(0xfff2c8,1.5)); hl.rotation.y=Math.PI/2; hl.position.set(2.11,0.95,0.6); g.add(hl);
    g.position.set(-34+i*10+(rnd(i)-0.5)*3,0,11.5); g.rotation.y=rnd(i+9)<0.5?0:Math.PI; gobG.add(shadowAll(g)); }
  // people
  for(let i=0;i<9;i++){ const p=person([0x2a2f38,0x5a4a3a,0x3a4a5a,0x6a6a6a][i%4],1.15); p.position.set(-24+rnd(i)*48,0.36,4+rnd(i+3)*4); p.rotation.y=rnd(i+5)*6; gobG.add(p); }
  // Lebanese army truck + crates handed over
  const truck=new THREE.Group(); { const m=PM(0x56603a,{r:0.7,noise:119,rep:2}); const bed=rbox(6,0.5,2.8,0.1,m); bed.position.set(-1,1.6,0); truck.add(bed); const cab=rbox(2.2,2.4,2.8,0.25,m); cab.position.set(3.2,2.5,0); truck.add(cab);
    const ws=rbox(0.1,1.0,2.4,0.05,new THREE.MeshPhysicalMaterial({color:0x1a2430,roughness:0.08,clearcoat:1})); ws.position.set(4.32,3.1,0); truck.add(ws);
    const cover=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,6,24,1,true,0,Math.PI),PM(0x4a5232,{r:0.95,noise:120,rep:2,side:THREE.DoubleSide})); cover.position.set(-1,1.85,0); cover.rotation.set(Math.PI/2,0,Math.PI/2); truck.add(cover);
    for(const x of [-3,-1.2,3.2]) for(const z of [-1.3,1.3]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,0.45,18),darkM); w.rotation.x=Math.PI/2; w.position.set(x,0.6,z); truck.add(w); } }
  truck.position.set(9,0.36,0.5); truck.rotation.y=Math.PI; gobG.add(shadowAll(truck));
  for(let i=0;i<3;i++){ const c=crate(); c.scale.setScalar(0.6); c.position.set(17+i*2.6,0.36,1.2); gobG.add(c); gobCr.push(c); }
  for(let i=0;i<2;i++){ const s=person(0x56603a,1.2); s.position.set(15.5+i*4,0.36,3.2); s.rotation.y=Math.PI*0.8; gobG.add(s); }
  // city blocks behind
  for(let i=0;i<14;i++){ const b=building(10+rnd(i+200)*5,10,4+Math.floor(rnd(i+201)*5),wallCols[i%6],i+40); b.position.set(-70+i*11,0,-36-rnd(i+202)*10); gobG.add(b); }
}

// E) UN Security Council chamber (cero/res)
const CERO=STU.clone().add(V(120,0,0)); const ceroG=room(CERO,40,30,14,PM(0x8a96a8,{r:0.8,noise:121,rep:2}),PM(0x3a4a6a,{r:0.95,noise:122,rep:10,bump:0.3}),PM(0x6a7488,{r:0.9,noise:124,rep:4}));
{ const mural=canvasTex(1400,700,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,'#3a2a20'); gr.addColorStop(0.5,'#7a4a2a'); gr.addColorStop(1,'#2a3a4a'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    for(let i=0;i<220;i++){ g.fillStyle=['#e8a050','#c84a2a','#f2d080','#3a6a8a','#8ab0c8','#d8c0a0'][i%6]; g.globalAlpha=0.35+rnd(i)*0.4; g.beginPath(); g.ellipse(rnd(i+1)*w,rnd(i+2)*h,10+rnd(i+3)*50,6+rnd(i+4)*30,rnd(i+5)*3,0,7); g.fill(); } g.globalAlpha=1;
    g.fillStyle='rgba(240,210,150,0.9)'; g.beginPath(); g.moveTo(w/2,h*0.15); g.lineTo(w/2+160,h*0.55); g.lineTo(w/2,h*0.45); g.lineTo(w/2-160,h*0.55); g.closePath(); g.fill(); });
  const mu=texPlane(mural,22,11); mu.position.set(0,7.5,-14.9); ceroG.add(mu); const mf=rbox(22.8,11.8,0.2,0.05,PM(0xc8a860,{r:0.4,m:0.7})); mf.position.set(0,7.5,-15.05); ceroG.add(mf);
  for(const s of [-1,1]) for(let k=0;k<3;k++){ const cu=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,13,16),PM(0x2a4a8a,{r:0.9,noise:123,rep:2})); cu.position.set(s*(13+k*0.9),6.5,-14.4); cu.scale.z=0.5; ceroG.add(cu); }
  // horseshoe table
  const sh=new THREE.Shape(); sh.absarc(0,0,10,-0.15*Math.PI,1.15*Math.PI,false); sh.absarc(0,0,7.6,1.15*Math.PI,-0.15*Math.PI,true);
  const tbl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:0.35,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.06,bevelSegments:2,curveSegments:48}),woodM); tbl.rotation.x=Math.PI/2; tbl.position.set(0,2.8,-3); ceroG.add(tbl);
  const sh2=new THREE.Shape(); sh2.absarc(0,0,10,-0.15*Math.PI,1.15*Math.PI,false); sh2.absarc(0,0,9.8,1.15*Math.PI,-0.15*Math.PI,true);
  const front=new THREE.Mesh(new THREE.ExtrudeGeometry(sh2,{depth:2.4,bevelEnabled:false,curveSegments:48}),woodM); front.rotation.x=Math.PI/2; front.position.set(0,2.8,-3); ceroG.add(front);
  for(let i=0;i<15;i++){ const a=-0.12*Math.PI+i/14*1.24*Math.PI; const x=Math.cos(a)*11.2, z=-3-Math.sin(a)*11.2; const c=chair(); c.position.set(x,0,z); c.rotation.y=Math.PI/2-a+Math.PI; ceroG.add(c);
    const np=rbox(0.9,0.35,0.08,0.02,paperM); np.position.set(Math.cos(a)*8.3,3.2,-3-Math.sin(a)*8.3); np.rotation.y=Math.PI/2-a; ceroG.add(np);
    const mic=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.8,6),darkM); mic.position.set(Math.cos(a)*9.2,3.4,-3-Math.sin(a)*9.2); mic.rotation.z=0.3; ceroG.add(mic); }
  const dais=rbox(9,0.3,2.4,0.05,woodM); dais.position.set(0,2.4,-9); ceroG.add(dais); for(let i=0;i<4;i++){ const p=person(0x22262e,1.1); p.position.set(-3+i*2,0,-10.6); ceroG.add(p); }
  shadowAll(ceroG); }
const resDoc=new THREE.Group(); { const t=canvasTex(720,960,(g,w,h)=>{ g.fillStyle='#f6f3ea'; g.fillRect(0,0,w,h);
  g.fillStyle='#1d4fa8'; g.fillRect(0,0,w,90); g.fillStyle='#fff'; g.font='700 44px "IBM Plex Mono"'; g.textAlign='center'; g.fillText('NACIONES UNIDAS',w/2,60);
  g.fillStyle='#111'; g.font='800 96px "Barlow Condensed"'; g.fillText('RESOLUCIÓN',w/2,220); g.font='800 210px "Barlow Condensed"'; g.fillText('1701',w/2,420); g.font='600 38px "IBM Plex Mono"'; g.fillText('11 DE AGOSTO DE 2006',w/2,500); g.fillText('CONSEJO DE SEGURIDAD',w/2,550);
  g.textAlign='left'; for(let i=0;i<7;i++){ g.fillStyle='#777'; g.fillRect(70,620+i*42,460+rnd(i+40)*120,14); } });
  const p=new THREE.Mesh(new THREE.BoxGeometry(3.4,4.5,0.04),[paperM,paperM,paperM,paperM,new THREE.MeshStandardMaterial({map:t,roughness:0.9,color:0xb8b4aa}),paperM]); resDoc.add(p); }
resDoc.position.copy(CERO).add(V(0,2.6,-6.5)); resDoc.rotation.set(-1.25,0,0); shadowAll(resDoc); stu.add(resDoc);
const y1701=xtext('1701',1.6,PM(0xe8c15a,{r:0.25,m:0.9,cc:1}),0.6); y1701.position.copy(CERO).add(V(0,6.8,-6)); y1701.castShadow=true; stu.add(y1701);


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
