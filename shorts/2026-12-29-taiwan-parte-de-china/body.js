/* ================= Trump: «Taiwán es parte de China» (Taipéi, chips, estrecho, Pekín, 1972) ================= */
renderer.localClippingEnabled=true;
scene.fog=new THREE.Fog(0xe8a070,160,1100);
cam.far=2600; cam.updateProjectionMatrix(); sunDisc.material.color.set(0xffe0b0).multiplyScalar(1.1); sunDisc.scale.setScalar(0.55);
oceanMat.clearcoat=0.3; oceanMat.roughness=0.25; oceanMat.color.set(0x1a5a78);
const canvasTex=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
const texPlane=(tex,w,h,emi=false,o={})=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),emi?new THREE.MeshBasicMaterial(Object.assign({map:tex,toneMapped:true},o)):new THREE.MeshStandardMaterial(Object.assign({map:tex,roughness:0.85},o)));
const darkM=PM(0x1c1e22,{r:0.45,m:0.2}), steelM=PM(0x8a9096,{r:0.35,m:0.85}), concM=PM(0xb8b2a6,{r:0.9,noise:301,rep:6,bump:0.5}), glassD=new THREE.MeshPhysicalMaterial({color:0x1a2430,roughness:0.12,clearcoat:0.6,envMapIntensity:0.6});
const link=(a,b,r,m)=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),10),m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()); return c; };
let _pseed=1; const _tops=[0x22262e,0x2e3440,0x3a3e48,0x1a2a44,0x4a3a30,0x5a6070];
function person(col=0x2a2f38,h=1,{sit=false,skin=null}={}){ const s=_pseed++; const casual=!(col===0x2a2f38||col===0x1e222a||col===0x22242a||col===0x2a2e3a||col===0x1c1e22);
  const o=MD.human({top:col,outfit:casual?'casual':'suit',h:1.76*h*(0.95+((s*37)%10)/100),pose:sit?'sit':'stand',seed:s,skin:skin===0x8a6a52?null:skin});
  if(!sit) return o; const g=new THREE.Group(); o.position.y=-0.09; g.add(o); return g; }
function flagTex2(kind){ return canvasTex(300,200,(g)=>{
  if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#e0dcd2':'#a82030'; g.fillRect(0,i*200/13,300,200/13+1); } g.fillStyle='#3a3a68'; g.fillRect(0,0,120,108); g.fillStyle='#e0dcd2'; for(let r=0;r<9;r++) for(let c=0;c<(r%2?5:6);c++){ g.beginPath(); g.arc(10+c*20+(r%2?10:0),8+r*11.5,3,0,7); g.fill(); } }
  if(kind==='cu'){ for(let i=0;i<5;i++){ g.fillStyle=i%2?'#e0dcd2':'#0a2c8a'; g.fillRect(0,i*40,300,40); } g.fillStyle='#c8142b'; g.beginPath(); g.moveTo(0,0); g.lineTo(170,100); g.lineTo(0,200); g.closePath(); g.fill();
    g.fillStyle='#e0dcd2'; g.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, r=k%2?11:28; g.lineTo(58+Math.cos(a)*r,100+Math.sin(a)*r); } g.closePath(); g.fill(); }
  if(kind==='tw'){ g.fillStyle='#c8202a'; g.fillRect(0,0,300,200); g.fillStyle='#1a2a7a'; g.fillRect(0,0,150,100); g.fillStyle='#e0dcd2'; g.beginPath(); for(let k=0;k<24;k++){ const a=k/24*Math.PI*2, r=k%2?18:34; g.lineTo(75+Math.cos(a)*r,50+Math.sin(a)*r); } g.closePath(); g.fill(); g.fillStyle='#1a2a7a'; g.beginPath(); g.arc(75,50,17,0,7); g.fill(); g.fillStyle='#e0dcd2'; g.beginPath(); g.arc(75,50,14,0,7); g.fill(); }
  if(kind==='cn'){ g.fillStyle='#c8202a'; g.fillRect(0,0,300,200); g.fillStyle='#e8c84a'; const star=(cx,cy,r,rot)=>{ g.beginPath(); for(let k=0;k<10;k++){ const a=rot-Math.PI/2+k*Math.PI/5, rr=k%2?r*0.4:r; g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); } g.closePath(); g.fill(); }; star(50,50,30,0); [[100,20],[120,40],[120,70],[100,90]].forEach(([x,y],i)=>star(x,y,10,0.4*i)); }
  if(kind==='un'){ g.fillStyle='#3a7ec0'; g.fillRect(0,0,300,200); g.strokeStyle='#e0dcd2'; g.lineWidth=5; g.beginPath(); g.arc(150,100,46,0,7); g.stroke(); g.beginPath(); g.arc(150,100,24,0,7); g.stroke(); g.beginPath(); g.moveTo(104,100); g.lineTo(196,100); g.moveTo(150,54); g.lineTo(150,146); g.stroke(); } }); }
/* flag on a pole with a truck (finial) and halyard; flag hangs from the pole, top edge at `top` */
function poleFlag(kind,h=9,fw=3.3){ const g=new THREE.Group(); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.11,h,12),PM(0xb0b5ba,{r:0.3,m:0.9})); pole.position.y=h/2; g.add(pole);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(0.16,14,10),PM(0xc8a850,{r:0.3,m:0.9})); ball.position.y=h+0.14; g.add(ball);
  const base=rbox(0.7,0.3,0.7,0.06,concM); base.position.y=0.15; g.add(base);
  const fh=fw*2/3; const geo=new THREE.PlaneGeometry(fw,fh,24,8); geo.translate(fw/2+0.1,-fh/2,0); const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:flagTex2(kind),side:THREE.DoubleSide,roughness:0.7})); f.position.set(0,h-0.15,0); g.add(f);
  g.userData={f,base:geo.attributes.position.array.slice(),h,fh,fw}; return shadowAll(g); }
