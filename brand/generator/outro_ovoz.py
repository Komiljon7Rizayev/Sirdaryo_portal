import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=44100; D=6.0; N=int(SR*D); t=np.arange(N)/SR
L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(7)
def add(x,start,pan=0.0,g=1.0):
    i=int(start*SR); x=x[:max(0,N-i)]
    l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    L[i:i+len(x)]+=x*g*l*1.414; R[i:i+len(x)]+=x*g*r*1.414
def env(n,a,d,s=0,sl=0):  # attack, decay(exp), sustain level
    tt=np.arange(n)/SR; e=np.minimum(tt/a,1) if a>0 else np.ones(n)
    return e*((1-sl)*np.exp(-tt/d)+sl)
def bp(x,lo,hi,o=2): b,a=signal.butter(o,[lo/(SR/2),hi/(SR/2)],'band'); return signal.lfilter(b,a,x)
# 1) ambient pad (D maj9-ish), slow swell, fade at end
pad=np.zeros(N)
for f,g in [(146.83,1),(220,.8),(277.18,.55),(329.63,.5),(440,.3),(659.25,.12)]:
    for det in (-0.6,0.6):
        pad+=g*np.sin(2*np.pi*(f+det)*t+rng.random()*6)
pad*=np.clip(t/1.2,0,1)*np.clip((D-t)/1.8,0,1)*0.035
pad=bp(pad,90,2500)
L+=pad; R+=pad*0.98
# 2) badge whoosh-in 0-0.7 + soft sub thump at .55
n=int(0.75*SR); nz=rng.standard_normal(n); tt=np.arange(n)/SR
sw=np.zeros(n); win=1024
for k in range(0,n,win):
    fc=300+3500*(k/n)**1.5; sw[k:k+win]=bp(nz[k:k+win],fc*0.6,min(fc*1.6,15000),1)
add(sw*np.sin(np.pi*tt/0.75)**2*0.5,0.0,-0.3)
n=int(0.6*SR); tt=np.arange(n)/SR; f=np.linspace(90,45,n)
add(np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.005,0.18)*0.55,0.55,-0.4)
# 3) text reveal shimmer 0.45-1.4 (rising sparkle notes, left->right)
notes=[1174.66,1318.51,1479.98,1760,1975.53,2349.32]
for k,fr in enumerate(notes):
    n=int(0.7*SR); tt=np.arange(n)/SR
    x=(np.sin(2*np.pi*fr*tt)+0.3*np.sin(2*np.pi*fr*2.01*tt))*env(n,0.004,0.18)
    add(x*0.12,0.48+k*0.15,-0.5+k*0.18)
# 4) satellite flight 1.25-2.25: swoosh panning L->R + faint rising tone
st,dur=1.2,0.92; n=int(dur*SR); tt=np.arange(n)/SR; u=tt/dur
nz=rng.standard_normal(n); fl=np.zeros(n)
for k in range(0,n,win):
    fc=800+2600*np.sin(np.pi*min(k/n,1))**1.2; fl[k:k+win]=bp(nz[k:k+win],fc*0.7,fc*1.4,1)
amp=np.sin(np.pi*np.clip(u*1.05,0,1))**1.5*0.45
tone=np.sin(2*np.pi*np.cumsum(500+700*u**2)/SR)*0.05*np.sin(np.pi*u)
x=fl*amp+tone
i=int(st*SR); pan=-0.7+1.5*u
L[i:i+n]+=x*np.cos((pan+1)*np.pi/4)*1.414; R[i:i+n]+=x*np.sin((pan+1)*np.pi/4)*1.414
# 5) LANDING on the "i" at 2.25: bell ping + click
n=int(2.2*SR); tt=np.arange(n)/SR
bell=sum(g*np.sin(2*np.pi*f*tt)*np.exp(-tt/dk) for f,g,dk in [(1567.98,1,0.9),(3135.96,.35,.45),(4703,.15,.25),(783.99,.4,1.2),(2349.3,.2,.5)])
bell*=np.minimum(tt/0.002,1)*0.42
click=bp(rng.standard_normal(int(0.02*SR)),2000,9000)*np.exp(-np.arange(int(0.02*SR))/SR/0.004)*0.6
add(bell,2.08,0.55); add(click,2.08,0.55)
# 6) Sputnik-style telemetry beeps with signal arcs (2.45, 2.62, 2.79)
for k,s in enumerate([2.32,2.49,2.66]):
    n=int(0.09*SR); tt=np.arange(n)/SR
    b=np.sign(np.sin(2*np.pi*1046.5*tt))*0.5+np.sin(2*np.pi*1046.5*tt)*0.5
    b=bp(b,400,5000)*np.minimum(tt/0.004,1)*np.clip((0.09-tt)/0.01,0,1)*(0.16-0.03*k)
    add(b,s,0.6)
# 7) tagline soft chime 2.0 + reverb tail of everything
n=int(1.6*SR); tt=np.arange(n)/SR
ch=(np.sin(2*np.pi*587.33*tt)+np.sin(2*np.pi*880*tt)*.6+np.sin(2*np.pi*1174.66*tt)*.3)*env(n,0.01,0.6)*0.10
add(ch,1.95,0.0)
# 8) Instagram handle appears ~2.7s: soft two-note pluck
for k,(fr,st_) in enumerate([(880,2.72),(1318.51,2.84),(1174.66,3.07),(1760,3.19),(1318.51,3.42),(1975.53,3.54)]):
    n=int(0.9*SR); tt=np.arange(n)/SR
    pl=(np.sin(2*np.pi*fr*tt)+0.25*np.sin(2*np.pi*fr*3*tt))*np.minimum(tt/0.003,1)*np.exp(-tt/0.22)*0.13
    add(pl,st_,-0.15+0.1*k)
# simple reverb (feedback delays)
def verb(x):
    y=x.copy()
    for dl,g in [(0.031,.35),(0.047,.3),(0.071,.25),(0.113,.2),(0.167,.15),(0.233,.1)]:
        d=int(dl*SR); z=np.zeros_like(x); z[d:]=x[:-d]; y+=z*g
    return bp(y,60,16000)
L=verb(L); R=verb(R)
# fade in/out, normalise
fade=np.clip(t/0.05,0,1)*np.clip((D-t)/0.6,0,1); L*=fade; R*=fade
m=max(np.abs(L).max(),np.abs(R).max()); L*=0.89/m; R*=0.89/m
wavfile.write('outro_sfx_ig.wav',SR,(np.stack([L,R],1)*32767).astype(np.int16))
print('ok')
