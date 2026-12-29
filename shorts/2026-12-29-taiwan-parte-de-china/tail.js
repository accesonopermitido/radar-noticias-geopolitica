
/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','post','chips','ww3','dic','taiw','pek','cero','nixon','doc','amb','fin'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const inL=[0,1,2].map(()=>{ const l=new THREE.PointLight(0xfff0dc,0,30,1.4); scene.add(l); return l; });
const key=new THREE.SpotLight(0xfff1dd,0,30,0.7,0.6,1.2); key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0003; scene.add(key); scene.add(key.target);
const LB={
  hook:  label('TRUMP: «TAIWÁN ES CHINA»',{size:115,sub:'LO ESCRIBE EN UN MENSAJE SOBRE CHIPS'}),
  post:  label('EN TRUTH SOCIAL',{size:130,sub:'«CASI TODOS LOS CHIPS, EN CHINA (¡TAIWÁN!)»'}),
  axios: label('SEGÚN AXIOS',{size:130,sub:'MENSAJE A CONGRESISTAS REPUBLICANOS'}),
  ley:   label('LEY SOBRE CHIPS DE IA',{size:120,sub:'CONTROL DE EXPORTACIONES'}),
  guste: label('«GUSTE O NO»',{size:130,sub:'«TODOS» LA CONSIDERAN PARTE DE CHINA'}),
  ww3:   label('«TERCERA GUERRA MUNDIAL»',{size:110,sub:'SU AVISO SOBRE ESA LEY · SEGÚN AXIOS'}),
  dic:   label('NO ES LA PRIMERA VEZ',{size:120,sub:'18 DE DICIEMBRE'}),
  made:  label('«CHIPS HECHOS EN CHINA»',{size:110,sub:'ASÍ LLAMÓ A LOS DE TAIWÁN'}),
  rech:  label('TAIWÁN LO RECHAZA',{size:125,sub:'MINISTERIO DE EXTERIORES'}),
  sep:   label('«TAIWÁN ES TAIWÁN»',{size:125,sub:'RESPUESTA DE TAIPÉI'}),
  hecho: label('«HECHO EN TAIWÁN»',{size:125,sub:'SIGNIFICA EXACTAMENTE ESO'}),
  pek:   label('PEKÍN: «UNA SOLA CHINA»',{size:115,sub:'«Y TAIWÁN ES PARTE DE CHINA»'}),
  cero:  label('TRATADO CERO',{size:140,sub:'EL PACTO QUE EVITA LA GUERRA'}),
  com:   label('COMUNICADO DE SHANGHÁI',{size:110,sub:'FEBRERO DE 1972'}),
  nixon: label('NIXON VIAJA A CHINA',{size:120,sub:'21 DE FEBRERO DE 1972'}),
  una:   label('«UNA SOLA CHINA»',{size:125,sub:'EE. UU. RECONOCE QUE ES LA POSTURA CHINA'}),
  rec:   label('LO RECONOCE',{size:130,sub:'PERO NO LO HACE SUYO'}),
  amb:   label('54 AÑOS SIN GUERRA',{size:125,sub:'GRACIAS A ESA AMBIGÜEDAD'}),
  fin:   label('¿ROTA POR UN MENSAJE?',{size:120,sub:'LA AMBIGÜEDAD, EN DUDA'}),
};
const DUSK=[0x2c3a78,0xe98a5a,0xf6c48a], DAY=[0x3a6ab8,0x9ac0e0,0xd8e0e0], NIGHT=[0x070b1c,0x18223e,0x34324a], OLD=[0x6a80a0,0xb8c4cc,0xd8d4c8];
const drive=(c,x,z,yaw,dist)=>{ c.position.set(x,0,z); c.rotation.y=yaw; c.userData.wheels.forEach(w=>{ w.rotation.z=(Math.abs(w.rotation.y)>1?1:-1)*dist/c.userData.R; }); };
const wrap=x=>((x+240)%480+480)%480-240;

