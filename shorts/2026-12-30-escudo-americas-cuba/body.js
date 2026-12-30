/* ================= Escudo de las Américas: declaración sobre Cuba en Mar-a-Lago (Mar-a-Lago, sala de la firma, puerto de La Habana, Malecón, 1962: cuarentena y OEA) ================= */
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
  if(kind==='un'){ g.fillStyle='#3a7ec0'; g.fillRect(0,0,300,200); g.strokeStyle='#e0dcd2'; g.lineWidth=5; g.beginPath(); g.arc(150,100,46,0,7); g.stroke(); g.beginPath(); g.arc(150,100,24,0,7); g.stroke(); g.beginPath(); g.moveTo(104,100); g.lineTo(196,100); g.moveTo(150,54); g.lineTo(150,146); g.stroke(); } }); }
/* flag on a pole with a truck (finial) and halyard; flag hangs from the pole, top edge at `top` */
await FLG.loadFlags(['us','cu','pa','bo','gy','ar','sv','tt','do','py','br','uy']);
const poleFlag=(kind,h,fw)=>FLG.outdoorFlag(kind,h,fw), wave=FLG.wave;
function palm(i){ return MD.palm({seed:i+1,H:8.5+((i*7)%5)*0.4}); }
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
  const swM=PM(0x9a9284,{r:0.85,noise:203,rep:40}); const cutA=10-4.5-0.6, cutB=10+4.5+0.6;   // gap over the driveway (gateX=10, gateW=9)
  { const L1=cutA+350; const s1=rbox(L1,0.3,5,0.05,swM); s1.position.set(-350+L1/2,0.15,23.5); embG.add(s1); const L2=350-cutB; const s2=rbox(L2,0.3,5,0.05,swM); s2.position.set(cutB+L2/2,0.15,23.5); embG.add(s2);
    for(const [x,sg] of [[cutA,1],[cutB,-1]]){ const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(0.6,0),new THREE.Vector2(0,0.3)]); const wg=new THREE.ExtrudeGeometry(sh,{depth:5,bevelEnabled:false}); wg.translate(0,0,-2.5); const w=new THREE.Mesh(wg,swM); w.position.set(x,0,23.5); if(sg<0) w.scale.x=-1; w.receiveShadow=true; embG.add(w); }
    const ap=new THREE.Mesh(new THREE.PlaneGeometry(cutB-cutA-1.2,5),PM(0x8a8478,{r:0.85,noise:204,rep:4})); ap.rotation.x=-Math.PI/2; ap.position.set(10,0.028,23.5); ap.receiveShadow=true; embG.add(ap); }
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
  for(let i=0;i<10;i++){ const p=palm(i); p.position.set(-60+i*13+(i>=5?14:0),0.3,23.2); embG.add(p); }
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
  EM.queue=[]; for(let i=0;i<26;i++){ const p=person([0xd8d0c0,0x3a4a5a,0x8a6a4a,0xc8b8a0,0x5a3a2a][i%5],0.95,{skin:[0x8a6a52,0xa07a5a,0x6a4a3a][i%3]}); p.position.set(gateX+gateW/2+2+i*1.1+rnd(i)*0.3,0.3,fenceZ+2.6+rnd(i+4)*0.5); p.rotation.y=-Math.PI/2; embG.add(p); EM.queue.push(p); }
  EM.crowd=[]; for(let i=0;i<34;i++){ const p=person([0xe0dcd2,0x3a5a8a,0xc84a3a,0x2a2a2a,0xd8c8a0][i%5],0.95,{skin:[0x8a6a52,0xa07a5a,0x6a4a3a][i%3]}); p.position.set(-24+(i%12)*1.4+(Math.floor(i/12)%2)*0.7+(rnd(i)-0.5)*0.25,0.02,3+Math.floor(i/12)*1.6+(rnd(i+2)-0.5)*0.2); p.rotation.y=Math.atan2(-12-p.position.x,8-p.position.z); embG.add(p); EM.crowd.push(p); }
  EM.marines=[0,1,2].map(i=>{ const p=person(0x1c2230,1.0,{skin:[0x8a6a52,0x6a4a3a,0xa07a5a][i]}); const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.118,0.112,0.07,20),PM(0xe8e6e0,{r:0.5})); cap.position.set(0,1.79,0.0); p.add(cap); p.position.set(-12.9+i*0.0,0.02,9.2+i*0.9); p.rotation.y=-Math.PI/2; embG.add(p); return p; });
}
const ocean2=ocean; // the shared animated ocean is moved under the active set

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


/* ---------------------------------------------------------------- extra flags (Shield of the Americas members present at Mar-a-Lago) */
{ const _f2=flagTex2; flagTex2=function(kind){ const S=(g,c,y,h)=>{ g.fillStyle=c; g.fillRect(0,y,300,h); }; const star=(g,cx,cy,r,c)=>{ g.fillStyle=c; g.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, rr=k%2?r*0.4:r; g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); } g.closePath(); g.fill(); };
  const T={ ar:(g)=>{ S(g,'#74acdf',0,67); S(g,'#f0eee8',67,66); S(g,'#74acdf',133,67); g.fillStyle='#f0b428'; g.beginPath(); g.arc(150,100,16,0,7); g.fill(); },
    sv:(g)=>{ S(g,'#0f47af',0,67); S(g,'#f0eee8',67,66); S(g,'#0f47af',133,67); g.strokeStyle='#c8a850'; g.lineWidth=3; g.beginPath(); g.arc(150,100,15,0,7); g.stroke(); },
    bo:(g)=>{ S(g,'#d52b1e',0,67); S(g,'#f9e300',67,66); S(g,'#007934',133,67); },
    gy:(g)=>{ S(g,'#009e49',0,200); const tri=(c,l,cc)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(0,0); g.lineTo(l,100); g.lineTo(0,200); g.closePath(); g.fill(); }; tri('#f0eee8',300); tri('#fcd116',290); tri('#111111',160); tri('#ce1126',150); },
    pa:(g)=>{ g.fillStyle='#f0eee8'; g.fillRect(0,0,300,200); g.fillStyle='#d21034'; g.fillRect(150,0,150,100); g.fillStyle='#005293'; g.fillRect(0,100,150,100); star(g,75,50,22,'#005293'); star(g,225,150,22,'#d21034'); },
    do:(g)=>{ g.fillStyle='#f0eee8'; g.fillRect(0,0,300,200); g.fillStyle='#002d62'; g.fillRect(0,0,130,85); g.fillRect(170,115,130,85); g.fillStyle='#ce1126'; g.fillRect(170,0,130,85); g.fillRect(0,115,130,85); },
    tt:(g)=>{ g.fillStyle='#ce1126'; g.fillRect(0,0,300,200); g.save(); g.translate(150,100); g.rotate(Math.atan2(200,300)); g.fillStyle='#f0eee8'; g.fillRect(-200,-34,400,68); g.fillStyle='#111'; g.fillRect(-200,-24,400,48); g.restore(); },
    py:(g)=>{ S(g,'#d52b1e',0,67); S(g,'#f0eee8',67,66); S(g,'#0038a8',133,67); g.strokeStyle='#0038a8'; g.lineWidth=3; g.beginPath(); g.arc(150,100,14,0,7); g.stroke(); } };
  if(!T[kind]) return _f2(kind); return canvasTex(300,200,T[kind]); }; }

