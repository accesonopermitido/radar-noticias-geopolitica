/* ================= Misiles sobre Kiev antes de la tregua de Año Nuevo (Kiev de noche, calle, edificio alcanzado, sala de mando, plaza, frente, iglesia, Minsk 2015, Debáltseve) ================= */
renderer.localClippingEnabled=true;
scene.fog=new THREE.Fog(0x1a2030,160,1100);
cam.far=2600; cam.updateProjectionMatrix(); sunDisc.visible=false;
oceanMat.clearcoat=0.5; oceanMat.roughness=0.18; oceanMat.color.set(0x0e1a24);
const canvasTex=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
const texPlane=(tex,w,h,emi=false,o={})=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),emi?new THREE.MeshBasicMaterial(Object.assign({map:tex,toneMapped:true},o)):new THREE.MeshStandardMaterial(Object.assign({map:tex,roughness:0.85},o)));
const darkM=PM(0x1c1e22,{r:0.45,m:0.2}), steelM=PM(0x8a9096,{r:0.35,m:0.85}), concM=PM(0xa8a49c,{r:0.9,noise:301,rep:6,bump:0.5});
const snowD=PM(0x9a9ea2,{r:0.92,noise:323,rep:30,bump:0.25}); const snowM=PM(0xc4c8cc,{r:0.92,noise:322,rep:30,bump:0.25}), asphM=PM(0x34363a,{r:0.85,noise:200,rep:40,bump:0.3}), graniteM=PM(0x6a6460,{r:0.8,noise:330,rep:8,bump:0.5});
const link=(a,b,r,m)=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),10),m); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()); return c; };
let _pseed=11;
const coat=[0x2a2e36,0x3a3430,0x1e2a3a,0x4a3a2e,0x2e3a2e,0x5a4a44,0x22242a];
function person(o={}){ const s=_pseed++; return MD.human(Object.assign({outfit:'casual',top:coat[s%coat.length],legs:0x22242a,h:1.72*(0.95+((s*37)%10)/100),seed:s},o)); }
function flagTex2(kind){ return canvasTex(300,200,(g)=>{
  const tri=(cs)=>cs.forEach((c,i)=>{ g.fillStyle=c; g.fillRect(0,i*200/cs.length,300,200/cs.length+1); });
  const vert=(cs)=>cs.forEach((c,i)=>{ g.fillStyle=c; g.fillRect(i*100,0,101,200); });
  if(kind==='ua') tri(['#1a5ab8','#e8c428']);
  if(kind==='ru') tri(['#dcdad4','#1a3ea8','#c8202a']);
  if(kind==='de') tri(['#1a1a1a','#c8202a','#e8b828']);
  if(kind==='fr') vert(['#1a3a98','#dcdad4','#c8202a']);
  if(kind==='by'){ g.fillStyle='#c8303a'; g.fillRect(0,0,300,133); g.fillStyle='#3a8a3a'; g.fillRect(0,133,300,67); g.fillStyle='#dcdad4'; g.fillRect(0,0,34,200); g.fillStyle='#c8303a'; for(let y=6;y<200;y+=16){ g.fillRect(10,y,14,8); } }
  if(kind==='us'){ for(let i=0;i<13;i++){ g.fillStyle=i%2?'#dcdad4':'#a82030'; g.fillRect(0,i*200/13,300,200/13+1); } g.fillStyle='#3a3a68'; g.fillRect(0,0,120,108); }
}); }
/* indoor flag on a stand: weighted base, pole, finial, flag hanging in folds */
function standFlag(kind,h=2.4){ const g=new THREE.Group(); const base=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.2,0.06,20),PM(0x8a7040,{r:0.35,m:0.8})); base.position.y=0.03; g.add(base);
  g.add(MD.cy(0.018,0.018,h,PM(0x9a8050,{r:0.3,m:0.85}),0,h/2+0.06,0,10)); const fin=new THREE.Mesh(new THREE.SphereGeometry(0.04,12,8),PM(0xc8a850,{r:0.3,m:0.9})); fin.position.y=h+0.1; g.add(fin);
  const fw=0.85, fh=1.3; const geo=new THREE.PlaneGeometry(fw,fh,20,10); const a=geo.attributes.position.array; for(let i=0;i<a.length;i+=3){ const x=a[i]+fw/2; a[i+2]=Math.sin(x*14)*0.035*(x/fw+0.2); a[i]=a[i]*0.92; } geo.computeVertexNormals(); geo.translate(fw*0.46+0.02,-fh/2,0);
  const f=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:flagTex2(kind),side:THREE.DoubleSide,roughness:0.75})); f.position.y=h; f.rotation.y=-0.3; g.add(f); return shadowAll(g); }
function building(w,d,fl,col,seed,flH=2.9,lit=0.2){ const g=new THREE.Group(); const H=fl*flH; const tex=windowsTex({cols:Math.max(2,Math.round(w/3)),rows:fl,lit,seed,frame:'#b8b4aa',glass:'#1a1e26',light:'#d8a860'}); tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  const m=PM(col,{r:0.85,noise:90+seed%5,rep:2}); m.map=tex; const b=rbox(w,H,d,0.2,m); b.position.y=H/2; g.add(b); const roof=rbox(w+0.3,0.4,d+0.3,0.1,PM(0x5a5a58,{r:0.85})); roof.position.y=H+0.2; g.add(roof);
  for(let i=0;i<Math.round(w/12);i++){ const hut=rbox(2.4,2.2,2.4,0.1,PM(0x6a6864,{r:0.85})); hut.position.set(-w/2+6+i*12,H+0.4+1.1,(rnd(seed+i)-0.5)*d*0.4); g.add(hut); }
  return shadowAll(g); }
const signTex=(lines,{w=1024,h=256,bg='#1d2a3a',fg='#e6e2d6',font='800 110px "Barlow Condensed"'}={})=>canvasTex(w,h,(g)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); g.fillStyle=fg; g.textAlign='center'; g.textBaseline='middle'; const L=[].concat(lines); L.forEach((s,i)=>{ g.font=i?font.replace(/\d+px/,Math.round(parseInt(font.match(/(\d+)px/)[1])*0.55)+'px'):font; g.fillText(s,w/2,h*(L.length===1?0.5:(i?0.74:0.36))); }); });
const glowSpriteT=canvasTex(128,128,(g,w,h)=>{ const r=g.createRadialGradient(64,64,0,64,64,64); r.addColorStop(0,'rgba(255,240,210,1)'); r.addColorStop(0.25,'rgba(255,170,90,0.75)'); r.addColorStop(0.6,'rgba(200,80,30,0.22)'); r.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=r; g.fillRect(0,0,w,h); });
const glowSprite=(c=0xffffff)=>new THREE.Sprite(new THREE.SpriteMaterial({map:glowSpriteT,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false,fog:false}));
/* street lamp: pole on a base, curved arm, lamp head with a lens; light comes from the lens */
function streetLamp(h=8){ const g=new THREE.Group(); const m=PM(0x3a3e42,{r:0.45,m:0.7}); g.add(MD.rb(0.36,0.5,0.36,0.05,m,0,0.25,0)); g.add(MD.cy(0.07,0.1,h,m,0,h/2+0.5,0,12));
  const pts=[V(0,h+0.4,0),V(0,h+0.9,0.25),V(0,h+1.0,1.0),V(0,h+0.9,1.5)]; g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,0.05,8),m));
  g.add(MD.rb(0.32,0.14,0.6,0.05,m,0,h+0.86,1.6)); const lens=MD.rb(0.26,0.03,0.5,0.01,glowM(0xffd8a0,1.2),0,h+0.78,1.6); g.add(lens); g.userData.lens=V(0,h+0.7,1.6); return shadowAll(g); }

