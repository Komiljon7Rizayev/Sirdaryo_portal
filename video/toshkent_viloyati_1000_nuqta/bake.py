import json,os,shutil,numpy as np,shapely,pyarrow.parquet as pq
from PIL import Image; from pyproj import Transformer
from scipy.ndimage import map_coordinates,gaussian_filter,distance_transform_edt,zoom
from rasterio.features import rasterize; from rasterio.transform import from_origin
os.makedirs('web/a',exist_ok=True); G=json.load(open('../lc/grid.json')); X0,Y1,RES=G['x0'],G['y1'],80; W,H=2740,2969
ORD=[11,5,2,1,8,9,7]   # o't, ekin, daraxt, suv, taqir, qor, qurilish (disk ichidan tashqariga)
T=Transformer.from_crs(4326,32642,always_xy=True); D=pq.read_table('../lc/divisions.parquet').to_pylist()
g=[shapely.from_wkb(r['geometry']) for r in D if r['subtype']=='region' and r['names']['primary']=='Toshkent Viloyati'][0]
R=shapely.transform(g,lambda c:np.stack(T.transform(c[:,0],c[:,1]),1))
tr=from_origin(X0,Y1,RES,RES); M=rasterize([(R,1)],out_shape=(H,W),transform=tr)>0
# masofa maydoni (silliq chegara): 1 km = 100 birlik
sd=(distance_transform_edt(M)-distance_transform_edt(~M))*RES/1000; sd=gaussian_filter(sd,1.5)
S=lambda a:np.clip(a,0,255).round().astype(np.uint8)
# relyef
z=np.load('../v2/dem_r.npy').astype(np.float32); xs=X0+(np.arange(W)+.5)*RES; ys=Y1-(np.arange(H)+.5)*RES
rr,cc=np.meshgrid((4698000-ys)/100-.5,(xs-440000)/100-.5,indexing='ij'); dem=map_coordinates(z,[rr,cc],order=1,mode='nearest')
dz=gaussian_filter(dem,1.0); gy,gx=np.gradient(dz*2.6,RES); gy=-gy
n=np.stack([-gx,-gy,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
def sh(az,al): a,b=np.radians(az),np.radians(al); return np.clip(n@np.array([np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),np.sin(b)]),0,1)
h=.62*sh(315,42)+.24*sh(270,55)+.14*sh(20,60); h=(h-np.percentile(h[M],1))/(np.percentile(h[M],99)-np.percentile(h[M],1))
ao=dem-gaussian_filter(dem,18); ao=np.clip(.5+ao/900,0,1); hill=np.clip(.8*h+.2*ao,0,1)
# uchib ketish tartibi: janubdan shimolga to'lqin + yirik va mayda shovqin
rng=np.random.default_rng(7); v=(np.arange(H)[:,None]/H)*np.ones((1,W)); big=gaussian_filter(rng.normal(size=(H//8+1,W//8+1)),14); big=zoom(big/big.std(),8,order=1)[:H,:W]
os_=(1-v)*.62+.08*big; lo,hi=np.percentile(os_[M],[.2,99.8]); os_=np.clip((os_-lo)/(hi-lo),0,1); o=os_*.8+.2*rng.random((H,W)); LH=[]
Image.fromarray(np.stack([S(hill*255),S(128+sd*40),S(os_*255)],-1)).save('web/a/g.png')
meta=dict(W=W*RES/1000,H=H*RES/1000,years=[],area=float(M.sum()*.0064))
hz=gaussian_filter(dem,4); 
hm=map_coordinates(hz,np.meshgrid(np.linspace(0,H-1,446),np.linspace(0,W-1,412),indexing='ij'),order=1); hm.astype('<f4').tofile('web/a/hm.bin')
ks=[7]; C=np.array([np.load(f'io_{y}.npz')['c'] for y in range(2017,2026)])*1e-4
A=np.stack([C[:,k]+(C[:,4] if k==11 else 0) for k in ORD],1); meta['series']=A.round(1).tolist()
for yi,y in enumerate((2017,2025)):
    q=np.load(f'io_{y}.npz'); F=np.stack([q[f'k{k}'].astype(np.float32)+(q['k4'] if k==11 else 0) for k in ORD],-1)
    tot=F.sum(-1,keepdims=True); 
    # viloyat chekkasidagi to'liqmas kataklarni to'ldirish (qirrada qora hoshiya chiqmasin)
    ii=distance_transform_edt(tot[...,0]<40,return_distances=False,return_indices=True); Fn=(F/np.maximum(tot,1))[ii[0],ii[1]]; Fn[distance_transform_edt(~M)>12]=0
    P=np.concatenate([Fn,np.zeros((H,W,2),np.float32)],-1)
    for j in range(3): Image.fromarray(S(P[...,j*3:j*3+3]*255)).save(f'web/a/c{y}_{j}.png')
    a=A[0 if yi==0 else 8]; sh_=a/a.sum()*1000; nd=np.floor(sh_).astype(int); r=np.argsort(-(sh_-nd)); nd[r[:1000-nd.sum()]]+=1
    out=[]; dot0=0
    for k in range(7):
        w=(F[...,k]*M).ravel(); q_=np.random.default_rng(1).choice(H*W,20000,p=w/w.sum()); LH.append(np.percentile(o.ravel()[q_],[1,99]).tolist()); idx=rng.choice(H*W,size=nd[k]*100,p=w/w.sum()); py,px=np.divmod(idx,W); t=o.ravel()[idx]; s=np.argsort(t); py,px,t=py[s],px[s],t[s]
        fx=(px+rng.random(len(px)))/W; fy=(py+rng.random(len(py)))/H
        out.append(np.stack([fx,fy,dem[py,px]/1000,t,np.full(len(t),k),dot0+np.arange(len(t))//100],1)); dot0+=nd[k]
    np.concatenate(out).astype('<f4').tofile(f'web/a/p{y}.bin'); meta['years'].append(dict(y=y,area=a.round(1).tolist(),share=(a/a.sum()*100).round(3).tolist(),dots=nd.tolist())); print(y,nd,(a/a.sum()*100).round(2))
# devor uchun chegara halqalari
Rs=R.simplify(250); polys=Rs.geoms if Rs.geom_type=='MultiPolygon' else [Rs]; rings=[]
for p in polys:
    for rg in [p.exterior,*p.interiors]:
        if shapely.Polygon(rg).area<3e6: continue
        c=np.array(rg.segmentize(1200).coords); zz=map_coordinates(hz,[(Y1-c[:,1])/RES-.5,(c[:,0]-X0)/RES-.5],order=1,mode='nearest')
        rings.append([[round((a-X0)/1000,2),round((Y1-b)/1000,2),round(float(q)/1000,3)] for (a,b),q in zip(c,zz)])
meta['rings']=rings; meta['lohi']=((np.array(LH[:7])+np.array(LH[7:]))/2).round(3).tolist(); print(meta['lohi']); print('halqalar',[len(r) for r in rings])
P=lambda lo,la:(lambda e:[round((e[0]-X0)/1000,1),round((Y1-e[1])/1000,1)])(T.transform(lo,la))
meta['city']={k:P(*v) for k,v in dict(Toshkent=(69.26,41.31),Chirchiq=(69.58,41.47),Angren=(70.14,41.02),Olmaliq=(69.60,40.85),Bekobod=(69.27,40.22),Nurafshon=(69.36,41.04),Chorvoq=(70.02,41.63)).items()}
json.dump(meta,open('web/a/meta.json','w'))
for w in (500,700,800):
    import glob
    for f in glob.glob(f'/home/user/Sirdaryo_portal/brand/generator/Manrope-{w}.ttf'): shutil.copy(f,'web/a/')
