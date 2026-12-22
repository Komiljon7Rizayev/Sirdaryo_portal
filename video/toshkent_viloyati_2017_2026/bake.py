import json,sys,numpy as np,shapely,pyarrow.parquet as pq,concurrent.futures as cf
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt,zoom
from shapely.ops import unary_union
from pyproj import Transformer
from rasterio.features import rasterize
from rasterio.transform import from_origin
Image.MAX_IMAGE_PIXELS=None
Y=range(2017,2027); S=lambda a:a[::6,::6].reshape(-1,3).astype(np.float32)
qs=(3,20,50,80,97)
Q={y:np.percentile(S(np.load(f'p_{y}.npy',mmap_mode='r')),qs,axis=0) for y in Y}
REF=np.mean([Q[y] for y in range(2019,2026)],0)
def shade(z,px,ex,az=145,alt=42):
    gy,gx=np.gradient(z*ex,px); az,alt=np.radians(az),np.radians(alt)
    n=np.sqrt(gx**2+gy**2+1); lx,ly,lz=np.sin(az)*np.cos(alt),np.cos(az)*np.cos(alt),np.sin(alt)
    return (-gx*lx+gy*ly+lz)/n/lz    # ~1 tekisda
def grade(v):       # v: DN
    x=np.clip((v/1e4-np.array([.032,.046,.024],np.float32))/np.array([.325,.268,.272],np.float32),0,1.25)
    x=x**.80; x=x/(1+.18*x*x)*1.12
    l=(x@np.array([.3,.59,.11],np.float32))[...,None]; x=l+(x-l)*1.16
    x=np.clip(x,0,1); return x*x*(3-2*x)*.45+x*.55
def match(a,q):
    o=np.empty(a.shape,np.float32)
    for b in range(3):
        xs=np.concatenate([[0],q[:,b],[q[-1,b]+4000]]); ys=np.concatenate([[max(0,REF[0,b]-q[0,b])],REF[:,b],[REF[-1,b]+4000]]); o[...,b]=np.interp(a[...,b],xs,ys)
    return o
def sharp(x,s,k): return x+(x-gaussian_filter(x,(s,s,0)))*k
def patch(y):
    hs=zoom(shade(gaussian_filter(np.load('dem_p.npy'),1),30,1.6),3,order=1).astype(np.float32)
    v=match(np.load(f'p_{y}.npy'),Q[y]); g=grade(v)
    g=sharp(g,1.3,.42)*(1+(np.clip(hs,.4,1.5)-1)*.30)[...,None]
    Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).save(f'web/a/p{y}.jpg',quality=93,subsampling=0); return y
def base():
    B=np.load('base.npy').astype(np.float32); B[B[...,0]==0]=np.median(B[::9,::9].reshape(-1,3),0); r0=int((4698000-4554000)/50); c0=int((519000-440000)/50); w=960
    q=np.percentile(B[r0:r0+w,c0:c0+w].reshape(-1,3),qs,axis=0); d=np.load('dem_r.npy')
    hs=zoom(shade(gaussian_filter(d,.8),100,2.2),(2,2),order=1)[:5360,:5380].astype(np.float32)
    g=grade(match(B,q)); g=sharp(g,1.2,.6)*(1+(np.clip(hs,.25,1.6)-1)*.62)[...,None]
    Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).save('web/a/base.jpg',quality=93,subsampling=0); return 'base'
def geo():
    d=gaussian_filter(np.load('dem_r.npy'),1.2); r=np.stack(np.meshgrid(np.linspace(0,2679,560),np.linspace(0,2689,562),indexing='ij'))
    from scipy.ndimage import map_coordinates as mc
    (mc(d,r,order=1)*10).astype(np.uint16).tofile('web/a/hr.bin')
    p=gaussian_filter(np.load('dem_p.npy'),.8); r=np.stack(np.meshgrid(np.linspace(0,1599,541),np.linspace(0,1599,541),indexing='ij'))
    (mc(p,r,order=1)*10).astype(np.uint16).tofile('web/a/hp.bin')
    T=Transformer.from_crs(4326,32642,always_xy=True)
    R=[shapely.from_wkb(r['geometry']) for r in pq.read_table('../lc/divisions.parquet').to_pylist() if r['subtype']=='region' and r['names']['primary'] in('Toshkent Viloyati','Toshkent')]
    g=shapely.transform(unary_union(R).buffer(1e-4),lambda c:np.stack(T.transform(c[:,0],c[:,1]),1))
    m=rasterize([(g,1)],out_shape=(2680,2690),transform=from_origin(440000,4698000,100,100)).astype(bool)
    sd=(distance_transform_edt(m)-distance_transform_edt(~m))*.1  # km
    sd=gaussian_filter(sd,2.0); Image.fromarray((np.clip(.5+sd/16,0,1)*255).astype(np.uint8)).save('web/a/sdf.png')
    return 'geo'
if __name__=='__main__':
    with cf.ProcessPoolExecutor(3) as ex:
        F=[ex.submit(geo),ex.submit(base)]+[ex.submit(patch,y) for y in Y]
        for f in F: print(f.result(),flush=True)
