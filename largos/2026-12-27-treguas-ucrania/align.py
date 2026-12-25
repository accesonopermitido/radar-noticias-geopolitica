"""Long video: align chapter scripts to voice (pauses as anchors), build captions + sentence cues.
Output: caps.json (karaoke groups), cues.json (chapter starts, sentence starts), timeline."""
import json, re

GAP = 2.6          # chapter title card between chapters
LEAD = 0.0
caps_txt = json.load(open('caps_txt.json'))
durs = []
import subprocess
for i in range(8):
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'v{i}.mp3']).decode())
    durs.append(d)

UNITS = {'cero':0,'uno':1,'un':1,'una':1,'dos':2,'tres':3,'cuatro':4,'cinco':5,'seis':6,'siete':7,'ocho':8,'nueve':9,'diez':10,'once':11,'doce':12,'trece':13,'catorce':14,'quince':15,'dieciséis':16,'diecisiete':17,'dieciocho':18,'diecinueve':19,'veinte':20,'veintiuno':21,'veintidós':22,'veintitrés':23,'veinticuatro':24,'veinticinco':25,'veintiséis':26,'veintisiete':27,'veintiocho':28,'veintinueve':29,
         'treinta':30,'cuarenta':40,'cincuenta':50,'sesenta':60,'setenta':70,'ochenta':80,'noventa':90,'cien':100,'ciento':100,'doscientos':200,'doscientas':200,'trescientos':300,'trescientas':300,'cuatrocientos':400,'cuatrocientas':400,'quinientos':500,'quinientas':500,'seiscientos':600,'setecientos':700,'ochocientos':800,'novecientos':900,'novecientas':900}
def numval(ws):
    tot = 0; cur = 0
    for w in ws:
        if w == 'y': continue
        if w == 'mil': cur = (cur or 1) * 1000; tot += cur; cur = 0; continue
        cur += UNITS[w]
    return tot + cur
def isnum(w): return w in UNITS or w in ('mil',)

KEYS = set('''rusia ucrania trump putin zelenski minsk debáltsevo osce corea crimea donbás donetsk guterres onu benedicto french nochevieja pascua alemania francia
tregua treguas armisticio violaciones observadores lección vigilancia invasión trincheras balón villancicos velas generales orden órdenes protocolo separatistas
titulares foto línea fuerza coste mecanismo comisión neutrales desmilitarizada'''.split())
MULTI = [('alto', 'el', 'fuego'), ('estados', 'unidos'), ('tierra', 'de', 'nadie'), ('red', 'eléctrica'), ('zona', 'desmilitarizada'), ('tratado', 'cero')]

def tokens(text):
    raw = text.split()
    out = []  # (display, spoken_chars, keyword, punct_end)
    i = 0
    low = [re.sub(r'[^\wáéíóúñü]', '', w.lower()) for w in raw]
    while i < len(raw):
        # number phrase
        j = i
        while j < len(raw) and (isnum(low[j]) or (low[j] == 'y' and j > i and j + 1 < len(raw) and isnum(low[j + 1]))):
            if j > i and re.search(r'[.,:;?!]$', raw[j - 1]): break
            j += 1
        if j > i and not (j - i == 1 and low[i] in ('un', 'una', 'uno')):
            ws = low[i:j]; v = numval(ws)
            tail = re.sub(r'^.*?([.,:;?!¿]*)$', r'\1', raw[j - 1])
            big = v >= 11 or 'mil' in ws
            disp = (f'{v:,}'.replace(',', '.') if v >= 10000 else str(v)) if big else ' '.join(raw[i:j])
            if big and v < 10000 and v >= 1000 and not (1800 <= v <= 2100): disp = f'{v:,}'.replace(',', '.')
            if big: disp = disp + tail if not disp.endswith(tail) else disp
            out.append([disp, sum(len(x) + 1 for x in raw[i:j]), big, bool(re.search(r'[.,:;?!]$', raw[j - 1]))]); i = j; continue
        # multiword keywords
        hit = None
        for m in MULTI:
            if tuple(low[i:i + len(m)]) == m: hit = len(m); break
        if hit:
            for k in range(hit):
                out.append([raw[i + k], len(raw[i + k]) + 1, True, bool(re.search(r'[.,:;?!]$', raw[i + k]))])
            i += hit; continue
        k = low[i] in KEYS
        out.append([raw[i], len(raw[i]) + 1, k, bool(re.search(r'[.,:;?!]$', raw[i]))]); i += 1
    return out

