const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();
for(const k of ['toq','oq','qora','oq_mono']){
 const svg=fs.readFileSync(__dirname+`/hq_logo/geotahlil_logo_${k}.svg`,'utf8');const [W,H]=svg.match(/width="(\d+)" height="(\d+)"/).slice(1).map(Number);
 const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:3});
 await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
 await p.screenshot({path:__dirname+`/hq_logo/geotahlil_logo_${k}_${W*3}px.png`,omitBackground:true,clip:{x:0,y:0,width:W,height:H}});
 await p.pdf({path:__dirname+`/hq_logo/geotahlil_logo_${k}.pdf`,width:W+'px',height:(H+1)+'px',printBackground:false,pageRanges:'1'});
 await p.close();}
await b.close();})();
