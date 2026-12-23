"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.00, 4.50, "Hace *once_años=once_años se firmó un *papel para que esta reunión no hiciera falta nunca."),
 (5.18, 5.65, "Anoche,"),
 (5.91, 10.19, "Trump recibió en Florida al nuevo primer ministro de Israel, *Gadi_Eisenkot."),
 (10.71, 11.16, "El tema:"),
 (11.61, 12.00, "*Irán."),
 (12.60, 13.28, "¿El resultado?"),
 (13.80, 15.05, "Ningún *ataque *inmediato."),
 (15.63, 16.52, "Trump lo dijo así:"),
 (17.02, 18.69, "«No buscamos nada inmediato»."),
 (19.20, 20.68, "Ni *acuerdo, ni *fecha."),
 (21.41, 23.81, "Para entender por qué, vuelve a *2015=dos_mil_quince."),
 (24.36, 29.87, "El acuerdo nuclear de Viena dejaba a Irán enriquecer uranio solo al *3,67_%=tres_coma_sesenta_y_siete_por_ciento,"),
 (30.23, 32.52, "y guardar como máximo *300_kilos=trescientos_kilos."),
 (33.17, 35.21, "En 2018=dos_mil_dieciocho, Trump lo *rompió."),
 (35.82, 38.76, "Desde entonces, Irán subió al *60_%=sesenta_por_ciento."),
 (39.31, 41.19, "Para una bomba hace falta el *90=noventa."),
 (41.86, 46.90, "En junio de 2025=dos_mil_veinticinco tenía *440_kilos=cuatrocientos_cuarenta_kilos así, según la AIEA."),
 (47.52, 47.74, "Hoy,"),
 (48.08, 50.00, "los inspectores *no_saben dónde están."),
 (50.61, 53.12, "Israel está a *1.600_km=mil_seiscientos_kilómetros."),
 (53.68, 56.49, "Las instalaciones nucleares de Irán han sido *bombardeadas,"),
 (56.75, 59.15, "y la guerra que empezó en febrero sigue *abierta."),
 (59.79, 60.56, "Sin aquel *papel,"),
 (60.96, 62.78, "cada reunión es solo una *pausa."),
 (63.40, 64.80, "Sígueme para ver cómo sigue."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 66.0
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
