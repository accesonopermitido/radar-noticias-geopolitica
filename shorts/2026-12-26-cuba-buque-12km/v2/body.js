import { Ocean, Sky, envFrom, PBR, pbr, halo, volCone, volBeam, dust, installPost, waveH, waveTilt } from './fx.js';
/* ---------- fx: sky, ocean (Gerstner + reflection), post ---------- */
scene.remove(sky);
const SKY=Sky(); scene.add(SKY.mesh); const SU=SKY.U;
const ROOM_ENV=scene.environment;
const SKIES={
  sea:{top:0x16224e,mid:0xc8688a,bot:0xffa868,sun:[1.0,0.72,0.48],cloud:0xe8a0a8,dir:[-0.86,0.11,-0.5]},
  blue:{top:0x16285a,mid:0x5a5a9a,bot:0xf09068,sun:[1.0,0.55,0.35],cloud:0x8a80b0,dir:[0.55,0.02,-0.83]},
  dusk:{top:0x2a3a6e,mid:0xd9906a,bot:0xffc88a,sun:[1.0,0.82,0.6],cloud:0xf0b08a,dir:[-0.66,0.3,-0.68]},
};
function setSky(k){ const s=SKIES[k]; SU.top.value.set(s.top); SU.mid.value.set(s.mid); SU.bot.value.set(s.bot); SU.sunCol.value.setRGB(...s.sun); SU.cloudCol.value.set(s.cloud); SU.sunDir.value.set(...s.dir).normalize(); }
const ENVS={}; for(const k in SKIES){ setSky(k); ENVS[k]=envFrom(renderer,SKY.mesh); }
const OC=Ocean(renderer,scene,cam,{amp:0.42,deep:0x07263a,scatter:0x1a7a84});
const wH=(x,z,t)=>waveH(x,z,t,0.42);
function waves(t){}
const POST=installPost(hq);
const addHalos=(g,size=1.2,k=1.3,filter=()=>true)=>{ g.traverse(m=>{ if(m.isMesh && m.material && m.material.isMeshBasicMaterial && m.material.toneMapped===false && m.geometry.type==='SphereGeometry' && filter(m)){ const c=m.material.color.clone(); const mx=Math.max(c.r,c.g,c.b); c.multiplyScalar(1/mx); const h=halo(c,size*(m.geometry.parameters.radius/0.2),k); m.add(h); } }); };
/* ================= Cuba · buque a 12 km (Nochebuena, crepúsculo rosa) ================= */
scene.fog=new THREE.Fog(0x8a5a86,90,520);
sun.color.set(0xffb27a); sun.intensity=2.0; hemi.color.set(0xc9b6ff); hemi.groundColor.set(0x2a2440);

const at=(o,p)=>{ o.position.copy(p); return o; };
const COAST=-80, U=3.5;           // coast line z, scene units per km
const SHIPZ=COAST+12*U, LIMZ=COAST+22*U;

/* coast: beach + green hills + palms */
const sandM=PBR('sand',{rep:60,rep2:1.2,ns:1.2});
const beach=new THREE.Mesh(new THREE.BoxGeometry(900,1.2,16),sandM); beach.position.set(0,0.1,COAST-6); beach.receiveShadow=true; scene.add(beach);
function hills(seed,w,d,hgt,col){ const geo=new THREE.PlaneGeometry(w,d,160,30); geo.rotateX(-Math.PI/2); const p=geo.attributes.position; const cols=[];
  for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const e=clamp((d/2-z)/d*1.6); let h=((Math.sin(x*0.04+seed)*0.5+0.5)*hgt+Math.abs(Math.sin(x*0.013+seed*2))*hgt*0.7+Math.sin(x*0.2+z*0.3)*1.2)*e;
    p.setY(i,h); const c=new THREE.Color(col).lerp(new THREE.Color(0x6a8a4a),clamp(h/hgt*0.5)); cols.push(c.r,c.g,c.b); }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3)); geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,Object.assign(PBR('grass',{rep:40,rep2:4,ns:1.5,tint:0xd8e8c8}),{vertexColors:true})); m.receiveShadow=true; return m; }