/* ---------------------------------------------------------------- A) KIEV AT NIGHT: right-bank embankment, the Dnipro, the left (eastern) bank */
const KYV=V(0,0,0); const kyvG=new THREE.Group(); kyvG.position.copy(KYV); scene.add(kyvG); const KV={};
{ const emb=new THREE.Mesh(new THREE.PlaneGeometry(700,120),snowM); emb.rotation.x=-Math.PI/2; emb.position.set(0,1.2,66); emb.receiveShadow=true; kyvG.add(emb);
  const prom=new THREE.Mesh(new THREE.PlaneGeometry(700,9),PM(0x5a5854,{r:0.85,noise:205,rep:60,bump:0.4})); prom.rotation.x=-Math.PI/2; prom.position.set(0,1.22,10.5); kyvG.add(prom);
  const wall=rbox(700,2.4,1.2,0.08,graniteM); wall.position.set(0,0.0,5.6); kyvG.add(wall);
  const par=rbox(700,0.5,0.7,0.08,graniteM); par.position.set(0,1.45,6.0); kyvG.add(par);
  const rail=[]; for(let x=-60;x<=60;x+=2.5) rail.push(V(x,1.7,6.0)); kyvG.add(MD.railing(rail,{h:0.9,gap:2.5,r:0.03,m:PM(0x2a2c30,{r:0.4,m:0.8})}));
  KV.lamps=[]; for(let i=0;i<9;i++){ const l=streetLamp(7); l.position.set(-48+i*12,1.2,8.2); l.rotation.y=Math.PI; kyvG.add(l); KV.lamps.push(l); }
  const far=new THREE.Mesh(new THREE.PlaneGeometry(1400,500),snowM); far.rotation.x=-Math.PI/2; far.position.set(0,0.8,-400); far.receiveShadow=true; kyvG.add(far);
  const fwall=rbox(1400,1.6,1,0.05,graniteM); fwall.position.set(0,0,-150.5); kyvG.add(fwall);
  KV.bld=[]; const cols=[0xb8b0a2,0xa8a8a2,0xc0b8a8,0x9a9e9e,0xb0a898];
  for(let r=0;r<3;r++) for(let i=0;i<14;i++){ const tower=(i+r)%3===0; const fl=tower?20+((i*3+r)%6):9+((i*5+r*3)%8); const w=tower?22:34+((i*7+r)%4)*8; const b=building(w,tower?20:13,fl,cols[(i+r)%5],i*3+r*17+5,2.9,0.16); b.position.set(-330+i*50+(r%2)*22,0.8,-172-r*42); kyvG.add(b); KV.bld.push(b); }
  // a road bridge in the distance (deck on piers) for depth
  const deck=rbox(14,1.2,160,0.1,concM); deck.position.set(-150,9,-72); kyvG.add(deck); for(let z=-140;z<=0;z+=35){ kyvG.add(MD.rb(4,9,6,0.2,concM,-150,4.5-0.2,z)); }
  for(let z=-150;z<=8;z+=14){ const lp=glowSprite(0xffc070); lp.scale.setScalar(2.4); lp.position.set(-144,11.4,z); kyvG.add(lp); }
  // impacts on the left bank (four): flash sprite + light + fire + smoke, and a missile with its trail
  KV.hits=[[1.15,V(-34,0.8,-176)],[2.35,V(30,0.8,-218)],[7.1,V(-90,0.8,-260)],[8.7,V(80,0.8,-184)]].map(([ti,p],i)=>{
    const fl=glowSprite(0xff9a50); fl.position.copy(p).add(V(0,16,18)); kyvG.add(fl);
    const L=new THREE.PointLight(0xff9a50,0,520,1.2); L.position.copy(p).add(V(0,40,-12)); kyvG.add(L);
    const f=Fire({n:30,w:12,h:16,seed:i+3,heat:0.7,light:false}); f.position.copy(p).add(V(0,0,18)); kyvG.add(f);
    const s=Smoke({n:22,w:10,h:90,color:0x2a2828,seed:i+5,drift:20}); s.position.copy(p).add(V(0,6,16)); kyvG.add(s);
    const mis=new THREE.Group(); const hd=glowSprite(0xfff0d0); hd.scale.setScalar(9); mis.add(hd);
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.4,2.6,60,10,1,true),new THREE.MeshBasicMaterial({color:0xffa860,transparent:true,opacity:0.35,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false})); tr.position.y=30; mis.add(tr); kyvG.add(mis);
    return {ti,p,fl,L,f,s,mis}; });
}
const FXL=[...KV.hits.flatMap(h=>[h.f,h.s])];

