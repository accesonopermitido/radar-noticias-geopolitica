distG.position.y=1.0;

/* ---------- glowing lights + volumetric light on the ships and the coast ---------- */
addHalos(WS,1.4,1.3); addHalos(CR,0.9,1.1);
WS.traverse(m=>{ if(m.isMesh && m.geometry.type==='SphereGeometry' && m.geometry.parameters.radius===0.12) m.children.forEach(h=>h.scale.multiplyScalar(0.55)); });
// floodlights on the superstructure lighting the flight deck (volumetric cones)
const flood=[]; for(const s of [-1,1]){ const c=volCone(0xffe2b0,14,5.2,0.10); WS.add(c); c.aim(V(5.5,13.0,s*3.2),V(-8,7.8,s*1.0)); flood.push(c);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,8),glowM(0xffe8c0,3)); lamp.position.set(5.5,13.0,s*3.2); WS.add(lamp); lamp.add(halo(0xffe8c0,2.2,1.2));
  const sl=new THREE.SpotLight(0xffe2b0,40,30,0.55,0.6,1.5); sl.position.set(5.5,13.0,s*3.2); sl.target.position.set(-8,7.8,s*1.0); WS.add(sl); WS.add(sl.target); }
// searchlight on the bridge wing sweeping the water
const search=volCone(0xdfeaff,90,7,0.07); WS.add(search); const searchLamp=new THREE.Mesh(new THREE.SphereGeometry(0.3,12,8),glowM(0xeef4ff,3.2)); searchLamp.position.set(12.4,12.4,4.6); WS.add(searchLamp); searchLamp.add(halo(0xdfeaff,3,1.3));
// heli anti-collision beacons
WS.userData.helis.forEach(h=>{ const b=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,6),glowM(0xff2a1a,3)); b.position.set(-1.8,0.55,0); h.add(b); const hb=halo(0xff3a2a,1.1,1.3); b.add(hb); h.userData.beacon=b; });
// beach promenade lamps (their reflections run across the water)
const promen=[]; for(let i=0;i<16;i++){ const x=-180+i*24; const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.16,6,8),PM(0x2a2c30,{r:0.5,m:0.7})); pole.position.set(x,3.6,COAST-2); scene.add(pole);
  const l=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,8),glowM(0xffc37a,3)); l.position.set(x,6.7,COAST-2); scene.add(l); l.add(halo(0xffb060,3.4,1.2)); promen.push(l); }

/* ======================================================================
   COMANDO SUR · Doral (Miami) · hora azul
   ====================================================================== */
