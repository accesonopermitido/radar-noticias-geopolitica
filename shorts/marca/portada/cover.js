const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const jobs=[['bg-cuba.jpg','CUBA · EE. UU. · 1903','El cheque que<br><span class="k">Cuba no cobra</span>','portada-cuba.jpg'],
['bg-reunion.jpg','TRUMP · ISRAEL · IRÁN','El papel que<br><span class="k">Trump rompió</span>','portada-reunion.jpg']];
for(const [bg,k,t,out] of jobs){await p.goto('file://'+path.resolve('cover.html')+'?bg='+bg+'&kick='+encodeURIComponent(k)+'&t='+encodeURIComponent(t));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);await p.screenshot({path:out,type:'jpeg',quality:92});}
await b.close();})();