/* ---------------------------------------------------------------- B) KIEV STREET: siren on a pole, metro entrance, people looking up */
const STR=V(600,0,0); const strG=new THREE.Group(); strG.position.copy(STR); scene.add(strG); const ST={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,200),snowM); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; strG.add(gr);
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(300,12),asphM); rd.rotation.x=-Math.PI/2; rd.position.set(0,0.02,0); rd.receiveShadow=true; strG.add(rd);
  for(let i=0;i<40;i++){ const ln=new THREE.Mesh(new THREE.PlaneGeometry(3,0.18),PM(0xb8b4aa,{r:0.7})); ln.rotation.x=-Math.PI/2; ln.position.set(-150+i*8,0.035,0); strG.add(ln); }
  for(const s of [-1,1]){ const sw=rbox(300,0.16,5,0.04,PM(0x8a8884,{r:0.9,noise:206,rep:40,bump:0.4})); sw.position.set(0,0.08,s*8.5); strG.add(sw);
    const cb=rbox(300,0.2,0.3,0.03,graniteM); cb.position.set(0,0.1,s*6.1); strG.add(cb); }
  const cols=[0xb4ac9e,0xa4a49e,0xbcb4a4,0x9e9a92];
  for(let i=0;i<8;i++){ for(const s of [-1,1]){ const b=building(30,14,9+((i*3+(s>0?1:0))%4),cols[(i+(s>0?2:0))%4],40+i*2+(s>0?1:0),2.9,0.14); b.position.set(-105+i*32,0,s*(11+7)); if(s<0) b.rotation.y=Math.PI; strG.add(b); } }
  // siren: concrete utility pole, cross arm, two horn loudspeakers on a bracket, cable
  const SX=16; const pole=MD.cy(0.16,0.22,11,concM,SX,5.5,-6.8,12); strG.add(pole); strG.add(MD.rb(0.5,0.4,0.5,0.06,concM,SX,0.2,-6.8));
  strG.add(MD.rb(0.12,0.12,1.6,0.03,steelM,SX+0.2,9.66,-6.8)); strG.add(MD.rb(0.1,0.1,0.22,0.02,steelM,SX+0.1,9.66,-6.8));
  ST.horns=[]; for(const s of [-1,1]){ const h=new THREE.Group(); const lath=new THREE.LatheGeometry([new THREE.Vector2(0.05,0),new THREE.Vector2(0.08,0.12),new THREE.Vector2(0.2,0.4),new THREE.Vector2(0.38,0.62),new THREE.Vector2(0.4,0.64)],24); const cone=new THREE.Mesh(lath,PM(0x8a8e88,{r:0.45,m:0.6,side:THREE.DoubleSide})); cone.rotation.z=-Math.PI/2; h.add(cone);
    const drv=MD.cy(0.12,0.12,0.22,PM(0x5a5e58,{r:0.5,m:0.5}),-0.1,0,0,16); drv.rotation.z=Math.PI/2; h.add(drv); h.add(MD.rb(0.06,0.24,0.06,0.01,steelM,-0.1,0.2,0));
    h.position.set(SX+0.3,9.4,-6.8+s*0.6); h.rotation.y=s*0.3; strG.add(h); ST.horns.push(h); }
  strG.add(link(V(SX,9.0,-6.97),V(-30,9.4,-11.1),0.012,darkM));
  // metro entrance: pavilion over a stair, with the "M" sign on a post
  const pav=new THREE.Group(); pav.add(MD.rb(6,0.25,4,0.05,PM(0x4a4e52,{r:0.5,m:0.4}),0,3.0,0)); for(const x of [-2.8,2.8]) for(const z of [-1.8,1.8]) pav.add(MD.cy(0.07,0.07,2.9,steelM,x,1.45,z,10));
  const gl=new THREE.MeshPhysicalMaterial({color:0x2a3440,roughness:0.1,transparent:true,opacity:0.35}); pav.add(MD.rb(5.6,2.6,0.04,0.01,gl,0,1.5,-1.8)); for(const x of [-2.8,2.8]) pav.add(MD.rb(0.04,2.6,3.6,0.01,gl,x,1.5,0));
  const pit=new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.2),PM(0x0c0d10,{r:1})); pit.rotation.x=-Math.PI/2; pit.position.set(0,0.19,0.1); pav.add(pit);
  for(let k=0;k<6;k++) pav.add(MD.rb(4.6,0.04,0.3,0.01,PM(0x5a5c5e,{r:0.8}),0,0.17-k*0.001,1.4-k*0.4));
  const ms=new THREE.Mesh(new THREE.CircleGeometry(0.55,32),new THREE.MeshBasicMaterial({map:canvasTex(256,256,(g)=>{ g.fillStyle='#2a7a3a'; g.beginPath(); g.arc(128,128,124,0,7); g.fill(); g.fillStyle='#e6e2d6'; g.font='900 170px "Barlow Condensed"'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('M',128,136); }),toneMapped:true}));
  pav.add(MD.cy(0.06,0.06,4.2,steelM,3.6,2.1,1.6,10)); ms.position.set(3.6,4.4,1.68); pav.add(ms); const msb=ms.clone(); msb.rotation.y=Math.PI; msb.position.z=1.52; pav.add(msb);
  pav.position.set(-8,0.16,9.6); strG.add(shadowAll(pav));
  ST.people=[]; for(let i=0;i<9;i++){ const p=person({female:i%3===1}); p.position.set(-14+i*1.25+(rnd(i+40)-0.5)*0.3,0.16,8.6+((i%3)-1)*1.1); p.rotation.y=Math.PI*0.9+(rnd(i)-0.5)*0.8; strG.add(p); ST.people.push(p); }
  ST.cars=[]; const cc=[0x2a2e34,0x6a6e72,0x1a2a44,0x4a1a1a,0x3a3e3a]; for(let i=0;i<5;i++){ const c=MD.suv({color:cc[i],plate:'AA '+(1200+i*317)+' KX'}); c.position.set(-30+i*8.5,0.02,(i%2?-4.6:4.6)); c.rotation.y=i%2?0:Math.PI; strG.add(c); ST.cars.push(c); }
  ST.lamps=[]; for(let i=0;i<6;i++){ const l=streetLamp(7.5); l.position.set(-40+i*16,0.16,i%2?-7.2:7.2); l.rotation.y=i%2?0:Math.PI; strG.add(l); ST.lamps.push(l); }
  ST.flash=[0,1].map(i=>{ const s=glowSprite(0xffb070); s.position.set(-20+i*40,40,-160); strG.add(s); return s; });
}

