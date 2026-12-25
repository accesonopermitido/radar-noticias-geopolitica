
/* ======================= SET STU: studio props ======================= */
const STUO=V(2000,0,0); const STU=new THREE.Group(); STU.position.copy(STUO); scene.add(STU); SETS.stu=STU;
const stuS=studio(STU,320,0x140f34,0x4a2248);
const P={ph:V(0,0,0),cal:V(45,0,0),sc:V(90,0,0),un:V(0,0,-45),mt:V(45,0,-45),d13:V(90,0,-45),torn:V(135,0,0),les:V(0,0,45),c30:V(45,0,45),hg:V(90,0,45),camr:V(135,0,45),keys:V(60,0,95)};
const at=(k,o)=>{ o.position.copy(P[k]); STU.add(o); return prop(o); };
/* A) three phones with call arcs */
function phone(city,flag){ const g=new THREE.Group(); g.add(rbox(2.6,5.2,0.36,0.4,PM(0x1c1e24,{r:0.2,m:0.8,cc:1}),0,0,0));
  const sc=tex(400,800,(c,w,h)=>{ const gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#14304f'); gr.addColorStop(1,'#0a1426'); c.fillStyle=gr; c.fillRect(0,0,w,h);
    c.fillStyle='#9fe9ff'; c.font='700 30px "IBM Plex Mono"'; c.textAlign='center'; c.fillText('LLAMADA',w/2,120); c.fillStyle='#fff'; c.font='800 64px "Barlow Condensed"'; c.fillText(city,w/2,520);
    c.beginPath(); c.arc(w/2,320,100,0,7); c.fillStyle='#24486e'; c.fill(); c.drawImage(flag.image,w/2-80,270,160,96);
    c.fillStyle='#2ecc71'; c.beginPath(); c.arc(w/2,680,52,0,7); c.fill(); });
  const s=new THREE.Mesh(new THREE.PlaneGeometry(2.36,4.9),new THREE.MeshBasicMaterial({map:sc,toneMapped:false,color:new THREE.Color(1.15,1.15,1.15)})); s.position.z=0.19; g.add(s);
  return shadowAll(g); }
const phones=at('ph',new THREE.Group()); const PH=[];
[['WASHINGTON','us',0],['MOSCÚ','ru',-7],['KIEV','ua',7]].forEach(([c,f,x],i)=>{ const p=phone(c,flagTex(f)); p.position.set(x,4.5+(i?0:2),i?-2:0); p.rotation.y=-x*0.03; phones.add(p); PH.push(p); });
const arcM=glowM(0x3bd5ff,2.6);
const arcs=[1,2].map(i=>{ const a=PH[0].position.clone().add(V(0,2.6,0)), b=PH[i].position.clone().add(V(0,2.6,0)); const cur=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,0.5).add(V(0,5,1)),b);
  const m=new THREE.Mesh(new THREE.TubeGeometry(cur,80,0.09,8,false),arcM); phones.add(m); return m; });
/* B) three calendar blocks (48 h truces) */
function calBlock(top,big,sub,col='#d8261c'){ const g=new THREE.Group(); const t=tex(600,640,(c,w,h)=>{ c.fillStyle='#f6f3ec'; c.fillRect(0,0,w,h); c.fillStyle=col; c.fillRect(0,0,w,150); c.fillStyle='#fff'; c.font='800 92px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(top,w/2,80);
    c.fillStyle='#1b1d22'; c.font='800 210px "Barlow Condensed"'; c.fillText(big,w/2,350); c.fillStyle='#55585f'; c.font='700 46px "IBM Plex Mono"'; c.fillText(sub,w/2,540); });
  const mats=[whiteM,whiteM,whiteM,whiteM,new THREE.MeshStandardMaterial({map:t,roughness:0.55}),whiteM];
  const b=new THREE.Mesh(new (bagGeo.constructor)(6,6.4,1.2,4,0.25),PM(0xe9e5dc,{r:0.6})); g.add(b); const face=new THREE.Mesh(new THREE.PlaneGeometry(5.7,6.1),mats[4]); face.position.z=0.61; g.add(face);
  for(const x of [-1.6,1.6]){ const r=new THREE.Mesh(new THREE.TorusGeometry(0.4,0.08,10,24),pipeM); r.position.set(x,3.2,0); g.add(r); } return shadowAll(g); }
