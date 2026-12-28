/* ================= Cuba · ataque de EE. UU. al puerto de La Habana (atardecer, escenas reales) ================= */
renderer.localClippingEnabled=true;
scene.fog=new THREE.Fog(0xe8a070,120,900);
skyU.top.value.set(0x2c3a78); skyU.mid.value.set(0xe98a5a); skyU.bot.value.set(0xf6c48a);
sun.color.set(0xffc690); hemi.color.set(0xffd8b8); hemi.groundColor.set(0x3a3a48);
oceanMat.clearcoat=0.3; oceanMat.roughness=0.25; oceanMat.color.set(0x1a5a78);
cam.far=2400; cam.updateProjectionMatrix(); sunDisc.material.color.set(0xffe0b0).multiplyScalar(1.15); sunDisc.scale.setScalar(0.6);
const canvasTex=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
const texPlane=(tex,w,h,emi=false,o={})=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),emi?new THREE.MeshBasicMaterial(Object.assign({map:tex,toneMapped:true},o)):new THREE.MeshStandardMaterial(Object.assign({map:tex,roughness:0.85},o)));
const darkM=PM(0x1c1e22,{r:0.45,m:0.2}), metalM=PM(0x5a6068,{r:0.4,m:0.8,noise:104,rep:2}), paperM=PM(0xdcd6c6,{r:0.9}), glassD=new THREE.MeshPhysicalMaterial({color:0x1a2430,roughness:0.08,clearcoat:1});
function person(col=0x2a2f38,h=1){ const g=new THREE.Group(); const m=PM(col,{r:0.7}); const sk=PM(0x8a6a52,{r:0.6});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.32,0.9,6,12),m); body.position.y=1.25; g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.22,16,12),sk); head.position.y=2.05; g.add(head);
  for(const s of [-1,1]){ const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.75,4,8),PM(0x22242a,{r:0.7})); leg.position.set(s*0.14,0.45,0); g.add(leg); const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.09,0.7,4,8),m); arm.position.set(s*0.42,1.3,0); arm.rotation.z=s*0.12; g.add(arm); }
  g.scale.setScalar(h); return shadowAll(g); }
function lampShade(len=1.5,col=0x2a3a30,bi=1.3){ const g=new THREE.Group(); const cord=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,len,6),darkM); cord.position.y=-len/2; g.add(cord);
  const pts=[]; for(let i=0;i<=10;i++){ const k=i/10; pts.push(new THREE.Vector2(0.15+k*0.75,-k*0.5)); } const sh=new THREE.Mesh(new THREE.LatheGeometry(pts,24),PM(col,{r:0.5,m:0.6,side:THREE.DoubleSide})); sh.position.y=-len; g.add(sh);
  const b=new THREE.Mesh(new THREE.SphereGeometry(0.18,14,10),glowM(0xffd9a0,bi)); b.position.y=-len-0.3; g.add(b); return g; }
function room(c,w,d,h,wallM,floorM,ceilM){ const g=new THREE.Group(); g.position.copy(c);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),floorM); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; g.add(fl);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wallM); back.position.set(0,h/2,-d/2); back.receiveShadow=true; g.add(back);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(d,h),wallM); sw.rotation.y=-s*Math.PI/2; sw.position.set(s*w/2,h/2,0); sw.receiveShadow=true; g.add(sw); }
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(w,d),ceilM); ce.rotation.x=Math.PI/2; ce.position.y=h; g.add(ce);
  const fr=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wallM); fr.rotation.y=Math.PI; fr.position.set(0,h/2,d/2); g.add(fr);
  scene.add(g); return g; }
function flagTex2(kind){ return canvasTex(300,200,(g)=>{
  if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#e6e2da':'#b22234'; g.fillRect(0,i*200/13,300,200/13+1); } g.fillStyle='#3c3b6e'; g.fillRect(0,0,120,108); g.fillStyle='#e6e2da'; for(let r=0;r<9;r++) for(let c=0;c<(r%2?5:6);c++){ g.beginPath(); g.arc(10+c*20+(r%2?10:0),8+r*11.5,3,0,7); g.fill(); } }
  if(kind==='cu'){ for(let i=0;i<5;i++){ g.fillStyle=i%2?'#e6e2da':'#002a8f'; g.fillRect(0,i*40,300,40); } g.fillStyle='#cf142b'; g.beginPath(); g.moveTo(0,0); g.lineTo(170,100); g.lineTo(0,200); g.closePath(); g.fill();
    g.fillStyle='#e6e2da'; g.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, r=k%2?11:28; g.lineTo(58+Math.cos(a)*r,100+Math.sin(a)*r); } g.closePath(); g.fill(); } }); }
function poleFlag(kind,h=9){ const g=new THREE.Group(); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.1,h,10),PM(0xb8bdc2,{r:0.3,m:0.9})); pole.position.y=h/2; g.add(pole);
  const geo=new THREE.PlaneGeometry(3.3,2.2,24,8); const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:flagTex2(kind),side:THREE.DoubleSide,roughness:0.7})); f.position.set(1.7,h-1.2,0); g.add(f); g.userData={f,base:geo.attributes.position.array.slice()}; return shadowAll(g); }
function wave(pf,t){ const a=pf.userData.f.geometry.attributes.position.array, b=pf.userData.base; for(let i=0;i<a.length;i+=3){ const x=b[i]+1.65; a[i+2]=Math.sin(x*1.8-t*4)*0.18*x/3.3; } pf.userData.f.geometry.attributes.position.needsUpdate=true; pf.userData.f.geometry.computeVertexNormals(); }
const WT=[0,1,2,3].map(s=>windowsTex({cols:4,rows:1,lit:0.4,seed:s+3,frame:'#d8cfc0',glass:'#2e3440',light:'#f0c47a'}));
function building(w,d,fl,col,seed,flH=3){ const g=new THREE.Group(); const H=fl*flH;
  const tex=WT[seed%4].clone(); tex.needsUpdate=true; tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(Math.max(1,Math.round(w/8)),fl);
  const m=PM(col,{r:0.8,noise:90+seed%5,rep:2}); m.map=tex; const b=rbox(w,H,d,0.25,m); b.position.y=H/2; g.add(b);
  const roof=rbox(w+0.4,0.4,d+0.4,0.1,PM(0x9a9080,{r:0.85})); roof.position.y=H+0.2; g.add(roof); return shadowAll(g); }
function palm(i){ const g=new THREE.Group(); const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.42,9,10),PM(0x7a5a3a,{r:0.95,noise:118,rep:3,bump:0.8})); tr.position.y=4.5; tr.rotation.z=(rnd(i)-0.5)*0.12; g.add(tr);
  for(let k=0;k<8;k++){ const fr=rbox(4.2,0.08,0.9,0.03,PM(0x3f6e2e,{r:0.7})); fr.geometry.translate(2.0,0,0); fr.rotation.set(0,k/8*Math.PI*2+rnd(i)*0.5,-0.45-rnd(k+i)*0.3); fr.position.y=9; g.add(fr); } return shadowAll(g); }
function tree(i,col=0x3d5e2e){ const g=new THREE.Group(); const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.4,4,8),PM(0x5a4030,{r:0.9})); tr.position.y=2; g.add(tr);
  for(let k=0;k<4;k++){ const c=new THREE.Mesh(new THREE.IcosahedronGeometry(2.2-k*0.3,2),PM(col,{r:0.85,noise:130+k,rep:2,bump:0.5})); c.position.set((rnd(i+k)-0.5)*1.6,5+k*0.9,(rnd(i+k+4)-0.5)*1.6); g.add(c); } g.scale.setScalar(0.9+rnd(i)*0.5); return shadowAll(g); }
const FONT=await new Promise(r=>new FontLoader().load('./node_modules/three/examples/fonts/helvetiker_bold.typeface.json',r));
const xtext=(s,size,mat,depth=0.6)=>{ const g=new TextGeometry(s,{font:FONT,size,depth,curveSegments:8,bevelEnabled:true,bevelThickness:0.12,bevelSize:0.06,bevelSegments:3}); g.center(); return new THREE.Mesh(g,mat); };

