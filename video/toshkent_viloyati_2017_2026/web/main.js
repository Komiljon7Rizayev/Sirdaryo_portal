import * as THREE from './three.js';
THREE.ColorManagement.enabled=false;
const OX=545000,OY=4530000, km=(e,n)=>[(e-OX)/1000,-(n-OY)/1000];
const W=1080,H=1920;
const sites=await (await fetch('a/sites.json')).json();
const C=k=>{const b=sites[k].box;return [(b[0]+b[2])/2,(b[1]+b[3])/2]};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, eo=x=>1-Math.pow(1-clamp(x),3);
function pchip(ts,ys){const n=ts.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=ts[i+1]-ts[i];d[i]=(ys[i+1]-ys[i])/h[i]}
 m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}}
 return t=>{if(t<=ts[0])return ys[0];if(t>=ts[n-1])return ys[n-1];let i=0;while(t>ts[i+1])i++;const s=(t-ts[i])/h[i],s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*ys[i]+(s3-2*s2+s)*h[i]*m[i]+(-2*s3+3*s2)*ys[i+1]+(s3-s2)*h[i]*m[i+1]}}
/* ================= VAQT ================= */
export const T={hook:5.2,reg:11.2,s1:20.8,s2:30.4,s3:42.2,end:49.0};
const [nx,ny]=C('nur'),[hx,hy]=C('oha'),[ox,oy]=C('olm');
// t, E, N, masofa km, qiyalik, yo'nalish, relyef
const K=[
 [0,   ox-700,oy-2300, 21, 34, -20,1.9],
 [4.7, ox-300,oy-1500, 24, 38, -6, 1.9],
 [8.2, 577000,4588000, 740,50, 18, 3.2],
 [10.9,577000,4587000, 700,52, 27, 3.4],
 [14.0,nx-700,ny-950,  18.5,52, 10,1.5],
 [18.8,nx-650,ny-850,  16.2,57, -4,1.5],
 [21.3,nx-600,ny-800,  16.7,59, -9,1.5],
 [22.9,543000,4536000, 36, 52, 6, 1.7],
 [24.6,hx+900,hy+300,  16.5,48, 22,1.7],
 [29.1,hx+950,hy+450,  14.4,53, 6, 1.7],
 [31.6,hx+950,hy+500,  14.9,55, 1, 1.7],
 [33.2,554000,4524500, 38, 52, -4,1.8],
 [35.0,ox+300,oy-2300, 33, 50, -14,1.9],
 [40.6,ox+350,oy-2500, 29.5,60, 4, 1.7],
 [43.5,ox+350,oy-2500, 30.5,63, 9, 1.7],
 [46.6,577000,4583000, 680,52, 26, 3.0],
 [51.5,577000,4583000, 640,54, 34, 3.0]];
