
/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','sir','soc','ops','tre','fre','igl','cero','deb','fin'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const inL=[0,1,2].map(()=>{ const l=new THREE.PointLight(0xffd8a8,0,30,1.4); l.castShadow=false; scene.add(l); return l; });
const LB={
  hook: label('MISILES SOBRE KIEV',{size:125,sub:'HORAS ANTES DE LA TREGUA DE AÑO NUEVO'}),
  med:  label('PASADA LA MEDIANOCHE',{size:120,sub:'SIRENAS EN KIEV'}),
  exp:  label('AL MENOS 4 EXPLOSIONES',{size:115,sub:'MISILES BALÍSTICOS'}),
  kli:  label('VITALI KLITSCHKO',{size:125,sub:'ALCALDE DE KIEV'}),
  imp:  label('2 IMPACTOS',{size:135,sub:'EN LA ORILLA ESTE DEL DNIÉPER'}),
  ser:  label('SERVICIOS SOCIALES',{size:120,sub:'UNO DE LOS EDIFICIOS ALCANZADOS'}),
  zel:  label('ZELENSKI AVISA',{size:130,sub:'UN GRAN ATAQUE ANTES DE LA TREGUA'}),
  m70:  label('«UNOS 70 MISILES»',{size:125,sub:'LISTOS PARA ATACAR, SEGÚN ZELENSKI'}),
  usa:  label('NEGOCIADA POR EE. UU.',{size:118,sub:'TREGUA DE AÑO NUEVO'}),
  h48:  label('48 HORAS',{size:140,sub:'DESDE LAS 22:01, HORA DE ESPAÑA'}),
  tres: label('2.ª DE 3 TREGUAS',{size:125,sub:'NAVIDAD · AÑO NUEVO · NAVIDAD ORTODOXA'}),
  vio:  label('CIENTOS DE VIOLACIONES',{size:112,sub:'ACUSACIONES MUTUAS EN LA 1.ª TREGUA'}),
  ene:  label('3.ª: 7 DE ENERO',{size:130,sub:'NAVIDAD ORTODOXA'}),
  cero: label('TRATADO CERO',{size:140,sub:'UNA TREGUA PRECEDIDA DE BOMBAS'}),
  mns:  label('MINSK II',{size:140,sub:'12 DE FEBRERO DE 2015'}),
  af:   label('ALTO EL FUEGO',{size:130,sub:'DESDE EL 15 DE FEBRERO'}),
  com:  label('COMBATES FEROCES',{size:122,sub:'LOS DOS DÍAS ANTES DE LA TREGUA'}),
  deb:  label('DEBÁLTSEVE',{size:135,sub:'LA LUCHA SIGUE TRAS EL ALTO EL FUEGO'}),
  ret:  label('RETIRADA UCRANIANA',{size:118,sub:'18 DE FEBRERO DE 2015'}),
  fin:  label('MINSK II · 2015',{size:130,sub:'EL TRATADO CERO DE ESTA TREGUA'}),
};
const NIGHT=[0x060a14,0x141c30,0x2e2c38], DUSKW=[0x1e2638,0x5a6278,0x9a8a88], OVER=[0x8a909a,0xb4b8bc,0xc8c8c4];
const MDIR=V(0.45,1,0.2).normalize();
function hitFX(h,t){ const k=t-h.ti; const u=lin(t,h.ti-0.8,h.ti);
  h.mis.visible=u>0&&u<1; if(h.mis.visible){ h.mis.position.copy(h.p).add(V(0,0,18)).addScaledVector(MDIR,(1-u)*140); h.mis.quaternion.setFromUnitVectors(V(0,1,0),MDIR); }
  const fk=k>0?eout(lin(k,0,0.1))*(1-ease(lin(k,0.1,1.4))):0; h.fl.visible=fk>0.01; h.fl.scale.setScalar(20+75*fk); h.fl.material.opacity=Math.min(0.85,fk);
  h.L.intensity=fk*300; h.f.update(t,k>0,k>0?0.35+0.45*eout(lin(k,0,0.6)):0); h.s.update(t,k>0.25,1); }
const sepia='sepia(0.8) saturate(0.7) contrast(1.04) brightness(0.82)';