const hl=hills(0.7,900,90,26,0x2f6b3a); hl.position.set(0,0,COAST-58); scene.add(hl);
const trunkM=PBR('wood',{color:0x6a5236,rep:1,rep2:4,ns:2}), leafM=PM(0x2f8a3e,{r:0.6,side:THREE.DoubleSide});
function palm(h=7,seed=1){ const g=new THREE.Group(); const pts=[]; for(let i=0;i<=8;i++){ const k=i/8; pts.push(V(Math.sin(k*1.4)*1.2*(rnd(seed)-0.3),k*h,0)); }
  const tr=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,0.22,8),trunkM); g.add(tr);
  const top=pts[8]; const ls=new THREE.Shape(); ls.moveTo(0,0); ls.quadraticCurveTo(1.6,0.55,3.4,0); ls.quadraticCurveTo(1.6,-0.15,0,0);
  for(let i=0;i<7;i++){ const lg=new THREE.ShapeGeometry(ls,6); const p=lg.attributes.position; for(let j=0;j<p.count;j++){ const x=p.getX(j); p.setZ(j,-x*x*0.09); } lg.computeVertexNormals();
    const l=new THREE.Mesh(lg,leafM); l.position.copy(top); l.rotation.set(-Math.PI/2+0.15,0,0); const piv=new THREE.Group(); piv.position.copy(top); l.position.set(0,0,0); piv.add(l); piv.rotation.y=i/7*Math.PI*2+seed; piv.rotation.z=0; l.rotation.x=-Math.PI/2; l.rotation.y=0.35; g.add(piv); }
  { const co=new THREE.Mesh(new THREE.SphereGeometry(0.35,10,8),PM(0x5a4a2a,{r:0.8})); co.position.copy(top).add(V(0,-0.2,0)); g.add(co); }
  return shadowAll(g); }
for(let i=0;i<34;i++){ const p=palm(6+rnd(i)*3,i); p.position.set(-200+i*12+rnd(i+3)*6,0.6,COAST-8-rnd(i+9)*7); p.rotation.y=rnd(i)*6; scene.add(p); }
// small houses with warm windows on the hills
const houseWin=windowsTex({cols:2,rows:1,lit:0.9,seed:4});
for(let i=0;i<14;i++){ const hm=rbox(4,3,3.5,0.2,PBR('concrete',{color:[0xf2e6c8,0xe8b4a0,0xa8d0e0][i%3],rep:0.5})); hm.position.set(-150+i*23+rnd(i)*8,1.6,COAST-20-rnd(i+2)*10); scene.add(hm);
  const w=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.1),new THREE.MeshStandardMaterial({map:houseWin,emissiveMap:houseWin,emissive:0xffffff,emissiveIntensity:1.4})); w.position.set(0,0.2,1.76); hm.add(w); }

/* ---------- warship (expeditionary sea base, grey) ---------- */
const greyM=PBR('paint',{rep:0.09,m:0.35,seed:31}), greyD=PBR('paint',{color:0x565d64,rep:0.6,m:0.3,seed:32}), redHull=PBR('hullred',{rep:0.09,m:0.2,seed:33}),
  deckG=PBR('deck',{rep:2.5,rep2:1,seed:34}), blackM2=PM(0x16181b,{r:0.4}), whiteM2=PBR('white',{rep:0.7,m:0.15,seed:35}), heliM=PBR('paint',{color:0x3a4236,rep:0.4,m:0.25,cc:0.25,seed:36});
