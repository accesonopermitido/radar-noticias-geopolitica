const { chromium } = require('playwright');
const fs=require('fs'); const http=require('http'); const path=require('path');
const root=__dirname;
const types={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r);}).listen(+process.env.PORT||8765);
(async()=>{
  const [from,to,step,outdir]=[parseFloat(process.argv[2]),parseFloat(process.argv[3]),parseFloat(process.argv[4]),process.argv[5]];
  fs.mkdirSync(outdir,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  p.on('console',m=>{ if(m.type()==='error') console.log('PAGE',m.text()); }); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:'+(process.env.PORT||8765)+'/scene.html'); await p.waitForFunction('window.READY===true',{timeout:60000});
  await p.evaluate(c=>window.setCaptions(c), process.env.NOCAPS?[]:JSON.parse(fs.readFileSync(path.join(root,'caps.json'),'utf8'))); if(process.env.NOCAPS||process.env.NOWM) await p.evaluate(()=>{document.getElementById('wm').style.display='none';}); if(process.env.NOLAB) await p.evaluate(()=>window.hideLabels&&window.hideLabels());
  for(let w=Math.max(0,from-3); w<from-1e-6; w=+(w+step).toFixed(5)) await p.evaluate(t=>window.renderAt(t), w);   // warm up fire/smoke
  let i=Math.round(from/step); const t0=Date.now();
  for(let t=from; t<to-1e-6; t=+(t+step).toFixed(5), i++){
    await p.evaluate(t=>window.renderAt(t), t);
    await p.screenshot({path:`${outdir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});
  }
  console.log('done',((Date.now()-t0)/1000).toFixed(1)+'s');
  await b.close(); srv.close();
})();
