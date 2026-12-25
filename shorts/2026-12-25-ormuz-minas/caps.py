"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.00, 3.60, "*14_petroleros=catorce_petroleros han chocado con *minas en el estrecho de *Ormuz."),
 (3.76, 5.40, "En solo *dos_días."),
 (5.60, 6.56, "Lo dice *Irán."),
 (7.12, 10.24, "Según su ejército, los barcos *ardieron al este del estrecho."),
 (10.80, 16.12, "Teherán asegura que navegaban por una *zona_prohibida, con los sistemas de localización *apagados."),
 (16.40, 18.16, "Pero *Estados_Unidos lo *niega."),
 (18.56, 23.52, "El secretario del Tesoro, *Scott_Bessent, dice que la Guardia Revolucionaria está *mintiendo."),
 (24.24, 28.00, "Mientras, *India confirma que un petrolero con *13_tripulantes=trece_tripulantes indios"),
 (28.24, 32.08, "fue *atacado frente a *Omán: tres heridos y dos *desaparecidos."),
 (32.72, 36.16, "Por Ormuz pasa *uno_de_cada_cinco=una_de_cada_cinco barriles de petróleo del mundo."),
 (36.72, 37.60, "Un dato:"),
 (37.68, 42.92, "en *1907=mil_novecientos_siete, en *La_Haya, las potencias firmaron un convenio sobre *minas_navales."),
 (43.12, 46.64, "Quien las siembra debe *avisar a los barcos de dónde están."),
 (46.72, 49.68, "Por eso Irán habla de *zona_prohibida."),
 (49.72, 52.24, "Sígueme para no perderte lo que pase en Ormuz."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 53.4
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