function wave(pf,t,amp=1){ const a=pf.userData.f.geometry.attributes.position.array, b=pf.userData.base, fw=pf.userData.fw; for(let i=0;i<a.length;i+=3){ const x=b[i]-0.1; a[i+2]=Math.sin(x*1.9-t*4)*0.16*amp*x/fw*fw/3.3; } pf.userData.f.geometry.attributes.position.needsUpdate=true; pf.userData.f.geometry.computeVertexNormals(); }
function palm(i){ return MD.palm({seed:i+1,H:8.5+((i*7)%5)*0.4}); }
function building(w,d,fl,col,seed,flH=3.2){ const g=new THREE.Group(); const H=fl*flH; const tex=windowsTex({cols:Math.max(2,Math.round(w/3)),rows:fl,lit:0.25,seed,frame:'#cfc6b6',glass:'#2e3640',light:'#e8c07a'}); tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  const m=PM(col,{r:0.85,noise:90+seed%5,rep:2}); m.map=tex; const b=rbox(w,H,d,0.2,m); b.position.y=H/2; g.add(b); const roof=rbox(w+0.3,0.4,d+0.3,0.1,PM(0x9a9080,{r:0.85})); roof.position.y=H+0.2; g.add(roof);
  if(rnd(seed)<0.6){ const tank=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,1.6,14),PM(0x8a8e92,{r:0.6,m:0.3})); tank.position.set(w*0.25,H+0.4+0.8,0); g.add(tank); }
  return shadowAll(g); }
const signTex=(lines,{w=1024,h=256,bg='#1d2a3a',fg='#e6e2d6',font='800 110px "Barlow Condensed"'}={})=>canvasTex(w,h,(g)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle'; const L=[].concat(lines); L.forEach((s,i)=>{ g.font=i?font.replace(/\d+px/,Math.round(parseInt(font.match(/(\d+)px/)[1])*0.55)+'px'):font; g.fillText(s,w/2,h*(L.length===1?0.5:(i?0.74:0.36))); }); });

const GEO=await (await fetch('geo.json')).json();
const lightsTex=(seed,{cols=8,rows=20,lit=0.55,bg='#1a2230',warm='#f2c88a',cool='#bcd8f0'}={})=>canvasTex(256,512,(g,w,h)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); const cw=w/cols, rh=h/rows; for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ if(rnd(seed*131+r*17+c)<lit){ g.fillStyle=rnd(seed+r*3+c*7)<0.7?warm:cool; g.globalAlpha=0.55+0.45*rnd(seed+r+c*13); g.fillRect(c*cw+cw*0.15,r*rh+rh*0.2,cw*0.7,rh*0.6); } } g.globalAlpha=1; });
function tower(w,d,H,seed,col=0x2a3240){ const g=new THREE.Group(); const t=lightsTex(seed,{cols:Math.max(3,Math.round(w/3)),rows:Math.max(4,Math.round(H/3.6))}); const m=new THREE.MeshStandardMaterial({color:col,roughness:0.5,metalness:0.4,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0.9,map:t});
  const b=rbox(w,H,d,0.3,m); b.position.y=H/2; g.add(b); g.add(rbox(w*0.9,1.2,d*0.9,0.2,PM(0x3a3e44,{r:0.6})).translateY(H+0.6));
  if(rnd(seed)<0.4){ const r=new THREE.Mesh(new THREE.SphereGeometry(0.25,8,6),glowM(0xff3020,1.4)); r.position.y=H+1.45; g.add(r); } return g; }

/* ---------------------------------------------------------------- A) Taipei at night: Taipei 101 and Xinyi towers, street level */
const TPE=V(0,0,0); const tpeG=new THREE.Group(); tpeG.position.copy(TPE); scene.add(tpeG); const TP={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(900,900),PM(0x2a2c30,{r:0.9,noise:501,rep:60,bump:0.3})); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; tpeG.add(gr);
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(900,20),PM(0x1e2024,{r:0.7,noise:502,rep:60,bump:0.2})); rd.rotation.x=-Math.PI/2; rd.position.set(0,0.02,40); tpeG.add(rd);
  for(let i=0;i<70;i++){ const ln=new THREE.Mesh(new THREE.PlaneGeometry(3,0.18),PM(0xc8c4b8,{r:0.6})); ln.rotation.x=-Math.PI/2; ln.position.set(-420+i*12,0.04,40); tpeG.add(ln); }
  // Taipei 101: square base, 8 flared 8-storey modules, crown, spire
  const t101=new THREE.Group(); const gM=new THREE.MeshPhysicalMaterial({color:0x2e5a5a,roughness:0.15,metalness:0.6,clearcoat:0.6,emissive:0x2a6a5a,emissiveIntensity:0.18});
  t101.add(rbox(42,90,42,0.6,gM).translateY(45)); t101.add(rbox(44,2,44,0.3,PM(0x3a4a4a,{r:0.5,m:0.5})).translateY(90+1));
  for(let k=0;k<8;k++){ const y0=92+k*30; const geo=new THREE.CylinderGeometry(19.5,15.5,30,4,1); geo.rotateY(Math.PI/4); const seg=new THREE.Mesh(geo,gM); seg.position.y=y0+15; t101.add(seg);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(19.8,19.8,0.8,4,1),glowM(0x7ad8c8,1.1)); band.geometry.rotateY(Math.PI/4); band.position.y=y0+29.6; t101.add(band); }
  t101.add(rbox(20,14,20,0.4,gM).translateY(92+240+7)); t101.add(cyl(1.6,3.0,58,PM(0x8a9096,{r:0.4,m:0.8}),0,92+240+14+29,0,12)); const tip=new THREE.Mesh(new THREE.SphereGeometry(0.9,10,8),glowM(0xff3020,1.4)); tip.position.y=92+240+14+58+0.6; t101.add(tip);
  t101.position.set(-30,0,-260); tpeG.add(t101); TP.t101=t101;
  for(let i=0;i<34;i++){ const H=30+rnd(i)*120, w=16+rnd(i+1)*18; const tw=tower(w,w*0.8,H,i); const ang=rnd(i+5)*Math.PI*2, r=90+rnd(i+6)*260; tw.position.set(-30+Math.cos(ang)*r,0,-260+Math.sin(ang)*r*0.6-40); if(tw.position.z>-40) tw.position.z=-60-rnd(i)*40; const dx=tw.position.x+30; if(Math.abs(dx-(tw.position.z+260)*0.25)<40+w) tw.position.x+= dx>0?60:-60; tpeG.add(tw); }
  for(let i=0;i<14;i++){ if(i>=6&&i<=8) continue; const tw=tower(18,14,14+rnd(i+70)*22,i+70,0x3a3a42); tw.position.set(-200+i*30,0,10); tpeG.add(tw); }
  for(let i=0;i<10;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(140+rnd(i)*80,24,12),PM(0x16202a,{r:1})); m.scale.y=0.35+rnd(i+3)*0.2; m.position.set(-500+i*110,-10,-700); tpeG.add(m); }
  for(let i=0;i<16;i++){ const l=new THREE.Group(); l.add(cyl(0.08,0.12,7,PM(0x2a2c30,{r:0.4,m:0.7}),0,3.5,0)); const lp=rbox(0.5,0.16,0.3,0.06,PM(0x2a2c30,{r:0.4,m:0.7})); lp.position.set(0,7.08,-0.6); l.add(lp); const lp2=link(V(0,7,0),V(0,7.08,-0.5),0.04,PM(0x2a2c30,{r:0.4,m:0.7})); l.add(lp2);
    const bl=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.22),glowM(0xffd9a0,1.3)); bl.rotation.x=Math.PI/2; bl.position.set(0,6.995,-0.6); l.add(bl); l.position.set(-240+i*30,0,51); tpeG.add(shadowAll(l)); }
  TP.cars=[]; for(let i=0;i<10;i++){ const c=MD.suv({color:i%3===0?0xe8c02a:[0x7a8088,0x2a2c30,0xd0d0cc,0x8a2a2a][i%4],plate:'TPE-'+(1000+i*73)}); c.userData.lane=i%2; c.userData.x0=-200+i*42; c.userData.v=(i%2?-1:1)*(9+rnd(i)*4); tpeG.add(c); TP.cars.push(c); }
}