const cals=at('cal',new THREE.Group()); const CAL=[calBlock('NAVIDAD','24–25','DICIEMBRE · 48 H'),calBlock('NOCHEVIEJA','31–1','DIC – ENE · 48 H'),calBlock('NAVIDAD ORTODOXA','5–7','ENERO · 48 H')];
CAL.forEach((c,i)=>{ c.position.set(-8+i*8,3.6,0); c.rotation.y=(1-i)*0.18; cals.add(c); });
/* C) two scoreboards */
function board(flag,col){ const g=new THREE.Group(); g.add(rbox(9,5.2,1.0,0.35,PM(0x1a1f2b,{r:0.3,m:0.6,cc:0.8}),0,0,0)); const d=dynTex(900,480);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(8.4,4.5),new THREE.MeshBasicMaterial({map:d.t,toneMapped:false,color:new THREE.Color(1.6,1.6,1.6)})); s.position.z=0.52; g.add(s);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.44),new THREE.MeshStandardMaterial({map:flagTex(flag),roughness:0.6})); f.position.set(0,3.6,0.1); g.add(f);
  g.add(cyl(0.15,0.15,5,pipeM,-3.6,-5,0,10)); g.add(cyl(0.15,0.15,5,pipeM,3.6,-5,0,10));
  g.setN=(n,lab)=>d.set(n+lab,(c,w,h)=>{ c.fillStyle='rgba(0,0,0,0)'; c.fillRect(0,0,w,h); c.fillStyle=col; c.font='700 230px "IBM Plex Mono"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(n,w/2,h/2-30); c.fillStyle='#cfd8e8'; c.font='700 44px "IBM Plex Mono"'; c.fillText(lab,w/2,h-50); });
  return shadowAll(g); }
const scores=at('sc',new THREE.Group()); const bUA=board('ua','#ffd24a'), bRU=board('ru','#ff5a3a'); bUA.position.set(-6,7.5,0); bRU.position.set(6,7.5,0); bUA.rotation.y=0.12; bRU.rotation.y=-0.12; scores.add(bUA); scores.add(bRU);
/* D) UN podium with emblem + flags */
const unP=at('un',new THREE.Group());
{ unP.add(rbox(4.2,4.0,2.4,0.18,PM(0x2c3e5a,{r:0.4,cc:0.6}),0,2.0,0)); unP.add(rbox(4.8,0.3,2.9,0.12,PM(0x2c3e5a,{r:0.4,cc:0.6}),0,4.1,-0.05));
  const em=tex(512,512,(c,w,h)=>{ c.fillStyle='#4b92db'; c.beginPath(); c.arc(256,256,250,0,7); c.fill(); c.strokeStyle='#fff'; c.lineWidth=12; for(const r of [60,120,180]){ c.beginPath(); c.arc(256,256,r,0,7); c.stroke(); } c.beginPath(); c.moveTo(76,256); c.lineTo(436,256); c.moveTo(256,76); c.lineTo(256,436); c.stroke();
    c.lineWidth=14; c.beginPath(); c.arc(256,256,215,2.3,4.0); c.stroke(); c.beginPath(); c.arc(256,256,215,-0.85,0.85); c.stroke(); });
  const seal=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,0.1,48),[PM(0xdfe6ee,{r:0.3,m:0.9}),new THREE.MeshStandardMaterial({map:em,roughness:0.35}),PM(0xdfe6ee,{r:0.3,m:0.9})]); seal.rotation.x=Math.PI/2; seal.position.set(0,2.3,1.24); unP.add(seal);
  for(const x of [-0.5,0.5]){ const mic=new THREE.Group(); mic.add(cyl(0.03,0.03,1.2,pipeM,0,0.6,0,8)); const hd=new THREE.Mesh(new THREE.CapsuleGeometry(0.09,0.22,6,12),blackM); hd.position.y=1.25; mic.add(hd); mic.position.set(x,4.3,0.5); mic.rotation.x=0.35; unP.add(mic); }
  const f1=poleFlag('un',{h:7}); f1.position.set(-4.6,0,-1.2); unP.add(f1); const wall=rbox(16,9,0.4,0.2,PM(0x1d3c66,{r:0.5,noise:84,rep:2}),0,4.5,-3); unP.add(wall);
  const big=new THREE.Mesh(new THREE.CircleGeometry(3,64),new THREE.MeshBasicMaterial({map:em,toneMapped:false,color:new THREE.Color(1.1,1.1,1.1)})); big.position.set(2.5,5.2,-2.78); unP.add(big); shadowAll(unP); }
