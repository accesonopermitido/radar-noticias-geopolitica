/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','man','esp','qui','tan','cero','fir','doc','inv','onu','sig','con','fin'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const LB={
  hook: label('FIN DEL MANDATO',{size:135,sub:'MISIÓN DE LA ONU EN LÍBANO'}),
  man:  label('1978 – 2026',{size:150,sub:'FINUL · 48 AÑOS'}),
  esp:  label('7.500 CASCOS AZULES',{size:118,sub:'UNOS 650, ESPAÑOLES'}),
  qui:  label('15 ESPAÑOLES MUERTOS',{size:112,sub:'EN LA MISIÓN, DESDE 2006'}),
  tan:  label('TROPAS ISRAELÍES',{size:125,sub:'EN EL SUR DE LÍBANO'}),
  cero: label('TRATADO CERO',{size:140,sub:'ARMISTICIO DE 1949'}),
  fir:  label('RAS NAQURA',{size:140,sub:'23 DE MARZO DE 1949'}),
  doc:  label('NO CRUZAR LA LÍNEA',{size:118,sub:'ARTÍCULO 3'}),
  irr:  label('TAMPOCO IRREGULARES',{size:112,sub:'ARTÍCULO 3'}),
  inv:  label('ISRAEL CRUZA LA LÍNEA',{size:112,sub:'MARZO DE 1978'}),
  onu:  label('NACE LA FINUL',{size:135,sub:'RESOLUCIÓN 425 DE LA ONU'}),
  sig:  label('FUERZA «PROVISIONAL»',{size:112,sub:'CASI MEDIO SIGLO'}),
  con:  label('DECISIÓN PENDIENTE',{size:118,sub:'PLAZO: 31 DE MARZO DE 2027'}),
  fin:  label('RETIRADA EN 2027',{size:125,sub:'EMPIEZA EL 1 DE ENERO'}),
};
const DAY=[0x3f74b4,0x9cbcd6,0xd4d8d0], WARM=[0x4a74a8,0xc0c4bc,0xe4d4b4], OLD=[0x5a86b0,0xb4c8d0,0xe0dcc8], DUSK=[0x2c3a68,0xb87a5c,0xf0b078], NIGHT=[0x0a1026,0x1c2848,0x2e3450];
const hash=(i)=>rnd(i*3.7+1.3);
const lerpC=(u,a,b,x)=>u.value.set(a).lerp(new THREE.Color(b),x);

