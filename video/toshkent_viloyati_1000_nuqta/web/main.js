// Toshkent viloyati 1000 ta nuqtada: 2017 va 2025. seek(t) deterministik.
import * as THREE from './three.js';
THREE.ColorManagement.enabled=false;
const W=1080,H=1920,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,u)=>a+(b-a)*u,eo=x=>1-Math.pow(1-clamp(x),4),io=x=>{x=clamp(x);return x<.5?8*x*x*x*x:1-Math.pow(-2*x+2,4)/2};
const J=async u=>(await fetch(u)).json(),B=async u=>new Float32Array(await (await fetch(u)).arrayBuffer());
const [meta,hm,pA,pB]=await Promise.all([J('a/meta.json'),B('a/hm.bin'),B('a/p2017.bin'),B('a/p2025.bin')]);
/* ---------- turlar va vaqt ---------- */
const CL=[ // nom, inglizcha, izoh, rang, davomiyligi, yoyilish
 ['O‘t va butazor','Grass and shrub','Viloyatning yarmidan ko‘pi','#3E9150',4.2,1.7],
 ['Ekin maydonlari','Cropland','Qariyb uchdan bir qismi','#F4BD3C',3.8,1.3],
 ['Daraxtzor','Tree cover','Tog‘ yonbag‘irlari va daryo bo‘ylari','#1BB59C',3.0,.5],
 ['Suv','Water','Chorvoq, Sirdaryo va suv omborlari','#3E7BF0',3.0,.5],
 ['Taqir yer','Bare land','Qoyali tog‘lar va konlar','#C2703F',3.0,.5],
 ['Qor va muz','Snow and ice','Yildan-yilga keskin o‘zgaradi','#E6EFFF',3.0,.5],
 ['Qurilgan yer','Built-up area','Shahar, qishloq va sanoat','#F0385A',4.4,1.4]];
const T1=4.9,TS=[];{let t=T1;for(const c of CL){TS.push(t);t+=c[4]}TS.push(t)}
const TF=TS[7],LEAD=.62,END=TF+8.9;window.END=END;window.TS=TS;
const lead=k=>k==6?.95:LEAD;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
/* ---------- sahna ---------- */
const R=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(0,0);
const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(0,W,H,0,-4000,4000);cam.position.z=0;
const L=new THREE.TextureLoader(),tex=async u=>{const t=await L.loadAsync(u);t.colorSpace=THREE.NoColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.flipY=false;return t};
const [tg,...tc]=await Promise.all(['a/g.png',...[2017,2025].flatMap(y=>[0,1,2].map(j=>`a/c${y}_${j}.png`))].map(tex));
const KW=meta.W,KH=meta.H,EX=6.5,BASE=9; // km; relyef kuchaytirish; plita qalinligi
const lx=u=>(u-.5)*KW,ly=v=>(.5-v)*KH;
const NX=412,NY=446,geo=new THREE.BufferGeometry();{const p=new Float32Array(NX*NY*3),uv=new Float32Array(NX*NY*2),ix=new Uint32Array((NX-1)*(NY-1)*6);let q=0;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=j*NX+i,u=i/(NX-1),v=j/(NY-1);p.set([lx(u),ly(v),hm[n]/1000],n*3);uv.set([u,v],n*2);if(i<NX-1&&j<NY-1){ix.set([n,n+NX,n+1,n+1,n+NX,n+NX+1],q);q+=6}}
 geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(ix,1))}
const U={uT:{value:0},uEx:{value:EX},uT0:{value:TS.slice(0,7).map((t,k)=>t+lead(k))},uSp:{value:CL.map(c=>c[5])},uLH:{value:meta.lohi.map(a=>new THREE.Vector2(a[0],a[1]))},uCol:{value:CL.map(c=>new THREE.Vector3(...hex(c[3])))},uAct:{value:-1},uHl:{value:0},uOp:{value:1},uG:{value:tg}};
const COM=`uniform float uT,uEx,uOp,uHl;uniform int uAct;uniform float uT0[7];uniform float uSp[7];uniform vec2 uLH[7];uniform vec3 uCol[7];
 float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float tl(int k,float o){return uT0[k]+uSp[k]*clamp((o-uLH[k].x)/(uLH[k].y-uLH[k].x),0.,1.);}`;
