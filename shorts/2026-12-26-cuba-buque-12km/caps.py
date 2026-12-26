"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.05, 4.88, "Un *buque_de_guerra de Estados Unidos ha aparecido a solo *12_kilómetros=doce_kilómetros de la costa de *Cuba."),
 (5.52, 7.82, "Lo grabaron pasajeros de un *crucero en *Nochebuena,"),
 (8.11, 9.81, "y *Reuters ha verificado el vídeo."),
 (10.54, 12.30, "Es el *Hershel_Woody_Williams,"),
 (12.53, 16.58, "una *base_flotante de la Armada, frente a *Playa_Covarrubias, en el oriente de la isla."),
 (17.31, 19.13, "En su cubierta se veían *helicópteros:"),
 (19.59, 24.05, "analistas de seguimiento militar hablan de *4_Black_Hawk=cuatro_Black_Hawk de *operaciones_especiales."),
 (24.76, 27.21, "El *Comando_Sur no ha explicado qué hace allí."),
 (28.00, 32.59, "Y llega justo cuando el *Pentágono revisa planes para una posible *operación contra Cuba,"),
 (33.01, 35.10, "aunque *Trump dice que no hay nada *inmediato."),
 (35.84, 37.28, "Y aquí va el *tratado_cero:"),
 (37.71, 40.56, "la *Convención_del_Mar de *1982=mil_novecientos_ochenta_y_dos."),
 (41.25, 45.78, "Las aguas de un país llegan hasta *12_millas_náuticas=doce_millas_náuticas, unos *22_kilómetros=veintidós_kilómetros."),
 (46.31, 48.21, "*12_kilómetros=Doce_kilómetros es *dentro."),
 (48.89, 51.67, "Pero esa misma convención permite a cualquier barco,"),
 (51.93, 52.87, "también a los de *guerra,"),
 (53.27, 54.87, "cruzarlas en *paso_inocente:"),
 (55.25, 56.96, "sin *detenerse y sin *amenazar."),
 (57.68, 58.88, "Sígueme para ver cómo sigue."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 59.1
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
