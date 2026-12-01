const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:800}});
await p.goto('file://'+__dirname+'/anim.html');await p.waitForFunction(()=>window.READY);
const out=await p.evaluate(()=>{const r={};for(const [k,col] of [['toq','shaffof_toq'],['oq','shaffof_oq'],['qora','qora'],['oq_mono','oq_qorada']]){
  const t={...C[col],bg:null};const L=logoH(t,null);r[k]=`<svg xmlns="http://www.w3.org/2000/svg" width="${L.W}" height="${L.H}" viewBox="0 0 ${L.W} ${L.H}">${L.svg}</svg>`;}return r;});
for(const k in out) fs.writeFileSync(__dirname+`/hq_logo/raw_${k}.svg`,out[k]);await b.close();})();