const satMini=satellite(); satMini.scale.setScalar(0.6); const satS=at('un',new THREE.Group()); satS.add(satMini);
/* E) Minsk round table: 4 flags, document, pens */
const mt=at('mt',new THREE.Group());
{ const top=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(6.6,0),new THREE.Vector2(6.8,0.15),new THREE.Vector2(6.8,0.45),new THREE.Vector2(6.6,0.6),new THREE.Vector2(0,0.6)],64),PM(0x5a3520,{r:0.35,cc:0.8,noise:31,rep:3})); top.position.y=3.2; mt.add(top);
  mt.add(cyl(0.8,1.4,3.2,PM(0x3a2214,{r:0.4}),0,1.6,0,32)); const cloth=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,0.03,64),PM(0x1f3d2a,{r:0.9})); cloth.position.y=3.82; mt.add(cloth);
  [['ru',-4.4,-3.6],['ua',4.4,-3.6],['de',-4.4,3.6],['fr',4.4,3.6]].forEach(([f,x,z])=>{ const st=new THREE.Group(); st.add(cyl(0.04,0.04,2.2,goldM,0,1.1,0,8)); st.add(cyl(0.35,0.4,0.15,goldM,0,0.07,0,20));
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.84),new THREE.MeshStandardMaterial({map:flagTex(f),side:THREE.DoubleSide,roughness:0.8})); fl.position.set(0.72,1.75,0); st.add(fl); st.position.set(x,3.82,z); st.rotation.y=Math.atan2(-x,-z)+Math.PI/2; mt.add(st); });
  const d=paper(3.2,4.2,docTex(['Alto el fuego desde','el 15 de febrero.','Retirada de armas','pesadas. Observadores','de la OSCE.'],{top:'MINSK · 12 FEB 2015',title:'MINSK II'})); d.rotation.x=-Math.PI/2; d.position.set(0,3.9,0.6); mt.add(d);
  const pen=new THREE.Group(); pen.add(cyl(0.07,0.07,1.6,PM(0x111111,{r:0.2,cc:1}),0,0,0,12)); pen.add(cyl(0.075,0.075,0.3,goldM,0,0.6,0,12)); pen.rotation.set(0,0,Math.PI/2.3); pen.position.set(1.9,3.95,0.4); mt.add(pen); shadowAll(mt); }
