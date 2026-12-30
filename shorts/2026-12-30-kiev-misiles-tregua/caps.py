"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.03, 4.91, "*Rusia ha lanzado *misiles_balísticos contra *Kiev horas antes de la *tregua de *Año_Nuevo."),
 (5.63, 10.42, "Poco después de la *medianoche sonaron las *sirenas y se oyeron al menos *cuatro_explosiones."),
 (11.05, 12.59, "El alcalde, *Vitali_Klitschko,"),
 (12.99, 16.30, "dice que hubo *impactos en *dos_puntos de la orilla este del *Dniéper;"),
 (16.84, 19.08, "uno, en un *edificio de *servicios_sociales."),
 (19.92, 21.79, "*Zelenski llevaba días *avisando:"),
 (22.24, 26.26, "Rusia tenía unos *70_misiles=setenta_misiles listos para *atacar antes de la tregua."),
 (27.19, 29.41, "La tregua la ha negociado *Estados_Unidos:"),
 (29.78, 34.63, "*48_horas=cuarenta_y_ocho_horas sin combates desde esta noche a las *22:01=diez_y_un_minuto, hora de España."),
 (35.27, 36.73, "Es la *segunda de *tres."),
 (37.34, 38.57, "La primera, en *Navidad,"),
 (38.94, 42.28, "acabó con *acusaciones_mutuas de *cientos de *violaciones en el frente."),
 (42.86, 44.74, "La tercera será el *7_de_enero=siete_de_enero,"),
 (45.00, 46.04, "la *Navidad_ortodoxa."),
 (46.73, 49.98, "Y no es la *primera_vez que una tregua llega precedida de *bombas."),
 (50.54, 56.15, "En febrero de *2015=dos_mil_quince, los acuerdos de *Minsk_II=Minsk_dos fijaron un *alto_el_fuego para el *15_de_febrero=quince_de_febrero."),
 (56.79, 59.45, "Los dos días anteriores hubo *combates_feroces,"),
 (59.85, 61.69, "y después la lucha por *Debáltseve siguió"),
 (61.95, 64.88, "hasta que el ejército ucraniano se *retiró de la ciudad."),
 (65.59, 67.90, "Ese es el *tratado_cero de esta tregua."),
]

groups = []
for s, e, text in SEG:
    toks = []
    for raw in text.split():
        k = raw.startswith('*')
        raw = raw.lstrip('*')
        if '=' in raw:
            d, sp = raw.split('=', 1)
            # keep trailing punctuation of the spoken part on the display
            tail = ''
            while sp and sp[-1] in '.,…?':
                tail = sp[-1] + tail; sp = sp[:-1]
            d = d + tail
            w = len(sp.replace('_', ' ')) + 1
        else:
            d = raw; w = len(raw) + 1
        toks.append([d, w, k])
    tot = sum(t[1] for t in toks)
    # small lead-in so the first word lights on the onset
    t = s; words = []
    for d, w, k in toks:
        words.append({"d": d.replace("_", " "), "s": round(t, 3), "k": k})
        t += (e - s) * w / tot
    # group in chunks of <= 3 words, breaking after punctuation
    chunk = []
    for i, wd in enumerate(words):
        chunk.append(wd)
        if len(chunk) == 3 or wd["d"][-1] in ',.…?:' or i == len(words) - 1:
            groups.append(chunk); chunk = []

out = []
for i, g in enumerate(groups):
    st = g[0]["s"]
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 68.2
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
