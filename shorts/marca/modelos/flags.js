// Banderas realistas: diseño oficial (PNG de dominio público en flags/), tela con pliegues, dobladillos, y mástil con sus herrajes.
import * as THREE from 'three';
import { PM } from './hq.js';
const loadImg=c=>new Promise((ok,ko)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ko(new Error('bandera '+c)); i.src='flags/'+c+'.png'; });
export const FL={};
export async function loadFlags(codes){ for(const c of codes) FL[c]=await loadImg(c); }
let _weave=null; const weave=()=>{ if(_weave) return _weave; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='#808080'; g.fillRect(0,0,128,128); for(let y=0;y<128;y+=4) for(let x=0;x<128;x+=4){ g.fillStyle=((x+y)/4)%2?'#9a9a9a':'#666'; g.fillRect(x,y,3,3); } _weave=new THREE.CanvasTexture(c); _weave.wrapS=_weave.wrapT=THREE.RepeatWrapping; _weave.repeat.set(26,16); return _weave; };
const _tex={};
/* flag art + sewn hems; outdoor: canvas header with grommets on the hoist; indoor: gold fringe on the three free sides */
function flagTex(code,indoor){ const k=code+(indoor?'i':'o'); if(_tex[k]) return _tex[k]; const im=FL[code]; const W=1200,H=Math.round(1200*im.height/im.width); const m=indoor?46:0, hd=30; const c=document.createElement('canvas'); c.width=hd+W+m; c.height=H+m; const g=c.getContext('2d');
  if(indoor){ for(const pass of [0,1]){ g.lineWidth=pass?2.2:4; const cols=pass?['#d8b45a','#e0c070']:['#a07a28','#b88c34'];
      const th=(x,y,dx,dy,i)=>{ g.strokeStyle=cols[i%2]; g.beginPath(); g.moveTo(x,y); g.lineTo(x+dx*(m-3-(i*7)%6),y+dy*(m-3-(i*7)%6)); g.stroke(); };
      for(let x=hd,i=0;x<hd+W;x+=5,i++) th(x,H,0,1,i); for(let y=0,i=0;y<H;y+=5,i++) th(hd+W,y,1,0,i); } }
  g.drawImage(im,hd,0,W,H);
  g.fillStyle='#d2cdc0'; g.fillRect(0,0,hd,H); g.strokeStyle='rgba(90,84,70,.7)'; g.setLineDash([7,5]); g.lineWidth=2; for(const x of [5,hd-5]){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,H); g.stroke(); }
  g.strokeStyle='rgba(0,0,0,.28)'; g.strokeRect(hd+9,9,W-18,H-18); g.setLineDash([]); g.fillStyle='rgba(0,0,0,.07)'; g.fillRect(hd,0,W,9); g.fillRect(hd,H-9,W,9); g.fillRect(hd+W-9,0,9,H);
  if(!indoor) for(const y of [22,H-22]){ g.fillStyle='#b89038'; g.beginPath(); g.arc(hd/2,y,10,0,7); g.fill(); g.fillStyle='#2a2418'; g.beginPath(); g.arc(hd/2,y,5,0,7); g.fill(); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=16; t.userData={ar:c.width/c.height}; return _tex[k]=t; }
const clothMat=(t,indoor)=>new THREE.MeshPhysicalMaterial({map:t,color:0xd6d3cd,side:THREE.DoubleSide,roughness:indoor?0.55:0.72,sheen:indoor?0.5:0.25,sheenRoughness:0.5,sheenColor:new THREE.Color(0x888888),bumpMap:weave(),bumpScale:0.25,alphaTest:0.45});
const sh=g=>{ g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); return g; };
const lathe=(pts,m,n=28)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n),m);

