const { chromium } = require('playwright');
const fs=require('fs'), http=require('http'), path=require('path'); const root=__dirname;
const types={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r);}).listen(8799);
(async()=>{ const ts=process.argv[2].split(',').map(Number); const out=process.argv[3]||'st'; fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:1920,height:1080}}); p.on('console',m=>{ if(m.type()==='error') console.log('PAGE',m.text()); }); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://localhost:8799/scene.html'); await p.waitForFunction('window.READY===true',{timeout:120000});
  await p.evaluate(c=>window.setCaptions(c), JSON.parse(fs.readFileSync(path.join(root,'caps.json'),'utf8')));
  if(process.argv[4]==='sfx') fs.writeFileSync(path.join(root,'sfx.json'),JSON.stringify(await p.evaluate(()=>window.SFX)));
  for(const t of ts){ const t0=Date.now(); await p.evaluate(t=>window.renderAt(t),t); await p.screenshot({path:`${out}/${t.toFixed(1).padStart(6,'0')}.jpg`,type:'jpeg',quality:80}); console.log(t,(Date.now()-t0)+'ms'); }
  await b.close(); srv.close(); })();