const ts=K.map(k=>k[0]), cam=[1,2,3,4,5,6].map(j=>pchip(ts,K.map(k=>j==3?Math.log(k[j]):k[j])));
const TAU=[[0,2017],[1.5,2017],[4.3,2026],[6.8,2026],[7.8,2017],[14.6,2017],[18.9,2026],[21.5,2026],[23.2,2017],[24.9,2017],[29.2,2026],[31.8,2026],[33.5,2017],[35.2,2017],[40.7,2026],[60,2026]];
function tauAt(t){let i=0;while(i<TAU.length-2&&t>TAU[i+1][0])i++;const a=TAU[i],b=TAU[i+1],u=clamp((t-a[0])/(b[0]-a[0]));let v=a[1]+(b[1]-a[1])*u;const f=Math.floor(v);return b[1]>=a[1]?f+ss(.12,.88,v-f):v}
const siteAt=t=>t<8?'olm':t<22.2?'nur':t<32.5?'oha':'olm';
/* ================= SAHNA ================= */
const R=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,preserveDrawingBuffer:true});
R.setPixelRatio(1);R.setSize(W,H,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x081427);
const camera=new THREE.PerspectiveCamera(35,W/H,.5,3000);
const L=new THREE.TextureLoader();
async function tex(u,mip=true){const t=await L.loadAsync(u);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=mip;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;return t}
const lo=+(new URLSearchParams(location.search).get('t0')??0), hi=+(new URLSearchParams(location.search).get('t1')??99);
const years={};const need=new Set();for(let t=lo;t<=Math.min(hi,51.6);t+=1/60){const v=tauAt(t);need.add(Math.floor(v));need.add(Math.min(2026,Math.floor(v)+1))}
const [base,sdf]=await Promise.all([tex('a/base.jpg'),tex('a/sdf.png')]);
await Promise.all([...need].map(async y=>years[y]=await tex(`a/p${y}.jpg`)));
const masks={};for(const k in sites)masks[k]=await Promise.all([0,1,2].map(j=>tex(`a/m_${k}_${j}.png`)));
const u16=async u=>new Uint16Array(await (await fetch(u)).arrayBuffer());
const hr=await u16('a/hr.bin'),hp=await u16('a/hp.bin');
function mesh(h,nr,nc,e0,e1,n1,n0,mat){const g=new THREE.BufferGeometry(),p=new Float32Array(nr*nc*3);let q=0;
 for(let r=0;r<nr;r++)for(let c=0;c<nc;c++){const [x,z]=km(e0+(e1-e0)*c/(nc-1),n1+(n0-n1)*r/(nr-1));p[q++]=x;p[q++]=h[r*nc+c]/10000;p[q++]=z}
 const ix=new Uint32Array((nr-1)*(nc-1)*6);q=0;for(let r=0;r<nr-1;r++)for(let c=0;c<nc-1;c++){const a=r*nc+c,b=a+nc;ix[q++]=a;ix[q++]=b;ix[q++]=a+1;ix[q++]=a+1;ix[q++]=b;ix[q++]=b+1}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(ix,1));const m=new THREE.Mesh(g,mat);m.frustumCulled=false;return m}
const U={uZ:{value:1},uD:{value:20},uBase:{value:base},uS:{value:sdf},uA:{value:null},uB:{value:null},uMix:{value:0},uM0:{value:null},uM1:{value:null},uM2:{value:null},uRect:{value:new THREE.Vector4()},uTau:{value:0},uFill:{value:0},uLine:{value:0},uBr:{value:0},uDim:{value:1},uExp:{value:1}};
const vs=`uniform float uZ;varying vec3 vP;varying float vD;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position.x,position.y*uZ,position.z,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`;
const common=`precision highp float;varying vec3 vP;varying float vD;uniform sampler2D uBase,uS;uniform float uD,uBr,uDim,uExp;
 vec2 bUV(vec3 p){return vec2((p.x+105.)/269.,1.-(p.z+168.)/268.);}
 vec3 finish(vec3 c,vec3 p,float d){vec2 b=bUV(p);float s=(texture2D(uS,b).r-.5)*16.;float w=fwidth(s);
  float l=dot(c,vec3(.3,.59,.11));float outm=1.-smoothstep(-.4,.4,s);
  vec3 nav=mix(vec3(.030,.075,.150),vec3(.16,.25,.38),l);c=mix(c*uExp,nav,outm*uDim);
  c+=vec3(.91,.72,.40)*uBr*(exp(-abs(s)/2.6)*.22*smoothstep(0.,1.2,abs(s)+.8));
  float ln=1.-smoothstep(1.1,2.3,abs(s)/max(w,1e-4));c=mix(c,vec3(.965,.82,.52),ln*uBr);
  vec2 e=min(b,1.-b);float ed=smoothstep(.0,.09,min(e.x,e.y));vec3 bg=vec3(.031,.078,.153);c=mix(bg,c,ed);
  c=mix(c,bg,smoothstep(uD*1.25,uD*2.7,d)*.92);return c;}`;
