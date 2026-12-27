const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const L={en:['WHY DO THEY <span class="k">FAIL</span>?',128],pt:['POR QUE <span class="k">FALHAM</span>?',132],fr:['POURQUOI ÇA <span class="k">ÉCHOUE</span> ?',108],de:['WARUM <span class="k">SCHEITERN</span> SIE?',102],it:['PERCHÉ <span class="k">FALLISCONO</span>?',112]};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
 const src=fs.readFileSync('thumb.html','utf8');
 for(const [k,[h,fs2]] of Object.entries(L)){
  const html=src.replace(/<div class="h">.*?<\/div>/,`<div class="h" style="font-size:${fs2}px">${h}</div>`);
  fs.writeFileSync(`thumb-${k}.html`,html);
  await p.goto('file://'+path.resolve(`thumb-${k}.html`)); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(700);
  await p.screenshot({path:`/home/user/tratadocero-reels/2026-12-27-largo-treguas-miniatura-${k}.jpg`,type:'jpeg',quality:92}); }
 await b.close();})();