const plates=[0,1].map(i=>{const g=new THREE.Group();const own={c0:{value:tc[i*3]},c1:{value:tc[i*3+1]},c2:{value:tc[i*3+2]}};
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(KW*1.25,KH*1.25),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=(uv-.5)*1.25+.5;v.y=1.-v.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D uG;uniform float uOp;varying vec2 v;void main(){float s=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 p=v+vec2(i,j)*.014,q=clamp(p,.002,.998);s+=smoothstep(-2.8,2.,(textureLod(uG,q,4.).g*255.-128.)/40.-length((p-q)*230.));}gl_FragColor=vec4(.01,.03,.07,.62*uOp*s/25.);}`}));sh.position.set(5,-9,-BASE-3);g.add(sh);
 const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{...U,...own},transparent:true,vertexShader:`uniform float uEx;varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,position.z*uEx,1.);}`,
  fragmentShader:COM+`uniform sampler2D uG,c0,c1,c2;varying vec2 v;void main(){vec3 g=texture2D(uG,v).rgb;float sd=(g.g*255.-128.)/40.,w=max(fwidth(sd)*.8,.02);float al=smoothstep(-w,w,sd);if(al<.02)discard;
  vec3 a=texture2D(c0,v).rgb,b=texture2D(c1,v).rgb;float f[7];f[0]=a.r;f[1]=a.g;f[2]=a.b;f[3]=b.r;f[4]=b.g;f[5]=b.b;f[6]=texture2D(c2,v).r;
  float o=g.b*.8+.2*hs(floor(v*vec2(274.,297.)));vec3 c=vec3(0.);float s=0.;
  for(int k=0;k<7;k++){float t=tl(k,o),F=f[k];if(k==uAct&&k>1&&k<6)F=mix(F,1.-pow(1.-F,3.5),uHl);float p=F*(1.-smoothstep(t-.04,t+.16,uT));vec3 q=uCol[k];if(k!=uAct){float y=dot(q,vec3(.3,.55,.15));q=mix(q,mix(vec3(.09,.17,.30),vec3(y),.16),.88*uHl);}else q*=1.+.12*uHl;c+=q*p;s+=p;}
  c+=vec3(.105,.185,.315)*max(0.,1.-s);float l=.40+.92*g.r;c*=l;c+=vec3(1.,.95,.85)*pow(g.r,6.)*.05;
  float e=1.-smoothstep(.25,1.05,sd);c=mix(c,vec3(.93,.80,.52),.85*e);gl_FragColor=vec4(c,al*uOp);}`}));m.renderOrder=2;g.add(m);
 // plita devori
 const P=[],A=[],I=[];for(const r of meta.rings){const n0=P.length/3;for(const [x,y,z] of r){const X=x-KW/2,Y=KH/2-y;P.push(X,Y,z,X,Y,0);A.push(1,0)}for(let i=0;i<r.length-1;i++){const n=n0+i*2;I.push(n,n+1,n+2,n+2,n+1,n+3)}}
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));wg.setAttribute('a',new THREE.Float32BufferAttribute(A,1));wg.setIndex(I);
 const wl=new THREE.Mesh(wg,new THREE.ShaderMaterial({uniforms:U,transparent:true,side:THREE.DoubleSide,vertexShader:`uniform float uEx;attribute float a;varying float q;varying float X;void main(){q=a;X=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,a>.5?position.z*uEx:-${BASE.toFixed(1)},1.);}`,fragmentShader:`uniform float uOp;varying float q,X;void main(){vec3 c=mix(vec3(.045,.085,.16),vec3(.16,.26,.42),q*q)*(1.+.12*sin(X*.05));gl_FragColor=vec4(c,uOp);}`}));wl.renderOrder=1;g.add(wl);
 scene.add(g);return g});
/* ---------- zarralar va 1000 nuqtali doiralar ---------- */
const GA=Math.PI*(3-Math.sqrt(5)),slot=i=>{const r=Math.sqrt((i+.5)/1000),a=i*GA;return [r*Math.cos(a),r*Math.sin(a)]};
const tlJ=(k,o)=>TS[k]+lead(k)+CL[k][5]*clamp((o-meta.lohi[k][0])/(meta.lohi[k][1]-meta.lohi[k][0]));
const rn=n=>{const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x)};
const discs=[pA,pB].map((p,i)=>{const n=p.length/6,pos=new Float32Array(n*3),o=new Float32Array(n),k=new Float32Array(n),d=new Float32Array(n*2),s=new Float32Array(n),arr=[...Array(7)].map(()=>[]),da=[...Array(1000)].map(()=>[]);
 for(let q=0;q<n;q++){const u=p[q*6],v=p[q*6+1],K=p[q*6+4],D=p[q*6+5];pos.set([lx(u),ly(v),p[q*6+2]],q*3);o[q]=p[q*6+3];k[q]=K;d.set(slot(D),q*2);s[q]=rn(q+1);const ta=tlJ(K,o[q])+.9+.3*s[q];arr[K].push(ta);da[D].push(ta)}
 arr.forEach(a=>a.sort((x,y)=>x-y));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('o',new THREE.BufferAttribute(o,1));g.setAttribute('k',new THREE.BufferAttribute(k,1));g.setAttribute('d',new THREE.BufferAttribute(d,2));g.setAttribute('s',new THREE.BufferAttribute(s,1));
 const cum=[0];meta.years[i].dots.forEach(v=>cum.push(cum.at(-1)+v));const un={uRk:{value:cum.slice(0,7).map(v=>Math.sqrt(v/1000))},uM:{value:new THREE.Matrix4()},uC:{value:new THREE.Vector3()},uSz:{value:3}};
 const ps=[[.075,.16],[.038,.34],[0,.95]].map(([lag,al])=>{const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,...un,uLag:{value:lag},uAl:{value:al}},transparent:true,depthTest:false,depthWrite:false,
  vertexShader:COM+`uniform mat4 uM;uniform vec3 uC;uniform float uLag,uSz;uniform float uRk[7];attribute float o,k,s;attribute vec2 d;varying vec3 c;varying float z;
  void main(){int K=int(k+.5);float dur=.9+.3*s,u=(uT-uLag-tl(K,o))/dur;c=uCol[K]*(.66+.52*fract(s*7.3));z=1.;if(u<=0.||u>=1.){gl_Position=vec4(9.);gl_PointSize=0.;return;}
  vec2 a=(uM*vec4(position.xy,position.z*uEx,1.)).xy,b=uC.xy+d*uC.z;float r2=fract(s*13.7);
  float fy=pow(u,2.05),fx=smoothstep(.12,1.,u);vec2 p=vec2(mix(a.x,b.x,fx),mix(a.y,b.y,fy));p.y+=(26.+54.*r2)*sin(3.14159*min(1.,u*1.55));p.x+=(r2-.5)*46.*sin(3.14159*u)+9.*sin(u*9.+s*40.)*sin(3.14159*u);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,900.,1.);gl_PointSize=uSz*(.8+.5*fract(s*3.1));z=smoothstep(0.,.06,u)*smoothstep(-.055,.0,length(p-uC.xy)/uC.z-uRk[K]);}`,
  fragmentShader:`uniform float uAl,uOp;varying vec3 c;varying float z;void main(){gl_FragColor=vec4(c,uAl*z*uOp);}`}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);return m});
 // nuqtalar
 const dp=new Float32Array(3000),dt=new Float32Array(2000),dk=new Float32Array(1000);{let q=0;meta.years[i].dots.forEach((m,K)=>{for(let j=0;j<m;j++,q++)dk[q]=K})}
 for(let q=0;q<1000;q++){const [x,y]=slot(q);dp.set([x,y,0],q*3);const a=da[q].sort((x,y)=>x-y);dt.set([a[5],a[94]],q*2)}
 const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(dp,3));g2.setAttribute('t',new THREE.BufferAttribute(dt,2));g2.setAttribute('k',new THREE.BufferAttribute(dk,1));
 const u2={uGh:{value:0},uFo:{value:0}};
 const m2=new THREE.Points(g2,new THREE.ShaderMaterial({uniforms:{...U,...un,...u2},transparent:true,depthTest:false,depthWrite:false,vertexShader:COM+`uniform vec3 uC;uniform float uGh,uFo;attribute vec2 t;attribute float k;varying vec3 c;varying float s,rd,a;
  void main(){int K=int(k+.5);s=smoothstep(t.x-.05,t.y+.12,uT);float pop=sin(3.14159*clamp((uT-t.x)/(t.y-t.x+.35),0.,1.))*.22;float dm=.0506*uC.z;rd=mix(dm*.17,dm*(.5+.5*pop*.6),s);float f=K==6?0.:uFo;
  c=mix(vec3(.25,.36,.53),uCol[K]*(1.+pop*.6),s);c=mix(c,vec3(.13,.21,.34),f*.72);a=mix(uGh*.75,1.,s);if(K==6)rd*=1.+.10*uFo;gl_Position=projectionMatrix*viewMatrix*vec4(uC.xy+position.xy*uC.z,950.,1.);gl_PointSize=rd*2.+3.;}`,
  fragmentShader:`varying vec3 c;varying float s,rd,a;void main(){float r=length(gl_PointCoord-.5)*(rd*2.+3.);float m=1.-smoothstep(rd-.6,rd+.6,r);if(m*a<.01)discard;gl_FragColor=vec4(c,m*a);}`}));m2.frustumCulled=false;m2.renderOrder=8;scene.add(m2);
 return {un,u2,arr,ps}});
/* ---------- matnlar ---------- */
const ui=document.getElementById('ui'),sv=document.getElementById('sv');
const el=(h,css,c='')=>{const d=document.createElement('div');d.className=c;d.style.cssText=css;d.innerHTML=h;ui.appendChild(d);return d};
const TX=[];const tx=(a,b,h,css,c)=>{TX.push({a,b,d:el(h,css,c)})};
tx(-1,3.3,'Toshkent viloyati<br><span class=g>1000 ta nuqtada</span>','left:60px;top:246px;font-size:104px','h');
tx(-1,3.3,'Tashkent region in 1,000 dots','left:64px;top:478px;font-size:36px','e');
tx(.8,3.3,'1 nuqta = 15 km² yer','left:62px;top:1452px;font-size:50px','h');
tx(.95,3.3,'1 dot = 15 km² of land','left:64px;top:1516px;font-size:32px','e');
tx(3.45,T1-.05,'2017 va 2025-yilni<br>solishtiramiz','left:60px;top:246px;font-size:76px','h');
CL.forEach((c,k)=>{const a=TS[k],b=TS[k+1]-.02;tx(a,b,`<span class=sw style="background:${c[3]}"></span>${c[0]}`,'left:60px;top:244px;font-size:82px','h');tx(a+.08,b,c[2],'left:62px;top:346px;font-size:38px','s');tx(a+.14,b,c[1],'left:62px;top:398px;font-size:30px','e')});
tx(TF+.35,99,'8 yilda<br>nima o‘zgardi?','left:60px;top:244px;font-size:80px','h');
const CX=[282,764],MY=[1212,1212],yl=[2017,2025].map((y,i)=>el(y+'','font-size:58px;transform-origin:0 0','h n')),nu=[0,1].map(i=>el('','top:930px;width:420px;text-align:center;font-size:98px;letter-spacing:-.045em;line-height:1;text-shadow:0 0 10px #071124,0 0 24px #071124,0 0 44px #071124,0 0 60px #071124','h n'));
const note=el('1 nuqta = 0,1% ≈ 15 km²','left:0;width:1046px;text-align:center;top:1530px;font-size:27px','e');
const ci=Object.entries(meta.city).map(([n,[x,y]],i)=>({n,x,y,i,d:el(n=='Toshkent'?'Toshkent sh.':n,'','ct'),p:null}));
const NS='http://www.w3.org/2000/svg',S=(t,a,p=sv)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
ci.forEach(c=>c.p=S('circle',{r:6,fill:'#F6F1E6',stroke:'#0A1730','stroke-width':3}));
// yakun: 7 qator, 9 yillik chiziqchalar
const OR=[0,1,4,2,3,5,6],RY=908,RH=60,rows=OR.map((k,i)=>{const y=RY+i*RH,c=CL[k],s=meta.series.map(a=>a[k]),lo=Math.min(...s),hi=Math.max(...s),f=v=>Math.round(v).toLocaleString('fr').replace(/\s/g,' ');
 const d=el(`<span class=sw style="background:${c[3]};width:26px;height:26px;margin-right:16px;vertical-align:-1px"></span>${c[0]}`,`left:62px;top:${y}px;font-size:35px;line-height:${RH}px`,'h');
 const a=el(f(s[0]),`left:400px;width:150px;text-align:right;top:${y}px;font-size:35px;line-height:${RH}px;font-weight:700`,'n'),b=el(f(s[8]),`left:790px;width:160px;text-align:left;top:${y}px;font-size:35px;line-height:${RH}px;font-weight:700`,'n');
 const pt=s.map((v,j)=>[578+j*23,y+RH/2+17-34*(v-lo)/(hi-lo)]),pl=S('polyline',{points:pt.map(p=>p.join()).join(' '),fill:'none',stroke:c[3],'stroke-width':k==6?6:4,'stroke-linejoin':'round','stroke-linecap':'round',pathLength:1,'stroke-dasharray':'1 1'}),e=S('circle',{cx:pt[8][0],cy:pt[8][1],r:k==6?8:6,fill:c[3]});return{k,i,d,a,b,pl,e}});
const km=el('Maydoni, km²<span class=n style="position:absolute;left:338px;width:150px;text-align:right">2017</span><span class=n style="position:absolute;left:728px">2025</span>','left:62px;top:866px;width:900px;font-size:30px','e');
const src=el('Manba: Impact Observatory, Esri (Sentinel-2, 10 m)','left:62px;top:1544px;font-size:23px','e');
const res=[el(`<span class=sw style="background:${CL[6][3]}"></span>Qurilgan yer <span class=n>+165 km²</span>`,'left:60px;top:1346px;font-size:68px','h'),el('Barqaror o‘sgan yagona tur · The only class with steady growth','left:62px;top:1428px;font-size:29px','s'),el('Keyingisi <span class=g>qaysi viloyat?</span> Izohda yozing','left:61px;top:1482px;font-size:38px','h')];
const tint=document.getElementById('tint');
const show=(d,v,dy=0)=>{d.style.opacity=v;d.style.visibility=v>.002?'visible':'hidden';d.style.transform=dy?`translateY(${dy.toFixed(2)}px)`:'none'};
const fmt=v=>(v>=9.95?Math.round(v)+'':v.toFixed(1).replace('.',','))+'%';
const V=new THREE.Vector3();
window.chk=()=>discs.map(D=>D.arr.map((a,k)=>+(TS[k+1]-a.at(-1)).toFixed(2)));window.pct=()=>nu.map(n=>n.textContent);
window.seek=t=>{
 U.uT.value=t;const act=TS.findIndex((a,k)=>k<7&&t>=a&&t<TS[k+1]);U.uAct.value=act;U.uHl.value=act<0?0:ss(TS[act],TS[act]+.45,t);
 const sp=io((t-3.2)/1.5),fi=io((t-TF-.05)/1.25),rise=eo((t+.12)/1.5);U.uEx.value=EX*(.12+.88*rise);U.uOp.value=1-ss(TF,TF+.6,t);
 plates.forEach((g,i)=>{const yaw=(mix(-13+t*3.1,-2+4.5*Math.sin((t-5)*.33),sp))*Math.PI/180,el_=mix(50,56,sp)*Math.PI/180,s=mix(4.02+.05*t,2.05,sp)*(1-.12*fi);
  g.scale.setScalar(s);g.rotation.set(0,0,0);const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-(Math.PI/2-el_)),z=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),yaw);g.quaternion.copy(q).multiply(z);
  g.position.set(mix(512,CX[i],sp),mix(H-1010,MY[i],sp)+60*fi,(i?-600:0)*(1-sp));g.visible=U.uOp.value>.003&&(i==0||t>3.2);g.updateMatrixWorld(true);
  const D=discs[i],cx=mix(CX[i],[296,806][i],fi),cy=mix(H-1300,H-642,fi),r=mix(205,198,fi);D.un.uM.value.copy(g.matrixWorld);D.un.uC.value.set(cx,cy,r);D.u2.uGh.value=ss(4.1+.1*i,4.9+.1*i,t);D.u2.uFo.value=ss(TF+3.9,TF+4.6,t);D.un.uSz.value=2.9;D.ps.forEach(m=>m.visible=t>T1&&t<TF);
  // yil yozuvi
  const a=ss(4.35+.12*i,4.85+.12*i,t);yl[i].style.left=mix(CX[i]-222,[62,572][i],fi)+'px';yl[i].style.top=mix(478,434,fi)+'px';yl[i].style.opacity=a;yl[i].style.visibility=a>0?'visible':'hidden';yl[i].style.fontSize=mix(58,46,fi)+'px';
  // sanoq
  let v=0;if(act>=0){const A=D.arr[act];let lo=0,hi=A.length;while(lo<hi){const m=lo+hi>>1;A[m]<=t?lo=m+1:hi=m}v=meta.years[i].share[act]*lo/A.length;nu[i].textContent=lo==A.length?fmt(v):(meta.years[i].share[act]>=9.95?Math.round(v)+'%':fmt(v))}
  nu[i].style.left=CX[i]-210+'px';show(nu[i],act<0?0:ss(TS[act]+lead(act)+.2,TS[act]+lead(act)+.5,t)*(1-ss(TS[act+1]-.22,TS[act+1]-.02,t)))});
 for(const o of TX){const a=o.a<0?1:eo((t-o.a)/.5),q=1-ss(o.b-.25,o.b,t);show(o.d,t<o.a?0:a*q,(1-a)*28)}
 show(note,ss(4.7,5.2,t)*(1-ss(TF-.1,TF+.3,t)));
 for(const c of ci){V.set(c.x-KW/2,KH/2-c.y,0);const j=clamp(Math.round(c.y/KH*(NY-1)),0,NY-1)*NX+clamp(Math.round(c.x/KW*(NX-1)),0,NX-1);V.z=hm[j]/1000*U.uEx.value;V.applyMatrix4(plates[0].matrixWorld);const a=eo((t-.55-c.i*.08)/.4)*(1-ss(2.9,3.2,t));const X=V.x,Y=H-V.y;c.p.setAttribute('cx',X);c.p.setAttribute('cy',Y);c.p.setAttribute('opacity',a);c.d.style.left=X+13+'px';c.d.style.top=Y-19+'px';show(c.d,a)}
 const fo=ss(TF+3.9,TF+4.6,t);rows.forEach(r=>{const t0=TF+1.25+r.i*.17,a=eo((t-t0)/.45),dm=r.k==6?1:1-.5*fo;for(const d of [r.d,r.a])show(d,t<t0?0:a*dm,(1-a)*20);const p=ss(t0+.1,t0+1.2,t);r.pl.setAttribute('stroke-dashoffset',1-p);r.pl.setAttribute('opacity',p>0?dm:0);const b=ss(t0+1.0,t0+1.3,t);r.e.setAttribute('opacity',b*dm);show(r.b,b*dm)});
 show(km,ss(TF+1.1,TF+1.5,t)*(1-.4*fo));show(src,ss(TF+5.9,TF+6.5,t));[4.2,4.5,5.9].forEach((o,i)=>{const a=eo((t-TF-o)/.55);show(res[i],t<TF+o?0:a,(1-a)*30)});
 const tk=act<0?(t>=TF+3.9?6:-1):act;tint.style.background=tk<0?'none':`radial-gradient(760px 620px at 48% ${tk==6&&act<0?34:68}%,${CL[tk][3]}55 0,${CL[tk][3]}00 100%)`;tint.style.opacity=tk<0?0:act<0?.55*fo:.5*ss(TS[act],TS[act]+.7,t)*(1-ss(TS[act+1]-.5,TS[act+1],t));
 R.render(scene,cam);R.getContext().finish();return t};
await document.fonts.load('800 40px M');await document.fonts.load('700 40px M');window.ready=1;