const shipWin=windowsTex({cols:8,rows:3,lit:0.75,seed:7}); const shipWinM=new THREE.MeshStandardMaterial({map:shipWin,emissiveMap:shipWin,emissive:0xffffff,emissiveIntensity:0.6,roughness:0.3});
function hullShape(L,B){ const s=new THREE.Shape(); s.moveTo(-L/2,-B/2); s.lineTo(L/2-8,-B/2); s.bezierCurveTo(L/2-2,-B/2,L/2+1,-B*0.15,L/2+1.5,0); s.bezierCurveTo(L/2+1,B*0.15,L/2-2,B/2,L/2-8,B/2); s.lineTo(-L/2,B/2); s.lineTo(-L/2,-B/2); return s; }
function hullGeo(L,B,D){ const g=new THREE.ExtrudeGeometry(hullShape(L,B),{depth:D,bevelEnabled:true,bevelThickness:0.2,bevelSize:0.2,bevelSegments:3,curveSegments:20}); g.rotateX(-Math.PI/2); return g; }
function heli(){ const g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.55,1.6,8,16),heliM); body.rotation.z=Math.PI/2; body.scale.set(1,1,0.85); g.add(body);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.5,16,12),PM(0x1c2a33,{r:0.1,m:0.3,cc:1})); nose.position.set(1.15,0.12,0); nose.scale.set(0.8,0.6,0.85); g.add(nose);
  const boom=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.28,3.2,10),heliM); boom.rotation.z=Math.PI/2; boom.position.set(-2.4,0.25,0); g.add(boom);
  const fin=rbox(0.7,1.0,0.1,0.04,heliM); fin.position.set(-3.9,0.75,0); fin.rotation.z=-0.3; g.add(fin);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,0.45,10),blackM2); hub.position.set(0,0.75,0); g.add(hub);
  const rot=new THREE.Group(); rot.position.set(0,1.0,0); for(let i=0;i<4;i++){ const b=rbox(3.4,0.04,0.22,0.02,blackM2); b.position.x=1.7; const p=new THREE.Group(); p.rotation.y=i*Math.PI/2; p.add(b); rot.add(p); } g.add(rot);
  const tr=new THREE.Group(); tr.position.set(-3.95,0.9,0.12); for(let i=0;i<4;i++){ const b=rbox(0.05,0.7,0.08,0.02,blackM2); b.position.y=0.35; const p=new THREE.Group(); p.rotation.z=i*Math.PI/2; p.add(b); tr.add(p); } g.add(tr);
  for(const s of [-1,1]){ const sk=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.8,6),blackM2); sk.rotation.z=Math.PI/2; sk.position.set(0.2,-0.72,s*0.5); g.add(sk); }
  g.userData={rot,tr}; return shadowAll(g); }
