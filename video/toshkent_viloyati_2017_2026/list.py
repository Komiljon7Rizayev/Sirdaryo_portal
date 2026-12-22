import requests,re,json,concurrent.futures as cf
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/'; S=requests.Session()
a=requests.adapters.HTTPAdapter(pool_maxsize=40); S.mount('https://',a)
def ls(p): return re.findall(r'<Prefix>([^<]+)</Prefix>',S.get(B+'?list-type=2&delimiter=/&prefix='+p,timeout=60).text)[1:]
def item(d):
    j=d.rstrip('/').split('/')[-1]
    try: p=S.get(B+d+j+'.json',timeout=60).json()['properties']
    except Exception: return None
    return dict(d=d,cc=p.get('eo:cloud_cover',100),nd=p.get('s2:nodata_pixel_percentage',0),date=p['datetime'][:10],bl=p.get('s2:processing_baseline'),off=p.get('earthsearch:boa_offset_applied'))
with cf.ThreadPoolExecutor(32) as ex:
    D=sum(ex.map(ls,[f'sentinel-s2-l2a-cogs/42/T/WL/{y}/{m}/' for y in range(2017,2027) for m in range(4,11)]),[])
    I=[i for i in ex.map(item,D) if i]
json.dump(I,open('wl.json','w'))
import collections
for y in range(2017,2027):
    s=[i for i in I if i['date'][:4]==str(y)]; c=[i for i in s if i['cc']<3 and i['nd']<5 and i['date'][5:7] in('07','08')]
    print(y,len(s),'clear JulAug full:',[(i['date'],round(i['cc'],2),round(i['nd'],1),i['bl'],i['off']) for i in sorted(c,key=lambda i:i['cc'])[:4]])
