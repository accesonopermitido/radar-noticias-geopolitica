
/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','afp','tank','base','map','buque','wash','hab','cero','misil','carta','duda'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const spot=new THREE.SpotLight(0xfff1dd,0,80,0.7,0.6,1.2); spot.castShadow=true; spot.shadow.mapSize.set(2048,2048); spot.shadow.bias=-0.0004; scene.add(spot); scene.add(spot.target);
const lampL=new THREE.PointLight(0xffc888,0,30,1.6); scene.add(lampL);
const LB={
  hook:  label('+20 AVIONES MILITARES',{size:110,sub:'DESPLEGADOS EN FLORIDA'}),
  cuba:  label('A LAS PUERTAS DE CUBA',{size:105,sub:'FLORIDA – CUBA: UNOS 150 KM'}),
  afp:   label('DATOS DE VUELO',{size:130,sub:'ANÁLISIS DE LA AFP'}),
  tank:  label('AVIONES CISTERNA',{size:120,sub:'KC-135 STRATOTANKER Y KC-46 PEGASUS'}),
  repo:  label('REPOSTAN EN EL AIRE',{size:110,sub:'A CAZAS Y BOMBARDEROS'}),
  base:  label('BASE DE MACDILL',{size:120,sub:'TAMPA · Y CECIL, EN JACKSONVILLE'}),
  sar:   label('BÚSQUEDA Y RESCATE',{size:110,sub:'3 AVIONES HACIA LOS CAYOS DE FLORIDA'}),
  buque: label('BUQUE DE GUERRA',{size:120,sub:'USS HERSHEL «WOODY» WILLIAMS · CON HELICÓPTEROS'}),
  wash:  label('WASHINGTON',{size:130,sub:'NO CONFIRMA NINGUNA OPERACIÓN'}),
  trump: label('TRUMP NO LA DESCARTA',{size:110,sub:'CASA BLANCA'}),
  hab:   label('DÍAZ-CANEL RESPONDE',{size:110,sub:'PRESIDENTE DE CUBA · EN X'}),
  quote: label('«NO QUEREMOS LA GUERRA,',{size:105,sub:'PERO NO LA TEMEMOS»'}),
  cero:  label('TRATADO CERO',{size:140,sub:'LO QUE SE PACTÓ EN 1962'}),
  pacto: label('KENNEDY – JRUSHCHOV',{size:115,sub:'PACTO DE OCTUBRE DE 1962'}),
  misil: label('CRISIS DE LOS MISILES',{size:110,sub:'LA URSS RETIRA SUS MISILES DE CUBA'}),
  inv:   label('NO INVADIR CUBA',{size:125,sub:'EL COMPROMISO DE EE. UU.'}),
  cartas:label('NINGÚN TRATADO FIRMADO',{size:105,sub:'SOLO CARTAS · 27 Y 28 DE OCTUBRE'}),
  duda:  label('64 AÑOS DESPUÉS',{size:125,sub:'LA PROMESA, EN DUDA'}),
};
const DUSK=[0x2c3a78,0xe98a5a,0xf6c48a], DAY=[0x3a6ab8,0x9ac0e0,0xd8e0e0];