/* ---------- aircraft: KC-135 tanker and a fighter ---------- */
const grayM=PM(0x868d94,{r:0.5,m:0.35,noise:201,rep:3,bump:0.12}), grayD=PM(0x50565c,{r:0.5,m:0.4});
const usaf=canvasTex(1024,128,(g,w,h)=>{ g.fillStyle='#1c2430'; g.font='800 96px "Barlow Condensed"'; g.textBaseline='middle'; g.fillText('U.S. AIR FORCE',20,h/2); });
const starT=canvasTex(256,128,(g)=>{ g.fillStyle='#2a3550'; g.fillRect(40,48,176,32); g.beginPath(); g.arc(128,64,52,0,7); g.fill(); g.fillStyle='#d8d6d0'; g.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, r=k%2?18:46; g.lineTo(128+Math.cos(a)*r,64+Math.sin(a)*r); } g.closePath(); g.fill(); });
function wingMesh(pts,depth,m,s){ const sh=new THREE.Shape(); pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y)); sh.closePath(); const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:0.08,bevelSize:0.08,bevelSegments:2}),m); w.rotation.x=s*Math.PI/2; return w; }
function tanker(gear=true){ const g=new THREE.Group(); const L=40, R=1.9; const pts=[];
  for(let i=0;i<=48;i++){ const k=i/48; let r=R; if(k<0.25) r=R*(0.18+0.82*Math.sqrt(k/0.25)); if(k>0.9) r=R*Math.sqrt(Math.max(0.0004,(1-k)/0.1)); pts.push(new THREE.Vector2(Math.max(0.03,r),k*L-L/2)); }
  const f=new THREE.Mesh(new THREE.LatheGeometry(pts,32),grayM); f.rotation.z=-Math.PI/2; g.add(f);
  const ck=rbox(2.6,0.7,2.4,0.3,glassD); ck.position.set(17.3,1.05,0); ck.rotation.z=-0.25; g.add(ck);
  for(const s of [-1,1]){ const d=new THREE.Mesh(new THREE.PlaneGeometry(9,1.1),new THREE.MeshStandardMaterial({map:usaf,transparent:true,roughness:0.6})); d.position.set(4,0.6,s*(R+0.02)); d.rotation.y=s>0?0:Math.PI; g.add(d);
    const st=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),new THREE.MeshStandardMaterial({map:starT,transparent:true,roughness:0.6})); st.position.set(-12,0.2,s*(R*0.8+0.05)); st.rotation.y=s>0?0:Math.PI; g.add(st);
    for(let i=0;i<9;i++){ const wnd=new THREE.Mesh(new THREE.CircleGeometry(0.16,12),glassD); wnd.position.set(13-i*1.6,0.75,s*(R+0.015)); wnd.rotation.y=s>0?0:Math.PI; g.add(wnd); }
    const wg=wingMesh([[3,0],[-5,0],[-13.5,19],[-10.8,19]],0.35,grayM,s); wg.position.set(0,-0.9,0); g.add(wg);
    const hs=wingMesh([[-14.5,0],[-19,0],[-21.5,6.5],[-19.8,6.5]],0.2,grayM,s); hs.position.set(0,0.4,0); g.add(hs);
    for(const sp of [6.5,12.5]){ const lex=3-13.5*sp/19; const pod=new THREE.Mesh(new THREE.CylinderGeometry(0.72,0.62,4.2,20),grayD); pod.rotation.z=Math.PI/2; pod.position.set(lex+0.6,-2.1,s*sp); g.add(pod);
      const inl=new THREE.Mesh(new THREE.CircleGeometry(0.6,20),darkM); inl.rotation.y=Math.PI/2; inl.position.set(lex+2.72,-2.1,s*sp); g.add(inl);
      const py=rbox(2.4,1.0,0.25,0.05,grayM); py.position.set(lex-0.2,-1.4,s*sp); g.add(py); }
    const nav=new THREE.Mesh(new THREE.SphereGeometry(0.14,8,6),glowM(s>0?0x3aff6a:0xff3a3a,1.2)); nav.position.set(-11,-0.75,s*19.1); g.add(nav); }
  const fin=wingMesh([[-12.5,0],[-19.2,0],[-21,8.2],[-18.4,8.2]],0.28,grayM,0); fin.rotation.x=0; fin.position.set(0,R*0.55,-0.14); g.add(fin);
  const bcn=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,6),glowM(0xff3a2a,1.4)); bcn.position.set(2,R+0.12,0); g.add(bcn);
  const boom=new THREE.Group(); const bm=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.28,10,12),grayD); bm.position.y=-5; boom.add(bm); for(const s of [-1,1]){ const rv=rbox(1.6,0.08,0.7,0.03,grayD); rv.position.set(0,-8.2,s*0.6); rv.rotation.x=s*0.4; boom.add(rv); }
  boom.position.set(-19.4,-0.9,0); boom.rotation.z=-1.45; g.add(boom); g.userData.boom=boom;
  if(gear){ const gg=new THREE.Group(); for(const [x,z] of [[-2.5,-2.2],[-2.5,2.2],[13,0]]){ const st=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,1.4,8),metalM); st.position.set(x,-2.4,z); gg.add(st); for(const dz of [-0.35,0.35]){ const wh=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.4,16),darkM); wh.rotation.x=Math.PI/2; wh.position.set(x,-3.0,z+dz); gg.add(wh); } } g.add(gg); g.userData.gear=gg; }
  return shadowAll(g); }
function fighter(){ const g=new THREE.Group(); const fm=PM(0x6e767e,{r:0.45,m:0.35,noise:62,rep:2}); const pts=[]; const L=9;
  for(let i=0;i<=24;i++){ const k=i/24; const r=k>0.82? 0.55*Math.pow((1-k)/0.18,0.7) : (k<0.1?0.42:0.55); pts.push(new THREE.Vector2(Math.max(0.001,r),k*L-L/2)); }
  const f=new THREE.Mesh(new THREE.LatheGeometry(pts,24),fm); f.rotation.z=-Math.PI/2; f.scale.set(1,1,0.85); g.add(f);
  const can=new THREE.Mesh(new THREE.SphereGeometry(0.45,18,12),glassD); can.scale.set(2.2,0.8,0.8); can.position.set(2.0,0.42,0); g.add(can);
  for(const s of [-1,1]){ const w=wingMesh([[1.4,0],[-2.2,4.0],[-3.2,4.0],[-3.0,0]],0.1,fm,s); w.position.y=-0.05; g.add(w);
    const r=new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.6),new THREE.MeshStandardMaterial({map:starT,transparent:true})); r.rotation.x=-Math.PI/2; r.position.set(-1.6,0.12,s*2.4); g.add(r);
    const hs=wingMesh([[-3.2,0],[-4.4,0],[-4.7,1.8],[-4.1,1.8]],0.06,fm,s); g.add(hs); }
  const fin=wingMesh([[0,0],[1.5,0],[0.3,2.1],[-0.4,2.1]],0.08,fm,0); fin.position.set(-4.1,0.3,-0.04); g.add(fin);
  const nz=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.36,0.5,16),darkM); nz.rotation.z=Math.PI/2; nz.position.set(-4.6,0,0); g.add(nz);
  return shadowAll(g); }