/* ---------------------------------------------------------------- B) night desk with the phone (the post) */
const DSK=V(-3000,0,-3000); const dskG=new THREE.Group(); dskG.position.copy(DSK); scene.add(dskG);
const postTex=(lines,{hi=-1}={})=>canvasTex(512,1040,(g,w,h)=>{ g.fillStyle='#0e1420'; g.fillRect(0,0,w,h); g.fillStyle='#1c2638'; g.fillRect(0,0,w,140); g.fillStyle='#e6e2d6'; g.font='700 38px "Barlow Condensed"'; g.fillText('ÚLTIMA HORA · 27 DIC',40,90);
  g.fillStyle='#9fb4d8'; g.font='700 34px "Barlow Condensed"'; g.fillText('MENSAJE DE TRUMP (TRADUCIDO)',44,222);
  lines.forEach((s,i)=>{ if((Array.isArray(hi)?hi:[hi]).includes(i)){ g.fillStyle='rgba(61,139,255,.35)'; g.fillRect(36,282+i*64,w-72,58); } g.fillStyle='#e6e2d6'; g.font='700 46px "Barlow Condensed"'; g.fillText(s,44,326+i*64); }); });
const PH=new THREE.Group(); const PHS={};
{ const fr=MD.rb(0.165,0.012,0.335,0.014,PM(0x1b1d20,{r:0.3,m:0.8,cc:1}),0,0.006,0,4); PH.add(fr);
  const L=['«Recordad, casi todos los','chips se fabrican en China','(¡Taiwán!), pero yo soy','quien está resolviendo','ese problema…»']; PHS.a=postTex(L,{hi:[0,1]}); PHS.b=postTex(L,{hi:[2]});
  PHS.m=new THREE.MeshBasicMaterial({map:PHS.a,toneMapped:true}); const sp=new THREE.Mesh(new THREE.PlaneGeometry(0.152,0.31),PHS.m); sp.rotation.x=-Math.PI/2; sp.position.y=0.0125; PH.add(sp); }
{ const top=rbox(1.8,0.05,0.9,0.015,PM(0x3a2a1e,{r:0.4,cc:0.5,noise:511,rep:2})); top.position.y=0.745; dskG.add(top); for(const [a,b] of [[-0.85,-0.38],[0.85,-0.38],[-0.85,0.38],[0.85,0.38]]) dskG.add(rbox(0.05,0.72,0.05,0.015,darkM).translateX(a).translateY(0.36).translateZ(b));
  const lamp=new THREE.Group(); lamp.add(cyl(0.09,0.1,0.02,darkM,0,0.01,0,20)); const a1=V(0,0.02,0), a2=V(0.05,0.36,0.02), a3=V(0.22,0.46,0.06); lamp.add(link(a1,a2,0.008,darkM)); lamp.add(link(a2,a3,0.008,darkM)); const sh=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.1,20,1,true),PM(0x2a2c30,{r:0.4,m:0.6,side:THREE.DoubleSide})); sh.position.copy(a3).add(V(0.02,-0.03,0)); sh.rotation.z=0.5; lamp.add(sh);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.025,10,8),glowM(0xffe0b0,1.4)); bulb.position.copy(a3).add(V(0.03,-0.06,0)); lamp.add(bulb); lamp.position.set(-0.6,0.77,-0.25); dskG.add(shadowAll(lamp));
  const mug=new THREE.Group(); mug.add(cyl(0.04,0.036,0.1,PM(0xd8d0c0,{r:0.4,cc:0.6}),0,0.05,0,24)); const hd=new THREE.Mesh(new THREE.TorusGeometry(0.025,0.007,8,16,Math.PI),PM(0xd8d0c0,{r:0.4})); hd.rotation.z=-Math.PI/2; hd.position.set(0.04,0.055,0); mug.add(hd); const cof=new THREE.Mesh(new THREE.CircleGeometry(0.035,20),PM(0x2a1a10,{r:0.2})); cof.rotation.x=-Math.PI/2; cof.position.y=0.09; mug.add(cof); mug.position.set(0.3,0.77,-0.15); dskG.add(shadowAll(mug));
  const nb=rbox(0.22,0.012,0.3,0.004,PM(0x2a3a5a,{r:0.7})); nb.position.set(-0.32,0.776,0.12); nb.rotation.y=0.2; dskG.add(nb); const pen=cyl(0.005,0.005,0.14,PM(0x1a1a1a,{r:0.3,m:0.6}),-0.15,0.775+0.005,0.15,8); pen.rotation.z=Math.PI/2; pen.rotation.y=0.6; dskG.add(pen);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(8,4),PM(0x3a3a3e,{r:0.9})); wall.position.set(0,2,-1.2); dskG.add(wall); const fl=new THREE.Mesh(new THREE.PlaneGeometry(8,8),PM(0x4a3a2a,{r:0.7,noise:512,rep:4})); fl.rotation.x=-Math.PI/2; dskG.add(fl);
  const win=texPlane(canvasTex(1000,600,(g,w,h)=>{ g.fillStyle='#0e1428'; g.fillRect(0,0,w,h); for(let i=0;i<50;i++){ const bw=20+rnd(i)*50, bh=80+rnd(i+3)*300, x=rnd(i+7)*w; g.fillStyle='#090c18'; g.fillRect(x,h-bh,bw,bh); for(let k=0;k<12;k++) if(rnd(i*11+k)<0.5){ g.fillStyle='rgba(240,200,130,0.7)'; g.fillRect(x+3+rnd(k+i)*(bw-8),h-bh+8+rnd(k*3+i)*(bh-16),4,6); } } }),2.4,1.5,true); win.position.set(0.6,1.8,-1.19); dskG.add(win);
  PH.position.copy(DSK).add(V(0.05,0.77,0.05)); PH.rotation.y=-0.2; scene.add(shadowAll(PH)); }

