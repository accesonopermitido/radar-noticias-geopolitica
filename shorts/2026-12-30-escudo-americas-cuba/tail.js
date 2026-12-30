/* ---------- beats ---------- */
const B=CFG.B;
const ORDER=['hook','mar','fir','txt','pide','cub','cero','art','ken','oea','uru','fin'];
const beatOf=t=>{ let k='hook'; for(const n of ORDER) if(t>=B[n]) k=n; return k; };
const SA=(y,D=20)=>{ const dir=cam.getWorldDirection(V(0,0,0)); const up=V(0,1,0).applyQuaternion(cam.quaternion); return cam.position.clone().add(dir.multiplyScalar(D)).add(up.multiplyScalar(y*D*Math.tan(cam.fov*Math.PI/360))); };
const inL=[0,1,2].map(()=>{ const l=new THREE.PointLight(0xfff0dc,0,30,1.4); l.castShadow=false; scene.add(l); return l; });
const key=new THREE.SpotLight(0xfff1dd,0,60,0.8,0.6,1.2); key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; scene.add(key); scene.add(key.target);
const LB={
  hook: label('ESCUDO DE LAS AMÉRICAS',{size:115,sub:'DECLARACIÓN CONJUNTA SOBRE CUBA'}),
  mar:  label('MAR-A-LAGO · FLORIDA',{size:120,sub:'MARTES, 29 DE DICIEMBRE'}),
  hav:  label('UN DÍA DESPUÉS',{size:130,sub:'DE LOS ATAQUES DE EE. UU. SOBRE LA HABANA'}),
  fir:  label('TRUMP, ENTRE MILEI Y BUKELE',{size:105,sub:'ARGENTINA · EL SALVADOR'}),
  lid:  label('BOLIVIA · GUYANA · PANAMÁ',{size:105,sub:'Y REPÚBLICA DOMINICANA'}),
  tt:   label('TRINIDAD Y TOBAGO',{size:120,sub:'SU PRIMERA MINISTRA, KAMLA PERSAD-BISSESSAR'}),
  txt:  label('DRONES Y MISILES',{size:130,sub:'«SUPUESTO DESARROLLO» EN CUBA'}),
  pide: label('NO ESCALAR LA VIOLENCIA',{size:110,sub:'LO QUE PIDEN AL RÉGIMEN CUBANO'}),
  per:  label('«NUNCA PEDIRÁ PERMISO»',{size:115,sub:'TRUMP: «PARA DEFENDERSE»'}),
  cub:  label('PLENA ALERTA DE COMBATE',{size:110,sub:'RESPONDE CUBA EN LA ONU'}),
  cero: label('TRATADO CERO',{size:140,sub:'PACTO DE RÍO · 1947'}),
  art:  label('ATAQUE A UNO, ATAQUE A TODOS',{size:95,sub:'ARTÍCULO 3 DEL PACTO DE RÍO'}),
  ken:  label('KENNEDY LO INVOCA',{size:125,sub:'22 DE OCTUBRE DE 1962'}),
  c62:  label('OCTUBRE DE 1962',{size:130,sub:'MISILES SOVIÉTICOS EN CUBA'}),
  oea:  label('CUARENTENA NAVAL',{size:120,sub:'LA OEA LA RESPALDA · 23 DE OCTUBRE'}),
  cuar: label('CUARENTENA NAVAL',{size:125,sub:'LA OEA LA RESPALDA · 23 DE OCTUBRE'}),
  uru:  label('TODOS, MENOS URUGUAY',{size:115,sub:'SE ABSTIENE: SIN INSTRUCCIONES'}),
  fin:  label('OTRA VEZ, CUBA',{size:130,sub:'DEL PACTO DE RÍO AL ESCUDO'}),
  sig:  label('SÍGUEME',{size:150,sub:'PARA VER CÓMO SIGUE'}),
};
const DAY=[0x3a6ab8,0x9ac0e0,0xd8e0e0], NIGHT=[0x060a1c,0x142040,0x2a3050], OLD=[0x5a7aa8,0xb8c8d0,0xe0dcc8], MORN=[0x4a6aa0,0xc0b8b0,0xe8d0b8];
const drive=(c,x,z,yaw,dist)=>{ c.position.set(x,0,z); c.rotation.y=yaw; c.userData.wheels.forEach(w=>{ w.rotation.z=(Math.abs(w.rotation.y)>1?1:-1)*dist/c.userData.R; }); };
const wrap=x=>((x+220)%440+440)%440-220;
const L2W=(g,v)=>g.position.clone().add(v);

