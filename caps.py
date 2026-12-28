# Menempelkan waktu kata (whisper) ke teks naskah asli, lalu memotong caption 1-2 kata.
import json,difflib,re
T=json.load(open('timing.json')); S=[(w,l) for l in T['lines'] for w in l['t'].split()]
n=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
a=[n(w) for w,_ in S]; b=[n(x['w']) for x in T['words']]
tm=[None]*len(a)
for m in difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks():
    for k in range(m.size): tm[m.a+k]=(T['words'][m.b+k]['s'],T['words'][m.b+k]['e'])
for i,(w,l) in enumerate(S):
    if tm[i] and not(l['s']-.15<=tm[i][0]<=l['e']+.1): tm[i]=None
i=0
while i<len(S):
    if tm[i] is None:
        j=i
        while j<len(S) and tm[j] is None and S[j][1] is S[i][1]: j+=1
        l=S[i][1]; s=tm[i-1][1] if i and S[i-1][1] is l else l['s']; e=tm[j][0] if j<len(S) and S[j][1] is l else l['e']
        for k in range(i,j): tm[k]=(s+(e-s)*(k-i)/(j-i),s+(e-s)*(k-i+1)/(j-i))
        i=j
    else: i+=1
CF=json.load(open('script.json'));HOT=set(CF.get('hot',[]))
JOIN={'a','an','the','to','of','in','it','on','his','he','so','and','at','was','had','for','as','by','i','if',
 'di','ke','ada','ini','itu','yang','dia','dan','dari','bu','lalu','cuma','dua','tapi','jadi','tetap','sang','ibu','saja','satu','lima','enam','tujuh','sampai','dulu','sekitar','mau','kita','koma','ratus','saya','posisi','hrd','juga','pasti'}
caps=[];cur=None
for i,(w,l) in enumerate(S):
    s=max(tm[i][0],l['s']); c=re.sub(r'[,.?]$','',w)
    if cur and cur['l'] is l and n(cur['ws'][-1]) in('ratus','koma'): cur['w']+=' '+c;cur['ws'].append(c);cur['raw']=w  # angka tidak dipotong
    elif cur and cur['l'] is l and len(cur['ws'])<2 and n(cur['ws'][-1]) in JOIN and len(cur['w'])+len(c)<14 and not re.search(r'[,.!?]$',cur['raw']): cur['w']+=' '+c;cur['ws'].append(c);cur['raw']=w
    else: cur=dict(w=c,ws=[c],raw=w,l=l,s=s);caps.append(cur)
out=[]
for k,c in enumerate(caps):
    e=caps[k+1]['s'] if k+1<len(caps) else T['dur']
    if k+1<len(caps) and caps[k+1]['l'] is not c['l']: e=min(e,c['l']['e']+.18)
    out.append(dict(w=c['w'],s=round(c['s'],3),e=round(e,3),hot=any(n(x) in HOT for x in c['ws'])))
T['caps']=out; json.dump(T,open('timing.json','w'),indent=0,ensure_ascii=False); print(' | '.join(c['w'] for c in out)); print(min(c['e']-c['s'] for c in out))