/* ---------------------------------------------------------------- C) SOCIAL SERVICES BUILDING HIT (eastern bank): damaged bay, rubble, fire crew */
const SOC=V(1200,0,0); const socG=new THREE.Group(); socG.position.copy(SOC); scene.add(socG); const SC={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,200),snowM); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; socG.add(gr);
  const lot=new THREE.Mesh(new THREE.PlaneGeometry(60,18),asphM); lot.rotation.x=-Math.PI/2; lot.position.set(0,0.02,8); lot.receiveShadow=true; socG.add(lot);
  // 4-storey building, 36 m wide; the middle bay (x -4..4) of floors 2-4 is blown out: facade split into pieces around the hole
  const fl=4, fh=3.4, H=fl*fh, W=36, D=14, col=0xb8ae9c; const wt=(cols,rows,seed)=>{ const t=windowsTex({cols,rows,lit:0.12,seed,frame:'#a8a090',glass:'#1a1e26',light:'#c89a5a'}); return t; };
  const facade=(w,h,x,y,cols,rows,seed)=>{ const m=PM(col,{r:0.85,noise:93,rep:2}); m.map=wt(cols,rows,seed); const b=rbox(w,h,D,0.12,m); b.position.set(x,y,0); socG.add(b); return b; };
  facade(14,H,-11,H/2,5,fl,3); facade(14,H,11,H/2,5,fl,4); facade(8,fh,0,fh/2,3,1,5);
  const roof=rbox(W+0.4,0.4,D+0.4,0.1,PM(0x5a5a58,{r:0.85})); roof.position.set(0,H+0.2,0); socG.add(roof);
  // inside the hole: charred back wall, broken slabs (jagged edges), hanging rebar
  const char=PM(0x1a1614,{r:0.95,noise:340,rep:3,bump:0.6}); socG.add(MD.rb(8,H-fh,0.4,0.05,char,0,fh+(H-fh)/2,-D/2+0.6));
  for(const x of [-3.98,3.98]) socG.add(MD.rb(0.2,H-fh,D-1,0.02,char,x,fh+(H-fh)/2,-0.3));
  for(let k=1;k<fl;k++){ const y=k*fh; const sl=MD.rb(8,0.3,D*(k===2?0.45:0.75),0.04,PM(0x6a6460,{r:0.9,noise:341,rep:2}),0,y,-D/2+D*(k===2?0.45:0.75)/2+0.4); sl.rotation.x=k===2?0.12:0; sl.rotation.z=k===3?-0.05:0; socG.add(sl);
    for(let r=0;r<6;r++){ const a=V(-3.4+r*1.3,y,-D/2+D*(k===2?0.45:0.75)+0.3); socG.add(link(a,a.clone().add(V((rnd(r+k)-0.5)*0.4,-0.7-rnd(r)*0.5,0.4)),0.015,PM(0x5a3a2a,{r:0.6,m:0.6}))); } }
  // rubble pile at the foot of the hole (irregular slabs and blocks resting on the ground, no floating pieces)
  SC.rubble=new THREE.Group(); for(let i=0;i<46;i++){ const s=0.3+rnd(i)*1.1; const b=MD.rb(s*(1+rnd(i+1)),s*0.45,s*(0.8+rnd(i+2)),0.06,PM(rnd(i+5)<0.3?0x4a4440:0x8a847a,{r:0.9,noise:342,rep:1,bump:0.6}),(rnd(i+3)-0.5)*9,0,7.6+(rnd(i+4)-0.5)*4); const ring=Math.hypot(b.position.x/4.5,(b.position.z-7.6)/2.2); b.position.y=Math.max(0,(1-ring))*1.4+s*0.2; b.rotation.set((rnd(i+6)-0.5)*0.5,rnd(i+7)*3,(rnd(i+8)-0.5)*0.5); SC.rubble.add(b); }
  socG.add(SC.rubble);
  const sign=texPlane(signTex(['ЦЕНТР СОЦІАЛЬНИХ СЛУЖБ'],{w:1024,h:128,bg:'#2a3a5a',fg:'#dcdad4',font:'800 84px "Barlow Condensed"'}),9,1.1); sign.position.set(-11,3.9,D/2+0.02); socG.add(sign);
  SC.fire=Fire({n:26,w:5,h:5.5,seed:9,heat:0.6}); SC.fire.position.set(0,fh*2+0.3,-1.5); socG.add(SC.fire);
  SC.fire2=Fire({n:16,w:2.4,h:3,seed:4,heat:0.55,light:false}); SC.fire2.position.set(1.5,fh*3+0.3,-2.5); socG.add(SC.fire2);
  SC.smoke=Smoke({n:26,w:5,h:46,color:0x2a2a2c,seed:6,drift:12}); SC.smoke.position.set(0,H-1,-2); socG.add(SC.smoke);
  SC.truck=MD.truck({kind:'fire'}); SC.truck.position.set(-10,0.02,10.5); SC.truck.rotation.y=0.12; socG.add(SC.truck);
  const hoseC=new THREE.CatmullRomCurve3([V(-11.3,0.9,9.4),V(-9,0.06,8.2),V(-5,0.06,7.4),V(-3.2,0.06,6.2),V(-2.2,0.9,5.6)]); socG.add(new THREE.Mesh(new THREE.TubeGeometry(hoseC,60,0.05,8),PM(0xc8b8a0,{r:0.7})));
  SC.crew=[]; [[-2.2,5.6,0.3],[-0.6,10.4,2.6],[3.2,11.5,-2.6],[5.5,9.8,-2.4]].forEach(([x,z,ry],i)=>{ const p=MD.human({outfit:'suit',top:0x2a2c2e,legs:0x2a2c2e,tie:0x2a2c2e,seed:90+i,cap:0xb8a028}); p.position.set(x,0.02,z); p.rotation.y=Math.PI+ry; socG.add(p); SC.crew.push(p); });
  const tape=[]; for(let i=0;i<8;i++){ const x=-16+i*4.6; socG.add(MD.cy(0.04,0.04,1.1,PM(0xc8a028,{r:0.5}),x,0.55,15)); tape.push(V(x,1.0,15)); } socG.add(MD.railing(tape,{h:0.0001,gap:100,r:0.012,m:PM(0xd8c040,{r:0.6})}));
  for(let i=0;i<3;i++){ const b=building(30,14,9+i*2,[0xa8a49c,0xb4ac9e,0x9e9a92][i],70+i,2.9,0.12); b.position.set(-50+i*50,0,-40); socG.add(b); }
  SC.lamps=[]; for(let i=0;i<3;i++){ const l=streetLamp(7); l.position.set(-18+i*18,0,17); l.rotation.y=Math.PI; socG.add(l); SC.lamps.push(l); }
}

