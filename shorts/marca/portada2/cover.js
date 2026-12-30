// node cover.js bg.jpg old.jpg TAG 'TITLE html' YEAR zoom pos out.jpg
const {chromium}=require('playwright');const path=require('path');
const [bg,old,tag,t,year,z,pos,out,br]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const u='file://'+path.resolve(__dirname,'cover.html')+'?'+new URLSearchParams({bg:'file://'+path.resolve(bg),old:'file://'+path.resolve(old),tag,t,year,z,pos,br:br||''});
await p.goto(u);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);await p.screenshot({path:out,type:'jpeg',quality:92});await b.close();})();
