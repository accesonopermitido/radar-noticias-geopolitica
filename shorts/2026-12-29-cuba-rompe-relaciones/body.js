/* ================= Cuba rompe relaciones con EE. UU. (embajada del Malecón, MINREX, puerto, aeropuerto, ONU) ================= */
renderer.localClippingEnabled=true;
scene.fog=new THREE.Fog(0xe8a070,160,1100);
cam.far=2600; cam.updateProjectionMatrix(); sunDisc.material.color.set(0xffe0b0).multiplyScalar(1.1); sunDisc.scale.setScalar(0.55);
oceanMat.clearcoat=0.3; oceanMat.roughness=0.25; oceanMat.color.set(0x1a5a78);
const canvasTex=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
const texPlane=(tex,w,h,emi=false,o={})=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),emi?new THREE.MeshBasicMaterial(Object.assign({map:tex,toneMapped:true},o)):new THREE.MeshStandardMaterial(Object.assign({map:tex,roughness:0.85},o)));
const darkM=PM(0x1c1e22,{r:0.45,m:0.2}), steelM=PM(0x8a9096,{r:0.35,m:0.85}), concM=PM(0xb8b2a6,{r:0.9,noise:301,rep:6,bump:0.5}), glassD=new THREE.MeshPhysicalMaterial({color:0x1a2430,roughness:0.12,clearcoat:0.6,envMapIntensity:0.6});
const link=(a,b,r,m)=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),10),m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()); return c; };
function person(col=0x2a2f38,h=1,{sit=false,skin=0x8a6a52}={}){ const g=new THREE.Group(); const m=PM(col,{r:0.7}); const sk=PM(skin,{r:0.6}); const legM=PM(0x22242a,{r:0.7});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.3,0.7,6,12),m); body.position.y=sit?0.95:1.3; g.add(body);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.09,0.14,10),sk); neck.position.y=(sit?0.95:1.3)+0.66; g.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.2,18,14),sk); head.position.y=(sit?0.95:1.3)+0.9; g.add(head);
  for(const s of [-1,1]){ if(sit){ const th=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.38,4,8),legM); th.rotation.x=Math.PI/2; th.position.set(s*0.15,0.5,0.25); g.add(th); const sh=new THREE.Mesh(new THREE.CapsuleGeometry(0.11,0.36,4,8),legM); sh.position.set(s*0.15,0.25,0.5); g.add(sh); }
    else { const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.62,4,8),legM); leg.position.set(s*0.14,0.43,0); g.add(leg); const shoe=rbox(0.16,0.1,0.3,0.04,PM(0x141414,{r:0.4})); shoe.position.set(s*0.14,0.05,0.05); g.add(shoe); }
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.085,0.6,4,8),m); arm.position.set(s*0.4,(sit?0.95:1.3)+0.02,0); arm.rotation.z=s*0.1; g.add(arm); }
  g.scale.setScalar(h); return shadowAll(g); }
function flagTex2(kind){ return canvasTex(300,200,(g)=>{
  if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#e0dcd2':'#a82030'; g.fillRect(0,i*200/13,300,200/13+1); } g.fillStyle='#3a3a68'; g.fillRect(0,0,120,108); g.fillStyle='#e0dcd2'; for(let r=0;r<9;r++) for(let c=0;c<(r%2?5:6);c++){ g.beginPath(); g.arc(10+c*20+(r%2?10:0),8+r*11.5,3,0,7); g.fill(); } }
  if(kind==='cu'){ for(let i=0;i<5;i++){ g.fillStyle=i%2?'#e0dcd2':'#0a2c8a'; g.fillRect(0,i*40,300,40); } g.fillStyle='#c8142b'; g.beginPath(); g.moveTo(0,0); g.lineTo(170,100); g.lineTo(0,200); g.closePath(); g.fill();
    g.fillStyle='#e0dcd2'; g.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, r=k%2?11:28; g.lineTo(58+Math.cos(a)*r,100+Math.sin(a)*r); } g.closePath(); g.fill(); }
  if(kind==='un'){ g.fillStyle='#3a7ec0'; g.fillRect(0,0,300,200); g.strokeStyle='#e0dcd2'; g.lineWidth=5; g.beginPath(); g.arc(150,100,46,0,7); g.stroke(); g.beginPath(); g.arc(150,100,24,0,7); g.stroke(); g.beginPath(); g.moveTo(104,100); g.lineTo(196,100); g.moveTo(150,54); g.lineTo(150,146); g.stroke(); } }); }
/* flag on a pole with a truck (finial) and halyard; flag hangs from the pole, top edge at `top` */
function poleFlag(kind,h=9,fw=3.3){ const g=new THREE.Group(); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.11,h,12),PM(0xb0b5ba,{r:0.3,m:0.9})); pole.position.y=h/2; g.add(pole);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(0.16,14,10),PM(0xc8a850,{r:0.3,m:0.9})); ball.position.y=h+0.14; g.add(ball);
  const base=rbox(0.7,0.3,0.7,0.06,concM); base.position.y=0.15; g.add(base);
  const fh=fw*2/3; const geo=new THREE.PlaneGeometry(fw,fh,24,8); geo.translate(fw/2+0.1,-fh/2,0); const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:flagTex2(kind),side:THREE.DoubleSide,roughness:0.7})); f.position.set(0,h-0.15,0); g.add(f);
  g.userData={f,base:geo.attributes.position.array.slice(),h,fh,fw}; return shadowAll(g); }
function wave(pf,t,amp=1){ const a=pf.userData.f.geometry.attributes.position.array, b=pf.userData.base, fw=pf.userData.fw; for(let i=0;i<a.length;i+=3){ const x=b[i]-0.1; a[i+2]=Math.sin(x*1.9-t*4)*0.16*amp*x/fw*fw/3.3; } pf.userData.f.geometry.attributes.position.needsUpdate=true; pf.userData.f.geometry.computeVertexNormals(); }
function palm(i){ const g=new THREE.Group(); const trunk=[]; for(let k=0;k<=8;k++){ const y=k/8*9; trunk.push(V(Math.sin(k*0.4+i)*0.25*k/8,y,0)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trunk),24,0.3,10),PM(0x7a6450,{r:0.95,noise:118,rep:3,bump:0.8})));
  const top=trunk[8]; for(let k=0;k<9;k++){ const fr=rbox(4.0,0.06,0.8,0.03,PM(0x3f6e2e,{r:0.7})); fr.geometry.translate(1.9,0,0); fr.rotation.set(0,k/9*Math.PI*2+rnd(i)*0.5,-0.4-rnd(k+i)*0.3); fr.position.copy(top); g.add(fr); } return shadowAll(g); }
