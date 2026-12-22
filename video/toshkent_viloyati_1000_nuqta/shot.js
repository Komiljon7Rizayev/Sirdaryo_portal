// node shot.js test t1 t2 ...  |  node shot.js run f0 f1
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'web'),mt={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf'};
(async()=>{const [mode,...a]=process.argv.slice(2).map((v,i)=>i?+v:v);
const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>console.log('>',m.text().slice(0,600)));p.on('pageerror',e=>console.log('!!',e.message));
const q=mode=='run'?'':'';let t=Date.now();
await p.goto(`http://localhost:${s.address().port}/index.html${q}`);await p.waitForFunction('window.ready',null,{timeout:170000});console.log('yuklandi',Date.now()-t);if(mode=='test')console.log(JSON.stringify(await p.evaluate(()=>({TS,END,qoldi:window.chk(),tekshir:TS.slice(1).map(x=>(window.seek(x-.3),window.pct()))}))));
const c=await p.context().newCDPSession(p);const snap=async(tm,f)=>{await p.evaluate(x=>window.seek(x),tm);const r=await c.send('Page.captureScreenshot',{format:'png',optimizeForSpeed:true});fs.writeFileSync(f,Buffer.from(r.data,'base64'))};
if(mode=='test')for(const x of a){t=Date.now();await snap(x,`${__dirname}/t/${x}.png`);console.log(x,Date.now()-t,'ms')}
else for(let i=a[0];i<a[1];i++){const f=`${__dirname}/fr/${String(i).padStart(5,'0')}.png`;if(!fs.existsSync(f))await snap(i/30,f)}
await b.close();s.close()})()
