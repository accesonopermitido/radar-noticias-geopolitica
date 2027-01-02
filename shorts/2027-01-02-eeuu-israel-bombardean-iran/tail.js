/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','mad','obj','mue','res','bas','cero','fir','doc','rev','viv','hay','rom','fin'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const LB={
  hook: label('BOMBAS SOBRE IRÁN',{size:130,sub:'EE. UU. E ISRAEL ATACAN OTRA VEZ'}),
  mad:  label('SÁBADO, 2 DE ENERO',{size:125,sub:'DE MADRUGADA'}),
  obj:  label('EL OBJETIVO, SEGÚN TRUMP',{size:105,sub:'UNA REUNIÓN DEL LÍDER SUPREMO'}),
  mue:  label('DECENAS DE MUERTOS',{size:118,sub:'SEGÚN MEDIOS IRANÍES'}),
  res:  label('IRÁN RESPONDE',{size:140,sub:'MISILES CONTRA ISRAEL'}),
  bas:  label('BASES DE EE. UU.',{size:130,sub:'IRÁN DICE HABERLAS ATACADO'}),
  cero: label('TRATADO CERO',{size:140,sub:'TRATADO DE AMISTAD DE 1955'}),
  fir:  label('TEHERÁN, 1955',{size:140,sub:'15 DE AGOSTO'}),
  doc:  label('PAZ Y AMISTAD',{size:140,sub:'ARTÍCULO 1'}),
  rev:  label('1979',{size:170,sub:'REVOLUCIÓN Y REHENES'}),
  viv:  label('SIGUE EN VIGOR',{size:135,sub:'DESPUÉS DE 1979'}),
  hay:  label('LA HAYA, 2018',{size:140,sub:'IRÁN DEMANDA A EE. UU.'}),
  hay2: label('IRÁN GANA EN PARTE',{size:120,sub:'ORDEN PROVISIONAL DE LA CORTE'}),
  rom:  label('EE. UU. LO ROMPE',{size:135,sub:'3 DE OCTUBRE DE 2018'}),
  fin:  label('DE LA AMISTAD A LAS BOMBAS',{size:105,sub:'1955 – 2027'}),
};
const DAY=[0x3f74b4,0x9cbcd6,0xd4d8d0], OLD=[0x5a86b0,0xb4c8d0,0xe0dcc8], DAWN=[0x34426c,0x8c7c8c,0xd89a70], NIGHT=[0x070b1a,0x121a30,0x3a2a26], DUSK=[0x0e1630,0x2c3050,0x7a4a3a];
window.renderAt=function(t){
  const bt=beatOf(t); const atT=['hook','mad','fin'].includes(bt), atR=bt==='fir'||bt==='doc', atO=bt==='viv'||bt==='rom', inn=atR||atO||bt==='hay', ngt=['hook','mad','obj','res'].includes(bt), old=['cero','fir','doc','rev'].includes(bt);
  teh.visible=atT; comG.visible=bt==='obj'; resG.visible=bt==='mue'; desG.visible=bt==='res'; gulG.visible=bt==='bas'; palG.visible=bt==='cero'; rioG.visible=atR; embG.visible=bt==='rev'; hagG.visible=bt==='hay'; offG.visible=atO;
  ocean.visible=false; sky.visible=!inn; clouds.visible=!inn&&bt!=='bas'; sunDisc.visible=false;
  const sk=bt==='res'?DUSK:ngt?NIGHT:(bt==='fin'||bt==='mue')?DAWN:old?OLD:DAY; skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  const S=ngt?[0x9ab0e0,bt==='hook'?1.7:0.6]:bt==='fin'?[0xffa070,1.5]:bt==='mue'?[0xffc8a0,1.25]:[0xfff0dc,bt==='bas'?1.9:2.0]; sun.color.set(S[0]); sun.intensity=inn?0:S[1]; hemi.color.set(ngt?0x8090c0:(bt==='fin'||bt==='mue')?0xc8b0b8:0xffe8d0); hemi.groundColor.set(ngt?0x4a3020:0x5a5044); hemi.intensity=atR?0.34:atO?0.4:bt==='hay'?0.42:ngt?0.42:(bt==='fin'?0.55:bt==='mue'?0.7:bt==='bas'?0.7:0.8); hq.setEnv(ngt?0.16:atR?0.35:atO?0.36:bt==='hay'?0.34:(bt==='fin'||bt==='mue')?0.3:0.42);
  scene.fog.near=ngt?200:220; scene.fog.far=bt==='hook'?1750:atT?2700:2100; if(bt==='hook') scene.fog.near=110; scene.fog.color.set(bt==='res'?0x3c343c:ngt?0x1c1a24:(bt==='fin'||bt==='mue')?0xa88c84:0xb8c6cc); let cloudC=ngt?0x262c40:(bt==='fin'||bt==='mue')?0xd89880:0xffffff, cloudO=ngt?0.3:0.32, cloudT=t*0.004;
  document.getElementById('gl').style.filter=old?'sepia(0.32) saturate(0.9) contrast(1.02) brightness(0.95)':'none';
  const sh=atT?(bt==='mad'?24:130):bt==='bas'?34:bt==='cero'?34:30; Object.assign(sun.shadow.camera,{left:-sh,right:sh,top:sh,bottom:-sh,far:1100});
  inL.forEach(l=>{ l.intensity=0; l.distance=30; l.decay=1.6; l.color.set(0xfff0dc); }); key.intensity=0; key.angle=0.8; key.color.set(0xffe8cc); key.distance=0; key.decay=1.4; key.penumbra=0.6;
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));
  let p,q,fov=45,la=V(0,0,0),sunOff=V(160,220,150),near=0.05; const X=(a,b,e=true)=>{ const u=lin(t,B[a],B[b]); return e?ease(u):u; };
  const roomLights=(G,pts,I=14,dist=30)=>{ inL.forEach((l,i)=>{ if(!pts[i]) return; l.intensity=I; l.distance=dist; l.position.copy(G).add(pts[i]); }); };

  if(atT){ const dn=bt==='fin'; CITYN.forEach(m=>m.emissiveIntensity=dn?0.3:0.75); TE.gm.emissiveIntensity=dn?0.3:0.95; TE.azL.forEach(l=>l.intensity=dn?60:900); TE.gl.forEach(s=>{ s.material.opacity=dn?0.25:0.8; }); TE.bcn.material.opacity=0.35+0.5*(Math.sin(t*3.4)>0.2?1:0); TE.hits.forEach(h=>{ const sel=bt==='fin'?h.ti<0:bt==='hook'?(h.ti<3&&h.ti>-29.5):(h.ti>0); if(sel) hit(h,t); else { h.fl.visible=false; h.f.visible=false; h.s.visible=false; if(h.L) h.L.intensity=0; } h.s.children.forEach(s=>s.material.color.set(dn?0x5c5450:0x3c3430)); }); TE.jets.forEach(j=>j.visible=bt==='hook'); TE.rf.visible=bt==='mad'; }
  if(bt==='hook'){ const x=lin(t,0,B.mad); const z=72-62*t; const J=TE.jets; J[0].position.set(2.5,118+1.2*Math.sin(t*1.1),z); J[0].rotation.set(0.02,0,-0.16+0.05*Math.sin(t*1.4)); J[1].position.set(7.5,119+1.0*Math.sin(t*1.3+1),z-32); J[1].rotation.set(0.02,0,-0.12+0.05*Math.sin(t*1.2+2)); J.forEach((j,i)=>{ const f=1+0.14*Math.sin(t*47+i*2); j.userData.fl.scale.setScalar(2.4*f); j.userData.cone.scale.set(1,f,1); });
    p=V(mix(12.5,9,x),mix(128,126,x),z+mix(23,19,ease(x))); q=V(mix(-9,-8,x),mix(108,107,x),z-50); fov=60; la=V(-4,118,z-8); sunOff=V(190,230,150); near=0.3; }
  else if(bt==='mad'){ const x=X('mad','obj'); p=ROOF.clone().add(V(mix(0.9,-0.6,x),mix(2.1,2.45,x),mix(1.9,0.9,x))); q=ROOF.clone().add(V(mix(-1.6,-1.0,x),mix(9.5,10.5,x),-60)); fov=60; la=ROOF.clone().add(V(0,0,-5)); sunOff=V(120,220,90); }
  else if(bt==='fin'){ const x=lin(t,B.fin,B.end+1.6); p=AZP.clone().add(V(mix(-30,-22,x),mix(2.4,7.5,x),mix(92,84,x))); q=AZP.clone().add(V(mix(3,2,x),mix(33,36,x),0)); fov=58; la=AZP.clone().add(V(0,10,20)); sunOff=V(-260,110,60); }
  else if(bt==='obj'){ const x=X('obj','mue'); CM.flag&&wave(CM.flag,t,1); CM.fire.forEach((f,i)=>f.update(t+i,true,1)); CM.smoke.update(t+6,true,1); CM.L.intensity=150+26*Math.sin(t*17)+18*Math.sin(t*7.3); CM.amb.userData.blink(t); p=CO3.clone().add(V(mix(-5.6,-1.8,x),mix(4.3,6.1,x),mix(22.5,19.5,x))); q=CO3.clone().add(V(mix(-1.0,0.2,x),mix(7.1,7.6,x),-20)); fov=58; la=CO3.clone().add(V(0,0,0)); sunOff=V(-110,200,140); inL.forEach((l,i)=>{ l.intensity=42; l.distance=34; l.color.set(0xffc888); l.position.copy(CO3).add(V([-20,0.5,21][i],7.9,15.4)); }); }
  else if(bt==='mue'){ const x=X('mue','res'); RE.smoke.update(t+6,true,1); RE.amb.userData.blink(t); p=RES.clone().add(V(mix(2.9,1.5,x),mix(2.1,2.9,x),mix(20.4,18.8,x))); q=RES.clone().add(V(mix(-0.9,-0.2,x),mix(5.3,5.6,x),-4)); fov=60; la=RES.clone().add(V(0,0,4)); sunOff=V(-170,120,130); }
  else if(bt==='res'){ const k=t-B.res; const tl=Math.max(0,k-0.42), y=1.37+1.1*tl+5.2*tl*tl; DE.mg.position.set(0,y,0); DE.mg.rotation.set(0,0,0.0); const on=k>0.12; DE.core.visible=DE.gl.visible=on; const fl=1+0.12*Math.sin(t*51)+0.08*Math.sin(t*83); DE.core.scale.set(1,fl*(0.35+0.65*lin(k,0.12,0.9)),1); DE.core.position.y=-3.75*DE.core.scale.y; DE.gl.scale.setScalar((3.2+2.2*lin(k,0.1,0.8))*fl); DE.L.position.set(0.4,Math.max(3.4,y-1.5),3.4); DE.L.intensity=on?(85*fl)*(0.3+0.7*lin(k,0.2,1.1)):0; DE.gl.material.opacity=0.26+0.24*lin(k,0.6,1.3); DE.core.material.opacity=0.4+0.22*lin(k,0.5,1.1); DE.core.material.color.setRGB(1.25,0.62,0.26); DE.inn.material.opacity=(0.34+0.22*lin(k,0.5,1.1))*(0.92+0.08*Math.sin(t*61));
    DE.puff.forEach(s=>{ const u=s.userData, d=k-0.1-u.t0; s.visible=d>0; if(d<=0) return; const r=0.8+u.sp*(1-Math.exp(-d*1.1))*1.5; s.position.set(Math.cos(u.a)*r,0.5+u.up*d+r*0.07,Math.sin(u.a)*r*0.9); const sc=1.6+d*3.4; s.scale.set(sc*1.3,sc,1); s.material.opacity=Math.min(1,d*5)*Math.max(0,1-d/3.2)*0.8; const w=Math.exp(-r*0.16); s.material.color.setRGB(0.30+0.42*w,0.26+0.22*w,0.235+0.06*w); });
    const x=ease(lin(t,B.res,B.bas)); p=DES.clone().add(V(mix(13.5,12.4,x),mix(1.7,2.2,x),mix(13.5,14.8,x))); q=DES.clone().add(V(mix(1.5,0.6,x),mix(6.4,12.0,x),0)); fov=62; la=DES.clone(); sunOff=V(-170,130,140); }
  else if(bt==='bas'){ const k=t-B.bas, x=X('bas','cero'); GU.b.forEach((b,i)=>wave(b.f,t+i,1)); GU.arc.forEach((a,i)=>{ const s0=0.45+i*0.3, u=clamp((k-s0)/0.95), e=u; a.m.visible=u>0.005; a.m.geometry.setDrawRange(0,Math.floor(e*a.N)*8*6); a.mi.visible=u>0.005&&u<1; a.gl.visible=a.mi.visible; const c=a.cv.getPointAt?a.cv.getPoint(e):a.cv.getPoint(e), d=a.cv.getTangent(Math.min(e,0.999)); a.mi.position.copy(c); a.mi.quaternion.setFromUnitVectors(V(1,0,0),d); a.gl.position.copy(c).addScaledVector(d,-0.9); const r=clamp((k-s0-0.95)/0.7), rr=(k-s0-0.95); GU.b[i].rg.material.opacity=rr>0?0.85:0; GU.b[i].rg.scale.setScalar(rr>0?1+0.5*Math.abs(Math.sin(rr*3.4))*Math.max(0.35,1-r*0.5):1); });
    p=GUL.clone().add(V(mix(3.2,-0.4,x),mix(38,34.5,x),mix(31,28.5,x))); q=GUL.clone().add(V(mix(0.2,-0.4,x),0,mix(-4.4,-3.6,x))); fov=53; la=GUL.clone(); sunOff=V(-90,150,70); near=0.5; }
  else if(bt==='cero'){ PW.m.bumpMap.offset.set(t*0.035,t*0.05); const x=X('cero','fir'); PL.fl.forEach((f,i)=>wave(f,t+i*0.8,1)); p=PAL.clone().add(V(mix(-3.4,1.0,x),mix(2.0,2.7,x),mix(8.2,5.2,x))); q=PAL.clone().add(V(mix(1.2,1.9,x),mix(5.7,6.2,x),-20)); fov=60; la=PAL.clone().add(V(0,0,-8)); sunOff=V(140,170,170); }
  else if(atR){ la=RIO.clone(); const T=RI.T; RI.PG.visible=true; RI.top.visible=true; const dv=bt==='doc'; RI.men.forEach(m=>m.visible=!dv); RI.flags.forEach(f=>wave(f,t)); const hs=[[29.2,0.45],[29.96,0.62],[31.28,1.1]]; RI.hl.forEach((m,i)=>{ const g=ease(lin(t,hs[i][0],hs[i][0]+hs[i][1])); const w=Math.max(0.0001,m.userData.w*g); m.scale.x=w; m.position.x=m.userData.x0+w/2; m.visible=dv&&g>0.001; });
    if(!dv){ const x=X('fir','doc'); p=RIO.clone().add(V(mix(0.9,-0.25,x),mix(1.72,1.62,x),mix(3.9,3.0,x))); q=RIO.clone().add(V(mix(-0.05,0.02,x),mix(1.86,1.78,x),-1.6)); fov=56; roomLights(RIO,[V(-2.6,3.2,1.2),V(2.6,3.2,1.2),V(0,2.7,-0.2)],6); key.intensity=10; key.position.copy(RIO).add(V(1.4,3.6,2.8)); key.target.position.copy(RIO).add(V(0,1.0,-1)); }
    else { const x=X('doc','rev'); const c=RIO.clone().add(V(mix(0.11,0.156,x),T+0.02,0.2-0.06)); p=c.clone().add(V(mix(-0.05,0.01,x),mix(0.64,0.52,x),mix(0.2,0.12,x))); q=c.clone().add(V(0,0,mix(-0.05,-0.045,x))); fov=48; near=0.01; roomLights(RIO,[V(-2,3.4,1.5),V(2,3.4,1.5),V(0,3,-0.4)],3.4); key.intensity=3.6; key.angle=0.5; key.position.copy(RIO).add(V(1.1,3.2,1.6)); key.target.position.copy(c); } }
  else if(bt==='rev'){ const x=X('rev','viv'); wave(EM.flag,t,1); EM.smoke.update(t+6,true,1); EM.cr.forEach((g,i)=>{ g.position.y=Math.abs(Math.sin(t*3.1+i*1.7))*0.045; g.position.x=0.03*Math.sin(t*1.6+i); }); p=EMB.clone().add(V(mix(2.8,-1.2,x),mix(3.0,4.1,x),mix(12.6,11.2,x))); q=EMB.clone().add(V(mix(-0.9,-0.6,x),mix(4.1,4.7,x),-10)); fov=60; la=EMB.clone().add(V(0,0,0)); sunOff=V(-120,170,170); }
  else if(bt==='hay'){ const x=X('hay','rom'); wave(HG.fl,t); p=HAG.clone().add(V(mix(-1.6,0.9,x),mix(2.5,3.1,x),mix(5.6,3.6,x))); q=HAG.clone().add(V(mix(0.3,0.0,x),mix(3.5,3.4,x),-10)); fov=60; la=HAG.clone(); roomLights(HAG,[V(-4.5,7.0,-5),V(4.5,7.0,-5),V(0,6.6,2.4)],38,40); key.intensity=60; key.angle=0.8; key.position.copy(HAG).add(V(2.5,9.2,2)); key.target.position.copy(HAG).add(V(0,1.2,-7)); }
  else if(atO){ la=OFF.clone(); const T=OF.T; wave(OF.flag,t); const rp=bt==='rom'; const ts=rp?6:(t-B.viv-0.25)/0.3; OF.cards.forEach((c,i)=>{ const u=ease(clamp(ts-i)); const last=i===OF.cards.length-1; c.rotation.x=last?0.155:0.155-(Math.PI*2-0.33)*0+ -u*(Math.PI+0.12)*-1*-1; c.visible=true; });
    OF.cards.forEach((c,i)=>{ if(i===OF.cards.length-1) return; const u=ease(clamp(ts-i)); c.rotation.x=0.155-u*3.02; });
    const tr=rp?ease(lin(t,45.55,46.45)):0; OF.half.forEach((h,i)=>{ const s=i?1:-1; h.position.set(s*0.062*tr,T+0.0105+0.022*Math.sin(tr*Math.PI),0.14+0.012*tr*s); h.rotation.set(0,-s*0.13*tr,s*0.10*Math.sin(tr*Math.PI)); h.userData.e.visible=tr>0.01; });
    if(!rp){ const x=X('viv','hay'); p=OFF.clone().add(V(mix(0.42,0.18,x),mix(1.62,1.5,x),mix(1.3,1.12,x))); q=OFF.clone().add(V(mix(-0.16,-0.18,x),mix(0.93,0.9,x),-0.3)); fov=50; }
    else { const x=X('rom','fin'); p=OFF.clone().add(V(mix(-0.34,0.06,x),mix(1.6,1.52,x),mix(0.95,0.62,x))); q=OFF.clone().add(V(mix(0.04,0.0,x),T,mix(-0.02,0.07,x))); fov=mix(50,46,x); } near=0.02; roomLights(OFF,[V(-2.2,3.0,1.6),V(2.2,3.0,1.6),OF.lp],4.5); inL[2].intensity=0.7; inL[2].distance=3; inL[2].color.set(0xffd8a0); key.intensity=7; key.angle=0.6; key.position.copy(OFF).add(V(1.5,3.3,2.0)); key.target.position.copy(OFF).add(V(0,T,0)); }
  sun.shadow.camera.updateProjectionMatrix();
  p.add(V(Math.sin(t*0.9)*0.02,Math.sin(t*1.3)*0.015,0).multiplyScalar(inn?0.25:bt==='hook'?6:1)); cam.position.copy(p); cam.lookAt(q); if(bt==='hook') cam.rotateZ(0.05*Math.sin(t*0.9+0.4)); cam.fov=fov; cam.near=near; cam.updateProjectionMatrix(); if(window.DBG){ cam.position.set(...window.DBG.p); cam.lookAt(...window.DBG.q); cam.fov=window.DBG.fov||40; cam.near=window.COVER?0.3:0.01; cam.updateProjectionMatrix(); }
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff); sky.position.copy(cam.position);
  clouds.children.forEach((c,i)=>{ const u=c.userData, a=u.a+cloudT; c.position.set(cam.position.x+Math.cos(a)*u.r,u.y+40,cam.position.z+Math.sin(a)*u.r); c.children.forEach(s=>{ s.material.color.set(cloudC); s.material.opacity=cloudO; }); });

  const L1=(k,st,y=0.4)=>{ if(t>=st) bill(LB[k],SA(y),0.9*pop(st),pop(st,0.2)); };
  if(bt==='hook') L1('hook',0.25);
  if(bt==='mad') L1('mad',4.0);
  if(bt==='obj') L1('obj',7.76);
  if(bt==='mue') L1('mue',12.7);
  if(bt==='res') L1('res',15.0);
  if(bt==='bas') L1('bas',17.5);
  if(bt==='cero') L1('cero',20.96);
  if(bt==='fir') L1('fir',24.6);
  if(bt==='doc') L1('doc',29.2);
  if(bt==='rev') L1('rev',33.36);
  if(bt==='viv') L1('viv',37.24);
  if(bt==='hay'){ if(t<42.55) L1('hay',39.2); else L1('hay2',42.72); }
  if(bt==='rom') L1('rom',45.0);
  if(bt==='fin') L1('fin',47.3);

  if(window.COVER&&window.coverSet) window.coverSet(t);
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