/* ---------- A) MacDill air base, Tampa (origin) ---------- */
const baseG=new THREE.Group(); scene.add(baseG);
{ const grass=new THREE.Mesh(new THREE.PlaneGeometry(1600,700),PM(0x6c7448,{r:0.95,noise:140,rep:60,bump:0.4})); grass.rotation.x=-Math.PI/2; grass.position.set(0,0,100); grass.receiveShadow=true; baseG.add(grass);
  const asphM=PM(0x34363a,{r:0.85,noise:141,rep:40,bump:0.3}), concM=PM(0x8e8a82,{r:0.85,noise:142,rep:30,bump:0.3});
  const rw=new THREE.Mesh(new THREE.PlaneGeometry(1400,46),asphM); rw.rotation.x=-Math.PI/2; rw.position.set(0,0.03,-60); rw.receiveShadow=true; baseG.add(rw);
  const markM=PM(0xd6d4cc,{r:0.7}), yelM=PM(0xd8b03a,{r:0.7});
  for(let i=0;i<46;i++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(14,0.9),markM); m.rotation.x=-Math.PI/2; m.position.set(-680+i*30,0.06,-60); baseG.add(m); }
  for(const s of [-1,1]){ const e=new THREE.Mesh(new THREE.PlaneGeometry(1400,0.6),markM); e.rotation.x=-Math.PI/2; e.position.set(0,0.06,-60+s*21.5); baseG.add(e);
    for(let i=0;i<48;i++){ const l=new THREE.Mesh(new THREE.SphereGeometry(0.22,8,6),glowM(0xffe2b0,1.2)); l.position.set(-700+i*30,0.3,-60+s*23.5); baseG.add(l); } }
  for(let i=0;i<8;i++){ const b=new THREE.Mesh(new THREE.PlaneGeometry(30,1.6),markM); b.rotation.x=-Math.PI/2; b.rotation.z=Math.PI/2; b.position.set(-560,0.06,-77+i*4.8); baseG.add(b); }
  const tw=new THREE.Mesh(new THREE.PlaneGeometry(1000,24),asphM); tw.rotation.x=-Math.PI/2; tw.position.set(-50,0.04,-12); tw.receiveShadow=true; baseG.add(tw);
  const tl=new THREE.Mesh(new THREE.PlaneGeometry(1000,0.5),yelM); tl.rotation.x=-Math.PI/2; tl.position.set(-50,0.07,-12); baseG.add(tl);
  const ap=new THREE.Mesh(new THREE.PlaneGeometry(560,100),concM); ap.rotation.x=-Math.PI/2; ap.position.set(-10,0.05,48); ap.receiveShadow=true; baseG.add(ap);
  for(let i=0;i<11;i++){ const j=new THREE.Mesh(new THREE.PlaneGeometry(0.25,100),PM(0x5e5a54,{r:0.9})); j.rotation.x=-Math.PI/2; j.position.set(-285+i*45,0.07,48); baseG.add(j); }
  // hangars
  for(let i=0;i<3;i++){ const h=new THREE.Group(); const sh=new THREE.Mesh(new THREE.CylinderGeometry(22,22,60,40,1,true,0,Math.PI),PM(0x9aa0a4,{r:0.55,m:0.6,noise:143,rep:8,bump:0.6,side:THREE.DoubleSide})); sh.rotation.z=Math.PI/2; sh.rotation.y=Math.PI/2; h.add(sh);
    const dr=rbox(44,20,0.6,0.1,PM(0x7a8086,{r:0.5,m:0.6,noise:144,rep:6})); dr.position.set(0,10,-30); h.add(dr);
    const sg=texPlane(canvasTex(512,96,(g)=>{ g.fillStyle='#2a3340'; g.fillRect(0,0,512,96); g.fillStyle='#d8d4c8'; g.font='800 64px "Barlow Condensed"'; g.textAlign='center'; g.fillText('HANGAR '+(i+3),256,72); }),12,2.2); sg.position.set(0,21.5,-30.5); sg.rotation.y=Math.PI; h.add(sg);
    h.position.set(-230+i*80,0,160); h.rotation.y=Math.PI; baseG.add(shadowAll(h)); }
  // control tower
  { const t=new THREE.Group(); const sh=new THREE.Mesh(new THREE.CylinderGeometry(3.4,4.2,34,24),PM(0xc8c0b0,{r:0.8,noise:145,rep:4,bump:0.3})); sh.position.y=17; t.add(sh);
    const cab=new THREE.Mesh(new THREE.CylinderGeometry(7,6,5,8),new THREE.MeshPhysicalMaterial({color:0x2a3a46,roughness:0.1,clearcoat:1,emissive:0x3a2a10,emissiveIntensity:0.4})); cab.position.y=36.5; t.add(cab);
    const rf=new THREE.Mesh(new THREE.CylinderGeometry(7.6,7.6,0.8,8),PM(0x5a5a5a,{r:0.6})); rf.position.y=39.4; t.add(rf); const an=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,6,6),metalM); an.position.y=42.5; t.add(an);
    const bc=new THREE.Mesh(new THREE.SphereGeometry(0.3,8,6),glowM(0xff3a2a,1.4)); bc.position.y=45.6; t.add(bc); const base=rbox(16,8,16,0.3,PM(0xb8b0a0,{r:0.8})); base.position.y=4; t.add(base);
    t.position.set(110,0,130); baseG.add(shadowAll(t)); }
  // light towers, palms, buildings, base sign
  for(let i=0;i<5;i++){ const lt=new THREE.Group(); const p=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.35,22,8),metalM); p.position.y=11; lt.add(p); const hd=rbox(3,1.2,0.8,0.1,darkM); hd.position.y=22.3; lt.add(hd);
    for(let k=0;k<3;k++){ const b=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.7),glowM(0xffe8c0,1.3)); b.position.set(-1+k,22.1,-0.42); b.rotation.y=Math.PI; lt.add(b); } lt.position.set(-270+i*110,0,102); baseG.add(shadowAll(lt)); }
  for(let i=0;i<26;i++){ const p=palm(i); p.position.set(-320+i*26+rnd(i)*8,0,215+rnd(i+3)*20); p.scale.setScalar(1.3); baseG.add(p); }
  for(let i=0;i<10;i++){ const b=building(26,18,2+Math.floor(rnd(i+70)*2),[0xd8ccb4,0xcdbfa6,0xc8bca8][i%3],i+20,4); b.position.set(-300+i*62,0,255); baseG.add(b); }
  // Tampa skyline across the bay
  for(let i=0;i<22;i++){ const fl=10+Math.floor(rnd(i+90)*28); const b=building(16+rnd(i)*10,16,fl,[0xb8c0c8,0x9aa4ae,0xc8c0b0,0x8a96a2][i%4],i+60,3.6); b.position.set(-520+i*34+rnd(i+5)*12,0,-820-rnd(i+8)*60); baseG.add(b); }
  const far=new THREE.Mesh(new THREE.PlaneGeometry(2400,300),PM(0x56603e,{r:0.95})); far.rotation.x=-Math.PI/2; far.position.set(0,0.2,-980); baseG.add(far);
}
// parked tankers + ground equipment
const parked=[]; for(let i=0;i<10;i++){ const k=tanker(true); k.position.set(-250+i*45,3.0,52); k.rotation.y=Math.PI/2; baseG.add(k); parked.push(k); k.userData.boom.rotation.z=-1.62; }
function vehicle(col,len=7,h=2.6,tank=false){ const g=new THREE.Group(); const m=PM(col,{r:0.55,cc:0.3,noise:150,rep:2}); const cab=rbox(2.2,2.2,2.4,0.2,m); cab.position.set(len/2-1.1,1.7,0); g.add(cab);
  const ws=rbox(0.08,0.9,2.0,0.03,glassD); ws.position.set(len/2,2.2,0); g.add(ws);
  if(tank){ const tk=new THREE.Mesh(new THREE.CapsuleGeometry(1.1,len-4.8,6,16),m); tk.rotation.z=Math.PI/2; tk.position.set(-1.0,1.8,0); g.add(tk); } else { const bx=rbox(len-2.4,h,2.4,0.15,m); bx.position.set(-1.2,h/2+0.6,0); g.add(bx); }
  const ch=rbox(len,0.4,2.2,0.05,darkM); ch.position.y=0.6; g.add(ch);
  for(const x of [len/2-1.2,-len/2+1.2,-len/2+2.4]) for(const z of [-1.1,1.1]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.35,14),darkM); w.rotation.x=Math.PI/2; w.position.set(x,0.5,z); g.add(w); }
  return shadowAll(g); }
[[-215,0x56603a,true],[-125,0xd8d0b8,false],[-35,0x56603a,true],[55,0x3a4a5a,false]].forEach(([x,c,tk],i)=>{ const v=vehicle(c,tk?9:6,2.4,tk); v.position.set(x,0,30); v.rotation.y=(rnd(i)-0.5)*0.6; baseG.add(v); });
for(let i=0;i<14;i++){ const p=person([0x56603a,0x3a4a5a,0xb8a040][i%3],1.1); p.position.set(-260+rnd(i)*330,0,26+rnd(i+4)*30); p.rotation.y=rnd(i+9)*6; baseG.add(p); }
for(let i=0;i<16;i++){ const c=new THREE.Mesh(new THREE.ConeGeometry(0.3,0.8,12),PM(0xd8602a,{r:0.6})); c.position.set(-262+Math.floor(i/2)*45+(i%2)*24,0.4,30); baseG.add(c); }
const baseFlag=poleFlag('us',14); baseFlag.position.set(30,0,100); baseG.add(baseFlag);
// the tanker that lands (hook) and takes off (end)
const TK=tanker(true); scene.add(TK);

/* ---------- B) AFP flight-data desk (night office) ---------- */
const AFP=V(-3000,0,-3000);
const afpG=room(AFP,22,16,8,PM(0x8a8478,{r:0.85,noise:160,rep:2}),PM(0x4a4440,{r:0.7,noise:161,rep:6,bump:0.3}),PM(0x6a665e,{r:0.9}));
const GEO=await (await fetch('geo.json')).json();
const tracker=canvasTex(1280,800,(g,w,h)=>{ g.fillStyle='#0c1a2a'; g.fillRect(0,0,w,h); const P=(lo,la)=>[(lo+88)/14*w,(32-la)/11*h];
  for(const rings of Object.values(GEO)) for(const r of rings){ g.beginPath(); r.forEach(([lo,la],i)=>{ const [x,y]=P(lo,la); i?g.lineTo(x,y):g.moveTo(x,y); }); g.closePath(); g.fillStyle='#22344a'; g.fill(); g.strokeStyle='#5a7a9a'; g.lineWidth=2; g.stroke(); }
  g.strokeStyle='rgba(90,120,150,0.25)'; g.lineWidth=1; for(let i=0;i<14;i++){ g.beginPath(); g.moveTo(i*w/14,0); g.lineTo(i*w/14,h); g.stroke(); } for(let i=0;i<11;i++){ g.beginPath(); g.moveTo(0,i*h/11); g.lineTo(w,i*h/11); g.stroke(); }
  const plane=(x,y,a,c)=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=c; g.beginPath(); g.moveTo(0,-14); g.lineTo(4,-2); g.lineTo(14,4); g.lineTo(4,3); g.lineTo(3,11); g.lineTo(7,14); g.lineTo(-7,14); g.lineTo(-3,11); g.lineTo(-4,3); g.lineTo(-14,4); g.lineTo(-4,-2); g.closePath(); g.fill(); g.restore(); };
  const [mx,my]=P(-82.52,27.85), [jx,jy]=P(-81.88,30.22);
  for(let i=0;i<12;i++){ plane(mx+(rnd(i)-0.5)*70,my+(rnd(i+3)-0.5)*50,rnd(i+6)*6,'#e8c14a'); } for(let i=0;i<9;i++){ plane(jx+(rnd(i+20)-0.5)*60,jy+(rnd(i+23)-0.5)*40,rnd(i+26)*6,'#e8c14a'); }
  for(let i=0;i<5;i++){ const [x,y]=P(-84.5+i*0.4,31.6-i*0.2); g.strokeStyle='rgba(232,193,74,0.5)'; g.setLineDash([6,6]); g.beginPath(); g.moveTo(x,y); g.lineTo(mx,my); g.stroke(); } g.setLineDash([]);
  g.fillStyle='#d8dde4'; g.font='600 24px "IBM Plex Mono"'; g.fillText('MACDILL AFB',mx+40,my+8); g.fillText('CECIL · JAX',jx+40,jy+8); const [hx,hy]=P(-82.38,23.13); g.fillText('LA HABANA',hx-60,hy+30);
  g.fillStyle='#16283c'; g.fillRect(0,0,w,54); g.fillStyle='#e8c14a'; g.font='700 28px "IBM Plex Mono"'; g.fillText('SEGUIMIENTO DE VUELOS · 26-27 DIC',20,37); });
