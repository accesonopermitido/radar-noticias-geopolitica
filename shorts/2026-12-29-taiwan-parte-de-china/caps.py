"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.03, 2.95, "*Trump acaba de decir que *Taiwán es *parte_de_China."),
 (3.49, 7.29, "En *Truth_Social escribió que casi todos los *chips se fabrican en *China…"),
 (7.67, 8.50, "y entre paréntesis:"),
 (8.85, 9.34, "*¡Taiwán!"),
 (9.96, 14.00, "Según *Axios, en un mensaje a *congresistas republicanos fue más lejos:"),
 (14.53, 18.11, "Taiwán es considerada por todos *parte_de_China, *guste_o_no."),
 (18.73, 24.57, "Todo por una *ley sobre *chips de inteligencia artificial, que según él podría acabar en una *tercera_guerra_mundial."),
 (25.14, 26.15, "No es la *primera_vez:"),
 (26.58, 30.51, "el *18_de_diciembre=dieciocho_de_diciembre ya dijo que los *chips de Taiwán se fabrican en *China."),
 (31.14, 32.27, "*Taiwán lo *rechaza."),
 (32.71, 34.52, "Su *Ministerio_de_Exteriores responde:"),
 (35.01, 36.27, "*Taiwán_es_Taiwán,"),
 (36.59, 39.84, "y *hecho_en_Taiwán significa *exactamente eso."),
 (40.41, 41.28, "*Pekín responde:"),
 (41.68, 45.31, "solo hay *una_China en el mundo, y Taiwán es *parte_de_China."),
 (45.91, 47.27, "Y aquí va el *tratado_cero:"),
 (47.72, 51.38, "el *Comunicado_de_Shanghái, febrero de *1972=mil_novecientos_setenta_y_dos."),
 (51.94, 58.93, "*Nixon viaja a *China, y Estados Unidos *reconoce que los chinos de los *dos_lados del *estrecho dicen que solo hay *una_China."),
 (59.48, 61.60, "Lo *reconoce, sin *hacerlo_suyo."),
 (62.17, 65.77, "Esa *ambigüedad lleva *54_años=cincuenta_y_cuatro_años evitando una *guerra."),
 (66.41, 68.10, "¿La acaba de *romper un *mensaje?"),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 68.3
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
