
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