/* F) 13-point document + torn versions */
const d13=at('d13',new THREE.Group());
const D13=paper(5.2,7,docTex([],{top:'MINSK II · 2015',title:'13 PUNTOS',list:['Alto el fuego','Retirar armas pesadas','Supervisión OSCE','Diálogo y elecciones','Amnistía','Intercambio de presos','Ayuda humanitaria','Lazos económicos','Control de frontera','Retirar tropas extranjeras','Reforma constitucional','Elecciones locales','Grupo de contacto'],sign:false})); D13.position.set(0,5.5,0); d13.add(D13);
const ticks=[]; for(let i=0;i<13;i++){ const x=new THREE.Mesh(new THREE.PlaneGeometry(0.28,0.28),new THREE.MeshBasicMaterial({map:tex(64,64,(c)=>{ c.strokeStyle='#d8261c'; c.lineWidth=10; c.beginPath(); c.moveTo(8,8); c.lineTo(56,56); c.moveTo(56,8); c.lineTo(8,56); c.stroke(); }),transparent:true})); x.position.set(-2.12,5.5+3.5-(300+i*52+14)/1060*7,0.25); d13.add(x); ticks.push(x); }
const tornM=torn(5.2,7,docTex(['Alto el fuego.','Retirada de armas.','Elecciones locales.','Control de frontera.'],{top:'MINSK · 2015',title:'MINSK II'})); tornM.position.set(14,5.5,0); d13.add(tornM);
const tornSet=at('torn',new THREE.Group()); const TORN=[['MINSK I','SEP 2014'],['MINSK II','FEB 2015'],['TREGUA','2025']].map(([a,b],i)=>{ const tr=torn(4.2,5.6,docTex(['Alto el fuego.','Las partes se','comprometen a...'],{top:b,title:a})); tr.position.set(-7+i*7,5,0); tr.rotation.y=(1-i)*0.15; tornSet.add(tr); return tr; });
/* G) lesson plaque: big number medallion */
function lesson(n,col){ const g=new THREE.Group(); const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,0.6,64),PM(col,{r:0.25,m:0.9})); disc.rotation.x=Math.PI/2; g.add(disc);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,0.25,16,64),PM(0xf2f0ea,{r:0.2,m:0.9})); g.add(ring);
  const nt=tex(512,512,(c,w,h)=>{ c.fillStyle='#fff'; c.font='800 380px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(n,w/2,h/2+20); });
  const num=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshBasicMaterial({map:nt,transparent:true,toneMapped:false,color:new THREE.Color(1.3,1.3,1.3)})); num.position.z=0.32; g.add(num);
  g.add(rbox(1.2,6,1.2,0.3,PM(0x241d48,{r:0.3,cc:0.8}),0,-6.4,0)); return shadowAll(g); }