const SUR=V(3000,0,0); const surG=new THREE.Group(); surG.position.copy(SUR); scene.add(surG);
{ const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),PBR('grass',{rep:60,ns:1.2})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; surG.add(ground);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(600,16),PBR('asphalt',{rep:40,rep2:1})); road.rotation.x=-Math.PI/2; road.position.set(0,0.03,40); road.receiveShadow=true; surG.add(road);
  for(let i=0;i<30;i++){ const d=new THREE.Mesh(new THREE.PlaneGeometry(3,0.25),new THREE.MeshStandardMaterial({color:0xe8e2c8,roughness:0.7})); d.rotation.x=-Math.PI/2; d.position.set(-290+i*20,0.05,40); surG.add(d); }
  const plaza=new THREE.Mesh(new THREE.PlaneGeometry(90,30),PBR('concrete',{rep:8,rep2:3})); plaza.rotation.x=-Math.PI/2; plaza.position.set(0,0.04,14); plaza.receiveShadow=true; surG.add(plaza);
  // main building: concrete frame + reflective glass curtain wall with lit offices
  const glass=new THREE.MeshPhysicalMaterial({color:0x1a2a3a,metalness:0.85,roughness:0.06,envMapIntensity:1.3});
  const offT=windowsTex({cols:18,rows:5,lit:0.72,seed:21,frame:'#3a4450',glass:'#1a2633',light:'#e8b878'}); offT.wrapS=offT.wrapT=THREE.RepeatWrapping;
  const offM=new THREE.MeshStandardMaterial({map:offT,emissiveMap:offT,emissive:0xffffff,emissiveIntensity:0.75,roughness:0.15,metalness:0.2,transparent:true,opacity:0.95});
  const conc=PBR('concrete',{color:0xd8d4ca,rep:2});
  const B1=new THREE.Group(); surG.add(B1); B1.position.set(0,0,-14);
  B1.add(box(70,22,24,conc,0,11,0)); const gw=box(66,19,0.3,glass,0,11.5,12.1); B1.add(gw);
  const ow=new THREE.Mesh(new THREE.PlaneGeometry(65.6,18.6),offM); ow.position.set(0,11.5,12.27); B1.add(ow);
  for(let i=0;i<=11;i++){ B1.add(box(0.5,19.5,0.8,conc,-33+i*6,11.5,12.3)); } for(let f=0;f<=5;f++) B1.add(box(67,0.45,0.9,conc,0,2.0+f*3.8,12.3));
  B1.add(box(30,0.6,8,conc,0,6.2,15.6)); for(const x of [-13,13]) B1.add(box(0.7,6,0.7,conc,x,3.0,19));   // entrance canopy
  const door=new THREE.Mesh(new THREE.PlaneGeometry(10,4.6),new THREE.MeshStandardMaterial({color:0xffe6b8,emissive:0xffd9a0,emissiveIntensity:0.7})); door.position.set(0,2.3,12.5); B1.add(door);
  const wing=box(30,14,40,conc,-48,7,8); surG.add(wing); const ww=new THREE.Mesh(new THREE.PlaneGeometry(38,11),offM); ww.position.set(-32.9,7.2,8); ww.rotation.y=Math.PI/2; surG.add(ww);
  for(let i=0;i<6;i++){ const x=-28+i*11.2; const c=volCone(0xffe8c8,16,4.5,0.05); c.aim(V(x,0.3,4),V(x,20,-1)); surG.add(c); const sl=new THREE.SpotLight(0xffe8c8,60,40,0.5,0.6,1.4); sl.position.set(x,0.4,5); sl.target.position.set(x,16,-2); surG.add(sl); surG.add(sl.target); }
  // monument sign
  const sc=document.createElement('canvas'); sc.width=1024; sc.height=256; { const g=sc.getContext('2d'); g.fillStyle='#d8d2c4'; g.fillRect(0,0,1024,256); g.fillStyle='#1d2430'; g.textAlign='center'; g.font='700 74px "Barlow Condensed"'; g.fillText('U.S. SOUTHERN COMMAND',512,112); g.font='600 40px "IBM Plex Mono"'; g.fillText('DORAL · FLORIDA',512,186); }
  const st=new THREE.CanvasTexture(sc); st.colorSpace=THREE.SRGBColorSpace; const sign=box(16,3.4,1.2,PBR('stone',{rep:1}),14,1.7,30); surG.add(sign);
  const sf=new THREE.Mesh(new THREE.PlaneGeometry(15,3.2),new THREE.MeshStandardMaterial({map:st,roughness:0.6})); sf.position.set(14,1.75,30.62); surG.add(sf);
  // flags lit by ground uplights (volumetric)
  surG.userData.flags=[]; for(let i=0;i<3;i++){ const x=-6+i*6; const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.14,14,10),PM(0xd8dce0,{r:0.25,m:0.9})); pole.position.set(x,7,26); surG.add(pole);
    const fg=new THREE.PlaneGeometry(4.4,2.4,24,8); const fl=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({map:flagTex('us'),side:THREE.DoubleSide,roughness:0.8})); fl.position.set(x+2.3,12.6,26); surG.add(fl); fl.userData.base=fg.attributes.position.array.slice(); surG.userData.flags.push(fl);
    const up=volCone(0xfff0d0,13,2.6,0.09); up.aim(V(x+0.8,0.2,27.5),V(x+1.4,13,26)); surG.add(up); const ul=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,6),glowM(0xfff0d0,3)); ul.position.set(x+0.8,0.25,27.5); surG.add(ul); ul.add(halo(0xfff0d0,1.4,1.2));
    const sl=new THREE.SpotLight(0xfff0d0,30,20,0.35,0.5,1.5); sl.position.set(x+0.8,0.3,27.5); sl.target.position.set(x+1.6,12.5,26); surG.add(sl); surG.add(sl.target); }
  // street lamps along the road
  for(let i=0;i<8;i++){ const x=-70+i*20; surG.add(new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.2,9,8),PM(0x3a3d42,{r:0.5,m:0.7})).translateX(x).translateY(4.5).translateZ(33));
    const arm=box(2.4,0.2,0.2,PM(0x3a3d42,{r:0.5,m:0.7}),x+1.1,9,33); surG.add(arm); const l=new THREE.Mesh(new THREE.SphereGeometry(0.28,10,8),glowM(0xffc07a,3)); l.position.set(x+2.2,8.8,33); surG.add(l); l.add(halo(0xffb060,3,1.2));
    const vc=volCone(0xffc07a,9,3.4,0.06); vc.aim(V(x+2.2,8.7,33),V(x+2.2,0,34)); surG.add(vc); const pl=new THREE.PointLight(0xffb060,18,22,1.6); pl.position.set(x+2.2,8.4,33); surG.add(pl); }
  for(let i=0;i<10;i++){ const p=palm(8+rnd(i+40)*3,i+40); p.position.set(-40+i*9+(i>4?14:0),0,22+rnd(i)*2); surG.add(p); }
  for(let i=0;i<6;i++){ const car=new THREE.Group(); car.add(rbox(4.2,1.1,1.9,0.35,PBR('paint',{color:[0x1c2330,0xb8bcc2,0x6a1a1a][i%3],rep:0.3,cc:0.9,m:0.5,seed:60+i}),0,0.75,0)); car.add(rbox(2.3,0.8,1.7,0.3,new THREE.MeshPhysicalMaterial({color:0x0e141c,metalness:0.6,roughness:0.08}),-0.2,1.55,0)); car.position.set(-55+i*7.5,0,4); car.rotation.y=Math.PI/2; surG.add(shadowAll(car)); }
}