function building(w,d,fl,col,seed,flH=3.2){ const g=new THREE.Group(); const H=fl*flH; const tex=windowsTex({cols:Math.max(2,Math.round(w/3)),rows:fl,lit:0.25,seed,frame:'#cfc6b6',glass:'#2e3640',light:'#e8c07a'}); tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  const m=PM(col,{r:0.85,noise:90+seed%5,rep:2}); m.map=tex; const b=rbox(w,H,d,0.2,m); b.position.y=H/2; g.add(b); const roof=rbox(w+0.3,0.4,d+0.3,0.1,PM(0x9a9080,{r:0.85})); roof.position.y=H+0.2; g.add(roof);
  if(rnd(seed)<0.6){ const tank=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,1.6,14),PM(0x8a8e92,{r:0.6,m:0.3})); tank.position.set(w*0.25,H+0.4+0.8,0); g.add(tank); }
  return shadowAll(g); }
const signTex=(lines,{w=1024,h=256,bg='#1d2a3a',fg='#e6e2d6',font='800 110px "Barlow Condensed"'}={})=>canvasTex(w,h,(g)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle'; const L=[].concat(lines); L.forEach((s,i)=>{ g.font=i?font.replace(/\d+px/,Math.round(parseInt(font.match(/(\d+)px/)[1])*0.55)+'px'):font; g.fillText(s,w/2,h*(L.length===1?0.5:(i?0.74:0.36))); }); });

/* ---------------------------------------------------------------- A) EMBASSY OF THE U.S. ON THE MALECÓN */
const EMB=V(0,0,0); const embG=new THREE.Group(); embG.position.copy(EMB); scene.add(embG);
const EM={};
{ const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,180),PM(0x8a8478,{r:0.95,noise:311,rep:40,bump:0.4})); ground.rotation.x=-Math.PI/2; ground.position.set(0,0,-40); ground.receiveShadow=true; embG.add(ground);
  // Malecón: road (z 26..44), sidewalk, seawall, sea
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(700,18),PM(0x3a3a3c,{r:0.85,noise:200,rep:40,bump:0.3})); rd.rotation.x=-Math.PI/2; rd.position.set(0,0.03,35); rd.receiveShadow=true; embG.add(rd);
  for(let i=0;i<60;i++){ const ln=new THREE.Mesh(new THREE.PlaneGeometry(4,0.22),PM(0xd0ccc0,{r:0.7})); ln.rotation.x=-Math.PI/2; ln.position.set(-350+i*12,0.05,35); embG.add(ln); }
  const sw=rbox(700,0.3,6,0.05,PM(0xa8a090,{r:0.85,noise:201,rep:40,bump:0.4})); sw.position.set(0,0.15,47); embG.add(sw);
  const wall=rbox(700,1.1,1.2,0.1,PM(0xb8b0a0,{r:0.9,noise:202,rep:50,bump:0.7})); wall.position.set(0,0.55+0.3,50.6); embG.add(wall);
  const sw2=rbox(700,0.3,5,0.05,PM(0x9a9284,{r:0.85,noise:203,rep:40})); sw2.position.set(0,0.15,23.5); embG.add(sw2);
  for(let i=0;i<14;i++){ const l=new THREE.Group(); l.add(cyl(0.08,0.12,7,PM(0x2a2c30,{r:0.4,m:0.7}),0,3.5+0.3,0)); const arm=rbox(1.6,0.08,0.08,0.03,PM(0x2a2c30,{r:0.4,m:0.7})); arm.position.set(0,7.2,-0.7); arm.rotation.y=Math.PI/2; l.add(arm);
    const lamp=rbox(0.5,0.16,0.28,0.06,PM(0x2a2c30,{r:0.4,m:0.7})); lamp.position.set(0,7.12,-1.45); l.add(lamp); const bulb=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.2),glowM(0xffd9a0,1.2)); bulb.rotation.x=Math.PI/2; bulb.position.set(0,7.035,-1.45); l.add(bulb); l.userData.bulb=bulb;
    l.position.set(-200+i*30,0,48); embG.add(shadowAll(l)); }
  // the embassy: 1953 modernist slab, recessed ground floor on pilotis, 6 upper floors with concrete fins
  const B={x:0,z:-12,w:46,d:18,g:4.6,fl:6,fh:3.5}; EM.B=B; const top=B.g+B.fl*B.fh;
  const white=PM(0xd6d2c8,{r:0.75,noise:321,rep:4,bump:0.3}), grey=PM(0x9a968c,{r:0.8});
  const slab=rbox(B.w,B.fl*B.fh,B.d,0.15,white); slab.position.set(B.x,B.g+B.fl*B.fh/2,B.z); embG.add(slab);
  const core=rbox(B.w-6,B.g,B.d-5,0.1,glassD); core.position.set(B.x,B.g/2,B.z-0.5); embG.add(core);
  for(let i=0;i<8;i++) for(const zz of [B.z+B.d/2-1.2,B.z-B.d/2+1.2]){ embG.add(cyl(0.45,0.45,B.g,grey,B.x-B.w/2+2.5+i*(B.w-5)/7,B.g/2,zz,16)); }
  for(const sd of [1,-1]){ const wb=MD.windowBand(B.w-1.2,B.fl*B.fh-0.8,{cols:22,rows:B.fl,lit:0.12,seed:sd>0?11:12,frame:'#c9c4b8',warm:'#f0c890',k:0.6,round:0.02}); wb.position.set(B.x,B.g+B.fl*B.fh/2,B.z+sd*(B.d/2+0.012)); if(sd<0) wb.rotation.y=Math.PI; embG.add(wb); }
  for(let i=0;i<=22;i++){ const fin=rbox(0.28,B.fl*B.fh-0.2,0.6,0.05,white); fin.position.set(B.x-B.w/2+0.6+i*(B.w-1.2)/22,B.g+B.fl*B.fh/2,B.z+B.d/2+0.3); embG.add(fin); }
  for(let f=0;f<=B.fl;f++){ const band=rbox(B.w+0.3,0.3,0.7,0.05,white); band.position.set(B.x,B.g+f*B.fh,B.z+B.d/2+0.35); embG.add(band); }
  embG.add(rbox(B.w+0.6,0.6,B.d+0.6,0.1,grey).translateX(B.x).translateY(top+0.3).translateZ(B.z));
  for(const [x,z,w,h,d] of [[-10,-14,6,2.2,4],[8,-10,4,1.6,3],[16,-15,3,2.8,3]]){ const u=rbox(w,h,d,0.1,PM(0x8a8e92,{r:0.6,m:0.3})); u.position.set(x,top+0.6+h/2,z); embG.add(u); }
  // seal-free sign over the entrance
  const sgn=texPlane(signTex('EMBAJADA DE LOS ESTADOS UNIDOS',{w:1600,h:160,bg:'#d6d2c8',fg:'#2a2c30',font:'700 96px "Barlow Condensed"'}),14,1.4); sgn.position.set(B.x,B.g-0.9,B.z+B.d/2-2.49+0.012); embG.add(sgn);
  embG.add(rbox(16,0.25,3.2,0.05,grey).translateX(B.x).translateY(B.g-0.15).translateZ(B.z+B.d/2-1.2));
  // entrance doors (glass, on the recessed core) and consular window
  EM.doors=[]; for(const s of [-1,1]){ const d=rbox(1.4,2.6,0.08,0.03,glassD); d.position.set(B.x+s*0.72,1.3+0.15,B.z+B.d/2-2.5+0.05); embG.add(d); EM.doors.push(d); const fr=rbox(0.08,2.7,0.12,0.02,darkM); fr.position.set(B.x+s*1.45,1.35+0.15,B.z+B.d/2-2.5+0.05); embG.add(fr); }
  const consT=signTex(['SERVICIOS CONSULARES','SUSPENDIDOS · CONSULAR SERVICES SUSPENDED'],{w:1024,h:300,bg:'#e4e0d6',fg:'#8a1c1c',font:'800 96px "Barlow Condensed"'});
  const cons=texPlane(consT,2.3,0.68); cons.position.set(B.x,1.85,B.z+B.d/2-2.5+0.1); embG.add(cons); EM.cons=cons;
  // front plaza, flagpole, perimeter fence with a sliding gate, guard booth
  const plaza=new THREE.Mesh(new THREE.PlaneGeometry(B.w+20,20),PM(0xc8c0b0,{r:0.85,noise:331,rep:12,bump:0.3})); plaza.rotation.x=-Math.PI/2; plaza.position.set(0,0.02,8); plaza.receiveShadow=true; embG.add(plaza);
  const uf=poleFlag('us',14,3.6); uf.position.set(-12,0,8); embG.add(uf); EM.flag=uf;
  const fenceZ=19, gateX=10, gateW=9; EM.gateX=gateX; EM.gateW=gateW; EM.fenceZ=fenceZ;
  const fenceM=PM(0x2a2c2e,{r:0.45,m:0.6});
  const bars=(x0,x1)=>{ const n=Math.round((x1-x0)/0.22); const im=new THREE.InstancedMesh(new THREE.BoxGeometry(0.05,2.4,0.05),fenceM,n); const Mx=new THREE.Matrix4(); for(let i=0;i<n;i++){ Mx.makeTranslation(x0+i*(x1-x0)/(n-1),0.5+1.2,fenceZ); im.setMatrixAt(i,Mx); } im.castShadow=true; embG.add(im);
    embG.add(rbox(x1-x0,0.08,0.08,0.02,fenceM).translateX((x0+x1)/2).translateY(2.85).translateZ(fenceZ)); embG.add(rbox(x1-x0,0.5,0.4,0.05,concM).translateX((x0+x1)/2).translateY(0.25).translateZ(fenceZ)); };
  bars(-70,gateX-gateW/2-0.4); bars(gateX+gateW/2+0.4,70);
  for(const x of [gateX-gateW/2-0.2,gateX+gateW/2+0.2]) embG.add(rbox(0.5,3.2,0.5,0.06,concM).translateX(x).translateY(1.6).translateZ(fenceZ));
  // sliding gate leaf (runs on a rail; open = slid behind the west fence)
  const gate=new THREE.Group(); const gb=new THREE.InstancedMesh(new THREE.BoxGeometry(0.06,2.5,0.06),fenceM,40); { const Mx=new THREE.Matrix4(); for(let i=0;i<40;i++){ Mx.makeTranslation(-gateW/2+0.1+i*(gateW-0.2)/39,1.25+0.12,0); gb.setMatrixAt(i,Mx); } } gate.add(gb);
  for(const y of [0.2,2.55]) gate.add(rbox(gateW,0.12,0.1,0.03,fenceM).translateY(y));
  for(const x of [-gateW/2+0.6,gateW/2-0.6]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.06,14),steelM); w.rotation.x=Math.PI/2; w.position.set(x,0.1,0); gate.add(w); }
  embG.add(rbox(gateW*2+2,0.04,0.12,0.01,steelM).translateX(gateX-gateW/2).translateY(0.02).translateZ(fenceZ-0.35));
  gate.position.set(gateX,0,fenceZ-0.35); embG.add(shadowAll(gate)); EM.gate=gate;
  const booth=new THREE.Group(); booth.add(rbox(2.4,2.6,2.4,0.1,white).translateY(1.3)); booth.add(rbox(2.8,0.2,2.8,0.05,grey).translateY(2.7)); const bw=rbox(2.0,0.9,0.04,0.02,glassD); bw.position.set(0,1.7,1.2+0.02); booth.add(bw); booth.position.set(gateX+gateW/2+3,0,fenceZ-2); embG.add(shadowAll(booth));
  // driveway from the gate to the Malecón
  const dw=new THREE.Mesh(new THREE.PlaneGeometry(gateW,8),PM(0x4a4a4c,{r:0.85})); dw.rotation.x=-Math.PI/2; dw.position.set(gateX,0.025,fenceZ+3.5); embG.add(dw);
  // palms, Vedado buildings behind, Tribuna Antiimperialista (steel arches) to the west, Monte de las Banderas to the east
  for(let i=0;i<10;i++){ const p=palm(i); p.position.set(-60+i*13+(i>=5?14:0),0,21.5); embG.add(p); }
  const bc=[0xc8b8a0,0xd0c8b8,0xb8a890,0xd8c8a8,0xa8b0b0];
  for(let i=0;i<16;i++){ const b=building(14+rnd(i)*10,14,4+Math.floor(rnd(i+3)*9),bc[i%5],i); b.position.set(-180+i*24,0,-60-rnd(i+9)*30); embG.add(b); }
  { const tg=new THREE.Group(); const st=rbox(26,1.0,12,0.1,concM); st.position.y=0.5; tg.add(st);
    for(let k=0;k<5;k++){ const pts=[]; const span=22-k*2.2, H=13-k*1.4; for(let i=0;i<=24;i++){ const u=i/24; pts.push(V(mix(-span/2,span/2,u),1+H*(1-(2*u-1)**2),0)); } const a=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,0.35,10),steelM); a.position.z=-4+k*2; tg.add(a); }
    const jm=rbox(1.2,3.6,1.2,0.1,PM(0x7a7e82,{r:0.5,m:0.6})); jm.position.set(0,1+1.8,4); tg.add(jm); tg.position.set(-48,0,5); embG.add(shadowAll(tg)); }
  EM.cflags=[]; for(let r=0;r<2;r++) for(let i=0;i<9;i++){ const f=poleFlag('cu',16+r*2,3.2); f.position.set(30+i*4.2+r*2,0,4-r*6); embG.add(f); EM.cflags.push(f); }
  // traffic: modern cars on the Malecón (2026) / classic cars (1961); SUVs of the departing diplomats
  EM.traffic=[]; const ccol=[0x7a8a9a,0xb83a3a,0x2a4a6a,0xd8d4c8,0x4a6a3a,0x5a5a5e];
  for(let i=0;i<8;i++){ const c=i%3===0?MD.classicCar({color:[0x2f6f9a,0xb83a3a,0x3a8a5a,0xd8a840][i%4]}):MD.suv({color:ccol[i%6],plate:'P 0'+(100+i*37)}); c.userData.lane=i%2; c.userData.x0=-180+i*48; c.userData.v=(i%2?-1:1)*(8+rnd(i)*3); embG.add(c); EM.traffic.push(c); }
  EM.old=[]; for(let i=0;i<8;i++){ const c=MD.classicCar({color:[0x2f6f9a,0xb83a3a,0x3a8a5a,0xd8a840,0x1a1a1a,0x6a3a5a][i%6],roof:[0xcfc8b8,0x1a1a1a][i%2]}); c.userData.lane=i%2; c.userData.x0=-170+i*46; c.userData.v=(i%2?-1:1)*(7+rnd(i+5)*3); embG.add(c); EM.old.push(c); }
  EM.suvs=[0,1,2].map(i=>{ const s=MD.suv({color:0x0c0d0f,plate:'CD 10'+(i+1)}); embG.add(s); return s; });
  // people: 1961 queue at the gate (visa applicants), 2015 crowd at the flag raising, three marines at the pole
  EM.queue=[]; for(let i=0;i<26;i++){ const p=person([0xd8d0c0,0x3a4a5a,0x8a6a4a,0xc8b8a0,0x5a3a2a][i%5],0.95,{skin:[0x8a6a52,0xa07a5a,0x6a4a3a][i%3]}); p.position.set(gateX+gateW/2+2+i*1.1+rnd(i)*0.3,0,fenceZ+2.2+rnd(i+4)*0.6); p.rotation.y=-Math.PI/2; embG.add(p); EM.queue.push(p); }
  EM.crowd=[]; for(let i=0;i<34;i++){ const p=person([0xe0dcd2,0x3a5a8a,0xc84a3a,0x2a2a2a,0xd8c8a0][i%5],0.95,{skin:[0x8a6a52,0xa07a5a,0x6a4a3a][i%3]}); p.position.set(-24+(i%12)*1.4+rnd(i)*0.4,0.02,3+Math.floor(i/12)*1.5+rnd(i+2)*0.4); p.rotation.y=Math.atan2(-12-p.position.x,8-p.position.z); embG.add(p); EM.crowd.push(p); }
  EM.marines=[0,1,2].map(i=>{ const p=person(0x1c2230,1.0,{skin:[0x8a6a52,0x6a4a3a,0xa07a5a][i]}); const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.21,0.12,16),PM(0xe8e6e0,{r:0.5})); cap.position.y=2.33; p.add(cap); p.position.set(-12.9+i*0.0,0.02,9.2+i*0.9); p.rotation.y=-Math.PI/2; embG.add(p); return p; });
}
const ocean2=ocean; // the shared animated ocean is moved under the active set

