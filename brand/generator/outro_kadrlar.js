const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+__dirname+'/anim.html');await p.waitForFunction(()=>window.READY);
await p.evaluate(()=>{document.getElementById('out').innerHTML='';document.body.style.margin=0;window.HANDLE=true;});
const shadow=(ink)=> ink==='oq'?'<filter id="sh" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#000" flood-opacity=".55"/></filter>':'<filter id="sh" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#fff" flood-opacity=".75"/></filter>';
async function shot(W,H,inner,path,alpha){
  await p.setViewportSize({width:W,height:H});
  await p.evaluate(([W,H,inner])=>{document.getElementById('out').innerHTML=`<svg id="f" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="sky" cx="45%" cy="40%" r="85%"><stop offset="0" stop-color="#13254a"/><stop offset="1" stop-color="#050a18"/></radialGradient></defs>${inner}</svg>`;},[W,H,inner]);
  await (await p.$('#f')).screenshot({path,omitBackground:alpha});
}
const place=async(col,time,W,H,w,x,y,ink,bg)=>p.evaluate(([col,time,W,H,w,x,y,ink,bg,sh])=>{const t=C[col];const L=logoH(t,time);const s=w/L.W;
  return `${bg?`<rect width="${W}" height="${H}" fill="${bg}"/>`:''}<defs>${sh}</defs><g filter="${ink?'url(#sh)':''}" transform="translate(${x} ${y}) scale(${s})">${L.svg}</g>`;},[col,time,W,H,w,x,y,ink,bg,ink?shadow(ink):'']);
const dims=await p.evaluate(()=>{const L=logoH(C.light,null);return [L.W,L.H]});const AR=dims[1]/dims[0];
// --- animation frames
const N=180;
for(let i=0;i<N;i++){const tm=i/30;
  await shot(1080,1920,await place('dark',tm,1080,1920,940,70,(1920-940*AR)/2-40,null,'url(#sky)'),__dirname+`/frames_outro_ig916/f${String(i).padStart(3,'0')}.png`,false);
}
await b.close();console.log('done',AR);})();