window.renderAt=function(t){
  const bt=beatOf(t);
  const interior=['post','chips','ww3','dic','pek','cero','doc','fin'].includes(bt), old=['cero','nixon','doc'].includes(bt);
  tpeG.visible=bt==='hook'; dskG.visible=PH.visible=bt==='post'||bt==='fin'; chpG.visible=bt==='chips'||bt==='dic'; mapG.visible=bt==='ww3'; pobG.visible=bt==='taiw'; pekG.visible=bt==='pek';
  n72G.visible=bt==='nixon'; docG.visible=bt==='cero'||bt==='doc'; strG.visible=bt==='amb';
  ocean.visible=bt==='amb'; if(ocean.visible){ ocean.position.copy(STR).add(V(0,-0.3,0)); waves(t); }
  sky.visible=!interior; sunDisc.visible=bt==='amb';
  const sk=bt==='hook'?NIGHT:(bt==='amb'?DUSK:(old?OLD:DAY)); skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  sun.color.set(bt==='amb'?0xffb070:(bt==='hook'?0x8aa0d0:0xfff2e0)); hemi.color.set(0xffe8d0); hemi.groundColor.set(0x4a4640);
  hemi.intensity=interior?0.3:(bt==='hook'?0.35:0.95); sun.intensity=interior?0:(bt==='hook'?0.25:(bt==='amb'?1.0:2.0)); hq.setEnv(interior?0.3:(bt==='hook'?0.15:0.45));
  scene.fog.near=interior?400:(bt==='hook'?200:260); scene.fog.far=interior?900:(bt==='hook'?1300:1600); scene.fog.color.set(bt==='hook'?0x141a2a:(bt==='amb'?0xd89a7a:0xc8d4dc));
  document.getElementById('gl').style.filter=old?'sepia(0.85) saturate(0.75) contrast(1.02) brightness(0.8)':'none';
  Object.assign(sun.shadow.camera,{left:-120,right:120,top:120,bottom:-120,far:900}); sun.shadow.camera.updateProjectionMatrix();
  inL.forEach(l=>{ l.intensity=0; l.distance=30; }); key.intensity=0;
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));
  if(bt==='hook') TP.cars.forEach(c=>{ const d=c.userData.v*t; drive(c,wrap(c.userData.x0+d),c.userData.lane?36.6:43.4,c.userData.lane?Math.PI:0,Math.abs(d)); });
  if(bt==='taiw') PB.flags.forEach((f,i)=>wave(f,t+i*0.4));
  if(bt==='nixon') for(let i=0;i<5;i++) wave(NX['f'+i],t+i*0.3);
  if(bt==='amb'){ SR.a.position.y=-0.3+wH(STR.x,STR.z,t)*0.4; SR.a.rotation.z=Math.sin(t*0.6)*0.008; SR.a.position.x=STR.x+(t-B.amb)*2.5-STR.x+0; SR.a.position.x=(t-B.amb)*2.5; }
  PHS.m.map=bt==='fin'?PHS.b:(t<7.6?PHS.a:PHS.b); PHS.m.needsUpdate=true;

  /* camera */
  let p,q,fov=50,la=TPE.clone(),sunOff=V(-200,160,120);
  const studio=(c,kp,kt,pts)=>{ inL.forEach((l,i)=>{ l.intensity=pts[i]||0; l.position.copy(c).add(V(-3+i*3,3.5,2)); }); key.intensity=kp; key.position.copy(c).add(V(-1.5,3.5,2.5)); key.target.position.copy(kt); };
  if(bt==='hook'){ const x=ease(lin(t,0,B.post)); p=V(mix(20,8,x),mix(3,5,x),mix(70,62,x)); q=V(-30,mix(150,190,x),-260); fov=55; sunOff=V(-200,200,100); }
  else if(bt==='post'){ const x=ease(lin(t,B.post,B.chips)); const c=PH.position.clone(); p=c.clone().add(V(mix(0.06,0.03,x),mix(0.5,0.42,x),mix(0.34,0.28,x))); q=c.clone().add(V(0,0.06,-0.03)); fov=40; studio(DSK,6,c,[2,2,0]); }
  else if(bt==='chips'){ const x=ease(lin(t,B.chips,B.ww3)); p=CHP.clone().add(V(mix(1.7,-0.6,x),mix(1.2,1.0,x),mix(1.9,1.8,x))); q=CHP.clone().add(V(mix(0,-2.6,x),0.12,mix(0,-1.4,x))); fov=42; studio(CHP,30,CHP.clone(),[10,8,10]); }
  else if(bt==='ww3'){ const x=ease(lin(t,B.ww3,B.dic)); p=MAP.clone().add(V(mix(3.4,1.4,x),mix(4.4,3.2,x),mix(5.2,3.4,x))); q=MAP.clone().add(V(0.3,0.95,-0.3)); studio(MAP,30,MAP.clone().add(V(0,1,0)),[12,12,12]); }
  else if(bt==='dic'){ const x=ease(lin(t,B.dic,B.taiw)); p=CHP.clone().add(V(mix(0.9,0.5,x),mix(1.9,1.5,x),mix(2.0,1.6,x))); q=CHP.clone().add(V(0,0.16,0)); fov=40; studio(CHP,30,CHP.clone(),[10,8,10]); }
  else if(bt==='taiw'){ const x=ease(lin(t,B.taiw,B.pek)); p=POB.clone().add(V(mix(70,40,x),mix(6,5,x),mix(110,95,x))); q=POB.clone().add(V(0,mix(22,26,x),8)); la=POB.clone(); sunOff=V(160,200,240); }
  else if(bt==='pek'){ const x=ease(lin(t,B.pek,B.cero)); p=PEK.clone().add(V(0,mix(2.9,2.45,x),mix(6.4,2.0,x))); q=PEK.clone().add(V(0,mix(1.7,1.85,x),-4.8)); studio(PEK,40,PEK.clone().add(V(0,1.6,-4.8)),[14,14,14]); }
  else if(bt==='cero'){ const x=ease(lin(t,B.cero,B.nixon)); p=DOC.clone().add(V(mix(1.5,0.9,x),mix(1.7,1.4,x),mix(1.6,1.1,x))); q=DOC.clone().add(V(-0.2,0.95,-0.1)); studio(DOC,6,DOC.clone().add(V(0,0.8,0)),[3,3,3]); }
  else if(bt==='nixon'){ const x=ease(lin(t,B.nixon,B.doc)); p=N72.clone().add(V(mix(25,21,x),mix(2.4,2.2,x),mix(12,8,x))); q=N72.clone().add(V(mix(9,11,x),mix(3.6,3.3,x),-13)); la=N72.clone(); sunOff=V(200,140,200); }
  else if(bt==='doc'){ const x=ease(lin(t,B.doc,B.amb)); p=DOC.clone().add(V(mix(0.18,0.12,x),mix(1.3,1.08,x),mix(0.55,0.4,x))); q=DOC.clone().add(V(0.1,0.81,0.12)); fov=42; studio(DOC,6,DOC.clone().add(V(0,0.8,0)),[3,3,3]); }
  else if(bt==='amb'){ const x=ease(lin(t,B.amb,B.fin)); p=V(STR.x+mix(190,160,x),mix(22,18,x),STR.z+mix(210,180,x)); q=V(STR.x+SR.a.position.x,12,STR.z); la=STR.clone(); sunOff=V(-320,70,60); fov=46; }
  else { const x=ease(lin(t,B.fin,B.end+1)); const c=PH.position.clone(); p=c.clone().add(V(mix(0.05,0.03,x),mix(0.44,0.36,x),mix(0.3,0.24,x))); q=c.clone().add(V(0,0.05,-0.03)); fov=40; studio(DSK,3,c,[1,1,0]); }
  p.add(V(Math.sin(t*0.9)*0.02,Math.sin(t*1.3)*0.015,0).multiplyScalar(interior?0.2:1)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.near=interior?0.02:0.1; cam.updateProjectionMatrix(); if(window.DBG){ cam.position.set(...window.DBG.p); cam.lookAt(...window.DBG.q); cam.fov=window.DBG.fov||40; cam.near=0.02; cam.updateProjectionMatrix(); }
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff);
  sky.position.copy(cam.position); const sd=sunOff.clone().normalize(); sunDisc.position.copy(cam.position).add(sd.multiplyScalar(700)); sunDisc.lookAt(cam.position);

  /* labels */
  const D1=interior?1.4:20;
  if(bt==='hook'&&t>=0.85) bill(LB.hook,SA(0.4),0.92*pop(0.85),pop(0.85,0.2));
  if(bt==='post'&&t>=3.7) bill(LB.post,SA(0.5,1.2),0.86*pop(3.7),pop(3.7,0.2));
  if(bt==='chips'){ if(t<14.5){ bill(LB.axios,SA(0.42,1.2),0.9*pop(10.1),pop(10.1,0.2)); } else bill(LB.guste,SA(0.42,1.2),0.88*pop(14.55),1); }
  if(bt==='ww3'){ if(t<21.6) bill(LB.ley,SA(0.42,2),0.9*pop(18.9),pop(18.9,0.2)); else bill(LB.ww3,SA(0.42,2),0.9*pop(21.65),1); }
  if(bt==='dic'){ if(t<27.3){ bill(LB.dic,SA(0.45,1.2),0.86*pop(B.dic+0.1),pop(B.dic+0.1,0.2)); } else bill(LB.made,SA(0.45,1.2),0.9*pop(27.35),1); }
  if(bt==='taiw'){ if(t<35.0) bill(LB.rech,SA(0.4),0.88*pop(31.3),pop(31.3,0.2)); else if(t<36.6) bill(LB.sep,SA(0.4),0.9*pop(35.05),1); else bill(LB.hecho,SA(0.4),0.88*pop(36.65),1); }
  if(bt==='pek'&&t>=41.7) bill(LB.pek,SA(0.42,2),0.9*pop(41.7),pop(41.7,0.2));
  if(bt==='cero'){ if(t<47.7) bill(LB.cero,SA(0.42,1.4),0.9*pop(B.cero+0.1),pop(B.cero+0.1,0.2)); else bill(LB.com,SA(0.42,1.4),0.9*pop(47.75),1); }
  if(bt==='nixon') bill(LB.nixon,SA(0.4),0.88*pop(B.nixon+0.05),pop(B.nixon+0.05,0.2));
  if(bt==='doc'){ if(t<59.45){ if(t>=54.0) bill(LB.una,SA(0.48,1.0),0.88*pop(54.0),pop(54.0,0.2)); } else bill(LB.rec,SA(0.48,1.0),0.86*pop(59.5),1); }
  if(bt==='amb'&&t>=62.3) bill(LB.amb,SA(0.4),0.9*pop(62.3),pop(62.3,0.2));
  if(bt==='fin'&&t>=66.5) bill(LB.fin,SA(0.5,1.0),0.88*pop(66.5),pop(66.5,0.2));

  const endK=ease(lin(t,B.end+0.3,B.end+1.0)); const fade=t>=B.end? ease(lin(t,B.end,B.end+0.45)) : 0;
  document.getElementById('fade').style.opacity=fade.toFixed(3);
  document.getElementById('end').style.opacity=endK.toFixed(3);
  document.getElementById('vig').style.opacity=(1-endK).toFixed(3);
  hq.render();
  drawCaps(t);
};
window.hideLabels=()=>{ hq.overlay.visible=false; };
window.READY=true;
</script>
</body>
</html>
