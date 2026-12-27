
/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','conf','map','jefe','tres','gob','cero','res','guerra','litani','desarme','veinte'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const HT=1.35;

window.renderAt=function(t){
  const bt=beatOf(t);
  FXL.forEach(f=>f.update(t,false));
  const map=['map','guerra','litani'].includes(bt), hook=bt==='hook', gob=bt==='gob', studio=!map&&!hook&&!gob;
  const motor=bt==='jefe'&&t>=23.4, tunnel=motor||bt==='desarme'||bt==='veinte';
  stu.visible=studio; mapG.visible=map; town.visible=land.visible=TGT.visible=ocean.visible=hook; sky.visible=hook||gob; sunDisc.visible=hook||gob; gobG.visible=gob;
  JET.visible=false; bombG.visible=false; boomL.intensity=0; debris.forEach(d=>d.visible=false);
  stuLight.intensity=studio?((bt==='cero'||bt==='res')?28:75):(map?40:0); rim.intensity=studio?(tunnel?30:18):0; hemi.intensity=studio?0.35:(map?0.65:(gob?1.0:1.15)); sun.intensity=studio?0:(map?1.0:(gob?1.6:2.0)); hq.setEnv(studio?0.45:(map?0.5:0.45));
  scene.fog.near=(studio||map)?700:90; scene.fog.far=(studio||map)?1800:520;
  confG.visible=bt==='conf'; jefeG.visible=(bt==='jefe'&&!motor)||bt==='tres'; tunG.visible=calG.visible=tunnel; ceroG.visible=resDoc.visible=y1701.visible=bt==='cero'||bt==='res';
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));

  /* hook: jet pass + strike on the top floor */
  if(hook){ waves(t);
    const jx=55-62*t; JET.visible=true; JET.position.set(jx,25.5+t*1.2,10); JET.rotation.set(0.25,Math.PI,0.12); JET.userData.ab.update(t,true,1);
    const R0=V(55-62*0.55,25.5,10); const k=clamp((t-0.55)/(HT-0.55)); bombG.visible=t>=0.55&&t<HT; if(bombG.visible){ const bp=R0.clone().lerp(HIT,k*k*0.6+k*0.4); bombG.position.copy(bp); bombG.lookAt(HIT); bombG.rotateY(-Math.PI/2); bombT.position.copy(bp); bombT.rotation.copy(bombG.rotation); bombT.update(t,true,1); }
    boomL.intensity=t>=HT?mix(160,40,clamp((t-HT)/1.2)):0;
    const hit=t>=HT; TGT.userData.top.visible=!hit; TGT.userData.ruin.visible=hit;
    const bk=t-HT; boomF.update(t,hit&&bk<5,clamp(1-bk/4.5)*1.3+0.2); boomS.update(t,hit,clamp(bk/0.8));
    debris.forEach(d=>{ d.visible=hit&&bk<3.5; if(d.visible){ const v=d.userData.v; d.position.set(HIT.x+v.x*bk,HIT.y+v.y*bk-9.8*bk*bk/2,HIT.z+v.z*bk); if(d.position.y<0.3) d.position.y=0.3; d.rotation.set(d.userData.r.x*bk,d.userData.r.y*bk,d.userData.r.z*bk); } }); }

  /* set props */
  if(bt==='conf'){ const st=confG.userData.st; const k=lin(t,3.75,4.0); st.visible=t>=3.75; st.scale.setScalar(0.55*mix(2.2,1,eout(k))); st.material.opacity=k; }
  rise.forEach((c,i)=>{ c.userData.y0??=c.position.y; const s=23.7+i*0.3; c.visible=t>=s; c.position.y=c.userData.y0+mix(5,0,eout(lin(t,s,s+0.35))); });
  { const xm=jefeG.userData.xm; xm.visible=t>=27.8; xm.scale.setScalar(eout(lin(t,27.8,28.05))); }
  if(gob){ wave(gobG.userData.fl,t); wave(gobG.userData.fl2,t+0.8); }
  gobCr.forEach((c,i)=>{ c.userData.p0??=c.position.clone(); const k=ease(lin(t,35.9+i*0.35,37.0+i*0.35)); const tgt=V(10.2+(i-1)*1.8,2.0,0.5); const p=c.userData.p0.clone().lerp(tgt,k); p.y+=Math.sin(k*Math.PI)*1.6; c.position.copy(p); });
  y1701.position.y=CERO.y+6.8+Math.sin(t*1.5)*0.15; y1701.rotation.y=Math.sin(t*0.7)*0.3;
  { const k=ease(lin(t,57.0,57.6)); calPages[0].rotation.x=-k*2.7; calPages[0].visible=k<0.97; }

  /* map */
  { const k=ease(lin(t,9.7,11.4)); arcTube.geometry.setDrawRange(0,Math.floor(ARCN*k/6)*6); arcTube.visible=bt==='map';
    pinD.visible=bt==='map'&&t>=11.3; txD.visible=pinD.visible; const pk=(t*1.2)%1; for(const p of [pinD,pinB]){ p.userData.ring.scale.setScalar(1+pk*2); p.userData.ring.material.opacity=1-pk; }
    const lk=ease(lin(t,46.4,48.3)); litTube.geometry.setDrawRange(0,Math.floor(LITN*lk/6)*6); litTube.visible=bt!=='map'; txL.visible=t>=47.6&&bt!=='map';
    zoneMat.opacity=0.55*ease(lin(t,48.9,49.6))*(0.85+0.15*Math.sin(t*4)); zoneG.visible=bt==='litani';
    convoy.forEach((c,i)=>{ const s=pop(49.4+i*0.15,0.3); c.visible=bt==='litani'&&s>0.01; c.scale.setScalar(0.9*s); });
    countryMesh.Lebanon.children.forEach(m=>{ m.material.emissive.set(0x3D8BFF); m.material.emissiveIntensity=bt==='guerra'?0.12+0.08*Math.sin(t*4):0; }); }

  /* camera */
  let p,q,fov=50,lightAt=V(0,0,0),lampAt=null;
  if(hook){ const x=ease(lin(t,0,B.conf)); const sh=t>=HT?Math.max(0,1-(t-HT)*1.6)*0.5:0; p=V(mix(40,28,x)+Math.sin(t*37)*sh,mix(30,23,x)+Math.cos(t*41)*sh,mix(52,38,x)); q=V(mix(-4,0,x),mix(13,16,x),0); fov=50; }
  else if(bt==='conf'){ const x=ease(lin(t,B.conf,B.map)); p=CONF.clone().add(V(mix(-2.5,1.8,x),mix(8.2,6.6,x),mix(7.5,5.6,x))); q=CONF.clone().add(V(mix(-0.6,0.2,x),3.2,0.3)); fov=50; lightAt=CONF.clone().add(V(0,3,0)); lampAt=CONF.clone().add(V(0,6.2,0.5)); }
  else if(bt==='map'){ const x=ease(lin(t,B.map,B.jefe)); const c0=proj(35.75,33.65), c1=proj(35.5,33.82); const c=c0.clone().lerp(c1,x); p=c.clone().add(V(mix(8,2,x),mix(115,34,x),mix(85,26,x))); q=c.clone(); fov=50; lightAt=c; }
  else if(bt==='jefe'&&!motor){ const x=ease(lin(t,B.jefe,23.4)); p=JEFE.clone().add(V(mix(-6,3,x),mix(5.4,6.2,x),mix(8.5,6.5,x))); q=JEFE.clone().add(V(-1.5,3.9,-6)); fov=52; lightAt=JEFE.clone().add(V(-1,3,-4)); lampAt=JEFE.clone().add(V(-1,5.6,-3)); }
  else if(motor){ const x=ease(lin(t,23.4,B.tres)); p=TUN.clone().add(V(mix(4,1,x),mix(3.6,4.2,x),mix(33,30,x))); q=TUN.clone().add(V(-2.1,2.2,22)); fov=52; lightAt=TUN.clone().add(V(-2,0,22)); lampAt=TUN.clone().add(V(0,5,25)); }
  else if(bt==='tres'){ const x=ease(lin(t,B.tres,B.gob)); p=JEFE.clone().add(V(mix(-1.5,0,x),4.8,mix(-2.2,0.4,x))); q=TRES.clone().add(V(0,0.3,mix(-1.6,0.4,x))); fov=55; lightAt=TRES.clone(); lampAt=JEFE.clone().add(V(8,6.5,-1)); }
  else if(gob){ if(t<35.5){ const x=ease(lin(t,B.gob,35.5)); p=GOB.clone().add(V(mix(-16,6,x),mix(6.5,5,x),mix(34,27,x))); q=GOB.clone().add(V(mix(-2,2,x),mix(11,8,x),-12)); }
    else { const x=ease(lin(t,35.5,B.cero)); p=GOB.clone().add(V(mix(31,27,x),mix(7,6,x),mix(25,21,x))); q=GOB.clone().add(V(12,2.5,0)); } fov=52; lightAt=GOB.clone().add(V(0,0,-6)); }
  else if(bt==='cero'||bt==='res'){ const x=ease(lin(t,B.cero,B.guerra)); const k=ease(lin(t,40.0,41.3)); p=CERO.clone().add(V(mix(-9,7,x)*(1-k)+k*mix(1.2,-1.2,x),mix(9,7.5,x)*(1-k)+k*7.2,mix(13,10,x)*(1-k)+k*0.8)); q=CERO.clone().add(V(0,mix(4.5,2.7,k),mix(-6,-6.5,k))); fov=52; lightAt=CERO.clone().add(V(0,2.6,-6)); lampAt=CERO.clone().add(V(0,9,-3)); }
  else if(bt==='guerra'||bt==='litani'){ const x=ease(lin(t,B.guerra,B.desarme)); const c=proj(35.5,33.42); p=c.clone().add(V(mix(-6,6,x),mix(80,55,x),mix(52,38,x))); q=c.clone(); fov=50; lightAt=c; }
  else if(bt==='desarme'){ const x=ease(lin(t,B.desarme,B.veinte)); p=TUN.clone().add(V(mix(-0.8,0.8,x),mix(3.2,3.0,x),mix(16,2,x))); q=TUN.clone().add(V(0,2.4,mix(2,-12,x))); fov=55; lightAt=TUN.clone().add(V(0,0,mix(8,-6,x))); lampAt=TUN.clone().add(V(0,5.4,mix(9,-4,x))); }
  else { const x=ease(lin(t,B.veinte,B.end)); const k=ease(lin(t,57.8,59.9)); p=TUN.clone().add(V(mix(0.8,-2.5,k),mix(3.8,3.6,k),mix(-18.8,-9,k))); q=TUN.clone().add(V(5.1,mix(5.0,4.4,k),mix(-22,-20,k))); fov=52; lightAt=TUN.clone().add(V(3,2,-20)); lampAt=TUN.clone().add(V(1,5.4,-19)); }
  p.add(V(Math.sin(t*0.9)*0.06,Math.sin(t*1.3)*0.05,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.updateProjectionMatrix();
  sun.target.position.copy(lightAt); sun.position.copy(lightAt).add(hook||gob?V(-60,38,45):V(-40,60,50));
  stuLight.position.copy(lightAt).add(V(-4,12,8)); stuLight.target.position.copy(lightAt); if(lampAt) rim.position.copy(lampAt);
  sky.position.copy(cam.position); sunDisc.position.copy(cam.position).add(V(-640,70,-260)); sunDisc.lookAt(cam.position);

  /* labels */
  if(hook&&t>=1.5) bill(LB.hook,SA(0.38),0.95*pop(1.5),pop(1.5,0.2));
  if(bt==='conf'){ if(t<4.75) bill(LB.conf,SA(0.4),0.88*pop(3.3),pop(3.3,0.2)); else bill(LB.name,SA(0.4),0.92*pop(4.85),1); }
  if(bt==='map'){ if(t>=11.5&&t<15.25) bill(LB.map,SA(0.4),0.85*pop(11.5),pop(11.5,0.2)); else if(t>=15.25) bill(LB.near,SA(0.4),0.92*pop(15.4),1); }
  if(bt==='jefe'){ if(!motor){ if(t>=20.4) bill(LB.jefe,SA(0.4),0.92*pop(20.4),pop(20.4,0.2)); } else if(t>=24.0) bill(LB.motor,SA(0.4),0.9*pop(24.0),pop(24.0,0.2)); }
  if(bt==='tres'&&t>=28.0) bill(LB.tres,SA(0.4),0.88*pop(28.0),pop(28.0,0.2));
  if(bt==='gob'){ if(t<35.45){ if(t>=32.4) bill(LB.gob,SA(0.4),0.88*pop(32.4),pop(32.4,0.2)); } else bill(LB.armas,SA(0.4),0.9*pop(35.6),1); }
  if(bt==='cero') bill(LB.cero,SA(0.4),0.9*pop(B.cero+0.2),1);
  if(bt==='res'&&t>=40.8) bill(LB.res,SA(0.4),0.9*pop(40.8),pop(40.8,0.2));
  if(bt==='guerra'){ if(t<47.2){ if(t>=44.6) bill(LB.guerra,SA(0.4),0.9*pop(44.6),pop(44.6,0.2)); } }
  if(bt==='litani'&&t>=49.3) bill(LB.zona,SA(0.4),0.92*pop(49.3),pop(49.3,0.2));
  if(bt==='desarme'&&t>=53.4) bill(LB.des,SA(0.42),0.88*pop(53.4),pop(53.4,0.2));
  if(bt==='veinte'&&t>=58.3) bill(LB.veinte,SA(0.42),0.88*pop(58.3),pop(58.3,0.2));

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