/* ---------------------------------------------------------------- F) Mar-a-Lago, Palm Beach, at night (Mediterranean-revival house, tower, palms) */
const MAL=V(-3000,0,3000); const malG=new THREE.Group(); malG.position.copy(MAL); scene.add(malG);
const ML={};
{ const lawn=new THREE.Mesh(new THREE.PlaneGeometry(500,400),PM(0x34502a,{r:0.95,noise:501,rep:60,bump:0.3})); lawn.rotation.x=-Math.PI/2; lawn.receiveShadow=true; malG.add(lawn);
  const drive=new THREE.Mesh(new THREE.PlaneGeometry(9,90),PM(0xb8ae98,{r:0.9,noise:502,rep:20,bump:0.4})); drive.rotation.x=-Math.PI/2; drive.position.set(0,0.02,40); drive.receiveShadow=true; malG.add(drive);
  const forecourt=new THREE.Mesh(new THREE.PlaneGeometry(46,16),PM(0xc0b6a0,{r:0.9,noise:503,rep:12,bump:0.4})); forecourt.rotation.x=-Math.PI/2; forecourt.position.set(0,0.025,4); forecourt.receiveShadow=true; malG.add(forecourt);
  const stucco=PM(0xe4d6b6,{r:0.88,noise:504,rep:6,bump:0.35}), trim=PM(0xcfc0a0,{r:0.8}), tile=PM(0xa8502e,{r:0.75,noise:505,rep:18,bump:0.8});
  // facade texture: arched windows (warm, lit from inside) + wall; emissive map only on the glass
  const facade=(w,h,cols,rows,seed)=>{ const mk=(lit)=>canvasTex(1024,Math.round(1024*h/w),(g,W,H)=>{ g.fillStyle=lit?'#000':'#e4d6b6'; g.fillRect(0,0,W,H); const cw=W/cols, rh=H/rows;
      for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const x=c*cw+cw*0.28, y=r*rh+rh*0.22, ww=cw*0.44, hh=rh*0.62; const on=rnd(seed+r*31+c)<0.8;
        g.beginPath(); g.moveTo(x,y+hh); g.lineTo(x,y+ww/2); g.arc(x+ww/2,y+ww/2,ww/2,Math.PI,0); g.lineTo(x+ww,y+hh); g.closePath();
        if(lit){ g.fillStyle=on?'#ffc27a':'#000'; g.fill(); } else { g.fillStyle='#3a2a1a'; g.fill(); g.strokeStyle='#c8b896'; g.lineWidth=cw*0.05; g.stroke(); g.strokeStyle='#5a4228'; g.lineWidth=2; g.beginPath(); g.moveTo(x+ww/2,y+ww*0.1); g.lineTo(x+ww/2,y+hh); g.moveTo(x,y+hh*0.55); g.lineTo(x+ww,y+hh*0.55); g.stroke(); } } });
    const m=new THREE.MeshStandardMaterial({map:mk(false),emissiveMap:mk(true),emissive:0xffffff,emissiveIntensity:0.9,roughness:0.85}); return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); };
  const gable=(L,W,h,m)=>{ const sh=new THREE.Shape(); sh.moveTo(-W/2-0.6,0); sh.lineTo(0,h); sh.lineTo(W/2+0.6,0); sh.closePath(); const ge=new THREE.ExtrudeGeometry(sh,{depth:L+1.2,bevelEnabled:false}); ge.translate(0,0,-(L+1.2)/2); const r=new THREE.Mesh(ge,m); r.rotation.y=Math.PI/2; r.castShadow=r.receiveShadow=true; return r; };
  const block=(x,z,w,d,h,rot=0,seed=1)=>{ const g=new THREE.Group(); g.add(rbox(w,h,d,0.1,stucco).translateY(h/2)); g.add(rbox(w+0.5,0.35,d+0.5,0.06,trim).translateY(h+0.17));
    const rf=gable(w,d,d*0.32,tile); rf.position.y=h+0.34; g.add(rf);
    const cols=Math.max(2,Math.round(w/3.4)), rows=Math.max(1,Math.round(h/4.2)); const f=facade(w-0.6,h-0.8,cols,rows,seed); f.position.set(0,h/2+0.1,d/2+0.012); g.add(f);
    g.position.set(x,0,z); g.rotation.y=rot; malG.add(shadowAll(g)); return g; };
  block(0,-12,58,18,9.6,0,3); block(-36,2,14,30,8.4,0,7); block(36,2,14,30,8.4,0,9);
  for(const s of [-1,1]){ const f=facade(29,7.6,8,2,s>0?13:17); f.position.set(s*(36-7-0.012),4.3,2); f.rotation.y=-s*Math.PI/2; malG.add(f); }
  // loggia: arcade of columns along the main block, roof terrace above it
  const LZ=-12+9+2.6; malG.add(rbox(40,0.5,5.2,0.08,trim).translateY(4.6).translateZ(LZ));
  for(let i=0;i<=10;i++){ const x=-20+i*4; malG.add(cyl(0.32,0.36,4.35,trim,x,2.17,LZ+2.3,16)); const cap=rbox(0.9,0.3,0.9,0.05,trim); cap.position.set(x,4.2,LZ+2.3); malG.add(cap); }
  for(let i=0;i<10;i++){ const x=-18+i*4; const pts=[]; for(let k=0;k<=16;k++){ const a=Math.PI*k/16; pts.push(V(x+Math.cos(a)*1.65,3.3+Math.sin(a)*0.9,LZ+2.3)); } malG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.16,8),trim)); }
  // tower: square shaft with an arched belvedere and a pyramid tile roof
  const TW=new THREE.Group(); TW.add(rbox(8,22,8,0.1,stucco).translateY(11)); TW.add(rbox(8.8,0.4,8.8,0.06,trim).translateY(22.2));
  for(let k=0;k<4;k++){ const a=k*Math.PI/2; for(let j=-1;j<=1;j++){ const ar=new THREE.Mesh(new THREE.PlaneGeometry(1.5,3.2),new THREE.MeshStandardMaterial({color:0x2a1c10,emissive:0xffb060,emissiveIntensity:0.35,roughness:0.8})); ar.position.set(Math.sin(a)*4.012+Math.cos(a)*j*2.3,19.6,Math.cos(a)*4.012-Math.sin(a)*j*2.3); ar.rotation.y=a; TW.add(ar);
      const top=new THREE.Mesh(new THREE.CircleGeometry(0.75,20,0,Math.PI),ar.material); top.position.copy(ar.position).add(V(0,1.6,0)); top.rotation.y=a; TW.add(top); } }
  const pyr=new THREE.Mesh(new THREE.ConeGeometry(6.6,4.6,4),tile); pyr.rotation.y=Math.PI/4; pyr.position.y=22.4+2.3; TW.add(pyr); const fin=new THREE.Mesh(new THREE.SphereGeometry(0.3,12,10),PM(0xc8a850,{r:0.3,m:0.9})); fin.position.y=27.2; TW.add(fin);
  TW.position.set(0,0,-13); malG.add(shadowAll(TW));
  // entrance: arched doorway with lit lantern, steps
  const door=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.6),new THREE.MeshStandardMaterial({color:0x4a2a14,emissive:0xffa050,emissiveIntensity:0.08,roughness:0.5,map:canvasTex(240,360,(g,w,h)=>{ g.fillStyle='#6a4024'; g.fillRect(0,0,w,h); g.strokeStyle='#3a2010'; g.lineWidth=6; for(const x of [10,124]) for(const y of [60,200]) g.strokeRect(x,y,106,120); g.fillStyle='#e8b060'; g.fillRect(10,8,220,40); g.fillStyle='#c8a050'; g.beginPath(); g.arc(112,190,6,0,7); g.arc(128,190,6,0,7); g.fill(); })})); door.position.set(0,1.95,LZ+0.02-2.6+0.012+0.0); malG.add(door);
  for(let k=0;k<3;k++) malG.add(rbox(8-k*1.2,0.16,1.0,0.03,trim).translateY(0.08+k*0.16).translateZ(LZ+3.3-k*0.4));
  // palms along the drive and around the forecourt, each with a ground uplight (small housing; the light itself is a few shared point lights)
  ML.palms=[]; for(let i=0;i<14;i++){ const s=i%2?1:-1; const p=MD.palm({seed:i+31,H:9+((i*5)%4)*0.6,lean:0.35}); p.position.set(s*7.5,0,16+Math.floor(i/2)*9); p.rotation.y=i; malG.add(p); ML.palms.push(p);
    const up=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.14,0.12,12),PM(0x1a1a1c,{r:0.4,m:0.6})); up.position.set(s*7.5+s*-0.7,0.06,16+Math.floor(i/2)*9); malG.add(up); const gl=new THREE.Mesh(new THREE.CircleGeometry(0.09,12),glowM(0xffe0b0,1.2)); gl.rotation.x=-Math.PI/2; gl.position.copy(up.position).add(V(0,0.061,0)); malG.add(gl); }
  for(let i=0;i<6;i++){ const p=MD.palm({seed:i+61,H:11+i%3,lean:0.4}); p.position.set(-26+i*10.4+(i>2?0:0),0,-24-rnd(i)*4); malG.add(p); }
  // hedges, lamp posts, flagpole with a large US flag
  for(const s of [-1,1]) malG.add(rbox(1.2,1.1,70,0.3,PM(0x24401e,{r:0.95,noise:506,rep:8,bump:1.0})).translateX(s*11).translateY(0.55).translateZ(48));
  ML.lamps=[]; for(let i=0;i<8;i++){ const s=i%2?1:-1; const l=new THREE.Group(); l.add(cyl(0.07,0.1,3.4,PM(0x1a1a1c,{r:0.4,m:0.7}),0,1.7,0,10)); l.add(rbox(0.36,0.5,0.36,0.04,PM(0x1a1a1c,{r:0.4,m:0.7})).translateY(3.6)); const gb=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.4,0.28),glowM(0xffd8a0,0.7)); gb.position.y=3.6; l.add(gb); l.position.set(s*5.2,0,20+Math.floor(i/2)*16); malG.add(shadowAll(l)); }
  const uf=poleFlag('us',22,6.2); uf.position.set(-24,0,12); malG.add(uf); ML.flag=uf;
  // guests' SUVs in the forecourt
  ML.suvs=[0,1,2,3].map(i=>{ const c=MD.suv({color:0x0c0d0f,plate:'GOV '+(210+i*7)}); c.position.set(-12+i*7.6,0,7.5); c.rotation.y=0.15*(i%2?1:-1); malG.add(c); return c; });
  for(let i=0;i<5;i++){ const p=person(0x1c1e22,1.0); p.position.set(-9+i*4.4,0.03,10.8+rnd(i)*0.6); p.rotation.y=Math.PI+(rnd(i+3)-0.5); malG.add(p); }
}

