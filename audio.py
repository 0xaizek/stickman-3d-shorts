# Musik komedi kantor dan efek suara, semuanya disintesis (tanpa sampel pihak lain). Waktu mengikuti shots.js.
import numpy as np,json,re,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
sr=48000;TM=json.load(open('timing.json'));D=TM['dur'];N=int(D*sr);rng=np.random.default_rng(7);LS={l['id']:l for l in TM['lines']}
at=[max(0,LS[a]['s']+float(b)) for a,b in re.findall(r"^\{at:\['(\w+)',(-?[\d.]+)\]",open('src/shots.js').read(),re.M)];A=lambda n:at[n-1]  # nomor shot mulai 1
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
def lp(x,f):return sosfilt(butter(2,f,fs=sr,output='sos'),x)
def env(p):t,v=zip(*p);return np.interp(np.arange(N)/sr,t,v)
def add(b,s,t,g=1):
    i=int(max(0,t)*sr)
    if i<N:s=s[:N-i];b[i:i+len(s)]+=s*g
T=lambda d:np.arange(int(d*sr))/sr
nz=lambda d:rng.standard_normal(int(d*sr))
def whoosh(d,lo,hi,pk=.5):
    x=np.arange(int(d*sr))/int(d*sr);return bp(nz(d),lo,hi)*np.where(x<pk,(x/pk)**2,((1-x)/(1-pk))**1.5)
def boom(f=48,d=1.0):t=T(d);return np.sin(2*np.pi*(f*t+2.6*(1-np.exp(-t*14))))*np.exp(-t*4.5)
def thud():t=T(.5);return boom(52,.5)+bp(nz(.5),150,1800)*np.exp(-t*26)*.7
def popp(f=520):t=T(.12);return np.sin(2*np.pi*(f*t+f*2.2*t*t*4))*np.exp(-t*34)*np.minimum(1,t/.003)
def paper(d=.28):x=T(d);return bp(nz(d),1800,9000)*np.sin(np.pi*x/d)**1.5*(.55+.45*np.sin(2*np.pi*23*x+2))
def pen(d):x=T(d);return bp(nz(d),2500,8000)*(.5+.5*np.sin(2*np.pi*6.4*x))**2*.6
def bell(f=1320,d=1.2):t=T(d);return sum(np.sin(2*np.pi*f*q*t)*np.exp(-t*k)*a for q,k,a in[(1,4,1),(2.76,7,.4),(5.4,12,.2)])
def spit():t=T(.5);return bp(nz(.5),500,6000)*np.where(t<.02,t/.02,np.exp(-(t-.02)*11))+.25*np.sin(2*np.pi*(260*t-180*t*t))*np.exp(-t*12)
def chain(d):
    s=np.zeros(int(d*sr))
    for t in np.arange(0,d-.08,.045):
        x=T(.07);f=rng.uniform(2200,4200);c=np.sin(2*np.pi*f*x)*np.exp(-x*70)*rng.uniform(.4,1);i=int(t*sr);s[i:i+len(c)]+=c
    return s
def cricket():
    s=np.zeros(int(1.3*sr))
    for t in(.0,.62):
        for k in range(4):x=T(.045);i=int((t+k*.07)*sr);s[i:i+len(x)]+=np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/.045)
    return s