const mR=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:common+`void main(){if(vP.x>-25.7&&vP.x<21.7&&vP.z>-23.7&&vP.z<23.7)discard;gl_FragColor=vec4(finish(texture2D(uBase,bUV(vP)).rgb,vP,vD),1.);}`});
const mP=new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:common+`uniform sampler2D uA,uB,uM0,uM1,uM2;uniform float uMix,uTau,uFill,uLine;uniform vec4 uRect;
 vec3 bic(sampler2D t,vec2 uv){vec2 sz=vec2(4800.);vec2 q=uv*sz;vec2 fw=fwidth(q);if(max(fw.x,fw.y)>1.)return texture2D(t,uv).rgb;vec2 p=floor(q-.5)+.5,f=q-p;
  vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);vec2 w12=w1+w2,o=w2/w12;vec2 a=(p-1.)/sz,b=(p+o)/sz,c=(p+2.)/sz;
  return clamp(texture2D(t,vec2(b.x,a.y)).rgb*w12.x*w0.y+texture2D(t,vec2(a.x,b.y)).rgb*w0.x*w12.y+texture2D(t,b).rgb*w12.x*w12.y+texture2D(t,vec2(c.x,b.y)).rgb*w3.x*w12.y+texture2D(t,vec2(b.x,c.y)).rgb*w12.x*w3.y,0.,1.)/ (w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y);}
 float cum(float y,vec3 a,vec3 b,vec3 c){float k=y-2018.;if(k<-.5)return 0.;if(k<.5)return a.r;if(k<1.5)return a.g;if(k<2.5)return a.b;if(k<3.5)return b.r;if(k<4.5)return b.g;if(k<5.5)return b.b;if(k<6.5)return c.r;if(k<7.5)return c.g;return c.b;}
 float at(float t,vec3 a,vec3 b,vec3 c){t=clamp(t,2017.,2026.);float f=floor(t);return mix(cum(f,a,b,c),cum(f+1.,a,b,c),t-f);}
 void main(){vec2 uv=vec2((vP.x+26.)/48.,1.-(vP.z+24.)/48.);vec3 c=mix(bic(uA,uv),bic(uB,uv),uMix);
  vec2 e=min(uv,1.-uv);c=mix(texture2D(uBase,bUV(vP)).rgb,c,smoothstep(.005,.07,min(e.x,e.y)));
  vec2 r=(vec2(vP.x,-vP.z)-uRect.xy)/(uRect.zw-uRect.xy);
  if(uLine+uFill>.001&&r.x>.004&&r.x<.996&&r.y>.004&&r.y<.996){vec3 a=texture2D(uM0,r).rgb,b=texture2D(uM1,r).rgb,d=texture2D(uM2,r).rgb;
   float m=at(uTau,a,b,d),o=at(uTau-1.1,a,b,d);float fr=clamp(m-o,0.,1.);
   float w=max(fwidth(m),1e-4);float ln=(1.-smoothstep(1.,2.2,abs(m-.5)/w))*smoothstep(.02,.06,w);
   float in_=smoothstep(.42,.58,m);
   c=mix(c,vec3(1.,.80,.36),fr*.42*uLine);c=mix(c,c*.55+vec3(1.,.74,.26)*.52,in_*uFill);c=mix(c,vec3(1.,.90,.62),ln*max(uLine*.75,uFill));}
  gl_FragColor=vec4(finish(c,vP,vD),1.);}`});
scene.add(mesh(hr,560,562,440050,708950,4697950,4430050,mR));const mp=mesh(hp,541,541,519000,567000,4554000,4506000,mP);mp.position.y=.012;scene.add(mp);
function gh(e,n){const c=clamp((e-519000)/48000*540,0,540),r=clamp((4554000-n)/48000*540,0,540);if(e>519000&&e<567000&&n>4506000&&n<4554000)return hp[Math.round(r)*541+Math.round(c)]/10000;
 const c2=clamp((e-440050)/268900*561,0,561),r2=clamp((4697950-n)/267900*559,0,559);return hr[Math.round(r2)*562+Math.round(c2)]/10000}