/* ---------------------------------------------------------------- G) the signing dinner room at Mar-a-Lago */
const SGN=V(-3000,0,-3000); const sgG=new THREE.Group(); sgG.position.copy(SGN); scene.add(sgG);
const SG={};
{ const W=24,D=18,H=6.6; const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0x5a3a26,{r:0.35,cc:0.6,noise:511,rep:10,bump:0.15})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; sgG.add(fl);
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(16,8),PM(0x6a2a24,{r:0.95,noise:512,rep:6,bump:0.2})); rug.rotation.x=-Math.PI/2; rug.position.set(0,0.01,-2); rug.receiveShadow=true; sgG.add(rug);
  const wallM=PM(0xeadcc0,{r:0.8,noise:513,rep:3,bump:0.15}), gold=PM(0xc8a050,{r:0.3,m:0.9}), ceilM=PM(0xf0e6d0,{r:0.85});
  const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),wallM); back.position.set(0,H/2,-D/2); back.receiveShadow=true; sgG.add(back);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(D,H),wallM); sw.rotation.y=-s*Math.PI/2; sw.position.set(s*W/2,H/2,0); sw.receiveShadow=true; sgG.add(sw); }
  const front=new THREE.Mesh(new THREE.PlaneGeometry(W,H),wallM); front.position.set(0,H/2,D/2); front.rotation.y=Math.PI; sgG.add(front);
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,D),ceilM); ce.rotation.x=Math.PI/2; ce.position.y=H; sgG.add(ce);
  // gilded pilasters and panel mouldings on the back and side walls, crown moulding, skirting
  for(let i=0;i<=8;i++){ const x=-W/2+i*W/8; sgG.add(rbox(0.36,H-0.6,0.12,0.03,gold).translateX(x).translateY((H-0.6)/2+0.3).translateZ(-D/2+0.06)); }
  for(let i=0;i<8;i++){ const x=-W/2+W/16+i*W/8; for(const [y,h] of [[1.0,0.9],[3.6,3.2]]){ const fr=new THREE.Group(); for(const [dx,dy,w,hh] of [[0,h/2,1.9,0.05],[0,-h/2,1.9,0.05],[-0.95,0,0.05,h],[0.95,0,0.05,h]]) fr.add(rbox(w,hh,0.04,0.01,gold).translateX(dx).translateY(dy)); fr.position.set(x,y,-D/2+0.03); sgG.add(fr); } }
  for(const s of [-1,1]) for(let i=0;i<6;i++){ const z=-D/2+1.5+i*3; sgG.add(rbox(0.12,H-0.6,0.36,0.03,gold).translateX(s*(W/2-0.06)).translateY((H-0.6)/2+0.3).translateZ(z)); }
  sgG.add(rbox(W,0.3,0.2,0.04,gold).translateY(H-0.15).translateZ(-D/2+0.1)); sgG.add(rbox(W,0.22,0.06,0.02,PM(0x3a2416,{r:0.5})).translateY(0.11).translateZ(-D/2+0.03));
  // tall windows with drapes on the left wall (night outside)
  for(let i=0;i<4;i++){ const z=-6+i*4.2; const win=new THREE.Mesh(new THREE.PlaneGeometry(1.6,3.6),PM(0x0c1424,{r:0.1,m:0.2})); win.rotation.y=Math.PI/2; win.position.set(-W/2+0.02,2.6,z); sgG.add(win);
    for(const d of [-1,1]){ const dr=rbox(0.14,4.4,0.7,0.06,PM(0x8a2a28,{r:0.9,sheen:0.6})); dr.position.set(-W/2+0.12,2.6,z+d*1.05); sgG.add(dr); } sgG.add(rbox(0.2,0.24,3.0,0.04,gold).translateX(-W/2+0.12).translateY(4.92).translateZ(z)); }
  // chandeliers: central stem, gilt frame, rings of candle bulbs and crystal drops
  SG.ch=[]; for(const x of [-5,5]){ const c=new THREE.Group(); c.add(cyl(0.02,0.02,1.2,gold,0,H-0.6,0,8)); c.add(cyl(0.16,0.05,0.5,gold,0,H-1.4,0,16));
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.75,0.03,8,48),gold); ring.rotation.x=Math.PI/2; ring.position.y=H-1.6; c.add(ring); const ring2=ring.clone(); ring2.scale.setScalar(0.55); ring2.position.y=H-1.3; c.add(ring2);
    const bulbM=glowM(0xffe2b0,1.3), crys=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.05,transmission:0.6,thickness:0.05,ior:1.5,clearcoat:1});
    for(let k=0;k<12;k++){ const a=k/12*Math.PI*2; const cx=Math.cos(a)*0.75, cz=Math.sin(a)*0.75; c.add(cyl(0.02,0.02,0.12,PM(0xf4eee0,{r:0.5}),cx,H-1.52,cz,8)); const b=new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8),bulbM); b.scale.y=1.4; b.position.set(cx,H-1.42,cz); c.add(b);
      const dp=new THREE.Mesh(new THREE.OctahedronGeometry(0.04),crys); dp.scale.y=1.8; dp.position.set(cx*1.02,H-1.72,cz*1.02); c.add(dp); }
    for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; const b=new THREE.Mesh(new THREE.SphereGeometry(0.03,10,8),bulbM); b.scale.y=1.4; b.position.set(Math.cos(a)*0.41,H-1.18,Math.sin(a)*0.41); c.add(b); }
    c.position.x=x; c.position.z=-2; sgG.add(c); SG.ch.push(c); }
  // the long table (white cloth: top + short drop so the delegates' knees fit under it), legs at the ends
  const TZ=-2.6, TL=10.6, TD=1.3; SG.TZ=TZ; const cloth=PM(0xd4cec2,{r:0.9,sheen:0.3});
  sgG.add(rbox(TL,0.05,TD,0.02,cloth).translateY(0.755).translateZ(TZ));
  sgG.add(rbox(TL,0.16,0.012,0.004,cloth).translateY(0.7).translateZ(TZ-(TD/2+0.006)));
  sgG.add(rbox(TL+0.024,0.76,0.012,0.004,cloth).translateY(0.40).translateZ(TZ+TD/2+0.006)); for(const s of [-1,1]) sgG.add(rbox(0.012,0.76,TD,0.004,cloth).translateX(s*(TL/2+0.006)).translateY(0.40).translateZ(TZ));
  for(let k=0;k<=24;k++) sgG.add(rbox(0.006,0.74,0.02,0.003,PM(0xc8c2b6,{r:0.9})).translateX(-TL/2+k*TL/24).translateY(0.40).translateZ(TZ+TD/2+0.014));
  for(const x of [-TL/2+0.3,TL/2-0.3]) for(const z of [-TD/2+0.15,TD/2-0.15]) sgG.add(cyl(0.04,0.03,0.62,PM(0x3a2416,{r:0.4,cc:0.5}),x,0.31,TZ+z,10));
  // nine leaders seated behind the table, facing the room (+z); tent cards, leather folders, pens, water glasses
  const seats=[['PANAMÁ',0x22262e,{}],['BOLIVIA',0x2a2e3a,{}],['GUYANA',0x1e222a,{skin:0x6a4a3a}],['ARGENTINA',0x1a1c22,{style:'long',hair:0x3a2618,skin:0xdcb294}],['ESTADOS UNIDOS',0x1a2238,{hair:0xc09a48,skin:0xe0b898,tie:0xb01828,style:'short'}],
    ['EL SALVADOR',0x1c1e22,{hair:0x1a1410,skin:0xb08060,style:'short'}],['TRINIDAD Y TOBAGO',0x3a3050,{female:true,skin:0x7a5440,hair:0x1a1410,style:'bun'}],['REP. DOMINICANA',0x22262e,{style:'bald'}],['PARAGUAY',0x2a2e3a,{}]];
  SG.seat=[]; SG.cards=[];
  seats.forEach(([nm,top,ho],i)=>{ const x=-4.4+i*1.1, z=TZ-TD/2-0.36; const s=MD.seated({chairOpts:{style:'conference',color:0x8a1e22,frame:0xc8a050},humanOpts:Object.assign({seed:300+i,top,hands:'table',tableY:0.78,tie:[0x7a2028,0x1a3a6a,0x5a5a62][i%3]},ho)});
    s.position.set(x,0,z); sgG.add(s); SG.seat.push(s);
    const tc=MD.tentCard(nm,nm.length>12?0.44:0.34); tc.position.set(x,0.78,TZ+TD/2-0.18); sgG.add(tc); SG.cards.push(tc);
    if(i!==4){ const fo=new THREE.Group(); fo.add(rbox(0.5,0.012,0.34,0.004,PM(0x3a1a12,{r:0.45,cc:0.4}))); const pg=new THREE.Mesh(new THREE.PlaneGeometry(0.21,0.29),PM(0xd8d2c4,{r:0.85})); pg.rotation.x=-Math.PI/2; pg.position.set(0.118,0.0075,0); fo.add(pg);
    const pg2=pg.clone(); pg2.position.x=-0.118; fo.add(pg2); fo.position.set(x,0.786,TZ-0.08); fo.rotation.y=0; sgG.add(fo);
    const pen=new THREE.Group(); const pb=cyl(0.0055,0.0055,0.14,PM(0x0c0c0e,{r:0.25,cc:1}),0,0,0,10); pen.add(pb); pen.add(cyl(0.0058,0.0058,0.012,gold,0,0.05,0,10)); pen.rotation.z=Math.PI/2; pen.rotation.y=0.4; pen.position.set(x+0.3,0.792+0.0055,TZ-0.02); sgG.add(pen); }
    const gl=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.03,0.12,20,1,true),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.05,transmission:0.9,thickness:0.01,ior:1.45,side:THREE.DoubleSide})); gl.position.set(x-0.36,0.78+0.06,TZ+0.25); sgG.add(gl); });
  // the declaration open in front of the US seat (close-up beat)
  const DOCT=canvasTex(1100,1420,(g,w,h)=>{ g.fillStyle='#ddd6c6'; g.fillRect(0,0,w,h); g.fillStyle='#1a1a1a'; g.textAlign='center'; g.font='700 50px "Barlow Condensed"'; g.fillText('JOINT DECLARATION ON CUBA',w/2,120); g.font='500 30px "IBM Plex Mono"'; g.fillText('Shield of the Americas · Palm Beach, Florida',w/2,170);
    g.textAlign='left'; g.font='400 33px Georgia, serif'; const P=['We, the Heads of State and Government of the','countries participating in the Shield of the','Americas, recognize the security concerns','expressed by the United States regarding the','reported development of drone and missile','capabilities in Cuba.','','We reaffirm our shared commitment to','addressing threats to peace and security in','the Western Hemisphere.','','We stand with the Cuban people in their','aspirations for freedom, and we issue a call on','the Cuban regime to refrain from escalating','violence against its own people or any member','nation or citizens of the Shield of the Americas.'];
    P.forEach((s,i)=>g.fillText(s,90,270+i*52));
    g.strokeStyle='#22304a'; g.lineWidth=3; for(let k=0;k<3;k++){ const y=1200+(k>1?90:0), x=90+(k%2)*480; g.beginPath(); for(let j=0;j<=40;j++){ const u=j/40; g.lineTo(x+u*300,y-10+Math.sin(u*17+k)*14*(1-u*0.5)+Math.sin(u*5+k*2)*8); } g.stroke(); g.fillStyle='#555'; g.font='400 22px "IBM Plex Mono"'; g.fillRect(x,y+18,320,1.5); } });
  const doc=new THREE.Mesh(new THREE.PlaneGeometry(0.25,0.3227),new THREE.MeshStandardMaterial({map:DOCT,roughness:0.8})); doc.rotation.x=-Math.PI/2; doc.position.set(0,0.7865+0.0005,TZ+0.06); sgG.add(doc); SG.doc=doc;
  // highlight bars (brand blue) over the two key passages, grown in the close-up beat; uv rows: drone line = rows 4-5, violence = rows 13-15
  const hl=(r0,r1)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x3d8bff,transparent:true,opacity:0.28,depthWrite:false})); m.rotation.x=-Math.PI/2; const y0=(270+r0*52-36)/1420, y1=(270+r1*52+10)/1420; m.userData={y0,y1}; m.scale.set(0.001,0.3227*(y1-y0),1); m.position.set(0,0.7875,TZ+0.06-0.3227/2+0.3227*(y0+y1)/2); sgG.add(m); return m; };
  SG.hl1=hl(4,5); SG.hl2=hl(13,15);
  // indoor flag stands behind the table (gilt pole, eagle-less ball finial, weighted base)
  const kinds=['pa','bo','gy','ar','us','sv','tt','do','py']; SG.flags=[];
  kinds.forEach((k,i)=>{ const f=FLG.indoorFlag(k,{h:3.05,L:1.75,seed:i}); f.position.set(-5.3+i*1.1+(i>=4?0.55:0),0,-D/2+1.0); sgG.add(f); SG.flags.push(f); });
  // lectern at the end of the room for Trump's remarks (+ two US flags), the standing speaker
  const lec=MD.lectern({wood:0x4a2c1a}); lec.position.set(8.4,0,-5.4); lec.rotation.y=-Math.PI/2-0.5; sgG.add(lec); SG.lec=lec;
  { const fr=V(-Math.sin(0.5),0,Math.cos(0.5)), sd=V(Math.cos(0.5),0,Math.sin(0.5)); SG.front=fr; for(const dx of [-1.2,1.2]){ const f=FLG.indoorFlag('us',{h:2.7,L:1.55,seed:dx<0?1:2,dir:dx<0?1:-1}); f.position.set(8.4-fr.x*1.5+sd.x*dx,0,-5.4-fr.z*1.5+sd.z*dx); f.rotation.y=-0.5; sgG.add(f); } }
  const tr=MD.human({seed:304,top:0x1a2238,hair:0xd8c08a,skin:0xe0b898,tie:0xb01828,style:'short',h:1.9}); const dirL=V(Math.sin(-0.5),0,Math.cos(-0.5)); tr.position.set(8.4-dirL.x*0.62,0,-5.4-dirL.z*0.62); tr.rotation.y=-0.5; sgG.add(tr); SG.tr=tr;
  // guests and staff standing along the right wall
  for(let i=0;i<6;i++){ const p=person([0x1c1e22,0x2a2e3a,0x22262e][i%3],1.0); p.position.set(10.6,0,-1+i*1.3); p.rotation.y=-Math.PI/2+0.4; sgG.add(p); }
  // press: two TV cameras on tripods at the back of the room
  const chairM=PM(0x2a2c30,{r:0.5,m:0.3}); SG.cams=[]; for(const x of [-3,3]){ const tg=new THREE.Group(); const head=V(0,1.55,0); for(let k=0;k<3;k++){ const a=k/3*Math.PI*2; tg.add(link(head,V(Math.cos(a)*0.55,0,Math.sin(a)*0.55),0.02,chairM)); }
    tg.add(rbox(0.5,0.32,0.26,0.05,PM(0x1a1a1c,{r:0.4})).translateY(1.55+0.16+0.02)); const lens=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.1,0.32,18),PM(0x101010,{r:0.3})); lens.rotation.x=Math.PI/2; lens.position.set(0,1.75,-0.28); tg.add(lens); tg.position.set(x,0,6.5); sgG.add(shadowAll(tg)); SG.cams.push(tg); }
}

