
/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','crucero','buque','helis','sur','pent','trat','dist','paso'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const WS0=WS.position.clone();
OC.hideDuring.push(phone,distG);
const GRADES={
  sea:{lift:[0.012,0.014,0.03],gain:[1.0,0.97,0.94],sh:0x1e5a6a,hi:0xffb070,sat:1.08,con:0.18,vig:0.32},
  blue:{lift:[0.01,0.014,0.035],gain:[0.98,0.98,1.0],sh:0x1a3a7a,hi:0xffa060,sat:1.06,con:0.16,vig:0.36},
  dusk:{lift:[0.016,0.012,0.02],gain:[1.0,0.96,0.9],sh:0x2a4a6a,hi:0xffb070,sat:1.05,con:0.16,vig:0.3},
  hall:{lift:[0.02,0.016,0.012],gain:[1.0,0.98,0.93],sh:0x2a3a4a,hi:0xffc890,sat:1.02,con:0.14,vig:0.34},
};
const gU=POST.grade.uniforms, rU=POST.godRays.uniforms;
let curEnv='';
const sunScreen=V(0,0,0);

window.renderAt=function(t){
  const bt=beatOf(t);
  const sea=!['sur','pent','trat'].includes(bt);
  const env=sea?'sea':(bt==='sur'?'blue':(bt==='pent'?'dusk':'hall'));
  if(env!==curEnv){ curEnv=env; if(env!=='hall'){ setSky(env); scene.environment=ENVS[env]; } else scene.environment=ROOM_ENV; }
  SU.t.value=t;
  const g=GRADES[env]; gU.lift.value.set(...g.lift); gU.gain.value.set(...g.gain); gU.shadowT.value.set(g.sh); gU.highT.value.set(g.hi); gU.sat.value=g.sat; gU.contrast.value=g.con; gU.vig.value=g.vig; gU.t.value=t;

  WS.visible=CR.visible=beach.visible=hl.visible=sea; OC.mesh.visible=sea;
  surG.visible=bt==='sur'; penG.visible=bt==='pent'; trG.visible=bt==='trat';
  SKY.mesh.visible=env!=='hall'; sunDisc.visible=(env==='sea'||env==='dusk');
  distG.visible=(bt==='dist'||bt==='paso'); phone.visible=bt==='crucero';
  const sd=SU.sunDir.value.clone();
  sun.color.setRGB(...SKIES[env==='hall'?'sea':env].sun);
  sun.intensity={sea:2.0,blue:0.5,dusk:1.9,hall:0}[env]; hemi.intensity={sea:0.55,blue:0.7,dusk:0.6,hall:0.32}[env];
  hemi.color.set({sea:0xc9b6ff,blue:0x8aa0e0,dusk:0xffd2b0,hall:0xfff0e0}[env]); hemi.groundColor.set({sea:0x2a2440,blue:0x141a30,dusk:0x3a2a2a,hall:0x3a2a20}[env]);
  hq.setEnv({sea:0.7,blue:0.55,dusk:0.65,hall:0.45}[env]);
  const fogs={sea:[0x9a6a8a,110,620],blue:[0x4a4a80,120,800],dusk:[0xd8a078,350,1400],hall:[0x000000,500,1400]}[env];
  scene.fog.color.set(fogs[0]); scene.fog.near=fogs[1]; scene.fog.far=fogs[2];
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));

  /* ships ride the Gerstner waves */
  const wx=WS0.x+t*0.9; const tl=waveTilt(wx,SHIPZ,t,0.42*0.12);
  WS.position.set(wx,wH(wx,SHIPZ,t)*0.3-0.15,SHIPZ); WS.rotation.set(tl.rx,0,tl.rz);
  WS.userData.radar.rotation.y=t*2.4;
  WS.userData.helis.forEach((h,i)=>{ const spin=(bt==='helis'&&i<2)?t*14+i:i*0.4; h.userData.rot.rotation.y=spin; h.userData.tr.rotation.z=spin*1.6; h.userData.beacon.visible=Math.floor(t*1.3+i*0.37)%2===0; });
  const cx=-10-t*0.6, cz=SHIPZ+52; const tc=waveTilt(cx,cz,t,0.42*0.08);
  CR.position.set(cx,wH(cx,cz,t)*0.25-0.25,cz); CR.rotation.set(tc.rx,Math.PI,tc.rz);
  CR.userData.lights.forEach((l,i)=>{ l.visible=Math.floor(t*3+i)%4!==0; });
  phone.userData.rec.visible=Math.floor(t*2)%2===0;
  OC.setShip(0,WS.position.x,WS.position.z,0,44,8,26); OC.setShip(1,CR.position.x,CR.position.z,Math.PI,70,11,30);
  const sa=t*0.35; search.aim(V(12.4,12.4,4.6),V(22+Math.sin(sa)*26,-2,34+Math.cos(sa*1.3)*12));
  flood.forEach(f=>f.userData.mat.uniforms.t.value=t); search.userData.mat.uniforms.t.value=t;

  /* SOUTHCOM flags */
  if(bt==='sur'){ surG.userData.flags.forEach((f,i)=>{ const p=f.geometry.attributes.position, b=f.userData.base; for(let k=0;k<p.count;k++){ const x=b[k*3]+2.2; p.setZ(k,Math.sin(x*1.6-t*5+i)*0.22*x/4.4+Math.sin(b[k*3+1]*2+t*3)*0.05*x/4.4); } p.needsUpdate=true; f.geometry.computeVertexNormals(); });
    surG.traverse(m=>{ if(m.userData.mat) m.userData.mat.uniforms.t.value=t; }); }
  if(bt==='pent'){ const d=V(Math.cos(0.5),0,-Math.sin(0.5)), pp=V(Math.sin(0.5),0,Math.cos(0.5)); penG.userData.cars.forEach(c=>{ const s=((c.o+t*22*c.dir)%1400+1400)%1400-700; c.m.position.copy(V(0,0.5,150)).add(d.clone().multiplyScalar(s)).add(pp.clone().multiplyScalar(c.lane)); }); }
  if(bt==='trat'){ trG.userData.dust.update(t); trG.traverse(m=>{ if(m.userData.mat) m.userData.mat.uniforms.t.value=t; }); }
  // distance overlay fades in
  const dk=bt==='dist'?pop(B.dist+0.2,0.6):1;
  limLine.material.opacity=dk; coastLine.material.opacity=dk; terr.material.opacity=0.16*dk; ruler.visible=bt==='dist'; ruler.scale.z=bt==='dist'?ease(lin(t,B.dist+0.4,B.dist+2.4)):1;
  chev.forEach((c,i)=>{ const ph=(t*1.5-i*0.35)%3; c.material.opacity=bt==='paso'?clamp(Math.sin(ph/3*Math.PI))*pop(B.paso+0.3,0.5):0; c.position.x=WS.position.x-40+i*8; });

  /* camera */
  let p,q,fov=50,lightAt=WS.position.clone();
  const W=WS.position;
  if(bt==='hook'){ const x=ease(lin(t,0,B.crucero)); p=W.clone().add(V(mix(70,38,x),mix(5,12,x),mix(46,34,x))); q=W.clone().add(V(mix(4,-2,x),mix(6,5,x),mix(-6,-10,x))); fov=mix(40,48,x); }
  else if(bt==='crucero'){ const x=ease(lin(t,B.crucero,B.buque)); const deck=CR.position.clone().add(V(mix(6,0,x),6.6,-5.2)); p=deck; q=W.clone().add(V(0,6,0)); fov=mix(48,40,x);
    const fwd=q.clone().sub(p).normalize(); const right=fwd.clone().cross(V(0,1,0)).normalize(); phone.position.copy(p).add(fwd.clone().multiplyScalar(11.5)).add(right.clone().multiplyScalar(mix(0.6,0.2,x))).add(V(0,-0.6+Math.sin(t*1.7)*0.08,0)); phone.lookAt(p); phone.rotateZ(Math.sin(t*1.1)*0.03); }
  else if(bt==='buque'){ const x=ease(lin(t,B.buque,B.helis)); const a=mix(-0.2,1.1,x); p=W.clone().add(V(Math.sin(a)*mix(46,42,x),mix(14,22,x),Math.cos(a)*mix(40,42,x))); q=W.clone().add(V(0,5,mix(0,-18,ease(lin(t,13.9,15.5))))); fov=50; }
  else if(bt==='helis'){ const x=ease(lin(t,B.helis,B.sur)); p=W.clone().add(V(mix(-30,-2,x),mix(13,16,x),mix(14,12,x))); q=W.clone().add(V(mix(-12,-6,x),8.4,0)); fov=46; }
  else if(bt==='sur'){ const x=ease(lin(t,B.sur,B.pent)); p=SUR.clone().add(V(mix(-34,-18,x),mix(6,8,x),mix(96,76,x))); q=SUR.clone().add(V(mix(-4,0,x),mix(11,10,x),-6)); fov=50; lightAt=SUR.clone(); }
  else if(bt==='pent'){ const x=ease(lin(t,B.pent,B.trat)); const a=mix(0.35,0.95,x); const R=mix(150,120,x); p=PEN.clone().add(V(Math.cos(a)*R,mix(230,190,x),Math.sin(a)*R)); q=PEN.clone().add(V(-10,0,-10)); fov=50; lightAt=PEN.clone(); }
  else if(bt==='trat'){ const x=ease(lin(t,B.trat,B.dist)); p=TRT.clone().add(V(mix(14,2.6,x),mix(7.5,4.8,x),mix(14,2.4,x))); q=TRT.clone().add(V(mix(0,-0.4,x),mix(3.6,2.7,x),mix(-5,-3.2,x))); fov=mix(50,44,x); lightAt=TRT.clone(); }
  else if(bt==='dist'){ const x=ease(lin(t,B.dist,B.paso)); p=V(W.x+mix(60,40,x),mix(120,105,x),mix(70,60,x)); q=V(W.x+10,0,(COAST+LIMZ)/2+4); fov=50; }
  else { const x=ease(lin(t,B.paso,B.end)); p=W.clone().add(V(mix(40,64,x),mix(26,30,x),mix(40,24,x))); q=W.clone().add(V(-6,2,0)); fov=50; }
  if(window.CAMOVR){ p=V(...window.CAMOVR[0]); q=V(...window.CAMOVR[1]); }
  p.add(V(Math.sin(t*0.9)*0.12,Math.sin(t*1.3)*0.1,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  sun.target.position.copy(lightAt); sun.position.copy(lightAt).add(sd.clone().multiplyScalar(220));
  Object.assign(sun.shadow.camera,env==='dusk'?{left:-120,right:120,top:120,bottom:-120,far:600}:{left:-50,right:50,top:50,bottom:-50,far:500}); sun.shadow.camera.updateProjectionMatrix();
  sunDisc.position.copy(cam.position).add(sd.clone().multiplyScalar(800)); sunDisc.lookAt(cam.position); sunDisc.scale.setScalar(0.75);

  /* ocean: waves + mirror reflection */
  if(sea){ OC.U.sunDir.value.copy(sd); OC.U.sunCol.value.copy(SU.sunCol.value); OC.U.sunK.value=1.0; OC.U.skyCol.value.copy(SU.mid.value).lerp(SU.bot.value,0.4); OC.update(t); }
  /* god rays from the sun when it is on screen */
  sunScreen.copy(cam.position).add(sd.clone().multiplyScalar(900)).project(cam);
  const onS=(env==='sea'||env==='dusk') && sunScreen.z<1 ? clamp(1-Math.max(Math.abs(sunScreen.x)-0.9,Math.abs(sunScreen.y)-0.9,0)/0.6) : 0;
  rU.on.value=onS; rU.sun.value.set(sunScreen.x*0.5+0.5,sunScreen.y*0.5+0.5); rU.k.value=0.55; rU.thr.value=0.9; rU.tint.value.copy(SU.sunCol.value);

  /* labels */
  if(bt==='hook') bill(LB.km,SA(0.32),0.9*pop(2.95),pop(2.95,0.2));
  if(bt==='crucero'&&t>=8.1) bill(LB.reut,SA(0.42),0.9*pop(8.1),pop(8.1,0.2));
  if(bt==='buque'){ if(t<13.9) bill(LB.ship,SA(0.34),0.95*pop(10.7),pop(10.7,0.2)); else bill(LB.playa,SA(0.34),0.9*pop(14.0),1); }
  if(bt==='helis'&&t>=21.7) bill(LB.helis,SA(0.34),0.92*pop(21.7),pop(21.7,0.2));
  if(bt==='sur') bill(LB.sur,SA(0.38),0.85*pop(B.sur+0.3),1);
  if(bt==='pent'){ if(t<33.0) bill(LB.pent,SA(0.4),0.85*pop(28.8),pop(28.8,0.2)); else bill(LB.trump,SA(0.4),0.85*pop(33.0),1); }
  if(bt==='trat'&&t>=37.7) bill(LB.unc,SA(0.42),0.9*pop(37.7),pop(37.7,0.2));
  if(bt==='dist'){ if(t<46.3) { if(t>=42.8) bill(LB.mil,SA(0.36),0.9*pop(42.8),pop(42.8,0.2)); } else bill(LB.dentro,SA(0.36),0.9*pop(46.3),1); }
  if(bt==='paso'&&t>=53.3) bill(LB.paso,SA(0.36),0.9*pop(53.3),pop(53.3,0.2));

  const endK=ease(lin(t,B.end+0.3,B.end+1.0)); const fade=t>=B.end? ease(lin(t,B.end,B.end+0.45)) : 0;
  document.getElementById('fade').style.opacity=fade.toFixed(3);
  document.getElementById('end').style.opacity=endK.toFixed(3);
  document.getElementById('vig').style.opacity=(1-endK).toFixed(3);
  hq.render();
  drawCaps(t);
};
window.OC=OC; window.SKY=SKY; window.SEARCH=search; window.FLOOD=flood; window.DISTG=distG; window.SCENE=scene; window.HQ_=hq; window.hideLabels=()=>{ hq.overlay.visible=false; };
window.READY=true;
</script>
</body>
</html>