/* ---------------------------------------------------------------- C) the chip: package on a circuit board + a wafer */
const CHP=V(0,0,-3000); const chpG=new THREE.Group(); chpG.position.copy(CHP); scene.add(chpG); const CH={};
{ const pcbT=canvasTex(1024,1024,(g,w,h)=>{ g.fillStyle='#0e3a2a'; g.fillRect(0,0,w,h); g.strokeStyle='#2a7a4a'; g.lineWidth=5; for(let i=0;i<90;i++){ let x=rnd(i)*w, y=rnd(i+1)*h; g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ if(rnd(i*7+k)<0.5) x+=(rnd(i+k)-0.5)*300; else y+=(rnd(i*3+k)-0.5)*300; g.lineTo(x,y); } g.stroke(); g.fillStyle='#c8a850'; g.beginPath(); g.arc(x,y,7,0,7); g.fill(); } });
  const pcb=rbox(3.2,0.05,3.2,0.01,new THREE.MeshStandardMaterial({map:pcbT,roughness:0.45,metalness:0.2})); pcb.position.y=0.025; chpG.add(pcb);
  const mk=canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#1c1d20'; g.fillRect(0,0,w,h); for(let i=0;i<3000;i++){ g.fillStyle=`rgba(255,255,255,${rnd(i)*0.04})`; g.fillRect(rnd(i+1)*w,rnd(i+2)*h,2,2); } g.fillStyle='#a8acb0'; g.font='700 60px "IBM Plex Mono"'; g.fillText('N3 · 2026',60,150); g.font='600 44px "IBM Plex Mono"'; g.fillText('MADE IN TAIWAN',60,250); g.fillText('X9-4471 A2',60,320); g.beginPath(); g.arc(70,430,16,0,7); g.fill(); });
  const lid=rbox(0.9,0.06,0.9,0.02,new THREE.MeshStandardMaterial({map:mk,roughness:0.5,metalness:0.6})); const sub=rbox(1.2,0.05,1.2,0.01,PM(0x2a5a3a,{r:0.6})); sub.position.y=0.05+0.025; lid.position.y=0.05+0.05+0.03; const chip=new THREE.Group(); chip.add(sub); chip.add(lid);
  for(let i=0;i<10;i++) for(const s of [-1,1]){ const c=rbox(0.06,0.03,0.03,0.008,PM(0xb08a5a,{r:0.4,m:0.5})); c.position.set(-0.5+i*0.11,0.05+0.05+0.015,s*0.55); chip.add(c); }
  chpG.add(shadowAll(chip)); CH.chip=chip; CH.mk=mk;
  for(let i=0;i<6;i++){ const cap=rbox(0.12,0.08,0.06,0.01,PM(0x8a6a4a,{r:0.5})); cap.position.set(-1.0+i*0.4,0.05+0.04,1.1); chpG.add(cap); const c2=cyl(0.08,0.08,0.22,PM(0x2a2c3a,{r:0.3,m:0.5}),1.2,0.05+0.11,-1.0+i*0.35,16); chpG.add(c2); }
  // wafer resting on a carrier tray: iridescent die grid
  const wT=canvasTex(1024,1024,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,'#5a6aa0'); gr.addColorStop(0.35,'#8a5aa0'); gr.addColorStop(0.6,'#4a9a9a'); gr.addColorStop(1,'#b08a5a'); g.fillStyle=gr; g.fillRect(0,0,w,h); g.strokeStyle='rgba(20,20,30,.55)'; g.lineWidth=3; for(let i=0;i<=24;i++){ g.beginPath(); g.moveTo(i*w/24,0); g.lineTo(i*w/24,h); g.stroke(); g.beginPath(); g.moveTo(0,i*h/24); g.lineTo(w,i*h/24); g.stroke(); } });
  const tray=cyl(1.55,1.55,0.08,PM(0x3a3e44,{r:0.4,m:0.6}),0,0.04,0,64); const waf=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.45,0.02,96),[PM(0x9aa0a8,{r:0.2,m:0.9}),new THREE.MeshPhysicalMaterial({map:wT,roughness:0.12,metalness:0.8,clearcoat:1,envMapIntensity:0.6}),PM(0x9aa0a8,{r:0.2,m:0.9})]); waf.position.y=0.08+0.01;
  const wg=new THREE.Group(); wg.add(tray); wg.add(waf); wg.position.set(-3.0,0,-1.6); chpG.add(shadowAll(wg));
  const tbl=rbox(12,0.2,8,0.05,PM(0xc8ccd0,{r:0.35,m:0.6})); tbl.position.set(-1,-0.1,0); chpG.add(tbl);
}