/* ================= MATN ================= */
const ui=document.getElementById('ui'),sv=document.getElementById('sv');
const el=(h,st,cl='')=>{const d=document.createElement('div');d.innerHTML=h;d.style.cssText=st;d.className=cl;ui.appendChild(d);return d};
const TX=[
 [-1,2.75,'2017-yilda<br>bu yer asosan<br>adir edi.','top:250px;font-size:104px','h'],
 [-1,2.75,'In 2017, this was mostly hills.','top:592px;left:62px;font-size:36px','e'],
 [2.95,5.1,'Endi bu<br><span class=g>ulkan kon.</span>','top:250px;font-size:128px','h'],
 [3.05,5.1,'Now it is a giant mine.','top:530px;left:62px;font-size:36px','e'],
 [6.4,11.2,'Toshkent<br>viloyatini 9 yilda<br>nima o‘zgartirdi?','top:250px;font-size:80px','h'],
 [6.6,11.2,'What reshaped Tashkent region in 9 years?','top:512px;left:62px;font-size:30px','e'],
 [8.7,11.2,'3 ta joy.<br><span class=g>Eng kattasi oxirida.</span>','top:1400px;font-size:46px;line-height:1.1','h'],
 [8.85,11.2,'3 places. The biggest comes last.','top:1512px;left:62px;font-size:28px','e'],
 [13.4,21.4,'Nurafshon','top:250px;font-size:112px','h'],
 [13.6,21.4,'2017-yildan viloyat markazi','top:384px;left:62px;font-size:40px;color:#F6F1E6','e'],
 [13.7,21.4,'Regional capital since 2017','top:436px;left:62px;font-size:30px','e'],
 [24.0,31.7,'Ohangaron','top:250px;font-size:112px','h'],
 [24.2,31.7,'Dalalar o‘rnida sanoat hududi','top:384px;left:62px;font-size:40px;color:#F6F1E6','e'],
 [24.3,31.7,'Farmland turned industrial zone','top:436px;left:62px;font-size:30px','e'],
 [34.4,43.6,'Olmaliq','top:250px;font-size:112px','h'],
 [34.6,43.6,'Mis konlari, ag‘darmalar va yangi fabrika','top:384px;left:62px;font-size:40px;color:#F6F1E6','e'],
 [34.7,43.6,'Copper mines, waste dumps and a new plant','top:436px;left:62px;font-size:30px','e'],
 [45.6,99,'Bir xil masshtabda','top:250px;font-size:66px','h'],
 [45.7,99,'Drawn at the same scale','top:334px;left:62px;font-size:32px','e'],
 [48.2,99,'Keyingisi <span class=g>qaysi viloyat?</span>','top:1392px;font-size:72px','h'],
 [48.35,99,'Izohda yozing · Tell us which region is next','top:1484px;left:62px;font-size:32px','e'],
 [46.0,99,'Sentinel-2 (ESA Copernicus), 10 m, 2017–2026, yoz oylari','top:1556px;left:62px;font-size:25px;color:#9FB0C6','e'],
].map(a=>({t0:a[0],t1:a[1],d:el(a[2],a[3],a[4])}));
const yr=el('<span><i>2</i></span><span><i>0</i></span><span><i>1\n2</i></span><span><i>7\n8\n9\n0\n1\n2\n3\n4\n5\n6</i></span>','');yr.id='yr';const dg=yr.querySelectorAll('i');
const ru=el('<svg style="width:850px;height:46px;overflow:visible"><line x1=0 y1=23 x2=850 y2=23 stroke="#F6F1E6" stroke-opacity=.32 stroke-width=4 /><line id=rl x1=0 y1=23 x2=0 y2=23 stroke="#E9C97F" stroke-width=8 stroke-linecap=round />'+[...Array(10)].map((_,i)=>`<circle class=rk cx=${i*850/9} cy=23 r=7 fill="#7E8FA8"/>`).join('')+'<circle id=rh cx=0 cy=23 r=17 fill="#E9C97F" stroke="#0B1A31" stroke-width=6 /></svg>','');ru.id='ru';
const ar=el('<b></b><small></small>','');ar.id='ar';
const foot={nur:['yangi qurilgan yer','≈ 260 futbol maydoni'],oha:['yangi qurilgan yer','≈ 290 futbol maydoni'],olm:['yangi kon va qurilish','≈ 2 500 futbol maydoni']};
const RUN={nur:[14.6,18.9,21.4],oha:[24.9,29.2,31.7],olm:[35.2,40.7,43.6]};
// nuqtalar
const PN=[['nur','Nurafshon',-175,-215],['oha','Ohangaron',150,-120],['olm','Olmaliq',150,110]].map((p,i)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');
 g.innerHTML=`<line stroke="#F6E3B5" stroke-width=3 /><circle r=9 fill="#E9C97F" stroke="#0B1A31" stroke-width=4 /><circle class=p fill=none stroke="#E9C97F" stroke-width=3 /><text font-family=M font-weight=800 font-size=42 fill="#F6F1E6" stroke="#0B1A31" stroke-width=9 paint-order=stroke dominant-baseline=middle>${p[1]}</text>`;sv.appendChild(g);return {k:p[0],dx:p[2],dy:p[3],g,i}});
