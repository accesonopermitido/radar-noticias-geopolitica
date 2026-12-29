const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve('cover/cover.html')+'?bg=bg.jpg&kick='+encodeURIComponent(process.argv[2])+'&t='+encodeURIComponent(process.argv[3]));
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);await p.screenshot({path:process.argv[4],type:'jpeg',quality:92});await b.close();})();