/* outdoor flag, waving: tapered pole with base flange and bolts, truck with pulley, ball, halyard, snap hooks */
export function outdoorFlag(code,h=9,fw=3.3,{seg=56}={}){ const g=new THREE.Group(); const al=PM(0xa8adb2,{r:0.32,m:0.85}), brass=PM(0xb8923e,{r:0.3,m:0.9}); const rT=0.028+h*0.0016, rB=0.045+h*0.0045;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(rT,rB,h-0.06,24,1),al); pole.position.y=0.06+(h-0.06)/2; g.add(pole);
  g.add(lathe([[0,0],[rB*3,0],[rB*3,0.04],[rB*2.2,0.06],[rB*1.35,0.13],[rB*1.02,0.2]],al)); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const b=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.03,6),PM(0x6a6e72,{r:0.4,m:0.8})); b.position.set(Math.cos(a)*rB*2.6,0.065,Math.sin(a)*rB*2.6); g.add(b); }
  const bR=rT*2.1; g.add((()=>{ const m=lathe([[0,0],[rT*1.5,0],[rT*1.5,0.05],[rT*0.7,0.08],[rT*0.7,0.12]],al); m.position.y=h; return m; })()); const ball=new THREE.Mesh(new THREE.SphereGeometry(bR,24,16),brass); ball.position.y=h+0.12+bR*0.9; g.add(ball);
  const t=flagTex(code,false), fh=fw/t.userData.ar, x0=rT+0.05, top=h-0.18; const geo=new THREE.PlaneGeometry(fw,fh,seg,Math.round(seg*0.45)); const f=new THREE.Mesh(geo,clothMat(t,false)); f.position.set(0,top,0); g.add(f);
  const rope=PM(0xc8c2b2,{r:0.9}); const rp=(x,z,y0,y1)=>{ const r=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,y1-y0,6),rope); r.position.set(x,(y0+y1)/2,z); g.add(r); }; rp(x0-0.02,0,1.2,h-0.02); rp(0,rB+0.02,1.2,h-0.02);
  const pul=new THREE.Mesh(new THREE.BoxGeometry(x0+0.03,0.03,0.05),al); pul.position.set(x0/2,h-0.02,0); g.add(pul); for(const y of [top-0.03,top-fh+0.03]){ const s=new THREE.Mesh(new THREE.TorusGeometry(0.03,0.008,8,16),brass); s.position.set(x0,y,0); g.add(s); }
  const cl=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.16,0.04),al); cl.position.set(x0-0.02,1.2,0); g.add(cl);
  g.userData={f,base:geo.attributes.position.array.slice(),fw,fh,x0,kind:'out'}; wave(g,0); return sh(g); }
export function wave(pf,t,amp=1){ const U=pf.userData; if(U.kind!=='out') return drape(pf,t); const a=U.f.geometry.attributes.position.array,b=U.base,{fw,fh,x0}=U; const A=fw*0.062*amp;
  for(let i=0;i<a.length;i+=3){ const u=Math.min(1,Math.max(0,(b[i]+fw/2)/fw)), v=Math.min(1,Math.max(0,(fh/2-b[i+1])/fh)); const r=Math.pow(u,0.75); const ph=u*8.2-t*4.6+v*1.1; const z=A*r*(Math.sin(ph)+0.42*Math.sin(ph*1.93+v*2.4+0.7)+0.16*Math.sin(u*21+v*6-t*7.3)); const pin=Math.sin(v*Math.PI)*0.05*fh*(1-u)*Math.sin(t*1.7)*0.3;
    a[i]=x0+u*fw*(0.945-0.03*amp)+0.02*fw*r*Math.cos(ph)*amp; a[i+1]=-v*fh-fw*0.10*Math.pow(u,1.7)*(1.1-0.25*Math.sin(t*1.3))+A*0.22*r*Math.sin(ph*0.8+1.1); a[i+2]=z+pin; }
  U.f.geometry.attributes.position.needsUpdate=true; U.f.geometry.computeVertexNormals(); }

/* indoor ceremonial flag: varnished two-piece pole, brass spear and base; the flag hangs STRAIGHT and fully spread from a brass spreader rod
   (presentation rod) clamped to the pole, with soft vertical folds, gold fringe on the two free sides, cord with tassels */