/* ---------------------------------------------------------------- D) COMMAND ROOM: wall map, ~70 missiles on the Russian side, operators */
const OPS=V(1800,0,0); const opsG=new THREE.Group(); opsG.position.copy(OPS); scene.add(opsG); const OP={};
{ const fl=new THREE.Mesh(new THREE.PlaneGeometry(24,18),PM(0x2a2c30,{r:0.7,noise:207,rep:8,bump:0.2})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; opsG.add(fl);
  const wallM=PM(0x30343a,{r:0.8,noise:210,rep:3}); opsG.add(MD.rb(24,6,0.3,0.02,wallM,0,3,-6.2)); for(const s of [-1,1]) opsG.add(MD.rb(0.3,6,18,0.02,wallM,s*12,3,2.8));
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(24,18),PM(0x24262a,{r:0.9})); ceil.rotation.x=Math.PI/2; ceil.position.set(0,6,2.8); opsG.add(ceil);
  for(let i=0;i<4;i++) opsG.add(MD.rb(3.2,0.06,0.5,0.02,glowM(0xd8e0f0,0.7),-7.5+i*5,5.95,1.5));
  // wall map: Ukraine outline, front line, Kyiv, and a grid of ~70 missile marks across the border
  const UA=[[22.1,48.4],[22.7,49.6],[23.6,50.4],[24.0,50.9],[23.7,51.6],[25.3,51.9],[27.2,51.6],[28.7,51.4],[30.6,51.3],[31.8,52.1],[33.4,52.3],[34.4,51.8],[35.4,50.6],[36.6,50.2],[38.0,49.9],[40.1,49.6],[39.7,48.0],[38.3,47.4],[37.4,47.0],[35.9,46.6],[35.0,46.2],[34.8,45.8],[36.6,45.4],[35.4,45.0],[33.9,44.4],[32.5,45.3],[33.6,45.9],[31.7,46.3],[30.7,46.4],[29.8,45.3],[28.2,45.5],[28.9,46.5],[30.0,46.5],[29.6,47.5],[29.2,48.0],[27.5,48.4],[26.6,48.3],[24.9,47.7],[23.1,48.0]];
  const mapT=canvasTex(2048,1152,(g,w,h)=>{ const X=lo=>(lo-19)/(47-19)*w, Y=la=>h-(la-43)/(54.5-43)*h; g.fillStyle='#0c1624'; g.fillRect(0,0,w,h);
    g.strokeStyle='rgba(90,130,180,0.18)'; g.lineWidth=2; for(let lo=20;lo<47;lo+=2){ g.beginPath(); g.moveTo(X(lo),0); g.lineTo(X(lo),h); g.stroke(); } for(let la=44;la<55;la+=1){ g.beginPath(); g.moveTo(0,Y(la)); g.lineTo(w,Y(la)); g.stroke(); }
    g.beginPath(); UA.forEach(([lo,la],i)=>i?g.lineTo(X(lo),Y(la)):g.moveTo(X(lo),Y(la))); g.closePath(); g.fillStyle='#1c3a5c'; g.fill(); g.lineWidth=5; g.strokeStyle='#7ab0e8'; g.stroke();
    g.strokeStyle='#e05a4a'; g.lineWidth=6; g.setLineDash([18,10]); g.beginPath(); [[37.6,50.0],[37.8,49.2],[37.6,48.4],[37.2,47.8],[35.9,47.4],[34.8,47.2],[33.2,46.8]].forEach(([lo,la],i)=>i?g.lineTo(X(lo),Y(la)):g.moveTo(X(lo),Y(la))); g.stroke(); g.setLineDash([]);
    g.fillStyle='#e8d070'; g.beginPath(); g.arc(X(30.52),Y(50.45),14,0,7); g.fill(); g.font='700 46px "IBM Plex Mono"'; g.fillStyle='#dcdad4'; g.fillText('КИЇВ',X(30.52)+22,Y(50.45)-18);
    g.font='800 64px "Barlow Condensed"'; g.fillStyle='#9aa8b8'; g.fillText('УКРАЇНА',X(27),Y(48.9)); g.fillStyle='#c88a8a'; g.fillText('РОСІЯ',X(41.5),Y(53.4)); });
  const scr=texPlane(mapT,9.6,5.4,true); scr.position.set(0,3.3,-6.03); opsG.add(scr); opsG.add(MD.rb(9.9,5.7,0.12,0.03,darkM,0,3.3,-6.1));
  OP.marks=[]; const mk=new THREE.MeshBasicMaterial({color:new THREE.Color(0xe85a4a).multiplyScalar(1.1),toneMapped:false});
  for(let i=0;i<70;i++){ const c=i%10, r=Math.floor(i/10); const m=new THREE.Mesh(new THREE.PlaneGeometry(0.11,0.11),mk); m.position.set(1.15+c*0.25,4.6-r*0.25,-6.015); opsG.add(m); OP.marks.push(m); }
  for(const s of [-1,1]){ const side=texPlane(canvasTex(512,768,(g,w,h)=>{ g.fillStyle='#0c1624'; g.fillRect(0,0,w,h); for(let i=0;i<14;i++){ g.fillStyle=i%4===0?'#3a5a8a':'#1e3048'; g.fillRect(30,40+i*50,w-60-(i*37%120),26); } }),2.6,3.9,true); side.position.set(s*6.4,3.3,-6.03); opsG.add(side); opsG.add(MD.rb(2.8,4.1,0.1,0.02,darkM,s*6.4,3.3,-6.1)); }
  // two rows of desks (thin top, legs, set-back panel), monitors on stands, keyboards; operators in chairs facing the wall
  const deskM=PM(0x3a3c40,{r:0.5,m:0.3}), legM=PM(0x1e2024,{r:0.4,m:0.6});
  OP.ppl=[]; [[-0.6,6],[2.4,6]].forEach(([z,n],row)=>{ const L=n*1.6; opsG.add(MD.rb(L,0.04,0.8,0.01,deskM,0,0.74,z)); for(const x of [-L/2+0.06,L/2-0.06]) for(const dz of [-0.34,0.34]) opsG.add(MD.cy(0.025,0.025,0.72,legM,x,0.36,z+dz,8)); opsG.add(MD.rb(L-0.2,0.45,0.02,0.005,legM,0,0.45,z-0.36));
    for(let i=0;i<n;i++){ const x=-L/2+0.8+i*1.6; const mon=texPlane(canvasTex(256,160,(g,w,h)=>{ g.fillStyle='#0e1a2a'; g.fillRect(0,0,w,h); g.strokeStyle='#5a8ac8'; g.lineWidth=3; g.strokeRect(14,14,w-28,h-28); for(let k=0;k<5;k++){ g.fillStyle='#2a4a70'; g.fillRect(24,26+k*24,60+((i*31+k*17+row*13)%120),10); } }),0.56,0.34,true); mon.position.set(x,1.12,z-0.16); opsG.add(mon); opsG.add(MD.rb(0.6,0.38,0.03,0.01,darkM,x,1.12,z-0.18)); opsG.add(MD.cy(0.02,0.02,0.24,legM,x,0.88,z-0.2,8)); opsG.add(MD.rb(0.2,0.015,0.14,0.005,legM,x,0.765,z-0.2));
      opsG.add(MD.rb(0.42,0.015,0.14,0.004,PM(0x24262a,{r:0.6}),x,0.768,z+0.1));
      if((i+row)%3!==2){ const s=MD.seated({chairOpts:{style:'conference',color:0x2a2e36},humanOpts:{seed:120+i+row*7,outfit:'suit',top:[0x3a4434,0x2a2e36,0x343a30][i%3],tie:0x2a3028,hands:'table',tableY:0.76}}); s.position.set(x,0,z+0.72); s.rotation.y=Math.PI; opsG.add(s); OP.ppl.push(s); }
      else { const c=MD.chair({style:'conference',color:0x2a2e36}); c.position.set(x,0,z+0.75); c.rotation.y=Math.PI+0.25; opsG.add(c); } } });
}

