const { chromium } = require('playwright'); const fs=require('fs'),http=require('http'),path=require('path');
const root=process.cwd(); const types={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const PORT=+process.env.PORT||8799;
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f)){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r);}).listen(PORT);
(async()=>{ const jobs=JSON.parse(fs.readFileSync(process.argv[2],'utf8')); const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920}}); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${PORT}/scene.html`); await p.waitForFunction('window.READY===true',{timeout:180000});
 await p.evaluate(()=>{ window.setCaptions&&window.setCaptions([]); window.hideLabels&&window.hideLabels(); const w=document.getElementById('wm'); if(w) w.style.display='none'; const cb=document.getElementById('capband'); if(cb) cb.style.display='none'; });
 for(const j of jobs){ await p.evaluate(j=>{ window.COVER=!!j.cover; window.DBG={p:j.p,q:j.q,fov:j.fov}; window.renderAt(j.t); },j); await p.screenshot({path:j.out,type:'jpeg',quality:85}); }
 await b.close(); srv.close(); })();