/* ---------------------------------------------------------------- D) war-room table: relief map of the Taiwan Strait */
const MAP=V(3000,0,-3000); const mapG=new THREE.Group(); mapG.position.copy(MAP); scene.add(mapG);
const MK=0.9, LON0=119.5, LAT0=24.25; const proj=(lo,la)=>V((lo-LON0)*MK*Math.cos(LAT0*Math.PI/180)*1.0,0,-(la-LAT0)*MK);
{ const tb=rbox(10.4,0.9,7.6,0.06,PM(0x2a2c30,{r:0.5,m:0.3})); tb.position.y=0.45; mapG.add(tb);
  const sea=rbox(10,0.04,7.2,0.02,PM(0x1a3a5a,{r:0.35,noise:521,rep:3})); sea.position.y=0.92; mapG.add(sea);
  const landM={Taiwan:PM(0x7a9a6a,{r:0.8,noise:522,rep:2,bump:0.4}),China:PM(0xb8a888,{r:0.85,noise:523,rep:2,bump:0.4})};
  for(const k in GEO) for(const ring of GEO[k]){ const sh=new THREE.Shape(); ring.forEach(([lo,la],i)=>{ const p=proj(lo,la); i?sh.lineTo(p.x,-p.z):sh.moveTo(p.x,-p.z); }); const geo=new THREE.ExtrudeGeometry(sh,{depth:k==='Taiwan'?0.08:0.06,bevelEnabled:true,bevelThickness:0.01,bevelSize:0.01,bevelSegments:1}); geo.rotateX(-Math.PI/2); const m=new THREE.Mesh(geo,landM[k]); m.position.y=0.94; mapG.add(m); }
  const lab=(txt,lo,la,s=0.5)=>{ const t=canvasTex(512,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#1a1a1a'; g.font='800 84px "Barlow Condensed"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,w/2,h/2); }); const p=texPlane(t,s*4,s,false,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}); p.rotation.x=-Math.PI/2; const q=proj(lo,la); p.position.set(q.x,1.035,q.z); mapG.add(p); };
  lab('CHINA',117.0,26.6,0.55); lab('TAIWÁN',121.0,23.6,0.42); { const t=canvasTex(512,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#bcd8f0'; g.font='700 64px "Barlow Condensed"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('ESTRECHO DE TAIWÁN',w/2,h/2); }); const p=texPlane(t,2.2,0.55,false,{transparent:true,depthWrite:false}); p.rotation.x=-Math.PI/2; p.rotation.z=0.75; const q=proj(119.6,24.4); p.position.set(q.x,0.945,q.z); mapG.add(p); }
  // ship markers standing on the sea (cone + base)
  for(const [lo,la,c] of [[119.9,24.9,0xc83a3a],[120.2,25.4,0xc83a3a],[119.4,23.6,0xc83a3a],[120.6,22.6,0x3a7ac8],[121.9,24.8,0x3a7ac8]]){ const g=new THREE.Group(); g.add(cyl(0.07,0.08,0.03,PM(0x1a1a1a,{r:0.5}),0,0.015,0,16)); const cn=new THREE.Mesh(new THREE.ConeGeometry(0.05,0.16,16),PM(c,{r:0.4,cc:0.6})); cn.position.y=0.03+0.08; g.add(cn); const q=proj(lo,la); g.position.set(q.x,0.94,q.z); mapG.add(shadowAll(g)); }
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(40,40),PM(0x2a2a2e,{r:0.8})); fl.rotation.x=-Math.PI/2; mapG.add(fl);
  for(let i=0;i<3;i++){ const scr=texPlane(canvasTex(800,450,(g,w,h)=>{ g.fillStyle='#0c1624'; g.fillRect(0,0,w,h); g.strokeStyle='#3d8bff'; g.lineWidth=3; for(let k=0;k<6;k++){ g.beginPath(); g.moveTo(0,60+k*70); for(let x=0;x<w;x+=20) g.lineTo(x,60+k*70+Math.sin(x*0.02+k+i)*20); g.stroke(); } }),4,2.25,true); scr.position.set(-5+i*5,3.2,-6); mapG.add(scr); mapG.add(rbox(4.3,2.5,0.12,0.04,darkM).translateX(-5+i*5).translateY(3.2).translateZ(-6.07)); }
  const wl=new THREE.Mesh(new THREE.PlaneGeometry(40,8),PM(0x22252a,{r:0.9})); wl.position.set(0,4,-6.2); mapG.add(wl);
  for(let i=0;i<4;i++){ const p=person([0x2a3a2a,0x3a4a3a,0x1e222a][i%3],1.0); p.position.set(-4+i*2.6,0,4.6); p.rotation.y=Math.PI; mapG.add(p); }
}

/* ---------------------------------------------------------------- E) Taipei: Presidential Office Building (red brick, central tower) */
const POB=V(3000,0,3000); const pobG=new THREE.Group(); pobG.position.copy(POB); scene.add(pobG); const PB={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(600,400),PM(0x6a6a64,{r:0.9,noise:531,rep:40,bump:0.3})); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; pobG.add(gr);
  const blvd=new THREE.Mesh(new THREE.PlaneGeometry(600,40),PM(0x3a3a3c,{r:0.85,noise:532,rep:40})); blvd.rotation.x=-Math.PI/2; blvd.position.set(0,0.02,60); pobG.add(blvd);
  const brick=canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#8a3a2a'; g.fillRect(0,0,w,h); for(let r=0;r<32;r++) for(let c=0;c<8;c++){ g.fillStyle=`rgb(${130+rnd(r*9+c)*30|0},${50+rnd(r+c*3)*16|0},${36+rnd(r*5+c)*10|0})`; g.fillRect(c*64+(r%2?32:0),r*16,60,13); } g.fillStyle='#d8d0c0'; for(let k=0;k<4;k++) g.fillRect(0,k*128+110,w,14); });
  brick.wrapS=brick.wrapT=THREE.RepeatWrapping; const bm=new THREE.MeshStandardMaterial({map:brick,roughness:0.85}); const bm2=bm.clone(); bm2.map=brick.clone(); bm2.map.needsUpdate=true; bm2.map.repeat.set(1,1);
  const winM=MD.windowBand(1,1,{}).material;
  const wing=(w,h,d,x,z,ry=0)=>{ const g=new THREE.Group(); const b=rbox(w,h,d,0.15,bm); b.material=bm.clone(); b.material.map=brick.clone(); b.material.map.needsUpdate=true; b.material.map.repeat.set(w/12,h/12); b.position.y=h/2; g.add(b);
    const wb=MD.windowBand(w-2,h-4,{cols:Math.round(w/3.2),rows:4,lit:0.3,seed:Math.round(x),frame:'#d8d0c0',warm:'#f2d8a8',k:0.4,round:0.25}); wb.position.set(0,h/2,d/2+0.012); g.add(wb);
    g.add(rbox(w+0.6,0.8,d+0.6,0.1,PM(0xd8d0c0,{r:0.8})).translateY(h+0.4)); g.position.set(x,0,z); g.rotation.y=ry; pobG.add(shadowAll(g)); return g; };
  wing(130,20,16,0,0); wing(16,20,60,-57,-30); wing(16,20,60,57,-30);
  const tw=new THREE.Group(); const tb=rbox(14,40,14,0.2,bm.clone()); tb.material.map=brick.clone(); tb.material.map.needsUpdate=true; tb.material.map.repeat.set(1.2,3.4); tb.position.y=20; tw.add(tb);
  for(let k=0;k<3;k++){ const wb=MD.windowBand(5,6,{cols:2,rows:2,lit:0.4,seed:40+k,frame:'#d8d0c0',round:0.3}); wb.position.set(0,24+k*7,7.012); tw.add(wb); }
  tw.add(rbox(16,2,16,0.2,PM(0xd8d0c0,{r:0.8})).translateY(41)); tw.add(rbox(10,10,10,0.2,PM(0xd8d0c0,{r:0.8})).translateY(47)); tw.add(rbox(7,5,7,0.2,PM(0xd8d0c0,{r:0.8})).translateY(54.5)); tw.add(cyl(0.2,0.3,8,steelM,0,61,0,10));
  tw.add(rbox(18,10,6,0.2,PM(0xd8d0c0,{r:0.8})).translateY(5).translateZ(10)); for(let i=0;i<4;i++) tw.add(cyl(0.7,0.7,10,PM(0xe0d8c8,{r:0.7}),-6+i*4,5,13.5,16));
  tw.position.set(0,0,8); pobG.add(shadowAll(tw));
  PB.flags=[]; for(let i=0;i<6;i++){ const f=poleFlag('tw',14,3.4); f.position.set(-50+i*20,0,30); pobG.add(f); PB.flags.push(f); }
  for(let i=0;i<14;i++){ const t=MD.tree({H:7+rnd(i)*1.5,seed:i+3}); t.position.set(-130+i*20,0,42); t.rotation.y=rnd(i+9)*6; pobG.add(t); }
  for(let i=0;i<6;i++){ const p=person([0x2a3a5a,0xd8d0c0,0x3a3a3a][i%3],1.0); p.position.set(-20+i*7,0,48+rnd(i)*4); p.rotation.y=rnd(i)*3; pobG.add(p); }
}

/* ---------------------------------------------------------------- F) Beijing: foreign ministry briefing room */
const PEK=V(-3000,0,3000); const pekG=new THREE.Group(); pekG.position.copy(PEK); scene.add(pekG);
{ const W=16,D=14,H=5.4; const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0x8a2a2a,{r:0.9,noise:541,rep:6})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; pekG.add(fl);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),PM(0x2a4a8a,{r:0.75})); back.position.set(0,H/2,-D/2); pekG.add(back);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(D,H),PM(0xd8d0bc,{r:0.85})); sw.rotation.y=-s*Math.PI/2; sw.position.set(s*W/2,H/2,0); pekG.add(sw); }
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0xe0dcd4,{r:0.9})); ce.rotation.x=Math.PI/2; ce.position.y=H; pekG.add(ce);
  const bd=texPlane(signTex(['MINISTRY OF FOREIGN AFFAIRS','PEOPLE\'S REPUBLIC OF CHINA'],{w:1600,h:300,bg:'#2a4a8a',fg:'#e8e2d2',font:'700 92px "Barlow Condensed"'}),9,1.7); bd.position.set(0,3.9,-D/2+0.012); pekG.add(bd);
  const lec=MD.lectern({wood:0x6a4a2a}); lec.position.set(0,0,-4.2); lec.rotation.y=-Math.PI/2; pekG.add(lec);
  const sp=person(0x1e222a,0.97,{skin:0xc89a7a}); sp.position.set(0,0,-5.0); pekG.add(sp);
  for(const x of [-2.4,2.4]){ const f=poleFlag('cn',3.3,1.4); f.position.set(x,0,-6.4); pekG.add(f); f.userData.f.rotation.y=x<0?0.3:-0.3; }
  for(let r=0;r<3;r++) for(let i=0;i<6;i++){ const x=-5+i*2, z=0.5+r*1.9; const ch=new THREE.Group(); ch.add(rbox(0.5,0.08,0.5,0.03,PM(0x7a2a2a,{r:0.7})).translateY(0.46)); ch.add(rbox(0.5,0.5,0.06,0.03,PM(0x7a2a2a,{r:0.7})).translateY(0.74).translateZ(0.24));
    for(const [a,b] of [[-0.21,-0.21],[0.21,-0.21],[-0.21,0.21],[0.21,0.21]]) ch.add(cyl(0.018,0.018,0.42,darkM,a,0.21,b,6)); ch.position.set(x,0,z); pekG.add(shadowAll(ch));
    if(rnd(r*5+i+2)<0.8){ const p=person([0x3a4a5a,0xd8d0c0,0x2a2a2a][(r+i)%3],0.95,{sit:true,skin:[0xc89a7a,0xa07a5a,0x8a6a52][i%3]}); p.position.set(x,0.08,z-0.1); p.rotation.y=Math.PI; pekG.add(p); } }
  for(let i=0;i<3;i++){ const pn=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),glowM(0xfff4e0,1.1)); pn.rotation.x=Math.PI/2; pn.position.set(-4+i*4,H-0.01,-1); pekG.add(pn); }
}

