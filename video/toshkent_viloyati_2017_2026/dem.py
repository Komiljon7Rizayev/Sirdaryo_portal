from s2 import *
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
import time
t=time.time()
def job(a):
    res,la,lo=a; n=f'Copernicus_DSM_COG_{"10" if res==30 else "30"}_N{la:02d}_00_E{lo:03d}_00_DEM'
    try:
        with rasterio.open(f'/vsicurl/https://copernicus-dem-{res}m.s3.eu-central-1.amazonaws.com/{n}/{n}.tif') as r: return a,r.read(1),r.transform,r.crs
    except Exception as e: print('ERR',n,str(e)[:80]); return a,None,None,None
J=[(90,la,lo) for la in(39,40,41,42) for lo in(68,69,70,71)]+[(30,40,69),(30,41,69)]
with cf.ThreadPoolExecutor(16) as ex: R=list(ex.map(job,J))
def mos(res,x0,y1,W,H,px):
    D=np.zeros((H,W),np.float32)
    for a,z,tr,crs in R:
        if a[0]!=res or z is None: continue
        d=np.full((H,W),np.nan,np.float32)
        reproject(z,d,src_transform=tr,src_crs=crs,dst_transform=from_origin(x0,y1,px,px),dst_crs='EPSG:32642',resampling=Resampling.bilinear,dst_nodata=np.nan)
        m=~np.isnan(d); D[m]=d[m]
    return D
np.save('dem_r.npy',mos(90,440000,4698000,2690,2680,100)); np.save('dem_p.npy',mos(30,519000,4554000,1600,1600,30))
for f in('dem_r','dem_p'): a=np.load(f+'.npy'); print(f,a.shape,a.min(),a.max(),(a==0).mean())
print(round(time.time()-t))
