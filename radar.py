#!/usr/bin/env python3
"""Radar de geopolítica: detecta qué conflictos ganan tracción y los puntúa.

Uso:
    python3 radar.py                  # usa config.json junto al script
    python3 radar.py --sin-senales    # solo RSS (sin GDELT ni Wikipedia)
    python3 radar.py --salida informes

Genera en la carpeta de salida:
    radar-AAAA-MM-DD.html   informe legible
    radar-AAAA-MM-DD.json   datos crudos (para que Claude proponga ángulos)

Solo usa la biblioteca estándar de Python 3.9+.
"""
from __future__ import annotations

import argparse
from zoneinfo import ZoneInfo
import datetime as dt
import email.utils
import gzip
import html
import json
import re
import statistics
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

AQUI = Path(__file__).resolve().parent
TIMEOUT = 20


# ---------------------------------------------------------------- utilidades
def normalizar(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto.lower())
    return "".join(c for c in texto if not unicodedata.combining(c))


def limpiar_html(texto: str) -> str:
    texto = re.sub(r"<[^>]+>", " ", texto or "")
    return re.sub(r"\s+", " ", html.unescape(texto)).strip()


def descargar(url: str, ua: str, timeout: int = TIMEOUT, reintentos: int = 2) -> bytes:
    """Descarga respetando los límites de uso: si el servidor responde 429, espera y reintenta."""
    req = urllib.request.Request(url, headers={"User-Agent": ua, "Accept": "*/*"})
    for intento in range(reintentos + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                datos = r.read()
            # Algunos servidores (p. ej. Noticias ONU) envían gzip aunque no se pida
            return gzip.decompress(datos) if datos[:2] == b"\x1f\x8b" else datos
        except urllib.error.HTTPError as e:
            if e.code != 429 or intento == reintentos:
                raise
            try:
                espera = min(30, int(e.headers.get("Retry-After", "5")))
            except ValueError:
                espera = 5
            time.sleep(espera + 1)
    raise RuntimeError("inalcanzable")


def parse_fecha(texto: str | None) -> dt.datetime | None:
    if not texto:
        return None
    texto = texto.strip()
    try:
        f = email.utils.parsedate_to_datetime(texto)
    except (TypeError, ValueError):
        try:
            f = dt.datetime.fromisoformat(texto.replace("Z", "+00:00"))
        except ValueError:
            return None
    if f.tzinfo is None:
        return None
    return f


# ---------------------------------------------------------------- RSS / Atom
def hijo(el: ET.Element, *nombres: str) -> str | None:
    for n in nombres:
        for c in el:
            if c.tag.split("}")[-1] == n and (c.text or c.attrib.get("href")):
                return c.text if c.text and c.text.strip() else c.attrib.get("href")
    return None


def leer_feed(feed: dict, ua: str) -> tuple[dict, list[dict], str | None]:
    try:
        raiz = ET.fromstring(descargar(feed["url"], ua))
    except Exception as e:  # noqa: BLE001 - un feed caído no debe parar el radar
        return feed, [], f"{type(e).__name__}: {e}"[:160]
    items = [el for el in raiz.iter() if el.tag.split("}")[-1] in ("item", "entry")]
    noticias = []
    for it in items:
        titulo = limpiar_html(hijo(it, "title") or "")
        if not titulo:
            continue
        noticias.append({
            "titulo": titulo,
            "resumen": limpiar_html(hijo(it, "description", "summary", "content") or "")[:400],
            "enlace": (hijo(it, "link", "id") or "").strip(),
            "fecha": parse_fecha(hijo(it, "pubDate", "published", "updated", "date")),
            "fuente": feed["nombre"],
            "idioma": feed["idioma"],
            "tipo": feed["tipo"],
            "mercado": feed.get("mercado"),
        })
    return feed, noticias, None


# ---------------------------------------------------------------- señales
def senal_gdelt(consulta: str, ua: str) -> float | None:
    """Ratio volumen últimos 2 días / media de los 12 anteriores (1.0 = normal)."""
    url = "https://api.gdeltproject.org/api/v2/doc/doc?" + urllib.parse.urlencode(
        {"query": consulta, "mode": "timelinevolraw", "timespan": "14d", "format": "json"})
    serie = None
    for intento in range(2):  # GDELT es lento e irregular: un reintento
        try:
            serie = json.loads(descargar(url, ua, timeout=30))["timeline"][0]["data"]
            break
        except Exception:  # noqa: BLE001
            time.sleep(6)
    if not serie:
        return None
    por_dia: dict[str, float] = {}
    for p in serie:
        por_dia[p["date"][:8]] = por_dia.get(p["date"][:8], 0) + float(p["value"])
    hoy = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d")
    dias = [por_dia[k] for k in sorted(por_dia) if k != hoy]  # el día en curso está incompleto
    if len(dias) < 5:
        return None
    reciente, base = dias[-2:], dias[:-2]
    media_base = statistics.mean(base) or 1
    return round(statistics.mean(reciente) / media_base, 2)


AVISOS: list[str] = []


def senal_wikipedia(articulos: list[str], ua: str) -> float | None:
    """Ratio visitas medias últimos 3 días / 14 anteriores en es.wikipedia."""
    fin = dt.date.today() - dt.timedelta(days=1)
    ini = fin - dt.timedelta(days=16)
    ratios = []
    for art in articulos:
        time.sleep(1.5)  # Wikimedia limita las ráfagas de peticiones
        url = ("https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/es.wikipedia/"
               f"all-access/user/{urllib.parse.quote(art, safe='')}/daily/"
               f"{ini:%Y%m%d}00/{fin:%Y%m%d}00")
        try:
            v = [i["views"] for i in json.loads(descargar(url, ua))["items"]]
        except urllib.error.HTTPError as e:
            if e.code == 404:
                AVISOS.append(f"Wikipedia ES no tiene el artículo «{art}»: corrige su nombre en config.json")
            continue
        except Exception:  # noqa: BLE001
            continue
        if len(v) >= 6:
            ratios.append(statistics.mean(v[-3:]) / (statistics.mean(v[:-3]) or 1))
    return round(max(ratios), 2) if ratios else None


# ---------------------------------------------------------------- puntuación
def a_escala(valor: float, cortes: tuple[float, float, float, float]) -> int:
    return 1 + sum(valor >= c for c in cortes)


def audiencia_internacional(conf: dict, cuotas: dict[str, float], mercados: list[dict]) -> tuple[int, float | None]:
    """Mezcla la afinidad hispana (valor editorial) con el interés medido en cada mercado.

    cuotas[m] = parte de la sección Internacional de Google News del mercado m que habla del
    conflicto. Un 10 % de esa sección cuenta como interés máximo en ese mercado.
    """
    pesos = {m["id"]: m["peso"] for m in mercados if m["id"] in cuotas}
    if not pesos:
        return conf["impacto_hispano"], None
    alcance = sum(p * min(1.0, cuotas[m] / 0.10) for m, p in pesos.items()) / sum(pesos.values())
    medido = a_escala(alcance, (0.08, 0.2, 0.4, 0.6))
    audiencia = max(1, min(5, round(0.3 * conf["impacto_hispano"] + 0.7 * medido)))
    return audiencia, round(alcance, 3)


def puntuar(conf: dict, cfg: dict, noticias: list[dict], gdelt: float | None,
            wiki: float | None, max_menciones: int, cuotas: dict[str, float] | None = None) -> dict:
    n = len(noticias)
    fuentes = {x["fuente"] for x in noticias}
    # Tracción: menciones relativas + diversidad + picos GDELT/Wikipedia
    rel = n / max_menciones if max_menciones else 0
    traccion = a_escala(rel, (0.15, 0.35, 0.6, 0.85))
    if len(fuentes) >= 6:
        traccion += 1
    for r in (gdelt, wiki):
        if r is not None and r >= 1.5:
            traccion += 1
        elif r is not None and r < 0.7:
            traccion -= 1
    traccion = max(1, min(5, traccion)) if n else 1

    audiencia, alcance = audiencia_internacional(conf, cuotas or {}, cfg.get("mercados", []))

    textos = " \n ".join(texto_de(x) for x in noticias)
    mapa = min(5, conf["mapa"] + (1 if any(patron(p).search(textos) for p in cfg["palabras_mapa"]) else 0))
    graficas = sum(len(patron(p).findall(textos)) for p in cfg["palabras_graficas"])
    seguridad = max(1, conf["seguridad_anuncios"] - (1 if graficas >= 2 else 0))

    total = traccion + audiencia + mapa + conf["durabilidad"] + seguridad
    # Los valores editoriales (impacto, mapa, durabilidad) pesan mucho en el total, así que
    # un tema solo sube de carril si además hay tracción real hoy.
    if n == 0:
        carril = "sin novedades"
    elif total >= 17 and traccion >= 4 and len(fuentes) >= 4:
        carril = "VÍDEO LARGO"
    elif total >= 12 and traccion >= 2:
        carril = "vertical reactivo"
    else:
        carril = "vigilar"
    return {"traccion": traccion, "audiencia": audiencia, "alcance": alcance,
            "cuotas_mercado": {m: round(v, 3) for m, v in (cuotas or {}).items()}, "mapa": mapa,
            "durabilidad": conf["durabilidad"], "seguridad_anuncios": seguridad,
            "total": total, "carril": carril, "menciones": n, "fuentes": len(fuentes),
            "gdelt_ratio": gdelt, "wikipedia_ratio": wiki, "alertas_graficas": graficas}


_PATRONES: dict[str, re.Pattern] = {}


def patron(clave: str) -> re.Pattern:
    """Palabra completa (admite plural -s/-es). Con '*' al final, cualquier palabra que empiece así.

    Evita falsos positivos de la búsqueda por subcadena: 'mali' dentro de 'somalia',
    'port' dentro de 'portavoz', 'niger' dentro de 'nigeria'...
    """
    if clave not in _PATRONES:
        k = normalizar(clave.strip())
        if k.endswith("*"):
            _PATRONES[clave] = re.compile(r"\b" + re.escape(k[:-1]))
        else:
            _PATRONES[clave] = re.compile(r"\b" + re.escape(k) + r"(?:s|es)?\b")
    return _PATRONES[clave]


def texto_de(noticia: dict) -> str:
    return normalizar(noticia["titulo"] + " " + noticia["resumen"])


def coincide(noticia: dict, claves: list[str]) -> bool:
    t = texto_de(noticia)
    return any(patron(k).search(t) for k in claves)


# ---------------------------------------------------------------- ranking semanal
def ranking_semanal(salida: Path, fecha: str, filas: list[dict], dias: int = 7) -> dict:
    """Combina el informe de hoy con los de los días anteriores para elegir el tema del vídeo largo.

    Premia la puntuación media, la constancia (días con noticias), los días en carril de vídeo
    largo y la tendencia de la tracción (si sube en los dos últimos días frente a los anteriores).
    """
    hoy = dt.date.fromisoformat(fecha)
    historico: dict[dt.date, dict[str, tuple[str, dict]]] = {}
    for f in salida.glob("radar-*.json"):
        try:
            d = dt.date.fromisoformat(f.stem[len("radar-"):])
            if not 0 < (hoy - d).days < dias:
                continue
            datos = json.loads(f.read_text(encoding="utf-8"))
            historico[d] = {c["id"]: (c["nombre"], c["puntuacion"]) for c in datos["conflictos"]}
        except (ValueError, KeyError, json.JSONDecodeError):
            continue
    historico[hoy] = {f["id"]: (f["nombre"], f["puntuacion"]) for f in filas}
    fechas = sorted(historico)
    n = len(fechas)

    ranking = []
    for cid in {c for d in fechas for c in historico[d]}:
        serie = [historico[d].get(cid) for d in fechas]
        activos = [p for x in serie if x for p in [x[1]] if p["menciones"] > 0]
        if not activos:
            continue
        nombre = next(x[0] for x in reversed(serie) if x)
        media = statistics.mean(p["total"] for p in activos)
        presencia = len(activos) / n
        largos = sum(p["carril"] == "VÍDEO LARGO" for p in activos)
        trac = [x[1]["traccion"] if x and x[1]["menciones"] else 1 for x in serie]
        tendencia = statistics.mean(trac[-2:]) - statistics.mean(trac[:-2]) if n >= 3 else 0.0
        nota = media * (0.5 + 0.5 * presencia) + 1.5 * largos / n + 0.75 * max(-1.0, min(1.0, tendencia))
        hoy_p = serie[-1][1] if serie[-1] else None
        ranking.append({"id": cid, "nombre": nombre, "nota": round(nota, 2), "media": round(media, 1),
                        "dias_con_noticias": len(activos), "dias_video_largo": largos,
                        "tendencia": round(tendencia, 2),
                        "carril_hoy": hoy_p["carril"] if hoy_p else "sin novedades",
                        "total_hoy": hoy_p["total"] if hoy_p else 0,
                        "menciones_semana": sum(p["menciones"] for p in activos)})
    ranking.sort(key=lambda r: (r["nota"], r["menciones_semana"]), reverse=True)

    recomendado = next((r for r in ranking if r["dias_video_largo"]), ranking[0] if ranking else None)
    shorts = sorted((r for r in ranking if r is not recomendado
                     and r["carril_hoy"] in ("VÍDEO LARGO", "vertical reactivo")),
                    key=lambda r: (r["total_hoy"], r["tendencia"], r["nota"]), reverse=True)[:3]
    return {"dias": n, "desde": fechas[0].isoformat(), "hasta": fechas[-1].isoformat(),
            "recomendado": recomendado, "shorts": shorts, "ranking": ranking[:10]}


# ---------------------------------------------------------------- Radar 2.0
# El ranking semanal y los 18 dossiers conservan sus escalas históricas.
# La unidad de selección del Short pasa a ser el acontecimiento, sobre 100.
def identidad(x):
    titulo = normalizar(x["titulo"])
    medio = x["fuente"]
    if medio.lower().startswith("google news") and " - " in titulo:
        titulo, medio = titulo.rsplit(" - ", 1)
    origen = normalizar(medio)
    for alias in ("bbc", "reuters", "associated press", "al jazeera", "el pais",
                  "guardian", "france 24", "europa press", "afp", "dw "):
        if alias in origen:
            origen = alias.strip()
            break
    if origen.startswith("google news"):
        origen = "agregador"
    return " ".join(re.findall(r"[a-z0-9]+", titulo)), origen


_ACCIONES = [
    ("tregua", r"tregua|alto el fuego|ceasefire|cease fire|armisticio|truce|cessez le feu"),
    ("ruptura", r"ruptura|rompe[n]?|rompio|severs?|cuts ties"),
    ("cierre", r"cierra[n]?|cierre|bloqueo|blockade|closes?|closure|closed"),
    ("ataque", r"ataque[s]?|ataca[n]?|bombard\w*|misil\w*|missiles?|airstrikes?|strikes?|attacks?|attacked|invasion|invades?"),
    ("mandato", r"mandato|mandate|retirada|withdraw\w*|finul|unifil"),
    ("acuerdo", r"firma[n]?|firmo|acuerdo|acuerdos|tratado|treaty|signs?|signed|deal|agreement|sanctions?|sanciones|decreto|ley|law"),
    ("despliegue", r"desplieg\w*|deploy\w*|tropas|troops"),
    ("restricción", r"restric\w*|arancel\w*|tariffs?|bans?|prohibe|suspende|suspends?"),
]
_DUDAS = re.compile(r"\b(niega\w*|no|denies|not|desmiente\w*|afirma\w*|dice[n]?|habria|podria[n]?|firmara|cerrara|if|may|could|will|would|rumou?rs?|claims?|warns?|amenaza\w*|advierte\w*|segun|says?|plans?|announce\w*|anuncia\w*|reportedly|alleged\w*)\b")


def seleccion_v2(noticias, filas, ahora, ventana=24):
    grupos = {}
    asignacion = {}
    for fila in filas:
        for x in fila["titulares"]:
            asignacion.setdefault(id(x), fila)
    for x in noticias:
        marca = x["fecha"]
        if not marca or not (dt.timedelta(0) <= ahora - marca <= dt.timedelta(hours=ventana)):
            continue
        if not re.match(r"^https?://[^\s]+$", x["enlace"], re.I):
            continue
        texto, medio = identidad(x)
        if not texto or re.search(r"\b(football|soccer|futbol|tenis|nba)\b", texto):
            continue
        fila = asignacion.get(id(x))
        tema = fila["nombre"] if fila else "Emergente"
        for nombre, exp in [("Líbano", r"liban\w*|lebanon|unifil|finul|beirut"),
                            ("Gaza", "gaza"), ("Ormuz", "ormuz|hormuz")]:
            if re.search(r"\b(" + exp + r")\b", texto):
                tema = nombre
                break
        accion = next((nom for nom, exp in _ACCIONES if re.search(r"\b(" + exp + r")\b", texto)), "contexto")
        if tema == "Emergente" and not re.search(r"\b(guerra|militar\w*|military|frontera\w*|diplom\w*|nuclear|otan|nato|embajad\w*|army|war|presiden\w*|ejercito|golpe de estado|missile\w*|tropas|troops|sanciones|sanctions|minister\w*)\b", texto):
            continue
        palabras = {w for w in texto.split() if len(w)>3 and w not in
                    {"from","with","that","after","para","entre","ante","como","says","sobre","contra","tras","este","esta","desde"}}
        duda = bool(_DUDAS.search(texto) or "?" in x["titulo"])
        registro = {"titulo": x["titulo"], "fuente": x["fuente"], "enlace": x["enlace"],
                    "origen": medio, "fecha": marca.isoformat(), "atribuir": duda}
        lista = grupos.setdefault((tema, accion), [])
        for g in lista:
            comunes = len(g["palabras"] & palabras)
            if texto in g["textos"] or (comunes >= 3 and comunes >= .58 * max(len(palabras), len(g["palabras"]))
                    and abs((marca-g["hora"]).total_seconds()) < 28800):
                break
        else:
            g = dict(palabras=palabras, textos=set(), medios=set(), refs=[], hora=marca, fila=fila)
            lista.append(g)
        if texto in g["textos"] or medio in g["medios"] or any(a["enlace"] == registro["enlace"] for a in g["refs"]):
            continue
        g["textos"].add(texto)
        g["medios"].add(medio)
        g["refs"].append(registro)
        g["hora"] = max(g["hora"], marca)

    candidatos = []
    for (tema, accion), lista in grupos.items():
        for g in lista:
            fila = g["fila"] or {}
            p = fila.get("puntuacion", {})
            refs = g["refs"]
            horas = (ahora-g["hora"]).total_seconds()/3600
            grave = accion in {"tregua","cierre","ruptura","ataque"}
            directas = [a for a in refs if not a["atribuir"] and a["origen"] != "agregador"
                        and (ahora-dt.datetime.fromisoformat(a["fecha"])).total_seconds() <= 10800]
            p1 = grave and tema != "Emergente" and horas <= 2 and len(directas) >= 2
            puntos = {"actualidad": round(25*max(0,1-horas/24)), "titulares_distintos": min(25,10*len(refs)),
                      "accion": 20 if accion != "contexto" else 0, "tema": 10 if tema != "Emergente" else 0,
                      "urgencia": 10 if grave else 0, "formulacion_directa": 10 if any(not a["atribuir"] for a in refs) else 0}
            nota = sum(puntos.values())
            nivel = 1 if p1 else 2 if nota>=70 else 3 if nota>=48 else 4 if nota>=28 else 5
            if all(a["atribuir"] for a in refs):
                nivel = max(nivel,3)
            candidatos.append(dict(id=fila.get("id","emergente"), nombre=tema, hecho=refs[0]["titulo"],
                tipo=accion, prioridad="P"+str(nivel), nota=nota, desglose=puntos, total_hoy=p.get("total",0),
                carril_hoy=p.get("carril","vigilar"), subida=0, titulares=refs[:4],
                motivos=[accion, f"{horas:.1f} h desde publicación", f"orígenes estimados: {len(refs)}",
                         "Verificar hechos y fuentes antes de publicar"]))
    candidatos.sort(key=lambda c:(c["prioridad"],-c["nota"],-c["total_hoy"]))
    # Una sola plaza por tema y tipo de hecho. Las demás versiones siguen
    # consultables en candidatos, incluso si tienen cifras incompatibles.
    top = []
    claves = set()
    for c in candidatos:
        if c["prioridad"] not in ("P1", "P2", "P3"):
            continue
        clave = (c["nombre"], c["tipo"])
        if clave in claves and c["prioridad"] != "P1":
            continue
        claves.add(clave)
        top.append(c)
        if len(top) == 8:
            break
    short = {**(top[0] if top else {"id":None,"nombre":None,"titulares":[]}),
             "alternativas":top[1:3], "reservas":top[3:8]}
    return short, candidatos

# ---------------------------------------------------------------- informe
def informe_html(fecha: str, filas: list[dict], emergentes: list, caidos: list, n_total: int,
                 n_feeds: int, avisos: list[str] = (), semana: dict | None = None,
                 mercados: list[dict] = (), short: dict | None = None, fecha_d: dt.date | None = None,
                 ventana: int = 24) -> str:
    e = html.escape
    nombres_m = {m["id"]: m["id"].upper() for m in mercados}
    color = {"VÍDEO LARGO": "#0b6e4f", "vertical reactivo": "#b26b00", "vigilar": "#666", "sin novedades": "#999"}

    def ratio(r):
        if r is None:
            return "—"
        flecha = "▲" if r >= 1.5 else ("▼" if r < 0.7 else "▬")
        return f"{flecha} {r:.2f}×"

    def interes(p):
        cuotas = p.get("cuotas_mercado") or {}
        if not cuotas:
            return ""
        partes = " · ".join(f'<span class="{"hot" if v >= 0.10 else ("warm" if v >= 0.04 else "")}">'
                            f'{e(nombres_m.get(m, m.upper()))} {v * 100:.0f}%</span>' for m, v in cuotas.items())
        return f'<p class="meta">Interés por mercado (sección Internacional): {partes}</p>'

    def fila_rank(i, r):
        flecha = "▲" if r["tendencia"] >= 0.5 else ("▼" if r["tendencia"] <= -0.5 else "▬")
        return (f"<tr><td>{i}</td><td>{e(r['nombre'])}</td><td>{r['nota']:.1f}</td><td>{r['media']:.1f}</td>"
                f"<td>{r['dias_con_noticias']}</td><td>{r['dias_video_largo']}</td><td>{flecha}</td>"
                f"<td>{e(r['carril_hoy'])}</td></tr>")

    bloque_short = ""
    if short and short.get("id"):
        tit = "".join(f'<li><a href="{e(x["enlace"])}" target="_blank" rel="noopener">{e(x["titulo"])}</a>'
                      f' <span class="src">{e(x["fuente"])}</span></li>' for x in short["titulares"])
        alts = "".join(f"<li>{e(a['nombre'])} · {a['prioridad']} · {a['nota']}/100 · <a href=\"{e(a['titulares'][0]['enlace'])}\">{e(a['hecho'])}</a> <span class='src'>({'; '.join(e(m) for m in a['motivos'])})</span></li>"
                       for a in short["alternativas"]) or "<li>Sin alternativas claras.</li>"
        reservas = "".join(f'<li><a href="{e(a["titulares"][0]["enlace"])}">{e(a["hecho"])}</a> · {a["prioridad"]} · {a["nota"]}/100</li>' for a in short["reservas"])
        bloque_short = f"""
<section class="rec short">
  <h2>Radar 2.0 · Short de hoy · {short["prioridad"]} · {short["nota"]}/100</h2>
  <p class="big">{e(short["nombre"])}</p>
  <p class="src">Por qué: {"; ".join(e(m) for m in short["motivos"])} · dossier {short["total_hoy"]}/25</p>
  <h3>La noticia</h3><ul>{tit}</ul>
  <h3>Si no te convence, alternativas</h3><ul>{alts}</ul>
  <h3>Reservas</h3><ul>{reservas}</ul>
</section>"""

    bloque_semana = ""
    if semana and semana["recomendado"]:
        rec = semana["recomendado"]
        dias_dom = (6 - fecha_d.weekday()) if fecha_d else None
        cuando = ("es hoy" if dias_dom == 0 else "es mañana" if dias_dom == 1
                  else f"faltan {dias_dom} días" if dias_dom is not None else "")
        shorts = "".join(f"<li>{e(r['nombre'])} <span class='src'>(hoy: {e(r['carril_hoy'])})</span></li>"
                         for r in semana["shorts"]) or "<li>Sin candidatos claros.</li>"
        filas_r = "".join(fila_rank(i, r) for i, r in enumerate(semana["ranking"], 1))
        aviso_dias = ("" if semana["dias"] >= 5 else
                      f"<p class='src'>Solo hay {semana['dias']} día(s) de datos: la recomendación gana fiabilidad "
                      "a medida que se acumulan informes.</p>")
        bloque_semana = f"""
<section class="rec">
  <h2>Vídeo largo del domingo · {cuando}</h2>
  <p class="big">{e(rec["nombre"])}</p>
  <p class="src">Últimos {semana["dias"]} días ({e(semana["desde"])} → {e(semana["hasta"])}) · nota {rec["nota"]:.1f}
     · {rec["dias_video_largo"]} día(s) en carril de vídeo largo · {rec["menciones_semana"]} noticias</p>
  {aviso_dias}
  <h3>Otros temas fuertes de la semana</h3><ul>{shorts}</ul>
  <details><summary>Ranking de los últimos {semana["dias"]} días</summary>
  <table class="rk"><tr><th>#</th><th>Conflicto</th><th>Nota</th><th>Media /25</th><th>Días con noticias</th>
  <th>Días vídeo largo</th><th>Tendencia</th><th>Hoy</th></tr>{filas_r}</table></details>
</section>"""

    tarjetas = []
    for f in filas:
        p = f["puntuacion"]
        titulares = "".join(
            f'<li><a href="{e(x["enlace"])}" target="_blank" rel="noopener">{e(x["titulo"])}</a>'
            f' <span class="src">{e(x["fuente"])}</span></li>' for x in f["titulares"][:6])
        tarjetas.append(f"""
<section class="card">
  <header><h2>{e(f["nombre"])}</h2>
    <span class="tag" style="background:{color[p["carril"]]}">{e(p["carril"])}</span>
    <span class="total">{p["total"]}/25</span></header>
  <table class="sc"><tr>
    <td>Tracción<b>{p["traccion"]}</b></td><td>Audiencia internacional<b>{p.get("audiencia", p.get("impacto_hispano"))}</b></td>
    <td>Mapa<b>{p["mapa"]}</b></td><td>Durabilidad<b>{p["durabilidad"]}</b></td>
    <td>Seguridad anuncios<b>{p["seguridad_anuncios"]}</b></td></tr></table>
  <p class="meta">{p["menciones"]} noticias · {p["fuentes"]} fuentes · GDELT {ratio(p["gdelt_ratio"])}
     · Wikipedia ES {ratio(p["wikipedia_ratio"])}
     {"· ⚠️ lenguaje gráfico en titulares" if p["alertas_graficas"] >= 2 else ""}</p>
  {interes(p)}
  <ul>{titulares or "<li>Sin titulares en la ventana.</li>"}</ul>
</section>""")

    emerg = "".join(f"<li><b>{e(pais)}</b> — {c} noticias fuera de los dossiers</li>" for pais, c in emergentes) \
        or "<li>Nada destacable.</li>"
    caid = "".join(f"<li>{e(n)}: <code>{e(err)}</code></li>" for n, err in caidos) or "<li>Ninguna.</li>"
    caid += "".join(f"<li>{e(a)}</li>" for a in avisos)

    return f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Radar geopolítico · {fecha}</title>
<style>
:root{{--bg:#f6f5f1;--fg:#1d1d1b;--mut:#6b6b66;--card:#fff;--line:#e3e1da}}
@media (prefers-color-scheme:dark){{:root{{--bg:#151514;--fg:#ecebe6;--mut:#9c9b95;--card:#1f1f1d;--line:#33322f}}}}
body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}}
main{{max-width:980px;margin:0 auto;padding:28px 18px 60px}}
h1{{font-size:26px;margin:0 0 4px}} .sub{{color:var(--mut);margin:0 0 22px}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px;margin:0 0 14px}}
.card header{{display:flex;align-items:center;gap:10px;flex-wrap:wrap}}
.card h2{{font-size:18px;margin:0;flex:1}}
.tag{{color:#fff;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:600}}
.total{{font-weight:700;font-variant-numeric:tabular-nums}}
.sc{{width:100%;border-collapse:collapse;margin:10px 0 4px;font-size:12px;color:var(--mut)}}
.sc td{{border:1px solid var(--line);padding:6px;text-align:center}}
.sc b{{display:block;font-size:17px;color:var(--fg)}}
.meta{{color:var(--mut);font-size:13px;margin:6px 0}}
ul{{margin:6px 0 0;padding-left:18px}} li{{margin:3px 0}}
a{{color:inherit}} .src{{color:var(--mut);font-size:12px}}
.box{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin:22px 0 0}}
.box h3{{margin:0 0 6px;font-size:15px}}
.rec{{background:var(--card);border:2px solid #0b6e4f;border-radius:12px;padding:16px 18px;margin:0 0 22px}}
.rec h2{{font-size:14px;margin:0;text-transform:uppercase;letter-spacing:.04em;color:#0b6e4f}}
.short{{border-color:#b26b00}} .short h2{{color:#b26b00}}
.rec h3{{font-size:14px;margin:12px 0 2px}} .big{{font-size:24px;font-weight:700;margin:4px 0}}
.rk{{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}}
.rk td,.rk th{{border-bottom:1px solid var(--line);padding:5px 6px;text-align:left}}
.hot{{font-weight:700;color:#0b6e4f}} .warm{{font-weight:600}}
</style></head><body><main>
<h1>Radar geopolítico · {fecha}</h1>
<p class="sub">{n_total} noticias de {n_feeds} fuentes en las últimas {ventana} horas. Ordenado por puntuación
(≥17 vídeo largo · 12–16 vertical reactivo). Las puntuaciones son una guía: verifica antes de guionizar.</p>
{bloque_short}
{bloque_semana}
{"".join(tarjetas)}
<div class="box"><h3>Temas emergentes (fuera de tus dossiers)</h3><ul>{emerg}</ul></div>
<div class="box"><h3>Fuentes que fallaron hoy y avisos</h3><ul>{caid}</ul></div>
<div class="box"><h3>Antes de guionizar</h3><ol>
<li>¿Dos fuentes independientes confirman el hecho?</li>
<li>¿Has leído el documento primario (tratado, comunicado, resolución)?</li>
<li>¿Fecha y lugar confirmados?</li><li>¿Cada cifra tiene fuente?</li>
<li>¿Separas hecho / afirmación de una parte / análisis?</li></ol></div>
</main></body></html>"""


# ---------------------------------------------------------------- main
def main() -> None:
    ap = argparse.ArgumentParser(description="Radar de geopolítica")
    ap.add_argument("--config", default=str(AQUI / "config.json"))
    ap.add_argument("--salida", default=str(AQUI / "informes"))
    ap.add_argument("--sin-senales", action="store_true", help="no consultar GDELT ni Wikipedia")
    args = ap.parse_args()

    cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))
    ua = cfg["user_agent"]
    ahora = dt.datetime.now(dt.timezone.utc)
    limite = ahora - dt.timedelta(hours=cfg["ventana_horas"])

    # Sección Internacional de Google News de cada mercado: mide qué interesa en cada país
    feeds_mercado = [{
        "nombre": f"Google News {m['nombre']} (Internacional)",
        "url": ("https://news.google.com/rss/headlines/section/topic/WORLD?"
                + urllib.parse.urlencode({"hl": m["hl"], "gl": m["gl"], "ceid": m["ceid"]})),
        "idioma": m["hl"][:2], "tipo": "mercado", "mercado": m["id"]} for m in cfg.get("mercados", [])]
    todas = cfg["feeds"] + feeds_mercado

    with ThreadPoolExecutor(max_workers=8) as ex:
        resultados = list(ex.map(lambda f: leer_feed(f, ua), todas))

    caidos = [(f["nombre"], err) for f, _, err in resultados if err]
    vistos, noticias = set(), []
    for _, items, _ in resultados:
        for x in items:
            clave = identidad(x)[0]
            if not clave or clave in vistos or not x["fecha"] or not limite <= x["fecha"] <= ahora or not re.match(r"^https?://[^\s]+$", x["enlace"], re.I):
                continue
            vistos.add(clave)
            noticias.append(x)

    excluir = cfg.get("excluir", [])
    descartadas = [x for x in noticias if coincide(x, excluir)]
    noticias = [x for x in noticias if not coincide(x, excluir)]

    # Por mercado se cuenta cada sección completa (sin quitar duplicados entre países)
    if not noticias:
        raise SystemExit("Sin entradas vigentes. Se conserva el último informe.")
    por_mercado: dict[str, list[dict]] = {}
    for f, items, err in resultados:
        if f.get("mercado") and not err:
            por_mercado[f["mercado"]] = [x for x in items if x["fecha"] and limite <= x["fecha"] <= ahora
                                         and not coincide(x, excluir)]
    por_mercado = {m: v for m, v in por_mercado.items() if v}

    asignadas: set[int] = set()
    por_conf = {}
    for c in cfg["conflictos"]:
        lst = [x for x in noticias if coincide(x, c["claves"])]
        asignadas.update(id(x) for x in lst)
        lst.sort(key=lambda x: (x["tipo"] in ("oficial", "think_tank"),
                                x["fecha"] or limite), reverse=True)
        por_conf[c["id"]] = lst
    max_menc = max((len(v) for v in por_conf.values()), default=0)

    filas = []
    fallos_gdelt, gdelt_activo = 0, not args.sin_senales
    for c in cfg["conflictos"]:
        gd = wk = None
        if not args.sin_senales and por_conf[c["id"]]:
            if gdelt_activo:
                gd = senal_gdelt(c["gdelt"], ua)
                time.sleep(5.5)  # GDELT pide ≥5 s entre consultas
                fallos_gdelt = 0 if gd is not None else fallos_gdelt + 1
                if fallos_gdelt >= 2:  # no responde hoy: no bloquear el radar esperándolo
                    gdelt_activo = False
                    AVISOS.append("GDELT no responde hoy: la tracción se calcula sin esa señal "
                                  "en el resto de conflictos.")
            wk = senal_wikipedia(c["wikipedia_es"], ua)
        cuotas = {m: sum(coincide(x, c["claves"]) for x in v) / len(v) for m, v in por_mercado.items()}
        filas.append({"id": c["id"], "nombre": c["nombre"],
                      "puntuacion": puntuar(c, cfg, por_conf[c["id"]], gd, wk, max_menc, cuotas),
                      "titulares": por_conf[c["id"]]})
    rango = {"VÍDEO LARGO": 3, "vertical reactivo": 2, "vigilar": 1, "sin novedades": 0}
    filas.sort(key=lambda f: (rango[f["puntuacion"]["carril"]], f["puntuacion"]["total"],
                              f["puntuacion"]["traccion"], f["puntuacion"]["menciones"]), reverse=True)

    # Emergentes: países que aparecen en noticias que no encajan en ningún dossier
    cont = Counter()
    for x in noticias:
        if id(x) in asignadas:
            continue
        t = " " + normalizar(x["titulo"]) + " "
        for p in cfg["paises"]:
            variantes = p.split("|")
            if any(re.search(r"\b" + re.escape(normalizar(v.strip())) + r"\b", t) for v in variantes):
                cont[variantes[0].strip().capitalize()] += 1
    emergentes = [(p, c) for p, c in cont.most_common(8) if c >= 2]

    fecha = ahora.astimezone(ZoneInfo("Europe/Madrid")).strftime("%Y-%m-%d")
    salida = Path(args.salida)
    salida.mkdir(parents=True, exist_ok=True)
    semana = ranking_semanal(salida, fecha, filas)
    short, candidatos = seleccion_v2(noticias, filas, ahora, cfg["ventana_horas"])
    tracciones = {}
    for delta in (1, 2, 3):
        dia = dt.date.fromisoformat(fecha) - dt.timedelta(days=delta)
        try:
            previo = json.loads((salida / f"radar-{dia}.json").read_text(encoding="utf-8"))
            for f in previo["conflictos"]:
                tracciones.setdefault(f["id"], []).append(f["puntuacion"]["traccion"])
        except (OSError, ValueError, KeyError, TypeError):
            continue
    actuales = {f["id"]: f["puntuacion"]["traccion"] for f in filas}
    for c in candidatos:
        previa = tracciones.get(c["id"])
        if previa and c["id"] in actuales:
            c["subida"] = round(actuales[c["id"]] - statistics.mean(previa), 2)
    if short.get("id"):
        short["subida"] = candidatos[0]["subida"]
    if not short["id"]:
        AVISOS.append("Sin candidato suficiente. Revisar fuentes directas.")
    if any(f["puntuacion"]["menciones"] and f["puntuacion"]["gdelt_ratio"] is None for f in filas):
        AVISOS.append("Cobertura GDELT incompleta. La selección de hechos se calcula por separado.")
    (salida / f"radar-{fecha}.html").write_text(
        informe_html(fecha, filas, emergentes, caidos, len(noticias), len(todas) - len(caidos), AVISOS,
                     semana, cfg.get("mercados", []), short, dt.date.fromisoformat(fecha), cfg["ventana_horas"]),
        encoding="utf-8")
    (salida / "ranking-semanal.json").write_text(json.dumps(semana, ensure_ascii=False, indent=1),
                                                 encoding="utf-8")

    def ser(x):
        return {**x, "fecha": x["fecha"].isoformat() if x["fecha"] else None}
    datos = {"version_radar":"2.0", "escala_short":100, "candidatos":candidatos[:24],
             "corte":ahora.isoformat(),"fecha": fecha, "generado": dt.datetime.now(dt.timezone.utc).isoformat(), "noticias_totales": len(noticias),
             "fuentes_caidas": caidos, "avisos": AVISOS, "emergentes": emergentes, "semana": semana, "short_del_dia": short,
             "conflictos": [{**f, "titulares": [ser(x) for x in f["titulares"][:12]]} for f in filas]}
    (salida / f"radar-{fecha}.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1),
                                                encoding="utf-8")

    print(f"Descartadas por la lista 'excluir': {len(descartadas)}")
    print(f"Noticias: {len(noticias)} · fuentes OK: {len(todas) - len(caidos)}/{len(todas)}")
    if short.get("id"):
        print(f"Short de hoy: {short['nombre']}  ({'; '.join(short['motivos'])})")
        print("  Alternativas: " + ", ".join(a["nombre"] for a in short["alternativas"]))
    if semana["recomendado"]:
        print(f"Vídeo largo recomendado ({semana['dias']} días): {semana['recomendado']['nombre']}")
        print("Otros temas fuertes de la semana: " + ", ".join(r["nombre"] for r in semana["shorts"]))
    for f in filas[:8]:
        p = f["puntuacion"]
        print(f"  {p['total']:>2}/25  {p['carril']:<18} {f['nombre']}  ({p['menciones']} noticias)")
    for n, err in caidos:
        print(f"  [fuente caída] {n}: {err}")
    for a in AVISOS:
        print(f"  [aviso] {a}")
    print(f"Informe: {salida / f'radar-{fecha}.html'}")


if __name__ == "__main__":
    main()
