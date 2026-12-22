# IO/Esri 10 m yillik yer qoplami: viloyat ichida 10 m da sanash + 60 m katakdagi tur ulushlari
import sys,json,os,numpy as np,rasterio,shapely,pyarrow.parquet as pq
from rasterio.windows import from_bounds
from rasterio.features import rasterize
from pyproj import Transformer
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MULTIPLEX='YES',GDAL_NUM_THREADS='2',GDAL_HTTP_MAX_RETRY='5',GDAL_HTTP_RETRY_DELAY='2')
Y=sys.argv[1]; T=Transformer.from_crs(4326,32642,always_xy=True)
g=[shapely.from_wkb(r['geometry']) for r in pq.read_table('../lc/divisions.parquet').to_pylist() if r['subtype']=='region' and r['names']['primary']=='Toshkent Viloyati'][0]
R=shapely.transform(g,lambda c:np.stack(T.transform(c[:,0],c[:,1]),1))
G=json.load(open('../lc/grid.json')); f=int(G['RES']/10); W,H=2740,2969
x0,y1=G['x0'],G['y1']
with rasterio.open(f'/vsicurl/https://io-10m-annual-lulc.s3.us-west-2.amazonaws.com/42T_{Y}.tif') as s:
    print(Y,s.crs,s.res,s.dtypes,s.nodata,flush=True)
    w=from_bounds(x0,y1-H*G['RES'],x0+W*G['RES'],y1,s.transform); a=s.read(1,window=w,out_shape=(H*f,W*f),boundless=True,fill_value=0)
    tr=rasterio.transform.from_origin(x0,y1,10,10)
m=rasterize([(R,1)],out_shape=a.shape,transform=tr,dtype='uint8')
c=np.bincount(a[m>0],minlength=12); print(Y,'km2',{k:round(int(v)*1e-4,1) for k,v in enumerate(c) if v},'jami',round(c.sum()*1e-4),flush=True)
np.savez_compressed(f'io_{Y}.npz',c=c,**{f'k{k}':((a==k)&(m>0)).reshape(H,f,W,f).sum((1,3)).astype(np.uint8) for k in range(1,12) if c[k]})
