
/* ======================= environments ======================= */
const ORIG={front:V(0,0,0),map:MAPO,stu:STUO,tr:TRO,hqr:HQO,kor:KRO,kmap:KMO};
const col=(h)=>new THREE.Color(h);
function envSet(set,o={}){
  const studioLike=set==='map'||set==='stu'||set==='kmap';
  sky.visible=moon.visible=!(studioLike||set==='hqr');
  spot.intensity=0; rim.intensity=0; warm.intensity=0; sun.intensity=0; candleLight.intensity=0;
  if(set==='front'){ skyU.top.value.set(0x0a1430); skyU.mid.value.set(0x24365e); skyU.bot.value.set(0x5a6e98); scene.fog.color.set(0x2a3a60); scene.fog.near=60; scene.fog.far=380; sun.color.set(0xa8c0ff); sun.intensity=1.6; hemi.color.set(0x9fb4e0); hemi.groundColor.set(0x20263a); hemi.intensity=0.8; hq.setEnv(0.45); }
  else if(set==='tr'){ const d=o.dawn||0; skyU.top.value.copy(col(0x060a1a).lerp(col(0x3a5a8a),d)); skyU.mid.value.copy(col(0x141c3a).lerp(col(0xe89a6a),d)); skyU.bot.value.copy(col(0x24304a).lerp(col(0xffd2a0),d));
    scene.fog.color.copy(col(0x141c3a).lerp(col(0xc89a80),d)); scene.fog.near=40; scene.fog.far=260; sun.color.copy(col(0x8aa0e0).lerp(col(0xffb878),d)); sun.intensity=mix(0.7,2.0,d); hemi.color.copy(col(0x6a80c0).lerp(col(0xffd8b0),d)); hemi.groundColor.set(0x1a1410); hemi.intensity=mix(0.45,0.9,d); hq.setEnv(mix(0.25,0.5,d)); }
  else if(set==='kor'){ skyU.top.value.set(0x3a6fc0); skyU.mid.value.set(0x9cc4ec); skyU.bot.value.set(0xe2ecf4); scene.fog.color.set(0xb8cde0); scene.fog.near=120; scene.fog.far=560; sun.color.set(0xfff0dc); sun.intensity=1.8; hemi.color.set(0xcfe0ff); hemi.groundColor.set(0x3a3a2a); hemi.intensity=0.8; hq.setEnv(0.38); }
  else if(set==='hqr'){ scene.fog.near=900; scene.fog.far=2000; hemi.color.set(0xffd0a0); hemi.groundColor.set(0x201410); hemi.intensity=0.35; warm.intensity=40; spot.intensity=12; spot.color.set(0x9fb4ff); hq.setEnv(0.3); }
  else { scene.fog.near=900; scene.fog.far=2200; spot.color.set(0xfff0dc); spot.intensity=55; rim.intensity=20; hemi.color.set(0xb0b8ff); hemi.groundColor.set(0x201830); hemi.intensity=0.5; hq.setEnv(0.55);
    if(o.tint){ stuS.u.top.value.set(o.tint[0]); stuS.u.bot.value.set(o.tint[1]); } }
}

/* ======================= shots ======================= */
const SHOTS=[]; const SFX=[];
const shot=(a,b,set,o)=>{ SHOTS.push(Object.assign({a,b,set},o)); };
const orb=(c,r,y,a)=>V(c.x+Math.sin(a)*r,c.y+y,c.z+Math.cos(a)*r);
const TINT={c1:[0x0f1a40,0x2a1a52],c3:[0x1a1030,0x3a1a2a],c4:[0x160f3a,0x44205a],c5:[0x0c2430,0x163e4a],c6:[0x101830,0x283a5a],c7:[0x1a0f34,0x4a1e48]};
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');

/* --- 0 · GANCHO --- */
shot(0,C(0,2),'front',{cam:(x)=>[V(mix(-14,8,x),mix(5,7,x),mix(32,26,x)),V(0,mix(6.5,7.5,x),0),44],
  fn:(t)=>{ clk.visible=true; clk.position.set(0,6.2,-2); setClock(48*3600-t*977); },
  lab:[[0.2,'TREGUA DE NAVIDAD','RUSIA · UCRANIA'],[C(0,1),'1 DE 3 TREGUAS','PACTADAS POR EE. UU.']]});
shot(C(0,2),C(0,5),'front',{cam:(x)=>[V(mix(4,-3,x),mix(9.5,10.2,x),mix(12,8.5,x)),V(0,9.5,-2),48],
  fn:(t)=>{ clk.visible=true; clk.position.set(0,9.5,-2); setClock(48*3600-t*977,(t>C(0,3)&&Math.floor(t*4)%2)?'#ffffff':'#ff5a3a'); },
  lab:[[C(0,3),'¿AGUANTARÁ?',null,{size:150}]]});
