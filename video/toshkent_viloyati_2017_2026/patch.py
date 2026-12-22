# yillik haqiqiy rangli mozaika: Avgustga yaqin 3 ta bulutsiz sahnaning medianasi, 10 m
from s2 import *
import datetime as dt,time
BX=(519000,4506000,567000,4554000)
I=json.load(open('wl.json'))
def pick(y):
    c=[i for i in I if i['date'][:4]==str(y) and i['date'][5:7] in('07','08') and i['cc']<1.5 and i['nd']<1]
    d={}
    for i in sorted(c,key=lambda i:(not i['off'],i['cc'])): d.setdefault(i['date'],i)
    k=sorted(d,key=lambda s:abs((dt.date.fromisoformat(s)-dt.date(y,8,8)).days))[:3]
    return [d[x] for x in k]
P={y:pick(y) for y in range(2017,2027)}
for y in P: print(y,[(i['date'],i['bl'],i['off']) for i in P[y]])
jobs=[(y,n,b) for y in P for n in range(len(P[y])) for b in ('B04','B03','B02')]
t=time.time()
def f(j):
    for _ in range(3):
        try: return j,win(P[j[0]][j[1]]['d'],j[2],BX)
        except Exception as e: err=e
    print('ERR',j,err); return j,None
with cf.ThreadPoolExecutor(24) as ex: R=dict(ex.map(f,jobs))
print('dl',round(time.time()-t))
def comb(y):
    o=[]
    for b in ('B04','B03','B02'):
        st=np.stack([R[(y,n,b)] for n in range(len(P[y])) if R[(y,n,b)] is not None]).astype(np.float32)
        st[st==0]=np.nan; o.append(np.nanmedian(st,0) if len(st)>1 else st[0])
    np.save(f'p_{y}.npy',np.nan_to_num(np.stack(o,-1)).astype(np.uint16)); return y
with cf.ThreadPoolExecutor(3) as ex: print(list(ex.map(comb,P)))
json.dump({y:[i['date'] for i in P[y]] for y in P},open('dates.json','w'))
print('all',round(time.time()-t))