window.renderAt=function(t){
  const bt=beatOf(t);
  FXL.forEach(f=>f.update(t,false));
  const inBase=['hook','base','duda'].includes(bt), interior=['afp','cero','carta'].includes(bt);
  baseG.visible=TK.visible=inBase; afpG.visible=bt==='afp'; refG.visible=clouds.visible=bt==='tank'; mapG.visible=bt==='map';
  shipG.visible=coastG.visible=bt==='buque'; whG.visible=bt==='wash'; habG.visible=bt==='hab'; offG.visible=bt==='cero'||bt==='carta'; portG.visible=bt==='misil';
  spray.visible=bt==='hab'; sky.visible=sunDisc.visible=!interior; ocean.visible=inBase||['buque','hab','misil'].includes(bt);
  if(inBase) ocean.position.set(0,-0.3,-700); else if(bt==='buque') ocean.position.copy(SHIP).add(V(0,-0.3,0)); else if(bt==='hab') ocean.position.copy(HAB).add(V(0,-0.3,470)); else if(bt==='misil') ocean.position.copy(PORT).add(V(0,-0.3,400));
  if(ocean.visible) waves(t);
  const sk=bt==='misil'?DAY:DUSK; skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]); sun.color.set(bt==='misil'?0xfff4e0:0xffc690);
  hemi.intensity=interior?0.3:(bt==='map'?0.8:(bt==='misil'?1.1:0.95)); sun.intensity=interior?0:(bt==='map'?1.2:(bt==='misil'?2.2:1.9)); hq.setEnv(interior?0.35:0.45);
  spot.intensity=interior?55:0; lampL.intensity=interior?(bt==='afp'?10:6):0;
  const fogs={hook:[150,1300],base:[150,1300],duda:[150,1300],tank:[300,1500],map:[2000,3000],buque:[500,2600],wash:[160,800],hab:[120,800],misil:[220,1300]};
  const fg=fogs[bt]||[2000,3000]; scene.fog.near=fg[0]; scene.fog.far=fg[1]; scene.fog.color.set(bt==='misil'?0xc8d8e0:0xe8a070);
  const sb=inBase||bt==='buque'||bt==='misil'?160:(bt==='tank'?60:(bt==='map'?120:70)); Object.assign(sun.shadow.camera,{left:-sb,right:sb,top:sb,bottom:-sb,far:900}); sun.shadow.camera.updateProjectionMatrix();
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));

  /* props */
  if(bt==='hook'){ const x=-300+80*t; TK.position.set(x,3.0+Math.max(0,46*(1-t/3.8)),-60); TK.rotation.set(0,0,t<3.8?0.07:mix(0.07,0,clamp((t-3.8)/0.6))); }
  if(bt==='duda'){ const s=t-B.duda; TK.position.set(-170+22*s+8*s*s,3.0+Math.pow(Math.max(0,s-2.0),2)*2.4,-60); TK.rotation.set(0,0,s>1.8?Math.min(0.14,(s-1.8)*0.12):0); }
  if(inBase) wave(baseFlag,t);
  if(bt==='tank'){ clouds.position.x=-70*(t-B.tank); FJ.position.y=-6.75+Math.sin(t*1.7)*0.05; }
  if(bt==='map'){ const k=ease(lin(t,19.4,21.0)); sarArc.geometry.setDrawRange(0,Math.floor(SARN*k/6)*6); const pk=(t*1.1)%1; for(const p of Object.values(pinO)){ p.userData.ring.scale.setScalar(1+pk*1.8); p.userData.ring.material.opacity=0.8*(1-pk); } mplanes.forEach((p,i)=>{ p.position.y=pinO.mac.position.y+0.7+Math.sin(t*2+i)*0.15; }); }
  if(bt==='buque') wave(shipG.userData.fl,t);
  if(bt==='wash') wave(whG.userData.fl,t);
  if(bt==='hab'){ wave(habG.userData.fl,t); cars.forEach(c=>{ let x=c.userData.x0+c.userData.v*(t-B.hab); c.position.set(x,0,c.userData.lane?3:9); }); spray.update(t,true,0.6+0.4*Math.sin(t*2)); }
  if(bt==='cero'||bt==='carta') wave(offG.userData.fl,t*0.4);
  if(bt==='misil'){ const k=ease(lin(t,43.0,47.4)); frG.position.set(mix(0,80,k),Math.sin(t*0.8)*0.15,mix(0,40,k)); frG.rotation.y=-k*0.25; }

  /* camera */
  let p,q,fov=50,la=V(0,0,0),sunOff=V(-260,140,-90),lampAt=null,spotAt=null;
  if(bt==='hook'){ const x=ease(lin(t,0,B.afp)); p=V(mix(118,110,x),mix(6.5,5.2,x),mix(70,62,x)); q=TK.position.clone().lerp(V(20,10,-60),0.35); la=V(0,0,0); fov=52; }
  else if(bt==='afp'){ const x=ease(lin(t,B.afp,B.tank)); p=AFP.clone().add(V(mix(3.0,0.6,x),mix(6.6,5.7,x),mix(4.8,0.9,x))); q=AFP.clone().add(V(mix(0.4,-0.9,x),5.2,-4.9)); spotAt=AFP.clone().add(V(0,3,-3.5)); lampAt=AFP.clone().add(V(0,6.2,-3)); }
  else if(bt==='tank'){ const x=ease(lin(t,B.tank,B.base)); p=REF.clone().add(V(mix(-58,-6,x),mix(5,1,x),mix(46,44,x))); q=REF.clone().add(V(mix(-16,-20,x),mix(1.5,0.5,x),0)); la=REF.clone(); sunOff=V(-220,110,180); fov=48; }
  else if(bt==='base'){ const x=ease(lin(t,B.base,B.map)); p=V(mix(-215,-70,x),mix(4.2,5.0,x),mix(16,12,x)); q=V(mix(-178,-30,x),5,46); la=V(mix(-180,-40,x),0,40); }
  else if(bt==='map'){ const x=ease(lin(t,B.map,B.buque)); const c=proj(-81.9,mix(27.0,25.7,x)); p=c.clone().add(V(mix(-6,6,x),mix(175,140,x),mix(100,84,x))); q=c.clone(); la=c; sunOff=V(-200,260,150); }
  else if(bt==='buque'){ const x=ease(lin(t,B.buque,B.wash)); p=SHIP.clone().add(V(mix(-70,-25,x),mix(22,26,x),mix(135,120,x))); q=SHIP.clone().add(V(mix(20,40,x),15,-45)); la=SHIP.clone(); sunOff=V(-260,110,160); }
  else if(bt==='wash'){ const x=ease(lin(t,B.wash,B.hab)); p=WH.clone().add(V(mix(-8,6,x),mix(8,6.5,x),mix(118,98,x))); q=WH.clone().add(V(0,mix(12,14,x),-25)); la=WH.clone(); sunOff=V(-260,90,60); }
  else if(bt==='hab'){ const x=ease(lin(t,B.hab,B.cero)); p=HAB.clone().add(V(mix(-62,-22,x),mix(4.5,6,x),mix(30,27,x))); q=HAB.clone().add(V(mix(-20,22,x),6.5,-12)); la=HAB.clone(); sunOff=V(-200,60,260); fov=52; }
  else if(bt==='cero'){ const x=ease(lin(t,B.cero,B.misil)); p=OFF.clone().add(V(mix(5,1.6,x),mix(7.2,6.2,x),mix(8.0,1.6,x))); q=OFF.clone().add(V(mix(-0.5,0,x),mix(4.2,3.5,x),-4.4)); spotAt=OFF.clone().add(V(0,3.2,-4)); lampAt=OFF.clone().add(V(-2.6,3.9,-4.4)); }
  else if(bt==='misil'){ const x=ease(lin(t,B.misil,B.carta)); p=PORT.clone().add(V(mix(120,135,x),mix(28,30,x),mix(95,110,x))); q=PORT.clone().add(V(frG.position.x-8,6,frG.position.z)); la=PORT.clone().add(V(20,0,0)); sunOff=V(-200,260,120); }
  else if(bt==='carta'){ const x=ease(lin(t,B.carta,B.duda)); p=OFF.clone().add(V(mix(-0.4,0.5,x),mix(6.9,5.9,x),mix(-0.6,-1.6,x))); q=OFF.clone().add(V(0.05,3.3,-3.78)); spotAt=OFF.clone().add(V(0,3.2,-4)); lampAt=OFF.clone().add(V(-2.6,3.9,-4.4)); }
  else { const x=ease(lin(t,B.duda,B.end+1)); p=V(mix(-38,-14,x),mix(14,16,x),mix(108,102,x)); q=TK.position.clone().lerp(V(-60,6,-40),0.45); la=V(-60,0,0); }
  p.add(V(Math.sin(t*0.9)*0.05,Math.sin(t*1.3)*0.04,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.updateProjectionMatrix();
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff);
  if(spotAt){ spot.position.copy(spotAt).add(V(-3,8,6)); spot.target.position.copy(spotAt); } if(lampAt) lampL.position.copy(lampAt);
  sky.position.copy(cam.position); const sd=sunOff.clone().normalize(); sunDisc.position.copy(cam.position).add(sd.multiplyScalar(700)); sunDisc.lookAt(cam.position);

  /* labels */
  if(bt==='hook'){ if(t>=1.5&&t<3.95) bill(LB.hook,SA(0.4),0.9*pop(1.5),pop(1.5,0.2)); else if(t>=3.95) bill(LB.cuba,SA(0.4),0.9*pop(3.95),1); }
  if(bt==='afp'&&t>=5.9) bill(LB.afp,SA(0.4),0.85*pop(5.9),pop(5.9,0.2));
  if(bt==='tank'){ if(t<10.85){ if(t>=8.85) bill(LB.tank,SA(0.4),0.9*pop(8.85),pop(8.85,0.2)); } else bill(LB.repo,SA(0.4),0.9*pop(10.9),1); }
  if(bt==='base'&&t>=14.3) bill(LB.base,SA(0.4),0.88*pop(14.3),pop(14.3,0.2));
  if(bt==='map'&&t>=19.0) bill(LB.sar,SA(0.4),0.9*pop(19.0),pop(19.0,0.2));
  if(bt==='buque'&&t>=22.5) bill(LB.buque,SA(0.4),0.92*pop(22.5),pop(22.5,0.2));
  if(bt==='wash'){ if(t<28.8){ if(t>=26.5) bill(LB.wash,SA(0.4),0.85*pop(26.5),pop(26.5,0.2)); } else bill(LB.trump,SA(0.4),0.9*pop(28.9),1); }
  if(bt==='hab'){ if(t<33.8){ if(t>=31.25) bill(LB.hab,SA(0.4),0.9*pop(31.25),pop(31.25,0.2)); } else bill(LB.quote,SA(0.4),0.92*pop(33.9),1); }
  if(bt==='cero'){ if(t<38.8) bill(LB.cero,SA(0.4),0.9*pop(B.cero+0.2),pop(B.cero+0.2,0.2)); else bill(LB.pacto,SA(0.4),0.9*pop(38.9),1); }
  if(bt==='misil'&&t>=43.1) bill(LB.misil,SA(0.4),0.9*pop(43.1),pop(43.1,0.2));
  if(bt==='carta'){ if(t<51.0) bill(LB.inv,SA(0.4),0.88*pop(47.6),pop(47.6,0.2)); else bill(LB.cartas,SA(0.4),0.92*pop(51.1),1); }
  if(bt==='duda'&&t>=54.4) bill(LB.duda,SA(0.42),0.88*pop(54.4),pop(54.4,0.2));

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