/* ---------------------------------------------------------------- E) SQUARE: column with a gilded figure, big LED screen with the 48-hour countdown */
const SQR=V(2400,0,0); const sqrG=new THREE.Group(); sqrG.position.copy(SQR); scene.add(sqrG); const SQ={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,200),PM(0x6a6864,{r:0.85,noise:211,rep:50,bump:0.4})); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; sqrG.add(gr);
  const snowP=new THREE.Mesh(new THREE.PlaneGeometry(300,60),snowM); snowP.rotation.x=-Math.PI/2; snowP.position.set(0,0.01,-60); sqrG.add(snowP);
  // column on a stepped plinth, capital, gilded figure (lathe body + arms raised) on top
  const wh=PM(0xc8c4ba,{r:0.6,noise:212,rep:2,bump:0.3}), gold=PM(0xc8a048,{r:0.3,m:0.9});
  for(let k=0;k<3;k++) sqrG.add(MD.rb(10-k*2.4,1.0,10-k*2.4,0.05,wh,0,0.5+k*1.0,-14));
  sqrG.add(MD.rb(3.2,4,3.2,0.1,wh,0,5,-14)); sqrG.add(MD.cy(1.0,1.2,40,wh,0,27,-14,32)); sqrG.add(MD.rb(3.0,1.2,3.0,0.1,wh,0,47.6,-14)); sqrG.add(MD.cy(1.0,1.3,1.4,gold,0,48.9,-14,24));
  const fig=new THREE.Group(); fig.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[1.2,0],[0.9,1.6],[0.6,3.2],[0.55,3.6],[0.35,3.9],[0.4,4.3],[0,4.6]].map(p=>new THREE.Vector2(p[0],p[1])),24),gold));
  for(const s of [-1,1]){ fig.add(link(V(s*0.5,3.6,0),V(s*1.6,5.2,0.2),0.16,gold)); } fig.add(link(V(-1.6,5.2,0.2),V(1.6,5.2,0.2),0.06,gold)); fig.position.set(0,49.6,-14); sqrG.add(shadowAll(fig));
  // buildings round the square, one with a big LED screen on a steel frame
  const cols=[0xc4bca8,0xb8b0a0,0xccc2ae];
  for(let i=0;i<5;i++){ const b=building(32,16,8+(i%3),cols[i%3],90+i,3.2,0.22); b.position.set(-70+i*34,0,-48); sqrG.add(b); }
  SQ.screenT=canvasTex(1024,512,()=>{}); SQ.draw=(t)=>{ const c=SQ.screenT.image, g=c.getContext('2d'); g.fillStyle='#0a0e18'; g.fillRect(0,0,1024,512); g.fillStyle='#e6c24a'; g.font='800 120px "Barlow Condensed"'; g.textAlign='center'; g.fillText('ТИША · 48 ГОДИН',512,170);
    g.fillStyle='#dcdad4'; g.font='700 150px "IBM Plex Mono"'; const s=Math.max(0,Math.floor(48*3600-(t%60)*1)); const hh=String(Math.floor(s/3600)).padStart(2,'0'), mm=String(Math.floor(s/60)%60).padStart(2,'0'), ss=String(s%60).padStart(2,'0'); g.fillText(hh+':'+mm+':'+ss,512,380); SQ.screenT.needsUpdate=true; };
  const scr=texPlane(SQ.screenT,18,9,true); scr.position.set(34,22,-39.7); sqrG.add(scr); sqrG.add(MD.rb(18.8,9.8,0.6,0.1,darkM,34,22,-40.1));
  SQ.people=[]; for(let i=0;i<14;i++){ const p=person({female:i%3===0}); p.position.set(-14+(i%7)*3.6+(rnd(i+60)-0.5)*1.4,0,6+Math.floor(i/7)*3.2+(rnd(i+61)-0.5)*1.0); p.rotation.y=Math.PI*1.0+(rnd(i+62)-0.5)*0.9; sqrG.add(p); SQ.people.push(p); }
  SQ.lamps=[]; for(let i=0;i<6;i++){ const l=streetLamp(7.5); l.position.set(-30+i*12,0,(i%2?-4:14)); l.rotation.y=i%2?0:Math.PI; sqrG.add(l); SQ.lamps.push(l); }
}

/* ---------------------------------------------------------------- F) FRONT LINE in snow: sandbag parapet, posts with barbed wire, flashes on the horizon */
const FRT=V(3000,0,0); const frtG=new THREE.Group(); frtG.position.copy(FRT); scene.add(frtG); const FR={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(800,600,80,60),snowD); gr.rotation.x=-Math.PI/2; const a=gr.geometry.attributes.position.array; for(let i=0;i<a.length;i+=3){ const x=a[i], y=a[i+1]; a[i+2]=(Math.sin(x*0.05)*Math.cos(y*0.04)*1.2+Math.sin(x*0.13+y*0.09)*0.4)*Math.min(1,Math.hypot(x,y+0)/40); } gr.geometry.computeVertexNormals(); gr.receiveShadow=true; frtG.add(gr);
  const bagM=PM(0x8a7c5e,{r:0.95,noise:350,rep:1,bump:0.5});
  for(let row=0;row<5;row++) for(let i=0;i<22;i++){ const x=-6+i*0.56+(row%2)*0.28; if(row>=3&&i>=9&&i<=11) continue; const b=MD.rb(0.54,0.17,0.32,0.07,bagM,x,0.085+row*0.165,0); b.rotation.y=(rnd(i+row*31)-0.5)*0.12; b.scale.y=0.92+rnd(i*3+row)*0.12; frtG.add(b); }
  for(let i=0;i<22;i++){ const x=-6+i*0.56; const b=MD.rb(0.54,0.17,0.32,0.07,bagM,x,0.085,0.34); frtG.add(b); }
  for(let i=0;i<7;i++){ const x=-5+i*1.9; frtG.add(MD.cy(0.05,0.06,1.6,PM(0x5a4a38,{r:0.9}),x,0.8,-0.5)); }
  const wood=PM(0x5a4a38,{r:0.9,noise:351,rep:1});
  FR.wire=[]; for(let i=0;i<14;i++){ const x=-28+i*4.2, z=-14-(i%2)*0.4; frtG.add(MD.cy(0.05,0.06,1.4,wood,x,0.7,z,8)); FR.wire.push(V(x,1.2,z)); }
  for(const yo of [0,-0.45]){ const pts=FR.wire.map(p=>p.clone().add(V(0,yo,0))); const c=new THREE.CatmullRomCurve3(pts); frtG.add(new THREE.Mesh(new THREE.TubeGeometry(c,200,0.012,5),PM(0x6a6a6a,{r:0.5,m:0.7}))); }
  const coil=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:400},(_,k)=>{ const a=k*0.5; return V(-28+k*0.14,0.45+Math.sin(a)*0.4,-14.2+Math.cos(a)*0.4); })),1600,0.01,4),PM(0x7a7a7a,{r:0.45,m:0.7})); frtG.add(coil);
  FR.smoke=[0,1,2].map(i=>{ const s=Smoke({n:18,w:8,h:60,color:0x3a3a40,seed:30+i,drift:14}); s.position.set(-140+i*120,0,-300-i*40); frtG.add(s); return s; });
  FR.flash=[0,1,2].map(i=>{ const s=glowSprite(0xffb070); s.position.set(-120+i*110,14,-260); frtG.add(s); const L=new THREE.PointLight(0xff9a50,0,500,1.2); L.position.set(-120+i*110,30,-220); frtG.add(L); return {s,L,ph:i*1.37}; });
}

