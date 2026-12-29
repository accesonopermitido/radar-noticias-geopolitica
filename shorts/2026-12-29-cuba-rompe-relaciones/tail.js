
/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','canc','port','dipl','emb','vuel','onu','trump','cero','reab','fin'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const inL=[0,1,2].map(()=>{ const l=new THREE.PointLight(0xfff0dc,0,30,1.4); l.castShadow=false; scene.add(l); return l; });
const key=new THREE.SpotLight(0xfff1dd,0,60,0.8,0.6,1.2); key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; scene.add(key); scene.add(key.target);
const LB={
  hook:  label('CUBA ROMPE CON EE. UU.',{size:120,sub:'RELACIONES DIPLOMÁTICAS ROTAS'}),
  canc:  label('BRUNO RODRÍGUEZ',{size:125,sub:'CANCILLER DE CUBA'}),
  dron:  label('«FABRICABA DRONES»',{size:120,sub:'SEGÚN WASHINGTON'}),
  calu:  label('CUBA: «UNA CALUMNIA»',{size:120,sub:'LA HABANA NIEGA LAS ACUSACIONES'}),
  dipl:  label('DIPLOMÁTICOS DE EE. UU.',{size:115,sub:'TIENEN QUE SALIR DE LA ISLA'}),
  casa:  label('«NO SALGAN DE CASA»',{size:120,sub:'AVISO DE LA EMBAJADA A SUS CIUDADANOS'}),
  cons:  label('CONSULADO CERRADO',{size:125,sub:'TRÁMITES SUSPENDIDOS'}),
  vuel:  label('VUELOS DE DEPORTADOS',{size:115,sub:'SUSPENDIDOS POR CUBA'}),
  onu:   label('URGENCIA EN LA ONU',{size:125,sub:'CONSEJO DE SEGURIDAD Y ASAMBLEA GENERAL'}),
  trump: label('TRUMP AVISA',{size:130,sub:'PUEDE HABER MÁS ATAQUES'}),
  cero:  label('TRATADO CERO',{size:140,sub:'LA PRIMERA RUPTURA'}),
  e61:   label('3 DE ENERO DE 1961',{size:120,sub:'EISENHOWER ROMPE CON LA CUBA DE FIDEL'}),
  a54:   label('54 AÑOS CERRADA',{size:125,sub:'HASTA QUE SE REABREN LAS EMBAJADAS'}),
  r15:   label('JULIO DE 2015',{size:130,sub:'OBAMA Y RAÚL CASTRO'}),
  fin:   label('11 AÑOS DESPUÉS',{size:125,sub:'LA PUERTA SE CIERRA OTRA VEZ'}),
};
const DUSK=[0x2c3a78,0xe98a5a,0xf6c48a], DAY=[0x3a6ab8,0x9ac0e0,0xd8e0e0], DAWN=[0x34406e,0xd88a6a,0xf0c09a], OLD=[0x5a7aa8,0xb8c8d0,0xe0dcc8];
const drive=(c,x,z,yaw,dist)=>{ c.position.set(x,0,z); c.rotation.y=yaw; c.userData.wheels.forEach(w=>{ w.rotation.z=(Math.abs(w.rotation.y)>1?1:-1)*dist/c.userData.R; }); };
const wrap=x=>((x+220)%440+440)%440-220;