/* ---------------------------------------------------------------- H) Cuban troops on alert on the Malecón (added to the Malecón set) */
EM.troops=[]; { const olive=0x4a5236;
  for(let i=0;i<16;i++){ const p=MD.soldier({col:olive,legs:0x454c30,seed:700+i,skin:[0x8a6a52,0xa07a5a,0x6a4a3a,0xc89a78][i%4],h:1.74+((i*7)%5)*0.02}); const r=Math.floor(i/8); p.position.set(34+(i%8)*1.5,0.02,9+r*1.6); p.rotation.y=0; embG.add(p); EM.troops.push(p); }
  const tk=MD.truck({kind:'army',color:0x4a5236}); tk.position.set(50,0,31.2); tk.rotation.y=Math.PI; embG.add(tk); EM.troops.push(tk);
  const tk2=MD.truck({kind:'army',color:0x4a5236}); tk2.position.set(28,0,31.2); tk2.rotation.y=Math.PI; embG.add(tk2); EM.troops.push(tk2); }

/* ---------------------------------------------------------------- I) 1962: US destroyer on the quarantine line, a Soviet freighter on the horizon */
const SEA=V(3000,0,-3000); const seaG=new THREE.Group(); seaG.position.copy(SEA); scene.add(seaG);
const SE={};
{ const grey=PM(0x7a8288,{r:0.55,m:0.35}), dgrey=PM(0x5a6066,{r:0.6,m:0.3});
  const s=MD.hullSpec({L:114,B:12.4,T:4.2,D:7.6,sheer:3.2,bowStart:0.68,flareStart:0.8,rake:3.0}); const dd=new THREE.Group(); dd.add(MD.hullMesh(s,{cols:[0x6a2a24,0x1a1c1e,0x7a8288],boot:[-0.05,0.3]})); dd.add(MD.deckMesh(s,PM(0x5a5e62,{r:0.85}),{lift:0.002}));
  const dk=u=>s.dk(u); const X=u=>(u-0.5)*114;
  // superstructure: forward deckhouse + bridge, two funnels, aft deckhouse; gun mounts fore and aft; tripod mast with radar
  const sup=(u,l,w,h,y0)=>{ const b=rbox(l,h,w,0.25,grey); b.position.set(X(u),y0+h/2,0); dd.add(b); return b; };
  sup(0.62,22,9,3.2,dk(0.62)); sup(0.645,10,7.4,3.0,dk(0.62)+3.2); const br=rbox(6,1.6,8,0.2,dgrey); br.position.set(X(0.66),dk(0.62)+6.2+0.8,0); dd.add(br);
  const bw=new THREE.Mesh(new THREE.PlaneGeometry(7.6,0.7),PM(0x12161a,{r:0.1,m:0.3})); bw.rotation.y=Math.PI/2; bw.position.set(X(0.66)+3.01,dk(0.62)+7.0,0); dd.add(bw);
  for(const u of [0.5,0.4]){ const f=new THREE.Mesh(new THREE.CylinderGeometry(1.7,2.0,7.5,20),grey); f.scale.z=0.7; f.position.set(X(u),dk(u)+3.2+3.75,0); dd.add(f); const cap=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.75,0.4,20),PM(0x1a1a1c,{r:0.6})); cap.scale.z=0.7; cap.position.set(X(u),dk(u)+3.2+7.6,0); dd.add(cap); }
  sup(0.45,26,8,3.2,dk(0.45)); sup(0.24,14,8,3.0,dk(0.24));
  const mount=(u,flip)=>{ const g=new THREE.Group(); const tur=rbox(4.4,2.4,4.0,0.6,grey); tur.position.y=1.2; g.add(tur); for(const z of [-0.8,0.8]){ const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.18,6.2,12),dgrey); bar.rotation.z=Math.PI/2; bar.position.set(flip*3.6,1.5,z); g.add(bar); }
    g.add(cyl(2.1,2.1,0.3,dgrey,0,0.15,0,24)); g.position.set(X(u),dk(u),0); dd.add(g); };
  mount(0.8,1); mount(0.73,1); mount(0.14,-1);
  const mY=dk(0.6)+6.2; for(const [dx,dz] of [[1.6,0],[-1.2,1.4],[-1.2,-1.4]]) dd.add(link(V(X(0.6)+dx,mY,dz),V(X(0.6),mY+11,0),0.12,dgrey));
  dd.add(rbox(0.3,0.3,5,0.05,dgrey).translateX(X(0.6)).translateY(mY+9).translateZ(0)); const rad=rbox(0.3,1.2,4.2,0.05,PM(0x2a2e32,{r:0.5,m:0.4})); rad.position.set(X(0.6),mY+11.6,0); dd.add(rad); SE.rad=rad;
  const hn=texPlane(signTex('',{w:256,h:128,bg:'rgba(0,0,0,0)',fg:'#e8e4dc'}),1,1); hn.visible=false;
  dd.position.set(0,-0.2,0); seaG.add(shadowAll(dd)); SE.dd=dd;
  // freighter far off (cargo crates on deck)
  const fs=MD.hullSpec({L:140,B:18,T:6,D:9,sheer:2,bowStart:0.75,flareStart:0.85,rake:4}); const fr=new THREE.Group(); fr.add(MD.hullMesh(fs,{cols:[0x5a2a22,0x2a2a2c,0x3a3c3e]})); fr.add(MD.deckMesh(fs,PM(0x4a4a4a,{r:0.9}),{lift:0.002}));
  fr.add(rbox(14,10,15,0.4,PM(0xd8d4c8,{r:0.7})).translateX(-50).translateY(fs.dk(0.15)+5)); for(let k=0;k<4;k++) fr.add(rbox(14,3.2,12,0.2,PM(0x6a5a44,{r:0.9})).translateX(-22+k*20).translateY(fs.dk(0.5)+1.6));
  for(let k=0;k<3;k++) fr.add(cyl(0.3,0.4,14,dgrey,-26+k*24,fs.dk(0.5)+7,0,10));
  fr.position.set(-160,-0.3,-620); fr.rotation.y=0.35; seaG.add(shadowAll(fr)); SE.fr=fr;
}