window.renderAt=function(t){
  const bt=beatOf(t); const atS=['hook','man','sig','fin'].includes(bt), atB=bt==='esp'||bt==='qui', atR=['fir','doc','inv','onu'].includes(bt);
  slG.visible=atS; basG.visible=atB; colG.visible=bt==='tan'; naqG.visible=bt==='cero'; rioG.visible=atR; conG.visible=bt==='con';
  ocean.visible=bt==='cero'; if(ocean.visible){ ocean.position.copy(NAQ).add(V(150,0,-150)); waves(t); oceanMat.color.set(0x1c5a6c); oceanMat.roughness=0.2; oceanMat.clearcoat=0.35; }
  const out=atS||atB||bt==='tan'||bt==='cero'; sky.visible=out; clouds.visible=out; sunDisc.visible=false;
  let sk=DAY; if(bt==='fin') sk=DUSK; else if(bt==='cero') sk=OLD; else if(bt==='tan'||bt==='qui') sk=WARM;
  skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  sun.color.set(bt==='fin'?0xffb078:0xfff0dc); sun.intensity=atR||bt==='con'?0:(bt==='fin'?1.7:2.0); hemi.color.set(bt==='fin'?0xd0a8a0:0xffe8d0); hemi.groundColor.set(0x5a5044); hemi.intensity=atR?0.32:(bt==='con'?0.4:(bt==='fin'?0.55:0.8)); hq.setEnv(atR?0.35:(bt==='con'?0.4:0.42));
  scene.fog.near=220; scene.fog.far=2300; scene.fog.color.set(bt==='fin'?0xc89878:0xb8c6cc);
  let cloudC=bt==='fin'?0xf0b090:0xffffff, cloudO=bt==='fin'?0.3:0.34, cloudT=t*0.004;
  document.getElementById('gl').style.filter=(atR||bt==='cero')?'sepia(0.34) saturate(0.9) contrast(1.02) brightness(0.95)':'none';
  Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,far:900});
  inL.forEach(l=>{ l.intensity=0; l.distance=30; l.color.set(0xfff0dc); }); key.intensity=0; key.angle=0.8; key.color.set(0xffe8cc); key.distance=0;
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));
  let p,q,fov=45,la=V(0,0,0),sunOff=V(160,220,150),near=0.05;
  const roomLights=(G,pts,I=14,dist=30)=>{ inL.forEach((l,i)=>{ if(!pts[i]) return; l.intensity=I; l.distance=dist; l.position.copy(G).add(pts[i]); }); };

  if(atS){ wave(SL.flag,t,1); SL.pat.forEach(g=>{ g.visible=bt==='hook'; }); SL.apc.visible=bt==='hook'; SL.conv.forEach(a=>a.visible=bt==='fin'); SL.ppl.forEach(x=>x.visible=bt!=='hook'); SL.tw.userData.lens.visible=true; }
  if(bt==='hook'){ const v=1.2, x=lin(t,0,B.man), z0=-15+v*t; SL.pat.forEach(g=>{ const u=g.userData; g.position.set(u.x,0.035,z0+u.z); const k=Math.floor(((t/0.694+u.o)%1)*SL.N)%SL.N; u.fr.forEach((f,i)=>f.visible=i===k); });
    SL.apc.position.set(0.9,0.035,z0-18.5); SL.apc.userData.wheels.forEach(w=>{ w.rotation.z=(Math.abs(w.rotation.y)>1?1:-1)*v*t/0.56; });
    p=V(mix(-1.75,-1.3,x),mix(1.18,1.42,x),z0+mix(3.7,4.5,ease(x))); q=V(mix(0.15,0.25,x),mix(1.62,1.72,x),z0-4); fov=52; la=V(0,0,z0-10); sunOff=V(-110,170,150); }
  else if(bt==='man'){ const x=ease(lin(t,B.man,B.esp)); p=V(mix(-1.6,-3.0,x),mix(1.5,2.1,x),mix(-18.6,-20.6,x)); q=V(mix(-10.2,-10.6,x),mix(6.6,6.9,x),-34); fov=56; la=V(-10,0,-32); sunOff=V(120,190,170); }
  else if(bt==='sig'){ const x=lin(t,B.sig,B.con); const day=(x*2+0.18)%1, s=Math.sin(day*Math.PI*2-0.3), n=sm(0.12,-0.22,s), dk=Math.exp(-Math.pow(s/0.26,2)); // dos días que pasan a cámara rápida
    lerpC(skyU.top,DAY[0],NIGHT[0],n); lerpC(skyU.mid,DAY[1],NIGHT[1],n); lerpC(skyU.bot,DAY[2],NIGHT[2],n); skyU.mid.value.lerp(new THREE.Color(DUSK[1]),dk*0.75); skyU.bot.value.lerp(new THREE.Color(DUSK[2]),dk*0.85);
    sun.color.set(0xfff0dc).lerp(new THREE.Color(0xff9a5a),dk).lerp(new THREE.Color(0x90a8e0),n); sun.intensity=mix(2.0,0.55,n); hemi.intensity=mix(0.8,0.3,n); hemi.color.lerp(new THREE.Color(0x6a7ab0),n); hq.setEnv(mix(0.42,0.14,n)); scene.fog.color.lerp(new THREE.Color(0x1c2440),n); cloudC=new THREE.Color(0xffffff).lerp(new THREE.Color(0xf0a080),dk).lerp(new THREE.Color(0x3a4468),n); cloudT=t*0.16; cloudO=0.36;
    const e=ease(x); p=V(mix(-25.5,-23.5,e),mix(1.7,2.6,e),mix(-18.5,-17.4,e)); q=V(mix(-12.2,-12.4,e),mix(8.3,8.5,e),-36); fov=56; la=V(-13,0,-34); sunOff=V(mix(-260,260,day),Math.max(60,230*Math.abs(s)),150); inL[0].intensity=n*26; inL[0].distance=40; inL[0].color.set(0xffd8a0); inL[0].position.set(-11,10.4,-31.5); }
  else if(bt==='fin'){ const k=t-B.fin, x=lin(t,B.fin,B.end+1.6); SL.conv.forEach((a,i)=>{ a.position.set(0.2,0.035,-9-i*13-k*3.2); a.userData.wheels.forEach(w=>{ w.rotation.z=(Math.abs(w.rotation.y)>1?1:-1)*3.2*t/0.56; }); }); p=V(mix(-3.6,-3.2,x),mix(2.1,3.3,x),mix(-0.4,-3.2,x)); q=V(mix(-0.3,-0.9,x),mix(3.5,4.1,x),-34); fov=54; la=V(-2,0,-22); sunOff=V(-230,95,-70); }
  else if(bt==='esp'){ const x=ease(lin(t,B.esp,B.qui)); BA.flags.forEach((f,i)=>wave(f,t+i*0.7,1)); p=BAS.clone().add(V(mix(-3.1,2.4,x),mix(1.35,2.3,x),mix(2.6,3.9,x))); q=BAS.clone().add(V(mix(-0.9,0.2,x),mix(3.1,3.7,x),-10)); fov=56; la=BAS.clone().add(V(0,0,-8)); sunOff=V(-120,190,170); }
  else if(bt==='qui'){ const x=ease(lin(t,B.qui,B.tan)); BA.mf.forEach((f,i)=>wave(f,t+i*0.8,0.9)); BA.lan.forEach((l,i)=>l.userData.f.material.opacity=0.75+0.25*Math.sin(t*9+i*2)); const m=BAS.clone().add(BA.M0); p=m.clone().add(V(mix(-1.3,-0.5,x),mix(1.05,1.25,x),mix(4.7,4.1,x))); q=m.clone().add(V(0,mix(1.62,1.68,x),-0.3)); fov=48; la=m.clone(); sunOff=V(140,150,150); }
  else if(bt==='tan'){ const x=ease(lin(t,B.tan,B.cero)); wave(CO.flag,t,1); const y=CO.y; CO.tk.userData.turret.rotation.y=mix(-0.42,-0.2,x); p=COL.clone().add(V(mix(-6.6,-5.4,x),y+mix(2.3,2.9,x),mix(7.4,6.6,x))); q=COL.clone().add(V(mix(0.5,1.2,x),y+mix(2.5,2.6,x),-9)); fov=54; la=COL.clone().add(V(0,y,-3)); sunOff=V(-150,190,120); }
  else if(bt==='cero'){ const x=ease(lin(t,B.cero,B.fir)); wave(NA.flag,t,1); const y=NA.TOP; p=NAQ.clone().add(V(mix(8.6,6.9,x),y+mix(5.6,4.2,x),mix(15,10,x))); q=NAQ.clone().add(V(mix(2.2,1.2,x),y+mix(2.9,3.3,x),-25)); fov=56; la=NAQ.clone().add(V(-2,y,-16)); sunOff=V(140,190,150); }
  else if(atR){ la=RIO.clone(); const T=RI.T; const dv=bt!=='fir'; RI.PG.visible=!dv||bt==='doc'; RI.map.visible=!RI.PG.visible; RI.top.visible=bt==='fir'||bt==='doc'; RI.men.forEach(m=>m.visible=!dv); RI.flags.forEach(f=>wave(f,t));
    const hs=[[27.5,0.6],[28.0,0.4],[28.72,0.5],[30.24,0.3],[30.72,0.5]]; RI.hl.forEach((m,i)=>{ const g=ease(lin(t,hs[i][0],hs[i][0]+hs[i][1])); const w=Math.max(0.0001,m.userData.w*g); m.scale.x=w; m.position.x=m.userData.x0+w/2; m.visible=bt==='doc'&&g>0.001; });
    RI.arr.forEach((a,i)=>{ const u=a.userData; const g=clamp(ease(lin(t,35.3+i*0.14,36.5+i*0.14))); a.visible=g>0.01; const n=Math.max(1,Math.round(g*u.N)); u.m.geometry.setDrawRange(0,n*18); const c=u.cv.getPoint(n/u.N), d=u.cv.getTangent(n/u.N); u.q.position.set(c.x,0.0052,c.z); u.q.rotation.y=Math.atan2(-d.x,-d.z); });
    RI.tok.forEach((k,i)=>{ const g=eout(lin(t,37.35+i*0.16,37.62+i*0.16)); k.visible=g>0.01; k.position.y=k.userData.y+0.12*(1-g); });
    if(bt==='fir'){ const x=ease(lin(t,B.fir,B.doc)); p=RIO.clone().add(V(mix(0.7,0.15,x),mix(1.62,1.56,x),mix(3.9,3.1,x))); q=RIO.clone().add(V(0,mix(1.52,1.45,x),-1.6)); fov=54; roomLights(RIO,[V(-2.6,3.2,1.2),V(2.6,3.2,1.2),V(0,2.7,-0.2)],6); key.intensity=10; key.position.copy(RIO).add(V(1.4,3.6,2.8)); key.target.position.copy(RIO).add(V(0,1.0,-1)); }
    else if(bt==='doc'){ const x=ease(lin(t,B.doc,B.inv)); const c=RIO.clone().add(V(0.156,T+0.02,0.2-0.022)); p=c.clone().add(V(mix(-0.035,0.005,x),mix(0.66,0.59,x),mix(0.2,0.13,x))); q=c.clone().add(V(0,0,mix(-0.085,-0.07,x))); fov=48; near=0.01; roomLights(RIO,[V(-2,3.4,1.5),V(2,3.4,1.5),V(0,3,-0.4)],3.4); key.intensity=3.6; key.angle=0.5; key.position.copy(RIO).add(V(1.1,3.2,1.6)); key.target.position.copy(c); }
    else { const x=lin(t,B.inv,B.onu), y=ease(lin(t,B.onu,B.sig)); const c=RIO.clone().add(V(0,T+0.01,0.04)); const e=ease(x); const hy=bt==='inv'?mix(1.12,0.96,e):mix(0.93,0.8,y); const zz=bt==='inv'?mix(0.36,0.3,e):mix(0.36,0.3,y); p=c.clone().add(V(bt==='inv'?mix(0.06,-0.02,e):mix(-0.02,-0.06,y),hy,zz)); q=c.clone().add(V(bt==='inv'?0:mix(0,-0.03,y),0,bt==='inv'?mix(-0.2,-0.17,e):mix(-0.17,-0.15,y))); fov=bt==='inv'?56:54; near=0.01; roomLights(RIO,[V(-2,3.4,1.5),V(2,3.4,1.5),V(0,3,-0.4)],3.6); key.intensity=4; key.angle=0.5; key.position.copy(RIO).add(V(1.3,3.0,1.2)); key.target.position.copy(c); } }
  else if(bt==='con'){ const x=ease(lin(t,B.con,B.fin)); p=CON.clone().add(V(mix(5.1,4.0,x),mix(1.95,2.1,x),mix(-2.5,-1.5,x))); q=CON.clone().add(V(mix(-1.9,-1.2,x),mix(1.85,1.95,x),-8.6)); fov=54; la=CON.clone(); CN.fl.forEach(f=>wave(f,t)); roomLights(CON,[V(-4,7.2,-3),V(4,7.2,-3),V(0,7.6,-8)],34,40); key.intensity=52; key.angle=0.75; key.position.copy(CON).add(V(2,8.2,3)); key.target.position.copy(CON).add(V(0,0.8,-7)); }
  sun.shadow.camera.updateProjectionMatrix();
  p.add(V(Math.sin(t*0.9)*0.02,Math.sin(t*1.3)*0.015,0).multiplyScalar(atR?0.25:1)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.near=near; cam.updateProjectionMatrix(); if(window.DBG){ cam.position.set(...window.DBG.p); cam.lookAt(...window.DBG.q); cam.fov=window.DBG.fov||40; cam.near=window.COVER?0.3:0.01; cam.updateProjectionMatrix(); }
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff); sky.position.copy(cam.position);
  clouds.children.forEach((c,i)=>{ const u=c.userData, a=u.a+cloudT; c.position.set(cam.position.x+Math.cos(a)*u.r,u.y+40,cam.position.z+Math.sin(a)*u.r); c.children.forEach(s=>{ s.material.color.set(cloudC); s.material.opacity=cloudO; }); });

  const L1=(k,st,y=0.4)=>{ if(t>=st) bill(LB[k],SA(y),0.9*pop(st),pop(st,0.2)); };
  if(bt==='hook') L1('hook',0.3);
  if(bt==='man') L1('man',4.4);
  if(bt==='esp') L1('esp',8.45);
  if(bt==='qui') L1('qui',13.1);
  if(bt==='tan') L1('tan',16.2);
  if(bt==='cero') L1('cero',19.5);
  if(bt==='fir') L1('fir',23.7);
  if(bt==='doc'){ if(t<30.06) L1('doc',28.6); else L1('irr',30.3); }
  if(bt==='inv') L1('inv',35.4);
  if(bt==='onu') L1('onu',37.3);
  if(bt==='sig') L1('sig',39.7);
  if(bt==='con') L1('con',42.3);
  if(bt==='fin') L1('fin',45.55);

  CV.visible=!!window.COVER; if(window.COVER){ wave(CV.f,t,0.85); hq.overlay.visible=false; SL.pat.forEach(g=>g.visible=false); SL.apc.visible=false; SL.ppl.forEach(x=>x.visible=false); SL.flag.visible=false; SL.tw.position.set(-9.6,0.1,-34); SL.tw.scale.setScalar(0.8); skyU.top.value.set(0x1f5296); skyU.mid.value.set(0x7aa6cc); skyU.bot.value.set(0xe8d8b8); hemi.intensity=0.8; sun.intensity=1.85; sun.target.position.set(-5,0,-18); sun.position.set(40,90,90); }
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