// yakuniy siluetlar
const FIN=[['nur','Nurafshon',46.1,424,316,4.0,5.5],['oha','Ohangaron',46.7,742,206,4.2,4.0],['olm','Olmaliq',47.3,960,390,6.65,7.5]];
const PX=36; for(const f of FIN){const im=masks[f[0]][2].image,n=im.width,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,n,n);
 for(let i=0;i<n*n;i++){const v=clamp((d.data[i*4+2]/255-.35)/.3);d.data[i*4]=240;d.data[i*4+1]=207;d.data[i*4+2]=131;d.data[i*4+3]=v*255}x.putImageData(d,0,0);
 const s=n/100*PX;c.style.cssText=`position:absolute;width:${s}px;height:${s}px;left:${280-f[5]*PX}px;top:${f[4]/2-f[6]*PX}px`;
 f.d=el('',`left:0;top:${f[3]}px;width:1080px;height:${f[4]}px`);f.d.appendChild(c);
 const q=document.createElement('div');q.style.cssText='position:absolute;left:560px;top:50%;transform:translateY(-50%)';const a=(v=>v>=10?Math.round(v):v.toFixed(1).replace('.',','))(sites[f[0]].area[9]);
 q.innerHTML=`<div style="font-size:${f[0]=='olm'?64:50}px;letter-spacing:-.02em">${f[1]}</div><div class=g style="font-size:${f[0]=='olm'?142:92}px;letter-spacing:-.045em;line-height:1.05;white-space:nowrap">${a}<span style="font-size:.5em;letter-spacing:0"> km²</span></div>`;f.d.appendChild(q)}
