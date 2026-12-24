import json,sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
S=json.load(open('script.json')); M='/tmp/tts/m/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
sr=24000; out=[]; t=0.0; lines=[]
def trim(a,th=0.012):
    i=np.where(np.abs(a)>th)[0]; return a[max(0,i[0]-int(.02*sr)):i[-1]+int(.05*sr)]
for l in S['lines']:
    a,_=k.create(l['t'],voice=S['voice'],speed=S['speed'],lang='en-us'); a=trim(a); a=a/np.abs(a).max()*.85
    lines.append(dict(id=l['id'],t=l['t'],s=round(t,3),e=round(t+len(a)/sr,3)))
    g=np.zeros(int(l['gap']*sr)); out+= [a,g]; t+=(len(a)+len(g))/sr
A=np.concatenate(out).astype('float32'); sf.write('audio/voice.wav',A,sr)
w=WhisperModel('small.en',compute_type='int8')
from scipy.signal import resample_poly
segs,_=w.transcribe(resample_poly(A,2,3).astype('float32'),word_timestamps=True,beam_size=5)
W=[dict(w=x.word.strip(),s=round(float(x.start),3),e=round(float(x.end),3)) for s in segs for x in s.words]
json.dump(dict(dur=round(t,3),lines=lines,words=W),open('timing.json','w'),indent=0)
print(t); print(' '.join(x['w'] for x in W))
for l in lines: print(l['s'],l['e'],l['id'])
