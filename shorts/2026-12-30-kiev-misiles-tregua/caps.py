"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.0, 5.36, "*Rusia ha lanzado *misiles_balísticos contra *Kiev horas antes de la *tregua de *Año_Nuevo."),
 (5.44, 7.36, "Hubo al menos *cuatro_explosiones,"),
 (7.4, 10.64, "y una alcanzó un *edificio de *servicios_sociales."),
 (10.68, 12.16, "*Zelenski avisaba:"),
 (12.24, 15.28, "Rusia tenía unos *70_misiles=setenta_misiles listos."),
 (15.36, 17.6, "La tregua, negociada por *Estados_Unidos,"),
 (17.64, 20.72, "dura *48_horas=cuarenta_y_ocho_horas desde *esta_noche."),
 (20.8, 22.16, "El *tratado_cero:"),
 (22.24, 25.36, "*Minsk_II=Minsk_dos, febrero de *2015=dos_mil_quince."),
 (25.41, 28.24, "Fijó un *alto_el_fuego para el *15_de_febrero=quince_de_febrero."),
 (28.32, 31.2, "Antes hubo dos días de *combates_feroces,"),
 (31.24, 35.36, "y después la lucha por *Debáltseve siguió hasta la *retirada ucraniana."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 35.5
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
