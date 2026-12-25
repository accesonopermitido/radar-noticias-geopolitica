import json,re,subprocess
c=json.load(open('cues.json')); ST,DU=c['starts'],c['durs']
def sents(t): return [s.strip() for s in re.split(r'(?<=[.!?])\s+',t.replace('\n',' ')) if s.strip()]
def ts(x):
    ms=int(round(x*1000)); return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
def chunks(s,a,b,maxc=84):
    if len(s)<=maxc: return [(s,a,b)]
    w=s.split(); n=-(-len(s)//maxc); size=len(s)/n; out=[];cur=''
    for x in w:
        if cur and len(cur)+len(x)+1>size*1.15: out.append(cur); cur=x
        else: cur=(cur+' '+x).strip()
    out.append(cur); tot=sum(len(o) for o in out); r=[];t=a
    for o in out: d=(b-a)*len(o)/tot; r.append((o,t,t+d)); t+=d
    return r
def silences(f):
    e=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-35dB:d=0.22','-f','null','-'],capture_output=True,text=True).stderr
    s=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',e)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',e)]
    return [(a,b) for a,b in zip(s,en)]
def write(path,items):
    with open(path,'w') as f:
        for i,(t,a,b) in enumerate(items,1): f.write(f'{i}\n{ts(a)} --> {ts(b-0.04)}\n{t}\n\n')
# español: tiempos reales de frase
es=json.load(open('caps_txt.json')); items=[]
for ch,t in enumerate(es):
    ss=[x.strip() for x in re.split(r'(?<=[.!?:])\s+',t.replace('\n',' ')) if x.strip()]; tt=c['sent'][ch]
    if len(ss)!=len(tt): print('es mismatch',ch,len(ss),len(tt))
    for k,s in enumerate(ss):
        a=tt[k] if k<len(tt) else tt[-1]; b=tt[k+1] if k+1<len(tt) else ST[ch]+DU[ch]
        items+=chunks(s,a,b)
write('/home/user/tratadocero-reels/2026-12-27-largo-subs-es.srt',items)
for L in ['en','pt','fr','de','it']:
    txt=[x.strip() for x in open(f'dub_{L}.txt').read().split('===')]; items=[]
    for ch,t in enumerate(txt):
        f=f'dub/{L}{ch}_fit.wav'; sil=silences(f)
        vlen=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
        if sil and sil[-1][1]>=vlen-0.05: vlen=sil[-1][0]
        st0=sil[0][1] if sil and sil[0][0]<0.05 else 0
        ss=sents(t); tot=sum(len(s) for s in ss); bounds=[st0]; acc=0
        mids=[(a+b)/2 for a,b in sil if a>0.05 and b<vlen]
        for s in ss[:-1]:
            acc+=len(s); p=st0+(vlen-st0)*acc/tot
            near=[m for m in mids if abs(m-p)<2.0 and m>bounds[-1]+0.5]
            bounds.append(min(near,key=lambda m:abs(m-p)) if near else p)
        bounds.append(vlen)
        for k,s in enumerate(ss): items+=chunks(s,ST[ch]+bounds[k],ST[ch]+bounds[k+1])
    write(f'/home/user/tratadocero-reels/2026-12-27-largo-subs-{L}.srt',items); print(L,len(items))
