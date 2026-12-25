
/* ======================= captions ======================= */
let CAPS=[]; let capKey='';
window.setCaptions=c=>{CAPS=c;};
function drawCaps(t){
  const el=document.getElementById('caps');
  const g=CAPS.find(g=>t>=g.s && t<g.e);
  const k=g?g.s+'|'+g.w.filter(w=>t>=w.s).length:'';
  if(k===capKey) return; capKey=k;
  if(!g){ el.innerHTML=''; return; }
  const parts=[]; let i=0;
  while(i<g.w.length){
    const w=g.w[i];
    if(!w.k){ parts.push(`<span class="${t>=w.s?'on':''}">${w.d}</span>`); i++; continue; }
    const run=[]; while(i<g.w.length && g.w[i].k){ run.push(g.w[i]); i++; if(/[,.:;?!…»]$/.test(run[run.length-1].d)) break; }
    let txt=run.map(r=>r.d).join(' '), tail=''; const m=txt.match(/^(.*?)([,.:;?!…»]+)$/); if(m){ txt=m[1]; tail=m[2]; }
    const lit=t>=run[0].s;
    parts.push(`<span class="k ${lit?'on':''}">${txt}</span>`+(tail?`<span class="${lit?'on':''}">${tail}</span>`:''));
  }
  el.innerHTML='<div>'+parts.join(' ')+'</div>';
}

/* ======================= chapter cards ======================= */
const TITLES=['','La tregua de Navidad de 2026','1914: la tregua de los soldados','Por qué no se repitió','Minsk: el alto el fuego en papel','2025: treguas de treinta horas','Corea 1953: la tregua que dura 73 años','Las claves, y qué esperar'];
const cardEl=document.getElementById('card'); let cardKey=-1;
function cards(t){ let op=0, fade=0;
  for(let i=1;i<8;i++){ const a=ST[i]-GAP, b=ST[i]+0.5; if(t>=a-0.2&&t<b+0.4){ if(cardKey!==i){ cardKey=i; cardEl.querySelector('.n').textContent='CAPÍTULO '+i; cardEl.querySelector('.t').textContent=TITLES[i]; }
    op=Math.min(lin(t,a,a+0.35),1-lin(t,b-0.1,b+0.3)); fade=Math.min(lin(t,a-0.2,a+0.2),1-lin(t,b-0.2,b+0.4))*0.86; } }
  cardEl.style.opacity=op.toFixed(3); cardEl.style.transform=`translateX(${(1-eout(op))*-40}px)`; return fade; }

/* ======================= SFX list (exported for the mixer) ======================= */
{ let prevSet=null; for(const s of SHOTS){ if(s.a>0.1) SFX.push([prevSet===s.set?'swish2':'swish',+(s.a-0.05).toFixed(2),0.45]); prevSet=s.set; for(const l of (s.lab||[])) SFX.push(['pop',+l[0].toFixed(2),0.5]); }
  for(let i=1;i<8;i++) SFX.push(['ding',+(ST[i]-GAP+0.1).toFixed(2),0.5]);
  const sh=SHOTS.find(s=>s.fn&&String(s.fn).includes('cityAttack')); for(let i=0;i<6;i++) SFX.push(['impacto',+(sh.a+0.2+i*0.9+2.4).toFixed(2),0.35]);
  SFX.sort((a,b)=>a[1]-b[1]); window.SFX=SFX; }

/* ======================= render ======================= */
const FX=[gunRU.userData.flash,gunUA.userData.flash,...muzzle,...flashK,...SPARK,...BOOM.map(b=>b.f),...BOOM.map(b=>b.s),debFire,debSmoke,...CANDLE.map(c=>c.userData.f),...MIS.map(m=>m.userData.ex),frozen.userData.ex];
const SETNAMES=Object.keys(SETS);
window.renderAt=function(t){
  let s=SHOTS.find(x=>t>=x.a&&t<x.b)||SHOTS[SHOTS.length-1];
  for(const n of SETNAMES) SETS[n].visible=n===s.set; for(const p of PROPS) p.visible=false;
  envSet(s.set,s.envf?s.envf(t):(s.env||{}));
  waveFlags(t);
  for(const f of FX) f.update(t,false,0);
  NOTES.forEach(n=>n.visible=false); MIS.forEach(m=>m.visible=false); DRN.forEach(m=>m.visible=false);
  const x=ease(lin(t,s.a,s.b));
  if(s.fn) s.fn(t,x);
  const O=ORIG[s.set];
  let [p,q,fov]=s.cam(x,t); p=p.clone().add(O); q=q.clone().add(O);
  p.add(V(Math.sin(t*0.9)*0.08,Math.sin(t*1.3)*0.06,Math.cos(t*0.7)*0.05)); cam.position.copy(p); cam.lookAt(q); cam.fov=fov; cam.updateProjectionMatrix();
  // lights follow the subject
  sun.target.position.copy(q); const sd=s.set==='tr'?V(-0.6,0.35,0.5):s.set==='kor'?V(0.4,0.7,0.5):V(-0.4,0.6,0.55); sun.position.copy(q).add(sd.normalize().multiplyScalar(120));
  spot.position.copy(q).add(s.set==='hqr'?V(-14,10,4):V(-10,26,20)); spot.target.position.copy(q); rim.position.copy(q).add(V(14,10,-16));
  if(s.set==='hqr') warm.position.copy(HQO).add(V(3.4,5,-1.2));
  if(s.set==='tr') candleLight.position.set(cam.position.x-TRO.x,2.5,-10.5);
  sky.position.copy(cam.position); moon.position.copy(cam.position).add(V(-500,380,-1100)); moon.lookAt(cam.position);
  snowAt(t,s.set==='front');
  // labels
  for(const k in LCACHE) LCACHE[k].visible=false;
  const L=s.lab||[]; let cur=null, ci=-1; L.forEach((l,i)=>{ if(t>=l[0]) { cur=l; ci=i; } });
  if(cur){ const [st,txt,sub,o]=cur; const m=LBL(txt,sub,o||{}); const nx=ci+1<L.length?L[ci+1][0]:s.b; const pop=eout(lin(t,st,st+0.28)); const out=1-lin(t,nx-0.18,nx);
    bill(m,SA(0,0.52),0.42*mix(0.85,1,pop),Math.min(pop,out)); }
  // fades: chapter cards + end
  let fade=cards(t);
  const endA=C(7,18)+1.2; const endK=ease(lin(t,endA,endA+0.8)); fade=Math.max(fade,endK*0.92);
  document.getElementById('fade').style.opacity=fade.toFixed(3);
  document.getElementById('end').style.opacity=endK.toFixed(3);
  document.getElementById('vig').style.opacity=(1-endK).toFixed(3);
  hq.render();
  drawCaps(t);
};
window.hideLabels=()=>{ hq.overlay.visible=false; };
window.SHOTLIST=SHOTS.map(s=>[s.a,s.b,s.set]);
window.READY=true;
