"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.05, 3.70, "*Estados_Unidos ha llevado *más_de_veinte_aviones militares a *Florida,"),
 (3.95, 4.95, "a las puertas de *Cuba."),
 (5.63, 8.20, "Según *datos_de_vuelo analizados por la *AFP,"),
 (8.61, 10.39, "la mayoría son *aviones_cisterna:"),
 (10.81, 13.38, "los que *repostan_en_el_aire a cazas y bombarderos."),
 (13.98, 18.55, "Han aterrizado en la base de *MacDill, en *Tampa, y en *Jacksonville."),
 (18.78, 21.86, "Además, tres aviones de *búsqueda_y_rescate han volado hacia *los_Cayos,"),
 (22.26, 25.51, "y un *buque_de_guerra con helicópteros sigue frente a la *costa_cubana."),
 (26.26, 28.54, "*Washington no confirma ninguna operación,"),
 (28.83, 30.29, "pero *Trump no la *descarta."),
 (31.01, 33.29, "Desde *La_Habana, *Díaz-Canel ha respondido:"),
 (33.85, 35.19, "Cuba *no_quiere_la_guerra,"),
 (35.51, 36.29, "pero *no_la_teme."),
 (36.99, 38.37, "Y aquí va el *tratado_cero:"),
 (38.83, 42.18, "el pacto de *Kennedy y *Jrushchov de *1962=mil_novecientos_sesenta_y_dos."),
 (42.87, 44.57, "Para cerrar la *crisis_de_los_misiles,"),
 (44.75, 47.03, "la *Unión_Soviética sacó sus misiles de Cuba,"),
 (47.45, 50.43, "y Estados Unidos se comprometió a *no_invadir la isla."),
 (51.08, 52.54, "Nunca fue un *tratado_firmado:"),
 (52.88, 53.60, "fueron *cartas."),
 (54.14, 55.78, "*Sesenta_y_cuatro_años después,"),
 (56.04, 57.89, "esa *promesa vuelve a estar *en_duda."),
 (58.47, 59.76, "Sígueme para ver cómo sigue."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 59.76
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