const table=canvasTex(800,800,(g,w,h)=>{ g.fillStyle='#0f1c2c'; g.fillRect(0,0,w,h); g.fillStyle='#e8c14a'; g.font='700 30px "IBM Plex Mono"'; g.fillText('TIPO        DESTINO',30,60);
  const rows=[['KC-135R','MACDILL'],['KC-135R','MACDILL'],['KC-46A','CECIL'],['KC-135R','MACDILL'],['KC-46A','CECIL'],['HC-130J','CAYOS'],['KC-135R','MACDILL'],['C-17A','MACDILL'],['KC-46A','CECIL'],['HC-130J','CAYOS']];
  g.font='600 28px "IBM Plex Mono"'; rows.forEach(([a,b],i)=>{ g.fillStyle=i%2?'#b8c4d0':'#d8dde4'; g.fillText(a.padEnd(12,' ')+b,30,120+i*62); }); });
{ const desk=rbox(10,0.3,4.5,0.06,PM(0x8a7a62,{r:0.5,noise:162,rep:2})); desk.position.set(0,2.8,-3.5); afpG.add(desk); for(const [x,z] of [[-4.7,-5.5],[4.7,-5.5],[-4.7,-1.5],[4.7,-1.5]]){ const l=rbox(0.2,2.8,0.2,0.03,metalM); l.position.set(x,1.4,z); afpG.add(l); }
  const mon=(tex,x,ry)=>{ const g=new THREE.Group(); const fr=rbox(4.6,2.9,0.15,0.06,darkM); g.add(fr); const s=texPlane(tex,4.4,2.75,true); s.position.z=0.08; g.add(s); const st=rbox(0.3,1.2,0.3,0.03,darkM); st.position.set(0,-1.9,-0.1); g.add(st); const ft=rbox(1.4,0.08,0.9,0.03,darkM); ft.position.set(0,-2.5,-0.1); g.add(ft); g.position.set(x,5.45,-4.9); g.rotation.y=ry; afpG.add(shadowAll(g)); };
  mon(tracker,-1.2,0.12); mon(table,3.6,-0.35);
  const kb=rbox(2.4,0.1,0.8,0.03,PM(0x2a2c30,{r:0.5})); kb.position.set(-1,3.0,-2.6); afpG.add(kb); const ms=rbox(0.35,0.12,0.55,0.08,PM(0x2a2c30,{r:0.4})); ms.position.set(0.8,3.0,-2.5); afpG.add(ms);
  const mug=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.24,0.6,20),PM(0x2a5a8a,{r:0.4,cc:0.5})); mug.position.set(-3.8,3.25,-2.4); afpG.add(mug);
  const nb=rbox(1.6,0.12,2.1,0.03,PM(0x7a2a2a,{r:0.6})); nb.position.set(-3.2,3.01,-3.6); nb.rotation.y=0.3; afpG.add(nb);
  const win=texPlane(canvasTex(1000,600,(g,w,h)=>{ g.fillStyle='#141a30'; g.fillRect(0,0,w,h); for(let i=0;i<60;i++){ const bw=20+rnd(i)*50, bh=80+rnd(i+3)*300, x=rnd(i+7)*w; g.fillStyle='#0a0e1c'; g.fillRect(x,h-bh,bw,bh); for(let k=0;k<10;k++) if(rnd(i*11+k)<0.5){ g.fillStyle='rgba(240,200,130,0.8)'; g.fillRect(x+3+rnd(k+i)*(bw-8),h-bh+8+rnd(k*3+i)*(bh-16),4,6); } } }),9,5,true); win.position.set(-10.95,4.6,-1); win.rotation.y=Math.PI/2; afpG.add(win);
  const lp=lampShade(1.6,0x2a3a30,1.0); lp.position.set(-6,8,-6); afpG.add(lp);
  const chair=new THREE.Group(); const se=rbox(2,0.25,2,0.1,PM(0x2a2c30,{r:0.6})); se.position.y=1.8; chair.add(se); const bk=rbox(2,2.4,0.25,0.1,PM(0x2a2c30,{r:0.6})); bk.position.set(0,3.1,0.9); chair.add(bk); const ps=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.12,1.6,8),metalM); ps.position.y=0.9; chair.add(ps); chair.position.set(-0.5,0,0.2); afpG.add(shadowAll(chair));
  for(let i=0;i<3;i++){ const p=texPlane(canvasTex(200,260,(g)=>{ g.fillStyle='#d8d2c4'; g.fillRect(0,0,200,260); for(let k=0;k<9;k++){ g.fillStyle='#8a8a8a'; g.fillRect(16,20+k*24,120+rnd(k+i)*50,7); } }),1.2,1.6); p.rotation.x=-Math.PI/2; p.rotation.z=rnd(i+50)-0.5; p.position.set(2.0+i*0.7,2.97+i*0.004,-2.4); afpG.add(p); }
  shadowAll(afpG); }

/* ---------- C) mid-air refuelling above the clouds ---------- */
const REF=V(0,520,0);
const refG=new THREE.Group(); scene.add(refG);
const RT=tanker(false); refG.add(RT); RT.userData.boom.rotation.z=-1.05;
const FJ=fighter(); FJ.scale.setScalar(1.6); refG.add(FJ);
FJ.position.set(-29.67,-6.75,0);
refG.position.copy(REF);
const clouds=new THREE.Group(); scene.add(clouds); const cloudM=[PM(0xbca898,{r:1.0,noise:250,rep:2,bump:0.4}),PM(0xac988e,{r:1.0,noise:251,rep:2,bump:0.4}),PM(0xc4b2a4,{r:1.0,noise:252,rep:2,bump:0.4})];
for(let i=0;i<150;i++){ const c=new THREE.Group(); const n=6+Math.floor(rnd(i+9)*10); for(let k=0;k<n;k++){ const s=new THREE.Mesh(new THREE.IcosahedronGeometry(5+rnd(i*7+k)*16,3),cloudM[(i+k)%3]); s.position.set((rnd(i+k)-0.5)*70,(rnd(i*3+k)-0.2)*10,(rnd(i*5+k)-0.5)*50); s.scale.set(1+rnd(k+i)*0.8,0.38+rnd(i+k*2)*0.2,1); c.add(s); }
  c.position.set((rnd(i+500)-0.5)*2200,REF.y-70-rnd(i+501)*40,(rnd(i+502)-0.5)*1400-250); clouds.add(c); }
const cfloor=new THREE.Mesh(new THREE.PlaneGeometry(4000,3000),PM(0xb8a49a,{r:1.0,noise:253,rep:30,bump:0.6})); cfloor.rotation.x=-Math.PI/2; cfloor.position.set(0,REF.y-95,-400); clouds.add(cfloor);

/* ---------- D) map: Florida – Cuba ---------- */
const MAPC=V(3000,0,-3000), K=14, LAT0=26.2, LON0=-81.6;
const proj=(lon,lat)=>V(MAPC.x+(lon-LON0)*K*Math.cos(LAT0*Math.PI/180),0,MAPC.z-(lat-LAT0)*K);
const mapG=new THREE.Group(); scene.add(mapG);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(900,900),PM(0x174a66,{r:0.4,cc:0.4,noise:170,rep:10})); sea.rotation.x=-Math.PI/2; sea.position.copy(MAPC).add(V(0,-0.2,0)); mapG.add(sea);
const cCol={'United States of America':0xb8b098,Cuba:0xa8b88a,'The Bahamas':0x9a9a86,Jamaica:0x9a9a86,Haiti:0x9a9a86,Mexico:0x9a9a86};
for(const [n,rings] of Object.entries(GEO)){ for(const r of rings){ const s=new THREE.Shape(); r.forEach(([lo,la],i)=>{ const p=proj(lo,la); const x=p.x-MAPC.x, y=-(p.z-MAPC.z); i?s.lineTo(x,y):s.moveTo(x,y); });
  const h=n==='Cuba'?1.6:(n.startsWith('United')?1.4:0.8); const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:0.12,bevelSize:0.12,bevelSegments:2}); g.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(g,PM(cCol[n]||0x888888,{r:0.75,noise:171,rep:4,bump:0.3})); m.position.copy(MAPC); m.castShadow=m.receiveShadow=true; mapG.add(m); } }
const pinM=(c)=>PM(c,{r:0.4,emissive:c,ei:0.3});
function pin(col){ const g=new THREE.Group(); const c=new THREE.Mesh(new THREE.ConeGeometry(0.9,2.6,16),pinM(col)); c.rotation.x=Math.PI; c.position.y=1.6; g.add(c); const b=new THREE.Mesh(new THREE.SphereGeometry(0.9,16,12),pinM(col)); b.position.y=3.0; g.add(b);
  const r=new THREE.Mesh(new THREE.RingGeometry(1.2,1.6,32),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0.3,transparent:true,side:THREE.DoubleSide})); r.rotation.x=-Math.PI/2; r.position.y=0.12; g.add(r); g.userData.ring=r; return shadowAll(g); }
