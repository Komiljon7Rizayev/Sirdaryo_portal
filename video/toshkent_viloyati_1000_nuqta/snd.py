# yengil, ritmli fon: marimba-pluck, iliq bas, har tur uchun "qum yog'ishi" va yig'ilganda yumshoq nota
import numpy as np, scipy.io.wavfile as wf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000; D=38.2; n=int(SR*D); t=np.arange(n)/SR; rng=np.random.default_rng(11); mix=np.zeros((n,2)); wet=np.zeros((n,2))
TS=[4.9,9.1,12.9,15.9,18.9,21.9,24.9,29.3]; LEAD=[.62]*6+[.95]; SPR=[1.7,1.3,.5,.5,.5,.5,1.4]; G=[1,.85,.42,.4,.45,.36,.8]
hz=lambda m:440*2**((m-69)/12)
def add(b,at,x,g=1,pan=0):
    i=int(at*SR)
    if i>=n: return
    x=x[:n-i]; b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2); b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
bp=lambda x,a,b: sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
def mar(m,T=1.1):
    tt=np.arange(int(T*SR))/SR; f=hz(m); return (np.sin(2*np.pi*f*tt)*np.exp(-tt*5.5)+.28*np.sin(2*np.pi*3.93*f*tt)*np.exp(-tt*17)+.10*np.sin(2*np.pi*9.2*f*tt)*np.exp(-tt*38))*np.clip(tt/.003,0,1)
def bell(m,T=2.8):
    tt=np.arange(int(T*SR))/SR; f=hz(m); return (np.sin(2*np.pi*f*tt)+.4*np.sin(2*np.pi*2.005*f*tt)*np.exp(-tt*2.5)+.16*np.sin(2*np.pi*4.02*f*tt)*np.exp(-tt*7))*np.exp(-tt*1.9)*np.clip(tt/.004,0,1)
# 100 bpm; akkordlar G - Em7 - C - D (har biri 2.4 s)
q=.6; CH=[(43,[59,62,67,71]),(40,[59,62,64,67]),(36,[60,64,67,71]),(38,[57,62,66,69])]; L=4*q
for k in range(int(D/L)+1):
    r,ns=CH[k%4]; T=L+1.2; tt=np.arange(int(T*SR))/SR; e=np.clip(tt/.7,0,1)*np.clip((T-tt)/1.2,0,1)
    for j,m in enumerate(ns):
        for det,pan in((-.06,-.6),(.06,.6)):
            ph=2*np.pi*hz(m+det)*tt+rng.random()*6; x=(np.sin(ph)+.25*np.sin(2*ph)+.08*np.sin(3*ph))*e; add(mix,k*L,x,.014,pan); add(wet,k*L,x,.010,-pan)
    for s_,g_ in((0,1),(2.5*q,.6)):
        T2=1.3; t2=np.arange(int(T2*SR))/SR; b=(np.sin(2*np.pi*hz(r)*t2)+.3*np.sin(4*np.pi*hz(r)*t2))*np.exp(-t2*2.2)*np.clip(t2/.012,0,1)
        if k*L+s_>=2.4: add(mix,k*L+s_,b,.13*g_)
pat=[0,2,1,3,2,0,3,1]
for i in range(int((D-2.2)/(q/2))):
    s=i*q/2; k=int(s//L)%4; ns=CH[k][1]
    if i%8 in(3,6) and s<TS[6]: continue
    if s<1.0 and i%2: continue
    g=.050 if i%2==0 else .034
    x=mar(ns[pat[i%8]]+(12 if i%4==0 else 0)); p=.5*np.sin(i*1.3); add(mix,s,x,g,p); add(wet,s,x,g*.8,-p)
def kick():
    tt=np.arange(int(.4*SR))/SR; return np.sin(2*np.pi*(46*tt+40*(1-np.exp(-tt*34))/34))*np.exp(-tt*10)
def shk():
    tt=np.arange(int(.07*SR))/SR; return bp(rng.normal(0,1,len(tt)),5200,11000)*np.exp(-tt*55)
for i in range(int((TS[7]-TS[0])/q)): s=9*q-.5+i*q; add(mix,round(s/q)*q,kick(),.17)
for i in range(int((TS[7]-TS[0])/(q/2))): s=round(TS[0]/q)*q+i*q/2; add(mix,s,shk(),.035 if i%2 else .018,.3)
# qum yog'ishi: har tur uchun
for k in range(7):
    a=TS[k]+LEAD[k]; b=a+SPR[k]+1.15; m=int((b-a)*SR); tt=np.arange(m)/SR; u=tt/(b-a); e=np.sin(np.pi*np.clip(u,0,1)**.8)**1.4
    gr=np.repeat(rng.random(m//40+1)**5,40)[:m]; nz=rng.normal(0,1,m)
    x=(bp(nz,2300,7200)*(.35+1.3*gr)+.5*bp(nz,500,1500))*e; g=.050*G[k]; w=np.stack([x*np.sqrt(.62-.24*u),x*np.sqrt(.38+.24*u)],1)*g; i=int(a*SR); mix[i:i+m]+=w; wet[i:i+m]+=.35*w
    add(mix,TS[k],bell([79,78,76,74,71,74,83][k]),.040); add(wet,TS[k],bell([79,78,76,74,71,74,83][k]),.045)
    add(mix,b-.05,mar([67,69,71,72,74,76,79][k],1.4),.075); add(wet,b-.05,mar([67,69,71,72,74,76,79][k],1.4),.06)
def swoosh(a,p,b,g):
    m=int((b-a)*SR); tt=a+np.arange(m)/SR; e=np.where(tt<p,(tt-a)/(p-a),(b-tt)/(b-p))**2; nz=rng.normal(0,1,m); x=(bp(nz,250,900)+.6*bp(nz,900,3200)*e)*e*g; i=int(a*SR); mix[i:i+m]+=x[:,None]*.7; wet[i:i+m]+=x[:,None]*.3
swoosh(3.0,3.95,4.9,.10); swoosh(TS[7]-.1,TS[7]+.65,TS[7]+1.5,.09)
for i in range(7): add(mix,TS[7]+1.25+.17*i,mar([67,69,71,74,76,79,83][i],.9),.05,-.4+.13*i)
for j,m_ in enumerate((67,71,74,79,83)): add(mix,TS[7]+4.2+.05*j,bell(m_,3.4),.045,(-.5+.25*j)); add(wet,TS[7]+4.2+.05*j,bell(m_,3.4),.05)
tt=np.arange(int(2.2*SR))/SR; add(mix,TS[7]+4.2,np.sin(2*np.pi*(38*tt+30*(1-np.exp(-tt*9))/9))*np.exp(-tt*2.2)*np.clip(tt/.006,0,1),.24)
ir=rng.normal(0,1,(int(2.0*SR),2))*np.exp(-np.arange(int(2.0*SR))/SR*3)[:,None]; lp=butter(2,5000/(SR/2),output='sos')
for c in(0,1): mix[:,c]+=fftconvolve(wet[:,c],sosfilt(lp,ir[:,c]))[:n]*.020
mix*=(np.clip(t/.03,0,1)*np.clip((D-t)/1.2,0,1))[:,None]
for c in(0,1): mix[:,c]=sosfilt(butter(2,30/(SR/2),'high',output='sos'),mix[:,c])
mix=np.tanh(mix*1.6)/1.6; mix*=.60/np.abs(mix).max(); wf.write('snd.wav',SR,mix.astype(np.float32)); print('ok',mix.shape)
