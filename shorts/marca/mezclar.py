"""Mezcla voz + ambiente (ruido marrón) + SFX.  Uso: python3 mezclar.py voz.mp3 sfx.json DURACION salida.wav
sfx.json = [["swish", 2.2, 0.5], ["pop", 6.75, 0.6], ...]  (nombre en marca/sfx, segundo, volumen)"""
import json, subprocess, sys
from pathlib import Path
voz, ev, dur, out = sys.argv[1], json.load(open(sys.argv[2])), float(sys.argv[3]), sys.argv[4]
sfx = Path(__file__).parent / 'sfx'
inp = ['-i', voz, '-f', 'lavfi', '-t', str(dur), '-i', 'anoisesrc=color=brown:amplitude=0.6:seed=7']
fil = ['[1:a]lowpass=f=320,volume=0.05[amb]']; labels = ['[0:a]', '[amb]']
for i, (n, t, v) in enumerate(ev):
    inp += ['-i', str(sfx / f'{n}.wav')]; k = i + 2
    fil.append(f'[{k}:a]volume={v},adelay={int(t*1000)}|{int(t*1000)}[s{i}]'); labels.append(f'[s{i}]')
fil.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={dur},atrim=0:{dur},alimiter=limit=0.95[out]')
subprocess.run(['ffmpeg', '-y', '-v', 'error'] + inp + ['-filter_complex', ';'.join(fil), '-map', '[out]', '-ar', '48000', '-ac', '2', out], check=True)
