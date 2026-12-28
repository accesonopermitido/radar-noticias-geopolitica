
/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','trump','cbs','aviso','hab','mex','vict','cero','misil','carta','duda'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const spot=new THREE.SpotLight(0xfff1dd,0,80,0.7,0.6,1.2); spot.castShadow=true; spot.shadow.mapSize.set(2048,2048); spot.shadow.bias=-0.0004; scene.add(spot); scene.add(spot.target);
const lampL=new THREE.PointLight(0xffc888,0,30,1.6); scene.add(lampL);
const LB={
  hook:  label('EE. UU. ATACA CUBA',{size:125,sub:'PUERTO DE LA HABANA'}),
  madr:  label('ESTA MADRUGADA',{size:125,sub:'OPERACIÓN DEL COMANDO SUR'}),
  inst:  label('INSTALACIÓN MILITAR Y ASTILLERO',{size:100,sub:'DESTRUIDOS, SEGÚN TRUMP'}),
  dron:  label('DRONES DE ATAQUE',{size:120,sub:'SE FABRICABAN AQUÍ, SEGÚN TRUMP'}),
  cbs:   label('4 ALMACENES DE DRONES',{size:110,sub:'AÉREOS Y SUBMARINOS · SEGÚN EE. UU.'}),
  aviso: label('TRUMP AVISA',{size:130,sub:'SI CUBA RESPONDE, UN ATAQUE MAYOR'}),
  hab:   label('«CUBA NO SE RENDIRÁ»',{size:115,sub:'DÍAZ-CANEL, PRESIDENTE DE CUBA'}),
  mex:   label('MÉXICO RECHAZA',{size:125,sub:'CUALQUIER INTERVENCIÓN MILITAR'}),
  vict:  label('SIN CIFRAS DE VÍCTIMAS',{size:110,sub:'TODAVÍA SIN CONFIRMAR'}),
  cero:  label('TRATADO CERO',{size:140,sub:'LO QUE SE PACTÓ EN 1962'}),
  pacto: label('KENNEDY – JRUSHCHOV',{size:115,sub:'PACTO DE OCTUBRE DE 1962'}),
  misil: label('CRISIS DE LOS MISILES',{size:110,sub:'LA URSS RETIRA SUS MISILES DE CUBA'}),
  inv:   label('NO INVADIR CUBA',{size:125,sub:'EL COMPROMISO DE EE. UU.'}),
  cartas:label('NINGÚN TRATADO FIRMADO',{size:105,sub:'SOLO CARTAS · 27 Y 28 DE OCTUBRE'}),
  duda:  label('64 AÑOS DESPUÉS',{size:125,sub:'LA PROMESA, EN JUEGO'}),
};
const DUSK=[0x2c3a78,0xe98a5a,0xf6c48a], DAY=[0x3a6ab8,0x9ac0e0,0xd8e0e0], NIGHT=[0x070b1c,0x18223e,0x34324a], DAWN=[0x24305e,0xc8806a,0xe0b090];