/* ================= KADR ================= */
const camH=pchip(ts,K.map(k=>gh(k[1],k[2]))); // nishon balandligi silliq: katakdan yaxlitlansa kamera sakraydi
const V=new THREE.Vector3();
const proj=(e,n,z)=>{const [x,k]=km(e,n);V.set(x,gh(e,n)*z,k).project(camera);return [(V.x+1)*W/2,(1-V.y)*H/2]};
window.seek=t=>{
 const [E,N,ld,pt,hd,ex]=cam.map(f=>f(t)),D=Math.exp(ld);const rise=ss(6.0,8.6,t);
 const pop=t<12?1.9*(1-ss(4.8,6.2,t))+ex*ss(6.0,9.0,t):ex;U.uZ.value=Math.max(.15,pop);U.uD.value=D;
 const [x,z]=km(E,N),y=camH(t)*U.uZ.value,p=pt*Math.PI/180,h=hd*Math.PI/180;
 camera.position.set(x-Math.sin(h)*Math.cos(p)*D,y+Math.sin(p)*D,z+Math.cos(h)*Math.cos(p)*D);camera.near=D*.05;camera.far=D*6;camera.updateProjectionMatrix();camera.lookAt(x,y,z);
 // matn blokiga joy: markazni biroz surish
 camera.updateMatrixWorld();
 const tau=tauAt(t),f=Math.min(2025,Math.floor(tau)),k=siteAt(t),b=sites[k].box;
 U.uA.value=years[f];U.uB.value=years[f+1];U.uMix.value=tau-f;U.uTau.value=tau;[U.uM0.value,U.uM1.value,U.uM2.value]=masks[k];
 U.uRect.value.set((b[0]-OX)/1000,(b[1]-OY)/1000,(b[2]-OX)/1000,(b[3]-OY)/1000);
 const far=ss(60,260,D);U.uBr.value=far;U.uDim.value=.95*far;U.uExp.value=1+.12*far;
 let line=0,fill=0;const r=RUN[k];if(t>8){line=ss(r[0]-.2,r[0]+.4,t)*(1-ss(r[2]-.1,r[2]+.5,t));fill=ss(r[1]+.1,r[1]+.8,t)*(1-ss(r[2]-.1,r[2]+.5,t))*(.82+.18*Math.cos((t-r[1])*4))}
 U.uLine.value=line;U.uFill.value=fill;R.render(scene,camera);
 // matnlar
 for(const o of TX){const a=o.t0<0?1:eo((t-o.t0)/.55),q=1-ss(o.t1-.3,o.t1,t);const v=t<o.t0?0:a*q;o.d.style.opacity=v;o.d.style.visibility=v>0?'visible':'hidden';o.d.style.transform=`translateY(${((1-a)*34).toFixed(2)}px)`}
 const yo=Math.max(1-ss(5.0,5.5,t),ss(13.2,13.8,t)*(1-ss(43.6,44.1,t)));for(const d of [yr,ru]){d.style.opacity=yo;d.style.visibility=yo>0?'visible':'hidden'}
 const yy=tau-2017;const fr=yy-Math.floor(yy),rol=Math.floor(yy)+ss(.25,.75,fr);dg[3].style.transform=`translateY(${-rol*212}px)`;dg[2].style.transform=`translateY(${-ss(2,3,rol)*212}px)`;
 const px=yy*850/9;ru.querySelector('#rl').setAttribute('x2',px);ru.querySelector('#rh').setAttribute('cx',px);ru.querySelectorAll('.rk').forEach((c,i)=>c.setAttribute('fill',i<=yy+.01?'#E9C97F':'#7E8FA8'));
 const A=sites[k].area,i=Math.floor(yy),av=A[i]+(A[Math.min(9,i+1)]-A[i])*fr;const ao=t>8?ss(r[0],r[0]+.5,t)*(1-ss(r[2]-.3,r[2],t)):0;ar.style.opacity=ao;ar.style.visibility=ao>0?'visible':'hidden';
 ar.firstChild.textContent='+'+(av>=10?Math.round(av):av.toFixed(1).replace('.',','))+' km²';ar.lastChild.innerHTML=foot[k][0]+`<br><span class=g style="opacity:${ss(r[1]+.3,r[1]+.9,t)}">${foot[k][1]}</span>`;
 const po=ss(8.2,8.7,t)*(1-ss(11.1,11.6,t));sv.style.opacity=po;for(const q of PN){const a=eo((t-8.3-q.i*.35)/.6);q.g.setAttribute('opacity',a>0?1:0);const [e,n]=C(q.k),[X,Y]=proj(e,n,U.uZ.value),x2=X+q.dx*a,y2=Y+q.dy*a,[l,c,w,tx]=q.g.children;
  l.setAttribute('x1',X);l.setAttribute('y1',Y);l.setAttribute('x2',x2);l.setAttribute('y2',y2);for(const s of [c,w]){s.setAttribute('cx',X);s.setAttribute('cy',Y)}const pu=((t*.7+q.i*.3)%1);w.setAttribute('r',9+pu*30);w.setAttribute('opacity',1-pu);
  tx.setAttribute('x',x2+(q.dx<0?0:12));tx.setAttribute('y',y2-(q.dx<0?32:0));tx.setAttribute('text-anchor',q.dx<0?'middle':'start');tx.setAttribute('opacity',ss(.5,1,a))}
 for(const q of FIN){const a=eo((t-q[2])/.7);q.d.style.opacity=a;q.d.style.visibility=a>0?'visible':'hidden';q.d.style.transform=`translateY(${(1-a)*50}px)`}
 const fin=ss(44.8,45.9,t);document.getElementById('gl').style.filter=fin>0?`blur(${(10*fin).toFixed(2)}px)`:'none';document.getElementById('gl').style.opacity=1-.76*fin;document.getElementById('gl').style.transform=`scale(${1+.03*fin})`;
 {const vis=(a,b)=>ss(a,a+.7,t)*(1-ss(b-.3,b+.4,t));const reg=vis(6.0,11.4),st=Math.max(1-ss(4.9,5.6,t),vis(13.2,21.5),vis(23.9,31.8),vis(34.3,43.7));
  document.getElementById('top').style.opacity=Math.max(st,.35*reg);document.getElementById('bot').style.opacity=Math.max(st,.45*reg,yo*.55)}
 R.getContext().finish();return [D,tau]};
await document.fonts.load('800 40px M');await document.fonts.load('700 40px M');window.ready=1;