/* ---------------------------------------------------------------- G) ORTHODOX CHURCH at night: blue walls, white pilasters, gilded onion domes with crosses */
const IGL=V(3600,0,0); const iglG=new THREE.Group(); iglG.position.copy(IGL); scene.add(iglG); const IG={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,200),snowD); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; iglG.add(gr);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(6,40),PM(0x6a6460,{r:0.85,noise:213,rep:8})); path.rotation.x=-Math.PI/2; path.position.set(0,0.02,20); iglG.add(path);
  const blue=PM(0x5a86b8,{r:0.75,noise:214,rep:2,bump:0.2}), white=PM(0xccc8be,{r:0.7}), gold=PM(0xd0a848,{r:0.25,m:1});
  const body=MD.rb(22,14,18,0.1,blue,0,7,-10); iglG.add(body);
  for(const x of [-11,-5.5,5.5,11]) iglG.add(MD.rb(0.8,14,0.4,0.05,white,x*0.98,7,-0.9));
  iglG.add(MD.rb(22.6,0.8,18.6,0.05,white,0,14.2,-10)); iglG.add(MD.rb(22.6,0.6,18.6,0.05,white,0,0.3,-10));
  for(let k=0;k<2;k++) for(const x of [-8,-3,3,8]){ const w=texPlane(canvasTex(128,256,(g,w,h)=>{ g.fillStyle='#2a2418'; g.fillRect(0,0,w,h); g.fillStyle='#d8a050'; g.globalAlpha=0.55; g.fillRect(10,30,w-20,h-40); g.globalAlpha=1; g.strokeStyle='#ccc8be'; g.lineWidth=10; g.beginPath(); g.moveTo(5,h); g.lineTo(5,60); g.arc(64,60,59,Math.PI,0); g.lineTo(123,h); g.stroke(); }),1.4,2.8,true); w.position.set(x,3.6+k*6,-0.89); iglG.add(w); }
  const door=MD.rb(3,4.4,0.3,0.05,PM(0x3a2a1a,{r:0.6}),0,2.2,-0.85); iglG.add(door); const arch=new THREE.Mesh(new THREE.TorusGeometry(1.7,0.18,10,24,Math.PI),white); arch.position.set(0,4.4,-0.7); iglG.add(arch);
  const onion=(r,h)=>new THREE.LatheGeometry(Array.from({length:24},(_,k)=>{ const u=k/23; const rr=u<0.55?r*(0.95+0.25*Math.sin(u/0.55*Math.PI*0.9)):r*1.1*Math.pow(Math.max(0,1-(u-0.55)/0.45),1.35); return new THREE.Vector2(Math.max(0.02,rr),u*h); }),32);
  const dome=(x,z,r,y0,dh)=>{ const g=new THREE.Group(); g.add(MD.cy(r*0.95,r*0.95,dh,blue,0,dh/2,0,32)); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const w=MD.rb(0.12*r,dh*0.55,0.12*r,0.02,PM(0x1a1814,{r:0.6}),Math.cos(a)*r*0.96,dh*0.5,Math.sin(a)*r*0.96); w.rotation.y=-a; g.add(w); }
    g.add(MD.cy(r*1.05,r*1.05,0.25,white,0,dh,0,32)); const o=new THREE.Mesh(onion(r,r*2.4),gold); o.position.y=dh+0.12; g.add(o);
    const cr=new THREE.Group(); cr.add(MD.rb(0.08*r+0.06,1.4*r/2+0.6,0.08*r+0.06,0.01,gold,0,0,0)); cr.add(MD.rb(0.6*r/2+0.4,0.06+0.04*r,0.08,0.01,gold,0,0.22*r,0)); cr.add(MD.rb(0.35*r/2+0.25,0.05+0.03*r,0.08,0.01,gold,0,-0.15*r,0)); cr.position.y=dh+0.12+r*2.4+0.35*r+0.2; g.add(cr);
    g.position.set(x,y0,z); iglG.add(shadowAll(g)); return g; };
  dome(0,-10,3.2,14.5,4.5); for(const [x,z] of [[-7,-4.5],[7,-4.5],[-7,-15.5],[7,-15.5]]) dome(x,z,1.6,14.5,2.4);
  for(const [x,z] of [[-14,8],[14,8],[-9,16],[9,16]]){ const l=streetLamp(5); l.position.set(x,0,z); l.rotation.y=Math.atan2(-x,-z); iglG.add(l); }
  IG.spots=[-1,1].map(s=>{ const L=new THREE.SpotLight(0xffe0b8,0,90,0.6,0.5,1.0); L.position.set(s*16,0.6,14); L.target.position.set(0,9,-4); iglG.add(L); iglG.add(L.target); iglG.add(MD.rb(0.5,0.4,0.5,0.06,darkM,s*16,0.2,14)); return L; });
  for(let i=0;i<4;i++){ const b=building(30,14,6,[0xb8b0a2,0xa8a49c][i%2],150+i,3.2,0.2); b.position.set(-70+i*46,0,-70); iglG.add(b); }
}

/* ---------------------------------------------------------------- H) MINSK, 12 FEB 2015 (sepia): long table, four leaders, flags */
const MNS=V(4200,0,0); const mnsG=new THREE.Group(); mnsG.position.copy(MNS); scene.add(mnsG); const MN={};
{ const fl=new THREE.Mesh(new THREE.PlaneGeometry(26,20),PM(0x6a5444,{r:0.55,noise:215,rep:6,bump:0.2})); fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; mnsG.add(fl);
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(12,6),PM(0x5a2a28,{r:0.9,noise:216,rep:4})); rug.rotation.x=-Math.PI/2; rug.position.set(0,0.01,0); mnsG.add(rug);
  const wallM=PM(0xc8bca4,{r:0.8,noise:217,rep:3}); mnsG.add(MD.rb(26,7,0.3,0.02,wallM,0,3.5,-7.2)); for(const s of [-1,1]) mnsG.add(MD.rb(0.3,7,20,0.02,wallM,s*13,3.5,2.8));
  for(let i=0;i<7;i++) mnsG.add(MD.rb(0.5,7,0.2,0.02,PM(0xb8a888,{r:0.7}),-10.5+i*3.5,3.5,-7.0));
  const curt=PM(0x8a6a4a,{r:0.9}); for(const x of [-7,0,7]){ const c=new THREE.Mesh(new THREE.PlaneGeometry(2.6,5.6,24,1),curt); const a=c.geometry.attributes.position.array; for(let i=0;i<a.length;i+=3) a[i+2]=Math.sin(a[i]*7)*0.06; c.geometry.computeVertexNormals(); c.position.set(x,3.4,-6.95); mnsG.add(c); }
  // long table: thin top, apron, legs, set-back modesty panel; leaders seated on the far side facing camera, papers, mics, water
  const wood=PM(0x4a3020,{r:0.35,noise:218,rep:2,clearcoat:0.5}); mnsG.add(MD.rb(9,0.05,1.6,0.01,wood,0,0.755,0)); mnsG.add(MD.rb(8.8,0.1,1.5,0.01,wood,0,0.68,0));
  for(const x of [-4.3,4.3]) for(const z of [-0.6,0.6]) mnsG.add(MD.cy(0.04,0.035,0.68,wood,x,0.34,z,10)); mnsG.add(MD.rb(8.4,0.45,0.03,0.005,wood,0,0.42,0.2));
  const cloth=new THREE.Mesh(new THREE.PlaneGeometry(8.9,1.5),PM(0x3a4a3a,{r:0.95})); cloth.rotation.x=-Math.PI/2; cloth.position.set(0,0.782,0); mnsG.add(cloth);
  MN.ldr=[]; [-3,-1,1,3].forEach((x,i)=>{ const s=MD.seated({chairOpts:{style:'conference',color:0x5a3a2a,frame:0x3a2a1a},humanOpts:{seed:400+i,outfit:'suit',top:[0x22242a,0x2a2e36,0x1e2028,0x2a2a30][i],tie:[0x6a2028,0x1a3a6a,0x6a2028,0x2a3a5a][i],female:i===2,hands:'table',tableY:0.78}}); s.position.set(x,0,-1.32); mnsG.add(s); MN.ldr.push(s);
    const pap=MD.rb(0.3,0.006,0.42,0.002,PM(0xd8d4c8,{r:0.9}),x+0.05,0.788,-0.35); pap.rotation.y=0.1; mnsG.add(pap); const mic=MD.deskMic(); mic.position.set(x-0.35,0.783,-0.4); mic.rotation.y=Math.PI; mnsG.add(mic);
    const bt=MD.cy(0.035,0.035,0.24,new THREE.MeshPhysicalMaterial({color:0x8aa0a8,roughness:0.1,transmission:0.5,transparent:true,opacity:0.7}),x+0.42,0.905,-0.55,14); mnsG.add(bt); });
  ['ru','fr','ua','de','by'].forEach((k,i)=>{ const f=standFlag(k,2.6); f.position.set(-5+i*2.5,0,-6.2); mnsG.add(f); });
  MN.aides=[]; for(let i=0;i<5;i++){ const p=MD.human({seed:420+i,outfit:'suit',top:0x22242a}); p.position.set(-5.2+i*2.6,0,-4.4); mnsG.add(p); MN.aides.push(p); }
  MN.lights=[0,1,2].map(i=>{ const L=new THREE.PointLight(0xffe8c8,0,30,1.4); L.position.set(-6+i*6,6.2,1); mnsG.add(L); return L; });
  for(let i=0;i<3;i++){ const ch=new THREE.Group(); ch.add(MD.cy(0.02,0.02,0.6,PM(0xb89848,{r:0.3,m:0.9}),0,6.7,0,8)); ch.add(new THREE.Mesh(new THREE.SphereGeometry(0.4,20,12),glowM(0xffe0b0,0.9))); ch.children[1].position.y=6.25; ch.position.set(-6+i*6,0,1); mnsG.add(ch); }
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(26,20),PM(0xd0c8b4,{r:0.9})); ceil.rotation.x=Math.PI/2; ceil.position.set(0,7,2.8); mnsG.add(ceil);
}