shot(C(0,5),C(0,6),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.torn.clone().add(V(mix(-3,3,x),6.5,mix(17,14,x))),P.torn.clone().add(V(0,4.6,0)),46],
  fn:(t)=>{ tornSet.visible=true; TORN.forEach((tr,i)=>tr.rip(clamp((t-C(0,5)-0.3-i*0.6)/1.3))); },
  lab:[[C(0,5)+0.3,'TODAS ROTAS','MINSK I · MINSK II · 2025',{border:'#E4502E'}]]});
shot(C(0,6),C(0,9),'kor',{cam:(x)=>[V(mix(-60,20,x),mix(22,15,x),mix(40,30,x)),V(mix(-30,30,x),0,0),48],
  lab:[[C(0,7),'+70 AÑOS','UNA TREGUA QUE AGUANTA'],[C(0,8),'2 DÍAS vs DÉCADAS',null]]});
shot(C(0,9),ST[1]-GAP,'tr',{env:{dawn:0},cam:(x)=>[V(mix(-10,-2,x),mix(1.6,2.2,x),mix(-4,-8,x)),V(mix(-6,4,x),0.9,-12.3),44],
  fn:(t)=>{ CANDLE.forEach((c,i)=>c.userData.f.update(t+i,true,1)); candleLight.intensity=12; },
  lab:[[C(0,10),'NAVIDAD DE 1914',null]]});

/* --- 1 · LA TREGUA DE NAVIDAD DE 2026 --- */
shot(ST[1]-GAP,C(1,4),'map',{cam:(x)=>[V(mix(-30,10,x),mix(62,48,x),mix(52,44,x)),V(mix(-4,8,x),0,mix(0,2,x)),40],
  fn:(t)=>{ zOcc.visible=zCri.visible=t>C(1,1)+0.5; PINS.kyiv.visible=true; const k=eout(lin(t,C(1,1)+0.5,C(1,1)+1.1)); zOcc.scale.y=zCri.scale.y=Math.max(0.01,k); },
  lab:[[C(1,1),'INVASIÓN A GRAN ESCALA','24 FEB 2022',{border:'#E4502E'}],[C(1,2),'CASI 4 AÑOS','NI UN ALTO EL FUEGO COMPLETO']]});
shot(C(1,4),C(1,5),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.ph.clone().add(V(mix(-4,4,x),mix(7,7.5,x),mix(14,12.5,x))),P.ph.clone().add(V(0,5.8,0)),44],
  fn:(t)=>{ phones.visible=true; PH.forEach((p,i)=>{ p.rotation.z=Math.sin(t*14+i)*0.03*(Math.floor(t*1.2+i)%2); }); arcs.forEach((a,i)=>{ const k=clamp((t-C(1,4)-0.8-i*0.7)/0.8); a.geometry.setDrawRange(0,Math.floor(k*a.geometry.index.count/3)*3); }); },
  lab:[[C(1,4)+0.2,'11 DE DICIEMBRE','TRUMP · PUTIN · ZELENSKI']]});
shot(C(1,5),C(1,9),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.cal.clone().add(V(mix(-12,12,x),mix(7,8,x),mix(20,19,x))),P.cal.clone().add(V(mix(-4,4,x),3.6,0)),44],
  fn:(t)=>{ cals.visible=true; CAL.forEach((c,i)=>{ const st=C(1,5)+0.2+i*0.3; const k=eout(lin(t,st,st+0.5)); const hs=[C(1,6),C(1,7),C(1,8)][i]-0.1; const hk=t>hs&&t<hs+3.2?eout(lin(t,hs,hs+0.3)):0; c.position.y=mix(-4,3.6,k)+hk*1.2; c.position.z=hk*2.5; c.visible=k>0.01; c.rotation.y=(1-i)*0.18*(1-hk)+Math.sin(t*0.8+i)*0.05; }); },
  lab:[[C(1,5),'3 PAUSAS DE 48 H',null]]});
shot(C(1,9),C(1,12),'front',{cam:(x)=>[CITY.clone().add(V(mix(-30,10,x),mix(34,26,x),mix(95,85,x))),CITY.clone().add(V(mix(-6,4,x),mix(14,10,x),-20)),46],
  fn:(t)=>{ city.visible=true; cityAttack(t,C(1,9)+0.2,true); },
  lab:[[C(1,10),'40 MISILES','+200 DRONES',{border:'#E4502E'}],[C(1,11),'AL MENOS 23 MUERTOS','SEGÚN UCRANIA',{border:'#E4502E'}]]});
