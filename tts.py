# Narasi dari script.json (Supertonic 3, jalan di CPU) + waktu kata (Whisper) -> audio/voice.wav, timing.json
import json,os,numpy as np,soundfile as sf
from supertonic import TTS
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
S=json.load(open('script.json'));LG=S.get('lang','id');k=TTS(auto_download=True);sr=44100
st={n:k.get_voice_style(voice_name=v) for n,v in S['voices'].items()}
def trim(a,th=0.012):
    i=np.where(np.abs(a)>th)[0]; return a[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)]
os.makedirs('audio',exist_ok=True);out=[];t=0.0;lines=[]
for l in S['lines']:
    v=l.get('v','N');np.random.seed(l.get('seed',3))
    a,_=k.synthesize(l.get('say',l['t']),voice_style=st[v],lang=LG,total_steps=12,speed=l.get('speed',S['speed']),silence_duration=.12)
    a=trim(np.asarray(a,dtype='float32').reshape(-1));a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.16;a=np.tanh(a*1.1)/1.1
    lines.append(dict(id=l['id'],v=v,t=l['t'],s=round(t,3),e=round(t+len(a)/sr,3)))
    g=np.zeros(int(l['gap']*sr),dtype='float32');out+=[a,g];t+=(len(a)+len(g))/sr
A=np.concatenate(out).astype('float32');sf.write('audio/voice.wav',A,sr)
w=WhisperModel('small',compute_type='int8');W=[]
for l in lines:  # per kalimat, supaya waktu kata tidak bergeser
    x=A[int(l['s']*sr):int(l['e']*sr)];x=np.pad(x,(sr//5,sr//5));segs,_=w.transcribe(resample_poly(x,160,441).astype('float32'),language=LG,word_timestamps=True,beam_size=3)
    ws=[dict(w=y.word.strip(),s=round(float(y.start)-.2+l['s'],3),e=round(float(y.end)-.2+l['s'],3)) for s in segs for y in s.words];W+=ws
    print(l['s'],l['e'],l['id'],'|',' '.join(y['w'] for y in ws))
json.dump(dict(dur=round(t,3),lines=lines,words=W),open('timing.json','w'),indent=0,ensure_ascii=False);print('durasi',t)