const PINS={mac:[-82.52,27.85,0xe8b84a],jax:[-81.88,30.22,0xe8b84a],key:[-81.78,24.56,0xd8603a],hav:[-82.38,23.13,0xc83a3a]}; const pinO={};
for(const [k,[lo,la,c]] of Object.entries(PINS)){ const p=pin(c); p.position.copy(proj(lo,la)).add(V(0,1.5,0)); mapG.add(p); pinO[k]=p; }
const txtM=PM(0xd8d4c8,{r:0.5}), txtA=PM(0xe8c070,{r:0.5,emissive:0x3a2a00,ei:0.3});
const T3=[['MACDILL',-84.3,27.85,1.4,txtA],['JACKSONVILLE',-84.3,30.6,1.3,txtA],['CAYO HUESO',-79.9,24.35,1.2,txtM],['LA HABANA',-82.4,22.6,1.4,txtM],['CUBA',-79.2,22.0,3.0,txtM],['FLORIDA',-81.3,28.7,2.4,txtM]];
for(const [s,lo,la,sz,m] of T3){ const t=xtext(s,sz,m,0.3); t.position.copy(proj(lo,la)).add(V(0,3.0,0)); t.rotation.x=-1.0; mapG.add(t); }
const arcMat=PM(0xe07a3a,{r:0.4,emissive:0xe07a3a,ei:0.35});
const sarArc=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pinO.mac.position.clone().add(V(0,3,0)),proj(-82.6,26.3).add(V(0,14,0)),proj(-82.1,25.2).add(V(0,10,0)),pinO.key.position.clone().add(V(0,3,0))]),90,0.35,8),arcMat); mapG.add(sarArc); sarArc.geometry.setDrawRange(0,0); const SARN=sarArc.geometry.index.count;
const distL=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(pinO.key.position.clone().add(V(0,0.6,0)),pinO.hav.position.clone().add(V(0,0.6,0))),20,0.22,8),PM(0xd8d4c8,{r:0.5})); mapG.add(distL);
const dtx=xtext('150 KM',1.3,txtA,0.3); dtx.position.copy(proj(-81.2,23.85)).add(V(0,3,0)); dtx.rotation.x=-1.0; mapG.add(dtx);
const mplanes=[]; for(let i=0;i<10;i++){ const p=new THREE.Group(); const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.25,2.0,4,10),PM(0xd8d4c8,{r:0.5})); b.rotation.z=Math.PI/2; p.add(b); const w=rbox(0.7,0.08,3.2,0.03,PM(0xd8d4c8,{r:0.5})); p.add(w); const tl=rbox(0.4,0.06,1.2,0.02,PM(0xd8d4c8,{r:0.5})); tl.position.x=-1.0; p.add(tl);
  const base=i<6?pinO.mac.position:pinO.jax.position; p.position.copy(base).add(V(2.5+(rnd(i)-0.2)*6,2.2,(rnd(i+3)-0.5)*5)); p.rotation.y=rnd(i+7)*6; mapG.add(shadowAll(p)); mplanes.push(p); }

/* ---------- E) warship off the Cuban coast ---------- */
const SHIP=V(-3000,0,0); const shipG=new THREE.Group(); shipG.position.copy(SHIP); scene.add(shipG);
const hullM=PM(0x6a7076,{r:0.6,m:0.3,noise:180,rep:4,bump:0.25}), deckM=PM(0x3e4246,{r:0.85,noise:181,rep:6});
{ const s=new THREE.Shape(); s.moveTo(-80,-14); s.lineTo(60,-14); s.quadraticCurveTo(78,-12,90,0); s.quadraticCurveTo(78,12,60,14); s.lineTo(-80,14); s.closePath();
  const hg=new THREE.ExtrudeGeometry(s,{depth:16,bevelEnabled:true,bevelThickness:0.4,bevelSize:0.4,bevelSegments:2}); hg.rotateX(-Math.PI/2); const hull=new THREE.Mesh(hg,hullM); hull.position.y=-6; shipG.add(hull);
  const dk=canvasTex(1024,256,(g,w,h)=>{ g.fillStyle='#3e4246'; g.fillRect(0,0,w,h); g.strokeStyle='#c8a83a'; g.lineWidth=4; for(let i=0;i<4;i++){ g.beginPath(); g.arc(120+i*150,128,48,0,7); g.stroke(); } g.strokeStyle='#d0ccc0'; g.setLineDash([20,14]); g.beginPath(); g.moveTo(0,128); g.lineTo(w,128); g.stroke(); });
  const deck=texPlane(dk,138,27); deck.rotation.x=-Math.PI/2; deck.position.set(-10,10.45,0); shipG.add(deck);
  const sup=rbox(26,18,24,0.3,PM(0x7a8086,{r:0.6,m:0.3,noise:182,rep:3})); sup.position.set(68,19,0); shipG.add(sup);
  const brw=windowsTex({cols:10,rows:1,lit:0.5,seed:7,frame:'#6a7076',glass:'#1a2430',light:'#e8c07a'}); const br=texPlane(brw,24,2.4); br.position.set(54.95,25,0); br.rotation.y=-Math.PI/2; shipG.add(br);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.9,16,10),metalM); mast.position.set(70,36,0); shipG.add(mast); const rad=rbox(1,0.6,8,0.1,metalM); rad.position.set(70,40,0); shipG.add(rad);
  const num=texPlane(canvasTex(256,256,(g)=>{ g.fillStyle='#d0ccc0'; g.font='900 220px "Barlow Condensed"'; g.textAlign='center'; g.fillText('4',128,220); }),6,6,false,{transparent:true}); num.position.set(76,4,12.8); num.rotation.y=0.35; shipG.add(num);
  for(const s of [-1,1]){ const rl=rbox(138,0.9,0.15,0.03,metalM); rl.position.set(-10,11.3,s*13.6); shipG.add(rl); }
  function heli(){ const g=new THREE.Group(); const hm=PM(0x2a2e30,{r:0.55,m:0.3}); const b=new THREE.Mesh(new THREE.CapsuleGeometry(1.4,4.5,8,16),hm); b.rotation.z=Math.PI/2; b.position.y=2.0; g.add(b);
    const tb=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.6,7,10),hm); tb.rotation.z=Math.PI/2; tb.position.set(-6,2.6,0); g.add(tb); const tf=rbox(1.2,2.0,0.15,0.05,hm); tf.position.set(-9.2,3.4,0); g.add(tf);
    const gl=new THREE.Mesh(new THREE.SphereGeometry(1.1,14,10),glassD); gl.scale.set(1.2,0.8,1.1); gl.position.set(3.0,2.4,0); g.add(gl);
    for(let k=0;k<4;k++){ const bl=rbox(8,0.06,0.45,0.02,darkM); bl.geometry.translate(4,0,0); bl.rotation.y=k*Math.PI/2+0.4; bl.position.y=3.7; g.add(bl); }
    for(const z of [-1,1]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,0.3,10),darkM); w.rotation.x=Math.PI/2; w.position.set(1.5,0.35,z*1.3); g.add(w); } return shadowAll(g); }
  for(let i=0;i<4;i++){ const h=heli(); h.position.set(-58+i*30,10.5,(i%2?3:-3)); h.rotation.y=0.2; shipG.add(h); }
  for(let i=0;i<8;i++){ const p=person(0x5a6a7a,1.0); p.position.set(-40+i*10,10.5,9-rnd(i)*4); shipG.add(p); }
  const sf=poleFlag('us',6); sf.position.set(-80,10.5,0); shipG.add(sf); shipG.userData.fl=sf; shadowAll(shipG); }
// Cuban coast: green hills, beach, a few houses
const coastG=new THREE.Group(); coastG.position.copy(SHIP); scene.add(coastG);
{ const hg=new THREE.PlaneGeometry(1600,500,160,60); hg.rotateX(-Math.PI/2); const p=hg.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const d=clamp((-z+250)/500); p.setY(i,-2+d*(30+Math.sin(x*0.012)*25+Math.sin(x*0.035+z*0.02)*12)+Math.max(0,d-0.2)*60); } hg.computeVertexNormals();
  const hills=new THREE.Mesh(hg,PM(0x4a6a36,{r:0.95,noise:183,rep:20,bump:0.6})); hills.position.set(0,0,-680); hills.receiveShadow=true; coastG.add(hills);
  const beach=new THREE.Mesh(new THREE.PlaneGeometry(1600,26),PM(0xc8b48a,{r:0.95,noise:184,rep:20})); beach.rotation.x=-Math.PI/2; beach.position.set(0,0.2,-420); coastG.add(beach);
  for(let i=0;i<24;i++){ const b=building(8+rnd(i)*6,7,1+Math.floor(rnd(i+3)*2),[0xd8ccb4,0xc8a890,0xa8c0b8,0xd8b8a0][i%4],i+100); b.position.set(-400+i*36+rnd(i+5)*14,1+rnd(i)*6,-445-rnd(i+6)*30); coastG.add(b); }
  for(let i=0;i<40;i++){ const p=palm(i+40); p.position.set(-500+i*26,0.5,-432-rnd(i)*20); p.scale.setScalar(1.5); coastG.add(p); } }

