"""Detecta fotogramas con zonas quemadas (brillos blancos excesivos) fuera de la banda de subtítulos y rótulos.
Uso: python3 revisar_quemados.py carpeta_de_fotogramas [umbral_pct=1.5]
Mira la franja del 42 % al 95 % de la altura y avisa si más del umbral de píxeles supera 248 de luminancia."""
import sys, glob
from PIL import Image
d = sys.argv[1]; lim = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
mal = []
for f in sorted(glob.glob(d + '/*.jpg')):
    im = Image.open(f).convert('L'); w, h = im.size
    zona = im.crop((0, int(h * 0.42), w, int(h * 0.95))).resize((216, 205))
    px = zona.tobytes(); pct = 100 * sum(1 for p in px if p >= 248) / len(px)
    if pct > lim: mal.append((f, round(pct, 1)))
for f, p in mal: print(f'QUEMADO {p}%  {f}')
print(f'{len(mal)} fotogramas con brillos excesivos' if mal else 'OK: sin zonas quemadas')