/* ---------------------------------------------------------------- I) DEBALTSEVE, FEB 2015 (sepia, snow): damaged houses, smoke, army trucks pulling out */
const DEB=V(4800,0,0); const debG=new THREE.Group(); debG.position.copy(DEB); scene.add(debG); const DB={};
{ const gr=new THREE.Mesh(new THREE.PlaneGeometry(600,400),snowD); gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; debG.add(gr);
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(600,8),PM(0x6a645c,{r:0.9,noise:219,rep:60,bump:0.5})); rd.rotation.x=-Math.PI/2; rd.position.set(0,0.02,0); rd.receiveShadow=true; debG.add(rd);
  for(let i=0;i<60;i++){ const r=new THREE.Mesh(new THREE.PlaneGeometry(10,0.5),PM(0x4a4640,{r:0.95})); r.rotation.x=-Math.PI/2; r.position.set(-300+i*10,0.03,(i%2?1.6:-1.6)); debG.add(r); }
  const house=(seed,dmg)=>{ const g=new THREE.Group(); const w=7+rnd(seed)*3, d=6+rnd(seed+1)*2, h=3.2; const wc=[0xb8ae98,0xa89c84,0xc0b4a0][seed%3];
    g.add(MD.rb(w,h,d,0.05,PM(wc,{r:0.9,noise:220+seed%3,rep:2,bump:0.3}),0,h/2,0));
    const rs=new THREE.Shape([new THREE.Vector2(-d/2-0.4,0),new THREE.Vector2(d/2+0.4,0),new THREE.Vector2(0,2.6)]); const rg=new THREE.ExtrudeGeometry(rs,{depth:w+0.6,bevelEnabled:false}); rg.translate(0,0,-(w+0.6)/2);
    const roof=new THREE.Mesh(rg,PM(dmg?0x3a3430:0x6a5a4a,{r:0.85,noise:223,rep:2})); roof.rotation.y=Math.PI/2; roof.position.y=h; if(dmg) roof.scale.set(1,0.7,0.62),roof.position.x=-w*0.19; g.add(roof);
    const snowR=new THREE.Mesh(rg,snowD); snowR.rotation.y=Math.PI/2; snowR.position.y=h+0.04; snowR.scale.set(1.01,1.01,dmg?0.6:1.0); if(dmg) snowR.position.x=-w*0.2; snowR.scale.y*=dmg?0.7:1; g.add(snowR);
    for(const x of [-w*0.28,w*0.28]){ const win=texPlane(canvasTex(64,96,(c,W,H)=>{ c.fillStyle=dmg?'#0a0a0a':'#1a1e26'; c.fillRect(0,0,W,H); c.strokeStyle='#d8d0c0'; c.lineWidth=6; c.strokeRect(3,3,W-6,H-6); c.beginPath(); c.moveTo(W/2,0); c.lineTo(W/2,H); c.moveTo(0,H*0.4); c.lineTo(W,H*0.4); c.stroke(); }),1.1,1.5); win.position.set(x,1.7,d/2+0.01); g.add(win); }
    g.add(MD.rb(0.6,1.4,0.6,0.04,PM(0x7a5a4a,{r:0.9}),w*0.25,h+1.8,-d*0.2));
    if(dmg){ const hole=texPlane(canvasTex(128,128,(c)=>{ c.fillStyle='rgba(0,0,0,0)'; c.clearRect(0,0,128,128); c.fillStyle='#14100c'; c.beginPath(); for(let k=0;k<14;k++){ const a=k/14*Math.PI*2, r=40+((k*37)%20); c.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r); } c.fill(); }),2.6,2.6,false,{transparent:true}); hole.position.set(w*0.05,1.9,d/2+0.015); g.add(hole); }
    return shadowAll(g); };
  DB.smoke=[]; for(let i=0;i<14;i++){ for(const s of [-1,1]){ const dmg=rnd(i*2+(s>0?1:0)+50)<0.4; const h=house(i*2+(s>0?1:0),dmg); h.position.set(-90+i*14+(rnd(i)-0.5)*3,0,s*(14+rnd(i+9)*4)); if(s<0) h.rotation.y=Math.PI; debG.add(h);
    if(dmg&&DB.smoke.length<5){ const sm=Smoke({n:18,w:3,h:30,color:0x3a3634,seed:i+20,drift:8}); sm.position.copy(h.position); debG.add(sm); DB.smoke.push(sm); } } }
  const sign=new THREE.Group(); sign.add(MD.cy(0.05,0.05,2.6,steelM,-1.2,1.3,0,8)); sign.add(MD.cy(0.05,0.05,2.6,steelM,1.2,1.3,0,8));
  const sp=texPlane(signTex(['ДЕБАЛЬЦЕВЕ'],{w:1024,h:256,bg:'#dcdad4',fg:'#1a1a1a',font:'800 150px "Barlow Condensed"'}),3,0.75); sp.position.set(0,2.2,0.06); sign.add(sp); sign.add(MD.rb(3.1,0.82,0.06,0.01,darkM,0,2.2,0)); sign.position.set(30,0,6.2); sign.rotation.y=-0.4; debG.add(shadowAll(sign));
  DB.trucks=[0,1,2,3].map(i=>{ const t=MD.truck({kind:'army'}); debG.add(t); t.userData.x0=-10-i*12; return t; });
}
