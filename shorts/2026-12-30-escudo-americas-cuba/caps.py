"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.03, 4.85, "*Trump y los países del *Escudo_de_las_Américas han firmado una *declaración conjunta sobre *Cuba."),
 (5.43, 7.64, "La firmaron *anoche en *Mar-a-Lago, en *Florida,"),
 (7.98, 10.85, "un día después de los *ataques de *Estados_Unidos sobre *La_Habana."),
 (11.52, 14.09, "Trump se sentó entre *Javier_Milei y *Nayib_Bukele."),
 (14.62, 18.97, "También estaban los presidentes de *Bolivia, *Guyana, *Panamá y *República_Dominicana,"),
 (19.28, 21.23, "y la primera ministra de *Trinidad_y_Tobago."),
 (21.92, 27.09, "El texto *reconoce la preocupación de *Washington por el *supuesto desarrollo de *drones y *misiles en Cuba,"),
 (27.44, 32.60, "y pide al *régimen_cubano que no aumente la *violencia contra su pueblo ni contra los países del *Escudo."),
 (33.26, 34.38, "Trump fue *más_allá:"),
 (34.96, 37.80, "«Estados Unidos *nunca_pedirá_permiso para *defenderse»."),
 (38.62, 41.86, "*Cuba responde que su ejército está en *plena_alerta de *combate."),
 (42.63, 43.98, "Y aquí va el *tratado_cero."),
 (44.51, 46.57, "*Octubre de *1962=mil_novecientos_sesenta_y_dos,"),
 (46.83, 48.16, "la *crisis_de_los_misiles."),
 (48.61, 51.48, "*Kennedy pide apoyo a la *Organización_de_Estados_Americanos."),
 (51.84, 55.89, "El *23_de_octubre=veintitrés_de_octubre, la *OEA respalda la *cuarentena_naval contra Cuba."),
 (56.34, 58.21, "Votan *todos a favor menos *Uruguay,"),
 (58.46, 61.13, "que se *abstiene porque aún no tiene *instrucciones de su gobierno."),
 (61.80, 65.43, "*64_años=sesenta_y_cuatro_años después, los *misiles de *Cuba vuelven al centro,"),
 (65.84, 69.10, "y varios países del continente vuelven a *firmar con *Washington."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 69.4
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