/* ---------------------------------------------------------------- B) MINREX press room (Havana) */
const MIN=V(-3000,0,-3000); const minG=new THREE.Group(); minG.position.copy(MIN); scene.add(minG);
{ const W=16,D=14,H=5.2; const wallM=PM(0x2a4a7a,{r:0.8,noise:341,rep:3,bump:0.2}), floorM=PM(0x6a5a4a,{r:0.6,noise:342,rep:6,bump:0.3}), ceilM=PM(0xd8d4cc,{r:0.9});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),floorM); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; minG.add(fl);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),wallM); back.position.set(0,H/2,-D/2); back.receiveShadow=true; minG.add(back);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(D,H),PM(0xd8d0c0,{r:0.85})); sw.rotation.y=-s*Math.PI/2; sw.position.set(s*W/2,H/2,0); sw.receiveShadow=true; minG.add(sw); }
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,D),ceilM); ce.rotation.x=Math.PI/2; ce.position.y=H; minG.add(ce);
  for(let i=0;i<3;i++) for(let k=0;k<2;k++){ const pn=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),glowM(0xfff4e0,1.1)); pn.rotation.x=Math.PI/2; pn.position.set(-4+i*4,H-0.01,-3+k*4); minG.add(pn); }
  const bd=texPlane(signTex(['MINISTERIO DE RELACIONES EXTERIORES','REPÚBLICA DE CUBA'],{w:1600,h:300,bg:'#2a4a7a',fg:'#e2ddd0',font:'700 92px "Barlow Condensed"'}),9,1.7); bd.position.set(0,3.9,-D/2+0.012); minG.add(bd);
  const seal=canvasTex(256,256,(g)=>{ g.fillStyle='#c8a850'; g.beginPath(); g.arc(128,128,124,0,7); g.fill(); g.fillStyle='#0a2c8a'; g.beginPath(); g.arc(128,128,104,0,7); g.fill(); g.fillStyle='#e2ddd0'; g.font='800 40px "Barlow Condensed"'; g.textAlign='center'; g.fillText('MINREX',128,140); });
  const lec=MD.lectern({wood:0x4a3020,seal}); lec.position.set(0,0,-4.2); lec.rotation.y=-Math.PI/2; minG.add(lec);
  const sp=person(0x1e222a,1.0); sp.position.set(0,0,-5.0); minG.add(sp);
  for(const x of [-2.4,2.4]){ const f=poleFlag('cu',3.3,1.4); f.position.set(x,0,-6.4); minG.add(f); f.userData.f.rotation.y=x<0?0.3:-0.3; }
  // journalists on chairs (each chair: seat, back, four legs on the floor), TV cameras on tripods
  const chairM=PM(0x2a2c30,{r:0.5,m:0.3}), seatM=PM(0x3a4a6a,{r:0.7});
  for(let r=0;r<3;r++) for(let i=0;i<6;i++){ const x=-5+i*2, z=0.5+r*1.9; const ch=new THREE.Group(); ch.add(rbox(0.5,0.08,0.5,0.03,seatM).translateY(0.46)); ch.add(rbox(0.5,0.5,0.06,0.03,seatM).translateY(0.74).translateZ(0.24));
    for(const [a,b] of [[-0.21,-0.21],[0.21,-0.21],[-0.21,0.21],[0.21,0.21]]) ch.add(cyl(0.018,0.018,0.42,chairM,a,0.21,b,6)); ch.position.set(x,0,z); minG.add(shadowAll(ch));
    if(rnd(r*7+i)<0.8){ const p=person([0x3a4a5a,0xd8d0c0,0x5a3a2a,0x2a2a2a][(r+i)%4],0.95,{sit:true,skin:[0x8a6a52,0xa07a5a,0x6a4a3a][i%3]}); p.position.set(x,0.08,z-0.1); p.rotation.y=Math.PI; minG.add(p); } }
  for(const x of [-6,6]){ const tg=new THREE.Group(); const head=V(0,1.55,0); for(let k=0;k<3;k++){ const a=k/3*Math.PI*2; tg.add(link(head,V(Math.cos(a)*0.55,0,Math.sin(a)*0.55),0.02,chairM)); }
    tg.add(rbox(0.5,0.32,0.26,0.05,PM(0x1a1a1c,{r:0.4})).translateY(1.55+0.16+0.02)); const lens=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.1,0.32,18),PM(0x101010,{r:0.3})); lens.rotation.x=Math.PI/2; lens.position.set(0,1.75,-0.28); tg.add(lens);
    const rec=new THREE.Mesh(new THREE.SphereGeometry(0.015,8,6),glowM(0xff2010,1.2)); rec.position.set(0.18,1.85,-0.13); tg.add(rec); tg.position.set(x,0,4.8); tg.lookAt(MIN.clone().add(V(0,1.5,-4))); tg.rotation.x=0; tg.rotation.z=0; minG.add(shadowAll(tg)); }
  // phone on a side desk (for the Trump line): desk, papers, phone with the quote on screen
  const desk=new THREE.Group(); desk.add(rbox(2.2,0.06,1.0,0.02,PM(0x5a3a24,{r:0.45,cc:0.4})).translateY(0.76)); for(const [a,b] of [[-1.0,-0.42],[1.0,-0.42],[-1.0,0.42],[1.0,0.42]]) desk.add(rbox(0.06,0.73,0.06,0.02,darkM).translateX(a).translateY(0.365).translateZ(b));
  for(let k=0;k<3;k++){ const pp=texPlane(canvasTex(200,260,(g)=>{ g.fillStyle='#d8d2c4'; g.fillRect(0,0,200,260); for(let j=0;j<9;j++){ g.fillStyle='#8a8a8a'; g.fillRect(16,20+j*24,120+rnd(j+k)*50,7); } }),0.3,0.4); pp.rotation.x=-Math.PI/2; pp.rotation.z=rnd(k+50)-0.5; pp.position.set(-0.6+k*0.25,0.791+k*0.002,0.1); desk.add(pp); }
  desk.position.set(6.4,0,-3.5); minG.add(shadowAll(desk)); MIN.desk=desk;
}
const PH=new THREE.Group(); { const fr=MD.rb(0.165,0.012,0.335,0.014,PM(0x1b1d20,{r:0.3,m:0.8,cc:1}),0,0.006,0,4); PH.add(fr);
  const scr=canvasTex(512,1040,(g,w,h)=>{ g.fillStyle='#0e1420'; g.fillRect(0,0,w,h); g.fillStyle='#1c2638'; g.fillRect(0,0,w,150); g.fillStyle='#e6e2d6'; g.font='700 44px "Barlow Condensed"'; g.fillText('ÚLTIMA HORA',40,95);
    g.fillStyle='#2a3a56'; g.beginPath(); g.roundRect(30,220,w-60,420,24); g.fill(); g.fillStyle='#e6e2d6'; g.font='800 70px "Barlow Condensed"'; ['TRUMP:','«PUEDE HABER','MÁS ATAQUES»'].forEach((t,i)=>g.fillText(t,60,325+i*92));
    g.fillStyle='#8a98b0'; g.font='500 30px "IBM Plex Mono"'; g.fillText('hace 2 min',60,612); for(let k=0;k<4;k++){ g.fillStyle='#1a2436'; g.beginPath(); g.roundRect(30,690+k*84,w-60,64,14); g.fill(); } });
  const sp=new THREE.Mesh(new THREE.PlaneGeometry(0.152,0.31),new THREE.MeshBasicMaterial({map:scr,toneMapped:true})); sp.rotation.x=-Math.PI/2; sp.position.y=0.0125; PH.add(sp); }