def speech_intervals(i, dur):
    v = list(map(float, open(f's{i}.txt').read().split()))
    sil = [(v[k], v[k + 1]) for k in range(0, len(v) - 1, 2)]
    ints = []; t = 0.0
    for a, b in sil:
        if a - t > 0.12: ints.append((t, a))
        t = b
    if dur - t > 0.12: ints.append((t, dur))
    return ints

def align(toks, ints):
    # DP: assign token runs to intervals; boundaries preferably after punctuation
    N, T = len(ints), len(toks)
    tot_ch = sum(t[1] for t in toks); tot_sp = sum(b - a for a, b in ints); rate = tot_sp / tot_ch
    pre = [0]
    for t in toks: pre.append(pre[-1] + t[1])
    INF = 1e18
    dp = [[INF] * (T + 1) for _ in range(N + 1)]; bk = [[0] * (T + 1) for _ in range(N + 1)]
    dp[0][0] = 0
    for n in range(1, N + 1):
        a, b = ints[n - 1]; d = b - a
        for j in range(1, T + 1):
            pen = 0 if (j == T or toks[j - 1][3]) else 1.5
            best = INF; arg = 0
            for i in range(max(0, j - 40), j):
                if dp[n - 1][i] >= INF: continue
                c = dp[n - 1][i] + ((pre[j] - pre[i]) * rate - d) ** 2 + pen
                if c < best: best, arg = c, i
            dp[n][j] = best; bk[n][j] = arg
    # recover
    seg = []; j = T
    for n in range(N, 0, -1):
        i = bk[n][j]; seg.append((i, j)); j = i
    seg.reverse()
    words = []
    for (i, j), (a, b) in zip(seg, ints):
        ch = pre[j] - pre[i]; t = a
        for k in range(i, j):
            words.append({'d': toks[k][0], 's': round(t, 3), 'k': toks[k][2], 'p': toks[k][3]})
            t += (b - a) * toks[k][1] / ch
    return words

starts = []; t0 = 0.0; allw = []; sent = []
for i in range(8):
    if i > 0: t0 += GAP
    starts.append(round(t0, 3))
    w = align(tokens(caps_txt[i]), speech_intervals(i, durs[i]))
    ss = [w[0]['s'] + t0]
    for k in range(len(w) - 1):
        if re.search(r'[.?!:]$', w[k]['d']): ss.append(w[k + 1]['s'] + t0)
    sent.append([round(x, 3) for x in ss])
    for x in w: x['s'] = round(x['s'] + t0, 3); allw.append(x)
    t0 += durs[i]
END = round(t0 + 0.6, 3)

groups = []; chunk = []
for i, wd in enumerate(allw):
    chunk.append(wd)
    nxt = allw[i + 1] if i + 1 < len(allw) else None
    brk = len(chunk) >= 6 or wd['p'] or nxt is None or (nxt['s'] - wd['s'] > 1.2)
    if brk: groups.append(chunk); chunk = []
out = []
for i, g in enumerate(groups):
    st = g[0]['s']; nxt = groups[i + 1][0]['s'] if i + 1 < len(groups) else END
    e = min(nxt, st + 3.2)
    out.append({'s': st, 'e': e, 'w': [{'d': x['d'], 's': x['s'], 'k': x['k']} for x in g]})
json.dump(out, open('caps.json', 'w'), ensure_ascii=False)
json.dump({'starts': starts, 'durs': durs, 'sent': sent, 'end': END, 'gap': GAP}, open('cues.json', 'w'), ensure_ascii=False, indent=1)
print('END', END, 'groups', len(out))
for i in range(8): print(i, starts[i], len(sent[i]))
for g in out[:12]: print(round(g['s'], 2), ' '.join(('[' + w['d'] + ']') if w['k'] else w['d'] for w in g['w']))
