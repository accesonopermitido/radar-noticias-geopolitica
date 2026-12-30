const { chromium } = require('playwright'); const fs=require('fs'),http=require('http'),path=require('path');
const root=__dirname; const types={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(f)){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r);}).listen(+process.env.PORT||8790);
(async()=>{ const ts=process.argv.slice(3).map(Number), out=process.argv[2]; fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920}}); p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>{if(m.type()==='error')console.log('PAGE',m.text());});
 await p.goto('http://localhost:'+(process.env.PORT||8790)+'/scene.html'); await p.waitForFunction('window.READY===true',{timeout:90000});
 if(fs.existsSync(root+'/caps.json')) await p.evaluate(c=>window.setCaptions(c), JSON.parse(fs.readFileSync(root+'/caps.json','utf8')));
 for(const t of ts){ await p.evaluate(t=>window.renderAt(t),t); await p.screenshot({path:`${out}/${String(Math.round(t*30)).padStart(5,'0')}.jpg`,type:'jpeg',quality:85}); }
 await b.close(); srv.close(); })();
