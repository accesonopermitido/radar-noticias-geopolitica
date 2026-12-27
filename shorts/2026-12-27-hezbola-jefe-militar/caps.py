"""Build karaoke caption groups from the voice's pause-delimited segments.
Word timing inside a segment is proportional to its spoken length."""
import json

# (start, end, text). '*' marks a keyword; 'disp=spoken' writes a number as digits while timing it by its spoken words.
SEG = [
 (0.05, 2.53, "*Israel ha matado al *jefe_militar de *Hezbolá."),
 (3.12, 4.37, "Hezbolá lo ha *confirmado:"),
 (4.74, 6.75, "se llamaba *Mohammed_Ali_Sharaf,"),
 (7.08, 8.76, "y lo conocían como *Abu_Issa."),
 (9.31, 14.68, "La *aviación_israelí atacó un *apartamento en *Doha_al-Hoss, en el Monte Líbano, al sur de *Beirut."),
 (15.24, 18.78, "Es el ataque *más_cercano a la capital desde el *alto_el_fuego de junio."),
 (19.35, 25.77, "Israel dice que era el *jefe_del_Estado_Mayor de Hezbolá desde *noviembre_de_2025=noviembre_de_dos_mil_veinticinco, y el *motor de su *rearme."),
 (26.26, 31.20, "Y asegura que es el *tercer_jefe_militar del grupo que mata desde *octubre_de_2023=octubre_de_dos_mil_veintitrés."),
 (31.67, 35.06, "Mientras, el *Gobierno_libanés, respaldado por *Estados_Unidos,"),
 (35.46, 37.76, "presiona a Hezbolá para que *entregue_las_armas."),
 (38.24, 39.63, "Y aquí va el *tratado_cero:"),
 (40.10, 43.54, "la *Resolución_1701=Resolución_mil_setecientos_uno de la *ONU, de *2006=dos_mil_seis."),
 (44.19, 48.42, "Puso *fin_a_la_guerra de aquel verano y estableció que, al sur del *río_Litani,"),
 (48.76, 52.33, "solo podía haber armas del *ejército_libanés y de los *cascos_azules."),
 (52.96, 56.07, "También pidió *desarmar a *todos_los_grupos_armados del Líbano."),
 (56.67, 57.94, "*Veinte_años después,"),
 (58.30, 59.59, "Hezbolá sigue *armado."),
 (60.17, 61.75, "Sígueme para ver cómo sigue."),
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
    nxt = groups[i + 1][0]["s"] if i + 1 < len(groups) else 61.75
    out.append({"s": st, "e": min(nxt, st + 2.6) if nxt - st > 2.6 else nxt, "w": g})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
print(len(out), 'groups')
for g in out[:6]: print(g['s'], ' '.join(w['d'] for w in g['w']))