/* ---------- F) Washington: the White House at dusk ---------- */
const WH=V(0,0,3000); const whG=new THREE.Group(); whG.position.copy(WH); scene.add(whG);
{ const lawn=new THREE.Mesh(new THREE.PlaneGeometry(700,500),PM(0x51703a,{r:0.95,noise:190,rep:40,bump:0.4})); lawn.rotation.x=-Math.PI/2; lawn.receiveShadow=true; whG.add(lawn);
  const wM=PM(0xd4cfc4,{r:0.75,noise:191,rep:3,bump:0.2});
  const wtex=canvasTex(1024,512,(g,w,h)=>{ g.fillStyle='#d4cfc4'; g.fillRect(0,0,w,h); for(let r=0;r<2;r++) for(let c=0;c<11;c++){ const x=24+c*92, y=60+r*230; g.fillStyle='#bdb6a8'; g.fillRect(x-6,y-6,56,140); g.fillStyle=rnd(r*13+c)<0.6?'#e6b870':'#3a4048'; g.fillRect(x,y,44,128); g.strokeStyle='#d4cfc4'; g.lineWidth=4; g.beginPath(); g.moveTo(x+22,y); g.lineTo(x+22,y+128); g.moveTo(x,y+64); g.lineTo(x+44,y+64); g.stroke(); if(r===0){ g.fillStyle='#bdb6a8'; g.beginPath(); g.moveTo(x-8,y-8); g.lineTo(x+22,y-30); g.lineTo(x+52,y-8); g.fill(); } } });
  const fm=PM(0xd4cfc4,{r:0.75}); fm.map=wtex;
  const main=rbox(56,20,26,0.2,wM); main.position.set(0,10,-40); whG.add(main); const fac=new THREE.Mesh(new THREE.PlaneGeometry(55,19),fm); fac.position.set(0,10,-26.95); whG.add(fac);
  const bal=rbox(57,1.6,27,0.1,wM); bal.position.set(0,20.8,-40); whG.add(bal); for(let i=0;i<56;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.22,1.2,8),wM); b.position.set(-27.5+i,22.2,-26.6); whG.add(b); }
  const roof=rbox(50,3,22,0.2,PM(0x7a7a78,{r:0.7})); roof.position.set(0,22.5,-41); whG.add(roof);
  // north portico
  const port=new THREE.Group(); const stp=rbox(20,1.2,8,0.1,wM); stp.position.set(0,0.6,-22); port.add(stp);
  for(let i=0;i<4;i++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.85,18,20),wM); c.position.set(-7.5+i*5,10,-19.5); port.add(c); const cap=rbox(2.2,0.8,2.2,0.1,wM); cap.position.set(-7.5+i*5,19.2,-19.5); port.add(cap); }
  const ent=rbox(20,1.6,9,0.1,wM); ent.position.set(0,20.3,-23.5); port.add(ent);
  const pd=new THREE.Shape(); pd.moveTo(-10.5,0); pd.lineTo(10.5,0); pd.lineTo(0,5); pd.closePath(); const ped=new THREE.Mesh(new THREE.ExtrudeGeometry(pd,{depth:9,bevelEnabled:false}),wM); ped.position.set(0,21.1,-28); port.add(ped);
  const lan=new THREE.Mesh(new THREE.SphereGeometry(0.6,12,10),glowM(0xffd090,1.3)); lan.position.set(0,15.5,-22.5); port.add(lan); const door=rbox(3,6,0.3,0.05,PM(0x4a3a2a,{r:0.5})); door.position.set(0,4,-26.8); port.add(door);
  whG.add(port);
  for(const s of [-1,1]){ const w=rbox(36,9,16,0.2,wM); w.position.set(s*46,4.5,-42); whG.add(w); const wf=new THREE.Mesh(new THREE.PlaneGeometry(35,8),fm); wf.position.set(s*46,4.5,-33.95); whG.add(wf); }
  const fl=poleFlag('us',8); fl.position.set(-1.6,24,-40); whG.add(fl); whG.userData.fl=fl;
  // fountain, drive, trees, fence, lamps
  const fb=new THREE.Mesh(new THREE.CylinderGeometry(9,9.5,1,40),wM); fb.position.set(0,0.5,30); whG.add(fb); const fw=new THREE.Mesh(new THREE.CylinderGeometry(8.4,8.4,0.2,40),new THREE.MeshPhysicalMaterial({color:0x2a4a5a,roughness:0.05,clearcoat:1})); fw.position.set(0,0.9,30); whG.add(fw);
  const jet=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.6,4,10),new THREE.MeshPhysicalMaterial({color:0xb8c8d0,roughness:0.1,transparent:true,opacity:0.6})); jet.position.set(0,2.8,30); whG.add(jet);
  const drv=new THREE.Mesh(new THREE.RingGeometry(30,36,64,1,Math.PI,Math.PI),PM(0x9a948a,{r:0.85,noise:192,rep:10})); drv.rotation.x=-Math.PI/2; drv.position.set(0,0.05,10); whG.add(drv);
  for(let i=0;i<18;i++){ const t=tree(i+300); const a=rnd(i)*Math.PI*2; t.position.set((i<9?-1:1)*(40+rnd(i+1)*60),0,-10+rnd(i+2)*70); t.scale.multiplyScalar(1.8); whG.add(t); }
  const fence=new THREE.Group(); for(let i=0;i<160;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,3,6),PM(0x1a1a1a,{r:0.4,m:0.6})); b.position.set(-80+i,1.5,75); fence.add(b); } const rl=rbox(160,0.15,0.15,0.03,PM(0x1a1a1a,{r:0.4,m:0.6})); rl.position.set(0,2.8,75); fence.add(rl); const rl2=rl.clone(); rl2.position.y=0.4; fence.add(rl2); whG.add(fence);
  for(let i=0;i<6;i++){ const l=new THREE.Group(); const p=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.16,5,8),PM(0x1a1a1a,{r:0.4,m:0.6})); p.position.y=2.5; l.add(p); const b=new THREE.Mesh(new THREE.SphereGeometry(0.35,12,8),glowM(0xffd9a0,1.2)); b.position.y=5.2; l.add(b); l.position.set([-60,-40,-22,22,40,60][i],0,82); whG.add(shadowAll(l)); }
  const st=new THREE.Mesh(new THREE.PlaneGeometry(300,16),PM(0x3a3a3c,{r:0.85,noise:193,rep:20})); st.rotation.x=-Math.PI/2; st.position.set(0,0.04,88); whG.add(st);
  for(let i=0;i<7;i++){ const p=person([0x2a2f38,0x5a4a3a,0x3a4a5a][i%3],1.1); p.position.set(-30+i*9+rnd(i)*4,0,79+rnd(i+2)*3); p.rotation.y=Math.PI+rnd(i)*0.8; whG.add(p); }
  shadowAll(whG); }

/* ---------- G) Havana: the Malecón at sunset ---------- */
const HAB=V(3000,0,3000); const habG=new THREE.Group(); habG.position.copy(HAB); scene.add(habG);
const cars=[];
{ const rd=new THREE.Mesh(new THREE.PlaneGeometry(500,16),PM(0x3a3a3c,{r:0.85,noise:200,rep:30,bump:0.3})); rd.rotation.x=-Math.PI/2; rd.position.set(0,0.04,6); rd.receiveShadow=true; habG.add(rd);
  for(let i=0;i<40;i++){ const ln=new THREE.Mesh(new THREE.PlaneGeometry(4,0.25),PM(0xd0ccc0,{r:0.7})); ln.rotation.x=-Math.PI/2; ln.position.set(-240+i*12,0.07,6); habG.add(ln); }
  const sw=rbox(500,0.4,6,0.05,PM(0xa8a090,{r:0.85,noise:201,rep:30,bump:0.4})); sw.position.set(0,0.2,17); habG.add(sw);
  const wall=rbox(500,1.3,1.4,0.1,PM(0xb8b0a0,{r:0.9,noise:202,rep:40,bump:0.7})); wall.position.set(0,0.85,20.4); habG.add(wall);
  const sw2=rbox(500,0.4,5,0.05,PM(0x9a9284,{r:0.85,noise:203,rep:30})); sw2.position.set(0,0.2,-4.5); habG.add(sw2);
  const bcols=[0xd09a62,0x7aa8a0,0xc06a5a,0xd8b86a,0x8a9ac0,0xd08a9a,0xc8b8a0,0x6a9a8a];
  for(let i=0;i<26;i++){ const g=new THREE.Group(); const fl=3+Math.floor(rnd(i+600)*3), w=12+rnd(i+601)*5, H=fl*4.2, col=bcols[i%8];
    const sh=canvasTex(512,512,(c)=>{ const cc='#'+col.toString(16).padStart(6,'0'); c.fillStyle=cc; c.fillRect(0,0,512,512); for(let k=0;k<500;k++){ c.fillStyle=`rgba(60,40,30,${rnd(i*97+k)*0.12})`; c.fillRect(rnd(k+i)*512,rnd(k*3+i)*512,8,5); }
      for(let k=0;k<3;k++){ const x=40+k*160; c.fillStyle='#e0d8c8'; c.fillRect(x-10,90,120,330); c.fillStyle=rnd(i*5+k)<0.4?'#e6b46a':'#2a3a44'; c.fillRect(x,100,100,310); c.fillStyle='#4a6a5a'; c.fillRect(x,100,26,310); c.fillRect(x+74,100,26,310); } });
    const m=PM(col,{r:0.85,noise:204+i%4,rep:2,bump:0.5}); const fm=PM(col,{r:0.85}); sh.wrapS=sh.wrapT=THREE.RepeatWrapping; sh.repeat.set(1,fl-1); fm.map=sh;
    const b=rbox(w,H,14,0.2,m); b.position.y=H/2; g.add(b); const f=new THREE.Mesh(new THREE.PlaneGeometry(w-0.4,H-5),fm); f.position.set(0,(H+5)/2-0.2,7.02); g.add(f);
    const arc=rbox(w,0.8,4,0.1,PM(0xd8ccb8,{r:0.8})); arc.position.set(0,5,9); g.add(arc); for(let k=0;k<4;k++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.4,4.6,12),PM(0xd8ccb8,{r:0.8})); c.position.set(-w/2+1+k*(w-2)/3,2.5,10.6); g.add(c); }
    for(let f2=1;f2<fl;f2++){ const bl=rbox(w*0.8,0.3,1.4,0.05,PM(0xc8bca8,{r:0.8})); bl.position.set(0,5+f2*4.2-0.4,7.7); g.add(bl); const rl=rbox(w*0.8,0.9,0.08,0.03,PM(0x2a2a2a,{r:0.5,m:0.6})); rl.position.set(0,5+f2*4.2+0.2,8.35); g.add(rl); }
    const cor=rbox(w+0.6,0.8,14.6,0.1,PM(0xd8ccb8,{r:0.8})); cor.position.y=H+0.4; g.add(cor);
    g.position.set(-180+i*14.5,0,-18); habG.add(shadowAll(g)); }
  const ccol=[0xb83a3a,0x3a8ab0,0xd8b040,0x4aa06a,0xc87aa0,0xe0d8c8];
  for(let i=0;i<12;i++){ const g=new THREE.Group(); const m=PM(ccol[i%6],{r:0.25,m:0.4,cc:1}); const chrome=PM(0xc8ccd0,{r:0.15,m:1});
    const b=rbox(5.4,1.0,2.1,0.4,m); b.position.y=0.95; g.add(b); const top=rbox(2.6,0.9,1.9,0.4,m); top.position.set(-0.3,1.85,0); g.add(top); const gl=rbox(2.5,0.7,1.95,0.35,glassD); gl.position.set(-0.3,1.85,0); gl.scale.set(0.97,0.8,1.02); g.add(gl);
    for(const s of [-1,1]){ const fin=rbox(1.2,0.35,0.12,0.05,m); fin.position.set(-2.4,1.55,s*0.95); g.add(fin); } for(const x of [-2.75,2.75]){ const bp=rbox(0.2,0.3,2.2,0.08,chrome); bp.position.set(x,0.6,0); g.add(bp); }
    for(const x of [-1.7,1.7]) for(const z of [-1.0,1.0]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.3,16),darkM); w.rotation.x=Math.PI/2; w.position.set(x,0.42,z); g.add(w); const ww=new THREE.Mesh(new THREE.RingGeometry(0.2,0.32,16),PM(0xd8d4cc,{r:0.5})); ww.position.set(x,0.42,z+Math.sign(z)*0.16); ww.rotation.y=z>0?0:Math.PI; g.add(ww); }
    const hl=new THREE.Mesh(new THREE.CircleGeometry(0.18,12),glowM(0xfff0c8,1.2)); hl.rotation.y=Math.PI/2; hl.position.set(2.72,1.0,0.65); g.add(hl); const hl2=hl.clone(); hl2.position.z=-0.65; g.add(hl2);
    g.userData.lane=i%2; g.userData.x0=(i%2?40:-120)+rnd(i+700)*120+(i%2?i*8:-i*8); g.userData.v=(i%2?-1:1)*(7+rnd(i)*4); g.rotation.y=i%2?Math.PI:0; habG.add(shadowAll(g)); cars.push(g); }
  for(let i=0;i<12;i++){ const p=person([0x2a2f38,0xc8b8a0,0x3a4a5a,0x8a4a3a][i%4],1.1); p.position.set(-120+i*20+rnd(i)*8,1.5,20.4); p.scale.y=0.75; p.rotation.y=Math.PI*(rnd(i)<0.5?0:1); habG.add(p); }
  for(let i=0;i<8;i++){ const l=new THREE.Group(); const p=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,6,8),PM(0x2a2c30,{r:0.4,m:0.7})); p.position.y=3; l.add(p); const b=new THREE.Mesh(new THREE.SphereGeometry(0.3,12,8),glowM(0xffd9a0,1.2)); b.position.set(0,6.1,0); l.add(b); l.position.set(-140+i*40,0.4,-3.5); habG.add(shadowAll(l)); }
  const cf=poleFlag('cu',11); cf.position.set(28,0.4,16.5); habG.add(cf); habG.userData.fl=cf; }
