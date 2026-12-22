from s2 import *
import time
SITES={'nur':(41.030,69.357,10),'oha':(40.918,69.665,9),'olm':(40.812,69.595,13)}
BXS={k:box(a,o,w,w) for k,(a,o,w) in SITES.items()}
json.dump(BXS,open('sites.json','w'))
I=json.load(open('wl.json')); Y=sys.argv[1:]
def pick(y):
    d={}
    for i in sorted([i for i in I if i['date'][:4]==y and i['cc']<25 and i['nd']<30 and '04'<=i['date'][5:7]<='09'],key=lambda i:(not i['off'],i['cc'])): d.setdefault(i['date'],i)
    s=sorted(d.values(),key=lambda i:i['cc']); out=[]
    for m in ('04','05','06','07','08','09'): out+=[i for i in s if i['date'][5:7]==m][:3]
    return out
def one(a):
    y,i,k=a; bx=BXS[k]; n=int((bx[2]-bx[0])/10)
    for _ in range(3):
        try:
            r=win(i['d'],'B04',bx).astype(np.float32); q=win(i['d'],'B08',bx).astype(np.float32); s=win(i['d'],'SCL',bx,(n,n)); break
        except Exception as e: r=None
    if r is None: return a,None
    v=(q-r)/(q+r+1); v[np.isin(s,[0,1,3,8,9,10,11])|(r==0)]=-1
    return a,v
t=time.time()
for y in Y:
    S=pick(y); J=[(y,i,k) for i in S for k in SITES]
    with cf.ThreadPoolExecutor(18) as ex: R=list(ex.map(one,J))
    for k in SITES:
        st=np.stack([v for a,v in R if a[2]==k and v is not None]); st.sort(0)
        np.save(f'nd_{k}_{y}.npy',np.stack([st[-2],(st>-1).sum(0)]).astype(np.float32))
    print(y,len(S),'sahna',round(time.time()-t),'s',flush=True)
