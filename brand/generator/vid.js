const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+__dirname+'/anim.html');await p.waitForFunction(()=>window.READY);
await p.evaluate(()=>{document.getElementById('out').innerHTML='';document.body.style.margin=0;});
const shadow=(ink)=> ink==='oq'?'<filter id="sh" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#000" flood-opacity=".55"/></filter>':'<filter id="sh" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#fff" flood-opacity=".75"/></filter>';
async function shot(W,H,inner,path,alpha){
  await p.setViewportSize({width:W,height:H});
  await p.evaluate(([W,H,inner])=>{document.getElementById('out').innerHTML=`<svg id="f" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><radialGradient id="sky" cx="45%" cy="40%" r="85%"><stop offset="0" stop-color="#13254a"/><stop offset="1" stop-color="#050a18"/></radialGradient></defs>${inner}</svg>`;},[W,H,inner]);
  await (await p.$('#f')).screenshot({path,omitBackground:alpha});
}
const place=async(col,time,W,H,w,x,y,ink,bg)=>p.evaluate(([col,time,W,H,w,x,y,ink,bg,sh])=>{const t=C[col];const L=logoH(t,time);const s=w/L.W;
  return `${bg?`<rect width="${W}" height="${H}" fill="${bg}"/>`:''}<defs>${sh}</defs><g filter="${ink?'url(#sh)':''}" transform="translate(${x} ${y}) scale(${s})">${L.svg}</g>`;},[col,time,W,H,w,x,y,ink,bg,ink?shadow(ink):'']);
const dims=await p.evaluate(()=>{const L=logoH(C.light,null);return [L.W,L.H]});const AR=dims[1]/dims[0];
// --- static
for(const [ink,col] of [['oq','shaffof_oq'],['toq','shaffof_toq']]){
  let w=3840; await shot(3840+80,Math.round(w*AR)+80,await place(col,null,0,0,w,40,40,ink,null),__dirname+`/video/geotahlil_logo_video_${ink}_4k.png`,true);
  // 16:9 watermark bottom-right
  w=430; await shot(1920,1080,await place(col,null,1920,1080,w,1920-w-50,1080-w*AR-40,ink,null),__dirname+`/video/geotahlil_overlay_1920x1080_${ink}.png`,true);
  w=860; await shot(3840,2160,await place(col,null,3840,2160,w,3840-w-100,2160-w*AR-80,ink,null),__dirname+`/video/geotahlil_overlay_3840x2160_${ink}.png`,true);
  // 9:16 reels bottom-center (above UI)
  w=640; await shot(1080,1920,await place(col,null,1080,1920,w,(1080-w)/2,1920-w*AR-330,ink,null),__dirname+`/video/geotahlil_overlay_reels_1080x1920_${ink}.png`,true);
}
// intro/outro stills
await shot(1920,1080,await place('dark',null,1920,1080,1500,210,(1080-1500*AR)/2,null,'url(#sky)'),__dirname+'/video/geotahlil_intro_1920x1080.png',false);
await shot(1080,1920,await place('dark',null,1080,1920,960,60,(1920-960*AR)/2,null,'url(#sky)'),__dirname+'/video/geotahlil_intro_reels_1080x1920.png',false);
// --- animation frames
const N=120;
for(let i=0;i<N;i++){const tm=i/30;
  await shot(1920,1080,await place('dark',tm,1920,1080,1500,210,(1080-1500*AR)/2,null,'url(#sky)'),__dirname+`/frames_dark/f${String(i).padStart(3,'0')}.png`,false);
  await shot(1920,1080,await place('shaffof_oq',tm,1920,1080,1500,210,(1080-1500*AR)/2,'oq',null),__dirname+`/frames_alpha/f${String(i).padStart(3,'0')}.png`,true);
}
await b.close();console.log('done',AR);})();
