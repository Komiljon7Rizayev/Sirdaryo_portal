import json,sys,numpy as np,rasterio,concurrent.futures as cf
from rasterio.windows import from_bounds
from pyproj import Transformer
T=Transformer.from_crs(4326,32642,always_xy=True)
U='/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
SC=json.load(open('../lc/scenes.json'))
def win(d,b,box,out=None):
    with rasterio.open(U+d+b+'.tif') as r:
        w=from_bounds(*box,r.transform)
        return r.read(1,window=w,boundless=True,fill_value=0,out_shape=out)
def rgb(d,box,out=None,bands=('B04','B03','B02')):
    return np.stack([win(d,b,box,out) for b in bands],-1)
def box(lat,lon,wkm,hkm):
    x,y=T.transform(lon,lat); x=round(x/20)*20; y=round(y/20)*20
    return (x-wkm*500,y-hkm*500,x+wkm*500,y+hkm*500)
def tone(a,lo=0.02,hi=0.32,g=0.8):
    a=a.astype(np.float32)/1e4; return (np.clip((a-lo)/(hi-lo),0,1)**g*255).astype(np.uint8)