shot(C(1,12),C(1,15),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.sc.clone().add(V(mix(-6,6,x),mix(8,9,x),mix(22,20,x))),P.sc.clone().add(V(0,7.5,0)),44],
  fn:(t)=>{ scores.visible=true; const a=eout(lin(t,C(1,13),C(1,13)+1.6)), b=eout(lin(t,C(1,14),C(1,14)+1.6)); bUA.setN((a>=1?'+':'')+Math.round(a*100),'VIOLACIONES RUSAS'); bRU.setN(String(Math.round(b*346)),'VIOLACIONES UCRANIANAS'); },
  lab:[[C(1,12)+0.2,'ACUSACIONES',null,{border:'#E4502E'}]]});
shot(C(1,15),C(1,18),'front',{cam:(x)=>[V(mix(-26,18,x),mix(12,18,x),mix(30,34,x)),V(0,mix(12,16,x),0),46],
  fn:(t)=>{ sat.visible=t>C(1,16)-0.3; sat.position.set(0,27,0); sat.scale.setScalar(1.3); sat.rotation.y=t*0.2; beam.visible=scanRing.visible=sat.visible; beam.position.set(0,13.5,0); beam.scale.y=0.62; beamM.opacity=0.08+0.03*Math.sin(t*3); scanRing.position.set(Math.sin(t*0.7)*6,0.6,Math.cos(t*0.5)*4);
    frozen.visible=true; frozen.position.set(-6,14+Math.sin(t*1.4)*0.15,-6); frozen.rotation.set(0,0,-1.25); frozen.userData.ex.update(t,false,0); },
  lab:[[C(1,15),'LARGO ALCANCE: EN PAUSA',null],[C(1,17),'VIGILANCIA DE EE. UU.','MECANISMO DE CONTROL']]});
shot(C(1,18),C(1,20),'stu',{env:{tint:TINT.c1},cam:(x)=>[P.un.clone().add(V(mix(-7,5,x),mix(5,6,x),mix(17,14,x))),P.un.clone().add(V(0,4.4,0)),46],
  fn:(t)=>{ unP.visible=true; },
  lab:[[C(1,18)+0.3,'ANTÓNIO GUTERRES','SECRETARIO GENERAL DE LA ONU'],[C(1,19),'¿BASTA LA BUENA VOLUNTAD?',null]]});
shot(C(1,20),ST[2]-GAP,'stu',{env:{tint:TINT.c1},cam:(x)=>[P.un.clone().add(V(mix(14,9,x),mix(9,8,x),mix(10,8,x))),P.un.clone().add(V(8,7,0)),44],
  fn:(t)=>{ unP.visible=true; satS.visible=true; satMini.position.set(8,7+Math.sin(t)*0.3,0); satMini.rotation.y=t*0.5; },
  lab:[[C(1,20),'RECUERDA ESTO','EL MECANISMO DE VIGILANCIA']]});

/* --- 2 · 1914 --- */
shot(ST[2]-GAP,C(2,5),'tr',{env:{dawn:0.05},cam:(x)=>[V(mix(-40,10,x),mix(14,10,x),mix(30,26,x)),V(mix(-10,4,x),0,-2),44],
  fn:(t)=>{ TR_idle(t); },
  lab:[[C(2,0),'FRENTE OCCIDENTAL','DICIEMBRE DE 1914'],[C(2,3),'BENEDICTO XV','PIDE UNA TREGUA'],[C(2,4),'IGNORADA',null,{border:'#E4502E'}]]});
shot(C(2,5),C(2,9),'tr',{env:{dawn:0},cam:(x)=>[V(mix(-16,6,x),mix(1.8,2.4,x),mix(-5,-6,x)),V(mix(-12,8,x),1.0,-12.4),42],
  fn:(t)=>{ TR_idle(t); const n=Math.floor(clamp((t-C(2,6))/3)*CANDLE.length); CANDLE.forEach((c,i)=>c.userData.f.update(t+i,i<n,1)); candleLight.intensity=4+n*0.9;
    NOTES.forEach((s,i)=>{ const on=t>C(2,7); const p=((t-C(2,7))*0.25+i/NOTES.length)%1; s.visible=on; s.position.set(-20+rnd(i)*40+Math.sin(t+i)*0.5,1.5+p*8,-12+(t>C(2,8)&&i%2?24:0)-(i%2?p*10:-p*2)); s.material.opacity=Math.sin(p*Math.PI); }); },
  lab:[[C(2,5),'NOCHEBUENA','NADIE LO HABÍA ORDENADO'],[C(2,7),'VILLANCICOS','Y LOS BRITÁNICOS RESPONDEN']]});
