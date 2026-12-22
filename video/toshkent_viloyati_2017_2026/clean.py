# hisobni aniq hudud bilan cheklash: Nurafshon = shahar chegarasi; Ohangaron = sanoat hududi oynasi; Olmaliq = kon atrofi
import json,numpy as np,shapely,pyarrow.parquet as pq
from scipy.ndimage import label,gaussian_filter
from pyproj import Transformer
from rasterio.features import rasterize
from rasterio.transform import from_origin
from PIL import Image
T=Transformer.from_crs(4326,32642,always_xy=True); B=json.load(open('sites.json'))
city=[shapely.from_wkb(r['geometry']) for r in pq.read_table('../lc/divisions.parquet').to_pylist() if r['subtype']=='county' and r['names']['primary']=='Nurafshon shahri'][0]
city=shapely.transform(city,lambda c:np.stack(T.transform(c[:,0],c[:,1]),1))
print('Nurafshon shahar maydoni km2',round(city.area/1e6,1))
o={}
for k,b in B.items():
    c=np.load(f'conv_{k}.npy').copy(); n=c.shape[0]; tr=from_origin(b[0],b[3],10,10)
    if k=='nur': keep=rasterize([(city,1)],out_shape=c.shape,transform=tr)>0
    else:
        keep=np.zeros(c.shape,bool); x0,x1,y0,y1={'oha':(.20,.80,.22,.74),'olm':(0,1,.16,1)}[k]; keep[int(y0*n):int(y1*n),int(x0*n):int(x1*n)]=True
    c[~keep]=0; L,_=label(c>0); s=np.bincount(L.ravel()); s[0]=0; c[s[L]<100]=0
    a=[0]+[round(float(((c>0)&(c<=y)).sum()*1e-4),2) for y in range(2018,2027)]; o[k]=dict(box=b,area=a); print(k,a,'futbol',round(a[-1]/.00714))
    ys,xs=np.where(c>0); print('  oyna km',[round(v/100,1) for v in (np.percentile(xs,1),np.percentile(xs,99),np.percentile(ys,1),np.percentile(ys,99))])
    M=[gaussian_filter(((c>0)&(c<=y)).astype(np.float32),1.6) for y in range(2018,2027)]
    for j in range(3): Image.fromarray((np.stack(M[j*3:j*3+3],-1)*255).round().astype(np.uint8)).save(f'web/a/m_{k}_{j}.png')
json.dump(o,open('web/a/sites.json','w'))
