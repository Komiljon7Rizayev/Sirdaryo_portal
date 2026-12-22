# sokin kinematik fon: iliq pad, past bas, siyrak pluck, uchishlarda shamol, har yil uchun yumshoq "tik"
import numpy as np, scipy.io.wavfile as wf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; D=51.5; n=int(SR*D); t=np.arange(n)/SR; rng=np.random.default_rng(5)
mix=np.zeros((n,2)); wet=np.zeros((n,2))
hz=lambda m:440*2**((m-69)/12)
def add(b,at,x,g=1,pan=0):
    i=int(at*SR); x=x[:max(0,n-i)]; b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2); b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
def lp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
# akkordlar: Dm9 - Bbmaj7 - F - C  (har biri 5.15 s, oxiri F)
CH=[(38,[53,57,60,64]),(34,[53,57,58,62]),(41,[52,57,60,65]),(36,[52,55,60,62])]; L=5.15
for k in range(10):
    r,ns=CH[k%4] if k<9 else CH[2]; T=L+2.2; m=int(T*SR); tt=np.arange(m)/SR
    env=np.clip(tt/1.8,0,1)**1.3*np.clip((T-tt)/2.2,0,1)
    for j,q in enumerate(ns):
        for det,pan in((-.07,-.5),(.06,.5),(0,0)):
            f=hz(q+det); ph=2*np.pi*f*tt+rng.random()*6
            x=(np.sin(ph)+.35*np.sin(2*ph)+.14*np.sin(3*ph)+.05*np.sin(5*ph))*env*(1+.12*np.sin(2*np.pi*.21*tt+j))
            add(mix,k*L,x,.017,pan); add(wet,k*L,x,.012,-pan)
    b=np.sin(2*np.pi*hz(r)*tt)+.25*np.sin(4*np.pi*hz(r)*tt); add(mix,k*L,b*env,.075)
# pluck naqshi
def pl(m_,T=1.6):
    tt=np.arange(int(T*SR))/SR; f=hz(m_); return (np.sin(2*np.pi*f*tt)*np.exp(-tt*4.5)+.4*np.sin(4*np.pi*f*tt)*np.exp(-tt*8)+.12*np.sin(6*np.pi*f*tt)*np.exp(-tt*14))*np.clip(tt/.004,0,1)
bt=L/12
for i in range(int((D-3)/bt)):
    s=i*bt; k=int(s//L)%4; ns=CH[k][1]; 
    if s<5.2 and i%3: continue
    if [1,0,0,1,0,1,0,0,1,0,1,0][i%12]==0: continue
    g=.035+.02*np.clip((s-33)/8,0,1); q=ns[(i*5+i//12)%4]+12*(1+(i%5==0)); x=pl(q); p=.6*np.sin(i*1.7); add(mix,s,x,g*.6,p); add(wet,s,x,g,-p)
# yumshoq puls (joylar paytida)
def kick():
    tt=np.arange(int(.5*SR))/SR; return np.sin(2*np.pi*(44*tt+ 26*(1-np.exp(-tt*28))/28))*np.exp(-tt*8.5)
for s in np.arange(13.9,43.6,L/4): add(mix,s,kick(),.16)
# uchish shamollari: (boshi, cho'qqisi, oxiri)
for a,p,b,g in((4.6,6.6,8.8,.11),(11.0,12.7,14.4,.13),(21.2,22.9,24.8,.10),(31.5,33.2,35.2,.11),(43.4,45.0,47.0,.09)):
    m=int((b-a)*SR); tt=a+np.arange(m)/SR; e=np.where(tt<p,(tt-a)/(p-a),(b-tt)/(b-p))**2
    nz=rng.normal(0,1,m); x=(bp(nz,180,700)*1.2+bp(nz,700,2600)*.5*e)*e; pan=np.linspace(-.5,.5,m)
    i=int(a*SR); mix[i:i+m,0]+=x*g*np.sqrt((1-pan)/2); mix[i:i+m,1]+=x*g*np.sqrt((1+pan)/2); wet[i:i+m]+=(x*g*.4)[:,None]
def boom():
    tt=np.arange(int(2.6*SR))/SR; return np.sin(2*np.pi*(36*tt+30*(1-np.exp(-tt*9))/9))*np.exp(-tt*1.9)*np.clip(tt/.006,0,1)
for s,g in((0.02,.20),(4.3,.24),(13.9,.17),(24.6,.17),(35.0,.19),(40.8,.30)): add(mix,s,boom(),g); add(wet,s,boom(),g*.25)
# yil tiklari
def tick(f):
    tt=np.arange(int(.09*SR))/SR; return np.sin(2*np.pi*f*tt)*np.exp(-tt*70)
for a,b in((1.5,4.3),(14.6,18.9),(24.9,29.2),(35.2,40.7)):
    for i in range(9): s=a+(b-a)*(i+.5)/9; add(mix,s,tick(1500+70*i),.05,.1); add(wet,s,tick(1500+70*i),.05)
# natija: ikki notali yumshoq qo'ng'iroq
def bell(q): 
    tt=np.arange(int(2.6*SR))/SR; f=hz(q); return (np.sin(2*np.pi*f*tt)+.5*np.sin(2*np.pi*2.01*f*tt)*np.exp(-tt*3)+.2*np.sin(2*np.pi*3.9*f*tt)*np.exp(-tt*7))*np.exp(-tt*2)*np.clip(tt/.003,0,1)
for s,g in((19.05,.05),(29.35,.05),(40.85,.075)):
    for j,q in enumerate((77,81,84)): add(mix,s+.09*j,bell(q),g*.6,(-.4,0,.4)[j]); add(wet,s+.09*j,bell(q),g)
for s,q in((46.1,77),(46.7,79),(47.3,84)): add(mix,s,bell(q),.035); add(wet,s,bell(q),.05)
ir=rng.normal(0,1,(int(2.8*SR),2))*np.exp(-np.arange(int(2.8*SR))/SR*2.1)[:,None]
for c in(0,1): y=fftconvolve(wet[:,c],lp(ir[:,c],4200))[:n]; mix[:,c]+=y*.022
mix*= (np.clip(t/.05,0,1)*np.clip((D-t)/1.3,0,1))[:,None]
for c in(0,1): mix[:,c]=sosfilt(butter(2,28/(SR/2),'high',output='sos'),mix[:,c])
mix=np.tanh(mix*1.5)/1.5; print('peak',np.abs(mix).max()); mix*=.62/np.abs(mix).max()
wf.write('snd.wav',SR,mix.astype(np.float32))
