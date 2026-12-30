"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.0, 5.68, "*Trump y los países del *Escudo_de_las_Américas han firmado una *declaración conjunta sobre *Cuba."),
 (5.72, 7.12, "Fue *anoche en *Mar-a-Lago,"),
 (7.2, 10.0, "con Trump sentado entre *Milei y *Bukele."),
 (10.04, 13.92, "El texto apunta al *supuesto desarrollo de *drones y *misiles en Cuba,"),
 (14.0, 16.48, "y pide al régimen que no escale la *violencia."),
 (17.04, 20.8, "Trump: «Estados Unidos *nunca_pedirá_permiso para *defenderse»."),
 (21.36, 24.32, "*Cuba responde en *plena_alerta de *combate."),
 (24.8, 26.08, "El *tratado_cero:"),
 (26.16, 28.96, "*Octubre de *1962=mil_novecientos_sesenta_y_dos."),
 (29.04, 30.72, "En plena *crisis_de_los_misiles,"),
 (30.8, 33.52, "la *OEA respalda la *cuarentena_naval de *Kennedy."),
 (33.76, 36.4, "Votan *todos a favor menos *Uruguay."),
 (36.44, 38.08, "*64_años=sesenta_y_cuatro_años después,"),
 (38.12, 41.28, "el continente vuelve a *firmar con *Washington sobre *Cuba."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 41.5
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