const les=at('les',new THREE.Group()); const LES=[lesson('1',0x2b6fe0),lesson('2',0x9a3ad8),lesson('3',0x14a39a)]; LES.forEach(l=>{ l.position.set(0,7.2,0); les.add(l); });
/* H) 30-day calendar grid */
const c30=at('c30',new THREE.Group()); const C30=[];
{ const base=rbox(19,15,0.8,0.4,PM(0xf6f3ec,{r:0.6}),0,8.5,-0.5); c30.add(base); const head=rbox(19,2.6,1.0,0.4,redM,0,15.6,-0.4); c30.add(head);
  const ht=tex(1024,140,(c,w,h)=>{ c.fillStyle='#fff'; c.font='800 100px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('30 DÍAS · MARZO 2025',w/2,h/2+4); });
  const hp=new THREE.Mesh(new THREE.PlaneGeometry(17,2.3),new THREE.MeshBasicMaterial({map:ht,transparent:true})); hp.position.set(0,15.6,0.12); c30.add(hp);
  for(let i=0;i<30;i++){ const x=-7.5+(i%6)*3, y=13.1-Math.floor(i/6)*2.4; const cell=rbox(2.6,2.0,0.5,0.2,PM(0xe9e5dc,{r:0.6}),x,y,0); c30.add(cell);
    const nt=tex(128,128,(c,w,h)=>{ c.fillStyle='#2a2d33'; c.font='700 70px "IBM Plex Mono"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(String(i+1),w/2,h/2); }); const n=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshBasicMaterial({map:nt,transparent:true})); n.position.set(x,y,0.27); c30.add(n); C30.push(cell); }
  shadowAll(c30); }
const xMark=(()=>{ const g=new THREE.Group(); const m=glowM(0xff3a3a,2.6); for(const r of [0.785,-0.785]){ const b=rbox(9,1.3,0.6,0.3,m,0,0,0); b.rotation.z=r; g.add(b); } return g; })(); c30.add(xMark); xMark.position.set(0,8.6,1.5);
const okMark=(()=>{ const g=new THREE.Group(); const m=glowM(0x2ee07a,2.4); const a=rbox(3.2,1.1,0.6,0.3,m,-1.3,-0.6,0); a.rotation.z=-0.785; const b=rbox(6.4,1.1,0.6,0.3,m,1.2,0.6,0); b.rotation.z=0.9; g.add(a); g.add(b); return g; })();
/* I) hourglass 30 h */
const hgl=at('hg',new THREE.Group()); let sandTop, sandBot, sandStream;
{ const frame=PM(0x5a3520,{r:0.4,cc:0.7,noise:31,rep:2}); hgl.add(cyl(3.6,3.6,0.7,frame,0,0.35,0,48)); hgl.add(cyl(3.6,3.6,0.7,frame,0,12.65,0,48));
  for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; hgl.add(cyl(0.22,0.22,11.6,frame,Math.cos(a)*3.0,6.5,Math.sin(a)*3.0,12)); }
  const pts=[]; for(let i=0;i<=40;i++){ const u=i/40; const r=0.25+2.3*Math.pow(Math.abs(Math.cos(u*Math.PI)),0.7); pts.push(new THREE.Vector2(r,0.7+u*11.6)); }
  const glass=new THREE.Mesh(new THREE.LatheGeometry(pts,48),new THREE.MeshPhysicalMaterial({color:0xdfefff,roughness:0.05,metalness:0,transparent:true,opacity:0.22,clearcoat:1,side:THREE.DoubleSide,depthWrite:false})); hgl.add(glass);
  const sm=PM(0xe8b860,{r:0.85,noise:44,bump:0.02,rep:2}); sandTop=new THREE.Mesh(new THREE.ConeGeometry(2.1,3.2,40),sm); sandTop.rotation.x=Math.PI; hgl.add(sandTop);
  sandBot=new THREE.Mesh(new THREE.ConeGeometry(2.3,2.4,40),sm); hgl.add(sandBot); sandStream=cyl(0.07,0.07,5.4,sm,0,4.2,0,8); hgl.add(sandStream);
  const lt=tex(512,160,(c,w,h)=>{ c.fillStyle='#ffe7a8'; c.font='800 120px "Barlow Condensed"'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('30 H',w/2,h/2+6); });
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.1),new THREE.MeshBasicMaterial({map:lt,transparent:true})); pl.position.set(0,0.36,3.62); hgl.add(pl); shadowAll(hgl); glass.castShadow=false; }
function sandAt(k){ const top=1-k; sandTop.scale.setScalar(Math.max(0.01,Math.cbrt(top))); sandTop.position.y=6.5+0.3+1.6*Math.cbrt(top); sandBot.scale.setScalar(Math.max(0.01,Math.cbrt(k))); sandBot.position.y=0.7+1.2*Math.cbrt(k); sandStream.visible=k>0.01&&k<0.99; }
/* J) press camera with flash */
const camr=at('camr',new THREE.Group()); let flashL;
{ const b=PM(0x1b1c20,{r:0.35,m:0.4,noise:21,bump:0.01,rep:2}); camr.add(rbox(6,3.8,2.6,0.4,b,0,6,0)); camr.add(rbox(2.2,1.2,2.2,0.3,b,-1.4,8.3,0));
  const lens=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[1.5,0],[1.55,0.2],[1.5,1.4],[1.3,1.6],[1.35,2.4],[1.1,2.6],[0,2.6]].map(([r,y])=>new THREE.Vector2(r,y)),48),PM(0x0e0f12,{r:0.25,m:0.7})); lens.rotation.x=Math.PI/2; lens.position.set(0.4,6,1.3); camr.add(lens);
  const glassL=sph(1.0,new THREE.MeshPhysicalMaterial({color:0x223355,roughness:0.02,metalness:0.5,clearcoat:1}),0.4,6,3.75,32); glassL.scale.z=0.3; camr.add(glassL);
  camr.add(rbox(2.6,1.6,1.2,0.2,PM(0xc9ced4,{r:0.3,m:0.85}),1.4,9.6,0.2)); flashL=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.2),glowM(0xffffff,1)); flashL.position.set(1.4,9.6,0.82); camr.add(flashL);
  camr.add(cyl(0.12,0.12,4,pipeM,0,2,0,10)); for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; const l=cyl(0.1,0.1,5,pipeM,Math.cos(a)*1.4,1.8,Math.sin(a)*1.4,8); l.rotation.set(Math.sin(a)*0.3,0,-Math.cos(a)*0.3); camr.add(l); } shadowAll(camr); }