/* ---------------------------------------------------------------- J) OAS Council, Washington, 23 October 1962 (horseshoe, delegates; shown in sepia) */

/* ---------------------------------------------------------------- J) OAS Council 1962 (body below) */
const OAS={cards:[],seats:[]}; const ONU=V(3000,0,3000); const onuG=new THREE.Group(); onuG.position.copy(ONU); scene.add(onuG);
{ const W=40,D=34,H=11; const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0x5a6272,{r:0.9,noise:401,rep:10,bump:0.2})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; onuG.add(fl);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),PM(0x5a3a22,{r:0.55,noise:403,rep:6,bump:0.2})); back.position.set(0,H/2,-D/2); onuG.add(back);
  for(let i=0;i<=10;i++) onuG.add(rbox(0.24,H,0.1,0.02,PM(0x3a2414,{r:0.5})).translateX(-W/2+i*W/10).translateY(H/2).translateZ(-D/2+0.05));
  const osg=texPlane(signTex(['CONSEJO DE LA ORGANIZACIÓN','DE LOS ESTADOS AMERICANOS'],{w:1600,h:300,bg:'#5a3a22',fg:'#e0c890',font:'700 100px "Barlow Condensed"'}),12,2.25); osg.position.set(0,7.2,-D/2+0.11); onuG.add(osg);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(D,H),PM(0xc8b890,{r:0.8,noise:402,rep:4,bump:0.3})); sw.rotation.y=-s*Math.PI/2; sw.position.set(s*W/2,H/2,0); onuG.add(sw); }
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0xd8d0c0,{r:0.9})); ce.rotation.x=Math.PI/2; ce.position.y=H; onuG.add(ce);
  // horseshoe table (centre (0,2), opening toward +z): thin wood top at y 0.76 on legs, modesty panel set back near the inner edge,
  // so the delegates' knees go under the top; delegates sit on swivel chairs outside the outer edge, facing the centre
  const R1=8.8,R0=7.8, a0=-Math.PI*0.06, a1=Math.PI*1.06, C=V(0,0,2);
  const sh=new THREE.Shape(); sh.absarc(0,0,R1,a0,a1,false); sh.absarc(0,0,R0,a1,a0,true); sh.closePath();
  const topM=PM(0x6a4a2a,{r:0.4,cc:0.5}); const tp=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:0.05,bevelEnabled:false,curveSegments:96}),topM); tp.rotation.x=-Math.PI/2; tp.position.set(0,0.71,2); tp.castShadow=tp.receiveShadow=true; onuG.add(tp);
  const edge=new THREE.Mesh(new THREE.CylinderGeometry(R1,R1,0.05,128,1,true,a0+Math.PI/2,a1-a0),PM(0x4a3018,{r:0.45,side:THREE.DoubleSide})); edge.position.set(0,0.735,2); onuG.add(edge);
  const pnl=new THREE.Mesh(new THREE.CylinderGeometry(R0+0.1,R0+0.1,0.6,128,1,true,a0+Math.PI/2,a1-a0),PM(0xd0ccc0,{r:0.75,side:THREE.DoubleSide})); pnl.position.set(0,0.4,2); pnl.receiveShadow=true; onuG.add(pnl);
  const legM=PM(0x2a2c30,{r:0.4,m:0.7});
  for(let k=0;k<=10;k++){ const a=mix(a0+0.02,a1-0.02,k/10); for(const rr of [R0+0.16,R1-0.12]){ if(rr>R1-0.2 && k%5) continue; onuG.add(cyl(0.035,0.035,0.7,legM,Math.cos(a)*rr,0.355,2-Math.sin(a)*rr,10)); } }
  const names=['ARGENTINA','BOLIVIA','BRASIL','CHILE','COLOMBIA','ECUADOR','ESTADOS UNIDOS','MÉXICO','PANAMÁ','PERÚ','URUGUAY','VENEZUELA','HAITÍ','PARAGUAY','HONDURAS']; OAS.names=names;
  for(let i=0;i<15;i++){ const a=mix(a0+0.1,a1-0.1,i/14); const ca=Math.cos(a), sa=Math.sin(a); const d=V(-ca,0,sa); const yaw=Math.atan2(d.x,d.z);
    const Rs=R1+0.34; const s=MD.seated({chairOpts:{style:'conference',color:0x2a3a5a},humanOpts:{seed:i+20,top:[0x1e222a,0x2a2e3a,0x3a2a2a,0x22262e][i%4],hands:'table',tableY:0.76,female:i%4===1}});
    s.position.set(ca*Rs,0,2-sa*Rs); s.rotation.y=yaw; onuG.add(s); OAS.seats.push(s);
    const mic=MD.deskMic(); const Rm=R1-0.5; mic.position.set(ca*Rm+(-sa)*0.18*0,0.76,2-sa*Rm); mic.rotation.y=yaw+Math.PI; mic.position.x+=Math.cos(a+Math.PI/2)*0.25; mic.position.z-=Math.sin(a+Math.PI/2)*0.25; onuG.add(mic);
    const tc=MD.tentCard(names[i],names[i].length>9?0.44:0.36); OAS.cards.push(tc); const Rt=R0+0.14; tc.position.set(ca*Rt,0.76,2-sa*Rt); tc.rotation.y=yaw; onuG.add(tc);
    const pap=new THREE.Mesh(new THREE.PlaneGeometry(0.21,0.297),PM(0xdcd8cc,{r:0.8})); pap.rotation.x=-Math.PI/2; pap.rotation.z=-yaw+0.1*(i%2?1:-1); const Rp=R1-0.28; pap.position.set(ca*Rp,0.762,2-sa*Rp); onuG.add(pap); }
  for(let i=0;i<4;i++){ const pn=new THREE.Mesh(new THREE.PlaneGeometry(6,1.2),glowM(0xfff4e0,1.0)); pn.rotation.x=Math.PI/2; pn.position.set(-12+i*8,H-0.01,0); onuG.add(pn); }
  for(let i=0;i<14;i++){ const ch=MD.chair({style:'stack',color:0x2a3a5a}); ch.position.set(-13+i*2,0,16.5); ch.rotation.y=Math.PI; onuG.add(ch); }
}


