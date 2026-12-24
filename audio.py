# Musik dan efek suara, semuanya disintesis (tanpa sampel pihak lain). Waktu mengikuti shots.js.
import numpy as np,json,re,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;TM=json.load(open('timing.json'));D=TM['dur'];N=int(D*sr);rng=np.random.default_rng(7)
at=[float(x) for x in re.findall(r'^\{at:([\d.]+)',open('src/shots.js').read(),re.M)]+[D]
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
def lp(x,f):return sosfilt(butter(2,f,fs=sr,output='sos'),x)
def env(pts):t,v=zip(*pts);return np.interp(np.arange(N)/sr,t,v)
def add(b,s,t,g=1):
    i=int(t*sr)
    if i>=N:return
    s=s[:N-i];b[i:i+len(s)]+=s*g
fx=np.zeros(N);mu=np.zeros(N)
# api: gemuruh + gemeretak; volume per shot
lv=[.75,.6,0,0,.6,.45,.75,.45,.45,.5,.4,.35,.45,.55,.5,.6,.5,.5,1.1,1.25,.45,0,.03,.35,.8,.7,.35,.7]
pts=[]
for i,l in enumerate(lv):pts+=[(at[i]+(.0 if i==0 else .06),l),(at[i+1]-.06,l)]
n=rng.standard_normal(N);roar=lp(n,170)*3.2+bp(n,170,900)*.55;roar*=.8+.35*np.interp(np.arange(N),np.arange(0,N,sr//7),rng.random(len(range(0,N,sr//7))))
E=env(pts);fx+=roar*E*.17
for _ in range(1500):
    t=rng.random()*D;e=E[int(t*sr)]
    if rng.random()<e:
        L=int(sr*rng.uniform(.002,.012));add(fx,bp(rng.standard_normal(L+400)*np.exp(-np.arange(L+400)/(L/3)),900,7000),t,.22*rng.random()*e)
def whoosh(d,lo,hi,pk=.5):
    m=int(d*sr);x=np.arange(m)/m;return bp(rng.standard_normal(m),lo,hi)*np.where(x<pk,(x/pk)**2,((1-x)/(1-pk))**1.5)
def boom(f=48,d=1.1):
    t=np.arange(int(d*sr))/sr;return np.sin(2*np.pi*(f*t+18*(1-np.exp(-t*14))/14*2))*np.exp(-t*4)
def step(soft=1):
    m=int(.09*sr);x=np.arange(m)/sr;return (bp(rng.standard_normal(m),250,3200)*np.exp(-x*55)*.5+np.sin(2*np.pi*85*x)*np.exp(-x*60)*.6)*soft
def strike():
    m=int(.42*sr);x=np.arange(m)/sr;return bp(rng.standard_normal(m),1800,9000)*(np.exp(-((x-.05)/.035)**2)+.5*np.exp(-np.maximum(0,x-.1)*9)*(x>.1))
def clunk():
    x=np.arange(int(.25*sr))/sr;return sum(np.sin(2*np.pi*f*x)*np.exp(-x*k) for f,k in[(410,30),(1130,38),(1870,50)])*.3+step()[:1].sum()
walk=lambda i,c,g:[add(fx,step(.6+.6*rng.random()),t+rng.uniform(-.03,.03),g) for t in np.arange(at[i],at[i+1],c)]
for i in(2,3):walk(i,.20,.16)
for i in(5,7,8,10,15,27):walk(i,.105,.20)
walk(16,.42,.35);add(fx,step(),.05,.6);add(fx,step(),.25,.8)
add(fx,strike(),.22,.55);add(fx,whoosh(1.1,120,1600,.25),1.0,.85);add(fx,strike(),at[11]+1.28,.75);add(fx,whoosh(1.4,120,1500,.3),at[12]+.55,.8)
add(fx,whoosh(1.3,90,1400,.4),at[4]+.05,1.1);add(fx,boom(),at[4]+.35,.6)
for t in(.95+.55,1.1+.6,1.35+.6,1.7+.5):add(fx,clunk(),at[7]+t,.35)
add(fx,boom(40,1.6),at[18]+.05,.85);add(fx,whoosh(2.1,70,1100,.55),at[18]+.2,1.0);add(fx,whoosh(1.9,200,2600,.5),at[19],1.2)
add(fx,whoosh(1.0,100,1300,.5),at[24]+.6,.8);add(fx,whoosh(.9,900,6000,.15),at[26]+1.35,.3)
for i in(5,9,13,20,23,24,27):add(fx,whoosh(.32,400,4000,.6),at[i]-.16,.30)
wind=bp(rng.standard_normal(N),180,700);fx+=wind*env([(0,0),(at[2],.0),(at[2]+.2,.10),(at[4],.05),(at[4]+.3,0),(at[21],0),(at[21]+.3,.16),(at[23]-.1,.13),(at[23]+.2,0),(D,0)])
# musik: D minor, denyut 112 bpm, mengecil saat salib, utuh lagi di akhir supaya menyambung
b=60/112;f0=lambda m:440*2**((m-69)/12)
def pluck(m,d=.32,br=1):
    t=np.arange(int(d*sr))/sr;f=f0(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+3*k))/k**1.3*(br if k>1 else 1) for k in range(1,7))