PH.rotation.y=0.25; PH.position.copy(MIN).add(V(6.4+0.35,0.79,-3.5+0.05)); scene.add(shadowAll(PH));

/* ---------------------------------------------------------------- C) Port of Havana, the morning after (shipyard hit, smoke) */
const PORT=V(0,0,-3000); const portG=new THREE.Group(); portG.position.copy(PORT); scene.add(portG);
const PT={};
{ const quay=rbox(420,2.2,70,0.2,PM(0x9a948a,{r:0.9,noise:351,rep:30,bump:0.6})); quay.position.set(0,1.1-1.2,-35); portG.add(quay);
  const edge=rbox(420,0.4,0.8,0.08,PM(0xc8a83a,{r:0.6})); edge.position.set(0,1.2,0.4-0.2); portG.add(edge);
  for(let i=0;i<20;i++){ const b=new THREE.Group(); b.add(cyl(0.3,0.36,0.6,PM(0x2a2c2e,{r:0.5,m:0.5}),0,0.3,0,14)); b.add(cyl(0.42,0.42,0.12,PM(0x2a2c2e,{r:0.5,m:0.5}),0,0.66,0,14)); b.position.set(-190+i*20,1.0,-1.2); portG.add(shadowAll(b)); }
  // warehouses (long sheds with pitched corrugated roofs); two are wrecked: blackened walls, caved roof
  PT.wh=[]; for(let i=0;i<5;i++){ const g=new THREE.Group(); const hit=i===1||i===2; const wallM=PM(hit?0x4a423c:0xc8c0b0,{r:0.9,noise:360+i,rep:3,bump:0.7}); const roofM=PM(hit?0x2a2624:0x8a8e92,{r:0.6,m:0.4,noise:370+i,rep:6,bump:0.6});
    const L=34,W=18,Hh=8; g.add(rbox(L,Hh,W,0.1,wallM).translateY(Hh/2));
    const sh=new THREE.Shape(); sh.moveTo(-W/2-0.4,0); sh.lineTo(0,3.2); sh.lineTo(W/2+0.4,0); sh.lineTo(W/2+0.4,0.25); sh.lineTo(0,3.45); sh.lineTo(-W/2-0.4,0.25); sh.closePath();
    if(!hit){ const rf=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:L+0.6,bevelEnabled:false}),roofM); rf.rotation.y=Math.PI/2; rf.position.set(-(L+0.6)/2,Hh,0); g.add(rf); }
    else { for(const s of [-1,1]){ const half=rbox(L*0.42,0.25,W*0.56,0.05,roofM); half.position.set(s*L*0.28,Hh-1.2-s*0.4,0.0); half.rotation.set(s*0.12,0,s*0.22); g.add(half); }
      for(let k=0;k<10;k++){ const d=rbox(1+rnd(k+i)*2,0.6+rnd(k)*0.8,1+rnd(k+3)*2,0.1,PM(0x2a2624,{r:0.9})); d.position.set((rnd(k*3+i)-0.5)*L*0.8,0.3+rnd(k)*0.3,(rnd(k*5+i)-0.5)*W*0.7); d.rotation.y=rnd(k)*3; g.add(d); } }
    for(let k=0;k<3;k++){ const door=rbox(5,5.5,0.12,0.05,PM(hit?0x1a1816:0x5a6a7a,{r:0.6,m:0.4})); door.position.set(-11+k*11,2.75,W/2+0.06); g.add(door); }
    g.position.set(-130+i*44,1.0,-26); portG.add(shadowAll(g)); PT.wh.push(g); }
  PT.smoke=[1,2].map((k,j)=>{ const s=Smoke({n:30,w:6,h:34,color:0x8e8a84,seed:80+j,drift:10}); s.position.copy(PORT).add(V(-130+k*44,6,-26)); scene.add(s); return s; });
  PT.fire=Fire({n:24,w:8,h:5,light:true,seed:90,heat:0.55}); PT.fire.position.copy(PORT).add(V(-130+44*2+4,1.2,-24)); scene.add(PT.fire);
  // gantry cranes on rails at the quay edge (legs stand on the quay)
  for(let i=0;i<2;i++){ const g=new THREE.Group(); const cM=PM(0xc8462a,{r:0.55,m:0.3}); for(const x of [-6,6]) for(const z of [-4,8]){ g.add(rbox(0.9,24,0.9,0.1,cM).translateX(x).translateY(12).translateZ(z)); g.add(rbox(1.6,0.8,1.6,0.1,darkM).translateX(x).translateY(0.4).translateZ(z)); }
    g.add(rbox(14,1.4,1.2,0.1,cM).translateY(24.7).translateZ(-4)); g.add(rbox(14,1.4,1.2,0.1,cM).translateY(24.7).translateZ(8)); g.add(rbox(3,2.2,44,0.2,cM).translateY(26.5).translateZ(14)); g.add(rbox(3.2,2.4,3.6,0.2,PM(0xe8e2d4,{r:0.6})).translateY(24.3).translateZ(2+i*6));
    g.position.set(40+i*40,1.0,-10); portG.add(shadowAll(g)); }
  // patrol boat moored at the quay (waterline at sea level)
  const s=MD.hullSpec({L:44,B:7,T:2.2,D:2.6,sheer:2,bowStart:0.7,flareStart:0.78,rake:1.2}); const boat=new THREE.Group(); boat.add(MD.hullMesh(s,{cols:[0x6e2622,0x17181a,0x6a7076]})); boat.add(MD.deckMesh(s,PM(0x4a4f54,{r:0.85}),{lift:0.002}));
  boat.add(rbox(8,3,5,0.3,PM(0x8a9096,{r:0.5,m:0.3})).translateX(4).translateY(s.dk(0.6)+1.5)); boat.add(rbox(5,2.2,4,0.3,PM(0x8a9096,{r:0.5,m:0.3})).translateX(4.5).translateY(s.dk(0.6)+3+1.1)); boat.add(cyl(0.12,0.16,6,steelM,4.5,s.dk(0.6)+5.2+3,0,10));
  boat.position.set(150,-0.3,6.2); portG.add(shadowAll(boat)); PT.boat=boat;
  // Havana skyline across the bay (Habana Vieja + Capitolio dome)
  for(let i=0;i<22;i++){ const b=building(12+rnd(i+40)*10,12,2+Math.floor(rnd(i+41)*4),[0xd0b890,0xc8a080,0xd8c8a8,0xb89a7a][i%4],i+40,3.6); b.position.set(-260+i*24,0,-200-rnd(i+44)*40); portG.add(b); }
  const cap=new THREE.Group(); cap.add(rbox(80,16,26,0.2,PM(0xd8ccb0,{r:0.85})).translateY(8)); cap.add(cyl(9,10,12,PM(0xd8ccb0,{r:0.85}),0,22,0,32)); const dome=new THREE.Mesh(new THREE.SphereGeometry(10,32,16,0,Math.PI*2,0,Math.PI/2),PM(0xc8c0a8,{r:0.6,m:0.2})); dome.scale.y=1.6; dome.position.y=28; cap.add(dome);
  cap.add(cyl(0.8,1.2,6,PM(0xc8c0a8,{r:0.6}),0,28+16+3,0)); cap.position.set(40,0,-290); portG.add(shadowAll(cap));
}