function warship(){ const g=new THREE.Group(); const L=44,B=8;
  const low=new THREE.Mesh(hullGeo(L,B,1.6),redHull); low.position.y=-1.4; g.add(low);
  const up=new THREE.Mesh(hullGeo(L,B,2.6),greyM); up.position.y=0.2; g.add(up);
  // stripe of portholes along the side
  for(const s of [-1,1]){ for(let i=0;i<14;i++){ const p=new THREE.Mesh(new THREE.CircleGeometry(0.18,10),glowM(0xffd27a,1.6)); p.position.set(-18+i*2.4,1.6,s*(B/2+0.22)); p.rotation.y=s>0?0:Math.PI; g.add(p); } }
  // hull number 4
  const nc=document.createElement('canvas'); nc.width=256; nc.height=256; const ng=nc.getContext('2d'); ng.fillStyle='#fff'; ng.font='bold 210px "Barlow Condensed"'; ng.textAlign='center'; ng.textBaseline='middle'; ng.fillText('4',128,138);
  const nt=new THREE.CanvasTexture(nc); for(const s of [-1,1]){ const n=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshStandardMaterial({map:nt,transparent:true,roughness:0.6})); n.position.set(L/2-5,1.7,s*(B/2+0.25)); n.rotation.y=s>0?0:Math.PI; g.add(n); }
  // bow superstructure (accommodation block) with lit windows
  const sup=rbox(9,6,7,0.3,whiteM2); sup.position.set(L/2-11,5.8,0); g.add(sup);
  const sup2=rbox(6,2.4,6,0.25,whiteM2); sup2.position.set(L/2-12,10,0); g.add(sup2);
  const bridge=rbox(5.2,1.4,8.4,0.2,greyD); bridge.position.set(L/2-10.5,11.6,0); g.add(bridge);
  for(const s of [-1,1]){ const w=new THREE.Mesh(new THREE.PlaneGeometry(8.6,4.4),shipWinM); w.position.set(L/2-11,5.9,s*3.52); w.rotation.y=s>0?0:Math.PI; g.add(w); }
  const fw=new THREE.Mesh(new THREE.PlaneGeometry(6.6,4.2),shipWinM); fw.position.set(L/2-6.48,5.9,0); fw.rotation.y=Math.PI/2; g.add(fw);
  const bw=new THREE.Mesh(new THREE.PlaneGeometry(7.8,0.8),glowM(0x9fe9ff,1.3)); bw.position.set(L/2-7.88,11.7,0); bw.rotation.y=Math.PI/2; g.add(bw);
  // mast + radar
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.3,7,8),greyD); mast.position.set(L/2-12,15.6,0); g.add(mast);
  const yard=rbox(0.3,0.3,4.6,0.08,greyD); yard.position.set(L/2-12,17.2,0); g.add(yard);
  const radar=rbox(0.4,0.6,3.6,0.1,PM(0xe9eef2,{r:0.4})); radar.position.set(L/2-12,18.8,0); g.add(radar); g.userData.radar=radar;
  const dome=new THREE.Mesh(new THREE.SphereGeometry(0.9,20,14),whiteM2); dome.position.set(L/2-14.5,13.2,0); g.add(dome);
  const top=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,8),glowM(0xffffff,3)); top.position.set(L/2-12,19.4,0); g.add(top);
  const navR=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,6),glowM(0xff2a2a,3)); navR.position.set(L/2-10.5,11.9,-4.4); g.add(navR);
  const navG=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,6),glowM(0x2aff6a,3)); navG.position.set(L/2-10.5,11.9,4.4); g.add(navG);
  // elevated flight deck amidships/aft on columns
  const deck=rbox(26,0.8,B+3,0.2,deckG); deck.position.set(-6,7.4,0); g.add(deck);
  const lines=new THREE.Mesh(new THREE.PlaneGeometry(25,0.18),glowM(0xffe08a,1.2)); lines.rotation.x=-Math.PI/2; lines.position.set(-6,7.82,0); g.add(lines);
  for(let i=0;i<4;i++){ const ring=new THREE.Mesh(new THREE.RingGeometry(1.5,1.7,32),new THREE.MeshBasicMaterial({color:0xf2f0e6})); ring.rotation.x=-Math.PI/2; ring.position.set(-16+i*6.2,7.83,0); g.add(ring); }
  for(let i=0;i<6;i++) for(const s of [-1,1]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.5,4.6,10),greyD); c.position.set(-17+i*4.4,4.8,s*(B/2-0.8)); g.add(c); }
  // edge lights of the deck
  for(let i=0;i<14;i++) for(const s of [-1,1]){ const l=new THREE.Mesh(new THREE.SphereGeometry(0.12,6,4),glowM(0x6ad1ff,2.5)); l.position.set(-18.5+i*1.9,7.9,s*(B/2+1.45)); g.add(l); }
  // cranes, pipes, boats
  const crane=new THREE.Group(); const cb=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.6,3,10),PM(0xd9a92a,{r:0.5})); cb.position.y=1.5; crane.add(cb);
  const arm=rbox(9,0.5,0.5,0.15,PM(0xd9a92a,{r:0.5})); arm.position.set(4,3.4,0); arm.rotation.z=0.35; crane.add(arm); crane.position.set(-19,1.6,-2); g.add(crane);
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,30,8),PM(0xbfc6cc,{r:0.3,m:0.8})); pipe.rotation.z=Math.PI/2; pipe.position.set(-4,3.1,B/2-0.4); g.add(pipe);
  const boat=rbox(4,1,1.6,0.4,PM(0xff7a1a,{r:0.4,cc:0.5})); boat.position.set(4,3.6,-B/2+0.9); g.add(boat);
  const funnel=rbox(2.4,3.6,2.2,0.4,greyD); funnel.position.set(L/2-17.5,9.6,0); g.add(funnel);
  // helicopters on the deck
  g.userData.helis=[]; for(let i=0;i<4;i++){ const h=heli(); h.position.set(-16+i*6.2,8.62,0); h.rotation.y=Math.PI; g.add(h); g.userData.helis.push(h); }
  return shadowAll(g); }
const WS=warship(); WS.position.set(0,0,SHIPZ); scene.add(WS);

