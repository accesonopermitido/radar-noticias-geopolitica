import json,subprocess,sys
c=json.load(open('cues.json')); END=c['end']
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
for L in sys.argv[1:]:
    parts=[]
    for i,(st,slot) in enumerate(zip(c['starts'],c['durs'])):
        src=f'dub/{L}{i}.mp3'; d=dur(src); r=d/slot
        tempo = r if r>1 else max(r,0.95)   # acelera si sobra, ralentiza poco si falta
        out=f'dub/{L}{i}_fit.wav'
        subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-af',f'atempo={tempo:.5f},atrim=0:{slot:.4f}','-ar','48000','-ac','2',out],check=True)
        parts.append((out,st)); print(L,i,'tempo',round(tempo,3),'len',round(dur(out),2),'slot',round(slot,2))
    inp=[];fil=[];lab=[]
    for k,(f,st) in enumerate(parts):
        inp+=['-i',f]; ms=int(st*1000); fil.append(f'[{k}:a]adelay={ms}|{ms}[a{k}]'); lab.append(f'[a{k}]')
    fil.append(''.join(lab)+f'amix=inputs={len(lab)}:normalize=0:duration=longest,apad=whole_dur={END},atrim=0:{END}[o]')
    subprocess.run(['ffmpeg','-y','-v','error']+inp+['-filter_complex',';'.join(fil),'-map','[o]','-ar','48000','-ac','2',f'dub/voz_{L}.wav'],check=True)
    subprocess.run(['python3','/home/user/radar-noticias-geopolitica/shorts/marca/mezclar.py',f'dub/voz_{L}.wav','sfx.json',str(END),f'dub/mix_{L}.wav'],check=True)
    o=f'/home/user/tratadocero-reels/2026-12-27-largo-audio-{L}.m4a'
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'dub/mix_{L}.wav','-af',f'loudnorm=I=-14:TP=-1.5:LRA=11,apad=whole_dur={END},atrim=0:{END}','-ar','48000','-c:a','aac','-b:a','192k',o],check=True)
    print(L,'->',o,round(dur(o),3))
