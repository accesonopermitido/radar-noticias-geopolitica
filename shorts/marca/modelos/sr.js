const { chromium } = require('playwright'); const fs=require('fs'),http=require('http'),path=require('path');
const root=__dirname; const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f)){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r);}).listen(8792);
(async()=>{ const jobs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920}}); p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>console.log(m.text()));
 await p.goto('http://localhost:8792/showroom.html'); await p.waitForFunction('window.READY===true',{timeout:120000});
 for(const j of jobs){ const r=await p.evaluate(j=>eval(j.js),j); if(r!==undefined) console.log(JSON.stringify(r)); if(j.out) await p.screenshot({path:j.out,type:'jpeg',quality:88}); }
 await b.close(); srv.close(); })();
