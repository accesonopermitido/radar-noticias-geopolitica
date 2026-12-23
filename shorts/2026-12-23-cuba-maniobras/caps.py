"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.00, 3.70, "*Barcos_de_guerra de Estados Unidos están haciendo *maniobras junto a *Cuba."),
 (4.19, 5.67, "Lo ha confirmado el *Comando_Sur:"),
 (6.19, 8.52, "ejercicios marítimos y *anfibios en el Caribe,"),
 (8.78, 10.33, "pegados a la base de *Guantánamo."),
 (10.87, 14.39, "*Interceptar barcos, *rescatar tropas, *evacuar heridos."),
 (14.79, 18.18, "Y Washington va a enviar *más_militares y más medios a la base."),
 (18.78, 20.89, "Oficialmente, es contra el *narcotráfico."),
 (21.38, 22.85, "Pero según la *CNN,"),
 (23.16, 25.43, "el Pentágono ya estudia *opciones para Cuba,"),
 (25.65, 27.60, "sobre todo con *fuerzas_especiales."),
 (28.23, 29.09, "Trump avisa:"),
 (29.59, 31.79, "algo *muy_dramático va a pasar en Cuba,"),
 (32.04, 33.57, "en *dos_años o antes."),
 (34.22, 35.29, "Y *La_Habana se prepara:"),
 (35.83, 41.11, "este año su ejército ha hecho *1.762=mil_setecientos_sesenta_y_dos ejercicios de defensa."),
 (41.39, 44.21, "Todo, a pocos días del primer *aniversario de la captura de *Maduro."),
 (44.93, 45.43, "Un detalle:"),
 (45.99, 49.79, "esa base es de Estados Unidos por un contrato de *1903=mil_novecientos_tres."),
 (50.32, 53.27, "Washington paga *4.085_$=cuatro_mil_ochenta_y_cinco_dólares al año…"),
 (53.79, 55.73, "y Cuba *nunca_cobra el cheque."),
 (56.35, 57.85, "Sígueme para ver cómo sigue."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 59.4
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
