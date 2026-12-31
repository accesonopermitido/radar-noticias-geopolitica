/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','mad','tor','der','yem','cero','gue','doc','map','jiz','abh','tie','fin'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const LB={
  hook: label('MISIL HACIA RIAD',{size:135,sub:'LA CAPITAL DE ARABIA SAUDÍ'}),
  mad:  label('JUEVES, DE MADRUGADA',{size:115,sub:'31 DE DICIEMBRE DE 2026'}),
  tor:  label('«EVACÚEN LA TORRE»',{size:120,sub:'AVISO HUTÍ · AL MAJDOUL, 244 METROS'}),
  der:  label('INTERCEPTADO',{size:140,sub:'SEGÚN LA COALICIÓN SAUDÍ'}),
  yem:  label('BOMBARDEOS EN YEMEN',{size:115,sub:'44 MUERTOS EN 48 HORAS, DICEN LOS HUTÍES'}),
  cero: label('TRATADO CERO',{size:140,sub:'TRATADO DE TAIF · 1934'}),
  gue:  label('TRAS LA GUERRA DE 1934',{size:110,sub:'ARABIA SAUDÍ Y YEMEN'}),
  paz:  label('«PAZ PERPETUA»',{size:130,sub:'ARTÍCULO 1'}),
  fue:  label('SIN RECURRIR A LA FUERZA',{size:105,sub:'ARTÍCULO 8'}),
  map:  label('YEMEN DEJA DE RECLAMARLAS',{size:100,sub:'NAJRÁN · ASIR · JIZÁN'}),
  jiz:  label('PUERTO DE JIZÁN',{size:125,sub:'ATAQUE REIVINDICADO POR LOS HUTÍES'}),
  abh:  label('AEROPUERTO DE ABHA',{size:115,sub:'TAMBIÉN DICEN HABERLO ATACADO'}),
  tie:  label('LAS MISMAS TIERRAS',{size:120,sub:'DE 1934 A 2026'}),
};
const NIGHT=[0x070b1c,0x1a2040,0x3c3240], DAWN=[0x24345c,0xb07860,0xe0a070], DAY=[0x4a78b8,0xa8c0d4,0xd8d4c4], OLD=[0x5a7aa8,0xb8c8d0,0xe0dcc8], HAZE=[0x7a98b8,0xc4c0b0,0xd8c8a8];
const hash=(i)=>rnd(i*3.7+1.3);