/* ---------- cruise ship (white, Christmas lights) ---------- */
const cruiseWin=windowsTex({cols:14,rows:4,lit:0.85,seed:11}); const cruiseWinM=new THREE.MeshStandardMaterial({map:cruiseWin,emissiveMap:cruiseWin,emissive:0xffffff,emissiveIntensity:1.0,roughness:0.3});
function cruise(){ const g=new THREE.Group(); const L=70,B=11;
  const low=new THREE.Mesh(hullGeo(L,B,3),PBR('paint',{color:0x1e2a4a,rep:0.08,cc:0.4,seed:41})); low.position.y=-2.5; g.add(low);
  const up=new THREE.Mesh(hullGeo(L,B,4),PBR('white',{color:0xf4f3ee,rep:0.08,cc:0.3,seed:42})); up.position.y=0.5; g.add(up);
  for(let d=0;d<4;d++){ const len=L-10-d*7; const dk=rbox(len,2.4,B-1-d*0.6,0.3,PM(0xf7f6f1,{r:0.35,cc:0.3})); dk.position.set(-4-d*1.5,5.9+d*2.5,0); g.add(dk);
    for(const s of [-1,1]){ const w=new THREE.Mesh(new THREE.PlaneGeometry(len-1.2,1.5),cruiseWinM); w.position.set(-4-d*1.5,5.9+d*2.5,s*((B-1-d*0.6)/2+0.02)); w.rotation.y=s>0?0:Math.PI; g.add(w); } }
  const fun=rbox(4,6,3.4,0.6,PM(0x1e2a4a,{r:0.4,cc:0.5})); fun.position.set(-18,17,0); g.add(fun);
  const band=rbox(4.1,1,3.5,0.4,PM(0xe0302a,{r:0.4})); band.position.set(-18,19.2,0); g.add(band);
  // Christmas lights strung bow to mast to stern
  const cols=[0xff3b3b,0x3bff6a,0xffd23b,0x3b9bff];
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.2,10,8),PM(0xdddddd,{r:0.4})); mast.position.set(8,19,0); g.add(mast);
  const lights=[]; const runs=[[V(L/2,4.5,0),V(8,24,0)],[V(8,24,0),V(-L/2+2,15,0)]];
  for(const [a,b] of runs){ for(let i=0;i<=26;i++){ const k=i/26; const p=a.clone().lerp(b,k); p.y-=Math.sin(k*Math.PI)*1.2; const m=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,6),glowM(cols[i%4],3)); m.position.copy(p); g.add(m); lights.push(m); } }
  g.userData.lights=lights;
  // deck rail
  for(let i=0;i<60;i++){ const r=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.1,5),PM(0xd8dde2,{r:0.3,m:0.8})); r.position.set(-L/2+4+i*1.05,4.8,B/2-0.3); g.add(r); }
  const rail=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,63,6),PM(0xd8dde2,{r:0.3,m:0.8})); rail.rotation.z=Math.PI/2; rail.position.set(1.5,5.35,B/2-0.3); g.add(rail);
  return shadowAll(g); }
const CR=cruise(); CR.position.set(-20,0,SHIPZ+52); CR.rotation.y=Math.PI; scene.add(CR);

/* phone frame held up on the cruise deck (screen is a hole: we see the warship through it) */
const phone=new THREE.Group();
{ const W=4.2,H=8.2,r=0.6; const s=new THREE.Shape(); s.moveTo(-W/2+r,-H/2); s.lineTo(W/2-r,-H/2); s.quadraticCurveTo(W/2,-H/2,W/2,-H/2+r); s.lineTo(W/2,H/2-r); s.quadraticCurveTo(W/2,H/2,W/2-r,H/2); s.lineTo(-W/2+r,H/2); s.quadraticCurveTo(-W/2,H/2,-W/2,H/2-r); s.lineTo(-W/2,-H/2+r); s.quadraticCurveTo(-W/2,-H/2,-W/2+r,-H/2);
  const hw=W/2-0.22, hh=H/2-0.22; const h=new THREE.Path(); h.moveTo(-hw,-hh); h.lineTo(hw,-hh); h.lineTo(hw,hh); h.lineTo(-hw,hh); h.lineTo(-hw,-hh); s.holes.push(h);
  const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:0.35,bevelEnabled:true,bevelThickness:0.08,bevelSize:0.08,bevelSegments:3,curveSegments:10}),PM(0x111316,{r:0.25,m:0.6,cc:1})); phone.add(fr);
  const rec=new THREE.Mesh(new THREE.CircleGeometry(0.16,16),glowM(0xff2a2a,3)); rec.position.set(-hw+0.4,hh-0.45,0.45); phone.add(rec); phone.userData.rec=rec;
  const tc=document.createElement('canvas'); tc.width=512; tc.height=64; const tg=tc.getContext('2d'); tg.fillStyle='#fff'; tg.font='600 40px "IBM Plex Mono"'; tg.textBaseline='middle'; tg.fillText('REC  24·12  21:14',0,34);
  const tt=new THREE.CanvasTexture(tc); tt.colorSpace=THREE.SRGBColorSpace; const tm=new THREE.Mesh(new THREE.PlaneGeometry(3.2,0.4),new THREE.MeshBasicMaterial({map:tt,transparent:true,toneMapped:false})); tm.position.set(-hw+2.05,hh-0.45,0.45); phone.add(tm);
  for(const [x,y] of [[-hw+0.5,-hh+0.5],[hw-0.5,-hh+0.5],[-hw+0.5,hh-1.0],[hw-0.5,hh-1.0]]){ const c=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.06),new THREE.MeshBasicMaterial({color:0xffffff})); c.position.set(x,y,0.45); phone.add(c); }
  const hand=rbox(1.6,3.6,1.4,0.6,PM(0xc99a7a,{r:0.6})); hand.position.set(W/2-0.2,-H/2+1.4,-0.6); phone.add(hand); }