export function indoorFlag(code,{h=2.75,L=1.0,dir=1,seed=0}={}){ const g=new THREE.Group(); const wood=PM(0x5a3018,{r:0.35,cc:0.7}), brass=PM(0xc09a48,{r:0.28,m:0.9}); const r=0.016;
  g.add(lathe([[0,0],[0.17,0],[0.175,0.012],[0.165,0.03],[0.12,0.045],[0.06,0.065],[0.032,0.11],[0.026,0.17],[0.018,0.18]],brass,40));
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h-0.05,18),wood); pole.position.y=0.05+(h-0.05)/2; g.add(pole); const fer=new THREE.Mesh(new THREE.CylinderGeometry(r+0.004,r+0.004,0.09,18),brass); fer.position.y=h*0.45; g.add(fer);
  const sp=lathe([[0,0],[0.02,0],[0.026,0.015],[0.014,0.035],[0.012,0.06],[0.028,0.085],[0.036,0.12],[0.022,0.19],[0.001,0.26]],brass,24); sp.scale.z=0.45; sp.position.y=h; g.add(sp);
  const top=h-0.07, x0=r+0.012; const t=flagTex(code,true), H=L/t.userData.ar; const nu=72,nv=36; const geo=new THREE.PlaneGeometry(1,1,nu,nv); const f=new THREE.Mesh(geo,clothMat(t,true)); f.position.y=top; g.add(f);
  // spreader rod with collar clamp and end ball; the hem wraps it
  const col=new THREE.Mesh(new THREE.CylinderGeometry(r+0.007,r+0.007,0.035,18),brass); col.position.y=top+0.004; g.add(col); const rod=new THREE.Mesh(new THREE.CylinderGeometry(0.0065,0.0065,L+0.03,14),brass); rod.rotation.z=Math.PI/2; rod.position.set(dir*(x0+L/2),top+0.004,0); g.add(rod); const eb=new THREE.Mesh(new THREE.SphereGeometry(0.014,16,12),brass); eb.position.set(dir*(x0+L+0.022),top+0.004,0); g.add(eb);
  const cM=PM(0xc8a04a,{r:0.6,sheen:0.4}); for(const [dx,ln] of [[-0.035,0.56],[-0.06,0.68]]){ const cv=new THREE.CatmullRomCurve3([[0,h+0.02,0.02],[dx*dir*0.7,h-0.05,0.04],[dx*dir,h-ln*0.5,0.045],[dx*dir,h-ln,0.045]].map(p=>new THREE.Vector3(...p))); g.add(new THREE.Mesh(new THREE.TubeGeometry(cv,24,0.0055,8),cM)); const ts=lathe([[0,0],[0.022,0],[0.02,0.06],[0.013,0.1],[0.017,0.115],[0.013,0.135],[0.004,0.15]],cM,16); ts.position.set(dx*dir,h-ln-0.14,0.045); g.add(ts); }
  g.userData={f,L,H,dir,seed,x0,kind:'in',nu,nv}; drape(g,0); return sh(g); }
/* straight hang: flat along the rod, vertical folds that open towards the bottom edge */
function drape(pf,t){ const {f,L,H,dir,seed,x0,nu,nv}=pf.userData; const a=f.geometry.attributes.position.array; let k=0;
  for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++,k+=3){ const u=i/nu,v=j/nv; const op=Math.pow(v,0.8); const ph=u*Math.PI*2*2.7+seed*1.7+v*0.35+Math.sin(t*0.6+seed)*0.12; const am=0.034*op*(0.55+0.45*Math.sin(u*3.1+seed));
    a[k]=dir*(x0+L*u*(1-0.018*op)+0.007*op*Math.cos(ph)); a[k+1]=-H*v-0.008*op*Math.cos(ph*1.0+0.6)-0.012*v*u; a[k+2]=0.0075*(1-op)+am*Math.sin(ph)+0.009*op*Math.sin(ph*2.3+seed); }
  f.geometry.attributes.position.needsUpdate=true; f.geometry.computeVertexNormals(); }