/* ---------------------------------------------------------------- G) Beijing airport, 21 Feb 1972: the presidential jet */
const N72=V(0,0,3000); const n72G=new THREE.Group(); n72G.position.copy(N72); scene.add(n72G); const NX={};
{ const ap=new THREE.Mesh(new THREE.PlaneGeometry(600,300),PM(0x9a968c,{r:0.9,noise:551,rep:40,bump:0.3})); ap.rotation.x=-Math.PI/2; ap.receiveShadow=true; n72G.add(ap);
  const pl=MD.airliner({livery:0x2a5a9a,name:'UNITED STATES OF AMERICA'}); pl.rotation.y=Math.PI/2+0.35; pl.position.set(0,0,-10); n72G.add(pl); NX.plane=pl;
  const stair=new THREE.Group(); const sM=PM(0xd8d4c8,{r:0.6}); for(let k=0;k<14;k++) stair.add(rbox(1.2,0.08,0.3,0.02,sM).translateY(0.25+k*0.22).translateZ(-k*0.26)); for(const s of [-1,1]) stair.add(link(V(s*0.65,0.2,0.3),V(s*0.65,3.4,-3.6),0.04,steelM)); stair.add(rbox(1.6,0.4,4.6,0.05,PM(0x8a8e92,{r:0.5,m:0.4})).translateY(0.2).translateZ(-1.6));
  for(const z of [-3.2,0]) for(const s of [-1,1]){ const w=MD.carWheel(0.2,0.12); w.position.set(s*0.7,0.2,z); w.rotation.y=Math.PI/2*(s>0?1:-1); stair.add(w); }
  stair.position.set(-8.2,0,4.4); stair.rotation.y=Math.PI+0.35; n72G.add(shadowAll(stair));
  const term=new THREE.Group(); term.add(rbox(90,10,20,0.2,PM(0xc8c0a8,{r:0.85})).translateY(5)); const tw=MD.windowBand(86,4,{cols:30,rows:1,lit:0.2,seed:61,frame:'#c8c0a8',round:0.05}); tw.position.set(0,5,10.012); term.add(tw); term.add(rbox(12,6,12,0.2,PM(0xc8c0a8,{r:0.85})).translateY(13).translateX(-20));
  term.position.set(10,0,-70); n72G.add(shadowAll(term));
  NX.crowd=[]; for(let i=0;i<22;i++){ const p=person([0x3a4a5a,0x2a3a2a,0x5a5a5a,0x1e222a][i%4],0.98,{skin:0xc89a7a}); p.position.set(-24+i*1.3,0,16+rnd(i)*0.5); p.rotation.y=Math.PI*0.9; n72G.add(p); }
  for(let i=0;i<5;i++){ const f=poleFlag(i%2?'us':'cn',9,2.4); f.position.set(-30+i*9,0,22); n72G.add(f); NX['f'+i]=f; }
}