/* ---------------------------------------------------------------- D) José Martí International Airport, apron */
const AIR=V(3000,0,-3000); const airG=new THREE.Group(); airG.position.copy(AIR); scene.add(airG);
const AP={};
{ const ap=new THREE.Mesh(new THREE.PlaneGeometry(600,300),PM(0xa8a49c,{r:0.9,noise:381,rep:40,bump:0.3})); ap.rotation.x=-Math.PI/2; ap.receiveShadow=true; airG.add(ap);
  for(let i=0;i<30;i++){ const ln=new THREE.Mesh(new THREE.PlaneGeometry(0.3,3),PM(0xd8b83a,{r:0.6})); ln.rotation.x=-Math.PI/2; ln.position.set(0,0.02,30-i*5); airG.add(ln); }
  const ln2=new THREE.Mesh(new THREE.PlaneGeometry(200,0.3),PM(0xd8d4c8,{r:0.6})); ln2.rotation.x=-Math.PI/2; ln2.position.set(0,0.02,-42); airG.add(ln2);
  // terminal: long two-level building with a glass curtain wall and a deep canopy
  const T=new THREE.Group(); const tw=PM(0xd4d0c6,{r:0.8,noise:391,rep:4});
  T.add(rbox(160,14,30,0.2,tw).translateY(7)); const cw=MD.windowBand(156,9,{cols:52,rows:2,lit:0.35,seed:21,frame:'#bfc4c8',warm:'#f2d8a8',k:0.55,round:0.02}); cw.position.set(0,6.5,15+0.012); T.add(cw);
  T.add(rbox(164,0.8,8,0.1,tw).translateY(14.4).translateZ(17)); for(let i=0;i<12;i++) T.add(cyl(0.4,0.4,14,PM(0xbab6ac,{r:0.7}),-75+i*13.6,7,20.6,14));
  const nm=texPlane(signTex('AEROPUERTO INTERNACIONAL JOSÉ MARTÍ',{w:2048,h:160,bg:'#d4d0c6',fg:'#1f3a6a',font:'800 120px "Barlow Condensed"'}),48,3.75); nm.position.set(0,12.2,15+0.02); T.add(nm);
  T.position.set(0,0,-80); airG.add(shadowAll(T));
  // jet bridge: rotunda column on the apron, tunnel, wheeled bogie on the ground
  const JB=new THREE.Group(); const jM=PM(0xbfc2c4,{r:0.5,m:0.3}); JB.add(cyl(1.4,1.4,5.2,jM,0,2.6,0,20)); JB.add(rbox(3.2,3.0,3.2,0.2,jM).translateY(5.2+1.5)); const tun=rbox(22,2.8,2.8,0.2,jM); tun.position.set(0,6.2,12); tun.rotation.y=Math.PI/2; tun.rotation.z=0.06; JB.add(tun);
  JB.add(rbox(2.4,1.0,1.4,0.1,darkM).translateY(4.9).translateZ(18)); JB.add(link(V(0,4.4,18),V(0,0.5,18),0.22,steelM)); for(const s of [-1,1]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.4,18),PM(0x141414,{r:0.9})); w.rotation.z=Math.PI/2; w.position.set(s*0.9,0.5,18); JB.add(w); }
  JB.add(link(V(-0.9,0.5,18),V(0.9,0.5,18),0.08,steelM)); JB.position.set(-18,0,-63); airG.add(shadowAll(JB));
  const pl=MD.airliner({livery:0x1f4f8a,name:'CUBANA'}); pl.rotation.y=Math.PI/2; pl.position.set(-26,0,-26); airG.add(pl); AP.plane=pl;
  const pl2=MD.airliner({livery:0x8a1f2a,name:''}); pl2.rotation.y=Math.PI/2; pl2.position.set(40,0,-30); airG.add(pl2);
  // tug + baggage carts (wheels on the apron), ground crew, cones
  const tug=new THREE.Group(); tug.add(rbox(3.4,1.0,1.8,0.2,PM(0xd8b83a,{r:0.5})).translateY(0.85)); tug.add(rbox(1.2,1.0,1.6,0.15,glassD).translateX(-0.8).translateY(1.8)); for(const x of [-1.1,1.1]) for(const z of [-0.8,0.8]){ const w=MD.carWheel(0.35,0.3); w.position.set(x,0.35,z); if(z<0) w.rotation.y=Math.PI; tug.add(w); } tug.position.set(-4,0,-6); airG.add(shadowAll(tug));
  for(let i=0;i<3;i++){ const c=new THREE.Group(); c.add(rbox(2.6,0.15,1.5,0.05,steelM).translateY(0.55)); c.add(rbox(2.6,1.2,1.5,0.1,PM(0x6a7a8a,{r:0.6,m:0.3})).translateY(0.55+0.075+0.6)); for(const x of [-1.0,1.0]) for(const z of [-0.6,0.6]){ const w=MD.carWheel(0.22,0.14); w.position.set(x,0.22,z); if(z<0) w.rotation.y=Math.PI; c.add(w); } c.position.set(-0.5+i*3.4,0,-6); airG.add(shadowAll(c)); }
  for(let i=0;i<4;i++){ const p=person(i%2?0xe0782a:0x2a3a5a,1.0); p.position.set(-8+i*2.6,0,-2+rnd(i)*2); p.rotation.y=rnd(i)*3; airG.add(p); }
  for(let i=0;i<6;i++){ const cn=new THREE.Mesh(new THREE.ConeGeometry(0.22,0.7,16),PM(0xe0602a,{r:0.6})); cn.position.set(-30+i*3,0.35,-4); airG.add(cn); }
  // departures screen on a pole outside the terminal
  AP.board=texPlane(canvasTex(1024,640,(g,w,h)=>{ g.fillStyle='#0c121c'; g.fillRect(0,0,w,h); g.fillStyle='#e8c14a'; g.font='700 44px "IBM Plex Mono"'; g.fillText('LLEGADAS · ARRIVALS',30,70); const R=[['MIAMI','CANCELADO'],['TAMPA','CANCELADO'],['FORT LAUDERDALE','CANCELADO'],['CANCÚN','EN HORA'],['MADRID','EN HORA']];
    R.forEach((r,i)=>{ g.fillStyle='#d8dce0'; g.font='600 40px "IBM Plex Mono"'; g.fillText(r[0],30,160+i*95); g.fillStyle=r[1]==='CANCELADO'?'#e4502e':'#6ad48a'; g.fillText(r[1],660,160+i*95); }); }),5.6,3.5,true);
  AP.board.position.set(14,5.2,-48); airG.add(AP.board); airG.add(rbox(5.9,3.8,0.3,0.08,darkM).translateX(14).translateY(5.2).translateZ(-48.17)); airG.add(cyl(0.15,0.15,3.4,darkM,14,1.7,-48.3,10));
  for(let i=0;i<8;i++){ const lt=new THREE.Group(); lt.add(cyl(0.25,0.35,24,PM(0x8a9096,{r:0.4,m:0.6}),0,12,0,10)); lt.add(rbox(3,0.6,1.2,0.1,darkM).translateY(24.3)); const lp=new THREE.Mesh(new THREE.PlaneGeometry(2.6,0.9),glowM(0xfff0d0,1.0)); lp.rotation.x=Math.PI/2; lp.position.y=23.99; lt.add(lp); lt.position.set(-120+i*34,0,-50); airG.add(shadowAll(lt)); }
}