/* ======================================================================
   PENTÁGONO · Arlington · atardecer
   ====================================================================== */
const PEN=V(-3000,0,0); const penG=new THREE.Group(); penG.position.copy(PEN); scene.add(penG);
{ const ground=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),PBR('grass',{rep:120,ns:1})); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; penG.add(ground);
  const pent=(r)=>{ const s=[]; for(let i=0;i<5;i++){ const a=Math.PI/2+i*2*Math.PI/5; s.push(new THREE.Vector2(Math.cos(a)*r,Math.sin(a)*r)); } return s; };
  const facT=(()=>{ const cv=document.createElement('canvas'); cv.width=1024; cv.height=256; const g=cv.getContext('2d'); g.fillStyle='#cbbf9f'; g.fillRect(0,0,1024,256);
    for(let f=0;f<5;f++) for(let c=0;c<64;c++){ const lit=Math.abs(Math.sin((f*31+c*17)*12.9898))%1<0.45; g.fillStyle=lit?'#ffd38a':'#3a3f48'; g.fillRect(c*16+4,f*50+14,8,24); }
    const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();
  const facM=new THREE.MeshStandardMaterial({map:facT,emissiveMap:facT,emissive:0xffffff,emissiveIntensity:0.0,roughness:0.8});
  facM.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance=texture2D(emissiveMap,vEmissiveMapUv).rgb; totalEmissiveRadiance*=step(0.75,totalEmissiveRadiance.r)*step(0.5,totalEmissiveRadiance.g)*1.1;'); };
  facM.emissiveIntensity=1;
  const roofM=PBR('roof',{color:0xb4b2aa,rep:0.05});
  const rings=[[62,53],[51,44.5],[42.5,36],[34,27.5],[25.5,19]];   // circumradius outer/inner per ring
  rings.forEach(([ro,ri],i)=>{ const sh=new THREE.Shape(pent(ro)); sh.holes.push(new THREE.Path(pent(ri).reverse())); const h=6.6;
    const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}); g.rotateX(-Math.PI/2);
    // side UVs: u along the wall (world units), v up
    const p=g.attributes.position, uv=g.attributes.uv, nm=g.attributes.normal; g.computeVertexNormals();
    for(let k=0;k<p.count;k++){ const ny=g.attributes.normal.getY(k); if(Math.abs(ny)<0.5){ const x=p.getX(k), z=p.getZ(k); const a=Math.atan2(z,x); uv.setXY(k,(a*ro)/64, p.getY(k)/h); } else uv.setXY(k,p.getX(k)*0.05,p.getZ(k)*0.05); }
    const m=new THREE.Mesh(g,[roofM,facM]); m.castShadow=m.receiveShadow=true; penG.add(m);
    const cap=new THREE.Mesh(new THREE.ShapeGeometry(sh),roofM); cap.rotation.x=-Math.PI/2; cap.position.y=h+0.02; cap.receiveShadow=true; penG.add(cap); });
  // connecting corridors (spokes)
  const court=new THREE.Mesh(new THREE.CircleGeometry(19,5),PBR('grass',{rep:6})); court.rotation.x=-Math.PI/2; court.rotation.z=Math.PI/2; court.position.y=0.05; penG.add(court);
  penG.add(box(4,2.4,4,PBR('concrete',{color:0xb8a888,rep:0.5}),0,1.2,0));
  for(let i=0;i<14;i++){ const tr=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,1),PBR('grass',{color:0x3c6a30,rep:0.5})); const a=i/14*6.283; tr.position.set(Math.cos(a)*12,1.8,Math.sin(a)*12); penG.add(tr); }
  // parking lots, roads with traffic, river
  const lotT=(()=>{ const cv=document.createElement('canvas'); cv.width=cv.height=512; const g=cv.getContext('2d'); g.fillStyle='#34363a'; g.fillRect(0,0,512,512); g.fillStyle='#d8d4c0'; for(let r=0;r<8;r++) for(let c=0;c<32;c++) g.fillRect(c*16,r*64+8,2,40);
    for(let r=0;r<8;r++) for(let c=0;c<32;c++) if(Math.abs(Math.sin((r*13+c*7)*91.3))%1<0.55){ g.fillStyle=['#2a3140','#b9bdc2','#7a1f1f','#e6e6e6','#1a1a1a'][(r+c)%5]; g.fillRect(c*16+4,r*64+12,9,32); }
    const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();
  for(const [x,z,w,d] of [[-110,40,90,110],[105,60,80,90],[0,-120,140,50]]){ const t=lotT.clone(); t.needsUpdate=true; t.repeat.set(w/40,d/40); const l=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,roughness:0.85})); l.rotation.x=-Math.PI/2; l.position.set(x,0.04,z); l.receiveShadow=true; penG.add(l); }
  const hw=new THREE.Mesh(new THREE.PlaneGeometry(1400,22),PBR('asphalt',{rep:80,rep2:1.2})); hw.rotation.x=-Math.PI/2; hw.rotation.z=0.5; hw.position.set(0,0.05,150); penG.add(hw);
  const riv=new THREE.Mesh(new THREE.PlaneGeometry(1400,140),new THREE.MeshPhysicalMaterial({color:0x1a3040,roughness:0.08,metalness:0.1,envMapIntensity:1.4})); riv.rotation.x=-Math.PI/2; riv.rotation.z=0.5; riv.position.set(-150,0.03,330); penG.add(riv);
  penG.userData.cars=[]; for(let i=0;i<40;i++){ const dir=i%2?1:-1; const l=new THREE.Mesh(new THREE.SphereGeometry(0.35,6,4),glowM(dir>0?0xfff0d0:0xff3020,3)); l.add(halo(dir>0?0xfff0d0:0xff3020,4,1.1)); penG.add(l); penG.userData.cars.push({m:l,o:rnd(i)*1400,dir,lane:dir*(3+(i%4<2?0:3))}); }
  penG.add(shadowAll(new THREE.Group()));
}