/* ---------------------------------------------------------------- H) 28 Feb 1972: the communiqué on the table */
const DOC=V(-6000,0,0); const docG=new THREE.Group(); docG.position.copy(DOC); scene.add(docG); const DC={};
{ const room=new THREE.Mesh(new THREE.PlaneGeometry(30,30),PM(0x6a2a24,{r:0.9,noise:561,rep:8})); room.rotation.x=-Math.PI/2; docG.add(room);
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(30,8),PM(0xd8ccb0,{r:0.85,noise:562,rep:4,bump:0.3})); wall.position.set(0,4,-4); docG.add(wall);
  const tbl=new THREE.Group(); tbl.add(rbox(4.2,0.06,1.6,0.02,PM(0x2a5a3a,{r:0.95,noise:563,rep:4})).translateY(0.78)); tbl.add(rbox(4.3,0.7,1.7,0.02,PM(0x2a5a3a,{r:0.95})).translateY(0.42)); docG.add(shadowAll(tbl));
  const page=canvasTex(1024,1325,(g,w,h)=>{ g.fillStyle='#e6dfcc'; g.fillRect(0,0,w,h); for(let i=0;i<4000;i++){ g.fillStyle=`rgba(120,100,60,${rnd(i)*0.05})`; g.fillRect(rnd(i+1)*w,rnd(i+2)*h,3,3); }
    g.fillStyle='#2a2620'; g.font='700 40px "IBM Plex Mono"'; g.textAlign='center'; g.fillText('JOINT COMMUNIQUÉ',w/2,110); g.font='500 28px "IBM Plex Mono"'; g.fillText('Shanghai, February 28, 1972',w/2,160); g.textAlign='left';
    const L=['The U.S. side declared: The United States','acknowledges that all Chinese on either','side of the Taiwan Strait maintain there is','but one China and that Taiwan is a part of','China. The United States Government does','not challenge that position. It reaffirms','its interest in a peaceful settlement of','the Taiwan question by the Chinese','themselves.'];
    for(let i=0;i<5;i++){ g.fillStyle='#6a665c'; g.fillRect(80,240+i*44,w-160-rnd(i)*120,14); }
    L.forEach((s,i)=>{ if(i===1){ g.fillStyle='rgba(61,139,255,.35)'; g.fillRect(74,520+i*52-34,330,44); } g.fillStyle='#2a2620'; g.font='500 34px "IBM Plex Mono"'; g.fillText(s,80,520+i*52); });
    for(let i=0;i<8;i++){ g.fillStyle='#6a665c'; g.fillRect(80,1040+i*30,w-160-rnd(i+9)*160,12); } });
  const pg=texPlane(page,0.42,0.54); pg.rotation.x=-Math.PI/2; pg.rotation.z=0.06; pg.position.set(0.1,0.811+0.002,0.15); docG.add(pg); DC.page=pg;
  const pen=new THREE.Group(); pen.add(cyl(0.007,0.007,0.15,PM(0x1a1a1a,{r:0.25,m:0.7}),0,0,0,10)); pen.add(cyl(0.0072,0.0072,0.03,PM(0xc8a850,{r:0.2,m:1}),0,0.06,0,10)); pen.rotation.z=Math.PI/2; pen.rotation.y=0.5; pen.position.set(0.42,0.811+0.008,0.25); docG.add(shadowAll(pen));
  for(const [x,k] of [[-1.2,'us'],[-0.9,'cn']]){ const fs=new THREE.Group(); fs.add(cyl(0.05,0.06,0.03,PM(0xc8a850,{r:0.3,m:0.9}),0,0.015,0,16)); fs.add(cyl(0.006,0.006,0.38,PM(0xc8a850,{r:0.3,m:0.9}),0,0.2,0,8)); const f=texPlane(flagTex2(k),0.2,0.13,false,{side:THREE.DoubleSide}); f.position.set(0.105,0.32,0); fs.add(f); fs.position.set(x,0.81,-0.5); docG.add(shadowAll(fs)); }
  for(const z of [-1.2,1.2]){ const ch=new THREE.Group(); ch.add(rbox(0.55,0.08,0.5,0.03,PM(0x5a3a24,{r:0.5})).translateY(0.48)); ch.add(rbox(0.55,0.7,0.06,0.03,PM(0x5a3a24,{r:0.5})).translateY(0.86).translateZ(z>0?0.24:-0.24)); for(const [a,b] of [[-0.23,-0.2],[0.23,-0.2],[-0.23,0.2],[0.23,0.2]]) ch.add(cyl(0.02,0.02,0.44,PM(0x5a3a24,{r:0.5}),a,0.22,b,8)); ch.position.set(0,0,z); docG.add(shadowAll(ch)); }
  const lamp=new THREE.Group(); lamp.add(cyl(0.08,0.1,0.03,PM(0xc8a850,{r:0.3,m:0.9}),0,0.015,0,20)); lamp.add(cyl(0.012,0.012,0.4,PM(0xc8a850,{r:0.3,m:0.9}),0,0.23,0,8)); const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.16,0.18,24,1,true),PM(0x2a5a3a,{r:0.6,side:THREE.DoubleSide})); sh.position.y=0.5; lamp.add(sh); const bl=new THREE.Mesh(new THREE.SphereGeometry(0.04,10,8),glowM(0xffe0b0,1.3)); bl.position.y=0.46; lamp.add(bl); lamp.position.set(1.4,0.81,-0.4); docG.add(shadowAll(lamp));
}