window.renderAt=function(t){
  const bt=beatOf(t); FXL.forEach(f=>f.update(t,false));
  const atR=['hook','mad','tor','der','fin'].includes(bt), atT=['cero','gue','doc','map','tie'].includes(bt);
  rydG.visible=atR; desG.visible=bt==='der'; yemG.visible=bt==='yem'; rioG.visible=atT; jizG.visible=bt==='jiz'; abhG.visible=bt==='abh';
  YE.sm.forEach(s=>s.visible=bt==='yem'); JZ.sm.forEach(s=>s.visible=bt==='jiz'); JZ.fi.visible=JZ.ant.visible=bt==='jiz';
  RY.mis.visible=bt==='hook'; RY.far.visible=bt==='mad'; RY.ppl.forEach(p=>p.visible=bt==='tor'); RY.walk.forEach(p=>{ p.visible=bt==='mad'||bt==='fin'; p.position.z=p.userData.z0-((bt==='fin'?t-B.fin:t-B.mad))*1.1; }); RY.flag.visible=bt==='mad'||bt==='fin'; RY.cars.forEach(c=>c.visible=bt==='mad'||bt==='fin'||bt==='tor');
  ocean.visible=bt==='jiz'; if(ocean.visible){ ocean.position.copy(JIZ).add(V(0,-0.4,420)); waves(t); oceanMat.color.set(0x1c3a4c); oceanMat.roughness=0.22; oceanMat.clearcoat=0.3; }
  sky.visible=true; sunDisc.visible=false; const night=['hook','mad','tor','der'].includes(bt), dawn=bt==='fin'||bt==='jiz';
  const sk=night?NIGHT:(dawn?DAWN:(atT?OLD:(bt==='yem'?HAZE:DAY))); skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  sun.color.set(night?0x9ab0e0:(dawn?0xffc090:0xfff0dc)); hemi.color.set(night?0x5a6a9a:(dawn?0xc0b0b8:0xffe8d0)); hemi.groundColor.set(night?0x4a3a2a:0x5a5044);
  hemi.intensity=night?0.45:(atT?0.3:(dawn?0.6:0.85)); sun.intensity=night?0.55:(atT?0:(dawn?1.5:1.9)); hq.setEnv(night?0.2:(atT?0.35:0.42));
  scene.fog.near=night?500:(dawn?500:(atT?500:260)); scene.fog.far=night?3300:(dawn?3400:2400); scene.fog.color.set(night?0x3a3040:(dawn?0xb88a74:(bt==='yem'?0xc8bca4:0xb8c4cc)));
  bldMs.forEach(m=>m.emissiveIntensity=bt==='fin'?0.42:0.7); RY.grM.emissiveIntensity=bt==='fin'?0.25:0.55; RY.tower.userData.glass.emissiveIntensity=bt==='fin'?0.45:0.75; RY.tower.userData.led.emissiveIntensity=bt==='fin'?0.5:0.9;
  document.getElementById('gl').style.filter=atT&&bt!=='tie'?'sepia(0.35) saturate(0.88) contrast(1.02) brightness(0.93)':'none';
  Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,far:900}); 
  inL.forEach(l=>{ l.intensity=0; l.distance=30; l.color.set(0xfff0dc); }); key.intensity=0; key.angle=0.8; key.color.set(0xffe8cc); key.distance=0;
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));
  let p,q,fov=45,la=V(0,0,0),sunOff=V(260,300,160),near=0.05;
  const roomLights=(G,pts,I=14,dist=30)=>{ inL.forEach((l,i)=>{ if(!pts[i]) return; l.intensity=I; l.distance=dist; l.position.copy(G).add(pts[i]); }); };

  if(bt==='mad'||bt==='fin'||bt==='tor'){ RY.cars.forEach(c=>{ const u=c.userData; let z=u.z0-u.s*0+(u.s>0?-1:1)*u.v*t; const span=336; z=((z+300)%span+span)%span-300; c.position.z=z; u.wheels.forEach(w=>{ w.rotation.z=(Math.abs(w.rotation.y)>1?1:-1)*u.v*t/u.R; }); }); wave(RY.flag,t,1); }
  if(bt==='hook'){ // persecución: el misil baja hacia la ciudad
    const x=lin(t,0,B.mad); const mp=V(mix(120,30,x),mix(350,262,x),mix(1080,440,x)); RY.mis.position.copy(mp); const d=V(-90,-120,-640).normalize(); RY.mis.quaternion.setFromUnitVectors(V(1,0,0),d); RY.mis.rotateX(0.5+t*0.12); RY.mf.update(t,true,1); RY.pt.intensity=60+12*Math.sin(t*31);
    const e=ease(x); p=mp.clone().add(V(mix(6.2,4.8,e),mix(3.4,4.1,e),mix(15.2,16.4,e))); q=mp.clone().add(V(mix(0.9,1.2,e),mix(1.7,1.6,e),0)); bldMs.forEach(m=>m.emissiveIntensity=1.25); RY.grM.emissiveIntensity=1.3; la=mp.clone(); sunOff=V(160,260,190); fov=50; sun.intensity=0.9; key.intensity=300; key.angle=0.5; key.position.copy(mp).add(V(13,10,12)); key.target.position.copy(mp); }
  else if(bt==='mad'){ const x=lin(t,B.mad,B.tor); p=V(mix(-18.4,-18.9,x),mix(1.75,2.0,x),mix(37.5,35.5,x)); q=V(mix(-40,-39,x),mix(33,35,x),-90); fov=54; la=V(-20,0,0); const a=V(150,330,-900), b=V(-20,205,-1050); const m=a.clone().lerp(b,x*1.05); RY.far.position.copy(m); RY.far.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize()); inL[0].intensity=70; inL[0].distance=60; inL[0].color.set(0xffd0a0); inL[0].position.set(-15,10,30); }
  else if(bt==='tor'){ const x=lin(t,B.tor,B.der), y=ease(lin(t,B.tor+0.9,B.der-0.9)); p=V(mix(-60.5,-61.8,x),mix(1.65,1.8,y),mix(2.5,-1.0,x)); q=V(-62,mix(46,98,y),-215); fov=58; la=V(-62,0,-60); RY.ppl.forEach((pp,i)=>{ pp.position.z=pp.userData.z0+(t-B.tor)*1.25; pp.position.y=0.16+Math.abs(Math.sin(t*5.2+i))*0.02; pp.visible=pp.position.z<p.z-2.2; }); inL[0].intensity=42; inL[0].distance=50; inL[0].color.set(0xffd8b0); inL[0].position.set(-56,8,-8); inL[1].intensity=42; inL[1].distance=50; inL[1].color.set(0xffd8b0); inL[1].position.set(-68,8,-22); }
  else if(bt==='der'){ const k=t-B.der, tb=1.5; const L=DS.mz, bm=DS.boom; const x=lin(t,B.der,B.yem);
    const u=clamp(k/tb); const pos=L.clone().lerp(bm,Math.pow(u,1.25)).add(V(0,Math.sin(u*Math.PI)*46,0)); const u2=Math.min(1,u+0.01); const pos2=L.clone().lerp(bm,Math.pow(u2,1.25)).add(V(0,Math.sin(u2*Math.PI)*46,0)); DS.im.position.copy(pos); if(u<0.99) DS.im.quaternion.setFromUnitVectors(V(0,1,0),pos2.clone().sub(pos).normalize()); DS.im.visible=k<tb; DS.ig.scale.setScalar(5+u*24);
    DS.puff.forEach((s,i)=>{ const f=(i+0.5)/DS.puff.length; const born=f*tb; const on=k>born; s.visible=on; if(!on) return; const w=Math.pow(f,1.25); s.position.copy(L).lerp(bm,w).add(V(0,Math.sin(f*Math.PI)*46,0)); const age=k-born; const sc=(3+f*30)*(0.7+Math.min(1.6,age*0.8)); s.position.x+=age*1.6*(hash(i)-0.3)*2; s.scale.setScalar(sc); s.material.opacity=0.42*Math.exp(-age*0.35); s.material.rotation=hash(i+5)*6; s.material.color.set(f<0.06&&age<0.6?0xffc890:0x9a8e88); });
    const a=bm.clone().add(V(420,330,-420)); const v=clamp(k/tb); DS.in.position.copy(a).lerp(bm,v); DS.in.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(bm).normalize()); DS.in.visible=k<tb;
    const kb=k-tb; const on=kb>=0; DS.fl.visible=on&&kb<0.9; DS.fl.position.copy(bm); DS.fl.scale.setScalar(on?120+330*eout(kb/0.35):1); DS.fl.material.opacity=on?0.8*Math.exp(-kb*4.2):0; DS.pl.intensity=on?260*Math.exp(-kb*2.6):0;
    DS.bf.forEach((s,i)=>{ s.visible=on&&kb<2.2; if(!on) return; const dr=V(hash(i)-0.5,hash(i+40)-0.5,hash(i+80)-0.5).normalize().multiplyScalar(12+70*hash(i+7)); s.position.copy(bm).addScaledVector(dr,eout(clamp(kb/0.8))).add(V(0,-kb*kb*3,0)); s.scale.setScalar((36+44*hash(i+3))*(0.5+eout(clamp(kb/0.5)))); s.material.opacity=0.34*Math.exp(-kb*2.1); });
    DS.bs.forEach((s,i)=>{ s.visible=on; if(!on) return; const dr=V(hash(i+9)-0.5,(hash(i+44)-0.4)*0.8,hash(i+88)-0.5).normalize().multiplyScalar(20+76*hash(i+11)); s.position.copy(bm).addScaledVector(dr,eout(clamp(kb/1.6))).add(V(kb*5,kb*2,0)); s.scale.setScalar((56+52*hash(i+1))*(0.5+0.8*eout(clamp(kb/1.4)))); s.material.opacity=0.4*clamp(kb*3)*Math.exp(-kb*0.18); s.material.color.set(0x5a4c44).lerp(new THREE.Color(0xd08a50),Math.exp(-kb*2.2)*0.8); s.material.rotation=hash(i)*6+kb*0.1; });
    DS.deb.forEach((s,i)=>{ s.visible=on; if(!on) return; const dr=V(hash(i+19)-0.5,hash(i+54)*0.7,hash(i+98)-0.5).normalize().multiplyScalar(60+90*hash(i+21)); s.position.copy(bm).addScaledVector(dr,kb*0.8).add(V(0,-kb*kb*22,0)); s.scale.setScalar(9+5*Math.sin(t*20+i)); s.material.opacity=0.85*Math.exp(-kb*0.6); });
    p=DES.clone().add(V(mix(9.4,8.8,x),mix(2.3,2.5,x),mix(20.5,19.4,x))); q=DES.clone().add(V(mix(-0.5,0.2,x),mix(19,21,x),-42)); fov=60; la=DES.clone(); sunOff=V(120,220,200); sun.intensity=0.5+(on?0.9*Math.exp(-kb*3):0); if(on&&kb<1.2) sun.color.lerp(new THREE.Color(0xffb070),Math.exp(-kb*2));
    inL[0].intensity=62+(k<0.9?260*Math.exp(-k*5):0); inL[0].distance=70; inL[0].color.set(0xffc890); inL[0].position.copy(DES).add(V(9,7,9)); inL[1].intensity=36; inL[1].distance=60; inL[1].color.set(0xffd8b0); inL[1].position.copy(DES).add(V(-9,6,8)); }
  else if(bt==='yem'){ const x=ease(lin(t,B.yem,B.cero)); YE.sm.forEach(s=>s.update(t,true,0.8)); wave(YE.flag,t,1); p=YEM.clone().add(V(mix(2.6,-0.6,x),mix(2.0,2.5,x),mix(6.2,3.6,x))); q=YEM.clone().add(V(mix(0.4,-0.6,x),mix(10.8,11.6,x),-30)); la=YEM.clone().add(V(0,0,-15)); sunOff=V(180,210,210); fov=54; }
  else if(atT){ la=RIO.clone(); const T=RI.T; RI.PG.visible=['cero','gue','doc'].includes(bt); RI.map.visible=!RI.PG.visible; RI.ink.visible=RI.PG.visible; RI.flags.forEach(f=>wave(f,t));
    RI.hl.forEach((m,i)=>{ const s0=[27.45,29.6,30.35][i]; const g=ease(lin(t,s0,s0+0.55)); const w=Math.max(0.0001,m.userData.w*g); m.scale.x=w; m.position.x=m.userData.x0+w/2; m.visible=bt==='doc'&&g>0.001; });
    RI.pins.forEach((pn,i)=>{ const s0=bt==='map'?[33.2,34.05,34.6][i]:0; const g=bt==='tie'?1:eout(lin(t,s0,s0+0.22)); pn.visible=g>0.01; pn.position.y=0.003+0.09*(1-g); pn.userData.hm.color.set(bt==='tie'&&i>0&&t>B.tie+0.35+(i-1)*0.45?0xb02a1c:0x2f7a48); }); RI.rings.forEach((r,i)=>{ const g=bt==='tie'?eout(lin(t,B.tie+0.35+i*0.45,B.tie+0.75+i*0.45)):0; r.visible=g>0.01; r.scale.setScalar(Math.max(0.01,g)); });
    if(bt==='cero'){ const x=ease(lin(t,B.cero,B.gue)); p=RIO.clone().add(V(mix(0.75,0.1,x),mix(1.72,1.66,x),mix(3.5,2.7,x))); q=RIO.clone().add(V(0,mix(1.62,1.5,x),mix(-3,-2,x))); fov=54; roomLights(RIO,[V(-3,3.9,1.5),V(3,3.9,1.5),V(0,3.6,-1.2)],7); key.intensity=11; key.position.copy(RIO).add(V(1.2,4.2,2.6)); key.target.position.copy(RIO).add(V(0,1.0,-0.6)); }
    else if(bt==='gue'){ const x=ease(lin(t,B.gue,B.doc)); p=RIO.clone().add(V(mix(-0.7,-0.2,x),mix(1.62,1.6,x),mix(1.75,1.55,x))); q=RIO.clone().add(V(mix(0.0,0.02,x),1.67,-1.2)); fov=50; roomLights(RIO,[V(-2.4,3.6,1.2),V(2.4,3.6,1.2),V(0,3.4,0.4)],6); key.intensity=9; key.position.copy(RIO).add(V(0.9,3.4,1.9)); key.target.position.copy(RIO).add(V(0,1.4,-1)); }
    else if(bt==='doc'){ const x=ease(lin(t,B.doc,B.map)); const c=RIO.clone().add(V(0.156,T+0.02,0.16-0.022)); p=c.clone().add(V(mix(-0.03,0.0,x),mix(0.66,0.6,x),mix(0.2,0.14,x))); q=c.clone().add(V(0,0,mix(-0.085,-0.075,x))); fov=48; near=0.01; roomLights(RIO,[V(-2,3.6,1.5),V(2,3.6,1.5),V(0,3,-0.4)],3.4); key.intensity=3.6; key.angle=0.5; key.position.copy(RIO).add(V(1.1,3.2,1.6)); key.target.position.copy(c); }
    else { const mz=0.03; const x=ease(lin(t,bt==='map'?B.map:B.tie,bt==='map'?B.jiz:B.fin)); const c=RIO.clone().add(V(bt==='map'?0:-0.03,T+0.01,mz)); if(bt==='map'){ p=c.clone().add(V(mix(0.05,-0.02,x),mix(1.08,0.98,x),mix(0.36,0.28,x))); q=c.clone().add(V(0,0,mix(-0.185,-0.165,x))); fov=58; } else { p=c.clone().add(V(mix(0.06,-0.01,x),mix(0.96,0.86,x),mix(0.24,0.18,x))); q=c.clone().add(V(0,0,mix(-0.235,-0.215,x))); fov=52; } near=0.01; roomLights(RIO,[V(-2,3.6,1.5),V(2,3.6,1.5),V(0,3,-0.4)],3.6); key.intensity=4; key.angle=0.5; key.position.copy(RIO).add(V(1.3,3.0,1.2)); key.target.position.copy(c); } sunOff=V(160,150,120); }
  else if(bt==='jiz'){ const x=ease(lin(t,B.jiz,B.abh)); JZ.sm.forEach(s=>s.update(t,true,1)); JZ.fi.update(t,true,0.9); JZ.ant.update(t,true,0.8); wave(JZ.flag,t,1); JZ.tk.position.y=wH(0,0,t)*0.15; JZ.tugs.forEach((q,i)=>{ const u=q.userData, k=t-B.jiz; q.position.set(u.x+Math.cos(u.ry)*u.v*k,0,u.z-Math.sin(u.ry)*u.v*k); u.tb.position.y=Math.sin(t*1.1+i*2)*0.12; u.tb.rotation.set(Math.sin(t*0.9+i)*0.018,0,Math.sin(t*1.2+i)*0.014); }); p=JIZ.clone().add(V(mix(-150,-138,x),mix(12,14,x),mix(118,106,x))); q=JIZ.clone().add(V(mix(8,10,x),mix(36,37,x),-10)); la=JIZ.clone().add(V(0,0,0)); sunOff=V(-240,110,220); fov=52; Object.assign(sun.shadow.camera,{left:-130,right:130,top:120,bottom:-120}); }
  else if(bt==='abh'){ const x=ease(lin(t,B.abh,B.tie)); wave(AB.flag,t,1); p=ABH.clone().add(V(mix(24,21.5,x),mix(2.2,2.5,x),mix(23,20,x))); q=ABH.clone().add(V(mix(-6,-6.5,x),mix(13.5,14.5,x),-28)); la=ABH.clone(); sunOff=V(200,190,220); fov=56; AB.ppl.forEach((pp,i)=>{ }); }
  else { const x=ease(lin(t,B.fin,B.end+1)); p=V(mix(-17.6,-18.6,x),mix(1.8,2.6,x),mix(40,36.5,x)); q=V(mix(-39,-38,x),mix(33,36,x),-90); fov=54; la=V(-20,0,0); sunOff=V(300,90,160); }
  sun.shadow.camera.updateProjectionMatrix();
  p.add(V(Math.sin(t*0.9)*0.02,Math.sin(t*1.3)*0.015,0).multiplyScalar(atT?0.25:1)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.near=near; cam.updateProjectionMatrix(); if(window.DBG){ cam.position.set(...window.DBG.p); cam.lookAt(...window.DBG.q); cam.fov=window.DBG.fov||40; cam.near=window.COVER?0.3:0.01; cam.updateProjectionMatrix(); }
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff); sky.position.copy(cam.position);

  const L1=(k,st,y=0.4)=>{ if(t>=st) bill(LB[k],SA(y),0.9*pop(st),pop(st,0.2)); };
  if(bt==='hook') L1('hook',0.45);
  if(bt==='mad') L1('mad',4.2);
  if(bt==='tor') L1('tor',7.9);
  if(bt==='der') L1('der',12.88);
  if(bt==='yem') L1('yem',17.3);
  if(bt==='cero') L1('cero',20.2);
  if(bt==='gue') L1('gue',24.6);
  if(bt==='doc'){ if(t<29.0) L1('paz',27.55); else L1('fue',30.3); }
  if(bt==='map') L1('map',33.3);
  if(bt==='jiz') L1('jiz',37.9);
  if(bt==='abh') L1('abh',40.4);
  if(bt==='tie') L1('tie',42.6);

  CV.visible=!!window.COVER; if(window.COVER&&bt==='fin'){ wave(CV.f,t,0.8); wave(CV.f2,t+1,0.9); RY.flag.visible=false; RY.walk.forEach(q=>q.visible=false); hq.overlay.visible=false; const mp=cam.position.clone().add(V(-16.6,15.6,-96)); RY.mis.visible=true; RY.mis.position.copy(mp); RY.mis.scale.setScalar(0.68); RY.mis.quaternion.setFromUnitVectors(V(1,0,0),V(0.72,-0.58,-0.35).normalize()); RY.mf.update(t,true,1); RY.pt.intensity=60; sky.visible=true; skyU.top.value.set(0x1c3a70); skyU.mid.value.set(0x5a86b8); skyU.bot.value.set(0xe0a878); hemi.intensity=0.75; sun.intensity=1.5; sun.position.copy(la.set(-95,0,30)).add(V(120,130,170)); sun.target.position.copy(la); }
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