fx=np.zeros(N);mu=np.zeros(N)
add(fx,paper(.3),0,.5);add(fx,spit(),A(2)+.40,.9)
for k in range(9):add(fx,popp(900+300*rng.random()),A(2)+.62+.05*k+.03*rng.random(),.10)
add(fx,paper(.3),A(5),.45);add(fx,paper(.3),A(5)+.27,.45);add(fx,popp(660),A(5)+1.0,.4)
add(fx,pen(.7),A(8),.35);add(fx,paper(.25),A(9)+.05,.5);add(fx,paper(.4),A(10)+.1,.35);add(fx,pen(2.0),A(11)+.05,.30)
add(fx,paper(.45),A(12),.55);add(fx,popp(440),A(12)+1.15,.55)
for t in np.arange(A(12)+.2,A(13)-.1,.36):add(fx,popp(1500),t,.10)
add(fx,popp(500),A(13)+.5,.4);add(fx,popp(620),A(13)+.9,.4);add(fx,thud(),A(15)+.45,.45)
add(fx,whoosh(.55,120,1500,.9),A(16),.6);add(fx,thud(),A(16)+.55,1.1);add(fx,boom(38,1.6),A(16)+.55,.9);add(fx,popp(400),A(17)+.05,.4)
add(fx,chain(.5),A(18),.30);add(fx,thud(),A(18)+.5,.95);add(fx,bell(330,1.2),A(18)+.5,.22);add(fx,chain(1.2),A(19)+.3,.26)
add(fx,cricket(),A(20)+.25,.13);add(fx,popp(560),A(21)+.05,.35);add(fx,popp(560),A(22)+.05,.35)
for k in range(5):add(fx,popp(480+90*k),A(22)+.05+k*.1,.18)
add(fx,bell(1180,.8),A(22)+1.33,.22);add(fx,popp(700),A(23)+.05,.3);add(fx,pen(.9),A(24)+.1,.25)
add(fx,paper(.4),A(26)-.1,.6);add(fx,paper(.4),A(27)-.1,.6);add(fx,bell(1568,1.4),A(27)+.25,.30);add(fx,pen(2.6),A(28)+.1,.22)
add(fx,whoosh(.9,300,2600,.8),A(29)+.5,.35);add(fx,bell(1760,1.4),A(29)+1.36,.34);add(fx,paper(.3),A(31)+.6,.35);add(fx,paper(.35),D-.42,.5)
add(fx,popp(600),A(30)+1.35,.4)
for n in range(2,33):add(fx,whoosh(.22,500,4200,.6),A(n)-.12,.13)
# musik: C mayor, 108 bpm, pizzicato + bas + klik; tipis di ruang pikiran, penuh di akhir supaya menyambung
b=60/108;f0=lambda m:440*2**((m-69)/12)
def piz(m,d=.30):t=T(d);f=f0(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(10+5*k))/k**1.4 for k in range(1,6))*np.minimum(1,t/.002)
def mar(m,d=.45):t=T(d);f=f0(m);return np.sin(2*np.pi*f*t)*np.exp(-t*9)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*28)
def hat():return bp(nz(.05),6000,14000)*np.exp(-T(.05)*90)
def snap():return bp(nz(.09),1200,5200)*np.exp(-T(.09)*48)
CH=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])];MEL=[[76,None,79,76,None,74,72,None],[72,None,76,72,None,71,69,None],[69,72,None,77,None,76,74,None],[74,None,71,74,None,79,None,None]]
def level(t):return .5 if (A(13)<=t<A(17) or A(18)<=t<A(20)) else (.25 if A(12)<=t<A(13) or A(20)<=t<A(21) else 1)
t=0;k=0
while t<D:
    r,c=CH[k%4]
    for j in range(8):
        tt=t+j*b/2+(b*.08 if j%2 else 0);g=level(tt)
        if tt>=D:break
        if j in(0,3,4,6):add(mu,piz(r-12+(7 if j==6 else 0),.4)+.5*piz(r,.4),tt,.30*max(g,.4))
        if j%2:
            for m in c:add(mu,piz(m,.2),tt,.075*g)
            add(mu,snap() if j in(3,7) else hat(),tt,.10*g)
        else:add(mu,hat(),tt,.05*g)
        m=MEL[k%4][j]
        if m and g==1:add(mu,mar(m),tt,.10)
    t+=4*b;k+=1
for s,e in((13,17),(18,20)):  # nada gantung lembut di ruang pikiran
    d=A(e)-A(s);x=T(d);add(mu,lp(sum(np.sin(2*np.pi*f0(m)*x+m)*(1+.3*np.sin(2*np.pi*.8*x)) for m in(57,60,64,71)),1200)*np.minimum(1,np.minimum(x/.3,(d-x)/.3)),A(s),.035)
v,_=sf.read('audio/voice.wav');v=resample_poly(v,160,147)[:N];v=np.pad(v,(0,N-len(v)));v=sosfilt(butter(2,75,'high',fs=sr,output='sos'),v);v=v/np.abs(v).max()*.9;v=np.tanh(v*1.6)/np.tanh(1.6)*.92
e=np.sqrt(np.maximum(lp(v*v,6),0));duck=1/(1+4.2*np.clip(e*3,0,1));bed=(fx*.55+mu*.62)*(.35+.65*duck)
mix=np.tanh((v*.95+bed)*1.05);f=int(.006*sr);mix[:f]*=np.linspace(0,1,f);mix[-f:]*=np.linspace(1,0,f);mix*=.95/np.abs(mix).max()
sf.write('audio/mix.wav',np.stack([mix,mix],1).astype('float32'),sr);m=e>.08;print('suara/latar dB',20*np.log10(np.sqrt((v[m]**2).mean())/np.sqrt((bed[m]**2).mean())),'shot',len(at),'terpanjang',max(np.diff(at+[D])),'terpendek',min(np.diff(at+[D])))