window.renderAt=function(t){
  const bt=beatOf(t);
  FXL.forEach(f=>f.update(t,false));
  const night=['hook','trump','cbs','vict'].includes(bt), modern=night||bt==='duda', interior=['cero','carta'].includes(bt);
  baseG.visible=TK.visible=false; afpG.visible=false; refG.visible=clouds.visible=false; mapG.visible=bt==='mex';
  shipG.visible=coastG.visible=false; whG.visible=bt==='aviso'; habG.visible=bt==='hab'; offG.visible=interior; portG.visible=modern||bt==='misil';
  frG.visible=bt==='misil'; portG.children.forEach(c=>{ if(c!==frG && c.position.z>300) c.visible=bt==='misil'; });
  F1.visible=F2.visible=bt==='hook'&&t<3.2; MIS.forEach(m=>m.visible=false); FLASH.intensity=0;
  spray.visible=false; COL.visible=bt==='hab'; mplanes.forEach(p=>p.visible=false); sarArc.visible=false;
  sky.visible=sunDisc.visible=!interior; sunDisc.visible=!interior&&!night; ocean.visible=modern||['hab','misil'].includes(bt);
  if(modern||bt==='misil') ocean.position.copy(PORT).add(V(0,-0.3,400)); else if(bt==='hab') ocean.position.copy(HAB).add(V(0,-0.3,470));
  if(ocean.visible) waves(t);
  const sk=bt==='misil'?DAY:(night?NIGHT:(bt==='hab'||bt==='duda'?DAWN:DUSK)); skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  sun.color.set(bt==='misil'?0xfff4e0:(night?0x8aa0d0:0xffc690)); oceanMat.color.set(night?0x0e2a3a:0x1a5a78);
  hemi.intensity=interior?0.3:(night?0.5:(bt==='mex'?0.8:(bt==='misil'?1.1:0.95))); sun.intensity=interior?0:(night?0.45:(bt==='mex'?1.2:(bt==='misil'?2.2:1.7))); hq.setEnv(interior?0.35:(night?0.2:0.45));
  spot.intensity=interior?55:0; lampL.intensity=interior?6:0;
  const fogs={hook:[200,1400],trump:[200,1400],cbs:[200,1400],vict:[200,1400],duda:[220,1500],aviso:[160,800],hab:[160,1400],misil:[220,1300]};
  const fg=fogs[bt]||[2000,3000]; scene.fog.near=fg[0]; scene.fog.far=fg[1]; scene.fog.color.set(bt==='misil'?0xc8d8e0:(night?0x141a2a:0xd89a7a));
  Object.assign(sun.shadow.camera,{left:-160,right:160,top:160,bottom:-160,far:900}); sun.shadow.camera.updateProjectionMatrix();
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));

  /* strike */
  if(bt==='hook'){ const k=clamp(t/2.6); const a=PORT.clone().add(V(140,80,260)), b=PORT.clone().add(V(-220,95,-320)); const dir=b.clone().sub(a); const yaw=Math.atan2(-dir.z,dir.x);
    F1.position.copy(a).lerp(b,k); F2.position.copy(a).add(V(30,-6,24)).lerp(b.clone().add(V(30,-6,24)),clamp((t-0.2)/2.6)); for(const f of [F1,F2]){ f.rotation.set(0,yaw,0.15); f.userData.ab.update(t,true,1); }
    MIS.forEach((m,i)=>{ const s0=HITS[i]-0.5; if(t>=s0&&t<HITS[i]){ const kk=(t-s0)/0.5; const st=PORT.clone().add(V(40-i*10,70,120)); m.visible=true; m.position.copy(st).lerp(WAREH[i],kk*kk); m.lookAt(WAREH[i]); m.rotateY(-Math.PI/2); } });
    let fl=0; HITS.forEach(h=>{ if(t>=h) fl=Math.max(fl,Math.max(0,1-(t-h)/0.5)); }); FLASH.intensity=fl*120; FLASH.position.copy(WAREH[Math.min(3,Math.max(0,HITS.filter(h=>t>=h).length-1))]).add(V(0,10,30)); }
  if(modern){ FIRES.forEach((f,i)=>{ const on=t>=HITS[i]; f.update(t,on,(bt==='duda'?0.6:1.0)); }); SMK.forEach((s,i)=>s.update(t,t>=HITS[i]+0.3,clamp((t-HITS[i])/1.5))); }
  else { FIRES.forEach(f=>f.visible=false); SMK.forEach(s=>s.visible=false); }
  if(modern){ FIRES.forEach(f=>f.visible=true); SMK.forEach(s=>s.visible=true); }
  if(bt==='hab'){ wave(habG.userData.fl,t); cars.forEach(c=>{ let x=c.userData.x0+c.userData.v*(t-B.hab); c.position.set(x,0,c.userData.lane?3:9); }); COL.update(t,true,1); }
  if(bt==='aviso') wave(whG.userData.fl,t);
  if(interior) wave(offG.userData.fl,t*0.4);
  if(bt==='mex'){ const pk=(t*1.1)%1; const p=pinO.hav; p.userData.ring.scale.setScalar(1+pk*1.8); p.userData.ring.material.opacity=0.8*(1-pk); }
  if(bt==='misil'){ const k=ease(lin(t,40.6,44.9)); frG.position.set(mix(0,80,k),Math.sin(t*0.8)*0.15,mix(0,40,k)); frG.rotation.y=-k*0.25; }

  /* camera */
  let p,q,fov=50,la=PORT.clone(),sunOff=V(-200,160,120),lampAt=null,spotAt=null;
  if(bt==='hook'){ const x=ease(lin(t,0,B.trump)); const sh=HITS.reduce((a,h)=>a+(t>=h?Math.max(0,1-(t-h)*2.5):0),0)*0.35; p=PORT.clone().add(V(mix(40,20,x)+Math.sin(t*37)*sh,mix(30,24,x)+Math.cos(t*41)*sh,mix(95,70,x))); q=PORT.clone().add(V(mix(-60,-70,x),mix(34,30,x),-70)); }
  else if(bt==='trump'){ const x=ease(lin(t,B.trump,B.cbs)); p=PORT.clone().add(V(mix(-60,30,x),mix(18,22,x),mix(40,34,x))); q=PORT.clone().add(V(mix(-110,-30,x),30,-70)); }
  else if(bt==='cbs'){ const x=ease(lin(t,B.cbs,B.aviso)); p=PORT.clone().add(V(mix(-60,-40,x),mix(170,150,x),mix(70,55,x))); q=PORT.clone().add(V(-55,10,-80)); }
  else if(bt==='aviso'){ const x=ease(lin(t,B.aviso,B.hab)); p=WH.clone().add(V(mix(-8,6,x),mix(8,6.5,x),mix(118,98,x))); q=WH.clone().add(V(0,mix(12,14,x),-25)); la=WH.clone(); sunOff=V(-260,90,60); }
  else if(bt==='hab'){ const x=ease(lin(t,B.hab,B.mex)); p=HAB.clone().add(V(mix(-40,-10,x),mix(7,9,x),mix(70,60,x))); q=HAB.clone().add(V(mix(-120,-100,x),mix(30,38,x),-300)); la=HAB.clone(); sunOff=V(200,60,260); fov=52; }
  else if(bt==='mex'){ const x=ease(lin(t,B.mex,B.vict)); const c=proj(mix(-84.6,-83.6,x),23.4); p=c.clone().add(V(mix(-6,6,x),mix(185,160,x),mix(105,92,x))); q=c.clone(); la=c; sunOff=V(-200,260,150); }
  else if(bt==='vict'){ const x=ease(lin(t,B.vict,B.cero)); p=PORT.clone().add(V(mix(40,20,x),7,mix(22,14,x))); q=PORT.clone().add(V(mix(-40,-70,x),30,-70)); }
  else if(bt==='cero'){ const x=ease(lin(t,B.cero,B.misil)); p=OFF.clone().add(V(mix(5,1.6,x),mix(7.2,6.2,x),mix(8.0,1.6,x))); q=OFF.clone().add(V(mix(-0.5,0,x),mix(4.2,3.5,x),-4.4)); spotAt=OFF.clone().add(V(0,3.2,-4)); lampAt=OFF.clone().add(V(-2.6,3.9,-4.4)); }
  else if(bt==='misil'){ const x=ease(lin(t,B.misil,B.carta)); p=PORT.clone().add(V(mix(120,135,x),mix(28,30,x),mix(95,110,x))); q=PORT.clone().add(V(frG.position.x-8,6,frG.position.z)); la=PORT.clone().add(V(20,0,0)); sunOff=V(-200,260,120); }
  else if(bt==='carta'){ const x=ease(lin(t,B.carta,B.duda)); p=OFF.clone().add(V(mix(-0.4,0.5,x),mix(6.9,5.9,x),mix(-0.6,-1.6,x))); q=OFF.clone().add(V(0.05,3.3,-3.78)); spotAt=OFF.clone().add(V(0,3.2,-4)); lampAt=OFF.clone().add(V(-2.6,3.9,-4.4)); }
  else { const x=ease(lin(t,B.duda,B.end+1)); p=PORT.clone().add(V(mix(160,130,x),mix(42,48,x),mix(210,190,x))); q=PORT.clone().add(V(-60,18,-70)); sunOff=V(200,40,300); }
  p.add(V(Math.sin(t*0.9)*0.05,Math.sin(t*1.3)*0.04,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.updateProjectionMatrix();
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff);
  if(spotAt){ spot.position.copy(spotAt).add(V(-3,8,6)); spot.target.position.copy(spotAt); } if(lampAt) lampL.position.copy(lampAt);
  sky.position.copy(cam.position); const sd=sunOff.clone().normalize(); sunDisc.position.copy(cam.position).add(sd.multiplyScalar(700)); sunDisc.lookAt(cam.position);

  /* labels */
  if(bt==='hook'){ if(t>=1.25&&t<2.6) bill(LB.hook,SA(0.4),0.9*pop(1.25),pop(1.25,0.2)); else if(t>=2.6) bill(LB.madr,SA(0.4),0.88*pop(2.6),1); }
  if(bt==='trump'){ if(t<10.5){ if(t>=7.5) bill(LB.inst,SA(0.4),0.94*pop(7.5),pop(7.5,0.2)); } else bill(LB.dron,SA(0.4),0.9*pop(10.6),1); }
  if(bt==='cbs'&&t>=16.8) bill(LB.cbs,SA(0.4),0.92*pop(16.8),pop(16.8,0.2));
  if(bt==='aviso'&&t>=20.1) bill(LB.aviso,SA(0.4),0.9*pop(20.1),pop(20.1,0.2));
  if(bt==='hab'&&t>=25.9) bill(LB.hab,SA(0.4),0.9*pop(25.9),pop(25.9,0.2));
  if(bt==='mex'&&t>=28.9) bill(LB.mex,SA(0.4),0.88*pop(28.9),pop(28.9,0.2));
  if(bt==='vict'&&t>=32.4) bill(LB.vict,SA(0.4),0.92*pop(32.4),pop(32.4,0.2));
  if(bt==='cero'){ if(t<36.5) bill(LB.cero,SA(0.4),0.9*pop(B.cero+0.2),pop(B.cero+0.2,0.2)); else bill(LB.pacto,SA(0.4),0.9*pop(36.6),1); }
  if(bt==='misil'&&t>=40.7) bill(LB.misil,SA(0.4),0.9*pop(40.7),pop(40.7,0.2));
  if(bt==='carta'){ if(t<48.7) bill(LB.inv,SA(0.4),0.88*pop(45.2),pop(45.2,0.2)); else bill(LB.cartas,SA(0.4),0.92*pop(48.8),1); }
  if(bt==='duda'&&t>=51.9) bill(LB.duda,SA(0.42),0.88*pop(51.9),pop(51.9,0.2));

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