window.renderAt=function(t){
  const bt=beatOf(t);
  FXL.forEach(f=>f.update(t,false));
  const atEmb=['hook','dipl','emb','cero','reab','fin'].includes(bt), interior=['canc','onu','trump'].includes(bt);
  embG.visible=atEmb; minG.visible=PH.visible=bt==='canc'||bt==='trump'; portG.visible=bt==='port'; PT.smoke.forEach(s=>s.visible=bt==='port'); PT.fire.visible=bt==='port';
  airG.visible=bt==='vuel'; onuG.visible=bt==='onu';
  const era=bt==='cero'?1961:(bt==='reab'?2015:2026);
  EM.traffic.forEach(c=>c.visible=atEmb&&era!==1961); EM.old.forEach(c=>c.visible=atEmb&&era===1961); EM.queue.forEach(p=>p.visible=era===1961); EM.crowd.forEach(p=>p.visible=era===2015); EM.marines.forEach(p=>p.visible=era===2015);
  EM.suvs.forEach(s=>s.visible=bt==='dipl'); EM.cons.visible=era===2026;
  EM.cflags.forEach(f=>f.visible=era===2026);
  ocean.visible=atEmb||bt==='port'; if(atEmb) ocean.position.set(0,-0.3,501); else if(bt==='port') ocean.position.copy(PORT).add(V(0,-0.3,450)); if(ocean.visible) waves(t);
  sky.visible=!interior; sunDisc.visible=!interior&&['hook','fin'].includes(bt);
  const sk=bt==='hook'?DAWN:(bt==='fin'?DUSK:(era===1961?OLD:DAY)); skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  sun.color.set(bt==='hook'?0xffc49a:(bt==='fin'?0xffb070:0xfff2e0)); hemi.color.set(0xffe8d0); hemi.groundColor.set(0x4a4640);
  hemi.intensity=interior?0.35:(bt==='fin'?0.75:0.95); sun.intensity=interior?0:(bt==='hook'?1.6:(bt==='fin'?1.4:(era===1961?1.3:2.0))); hq.setEnv(interior?0.35:0.45);
  scene.fog.near=interior?400:220; scene.fog.far=interior?900:1400; scene.fog.color.set(bt==='hook'?0xd8a080:(bt==='fin'?0xd89a7a:0xc8d4dc));
  document.getElementById('gl').style.filter=era===1961?'sepia(0.85) saturate(0.75) contrast(1.04) brightness(0.84)':'none';
  Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,far:700}); sun.shadow.camera.updateProjectionMatrix();
  inL.forEach(l=>l.intensity=0); key.intensity=0;
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));

  /* embassy animation: traffic, flags, gate, diplomats' SUVs, flag lowering (1961) / raising (2015) */
  if(atEmb){ const list=era===1961?EM.old:EM.traffic; list.forEach(c=>{ const d=c.userData.v*t; const x=wrap(c.userData.x0+d); drive(c,x,c.userData.lane?31.2:38.6,c.userData.lane?Math.PI:0,Math.abs(d)); });
    wave(EM.flag,t); EM.cflags.forEach((f,i)=>wave(f,t+i*0.37,1.2));
    let fk=1; if(bt==='cero') fk=1-ease(lin(t,40.3,43.6)); if(bt==='reab') fk=ease(lin(t,47.9,51.2)); if(bt==='fin') fk=1;
    const h=EM.flag.userData.h; EM.flag.userData.f.position.y=mix(2.6+EM.flag.userData.fh,h-0.15,fk);
    let gk=0; if(bt==='dipl') gk=1; if(bt==='fin') gk=1-ease(lin(t,52.2,55.6)); EM.gate.position.x=EM.gateX-gk*(EM.gateW+0.3);
    if(bt==='dipl'){ const k=lin(t,B.dipl,B.emb); const s0=EM.suvs[0]; const z=mix(14,30,ease(clamp(k*1.25))); drive(s0,EM.gateX+0.0,z,-Math.PI/2,z-14);
      EM.suvs.forEach((s,i)=>{ if(i===0) return; const x=-34+(t-B.dipl)*7.5-(i-1)*9; drive(s,x,38.6,0,x+60); }); } }
  if(bt==='port'){ PT.smoke.forEach((s,i)=>s.update(t,true,1)); PT.fire.update(t,true,0.7); PT.boat.position.y=-0.3+wH(150,6.2,t)*0.5; PT.boat.rotation.x=Math.sin(t*0.9)*0.01; }

  /* camera */
  let p,q,fov=50,la=EMB.clone(),sunOff=V(260,120,160);
  if(bt==='hook'){ const x=ease(lin(t,0,B.canc)); p=V(mix(34,24,x),mix(6.5,5.2,x),mix(58,49,x)); q=V(mix(2,0,x),mix(12,13,x),-3); sunOff=V(300,70,120); }
  else if(bt==='canc'){ const x=ease(lin(t,B.canc,B.port)); p=MIN.clone().add(V(mix(0.5,0,x),mix(2.9,2.45,x),mix(6.4,1.6,x))); q=MIN.clone().add(V(0,mix(1.7,1.85,x),-4.8)); la=MIN.clone();
    inL.forEach((l,i)=>{ l.intensity=14; l.position.copy(MIN).add(V(-4+i*4,4.6,-1)); }); key.intensity=40; key.position.copy(MIN).add(V(-2,4.8,1)); key.target.position.copy(MIN).add(V(0,1.6,-4.8)); }
  else if(bt==='port'){ const x=ease(lin(t,B.port,B.dipl)); p=PORT.clone().add(V(mix(24,10,x),mix(11,9.5,x),mix(52,42,x))); q=PORT.clone().add(V(mix(-62,-72,x),mix(17,19,x),-26)); la=PORT.clone(); sunOff=V(220,160,200); }
  else if(bt==='dipl'){ const x=ease(lin(t,B.dipl,B.emb)); p=V(EM.gateX+mix(17,12,x),mix(1.7,1.6,x),mix(33,29,x)); q=V(EM.gateX+mix(-2,0,x),1.8,mix(18,22,x)); sunOff=V(220,150,200); }
  else if(bt==='emb'){ const x=ease(lin(t,B.emb,B.vuel)); const B0=EM.B; const dz=B0.z+B0.d/2-2.5; p=V(mix(6.5,2.6,x),mix(2.6,1.9,x),dz+mix(13,5.2,x)); q=V(mix(-1,0.6,x),mix(3,1.8,x),dz); sunOff=V(160,200,220); }
  else if(bt==='vuel'){ const x=ease(lin(t,B.vuel,B.onu)); p=AIR.clone().add(V(mix(10,4,x),mix(3.6,3.0,x),mix(12,6,x))); q=AIR.clone().add(V(mix(-20,-24,x),mix(4,4.4,x),mix(-20,-26,x))); la=AIR.clone().add(V(0,0,-30)); sunOff=V(220,180,160); }
  else if(bt==='onu'){ const x=ease(lin(t,B.onu,B.trump)); p=ONU.clone().add(V(mix(-2.6,1.2,x),mix(2.1,1.8,x),mix(-0.5,-2.2,x))); q=ONU.clone().add(V(mix(-1,0.6,x),mix(1.5,1.4,x),-7)); la=ONU.clone();
    inL.forEach((l,i)=>{ l.intensity=40; l.distance=50; l.position.copy(ONU).add(V(-10+i*10,9.5,2)); }); }
  else if(bt==='trump'){ const x=ease(lin(t,B.trump,B.cero)); const c=PH.position.clone(); p=c.clone().add(V(mix(0.32,0.2,x),mix(0.62,0.46,x),mix(0.42,0.28,x))); q=c.clone().add(V(-0.025,0.15,-0.155)); la=MIN.clone(); fov=40;
    inL.forEach((l,i)=>{ l.intensity=10; l.position.copy(MIN).add(V(2+i*2,4.6,-2)); }); key.intensity=14; key.position.copy(c).add(V(-1.2,2.4,1.4)); key.target.position.copy(c); }
  else if(bt==='cero'&&t<40.19){ const x=ease(lin(t,B.cero,40.19)); p=V(mix(36,28,x),mix(3.4,3.0,x),mix(40,35,x)); q=V(mix(18,14,x),2.6,20); sunOff=V(240,160,200); }
  else if(bt==='cero'){ const x=ease(lin(t,40.19,B.reab)); p=V(mix(-21,-19.5,x),mix(2.2,2.4,x),mix(16.5,15.2,x)); q=V(-12,mix(9.5,6,x),8); sunOff=V(240,160,200); }
  else if(bt==='reab'){ const x=ease(lin(t,B.reab,B.fin)); p=V(mix(-1,-5,x),mix(2.4,2.2,x),mix(18.2,16.6,x)); q=V(-12,mix(6,9.5,x),8); sunOff=V(200,200,260); }
  else { const x=ease(lin(t,B.fin,B.end+1)); p=V(EM.gateX+mix(7,4,x),mix(2.0,1.8,x),mix(31,27,x)); q=V(EM.gateX-1,mix(2.4,2.0,x),19); sunOff=V(-260,50,180); }
  p.add(V(Math.sin(t*0.9)*0.03,Math.sin(t*1.3)*0.025,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.near=bt==='trump'?0.02:0.1; cam.updateProjectionMatrix(); if(window.DBG){ cam.position.set(...window.DBG.p); cam.lookAt(...window.DBG.q); cam.fov=window.DBG.fov||40; cam.near=0.02; cam.updateProjectionMatrix(); }
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff);
  sky.position.copy(cam.position); const sd=sunOff.clone().normalize(); sunDisc.position.copy(cam.position).add(sd.multiplyScalar(700)); sunDisc.lookAt(cam.position);

  /* labels */
  if(bt==='hook'&&t>=0.85) bill(LB.hook,SA(0.4),0.92*pop(0.85),pop(0.85,0.2));
  if(bt==='canc'&&t>=4.1) bill(LB.canc,SA(0.4),0.88*pop(4.1),pop(4.1,0.2));
  if(bt==='port'){ if(t<12.1){ if(t>=9.3) bill(LB.dron,SA(0.4),0.9*pop(9.3),pop(9.3,0.2)); } else bill(LB.calu,SA(0.4),0.92*pop(12.15),1); }
  if(bt==='dipl'&&t>=15.3) bill(LB.dipl,SA(0.4),0.9*pop(15.3),pop(15.3,0.2));
  if(bt==='emb'){ if(t<22.3){ if(t>=19.2) bill(LB.casa,SA(0.42),0.9*pop(19.2),pop(19.2,0.2)); } else bill(LB.cons,SA(0.42),0.88*pop(22.35),1); }
  if(bt==='vuel'&&t>=25.6) bill(LB.vuel,SA(0.4),0.9*pop(25.6),pop(25.6,0.2));
  if(bt==='onu'&&t>=29.2) bill(LB.onu,SA(0.4),0.9*pop(29.2),pop(29.2,0.2));
  if(bt==='trump'&&t>=32.3) bill(LB.trump,SA(0.5,1.2),0.84*pop(32.3),pop(32.3,0.2));
  if(bt==='cero'){ if(t<37.5) bill(LB.cero,SA(0.4),0.9*pop(B.cero+0.15),pop(B.cero+0.15,0.2)); else bill(LB.e61,SA(0.4),0.9*pop(37.6),1); }
  if(bt==='reab'){ if(t<47.8) bill(LB.a54,SA(0.4),0.9*pop(B.reab+0.1),pop(B.reab+0.1,0.2)); else bill(LB.r15,SA(0.4),0.88*pop(47.9),1); }
  if(bt==='fin'&&t>=51.6) bill(LB.fin,SA(0.4),0.9*pop(51.6),pop(51.6,0.2));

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