/* ---------------------------------------------------------------- E) UN Security Council chamber */
const ONU=V(3000,0,3000); const onuG=new THREE.Group(); onuG.position.copy(ONU); scene.add(onuG);
{ const W=40,D=34,H=11; const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0x5a6272,{r:0.9,noise:401,rep:10,bump:0.2})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; onuG.add(fl);
  const mural=texPlane(canvasTex(1600,900,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#3a5a8a'); gr.addColorStop(1,'#26385a'); g.fillStyle=gr; g.fillRect(0,0,w,h);
      for(let i=0;i<46;i++){ g.fillStyle=['#c8a860','#a8b8c8','#7a3a3a','#d8c8a0','#5a7a5a'][i%5]; g.globalAlpha=0.55; const x=rnd(i)*w, y=h*0.25+rnd(i+9)*h*0.6, s=30+rnd(i+3)*70; g.beginPath(); g.ellipse(x,y,s*0.35,s,rnd(i)*3,0,7); g.fill(); }
      g.globalAlpha=1; g.fillStyle='#d8b860'; g.beginPath(); g.moveTo(w/2,90); g.lineTo(w/2-160,330); g.lineTo(w/2+160,330); g.closePath(); g.fill(); }),18,10);
  mural.position.set(0,6.4,-D/2+0.012); onuG.add(mural); const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),PM(0x2a3a5a,{r:0.85})); back.position.set(0,H/2,-D/2); onuG.add(back);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(D,H),PM(0xc8b890,{r:0.8,noise:402,rep:4,bump:0.3})); sw.rotation.y=-s*Math.PI/2; sw.position.set(s*W/2,H/2,0); onuG.add(sw); }
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0xd8d0c0,{r:0.9})); ce.rotation.x=Math.PI/2; ce.position.y=H; onuG.add(ce);
  // horseshoe table: an annulus sector extruded upward (solid front panel), wood top with a lip
  const R1=9.2,R0=7.6, a0=-Math.PI*0.08, a1=Math.PI*1.08; const sh=new THREE.Shape(); sh.absarc(0,0,R1,a0,a1,false); sh.absarc(0,0,R0,a1,a0,true); sh.closePath();
  const tbl=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:0.72,bevelEnabled:false,curveSegments:64}),PM(0xe0dcd0,{r:0.7})); tbl.rotation.x=-Math.PI/2; tbl.position.set(0,0,2); onuG.add(tbl);
  const topM=PM(0x6a4a2a,{r:0.4,cc:0.5}); const tp=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:0.05,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.05,bevelSegments:2,curveSegments:64}),topM); tp.rotation.x=-Math.PI/2; tp.position.set(0,0.72+0.02,2); onuG.add(tp);
  const cM=PM(0x2a3a5a,{r:0.6}), legM=PM(0x2a2c30,{r:0.4,m:0.7});
  for(let i=0;i<15;i++){ const a=mix(a0+0.12,a1-0.12,i/14); const x=Math.cos(a)*(R1+0.8), z=2-Math.sin(a)*(R1+0.8); const ch=new THREE.Group();
    ch.add(rbox(0.6,0.12,0.6,0.05,cM).translateY(0.5)); ch.add(rbox(0.6,0.8,0.1,0.05,cM).translateY(0.95).translateZ(0.28)); ch.add(cyl(0.04,0.04,0.38,legM,0,0.25,0,8));
    for(let k=0;k<5;k++){ const b=k/5*Math.PI*2; ch.add(link(V(0,0.08,0),V(Math.cos(b)*0.32,0.04,Math.sin(b)*0.32),0.025,legM)); const cw=new THREE.Mesh(new THREE.SphereGeometry(0.04,8,6),legM); cw.position.set(Math.cos(b)*0.32,0.04,Math.sin(b)*0.32); ch.add(cw); }
    ch.position.set(x,0,z); ch.rotation.y=Math.atan2(x,z-2)+Math.PI; onuG.add(shadowAll(ch));
    const p=person([0x1e222a,0x2a2e3a,0x3a2a2a][i%3],0.95,{sit:true,skin:[0x8a6a52,0xa07a5a,0x6a4a3a,0xc89a7a][i%4]}); p.position.set(x*0.985,0.1,2-(2-z)*0.985); p.rotation.y=Math.atan2(-x,-(z-2)); onuG.add(p);
    const np=texPlane(canvasTex(256,64,(g)=>{ g.fillStyle='#e8e4d8'; g.fillRect(0,0,256,64); g.fillStyle='#1a1a1a'; g.font='700 30px "Barlow Condensed"'; g.textAlign='center'; g.fillText(['Cuba','United States','China','France','Russian Federation','United Kingdom','Panama','Denmark','Greece','Pakistan','Somalia','Bahrain','Colombia','Liberia','Latvia'][i],128,42); }),0.5,0.13);
    const nx=Math.cos(a)*(R1-0.25), nz=2-Math.sin(a)*(R1-0.25); np.position.set(nx,0.79+0.065,nz); np.rotation.y=Math.atan2(nx,nz-2); onuG.add(np); }
  const it=new THREE.Group(); it.add(rbox(7,0.06,1.4,0.02,topM).translateY(0.74)); it.add(rbox(6.8,0.7,1.2,0.04,PM(0xe0dcd0,{r:0.7})).translateY(0.36)); it.position.set(0,0,2.5); onuG.add(shadowAll(it));
  for(let i=0;i<4;i++){ const p=person(0x2a2e3a,0.95,{sit:true}); p.position.set(-2.4+i*1.6,0.1,1.1); onuG.add(p); }
  const uf=poleFlag('un',4.5,1.8); uf.position.set(-13,0,-12); onuG.add(uf);
  for(let i=0;i<4;i++){ const pn=new THREE.Mesh(new THREE.PlaneGeometry(6,1.2),glowM(0xfff4e0,1.0)); pn.rotation.x=Math.PI/2; pn.position.set(-12+i*8,H-0.01,0); onuG.add(pn); }
  for(let i=0;i<12;i++){ const ch=rbox(0.6,0.9,0.6,0.08,cM); ch.position.set(-14+i*2.5,0.45,13); onuG.add(ch); }
}

/* ---------------------------------------------------------------- FX list */
const FXL=[...PT.smoke,PT.fire];