def pad(ms,d):
    m=int(d*sr);t=np.arange(m)/sr;s=sum(np.sin(2*np.pi*f0(x)*q*t+p)/(k+1) for x in ms for k,(q,p) in enumerate([(1,0),(1.004,1),(2.003,2),(3.0,1)]));a=np.minimum(1,np.minimum(t/.25,(d-t)/.25));return lp(s*a,1500)
CH=[[38,50,53,57],[34,46,50,53],[36,48,52,55],[33,45,49,52]];bar=4*b
lvl=env([(0,.9),(at[2]-.05,.9),(at[2]+.1,.45),(at[4]-.05,.45),(at[4]+.1,.95),(at[10],1),(at[11],.55),(at[13],.8),(at[16],.6),(at[17]+1,.45),(at[18],1.15),(at[20],.9),(at[21]-.1,.7),(at[21]+.05,.0),(at[22],.0),(at[22]+.8,.35),(at[23],.6),(at[24],.9),(at[26],.8),(at[27],1),(D,.9)])
k=0;t=0.
while t<D:
    c=CH[k%4];add(mu,pad(c,min(bar,D-t)),t,.055)
    for j in range(16):
        tt=t+j*b/4
        if tt<D:add(mu,pluck(c[0]+12*(j%4==2)+(7 if j%8==6 else 0),.26),tt,.17 if j%4==0 else .10)
    for j in range(4):
        if t+j*b<D:add(mu,boom(50,.4),t+j*b,.28 if j%2==0 else .16)
    for j,m in enumerate([c[1]+12,c[3]+12,c[2]+12,c[3]+12]):add(mu,pluck(m,.5,.5),t+j*b+b/2,.05)
    t+=bar;k+=1
mu*=lvl;add(mu,pad([50,57,62],at[23]-at[21]),at[21],.10);add(mu,pluck(74,1.6,.3),at[21]+.05,.13);add(mu,pluck(69,1.6,.3),at[21]+.95,.11)
v,_=sf.read('audio/voice.wav');v=resample_poly(v,2,1)[:N];v=np.pad(v,(0,N-len(v)));v=sosfilt(butter(2,75,'high',fs=sr,output='sos'),v);v=np.tanh(v*1.5)/np.tanh(1.5)*.92
e=np.sqrt(np.maximum(lp(v*v,6),0));duck=1/(1+4.2*np.clip(e*3,0,1))
mix=v*.95+(fx*.62+mu*.62)*(.35+.65*duck);mix=np.tanh(mix*1.05)
f=int(.006*sr);mix[:f]*=np.linspace(0,1,f);mix[-f:]*=np.linspace(1,0,f);mix*=.95/np.abs(mix).max()
sf.write('audio/mix.wav',np.stack([mix,mix],1).astype('float32'),sr);bed=(fx*.62+mu*.62)*(.35+.65*duck);m=e>.08;print('suara/latar dB',20*np.log10(np.sqrt((v[m]**2).mean())/np.sqrt((bed[m]**2).mean())))