window.renderAt=function(t){
  const bt=beatOf(t);
  FXL.forEach(f=>f.update(t,false));
  const atSgn=['hook','fir','txt','pide','fin'].includes(bt), atOas=['oea','uru'].includes(bt), atRio=['cero','art'].includes(bt), atEmb=bt==='cub', atMal=bt==='mar', atSea=bt==='ken';
  const interior=atSgn||atOas||atRio;
  sgG.visible=atSgn; rioG.visible=atRio; onuG.visible=atOas; embG.visible=atEmb; malG.visible=atMal; seaG.visible=atSea; portG.visible=bt==='hav'; PT.smoke.forEach(s=>s.visible=bt==='hav'); PT.fire.visible=bt==='hav';
  EM.traffic.forEach(c=>c.visible=atEmb); EM.old.forEach(c=>c.visible=false); EM.queue.forEach(p=>p.visible=false); EM.crowd.forEach(p=>p.visible=false); EM.marines.forEach(p=>p.visible=false); EM.suvs.forEach(s=>s.visible=false); EM.troops.forEach(p=>p.visible=atEmb);
  SG.seat[4].visible=bt!=='per'; SG.tr.visible=bt==='per';
  const era=(atSea||atOas||atRio)?1962:2026;
  ocean.visible=atEmb||bt==='hav'||atSea; if(atEmb) ocean.position.set(0,-0.3,501); else if(bt==='hav') ocean.position.copy(PORT).add(V(0,-0.3,450)); else if(atSea) ocean.position.copy(SEA).add(V(0,-0.3,0)); if(ocean.visible) waves(t);
  sky.visible=!interior||atRio; sunDisc.visible=atSea;
  const sk=atMal?NIGHT:(atSea||atRio?OLD:(bt==='hav'?MORN:DAY)); skyU.top.value.set(sk[0]); skyU.mid.value.set(sk[1]); skyU.bot.value.set(sk[2]);
  sun.color.set(atMal?0x9ab0e0:(bt==='hav'?0xffd8b0:0xfff2e0)); hemi.color.set(atMal?0x5a6a9a:0xffe8d0); hemi.groundColor.set(atMal?0x1a1a22:0x4a4640);
  hemi.intensity=interior?0.32:(atMal?0.22:0.95); sun.intensity=interior?0:(atMal?0.35:(atSea?1.4:1.9)); hq.setEnv(interior?0.35:(atMal?0.15:0.45));
  scene.fog.near=interior?400:(atMal?120:220); scene.fog.far=interior?900:(atMal?700:1400); scene.fog.color.set(atMal?0x141a30:(atSea?0xc8ccc8:0xc8d4dc));
  document.getElementById('gl').style.filter=era===1962?'sepia(0.85) saturate(0.75) contrast(1.04) brightness(0.86)':'none';
  Object.assign(sun.shadow.camera,{left:-90,right:90,top:90,bottom:-90,far:700}); sun.shadow.camera.updateProjectionMatrix();
  inL.forEach(l=>{ l.intensity=0; l.distance=30; l.color.set(0xfff0dc); }); key.intensity=0; key.angle=0.8;
  for(const k in LB) LB[k].visible=false;
  const pop=(st,d=0.3)=>eout(lin(t,st,st+d));

  /* animation */
  if(atSgn){ SG.flags.forEach((f,i)=>wave(f,t+i*0.5,0.25)); SG.seat.forEach((s,i)=>{ const h=s.userData.human; h.rotation.y=Math.sin(t*0.5+i*1.7)*0.05; });
    const g1=ease(lin(t,B.txt+0.6,B.txt+3.4)), g2=ease(lin(t,B.pide+0.1,B.pide+2.4)); for(const [m,g] of [[SG.hl1,bt==='txt'||bt==='pide'?g1:0],[SG.hl2,bt==='pide'?g2:0]]){ const w=Math.max(0.001,0.212*g); m.scale.x=w; m.position.x=-0.106+w/2; m.visible=g>0.001; } }
  if(atMal){ wave(ML.flag,t,0.7); }
  if(atRio){ RI.flags.forEach(f=>wave(f,t)); RI.hl.forEach((m,i)=>{ const g=ease(lin(t,B.art+0.25+i*0.55,B.art+0.85+i*0.55)); const w=Math.max(0.0001,m.userData.w*g); m.scale.x=w; m.position.x=m.userData.x0+w/2; m.visible=bt==='art'&&g>0.001; }); }
  if(atEmb){ EM.traffic.forEach(c=>{ const d=c.userData.v*t; const x=wrap(c.userData.x0+d); drive(c,x,c.userData.lane?31.2:38.6,c.userData.lane?Math.PI:0,Math.abs(d)); if(Math.abs(x-39)<14&&c.userData.lane) c.visible=false; }); wave(EM.flag,t); EM.cflags.forEach((f,i)=>wave(f,t+i*0.37,1.2)); }
  if(bt==='hav'){ PT.smoke.forEach((s,i)=>s.update(t,true,1)); PT.fire.update(t,true,0.7); PT.boat.position.y=-0.3+wH(150,6.2,t)*0.5; PT.boat.rotation.x=Math.sin(t*0.9)*0.01; }
  if(atSea){ SE.dd.position.x=-30+(t-B.ken)*3.2; SE.dd.position.y=-0.2+wH(SE.dd.position.x+SEA.x,SEA.z,t)*0.35; SE.dd.rotation.z=Math.sin(t*0.7)*0.012; SE.dd.rotation.x=Math.sin(t*0.5)*0.008; SE.rad.rotation.y=t*2.2; }

  /* camera */
  let p,q,fov=45,la=SGN.clone(),sunOff=V(260,120,160); const TZ=SG.TZ;
  const roomLights=(G,pts,I=14,dist=30)=>{ inL.forEach((l,i)=>{ if(!pts[i]) return; l.intensity=I; l.distance=dist; l.position.copy(G).add(pts[i]); }); };
  if(bt==='hook'){ const x=ease(lin(t,0,B.mar)); p=SGN.clone().add(V(mix(2.2,0.6,x),mix(1.7,1.55,x),mix(4.6,2.9,x))); q=SGN.clone().add(V(mix(0.6,0,x),mix(2.3,2.1,x),TZ-1.2));
    roomLights(SGN,[V(-5,4.9,-2),V(5,4.9,-2),V(0,4.2,3)],6); key.intensity=9; key.position.copy(SGN).add(V(1.5,5.2,3.5)); key.target.position.copy(SGN).add(V(0,0.9,TZ)); }
  else if(bt==='mar'){ const x=ease(lin(t,B.mar,B.fir)); p=MAL.clone().add(V(mix(3.2,1.2,x),mix(1.7,1.9,x),mix(60,50,x))); q=MAL.clone().add(V(mix(1,0,x),mix(11.5,12.5,x),-10)); la=MAL.clone(); sunOff=V(-200,160,-120); fov=48;
    inL.forEach((l,i)=>{ l.intensity=i===1?10:30; l.distance=40; l.color.set(0xffc890); l.position.copy(MAL).add(V(-16+i*16,3.0,i===1?8:6)); }); }
  else if(bt==='hav'){ const x=ease(lin(t,B.hav,B.fir)); p=PORT.clone().add(V(mix(24,12,x),mix(11,9.5,x),mix(52,44,x))); q=PORT.clone().add(V(mix(-62,-70,x),mix(17,19,x),-26)); la=PORT.clone(); sunOff=V(220,90,200); fov=50; }
  else if(bt==='fir'){ const x=ease(lin(t,B.fir,B.txt)); p=SGN.clone().add(V(mix(0.5,0.15,x),mix(1.5,1.45,x),mix(1.5,0.9,x))); q=SGN.clone().add(V(0,1.66,TZ-1.0)); fov=50;
    roomLights(SGN,[V(-5,4.9,-2),V(5,4.9,-2),V(0,3.6,1.5)],6); key.intensity=8; key.position.copy(SGN).add(V(0.8,4.6,2.4)); key.target.position.copy(SGN).add(V(0,1.0,TZ-1)); }
  else if(bt==='lid'){ const xx=mix(-3.8,2.2,ease(lin(t,B.lid,19.4)))+mix(0,0.7,ease(lin(t,19.4,B.txt))); p=SGN.clone().add(V(xx+0.3,1.3,-0.3)); q=SGN.clone().add(V(xx-0.1,0.98,TZ-0.9)); fov=46;
    roomLights(SGN,[V(-5,4.9,-2),V(5,4.9,-2),V(xx,3.6,1.5)],6); key.intensity=8; key.position.copy(SGN).add(V(xx+0.6,4.6,2.4)); key.target.position.copy(SGN).add(V(xx,1.0,TZ-1)); }
  else if(bt==='txt'||bt==='pide'){ const x=ease(lin(t,B.txt,B.cub)); const dz=bt==='txt'?-0.06:0.05; p=SGN.clone().add(V(mix(0.015,-0.022,x),0.787+mix(0.62,0.54,x),TZ+0.06+dz+0.2)); q=SGN.clone().add(V(-0.014,0.787,TZ+0.06+dz-0.01)); fov=34;
    roomLights(SGN,[V(-5,4.9,-2),V(5,4.9,-2),V(0,3.0,1.0)],3); key.intensity=3; key.angle=0.5; key.position.copy(SGN).add(V(0.9,3.4,TZ+1.6)); key.target.position.copy(SGN).add(V(0,0.78,TZ+0.06)); }
  else if(bt==='per'){ const x=ease(lin(t,B.per,B.cub)); const fr=SG.front; const c=SG.tr.position.clone(); p=SGN.clone().add(c.clone().add(fr.clone().multiplyScalar(mix(4.8,3.9,x))).add(V(mix(0.5,0.2,x),1.7,0))); q=SGN.clone().add(c.clone().add(V(0,1.5,0))); fov=40;
    roomLights(SGN,[V(5,4.9,-2),V(8,4.2,-1),V(0,4.9,-2)],6); key.intensity=9; key.position.copy(SGN).add(c.clone().add(fr.clone().multiplyScalar(3)).add(V(1,3.2,0.5))); key.target.position.copy(SGN).add(c.clone().add(V(0,1.4,0))); }
  else if(bt==='cub'){ const x=ease(lin(t,B.cub+0.7,B.cero-0.5)), y=lin(t,B.cub,B.cero); p=V(mix(47.5,44.5,y),mix(1.5,1.65,x),mix(18.5,14.5,y)); q=V(mix(43,39.2,x),mix(13.5,2.5,x),mix(3,7,x)); fov=mix(50,45,x); la=V(40,0,5); sunOff=V(200,170,220); }
  else if(atRio){ la=RIO.clone(); sunOff=V(160,150,120); if(bt==='cero'){ const x=ease(lin(t,B.cero,B.art)); p=RIO.clone().add(V(mix(0.8,0.12,x),mix(1.7,1.6,x),mix(4.2,2.5,x))); q=RIO.clone().add(V(0,mix(1.75,1.35,x),mix(-3,-2,x))); fov=52; roomLights(RIO,[V(-3,3.9,1.5),V(3,3.9,1.5),V(0,3.6,-1.5)],7); key.intensity=9; key.position.copy(RIO).add(V(1.2,4.2,2.6)); key.target.position.copy(RIO).add(V(0,0.8,0)); }
    else { const x=ease(lin(t,B.art,B.ken)); const c=RIO.clone().add(V(mix(0.128,0.138,x),RI.T+0.02,0.16-0.045)); p=c.clone().add(V(mix(-0.05,0.0,x),mix(0.66,0.59,x),mix(0.3,0.22,x))); q=c.clone().add(V(0,0,mix(-0.02,-0.03,x))); fov=36; roomLights(RIO,[V(-2,3.6,1.5),V(2,3.6,1.5),V(0,3,-1)],4); key.intensity=4; key.angle=0.5; key.position.copy(RIO).add(V(1.1,3.2,1.6)); key.target.position.copy(c); } }
  else if(bt==='ken'){ const x=ease(lin(t,B.ken,B.oea)); p=SEA.clone().add(V(mix(96,80,x),mix(7,6.2,x),mix(84,70,x))); q=SEA.clone().add(V(mix(-6,6,x)+(t-B.ken)*3.2-30+30,mix(9,8,x),0)); la=SEA.clone(); sunOff=V(200,110,220); fov=46; }
  else if(atOas){ la=ONU.clone(); roomLights(ONU,[V(-10,9.5,2),V(0,9.5,2),V(10,9.5,2)],40,50);
    if(bt==='oea'){ const x=ease(lin(t,B.oea,B.uru)); p=ONU.clone().add(V(mix(-4.4,-3.0,x),mix(1.7,1.6,x),mix(2.2,1.0,x))); q=ONU.clone().add(V(mix(2.2,3.2,x),1.95,-4.5)); fov=35; }
    else if(bt==='cuar'){ const x=ease(lin(t,B.cuar,B.uru)); p=ONU.clone().add(V(mix(-6.2,-4.6,x),mix(2.0,1.8,x),mix(4.2,2.6,x))); q=ONU.clone().add(V(mix(3,4,x),1.1,-4.5)); fov=44; }
    else { const x=ease(lin(t,B.uru,B.fin)); const cd=OAS.cards[10].position, C=V(0,0,2); const dir=C.clone().sub(cd).setY(0).normalize(); const side=V(-dir.z,0,dir.x);
      p=ONU.clone().add(cd).add(dir.clone().multiplyScalar(mix(2.4,1.6,x))).add(side.clone().multiplyScalar(mix(0.5,0.25,x))).add(V(0,mix(0.75,0.6,x),0)); q=ONU.clone().add(cd).add(dir.clone().multiplyScalar(-0.6)).add(V(0,0.42,0)); fov=40; } }
  else { const x=ease(lin(t,B.fin,B.end+1)); p=SGN.clone().add(V(mix(-3.4,0.3,x),mix(1.5,1.65,x),mix(1.2,4.0,x))); q=SGN.clone().add(V(mix(-3.0,0,x),mix(2.05,2.3,x),-5.5));
    roomLights(SGN,[V(-5,4.9,-2),V(5,4.9,-2),V(0,4.2,3)],6); key.intensity=9; key.position.copy(SGN).add(V(1.5,5.2,3.5)); key.target.position.copy(SGN).add(V(0,0.9,TZ)); }
  EM.cflags.forEach((f,i)=>{ f.position.y=window.COVER?(i<9?-11.9:-13.4):0; }); // solo para la portada: mástiles bajos
  p.add(V(Math.sin(t*0.9)*0.02,Math.sin(t*1.3)*0.015,0)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.near=(bt==='txt'||bt==='pide'||bt==='art')?0.01:0.05; cam.updateProjectionMatrix(); if(window.DBG){ cam.position.set(...window.DBG.p); cam.lookAt(...window.DBG.q); cam.fov=window.DBG.fov||40; cam.near=0.01; cam.updateProjectionMatrix(); }
  sun.target.position.copy(la); sun.position.copy(la).add(sunOff);
  sky.position.copy(cam.position); const sd=sunOff.clone().normalize(); sunDisc.position.copy(cam.position).add(sd.multiplyScalar(700)); sunDisc.lookAt(cam.position);

  /* labels */
  const L1=(k,st,y=0.4)=>{ if(t>=st) bill(LB[k],SA(y),0.9*pop(st),pop(st,0.2)); };
  if(bt==='hook') L1('hook',0.5);
  if(bt==='mar') L1('mar',5.76);
  if(bt==='fir') L1('fir',7.5);
  if(bt==='txt') L1('txt',10.3);
  if(bt==='pide') L1('pide',14.35);
  if(bt==='cub') L1('cub',17.5);
  if(bt==='cero') L1('cero',21.15);
  if(bt==='art') L1('art',26.3);
  if(bt==='ken') L1('ken',31.25);
  if(bt==='oea') L1('oea',36.2);
  if(bt==='uru') L1('uru',39.5);
  if(bt==='fin'){ if(t<46.0) L1('fin',42.1); else L1('sig',46.04); }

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
