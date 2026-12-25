const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve('cover.html')+'?bg=bg-ormuz.jpg&kick='+encodeURIComponent('IRÁN · ORMUZ · PETRÓLEO')+'&t='+encodeURIComponent('14 petroleros<br>contra <span class="k">minas</span>'));
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);await p.screenshot({path:'/home/user/tratadocero-reels/2026-12-25-ormuz-minas-portada.jpg',type:'jpeg',quality:92});await b.close();})();