const spray=Smoke({n:18,w:6,h:5,color:0xc8d0d4,seed:41,drift:2}); spray.position.copy(HAB).add(V(10,1.2,21.5)); scene.add(spray);

/* ---------- H) 1962 office: desk, letters, rotary phone ---------- */
const OFF=V(-3000,0,3000);
const panT=canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#5a3c24'; g.fillRect(0,0,w,h); for(let i=0;i<4;i++){ g.strokeStyle='#3e2814'; g.lineWidth=10; g.strokeRect(i*128+12,20,104,472); } for(let i=0;i<400;i++){ g.fillStyle=`rgba(30,15,5,${rnd(i)*0.12})`; g.fillRect(rnd(i+1)*w,rnd(i+2)*h,2,30); } }); panT.wrapS=THREE.RepeatWrapping; panT.repeat.set(6,1);
const panM=PM(0x5a3c24,{r:0.6,noise:210,rep:2}); panM.map=panT;
const offG=room(OFF,24,20,9,panM,PM(0x1f2a48,{r:0.95,noise:211,rep:8,bump:0.3}),PM(0xb8b0a0,{r:0.9}));
const letters=[];
{ const desk=rbox(9,0.35,4.2,0.08,PM(0x4a2a14,{r:0.4,cc:0.5,noise:212,rep:2})); desk.position.set(0,3.1,-4); offG.add(desk); const dbody=rbox(8.6,2.9,3.8,0.08,PM(0x4a2a14,{r:0.45,cc:0.4,noise:212,rep:2})); dbody.position.set(0,1.45,-4); offG.add(dbody);
  const blot=rbox(3.6,0.04,2.4,0.02,PM(0x2a4a2a,{r:0.9})); blot.position.set(0,3.29,-3.8); offG.add(blot);
  const lamp=new THREE.Group(); const lb=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.45,0.15,16),PM(0xb8903a,{r:0.3,m:0.9})); lamp.add(lb); const ls=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.2,8),PM(0xb8903a,{r:0.3,m:0.9})); ls.position.y=0.6; lamp.add(ls);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.4,1.4,20,1,true,0,Math.PI),PM(0x1e5a32,{r:0.3,cc:0.8,side:THREE.DoubleSide})); sh.rotation.z=Math.PI/2; sh.rotation.y=Math.PI/2; sh.position.y=1.25; lamp.add(sh);
  const bulb=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,1.0,8),glowM(0xffd9a0,0.7)); bulb.visible=false; bulb.rotation.z=Math.PI/2; bulb.rotation.y=Math.PI/2; bulb.position.y=1.12; lamp.add(bulb); lamp.position.set(-3.0,3.3,-5.2); offG.add(shadowAll(lamp));
  const ph=new THREE.Group(); const pb=rbox(1.0,0.5,1.2,0.2,PM(0x141414,{r:0.3,cc:0.8})); pb.position.y=0.25; ph.add(pb); const dial=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,0.05,24),PM(0xd8d0c0,{r:0.4})); dial.rotation.x=-0.6; dial.position.set(0,0.42,0.38); ph.add(dial);
  const hs=new THREE.Mesh(new THREE.CapsuleGeometry(0.13,1.2,6,10),PM(0x141414,{r:0.3,cc:0.8})); hs.rotation.z=Math.PI/2; hs.position.y=0.62; ph.add(hs); ph.position.set(3.0,3.28,-5.0); ph.rotation.y=-0.3; offG.add(shadowAll(ph));
  const pen=rbox(1.2,0.15,0.4,0.05,PM(0x2a2a2a,{r:0.3,cc:0.8})); pen.position.set(1.6,3.35,-5.3); offG.add(pen); const ash=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.35,0.15,20),new THREE.MeshPhysicalMaterial({color:0x8a9aa0,roughness:0.1,transmission:0.3})); ash.position.set(3.4,3.35,-3.0); offG.add(ash);
  const L=(head,from,to)=>canvasTex(600,800,(g,w,h)=>{ g.fillStyle='#dcd6c6'; g.fillRect(0,0,w,h); g.fillStyle='#2a2620'; g.font='700 30px "IBM Plex Mono"'; g.fillText(head,40,70); g.font='500 26px "IBM Plex Mono"'; g.fillText('DE: '+from,40,130); g.fillText('A:  '+to,40,170);
    for(let i=0;i<14;i++){ g.fillStyle='#6a665c'; g.fillRect(40,230+i*36,420+rnd(i+(from.length))*100,10); } g.fillStyle='#6a665c'; g.fillRect(320,760-40,200,3); });
  const l1=texPlane(L('27 DE OCTUBRE DE 1962','JOHN F. KENNEDY','NIKITA JRUSHCHOV'),1.5,2.0); l1.rotation.x=-Math.PI/2; l1.rotation.z=0.12; l1.position.set(-0.8,3.32,-3.8); offG.add(l1); letters.push(l1);
  const l2=texPlane(L('28 DE OCTUBRE DE 1962','NIKITA JRUSHCHOV','JOHN F. KENNEDY'),1.5,2.0); l2.rotation.x=-Math.PI/2; l2.rotation.z=-0.1; l2.position.set(0.9,3.34,-3.7); offG.add(l2); letters.push(l2);
  const chair=new THREE.Group(); const cs=rbox(2.4,0.4,2.2,0.15,PM(0x3a2214,{r:0.4,cc:0.5})); cs.position.y=1.9; chair.add(cs); const cb=rbox(2.4,3.2,0.4,0.2,PM(0x3a2214,{r:0.4,cc:0.5})); cb.position.set(0,3.6,-1); chair.add(cb); chair.position.set(0,0,-7.5); offG.add(shadowAll(chair));
  const win=texPlane(canvasTex(800,800,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#141c3a'); gr.addColorStop(1,'#3a3050'); g.fillStyle=gr; g.fillRect(0,0,w,h); g.fillStyle='#0c1020'; g.fillRect(0,h*0.75,w,h*0.25); g.fillStyle='#d8d0c0'; g.beginPath(); g.moveTo(w*0.62,h*0.75); g.lineTo(w*0.635,h*0.2); g.lineTo(w*0.65,h*0.75); g.fill(); }),5,6,true); win.position.set(0,5.3,-9.95); offG.add(win);
  for(const s of [-1,1]){ const cu=new THREE.Mesh(new THREE.BoxGeometry(2.2,8.4,0.5),PM(0xb8903a,{r:0.9,noise:213,rep:2,bump:0.5})); cu.position.set(s*3.8,4.6,-9.6); offG.add(cu); }
  const fl=poleFlag('us',7.5); fl.position.set(-6.5,0,-8.5); offG.add(fl); offG.userData.fl=fl;
  const mapF=texPlane(canvasTex(800,560,(g,w,h)=>{ g.fillStyle='#c8c0a8'; g.fillRect(0,0,w,h); const P=(lo,la)=>[(lo+88)/14*w,(32-la)/11*h]; for(const rings of Object.values(GEO)) for(const r of rings){ g.beginPath(); r.forEach(([lo,la],i)=>{ const [x,y]=P(lo,la); i?g.lineTo(x,y):g.moveTo(x,y); }); g.closePath(); g.fillStyle='#a89870'; g.fill(); g.strokeStyle='#5a4a30'; g.lineWidth=2; g.stroke(); } g.fillStyle='#3a2a1a'; g.font='700 30px "IBM Plex Mono"'; g.fillText('CARIBE · 1962',30,520); }),5,3.5); mapF.position.set(11.95,5.2,-3); mapF.rotation.y=-Math.PI/2; offG.add(mapF);
  const lp=lampShade(1.2,0x3a2a1a,0.9); lp.position.set(4,9,-7); offG.add(lp);
  shadowAll(offG); }

/* ---------- I) Cuban port, 1962: Soviet freighter leaves with missiles on deck ---------- */
const PORT=V(0,0,-3000); const portG=new THREE.Group(); portG.position.copy(PORT); scene.add(portG);
const frG=new THREE.Group(); portG.add(frG);
{ const pier=rbox(240,3,26,0.2,PM(0x8a8478,{r:0.9,noise:220,rep:20,bump:0.5})); pier.position.set(0,1.5,-30); portG.add(pier);
  const land=new THREE.Mesh(new THREE.PlaneGeometry(900,400),PM(0x7a7a5a,{r:0.95,noise:221,rep:30})); land.rotation.x=-Math.PI/2; land.position.set(0,2.9,-243); portG.add(land);
  for(let i=0;i<5;i++){ const w=new THREE.Group(); const b=rbox(36,10,18,0.2,PM(0xa89a80,{r:0.9,noise:222,rep:3,bump:0.4})); b.position.y=5; w.add(b); const r=new THREE.Mesh(new THREE.CylinderGeometry(10,10,36,24,1,false,0,Math.PI),PM(0x8a5a40,{r:0.8,m:0.4,noise:223,rep:6})); r.rotation.z=Math.PI/2; r.scale.set(1,1,0.9); r.position.y=10; r.rotation.y=Math.PI/2; r.rotation.set(0,0,Math.PI/2); w.add(r); w.position.set(-160+i*70,3,-70); portG.add(shadowAll(w)); }
  for(let i=0;i<3;i++){ const c=new THREE.Group(); for(const x of [-4,4]){ const l=rbox(1,26,1,0.05,PM(0x3a3a36,{r:0.6,m:0.6})); l.position.set(x,13,0); c.add(l); } const bm=rbox(30,1.4,1.4,0.05,PM(0x3a3a36,{r:0.6,m:0.6})); bm.position.set(10,26,0); c.add(bm); c.position.set(-90+i*90,3,-36); portG.add(shadowAll(c)); }
  for(let i=0;i<22;i++){ const p=palm(i+80); p.position.set(-280+i*26,3,-110-rnd(i)*20); p.scale.setScalar(1.4); portG.add(p); }
  for(let i=0;i<18;i++){ const b=building(14+rnd(i)*8,12,2+Math.floor(rnd(i+5)*4),[0xd8c8a8,0xc8b090,0xb8c8b8,0xd8b8a0][i%4],i+130); b.position.set(-300+i*36,3,-150-rnd(i+2)*40); portG.add(b); }
  // freighter
  const s=new THREE.Shape(); s.moveTo(-60,-10); s.lineTo(45,-10); s.quadraticCurveTo(60,-8,70,0); s.quadraticCurveTo(60,8,45,10); s.lineTo(-60,10); s.quadraticCurveTo(-66,0,-60,-10);
  const hg=new THREE.ExtrudeGeometry(s,{depth:11,bevelEnabled:true,bevelThickness:0.3,bevelSize:0.3,bevelSegments:2}); hg.rotateX(-Math.PI/2); const hull=new THREE.Mesh(hg,PM(0x24262a,{r:0.6,noise:224,rep:4,bump:0.3})); hull.position.y=-5; frG.add(hull);
  const wl=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:2,bevelEnabled:false}),PM(0x8a2a22,{r:0.7})); wl.geometry.rotateX(-Math.PI/2); wl.position.y=-5.6; wl.scale.set(1.004,1,1.02); frG.add(wl);
  const dk=new THREE.Mesh(new THREE.PlaneGeometry(126,19.4),PM(0x6a5a4a,{r:0.9,noise:225,rep:8})); dk.rotation.x=-Math.PI/2; dk.position.set(2,6.35,0); frG.add(dk);
  const sup=rbox(16,12,18,0.3,PM(0xd0c8b8,{r:0.7,noise:226,rep:2})); sup.position.set(-48,12,0); frG.add(sup); const swin=texPlane(windowsTex({cols:8,rows:1,lit:0.3,seed:3,frame:'#d0c8b8',glass:'#2a3440',light:'#e8c07a'}),16,2); swin.position.set(-39.95,15,0); swin.rotation.y=Math.PI/2; frG.add(swin);
  const fun=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.6,8,20),PM(0x2a2a2a,{r:0.6})); fun.position.set(-50,21.5,0); frG.add(fun); const band=new THREE.Mesh(new THREE.CylinderGeometry(2.35,2.35,1.6,20),PM(0xa82a22,{r:0.6})); band.position.set(-50,23.5,0); frG.add(band);
  for(let i=0;i<4;i++){ const mz=i%2?3.5:-3.5; const m=new THREE.Mesh(new THREE.CapsuleGeometry(1.1,17,8,16),PM(0x7a7a52,{r:0.95,noise:227+i,rep:2,bump:0.6})); m.rotation.z=Math.PI/2; m.position.set(-18+Math.floor(i/2)*30,7.7,mz); frG.add(m);
    for(let k=0;k<4;k++){ const st=rbox(0.3,0.2,2.4,0.02,PM(0x4a4a3a,{r:0.8})); st.position.set(m.position.x-7+k*4.6,8.85,mz); frG.add(st); } }
  for(let i=0;i<3;i++){ const mst=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.5,16,8),PM(0xb8b0a0,{r:0.6})); mst.position.set(-30+i*35,14,0); frG.add(mst); const bm=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.25,12,8),PM(0xb8b0a0,{r:0.6})); bm.rotation.z=1.0; bm.position.set(-26+i*35,12,0); frG.add(bm); }
  const sov=texPlane(canvasTex(300,200,(g)=>{ g.fillStyle='#c0201a'; g.fillRect(0,0,300,200); g.fillStyle='#d8b040'; g.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, r=k%2?6:15; g.lineTo(50+Math.cos(a)*r,40+Math.sin(a)*r); } g.closePath(); g.fill(); }),3.3,2.2,false,{side:THREE.DoubleSide}); sov.position.set(-58,13,0); frG.add(sov);
  frG.position.set(0,0,0); shadowAll(frG);
  // US destroyer on the horizon
  const ds=new THREE.Group(); const dh=rbox(90,6,10,0.3,PM(0x6a7076,{r:0.6})); dh.position.y=1; ds.add(dh); const dsu=rbox(20,8,8,0.3,PM(0x7a8086,{r:0.6})); dsu.position.set(10,8,0); ds.add(dsu); const dm=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.6,12,8),metalM); dm.position.set(10,18,0); ds.add(dm);
  ds.position.set(80,0,420); portG.add(shadowAll(ds)); }