/* ======================================================================
   MONTEGO BAY, 10 dic 1982 · sala de la firma (luz volumétrica de ventanas)
   ====================================================================== */
const TRT=V(0,0,3000); const trG=new THREE.Group(); trG.position.copy(TRT); scene.add(trG);
const hallLights=[];
{ const RW=44, RD=26, RH=12;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(RW,RD),PBR('carpet',{color:0x34507a,rep:8})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; trG.add(floor);
  const plaster=PBR('concrete',{color:0xe6dccb,rep:3}), wood=PBR('wood',{color:0x6a4426,rep:2,rep2:0.5,cc:0.5,ccr:0.25});
  const back=box(RW,RH,0.4,plaster,0,RH/2,-RD/2); back.receiveShadow=true; trG.add(back);
  trG.add(box(RW,3.2,0.5,wood,0,1.6,-RD/2+0.3));
  const right=box(0.4,RH,RD,plaster,RW/2,RH/2,0); right.receiveShadow=true; trG.add(right); trG.add(box(0.5,3.2,RD,wood,RW/2-0.3,1.6,0));
  const ceil=box(RW,0.4,RD,plaster,0,RH,0); trG.add(ceil);
  // left wall with tall windows (bright Caribbean daylight outside)
  const winM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.0,0.96,0.86).multiplyScalar(1.6),toneMapped:true});
  for(let i=0;i<5;i++){ const z=-RD/2+3+i*5; trG.add(box(0.4,RH,1.6,plaster,-RW/2,RH/2,z-2.5)); const w=new THREE.Mesh(new THREE.PlaneGeometry(3.2,7.4),winM); w.position.set(-RW/2-0.1,6.2,z); w.rotation.y=Math.PI/2; trG.add(w);
    for(let k=1;k<3;k++) trG.add(box(0.25,0.12,3.2,wood,-RW/2+0.1,6.2-3.7+k*2.47,z)); trG.add(box(0.25,7.4,0.12,wood,-RW/2+0.1,6.2,z));
    trG.add(box(0.4,2.4,3.4,plaster,-RW/2,1.2,z)); trG.add(box(0.4,2.2,3.4,plaster,-RW/2,RH-1.1,z));
    const beam=volBeam(0xfff0d8,30,3.0,7.2,0.3); beam.aim(V(-RW/2+0.2,7.6,z),V(-RW/2+26,-1.5,z+2)); trG.add(beam); }
  trG.add(box(0.4,RH,3,plaster,-RW/2,RH/2,RD/2-1.5));
  const sunIn=new THREE.DirectionalLight(0xfff0d8,3.2); sunIn.position.set(-40,14,-3); sunIn.target.position.set(0,0,4); sunIn.castShadow=true; sunIn.shadow.mapSize.set(2048,2048);
  Object.assign(sunIn.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:120}); sunIn.shadow.bias=-0.0005; trG.add(sunIn); trG.add(sunIn.target); trG.userData.sun=sunIn;
  const fill=new THREE.PointLight(0xffe2c0,25,40,1.4); fill.position.set(6,9,6); trG.add(fill); trG.userData.fill=fill;
  // back-wall banner + emblem
  const bc=document.createElement('canvas'); bc.width=2048; bc.height=360; { const g=bc.getContext('2d'); g.fillStyle='#2a5a9a'; g.fillRect(0,0,2048,360); g.fillStyle='#f4efe2'; g.textAlign='center';
    g.font='700 96px "Barlow Condensed"'; g.fillText('TERCERA CONFERENCIA DE LAS NACIONES UNIDAS',1024,140); g.font='700 96px "Barlow Condensed"'; g.fillText('SOBRE EL DERECHO DEL MAR · MONTEGO BAY 1982',1024,270); }
  const bt=new THREE.CanvasTexture(bc); bt.colorSpace=THREE.SRGBColorSpace; const ban=new THREE.Mesh(new THREE.PlaneGeometry(28,4.9),new THREE.MeshStandardMaterial({map:bt,roughness:0.9})); ban.position.set(0,8.6,-RD/2+0.25); trG.add(ban);
  // flags on poles behind the table
  const fcols=[['#2a5a9a','#f4efe2'],['#000','#ffd200','#009b3a'],['#ce1126','#fff','#ce1126'],['#002395','#fff','#ed2939'],['#006847','#fff','#ce1126'],['#c60b1e','#ffc400','#c60b1e'],['#fff','#d52b1e']];
  fcols.forEach((cs,i)=>{ const cv=document.createElement('canvas'); cv.width=200; cv.height=300; const g=cv.getContext('2d'); cs.forEach((c,k)=>{ g.fillStyle=c; g.fillRect(0,k*300/cs.length,200,300/cs.length+1); });
    if(i===0){ g.strokeStyle='#f4efe2'; g.lineWidth=6; g.beginPath(); g.arc(100,150,46,0,7); g.stroke(); g.beginPath(); g.moveTo(54,150); g.lineTo(146,150); g.moveTo(100,104); g.lineTo(100,196); g.stroke(); }
    const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; const x=-12+i*4;
    trG.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.08,7.5,8),PM(0xc8a24a,{r:0.3,m:1})).translateX(x).translateY(3.75).translateZ(-RD/2+2.2));
    const fg=new THREE.PlaneGeometry(1.5,2.6,6,12); fg.translate(0.75,0,0); const p=fg.attributes.position; for(let k=0;k<p.count;k++){ const xx=p.getX(k); p.setZ(k,Math.sin(xx*3+i)*0.18*xx); } fg.computeVertexNormals();
    const f=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:0.85})); f.position.set(x+0.06,5.8,-RD/2+2.2); f.rotation.y=-0.5; f.castShadow=true; trG.add(f); });
  // head table with green cloth, chairs, microphones, name cards
  const cloth=PBR('cloth',{color:0x1e5a3a,rep:4}); const table=rbox(22,1.1,3.2,0.12,cloth,0,2.05,-4); table.castShadow=table.receiveShadow=true; trG.add(table);
  trG.add(box(21.6,1.9,2.8,cloth,0,0.95,-4));
  for(let i=0;i<7;i++){ const x=-9+i*3; const ch=new THREE.Group(); ch.add(rbox(1.3,0.25,1.2,0.08,wood,0,1.35,0)); ch.add(rbox(1.3,2.2,0.2,0.08,PBR('cloth',{color:0x6a2a2a,rep:1}),0,2.5,-0.55)); for(const [dx,dz] of [[-0.55,-0.5],[0.55,-0.5],[-0.55,0.5],[0.55,0.5]]) ch.add(box(0.1,1.3,0.1,wood,dx,0.65,dz)); ch.position.set(x,0,-6.4); trG.add(shadowAll(ch));
    const mic=new THREE.Group(); mic.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.2,0.06,16),PM(0x1a1a1a,{r:0.3,m:0.8}))); const st=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.9,6),PM(0x9a9a9a,{r:0.2,m:1})); st.position.y=0.45; st.rotation.x=0.4; mic.add(st);
    mic.position.set(x+0.5,2.62,-3.4); trG.add(mic);
    const nc=box(1.2,0.4,0.05,PM(0xf2ede0,{r:0.8}),x-0.4,2.82,-2.75); nc.rotation.x=-0.25; trG.add(nc); }
  // the Convention: an open bound volume + pen on the table (lit by a window shaft)
  const bookG=new THREE.Group(); bookG.position.set(-0.4,2.62,-3.2); bookG.rotation.y=0.12; trG.add(bookG); trG.userData.book=bookG;
  const cover=PBR('cloth',{color:0x1f4f9a,rep:1}); bookG.add(rbox(3.4,0.12,2.3,0.04,cover,0,0,0));
  const pageT=(left)=>{ const cv=document.createElement('canvas'); cv.width=512; cv.height=700; const g=cv.getContext('2d'); g.fillStyle='#f3eedf'; g.fillRect(0,0,512,700); g.fillStyle='#2a2a2a';
    if(left){ g.font='700 34px "Barlow Condensed"'; g.textAlign='center'; g.fillText('CONVENCIÓN DE LAS NACIONES UNIDAS',256,90); g.fillText('SOBRE EL DERECHO DEL MAR',256,132); g.font='600 26px "IBM Plex Mono"'; g.fillText('PARTE II · MAR TERRITORIAL',256,200); g.textAlign='left';
      g.font='600 22px "IBM Plex Mono"'; g.fillText('Artículo 3',40,270); for(let i=0;i<5;i++) g.fillRect(40,290+i*30,420-(i===4?160:0),10); g.fillText('… 12 millas marinas …',40,460); for(let i=0;i<5;i++) g.fillRect(40,490+i*30,420-(i===4?200:0),10); }
    else { g.font='600 22px "IBM Plex Mono"'; g.fillText('Artículo 17',40,80); g.fillText('Derecho de paso inocente',40,112); for(let i=0;i<14;i++) g.fillRect(40,150+i*30,430-(i%5===4?180:0),10);
      g.fillText('Montego Bay, 10 dic. 1982',40,630); g.strokeStyle='#1c2a6a'; g.lineWidth=3; g.beginPath(); g.moveTo(260,660); g.bezierCurveTo(300,600,340,690,380,640); g.bezierCurveTo(400,620,430,660,470,630); g.stroke(); }
    const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; return t; };
  for(const s of [-1,1]){ const pg=new THREE.PlaneGeometry(1.62,2.18,10,1); const p=pg.attributes.position; for(let k=0;k<p.count;k++){ const x=p.getX(k); p.setZ(k,Math.sin((x/1.62+0.5)*Math.PI)*0.1); } pg.computeVertexNormals();
    const pm=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({map:pageT(s<0),roughness:0.9})); pm.rotation.x=-Math.PI/2; pm.position.set(s*0.84,0.13,0); pm.receiveShadow=true; bookG.add(pm);
    bookG.add(box(1.6,0.1,2.16,PM(0xeee8d6,{r:0.9}),s*0.84,0.08,0)); }
  const pen=new THREE.Group(); pen.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.045,1.2,12),PM(0x101010,{r:0.15,m:0.4,cc:1}))); const nib=new THREE.Mesh(new THREE.ConeGeometry(0.045,0.18,12),PM(0xd8b050,{r:0.2,m:1})); nib.position.y=-0.69; nib.rotation.x=Math.PI; pen.add(nib);
  const clip=box(0.02,0.4,0.03,PM(0xd8b050,{r:0.2,m:1}),0.05,0.35,0); pen.add(clip); pen.rotation.set(Math.PI/2,0,0.9); pen.position.set(1.0,0.2,0.75); bookG.add(pen);
  const motes=dust(500,[16,9,10],0xfff2d8,0.07,9); motes.position.set(-10,1,0); trG.add(motes); trG.userData.dust=motes;
  // chandeliers
  for(const x of [-10,0,10]){ const ch=new THREE.Mesh(new THREE.SphereGeometry(0.5,16,12),glowM(0xffe2b0,2.4)); ch.position.set(x,RH-2,2); trG.add(ch); ch.add(halo(0xffd8a0,4,1.0)); trG.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1.6,6),PM(0xc8a24a,{r:0.3,m:1})).translateX(x).translateY(RH-1.0).translateZ(2)); hallLights.push(ch); }
  shadowAll(trG); trG.traverse(m=>{ if(m.isMesh && m.material && (m.material.type==='ShaderMaterial'||m.material.isMeshBasicMaterial)) { m.castShadow=false; m.receiveShadow=false; } });
}
LB.unc.draw('CONVENCIÓN DEL MAR','ONU · MONTEGO BAY, 1982');