shot(C(2,9),C(2,15),'tr',{dawn:true,envf:(t)=>({dawn:lin(t,C(2,9),C(2,9)+4)}),cam:(x)=>[V(mix(-12,8,x),mix(4,3.2,x),mix(10,8,x)),V(mix(-2,2,x),1.2,0),42],
  fn:(t)=>{ TR_idle(t,true); const k=eout(lin(t,C(2,9)+0.4,C(2,11))); const a=DE[4], b=GB[4];
    a.position.set(-1.6,mix(-1,0,clamp(k*3)),mix(-14.6,-0.9,k)); b.position.set(1.4,mix(-1,0,clamp(k*3)),mix(14.6,0.9,k)); a.rotation.y=0; b.rotation.y=Math.PI;
    pose(a,k<1?t*6:0,t>C(2,11)?1:0); pose(b,k<1?t*6:0,t>C(2,11)?1:0);
    const k2=eout(lin(t,C(2,9)+1.2,C(2,12))); [[DE[3],-1],[GB[5],1],[DE[5],-1],[GB[3],1]].forEach(([s,sg],i)=>{ s.position.set(-5+i*3.4,mix(-1,0,clamp(k2*3)),sg*mix(14.6,2.6,k2)); s.rotation.y=sg<0?0:Math.PI; pose(s,k2<1?t*6+i:0,0); });
    gift.visible=t>C(2,12); gift.position.set(0,mix(0.9,1.6,lin(t,C(2,12),C(2,12)+0.6)),0); ball.visible=t>C(2,14)-0.3; const kb=t-C(2,14); ball.position.set(mix(-8,6,clamp(kb/2.5)),0.24+Math.abs(Math.sin(kb*4))*0.6*Math.max(0,1-kb/2.5),4); ball.rotation.z=-kb*5; },
  lab:[[C(2,10),'SIN ARMAS',null],[C(2,11),'TIERRA DE NADIE','SE DAN LA MANO'],[C(2,12),'TABACO · CHOCOLATE','BOTONES DE UNIFORME'],[C(2,13),'ENTIERRAN A SUS MUERTOS',null],[C(2,14),'Y APARECE UN BALÓN',null]]});
shot(C(2,15),ST[3]-GAP,'tr',{env:{dawn:0.85},cam:(x)=>[V(mix(30,-20,x),mix(22,16,x),mix(34,30,x)),V(mix(6,-4,x),0,0),46],
  fn:(t)=>{ TR_idle(t,true); DE.forEach((s,i)=>{ s.position.set(-20+i*4.6,0,-3-rnd(i)*3); s.rotation.y=0.3; pose(s,0,0); }); GB.forEach((s,i)=>{ s.position.set(-18+i*4.6,0,3+rnd(i+3)*3); s.rotation.y=Math.PI-0.3; pose(s,0,0); });
    const ra=t-C(2,18); LETTERS.forEach((m,i)=>{ m.visible=ra>0; const p=clamp(ra*0.3-i*0.06); m.position.set(-14+i*3.1,2+p*9+Math.sin(t+i)*0.3,6-p*3); m.rotation.set(-0.3+Math.sin(t*0.7+i)*0.2,Math.sin(t*0.5+i)*0.4,Math.sin(t+i)*0.2); }); muzzle.forEach((f,i)=>f.update(t,t>C(2,16)&&t<C(2,18)&&(Math.floor(t*3+i*1.7)%4===0),1)); },
  lab:[[C(2,15),'HASTA 100.000 SOLDADOS','CIFRA INCIERTA'],[C(2,16),'NO EN TODO EL FRENTE','EN MUCHOS TRAMOS SE DISPARÓ',{border:'#E4502E'}],[C(2,18),'CARTAS Y FOTOS','LO CONFIRMAN'],[C(2,19),'ENEMIGOS, VECINOS',null]]});

/* --- 3 · POR QUÉ NO SE REPITIÓ --- */
shot(ST[3]-GAP,C(3,3),'hqr',{cam:(x)=>[V(mix(-5,4,x),mix(9,7.5,x),mix(12,9,x)),V(0,mix(4.6,3.8,x),0.4),44],
  fn:(t)=>{ const st=C(3,1)+2.2, k=t-st; stampG.position.set(0.5,k<0?6:k<0.25?mix(6,3.8,k/0.25):k<0.6?3.8:mix(3.8,6,clamp((k-0.6)/0.4)),1.5); stampG.rotation.y=0.15; HQR.userData.ink.visible=k>0.25; warm.position.copy(HQO).add(V(3.4,5,-1.2)); },
  lab:[[C(3,0),'LOS GENERALES','NO LO CELEBRARON'],[C(3,1),'SIR JOHN FRENCH','COMANDANTE BRITÁNICO'],[C(3,2),'ÓRDENES MÁS DURAS','1915']]});
shot(C(3,3),C(3,6),'tr',{env:{dawn:0},cam:(x)=>[V(mix(-30,30,x),mix(6,8,x),mix(22,20,x)),V(mix(-20,20,x),0,0),44],
  fn:(t)=>{ TR_idle(t); muzzle.forEach((f,i)=>f.update(t,Math.floor(t*4+i*1.3)%3===0,1.2)); },
  lab:[[C(3,4),'NAVIDAD DE 1915','SIN TREGUA',{border:'#E4502E'}],[C(3,5),'3 AÑOS MÁS DE GUERRA',null]]});
