"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.00, 2.93, "Estados Unidos le paga un *alquiler a Cuba cada año."),
 (3.38, 5.16, "Y Cuba *nunca cobra el *cheque."),
 (5.85, 10.54, "Esta semana, el Comando Sur ha empezado *ejercicios_militares junto a la base de *Guantánamo,"),
 (10.87, 12.78, "y va a enviar más *personal y medios."),
 (13.37, 16.88, "Trump dice que *algo_va_a_pasar con Cuba en los próximos dos años."),
 (17.34, 20.20, "Su embajador en la ONU no descarta una *acción_militar."),
 (20.84, 22.40, "¿Por qué Estados Unidos está ahí?"),
 (22.99, 24.64, "Vuelve a *1903=mil_novecientos_tres."),
 (25.08, 28.25, "La Constitución de la nueva Cuba la *obligaba a ceder bases."),
 (28.77, 30.29, "Así nació el *arrendamiento:"),
 (30.82, 34.68, "*117_km²=ciento_diecisiete_kilómetros_cuadrados, por *2.000_$=dos_mil_dólares en oro al año."),
 (35.32, 38.36, "En 1934=mil_novecientos_treinta_y_cuatro, un tratado añadió la *clave:"),
 (38.88, 41.13, "solo termina si los *dos países quieren,"),
 (41.46, 42.90, "o si Estados Unidos *se_va."),
 (43.55, 47.52, "Desde la revolución, llega un cheque de *4.085_$=cuatro_mil_ochenta_y_cinco_dólares al año."),
 (48.01, 49.20, "La Habana *no_lo_cobra,"),
 (49.46, 50.03, "en *protesta."),
 (50.65, 54.12, "Y hace casi un año, Estados Unidos capturó a *Maduro en Venezuela."),
 (54.68, 55.74, "Por eso, en Cuba,"),
 (56.09, 58.37, "estos ejercicios *no_suenan a entrenamiento."),
 (58.92, 63.30, "Un contrato de *1903=mil_novecientos_tres sigue decidiendo quién *manda en esa bahía."),
 (63.90, 65.27, "Sígueme para ver cómo sigue."),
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
        if len(chunk) == 3 or wd["d"][-1] in ',.…?' or i == len(words) - 1:
            groups.append(chunk); chunk = []

out = []
for i, g in enumerate(groups):
    st = g[0]["s"]
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 66.6
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
