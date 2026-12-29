/* ---------- captions ---------- */
let CAPS=[]; let capKey='';
window.setCaptions=c=>{CAPS=c;};
function drawCaps(t){
  const el=document.getElementById('caps');
  const g=CAPS.find(g=>t>=g.s && t<g.e);
  const k=g?g.s+'|'+g.w.filter(w=>t>=w.s).length:'';
  if(k===capKey) return; capKey=k;
  if(!g){ el.innerHTML=''; return; }
  // consecutive keywords share one box; trailing punctuation stays outside it
  const parts=[]; let i=0;
  while(i<g.w.length){
    const w=g.w[i];
    if(!w.k){ parts.push(`<span class="${t>=w.s?'on':''}">${w.d}</span>`); i++; continue; }
    const run=[]; while(i<g.w.length && g.w[i].k){ run.push(g.w[i]); i++; if(/[,.:;?!…»]$/.test(run[run.length-1].d)) break; }
    let txt=run.map(r=>r.d).join(' '), tail=''; const m=txt.match(/^(.*?)([,.:;?!…»]+)$/); if(m){ txt=m[1]; tail=m[2]; }
    const lit=t>=run[0].s;
    parts.push(`<b style="white-space:nowrap;font-weight:inherit"><span class="k ${lit?'on':''}">${txt}</span>`+(tail?`<span class="${lit?'on':''}">${tail}</span>`:'')+'</b>');
  }
  el.innerHTML='<div>'+parts.join(' ')+'</div>';
}