/* ---------------------------------------------------------------- FX list */
const FXL=[...PT.smoke,PT.fire];

/* ---------------------------------------------------------------- K) Río de Janeiro, 2 de septiembre de 1947: despacho con vistas a la bahía, mesa y el tratado */
const RIO=V(-3000,0,3000); const rioG=new THREE.Group(); rioG.position.copy(RIO); scene.add(rioG); const RI={};
{ const W=11,D=9,H=4.6; const wood=PM(0x4a2a16,{r:0.45,noise:611,rep:3,bump:0.2,cc:0.25}), wood2=PM(0x5e381e,{r:0.4,noise:613,rep:2,bump:0.15,cc:0.4}), gold=PM(0xb8923e,{r:0.3,m:0.9}), wallM=PM(0xb8a888,{r:0.85,noise:615,rep:3,bump:0.15});
  const add=(m,x,y,z)=>{ m.position.set(x,y,z); rioG.add(m); return m; };
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0x5a3820,{r:0.5,noise:617,rep:8,bump:0.25})); fl.rotation.x=-Math.PI/2; rioG.add(fl); const rug=rbox(6.2,0.02,4.4,0.008,PM(0x6a2a26,{r:0.95,noise:619,rep:12,bump:0.4})); add(rug,0,0.01,0);
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(W,D),PM(0xc0b49c,{r:0.9})); ce.rotation.x=Math.PI/2; add(ce,0,H,0);
  for(const s of [-1,1]){ const sw=new THREE.Mesh(new THREE.PlaneGeometry(D,H),wallM); sw.rotation.y=-s*Math.PI/2; add(sw,s*W/2,H/2,0); add(rbox(0.06,1.1,D,0.01,wood),s*(W/2-0.03),0.55,0); }
  // back wall with one wide balcony opening (3.6 x 3.1) towards the bay
  const oW=3.6,oH=3.3,z0=-D/2; for(const s of [-1,1]){ const w=(W-oW)/2; const p=new THREE.Mesh(new THREE.PlaneGeometry(w,H),wallM); add(p,s*(oW/2+w/2),H/2,z0); add(rbox(w,1.1,0.06,0.01,wood),s*(oW/2+w/2),0.55,z0+0.03); add(rbox(w,0.07,0.1,0.01,gold),s*(oW/2+w/2),1.13,z0+0.05); }
  const lin2=new THREE.Mesh(new THREE.PlaneGeometry(oW,H-oH),wallM); add(lin2,0,oH+(H-oH)/2,z0); for(const s of [-1,1]) add(rbox(0.16,oH,0.2,0.03,wood2),s*(oW/2+0.0),oH/2,z0+0.02); add(rbox(oW+0.32,0.2,0.22,0.03,wood2),0,oH+0.1,z0+0.02);
  // french doors, open outwards; balustrade
  for(const s of [-1,1]){ const dg=new THREE.Group(); const lw=0.86; dg.add(rbox(0.08,oH-0.1,0.05,0.01,wood2)); dg.children[0].position.set(0.04,oH/2,0); const r2=rbox(0.08,oH-0.1,0.05,0.01,wood2); r2.position.set(lw-0.04,oH/2,0); dg.add(r2); for(const y of [0.12,1.0,1.75,2.5,oH-0.1]){ const b=rbox(lw-0.16,0.06,0.045,0.01,wood2); b.position.set(lw/2,y,0); dg.add(b); }
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(lw-0.16,oH-0.3),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:0.12,roughness:0.05,side:THREE.DoubleSide})); gl.position.set(lw/2,oH/2,0); dg.add(gl); dg.position.set(s*(oW/2-0.1),0,z0-0.06); dg.rotation.y=s>0?1.75:Math.PI-1.75; rioG.add(dg); }
  add(rbox(6,0.2,1.8,0.03,PM(0xb0a898,{r:0.9})),0,-0.1,z0-0.95); add(rbox(5.6,0.1,0.26,0.03,PM(0xb8b0a0,{r:0.85})),0,1.0,z0-1.65); add(rbox(5.6,0.1,0.26,0.03,PM(0xb8b0a0,{r:0.85})),0,0.07,z0-1.65);
  const bal=new THREE.LatheGeometry([[0.05,0],[0.06,0.04],[0.035,0.1],[0.075,0.3],[0.04,0.55],[0.035,0.68],[0.06,0.78],[0.055,0.83]].map(p=>new THREE.Vector2(...p)),18); const bi=new THREE.InstancedMesh(bal,PM(0xb8b0a0,{r:0.85}),22); const M4=new THREE.Matrix4(); for(let i=0;i<22;i++){ M4.makeTranslation(-2.65+i*0.2524,0.12,z0-1.65); bi.setMatrixAt(i,M4); } rioG.add(bi);
  // bay: water, Sugarloaf + Morro da Urca, far range
  const wat=new THREE.Mesh(new THREE.PlaneGeometry(2400,1400),PM(0x4a6a78,{r:0.25,noise:621,rep:60,bump:0.6})); wat.rotation.x=-Math.PI/2; add(wat,0,-26,-740);
  const hill=(r,h,x,z,sd,k=0.55)=>{ const g=new THREE.CylinderGeometry(1,1,1,64,40,true); const a=g.attributes.position; for(let i=0;i<a.count;i++){ const y=a.getY(i)+0.5, an=Math.atan2(a.getZ(i),a.getX(i)); const pr=Math.pow(Math.max(0,1-Math.pow(y,2.6)),k); const n=1+0.07*Math.sin(an*3+sd)+0.05*Math.sin(an*7+sd*2+y*5)+0.025*Math.sin(an*17+y*23+sd); a.setXYZ(i,Math.cos(an)*r*pr*n,y*h,Math.sin(an)*r*pr*n); } g.computeVertexNormals(); const m=new THREE.Mesh(g,PM(0x5a5a4c,{r:0.95,noise:623+sd,rep:4,bump:1.0})); add(m,x,-27,z); return m; };
  hill(62,128,-46,-700,1); hill(98,62,62,-680,2,0.62); hill(150,30,-190,-660,3,0.8); for(let i=0;i<7;i++) hill(170+i%3*50,120+((i*53)%90),-640+i*215,-1180-(i%2)*90,4+i,0.75);
  // desk: moulded top, panelled front, plinth
  const dk=new THREE.Group(); const T=0.78; RI.T=T; dk.add(rbox(2.3,0.05,1.15,0.015,wood2)); dk.children[0].position.y=T-0.025; const lt=rbox(1.9,0.004,0.8,0.002,PM(0x2a3a2a,{r:0.6,noise:625,rep:6,bump:0.2})); lt.position.y=T+0.001; dk.add(lt); const ap=rbox(2.16,0.12,1.02,0.01,wood); ap.position.y=T-0.11; dk.add(ap);
  for(const s of [-1,1]){ const pd=rbox(0.52,T-0.25,0.98,0.012,wood); pd.position.set(s*0.8,0.08+(T-0.25)/2,0); dk.add(pd); const pl=rbox(0.58,0.08,1.04,0.015,wood2); pl.position.set(s*0.8,0.04,0); dk.add(pl); for(let k=0;k<3;k++){ const dr=rbox(0.42,0.13,0.02,0.008,wood2); dr.position.set(s*0.8,0.18+k*0.165,0.495); dk.add(dr); const kn=new THREE.Mesh(new THREE.SphereGeometry(0.014,14,10),gold); kn.position.set(s*0.8,0.18+k*0.165,0.515); dk.add(kn); } }
  rioG.add(shadowAll(dk));
  // the treaty, spread open: two pages in a leather folder, silk ribbon, wax seal
  const page=(draw)=>canvasTex(1100,1500,(g,w,h)=>{ g.fillStyle='#d3c9b2'; g.fillRect(0,0,w,h); for(let i=0;i<900;i++){ g.fillStyle=`rgba(110,85,50,${0.02+0.04*rnd(i)})`; g.fillRect(rnd(i+3)*w,rnd(i+9)*h,2+rnd(i)*5,1.5); } draw(g,w,h); });
  const lines=(g,L,x,y,lh)=>L.forEach((s,i)=>g.fillText(s,x,y+i*lh));
  const pL=page((g,w,h)=>{ g.fillStyle='#231d16'; g.textAlign='center'; g.font='700 62px Georgia, serif'; lines(g,['TRATADO','INTERAMERICANO DE','ASISTENCIA RECÍPROCA'],w/2,250,86); g.fillRect(w/2-120,500,240,4); g.font='400 42px Georgia, serif'; lines(g,['Río de Janeiro','2 de septiembre de 1947'],w/2,590,62); g.strokeStyle='#231d16'; g.lineWidth=4; g.beginPath(); g.arc(w/2,980,150,0,7); g.stroke(); g.lineWidth=2; g.beginPath(); g.arc(w/2,980,135,0,7); g.stroke(); for(let k=0;k<21;k++){ const a=k/21*Math.PI*2; g.beginPath(); g.arc(w/2+Math.cos(a)*108,980+Math.sin(a)*108,7,0,7); g.fill(); } g.font='700 64px Georgia, serif'; g.fillText('1947',w/2,1002); });
  const pR=page((g,w,h)=>{ g.fillStyle='#231d16'; g.textAlign='center'; g.textAlign='left'; g.font='400 46px Georgia, serif'; lines(g,['Art. 3.1. Las Altas Partes Contratantes','convienen en que un ataque armado','por parte de cualquier Estado contra','un Estado Americano, será considerado','como un ataque contra todos los','Estados Americanos, y en','consecuencia, cada una de dichas','Partes Contratantes se compromete','a ayudar a hacer frente al ataque...'],110,320,78); RI.mw=s=>g.measureText(s).width; g.strokeStyle='#2a2a3a'; g.lineWidth=4; for(let k=0;k<4;k++){ const y=1160+(k>1?130:0), x=130+(k%2)*460; g.beginPath(); for(let j=0;j<=40;j++){ const u=j/40; g.lineTo(x+u*320,y+Math.sin(u*15+k*2)*20*(1-u*0.5)+Math.sin(u*4+k)*10); } g.stroke(); g.fillRect(x,y+34,340,2); } });
  const fold=rbox(0.66,0.008,0.46,0.004,PM(0x4a1c18,{r:0.5,cc:0.3,noise:627,rep:5,bump:0.2})); const PG=new THREE.Group(); PG.position.set(0,T+0.003,0.16); rioG.add(PG); RI.PG=PG; fold.position.y=0.004; PG.add(fold); const pw=0.3,ph=pw*1500/1100;
  [[pL,-1],[pR,1]].forEach(([tx,s])=>{ for(let k=0;k<3;k++){ const st=rbox(pw,0.0016,ph,0.0005,PM(0xc8bea8,{r:0.9})); st.position.set(s*(pw/2+0.006)+k*0.0012,0.0092+k*0.0018,k*0.0008); PG.add(st); } const geo=new THREE.PlaneGeometry(pw,ph,24,1); const a=geo.attributes.position; for(let i=0;i<a.count;i++){ const u=(a.getX(i)*s+pw/2)/pw; a.setZ(i,0.006*Math.pow(1-Math.min(1,Math.max(0,u)),2.0)*0+0.0035*Math.sin(Math.min(1,Math.max(0,u))*Math.PI)); } geo.computeVertexNormals(); const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tx,roughness:0.88,side:THREE.DoubleSide,color:0xcfcbc4})); m.rotation.x=-Math.PI/2; m.position.set(s*(pw/2+0.006),0.0142,0); m.receiveShadow=true; PG.add(m); });
  // highlight bars on "un ataque armado ... contra todos los Estados Americanos"
  RI.hl=[]; [[1,104+RI.mw('convienen en que '),116+RI.mw('convienen en que un ataque armado')],[2,102,118+RI.mw('por parte de cualquier Estado contra')],[3,102,118+RI.mw('un Estado Americano, será considerado')],[4,102,118+RI.mw('como un ataque contra todos los')],[5,102,116+RI.mw('Estados Americanos')]].forEach(([r,x0,x1])=>{ const y=320+r*78; const wM=(x1-x0)/1100*pw, m=new THREE.Mesh(new THREE.PlaneGeometry(1,58/1500*ph),new THREE.MeshBasicMaterial({color:0x9ab4d8,transparent:true,blending:THREE.MultiplyBlending,premultipliedAlpha:true,depthWrite:false})); m.rotation.x=-Math.PI/2; m.position.set(0,0.0188,-ph/2+(y-15)/1500*ph); m.userData={x0:0.006+x0/1100*pw,w:wM}; PG.add(m); RI.hl.push(m); });
  // fountain pen on its stand, ink bottle, blotter rocker, brass lamp, desk calendar
  const brass=gold, blk=PM(0x121214,{r:0.2,cc:1}); const pen=new THREE.Group(); const pb=new THREE.Mesh(new THREE.LatheGeometry([[0.0008,0],[0.002,0.012],[0.0045,0.022],[0.0055,0.05],[0.0062,0.09],[0.005,0.135],[0.001,0.14]].map(p=>new THREE.Vector2(...p)),18),blk); pen.add(pb); const rg=new THREE.Mesh(new THREE.CylinderGeometry(0.0064,0.0064,0.004,18),brass); rg.position.y=0.082; pen.add(rg); const nb=new THREE.Mesh(new THREE.ConeGeometry(0.0022,0.02,12),brass); nb.rotation.x=Math.PI; nb.position.y=0.008; pen.add(nb); pen.rotation.set(Math.PI/2,0,-0.5); pen.position.set(0.44,T+0.003+0.0062,0.2); rioG.add(shadowAll(pen));
  const ink=new THREE.Group(); ink.add(rbox(0.3,0.022,0.14,0.006,PM(0x1c1c1e,{r:0.15,cc:1}))); ink.children[0].position.y=0.011; for(const s of [-1,1]){ const bt=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[0.03,0],[0.032,0.01],[0.032,0.04],[0.016,0.05],[0.016,0.058]].map(p=>new THREE.Vector2(...p)),24),new THREE.MeshPhysicalMaterial({color:0x1a2440,roughness:0.05,clearcoat:1})); bt.position.set(s*0.08,0.022,0); ink.add(bt); const lid=cyl(0.02,0.02,0.014,brass,s*0.08,0.087,0,20); ink.add(lid); } ink.position.set(0,T+0.003,-0.32); rioG.add(shadowAll(ink));
  const lamp=new THREE.Group(); lamp.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[0.1,0],[0.1,0.012],[0.05,0.03],[0.014,0.05],[0.011,0.33],[0.018,0.35],[0.0,0.36]].map(p=>new THREE.Vector2(...p)),30),brass)); const shd=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.3,28,1,true,0,Math.PI),new THREE.MeshPhysicalMaterial({color:0x1c4a34,roughness:0.2,clearcoat:0.8,side:THREE.DoubleSide})); shd.rotation.z=Math.PI/2; shd.position.y=0.36; lamp.add(shd); lamp.position.set(-0.86,T+0.003,-0.28); rioG.add(shadowAll(lamp));
  // chair behind the desk; flags of three signatories flanking the balcony
  const ch=MD.chair({style:'classic',color:0x5a2018,frame:0x5a3a20,arms:false}); ch.position.set(0,0,-1.25); rioG.add(shadowAll(ch));
  RI.flags=[]; [['uy',-3.35,1],['br',-2.2,1],['cu',2.2,-1],['ar',3.35,-1]].forEach(([k,x,d],i)=>{ const f=FLG.indoorFlag(k,{h:2.9,L:1.7,dir:d,seed:i}); f.position.set(x,0,z0+0.55); rioG.add(f); RI.flags.push(f); });
}
