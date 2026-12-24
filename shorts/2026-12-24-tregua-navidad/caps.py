"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.00, 2.24, "Rusia y Ucrania han *dejado_de_disparar."),
 (2.69, 4.19, "Durante *48_horas=cuarenta_y_ocho_horas,"),
 (4.45, 4.96, "por *Navidad."),
 (5.60, 6.85, "La tregua empezó *anoche."),
 (7.34, 11.53, "La ha pactado *Estados_Unidos, después de que Trump llamara a *Putin y a *Zelenski."),
 (12.18, 13.31, "Pero horas antes,"),
 (13.64, 17.53, "Rusia lanzó *40_misiles=cuarenta_misiles de crucero y más de *200_drones=doscientos_drones."),
 (18.06, 20.19, "Al menos *20_muertos=veinte_muertos en todo el país."),
 (20.94, 22.10, "Los dos bandos avisan:"),
 (22.49, 24.41, "si el otro dispara, *responderán."),
 (25.14, 26.49, "Y vienen *dos_treguas_más:"),
 (26.90, 30.81, "en *Nochevieja, y en la Navidad ortodoxa, del *5_al_7_de_enero=cinco_al_siete_de_enero."),
 (31.57, 35.65, "La *ONU pide que no sea solo una pausa, sino un *alto_el_fuego de verdad."),
 (36.28, 38.69, "Porque las negociaciones de paz siguen *sin_avanzar."),
 (39.41, 39.83, "Un dato:"),
 (40.40, 44.82, "en febrero de 2015=dos_mil_quince, Rusia y Ucrania firmaron en *Minsk un alto el fuego."),
 (45.50, 46.84, "*Tres_días después de empezar,"),
 (47.11, 48.83, "se seguía combatiendo en *Debáltsevo,"),
 (49.18, 50.78, "y Ucrania tuvo que *retirarse."),
 (51.49, 53.91, "Por eso, en *Kiev, muchos *no_se_fían."),
 (54.49, 56.00, "Sígueme para ver si aguanta."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 57.6
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