/* ---------------------------------------------------------------- I) the Taiwan Strait at dusk: two frigates */
const STR=V(6000,0,0); const strG=new THREE.Group(); strG.position.copy(STR); scene.add(strG); const SR={};
{ const trap=(L,H,Bb,Bt,m,slope=0)=>{ const sh=new THREE.Shape([new THREE.Vector2(-Bb/2,0),new THREE.Vector2(Bb/2,0),new THREE.Vector2(Bt/2,H),new THREE.Vector2(-Bt/2,H)]); const g=new THREE.ExtrudeGeometry(sh,{depth:L,bevelEnabled:true,bevelThickness:0.08,bevelSize:0.08,bevelSegments:1}); g.translate(0,0,-L/2); g.rotateY(Math.PI/2);
    if(slope){ const p=g.attributes.position; for(let k=0;k<p.count;k++){ const y=p.getY(k); p.setX(k,p.getX(k)+(y/H)*slope*(p.getX(k)>0?-1:1)); } g.computeVertexNormals(); } const m2=new THREE.Mesh(g,m); m2.castShadow=m2.receiveShadow=true; return m2; };
  const frig=(col)=>{ const s=MD.hullSpec({L:120,B:15,T:4.5,D:6,sheer:3,bowStart:0.7,flareStart:0.78,rake:3}); const g=new THREE.Group(); g.add(MD.hullMesh(s,{cols:[0x5a2420,0x1a1b1d,col]})); g.add(MD.deckMesh(s,PM(0x4a4e52,{r:0.85}),{lift:0.002}));
    const gM=PM(col,{r:0.5,m:0.25}), dM=PM(0x2a2e34,{r:0.5,m:0.3}), dk=s.dk(0.5);
    const a=trap(40,6.5,13,11,gM,2); a.position.set(2,dk,0); g.add(a);           // main deckhouse, sloped ends + sides
    const br=trap(16,4.5,11,9,gM,1.5); br.position.set(10,dk+6.5,0); g.add(br);  // bridge
    const wb=new THREE.Mesh(new THREE.PlaneGeometry(9.2,1.1),PM(0x10141a,{r:0.1,m:0.6,cc:1})); wb.rotation.y=Math.PI/2; wb.rotation.x=0; wb.position.set(17.62,dk+9.6,0); wb.rotation.order='YXZ'; wb.rotation.x=-0.3; g.add(wb);
    const mast=trap(6,12,6.5,2.2,gM); mast.position.set(9,dk+11,0); g.add(mast);
    for(const [dx,dz,ry] of [[3.05,0,Math.PI/2],[-3.05,0,-Math.PI/2],[0,3.05,0],[0,-3.05,Math.PI]]){ const pn=new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.8),dM); pn.position.set(9+dx*0.62,dk+16,dz*0.62); pn.rotation.y=ry; pn.rotateX(-0.2); g.add(pn); }
    g.add(cyl(0.18,0.3,8,gM,9,dk+23+4,0,10)); const dome=new THREE.Mesh(new THREE.SphereGeometry(1.1,20,14),PM(0xd8dcdc,{r:0.6})); dome.position.set(9,dk+23.4,0); g.add(dome);
    for(const y of [dk+26,dk+28.5]) g.add(link(V(9,y,-2.2),V(9,y,2.2),0.06,dM));
    const fn=trap(7,6,6,4.5,gM,1.2); fn.position.set(-6,dk+6.5,0); g.add(fn); g.add(rbox(3.4,0.4,3.0,0.1,dM).translateX(-6.2).translateY(dk+12.7));
    const hg=trap(14,6,13,12,gM,0.6); hg.position.set(-26,dk,0); g.add(hg); g.add(rbox(0.2,5,10,0.05,dM).translateX(-33.1).translateY(dk+2.8));
    g.add(cyl(0.9,1.1,1.4,gM,-24,dk+6.7,0,16)); const ci=new THREE.Mesh(new THREE.SphereGeometry(0.9,16,10,0,Math.PI*2,0,Math.PI/2),PM(0xe0e2e2,{r:0.5})); ci.position.set(-24,dk+7.4,0); g.add(ci);
    const pad=new THREE.Mesh(new THREE.CircleGeometry(5,40),PM(0x3a3e42,{r:0.8})); pad.rotation.x=-Math.PI/2; pad.position.set(-45,s.dk(0.12)+0.02,0); g.add(pad); const ring=new THREE.Mesh(new THREE.RingGeometry(4.6,4.9,40),PM(0xe8e4d8,{r:0.7})); ring.rotation.x=-Math.PI/2; ring.position.set(-45,s.dk(0.12)+0.03,0); g.add(ring);
    const vls=new THREE.Group(); for(let r=0;r<4;r++) for(let c=0;c<4;c++){ const h=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),dM); h.rotation.x=-Math.PI/2; h.position.set(c*1.3,0,(r-1.5)*1.3); vls.add(h); } vls.position.set(26,s.dk(0.72)+0.03,0); g.add(vls);
    const tur=trap(4.2,1.8,4.2,2.6,gM,1.0); tur.position.set(38,s.dk(0.82),0); g.add(tur); g.add(link(V(39.5,s.dk(0.82)+1.0,0),V(47,s.dk(0.82)+1.25,0),0.16,gM));
    for(const z of [-5.6,5.6]){ const bt=rbox(6,1.4,2.2,0.6,PM(0xd8d4c8,{r:0.6})); bt.position.set(-14,dk+4.6,z); g.add(bt); g.add(link(V(-17,dk+3.9,z*0.86),V(-17,dk+5.4,z),0.06,dM)); g.add(link(V(-11,dk+3.9,z*0.86),V(-11,dk+5.4,z),0.06,dM)); }
    const nav=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,8),glowM(0xffffff,1.3)); nav.position.set(9,dk+31.2,0); g.add(nav); return shadowAll(g); };
  SR.a=frig(0x7a8088); SR.a.position.set(0,-0.3,0); strG.add(SR.a); SR.b=frig(0x6a7078); SR.b.position.set(-260,-0.3,-320); SR.b.rotation.y=0.4; strG.add(SR.b);
  for(let i=0;i<8;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(200+rnd(i)*120,24,12),PM(0x2a3440,{r:1})); m.scale.y=0.22+rnd(i+3)*0.12; m.position.set(-900+i*260,-20,-1400); strG.add(m); }
}

const FXL=[];
