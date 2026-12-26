"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.05, 3.24, "*Finlandia ha *derribado un *misil_ruso sobre su territorio."),
 (3.82, 5.63, "Su presidente, *Alexander_Stubb,"),
 (5.98, 11.20, "dice que es muy probable que fuera un *misil_de_crucero *Kh-101=ka_ache_ciento_uno, con *explosivos."),
 (11.81, 13.49, "Ocurrió el *23_de_diciembre=veintitrés_de_diciembre:"),
 (13.96, 17.67, "entró desde *Rusia y voló unos *35_minutos=treinta_y_cinco_minutos sobre Finlandia,"),
 (17.98, 20.79, "hasta que *cazas_finlandeses lo derribaron sobre un *bosque."),
 (21.63, 23.43, "Stubb no cree, por ahora,"),
 (23.76, 25.15, "que fuera un ataque *deliberado."),
 (25.68, 28.05, "Pero Finlandia ha convocado al *embajador_ruso,"),
 (28.40, 31.26, "y la *OTAN y la *Unión_Europea *condenan el incidente."),
 (31.93, 36.31, "Sería el *primer_misil ruso derribado en el norte de Europa desde la invasión de *Ucrania."),
 (37.31, 38.65, "Y aquí va el *tratado_cero:"),
 (39.16, 40.35, "no es la *primera_vez."),
 (40.91, 45.84, "En *1984=mil_novecientos_ochenta_y_cuatro, un *misil_soviético cayó en el *lago_Inari, en Finlandia."),
 (46.48, 49.98, "Entonces Finlandia estaba atada a un *tratado_de_amistad con *Moscú,"),
 (50.31, 52.00, "el de *1948=mil_novecientos_cuarenta_y_ocho,"),
 (52.38, 54.14, "y todo se cerró con *discreción."),
 (54.83, 56.05, "Hoy está en la *OTAN,"),
 (56.39, 58.89, "y su tratado es el de *1949=mil_novecientos_cuarenta_y_nueve:"),
 (59.41, 62.10, "un ataque contra *uno es un ataque contra *todos."),
 (62.73, 63.99, "Sígueme para ver cómo sigue."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 64.2
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
