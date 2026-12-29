"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.03, 2.92, "*Cuba acaba de *romper_relaciones con *Estados_Unidos."),
 (3.35, 8.39, "Lo ha anunciado el *canciller *Bruno_Rodríguez, horas después del *bombardeo sobre el puerto de *La_Habana."),
 (9.03, 11.73, "*Washington dice que allí Cuba fabricaba *drones;"),
 (12.11, 13.94, "La Habana lo llama una *calumnia."),
 (14.75, 18.00, "Todos los *diplomáticos estadounidenses tienen que *salir de la isla."),
 (18.56, 22.05, "La *embajada del *Malecón pide a sus ciudadanos que *no_salgan de casa,"),
 (22.37, 24.01, "y cierra los *trámites_consulares."),
 (24.75, 28.58, "Cuba suspende también los *vuelos de *deportados que llegaban desde Estados Unidos,"),
 (28.92, 30.87, "y pide reuniones de *urgencia en la *ONU."),
 (31.44, 31.93, "Mientras,"),
 (32.24, 32.91, "*Trump avisa:"),
 (33.47, 34.89, "puede haber *más_ataques."),
 (35.53, 36.97, "Y aquí va el *tratado_cero."),
 (37.59, 39.89, "El *3_de_enero=tres_de_enero de *1961=mil_novecientos_sesenta_y_uno,"),
 (40.19, 43.23, "*Eisenhower *rompió relaciones con la Cuba de *Fidel_Castro."),
 (43.84, 47.45, "Hicieron falta *54_años=cincuenta_y_cuatro_años para volver a *abrir las embajadas:"),
 (47.91, 50.75, "julio de *2015=dos_mil_quince, con *Obama y *Raúl_Castro."),
 (51.48, 54.27, "*11_años=Once_años después, la *puerta se *cierra otra vez."),
 (55.01, 56.60, "¿Cuánto tardará en volver a *abrirse?"),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 56.9
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