shot(C(3,6),ST[4]-GAP,'stu',{env:{tint:TINT.c3},cam:(x)=>[P.les.clone().add(V(mix(-6,6,x),mix(8,8.5,x),mix(18,16,x))),P.les.clone().add(V(0,6.5,0)),44],
  fn:(t)=>{ les.visible=true; LES.forEach((l,i)=>l.visible=i===0); LES[0].rotation.y=Math.sin(t*0.8)*0.25+(1-eout(lin(t,C(3,6),C(3,6)+0.8)))*3; },
  lab:[[C(3,6)+0.3,'LECCIÓN 1','LA FIRMAN QUIENES MANDAN'],[C(3,8),'LA BUENA VOLUNTAD','NO BASTA']]});

/* --- 4 · MINSK --- */
shot(ST[4]-GAP,C(4,4),'map',{cam:(x)=>[V(mix(10,26,x),mix(40,30,x),mix(40,30,x)),V(mix(12,20,x),0,mix(4,2,x)),40],
  fn:(t)=>{ zCri.visible=t>C(4,1); zDon.visible=t>C(4,1)+1.4; zCri.scale.y=Math.max(0.01,eout(lin(t,C(4,1),C(4,1)+0.6))); zDon.scale.y=Math.max(0.01,eout(lin(t,C(4,1)+1.4,C(4,1)+2.0))); },
  lab:[[C(4,0),'2014',null,{size:150}],[C(4,1),'CRIMEA · DONBÁS',null,{border:'#E4502E'}],[C(4,2),'MINSK I','5 SEP 2014']]});
shot(C(4,4),C(4,5),'map',{cam:(x)=>[PX(37.74,48.07).add(V(mix(-8,-4,x),mix(12,9,x),mix(12,10,x))),PX(37.74,48.07).add(V(0,1.5,0)),44],
  fn:(t)=>{ zCri.visible=zDon.visible=true; PINS.airport.visible=true; debFire.visible=true; debFire.position.copy(PX(37.74,48.07)).add(V(0,1.5,0)); debFire.update(t,true,0.8); debSmoke.position.copy(debFire.position); debSmoke.update(t,true,0.7); },
  lab:[[C(4,4)+0.2,'AEROPUERTO DE DONETSK','SE VUELVE A COMBATIR',{border:'#E4502E'}]]});
shot(C(4,5),C(4,9),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.mt.clone().add(V(Math.sin(mix(-0.6,0.6,x))*16,mix(10,9,x),Math.cos(mix(-0.6,0.6,x))*16)),P.mt.clone().add(V(0,3.8,0)),44],
  fn:(t)=>{ mt.visible=true; },
  lab:[[C(4,6),'MINSK II','12 FEB 2015 · RU · UA · DE · FR'],[C(4,7),'ALTO EL FUEGO','15 DE FEBRERO'],[C(4,8),'OBSERVADORES DE LA OSCE','Y RETIRADA DE ARMAS']]});
shot(C(4,9),C(4,13),'map',{cam:(x)=>[PX(38.2,48.2).add(V(mix(-10,6,x),mix(14,10,x),mix(14,12,x))),PX(38.2,48.2).add(V(0,1.5,0)),44],
  fn:(t)=>{ zCri.visible=zDon.visible=true; PINS.debal.visible=true; debFire.visible=true; debFire.position.copy(PX(38.40,48.34)).add(V(0,1.5,0)); debFire.update(t,t>C(4,10),0.9); debSmoke.position.copy(debFire.position); debSmoke.update(t,t>C(4,10),0.8);
    osce.visible=t>C(4,11)-0.3; osce.position.copy(PX(37.95,48.05)).add(V(-2,1.3,4)); const bar=osce.userData.bar; bar.rotation.z=0; },
  lab:[[C(4,9),'SOBRE EL PAPEL','TODO PREVISTO'],[C(4,10),'DEBÁLTSEVO','«FUERA DE LA TREGUA»',{border:'#E4502E'}],[C(4,11),'OSCE: SIN ACCESO',null,{border:'#E4502E'}],[C(4,12),'18 FEB 2015','UCRANIA SE RETIRA']]});
shot(C(4,13),C(4,17),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.d13.clone().add(V(mix(-4,2,x),mix(6.5,6,x),mix(13,10,x))),P.d13.clone().add(V(0,5.5,0)),44],
  fn:(t)=>{ d13.visible=true; tornM.visible=false; ticks.forEach((m,i)=>m.visible=t>C(4,15)+i*0.12); },
  lab:[[C(4,13),'13 PUNTOS',null],[C(4,15),'NUNCA SE CUMPLIÓ',null,{border:'#E4502E'}],[C(4,16),'7 AÑOS','VIOLACIONES CASI DIARIAS']]});