/* K) four keys: pedestals with icons */
const keys=at('keys',new THREE.Group()); const KEY=[];
{ const ped=(col)=>{ const g=new THREE.Group(); g.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[3.2,0],[3.3,0.3],[2.6,0.6],[2.4,4.6],[2.9,4.9],[2.9,5.3],[0,5.3]].map(([r,y])=>new THREE.Vector2(r,y)),48),PM(0x241d48,{r:0.3,cc:0.9})));
    const ring=new THREE.Mesh(new THREE.TorusGeometry(2.92,0.07,8,64),glowM(col,2.4)); ring.rotation.x=Math.PI/2; ring.position.y=5.1; g.add(ring); g.userData.ring=ring; return g; };
  const icons=[
    ()=>{ const g=new THREE.Group(); g.add(cyl(0.32,0.32,4.6,PM(0x101114,{r:0.15,cc:1}),0,0,0,24)); g.add(cyl(0.34,0.34,0.5,goldM,0,1.6,0,24)); const nib=new THREE.Mesh(new THREE.ConeGeometry(0.32,1.1,24),goldM); nib.position.y=-2.85; nib.rotation.x=Math.PI; g.add(nib); g.rotation.z=0.6; return g; },
    ()=>{ const g=new THREE.Group(); const m=paper(4.6,3.4,tex(512,380,(c,w,h)=>{ c.fillStyle='#e9e2cc'; c.fillRect(0,0,w,h); c.strokeStyle='#9aa27a'; c.lineWidth=3; for(let i=0;i<8;i++){ c.beginPath(); c.moveTo(0,40+i*45); c.bezierCurveTo(150,20+i*45,300,70+i*45,w,30+i*45); c.stroke(); } c.strokeStyle='#d8261c'; c.lineWidth=14; c.setLineDash([26,14]); c.beginPath(); c.moveTo(20,240); c.bezierCurveTo(160,160,320,300,500,150); c.stroke(); }),{color:0xd8d0bc}); m.rotation.x=-0.5; g.add(m); return g; },
    ()=>{ const g=new THREE.Group(); const bm=PM(0x22252b,{r:0.35,m:0.4}); for(const x of [-0.85,0.85]){ const c=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[0.75,0],[0.75,1.6],[0.6,1.8],[0.6,2.8],[0,2.8]].map(([r,y])=>new THREE.Vector2(r,y)),32),bm); c.rotation.x=Math.PI/2; c.position.set(x,0,-1.4); g.add(c); const l=sph(0.62,new THREE.MeshPhysicalMaterial({color:0x335577,roughness:0.02,metalness:0.6,clearcoat:1}),x,0,1.42,24); l.scale.z=0.25; g.add(l); } g.add(rbox(0.8,0.6,1.2,0.2,bm,0,0,0)); return g; },
    ()=>{ const g=new THREE.Group(); g.add(cyl(0.12,0.12,4,goldM,0,0,0,12)); const beam=rbox(5,0.18,0.18,0.06,goldM,0,2,0); beam.rotation.z=0.18; g.add(beam);
      for(const s of [-1,1]){ const pan=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[1.1,0.05],[1.2,0.4]].map(([r,y])=>new THREE.Vector2(r,y)),32),goldM); pan.position.set(s*2.4,2-s*0.45-1.4,0); g.add(pan); for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; const st=cyl(0.02,0.02,1.4,pipeM,s*2.4+Math.cos(a)*0.6,2-s*0.45-0.7,Math.sin(a)*0.6,4); g.add(st); } }
      g.add(rbox(1.2,0.8,1.2,0.15,PM(0x8a1712,{r:0.4}),2.4,0.95-1.4+0.4,0)); g.add(cyl(1.4,1.6,0.4,goldM,0,-2,0,32)); return g; }];
  const cols=[0x3d8bff,0x3d8bff,0x3d8bff,0x3d8bff];
  for(let i=0;i<4;i++){ const g=new THREE.Group(); const p=ped(cols[i]); g.add(p); const ic=icons[i](); ic.position.y=8.4; g.add(ic); g.userData={ring:p.userData.ring,ic}; g.position.set(-21+i*14,0,0); keys.add(shadowAll(g)); KEY.push(g); } }
const markOK=[], markNO=[];
for(let i=0;i<4;i++){ const o=okMark.clone(); o.scale.setScalar(0.55); keys.add(o); markOK.push(o); const x=xMark.clone(); x.scale.setScalar(0.42); keys.add(x); markNO.push(x); o.position.set(-21+i*14,14.6,0); x.position.copy(o.position); }
