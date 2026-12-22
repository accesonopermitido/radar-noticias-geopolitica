"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.00, 1.60, "Eres el *capitán de un *petrolero."),
 (2.09, 5.28, "Delante tienes un pasillo de agua de apenas *3_km=tres_kilómetros…"),
 (5.81, 6.40, "y detrás,"),
 (6.67, 9.85, "*1=uno de cada *5=cinco barriles de petróleo que consume el mundo."),
 (10.57, 11.83, "Esto es *Ormuz."),
 (12.30, 17.09, "Entre Irán y Omán, el estrecho mide unos *33_km=treinta_y_tres_kilómetros en su punto más estrecho."),
 (17.71, 20.24, "Pero cada carril para los barcos solo tiene *tres."),
 (20.90, 24.57, "Antes de la guerra, por aquí cruzaban unos *85=ochenta_y_cinco barcos al día."),
 (25.27, 28.70, "El *28_de_febrero=veintiocho_de_febrero, tras los ataques de Estados Unidos e Israel,"),
 (29.08, 30.43, "Irán *cerró el estrecho."),
 (31.03, 33.37, "Diez meses después, el 13=trece de diciembre,"),
 (33.77, 37.88, "los satélites del Fondo Monetario Internacional contaron un *solo *cruce."),
 (38.51, 38.77, "*Uno."),
 (39.38, 40.43, "¿Y no hay otra *ruta?"),
 (40.94, 43.82, "Arabia Saudí y Emiratos tienen *oleoductos que lo esquivan."),
 (44.28, 47.15, "Pero solo caben unos *2,5_millones=dos_millones_y_medio de barriles al día."),
 (47.69, 49.26, "Por Ormuz pasaban *20=veinte."),
 (49.93, 52.99, "Por eso cada noticia de Ormuz mueve el *precio del petróleo."),
 (53.52, 56.22, "El viernes, el Brent cerró en *90_dólares=noventa_dólares."),
 (56.81, 59.99, "Y tú, capitán, sigues *esperando con el motor en marcha."),
 (60.61, 63.50, "*Sígueme para ver qué pasa cuando alguien intente *cruzar."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 64.6
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