shot(C(4,17),C(4,20),'stu',{env:{tint:TINT.c4},cam:(x)=>[P.d13.clone().add(V(14+mix(-3,3,x),6.5,mix(14,12,x))),P.d13.clone().add(V(14,5,0)),44],
  fn:(t)=>{ d13.visible=true; D13.visible=false; ticks.forEach(m=>m.visible=false); tornM.visible=true; tornM.rip(clamp((t-C(4,19))/1.4)); },
  lab:[[C(4,17),'FEB 2022','PUTIN RECONOCE A LAS REPÚBLICAS'],[C(4,19),'MINSK MUERE',null,{border:'#E4502E'}]]});
shot(C(4,20),ST[5]-GAP,'stu',{env:{tint:TINT.c4},cam:(x)=>[P.les.clone().add(V(mix(6,-6,x),mix(8,8.5,x),mix(18,16,x))),P.les.clone().add(V(0,6.5,0)),44],
  fn:(t)=>{ les.visible=true; LES.forEach((l,i)=>l.visible=i===1); LES[1].rotation.y=Math.sin(t*0.8)*0.25+(1-eout(lin(t,C(4,20),C(4,20)+0.8)))*3; },
  lab:[[C(4,20)+0.3,'LECCIÓN 2','OBSERVADORES QUE VEAN'],[C(4,21)+2.4,'Y UN COSTE','PARA QUIEN LA ROMPA']]});

/* --- 5 · 2025 --- */
shot(ST[5]-GAP,C(5,4),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.c30.clone().add(V(mix(-8,8,x),mix(10,9,x),mix(28,25,x))),P.c30.clone().add(V(0,8.5,0)),44],
  fn:(t)=>{ c30.visible=true; const n=Math.floor(clamp((t-C(5,2))/1.6)*30); C30.forEach((c,i)=>c.material=i<n?C30M[1]:C30M[0]); xMark.visible=t>C(5,3); xMark.scale.setScalar(eout(lin(t,C(5,3),C(5,3)+0.3))); },
  lab:[[C(5,0),'TREGUAS CORTAS','Y SIMBÓLICAS'],[C(5,1),'11 MAR 2025','UCRANIA ACEPTA 30 DÍAS'],[C(5,3),'RUSIA: NO',null,{border:'#E4502E'}]]});
shot(C(5,4),C(5,6),'front',{cam:(x)=>[PYL.clone().add(V(mix(-50,30,x),mix(10,14,x),mix(40,36,x))),PYL.clone().add(V(mix(-20,10,x),14,0)),46],
  fn:(t)=>{ pylons.visible=true; SPARK.forEach((f,i)=>f.update(t,t>C(5,5)&&Math.floor(t*5+i*2.1)%5===0,1)); },
  lab:[[C(5,4)+1.5,'PAUSA ENERGÉTICA','30 DÍAS SIN ATACAR LA RED'],[C(5,5),'ACUSACIONES MUTUAS',null,{border:'#E4502E'}]]});
shot(C(5,6),C(5,7),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.hg.clone().add(V(mix(-8,6,x),mix(8,9,x),mix(18,16,x))),P.hg.clone().add(V(0,6.5,0)),44],
  fn:(t)=>{ hgl.visible=true; sandAt(clamp((t-C(5,6))/(C(5,7)-C(5,6)))); hgl.rotation.y=t*0.15; },
  lab:[[C(5,6)+0.5,'PASCUA 2025','TREGUA DE 30 HORAS']]});
shot(C(5,7),C(5,9),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.sc.clone().add(V(mix(6,-6,x),mix(9,8,x),mix(20,22,x))),P.sc.clone().add(V(0,7.5,0)),44],
  fn:(t)=>{ scores.visible=true; const a=eout(lin(t,C(5,7),C(5,7)+1.6)), b=eout(lin(t,C(5,8),C(5,8)+1.6)); bUA.setN((a>=1?'≈':'')+fmt(Math.round(a*2935)),'VIOLACIONES RUSAS'); bRU.setN(fmt(Math.round(b*4900)),'VIOLACIONES UCRANIANAS'); },
  lab:[[C(5,7),'30 HORAS, MILES DE ACUSACIONES',null,{border:'#E4502E'}]]});
shot(C(5,9),C(5,11),'stu',{env:{tint:TINT.c5},cam:(x)=>[P.hg.clone().add(V(mix(6,-4,x),mix(10,8,x),mix(16,14,x))),P.hg.clone().add(V(0,7,0)),44],
  fn:(t)=>{ hgl.visible=true; sandAt(1); hgl.rotation.y=t*0.15; },
  lab:[[C(5,9)+0.3,'«TITULARES, NO CONFIANZA»','ZELENSKI']]});
