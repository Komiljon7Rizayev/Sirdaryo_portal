from s2 import *
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
import time
t=time.time(); X0,Y1,W,H,PX=440000,4698000,5380,5360,50
def rd(a):
    d,b=a
    for _ in range(3):
        try:
            with rasterio.open(U+d+b+'.tif') as r:
                z=r.read(1,out_shape=(2745,2745),resampling=Resampling.average); return a,z,r.transform*r.transform.scale(4,4)
        except Exception as e: err=e
    print('ERR',a,err); return a,None,None
sel={}
for tile in ['WL','WK','WM','VL','VK','VM','XL','XK','XM']:
    c=[s for s in SC if s['d'].split('/')[3]==tile and s['date'][:4]=='2026' and s['date'][5:7] in('07','08') and s['cc']<8]
    c.sort(key=lambda s:s['nd']+s['cc']*3); sel[tile]=c[:3]; print(tile,[(s['date'],round(s['nd']),round(s['cc'],1)) for s in c[:3]])
J=[(s['d'],b) for c in sel.values() for s in c for b in('B04','B03','B02')]
with cf.ThreadPoolExecutor(24) as ex: R={a:(z,tr) for a,z,tr in ex.map(rd,J)}
print('dl',round(time.time()-t))
G=np.zeros((H,W,3),np.float32)
for tile in sel:
    for bi,b in enumerate(('B04','B03','B02')):
        L=[R[(s['d'],b)] for s in sel[tile]]; L=[l for l in L if l[0] is not None]
        if not L: continue
        st=np.stack([l[0] for l in L]).astype(np.float32); st[st==0]=np.nan; z=np.nan_to_num(np.nanmedian(st,0))
        d=np.zeros((H,W),np.float32); reproject(z,d,src_transform=L[0][1],src_crs='EPSG:32642',dst_transform=from_origin(X0,Y1,PX,PX),dst_crs='EPSG:32642',resampling=Resampling.bilinear,src_nodata=0,dst_nodata=0)
        m=(G[...,bi]==0)&(d>0); G[...,bi][m]=d[m]
np.save('base.npy',G.astype(np.uint16)); print('nol',(G[...,0]==0).mean(),round(time.time()-t))