window.renderAt=function(t){
  const bt=beatOf(t);
  const atK=bt==='hook'||bt==='fin';
  kyvG.visible=atK; strG.visible=bt==='sir'; socG.visible=bt==='soc'; opsG.visible=bt==='ops'; sqrG.visible=bt==='tre'; frtG.visible=bt==='fre'; iglG.visible=bt==='igl'; mnsG.visible=bt==='cero'; debG.visible=bt==='deb';
  KV.hits.forEach(h=>{ h.f.visible=h.s.visible=h.mis.visible=h.fl.visible=false; h.L.intensity=0; });
  const interior=bt==='ops'||bt==='cero', night=['hook','sir','soc','tre','igl','fin'].includes(bt);
  ocean.visible=atK; oceanMat.roughness=0.5; oceanMat.clearcoat=0.05; if(atK){ ocean.position.set(0,-0.2,-130); waves(t*0.6); }
  sky.visible=!interior;
  const sk=night?NIGHT:(bt==='fre'?DUSKW:OVER); skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  hemi.color.set(night?0x7a8ab0:(bt==='deb'?0xe0e0e0:0xffe8d0)); hemi.groundColor.set(night?0x202028:0x5a5650);
  hemi.intensity=interior?0.3:(night?0.32:(bt==='fre'?0.55:0.9)); sun.color.set(night?0x9ab0e0:(bt==='fre'?0xffc8a0:0xf4f0e8)); sun.intensity=interior?0:(night?0.35:(bt==='fre'?0.8:1.2)); hq.setEnv(interior?0.3:(night?0.18:0.4));
  scene.fog.near=interior?400:(night?140:120); scene.fog.far=interior?900:(night?900:700); scene.fog.color.set(night?0x161c2a:(bt==='fre'?0x6a6a78:0xb8bcc0));
  document.getElementById('gl').style.filter=(bt==='cero'||bt==='deb')?sepia:'none';
  Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:700}); sun.shadow.camera.updateProjectionMatrix();
  inL.forEach(l=>{ l.intensity=0; l.distance=30; });
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));
  const lampsOn=(arr,G,I=22)=>{ arr.slice(0,3).forEach((l,i)=>{ inL[i].intensity=I; inL[i].position.copy(G.position).add(l.position).add(l.userData.lens.clone().applyAxisAngle(V(0,1,0),l.rotation.y)); }); };

  /* animation */
  if(atK){ KV.hits.forEach(h=>hitFX(h,t)); if(bt==='fin') KV.hits.forEach(h=>{ h.fl.visible=false; h.L.intensity=0; }); }
  if(bt==='sir'){ ST.flash.forEach((s,i)=>{ const ti=[7.1,8.7][i]; const k=t-ti; const fk=k>0?eout(lin(k,0,0.1))*(1-ease(lin(k,0.1,1.3))):0; s.visible=fk>0.01; s.scale.setScalar(40+160*fk); s.material.opacity=fk; }); }
  if(bt==='soc'){ SC.fire.update(t,true,1); SC.fire2.update(t,true,0.8); SC.smoke.update(t,true,1); const on=(Math.floor(t*4)%2)===0; SC.truck.userData.beacons.forEach((b,i)=>b.material.color.set(0x2a5cff).multiplyScalar(((on?i:1-i)?1.3:0.15))); }
  if(bt==='ops'){ OP.marks.forEach((m,i)=>{ m.visible=t>=22.3+i*0.012; }); }
  if(bt==='tre') SQ.draw(t-B.tre);
  if(bt==='fre') FR.smoke.forEach(s=>s.update(t,true,1)); if(bt==='fre') FR.flash.forEach((f,i)=>{ const ph=((t*0.55+f.ph)%1.6); const fk=ph<0.5?eout(lin(ph,0,0.06))*(1-ease(lin(ph,0.06,0.5))):0; f.s.visible=fk>0.01; f.s.scale.setScalar(16+50*fk); f.s.material.opacity=fk*0.7; f.L.intensity=fk*90; });
  if(bt==='deb'){ DB.smoke.forEach(s=>s.update(t,true,1)); DB.trucks.forEach(tk=>{ const d=(t-B.deb)*5.5; tk.position.set(tk.userData.x0-d,0.02,-1.8); tk.rotation.y=Math.PI; tk.userData.wheels.forEach(w=>{ w.rotation.z=(Math.abs(w.rotation.y)>1?-1:1)*d/tk.userData.R; }); }); }
  if(bt==='igl') IG.spots.forEach(L=>L.intensity=70);
  if(bt==='cero') MN.lights.forEach(L=>L.intensity=18);

  /* camera */
  let p,q,fov=50,la=KYV.clone(),sunOff=V(-200,300,120);
  if(bt==='hook'){ const x=ease(lin(t,0,B.sir)); p=V(mix(-8,-3,x),mix(3.9,3.7,x),mix(10.5,9.2,x)); q=V(mix(-14,2,x),mix(21,20,x),-200); la=V(0,0,-120); fov=40; }
  else if(bt==='sir'){ const x=ease(lin(t,B.sir,B.soc)); p=STR.clone().add(V(mix(21,19.5,x),mix(1.6,1.8,x),mix(-1.5,-2.8,x))); q=STR.clone().add(V(16,mix(8.4,9.4,x),-6.8)); fov=50; la=STR.clone(); lampsOn(ST.lamps,strG); }
  else if(bt==='soc'){ const x=ease(lin(t,B.soc,B.ops)); p=SOC.clone().add(V(mix(-16,3,x),mix(2.0,2.6,x),mix(25,21,x))); q=SOC.clone().add(V(mix(-7,0,x),mix(5,6.5,x),0)); la=SOC.clone(); lampsOn(SC.lamps,socG,14); }
  else if(bt==='ops'){ const x=ease(lin(t,B.ops,B.tre)); p=OPS.clone().add(V(mix(-3,1.5,x),mix(2.6,2.4,x),mix(8.5,5.6,x))); q=OPS.clone().add(V(mix(-1,1.8,x),mix(2.2,3.6,x),-6)); la=OPS.clone();
    inL.forEach((l,i)=>{ l.intensity=12; l.distance=20; l.position.copy(OPS).add(V(-6+i*6,5.4,2)); }); }
  else if(bt==='tre'){ const x=ease(lin(t,B.tre,B.fre)); p=SQR.clone().add(V(mix(-6,6,x),mix(2.2,2.6,x),mix(34,30,x))); q=SQR.clone().add(V(mix(8,22,x),mix(21,22,x),-30)); la=SQR.clone(); lampsOn(SQ.lamps,sqrG,16); }
  else if(bt==='fre'){ const x=ease(lin(t,B.fre,B.igl)); p=FRT.clone().add(V(mix(-1.5,1.0,x),mix(1.55,1.45,x),mix(2.6,1.9,x))); q=FRT.clone().add(V(mix(-6,6,x),1.6,-60)); la=FRT.clone(); sunOff=V(-260,60,-200); }
  else if(bt==='igl'){ const x=ease(lin(t,B.igl,B.cero)); p=IGL.clone().add(V(mix(-14,-8,x),mix(1.8,2.2,x),mix(50,44,x))); q=IGL.clone().add(V(0,mix(15,18,x),-10)); la=IGL.clone(); }
  else if(bt==='cero'){ const x=ease(lin(t,B.cero,B.deb)); p=MNS.clone().add(V(mix(-4,1.5,x),mix(2.0,1.8,x),mix(6.5,4.2,x))); q=MNS.clone().add(V(mix(-1,0.5,x),mix(1.3,1.25,x),-1.4)); la=MNS.clone(); }
  else if(bt==='deb'){ const x=ease(lin(t,B.deb,B.fin)); p=DEB.clone().add(V(mix(-40,-58,x),mix(2.4,2.2,x),mix(9,8,x))); q=DEB.clone().add(V(mix(-14,-34,x),mix(1.8,2.0,x),-2)); la=DEB.clone().add(V(-40,0,0)); sunOff=V(-160,200,220); }
  else { const x=ease(lin(t,B.fin,B.end+1)); p=V(mix(12,6,x),mix(3.9,3.7,x),mix(10.5,9.5,x)); q=V(mix(14,-4,x),mix(21,20,x),-200); la=V(0,0,-120); fov=42; }
  p.add(V(Math.sin(t*0.9)*0.03,Math.sin(t*1.3)*0.025,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.near=0.1; cam.updateProjectionMatrix(); if(window.DBG){ cam.position.set(...window.DBG.p); cam.lookAt(...window.DBG.q); cam.fov=window.DBG.fov||40; cam.near=0.02; cam.updateProjectionMatrix(); }
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff);
  sky.position.copy(cam.position);

  /* labels */
  if(bt==='hook'&&t>=0.85) bill(LB.hook,SA(0.4),0.92*pop(0.85),pop(0.85,0.2));
  if(bt==='sir'){ if(t<8.2) bill(LB.med,SA(0.4),0.9*pop(5.85),pop(5.85,0.2)); else bill(LB.exp,SA(0.4),0.92*pop(8.2),1); }
  if(bt==='soc'){ if(t<12.95) bill(LB.kli,SA(0.4),0.88*pop(11.25),pop(11.25,0.2)); else if(t<16.8) bill(LB.imp,SA(0.4),0.88*pop(12.95),1); else bill(LB.ser,SA(0.4),0.9*pop(16.85),1); }
  if(bt==='ops'){ if(t<22.25) bill(LB.zel,SA(0.42),0.9*pop(20.1),pop(20.1,0.2)); else bill(LB.m70,SA(0.42),0.9*pop(22.3),1); }
  if(bt==='tre'){ if(t<29.75) bill(LB.usa,SA(0.4),0.9*pop(27.35),pop(27.35,0.2)); else bill(LB.h48,SA(0.4),0.88*pop(29.8),1); }
  if(bt==='fre'){ if(t<38.9) bill(LB.tres,SA(0.4),0.9*pop(35.45),pop(35.45,0.2)); else bill(LB.vio,SA(0.4),0.92*pop(38.95),1); }
  if(bt==='igl'&&t>=43.0) bill(LB.ene,SA(0.4),0.88*pop(43.0),pop(43.0,0.2));
  if(bt==='cero'){ if(t<50.5) bill(LB.cero,SA(0.4),0.9*pop(46.9),pop(46.9,0.2)); else if(t<53.4) bill(LB.mns,SA(0.4),0.84*pop(50.55),1); else bill(LB.af,SA(0.4),0.88*pop(53.45),1); }
  if(bt==='deb'){ if(t<59.8) bill(LB.com,SA(0.4),0.9*pop(56.95),pop(56.95,0.2)); else if(t<61.9) bill(LB.deb,SA(0.4),0.88*pop(59.85),1); else bill(LB.ret,SA(0.4),0.9*pop(61.95),1); }
  if(bt==='fin'&&t>=65.75) bill(LB.fin,SA(0.4),0.88*pop(65.75),pop(65.75,0.2));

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