shot(C(5,11),ST[6]-GAP,'stu',{env:{tint:TINT.c5},cam:(x)=>[P.camr.clone().add(V(mix(-6,4,x),mix(8,9,x),mix(18,16,x))),P.camr.clone().add(V(0,7,0)),44],
  fn:(t)=>{ camr.visible=true; const f=t-C(5,12)-0.4; flashL.material.color.setScalar(f>0&&f<0.25?14:1); les.visible=false; },
  lab:[[C(5,11),'LECCIÓN 3',null],[C(5,12),'SOLO SIRVE PARA LA FOTO',null],[C(5,13),'NO CAMBIA NADA','EN EL FRENTE',{border:'#E4502E'}]]});

/* --- 6 · COREA --- */
shot(ST[6]-GAP,C(6,4),'kmap',{cam:(x)=>[V(mix(-14,10,x),mix(40,32,x),mix(34,28,x)),V(0,0,mix(-2,-4,x)),40],
  fn:(t)=>{ dmzLine.visible=t>C(6,1)+0.5; dmzLine.geometry.setDrawRange(0,Math.floor(eout(lin(t,C(6,1)+0.5,C(6,1)+2))*dmzLine.geometry.index.count/3)*3); },
  lab:[[C(6,1),'27 JUL 1953','ARMISTICIO DE COREA'],[C(6,2),'NO ES UN TRATADO DE PAZ',null,{border:'#E4502E'}],[C(6,3),'SIGUEN EN GUERRA','TÉCNICAMENTE']]});
shot(C(6,4),C(6,7),'kor',{cam:(x)=>[V(mix(-120,-40,x),mix(40,30,x),mix(60,50,x)),V(mix(-60,0,x),0,0),46],
  lab:[[C(6,4),'+70 AÑOS EN PIE',null],[C(6,5),'¿POR QUÉ?',null,{size:150}]]});
shot(C(6,7),C(6,9),'kor',{cam:(x)=>[V(mix(-60,-20,x),mix(6,5,x),mix(14,12,x)),V(mix(-20,20,x),1,0),46],
  lab:[[C(6,7),'UNA LÍNEA CLARA','4 KM × 250 KM']]});
shot(C(6,9),C(6,11),'kor',{cam:(x)=>[V(mix(-16,10,x),mix(9,7,x),mix(16,14,x)),V(0,3,-6),44],
  lab:[[C(6,9),'VIGILANCIA NEUTRAL','SUIZA · SUECIA · POLONIA · CHECOSLOVAQUIA']]});
shot(C(6,11),C(6,13),'kor',{cam:(x)=>[V(mix(-80,-40,x),mix(12,10,x),mix(-34,-30,x)),V(mix(-90,-30,x),7,-16),44],
  lab:[[C(6,11),'FUERZA DETRÁS','TROPAS DISPUESTAS A RESPONDER']]});
shot(C(6,13),C(6,18),'kor',{cam:(x)=>[V(mix(-160,-60,x),mix(26,22,x),mix(40,36,x)),V(mix(-110,-20,x),0,0),46],
  fn:(t)=>{ flashK.forEach((f,i)=>f.update(t,t<C(6,15)&&Math.floor(t*3+i*1.9)%4===0,1)); },
  lab:[[C(6,13),'INCIDENTES GRAVES','DISPAROS · TÚNELES · PROVOCACIONES',{border:'#E4502E'}],[C(6,15),'PERO NO HAY GUERRA TOTAL',null],[C(6,17),'ROMPERLA SALE CARO',null]]});
shot(C(6,18),ST[7]-GAP,'kmap',{cam:(x)=>[V(mix(14,-8,x),mix(30,36,x),mix(26,30,x)),V(0,0,-3),40],
  fn:(t)=>{ dmzLine.visible=true; dmzLine.geometry.setDrawRange(0,Infinity); const k=eout(lin(t,C(6,19),C(6,19)+1.5)); kN.position.z=-k*1.6; kS.position.z=k*1.0; },
  lab:[[C(6,19),'UN PAÍS PARTIDO EN DOS',null,{border:'#E4502E'}],[C(6,21),'PARA LA GUERRA','AUNQUE NO LA RESUELVA']]});