scene.add(phone);

/* ---------- distance overlay on the sea ---------- */
const distG=new THREE.Group(); scene.add(distG);
const lineMat=(c,k)=>glowM(c,k,{transparent:true,opacity:1});
const limLine=new THREE.Mesh(new THREE.BoxGeometry(600,0.25,0.9),lineMat(0x3BD5FF,2.4)); limLine.position.set(0,0.9,LIMZ); distG.add(limLine);
const coastLine=new THREE.Mesh(new THREE.BoxGeometry(600,0.25,0.7),lineMat(0xffd27a,2.0)); coastLine.position.set(0,0.95,COAST+1); distG.add(coastLine);
const terr=new THREE.Mesh(new THREE.PlaneGeometry(600,LIMZ-COAST),new THREE.MeshBasicMaterial({color:0x3BD5FF,transparent:true,opacity:0.16,depthWrite:false})); terr.rotation.x=-Math.PI/2; terr.position.set(0,0.75,(LIMZ+COAST)/2); distG.add(terr);
const ruler=new THREE.Group(); distG.add(ruler); ruler.position.set(30,1.2,0);
{ const bar=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.3,LIMZ-COAST),lineMat(0xffffff,1.8)); bar.position.z=(LIMZ+COAST)/2; ruler.add(bar);
  for(let k=0;k<=22;k+=2){ const tk=new THREE.Mesh(new THREE.BoxGeometry(k%10===0?4:2,0.3,0.35),lineMat(0xffffff,1.8)); tk.position.set(0,0,COAST+k*U); ruler.add(tk); }
  const mk=new THREE.Mesh(new THREE.BoxGeometry(10,0.35,0.8),lineMat(0xff4a3a,3)); mk.position.set(-2,0.1,SHIPZ); ruler.add(mk); }
// innocent-passage chevrons along the ship's lane
const chev=[]; { const s=new THREE.Shape(); s.moveTo(0,0); s.lineTo(1.6,1.4); s.lineTo(0,2.8); s.lineTo(0.9,2.8); s.lineTo(2.5,1.4); s.lineTo(0.9,0); s.lineTo(0,0);
  const cg=new THREE.ShapeGeometry(s); cg.rotateX(-Math.PI/2); for(let i=0;i<18;i++){ const c=new THREE.Mesh(cg,glowM(0x4dff9a,2.2,{transparent:true,opacity:0})); c.position.set(-60+i*8,0.9,SHIPZ+1.4); distG.add(c); chev.push(c); } }

/* labels */
const LB={
  km:    label('12 KM',{size:150,sub:'DE LA COSTA DE CUBA'}),
  reut:  label('VÍDEO VERIFICADO',{size:110,sub:'REUTERS · 24 DE DICIEMBRE'}),
  ship:  label('HERSHEL «WOODY» WILLIAMS',{size:96,sub:'BASE FLOTANTE · ARMADA DE EE. UU.'}),
  playa: label('PLAYA COVARRUBIAS',{size:110,sub:'ORIENTE DE CUBA'}),
  helis: label('4 BLACK HAWK',{size:140,sub:'OPERACIONES ESPECIALES · SEGÚN ANALISTAS'}),
  sur:   label('COMANDO SUR',{size:130,sub:'NO EXPLICA LA MISIÓN'}),
  pent:  label('PENTÁGONO',{size:140,sub:'REVISA PLANES SOBRE CUBA'}),
  trump: label('TRUMP',{size:140,sub:'«NO HAY NADA INMEDIATO»'}),
  unc:   label('CONVENCIÓN DEL MAR',{size:110,sub:'ONU · 1982'}),
  mil:   label('12 MILLAS = 22 KM',{size:120,sub:'AGUAS TERRITORIALES'}),
  dentro:label('12 KM: DENTRO',{size:130,sub:'DE LAS AGUAS DE CUBA'}),
  paso:  label('PASO INOCENTE',{size:130,sub:'SIN DETENERSE · SIN AMENAZAR'}),
};
