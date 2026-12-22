import json,numpy as np
from scipy.ndimage import median_filter,binary_closing,binary_opening,label,gaussian_filter
from PIL import Image
B=json.load(open('sites.json')); Y=list(range(2017,2027)); BX=(519000,4506000,567000,4554000)
TH={'nur':(.40,.25),'oha':(.40,.25),'olm':(.28,.17)}
ims=[]
for k,bx in B.items():
    N=np.stack([np.load(f'nd_{k}_{y}.npy')[0] for y in Y]); hi,lo=TH[k]
    base=np.maximum(N[0],N[1]); veg=base>hi
    low=N<lo; suf=np.ones(N.shape[1:],bool); conv=np.zeros(N.shape[1:],int)
    for i in range(9,0,-1):
        suf&=low[i]; conv[suf]=Y[i]
    conv[~veg]=0
    m=conv>0; m=median_filter(m.astype(np.uint8),5)>0; m=binary_closing(m,iterations=2); m=binary_opening(m,iterations=1)
    L,n=label(m); s=np.bincount(L.ravel()); m=np.isin(L,np.where(s>=60)[0])&(L>0)
    c=np.where(conv>0,conv,0).astype(float); w=(conv>0).astype(float)
    f=gaussian_filter(c,2.5)/np.maximum(gaussian_filter(w,2.5),1e-3); cy=np.where(m,np.where(conv>0,conv,np.round(f)),0)
    cy=np.where(m,np.maximum(median_filter(cy,5),2018),0)
    np.save(f'conv_{k}.npy',cy.astype(np.uint16))
    print(k,'km2',round(m.sum()*1e-4,2),{y:round(((cy>0)&(cy<=y)).sum()*1e-4,2) for y in Y[1:]},'med NDVI 2017/2026',np.median(N[0]).round(2),np.median(N[9]).round(2))
    r0=int((BX[3]-bx[3])/10); c0=int((bx[0]-BX[0])/10); n=m.shape[0]
    def im(y):
        a=np.load(f'p_{y}.npy',mmap_mode='r')[r0:r0+n,c0:c0+n].astype(float)/1e4; return (np.clip((a-.03)/.3,0,1)**.75*255)
    A,Z=im(2017),im(2026); O=Z.copy(); O[m]=O[m]*.45+np.array([255,190,60])*.55
    ims.append(np.concatenate([np.asarray(Image.fromarray(q.astype(np.uint8)).resize((640,640),Image.LANCZOS)) for q in (A,Z,O)],1))
Image.fromarray(np.concatenate(ims,0)).save('conv.png')