/* --- 7 · CLAVES --- */
shot(ST[7]-GAP,C(7,9),'stu',{env:{tint:TINT.c7},cam:(x,t)=>{ const fk=[C(7,1),C(7,3),C(7,5),C(7,7)]; let i=-1; fk.forEach((f,j)=>{ if(t>=f-0.3) i=j; }); const tx=i<0?0:-21+i*14; const sm=i<0?0:clamp((t-fk[i]+0.3)/0.8);
    const prev=i<=0?0:-21+(i-1)*14; const cx=i<0?0:mix(i===0?0:prev,tx,ease(sm)); return [P.keys.clone().add(V(cx+mix(-2,2,x),i<0?16:13,i<0?52:26)),P.keys.clone().add(V(cx,i<0?8:9,0)),i<0?46:40]; },
  fn:(t)=>{ keys.visible=true; const fk=[C(7,1),C(7,3),C(7,5),C(7,7)]; KEY.forEach((k,i)=>{ const on=t>fk[i]; k.userData.ring.material.color.set(on?0x3d8bff:0x2a2450).multiplyScalar(on?2.4:1); k.userData.ic.rotation.y=t*0.5+i; k.userData.ic.position.y=8.4+Math.sin(t*1.4+i)*0.2+(on?0:-0.6); }); markOK.forEach(m=>m.visible=false); markNO.forEach(m=>m.visible=false); },
  lab:[[C(7,0)+0.5,'4 CLAVES',null,{size:150}],[C(7,1),'1 · LA FIRMAN QUIENES MANDAN',null],[C(7,3),'2 · UNA LÍNEA CLARA','QUE SE VEA EN UN MAPA'],[C(7,5),'3 · OBSERVADORES','QUE PUEDAN ENTRAR'],[C(7,7),'4 · UN COSTE REAL','PARA QUIEN LA ROMPA']]});
shot(C(7,9),C(7,12),'stu',{env:{tint:TINT.c7},cam:(x)=>[P.keys.clone().add(V(mix(-10,10,x),mix(18,16,x),mix(48,44,x))),P.keys.clone().add(V(0,9,0)),46],
  fn:(t)=>{ keys.visible=true; KEY.forEach((k,i)=>{ k.userData.ic.rotation.y=t*0.5+i; k.userData.ring.material.color.set(0x3d8bff).multiplyScalar(2.4); });
    const st=[C(7,9)+0.8,C(7,10)+0.6,C(7,9)+3.0,C(7,10)+3.4]; const ok=[true,false,true,false];
    for(let i=0;i<4;i++){ const on=t>st[i]; markOK[i].visible=on&&ok[i]; markNO[i].visible=on&&!ok[i]; const s=eout(lin(t,st[i],st[i]+0.3)); markOK[i].scale.setScalar(0.55*s); markNO[i].scale.setScalar(0.42*s); markOK[i].rotation.y=markNO[i].rotation.y=Math.sin(t)*0.2; } },
  lab:[[C(7,9),'TREGUA 2026','FIRMA DE QUIEN MANDA + VIGILANCIA'],[C(7,10),'48 H · SIN LÍNEA · SIN COSTE',null,{border:'#E4502E'}],[C(7,11),'PAZ: SIN AVANCES','PUTIN ENDURECE SUS EXIGENCIAS',{border:'#E4502E'}]]});
shot(C(7,12),C(7,15),'stu',{env:{tint:TINT.c7},cam:(x)=>[P.cal.clone().add(V(mix(10,-10,x),mix(8,7,x),mix(19,20,x))),P.cal.clone().add(V(mix(4,-2,x),3.6,0)),44],
  fn:(t)=>{ cals.visible=true; CAL.forEach((c,i)=>{ c.position.y=3.6+(i>0?Math.sin(t*2+i)*0.25:0); c.visible=true; c.rotation.y=(1-i)*0.18; }); },
  lab:[[C(7,12),'PRÓXIMAS TREGUAS','NOCHEVIEJA · NAVIDAD ORTODOXA'],[C(7,13),'¿PRIMER PASO?',null],[C(7,14),'¿O UNA MÁS EN LA LISTA?',null,{border:'#E4502E'}]]});
shot(C(7,15),END+1,'front',{cam:(x)=>[V(mix(-6,6,x),mix(10,11,x),mix(18,15,x)),V(0,9.5,-2),46],
  fn:(t)=>{ clk.visible=true; clk.position.set(0,9.5,-2); setClock(30*3600-(t-C(7,15))*3); },
  lab:[[C(7,15),'¿PAZ O SOLO UNA FOTO?','DÉJALO EN LOS COMENTARIOS']]});

/* idle animation for the 1914 set */
function TR_idle(t,day=false){ DE.forEach((s,i)=>{ s.position.set(-20+i*4.6+rnd(i)*1.5,-1.0,-14.6+rnd(i+3)*0.5); s.rotation.y=0; pose(s,0,0); }); GB.forEach((s,i)=>{ s.position.set(-19+i*4.6+rnd(i+9)*1.5,-1.0,14.6-rnd(i+5)*0.5); s.rotation.y=Math.PI; pose(s,0,0); });
  if(day) CANDLE.forEach((c,i)=>c.userData.f.update(t+i,true,1)); NOTES.forEach(s=>s.visible=false); muzzle.forEach(f=>f.update(t,false,0)); }
const C30M=[PM(0xe9e5dc,{r:0.6}),PM(0x9fd8b0,{r:0.5,emissive:0x2ee07a,ei:0.35})];