/* ---------- strike on the port of Havana (night) ---------- */
const F1=fighter(), F2=fighter(); F1.scale.setScalar(1.6); F2.scale.setScalar(1.6); scene.add(F1); scene.add(F2);
for(const f of [F1,F2]){ const ab=Fire({n:8,w:0.4,h:1.6,light:false,seed:7,heat:0.7}); ab.rotation.z=Math.PI/2; ab.position.set(-5.0,0,0); f.add(ab); f.userData.ab=ab; }
const HITS=[1.0,1.3,1.6,1.9];
const WAREH=[0,1,2,3].map(i=>PORT.clone().add(V(-160+i*70,24,-70)));
const MIS=WAREH.map(()=>{ const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.25,1.8,6,10),darkM); b.rotation.z=Math.PI/2; g.add(b); const gl=new THREE.Mesh(new THREE.SphereGeometry(0.35,10,8),glowM(0xffb060,1.5)); gl.position.x=-1.2; g.add(gl); scene.add(g); return g; });
const FIRES=WAREH.map((p,i)=>{ const f=Fire({n:40,w:18,h:16,light:true,seed:50+i,heat:0.8}); f.position.copy(p).add(V(0,-1,0)); scene.add(f); return f; });
const SMK=WAREH.map((p,i)=>{ const s=Smoke({n:22,w:11,h:75,color:0x2a2624,seed:60+i,drift:9}); s.position.copy(p).add(V(0,2,0)); scene.add(s); return s; });
const FLASH=new THREE.PointLight(0xffa860,0,400,1.2); scene.add(FLASH);
const COL=Smoke({n:30,w:40,h:220,color:0x3a3634,seed:77,drift:25}); COL.position.copy(HAB).add(V(-300,0,-520)); scene.add(COL);
/* ---------- FX list ---------- */
const FXL=[spray,F1.userData.ab,F2.userData.ab,...FIRES,...SMK,COL];
