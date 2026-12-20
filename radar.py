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
        f = f.replace(tzinfo=dt.timezone.utc)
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


def puntuar(conf: dict, cfg: dict, noticias: list[dict], gdelt: float | None,
            wiki: float | None, max_menciones: int) -> dict:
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

    es = sum(1 for x in noticias if x["idioma"] == "es")
    impacto = min(5, conf["impacto_hispano"] + (1 if n and es / n >= 0.5 else 0))

    textos = " \n ".join(texto_de(x) for x in noticias)
    mapa = min(5, conf["mapa"] + (1 if any(patron(p).search(textos) for p in cfg["palabras_mapa"]) else 0))
    graficas = sum(len(patron(p).findall(textos)) for p in cfg["palabras_graficas"])
    seguridad = max(1, conf["seguridad_anuncios"] - (1 if graficas >= 2 else 0))

    total = traccion + impacto + mapa + conf["durabilidad"] + seguridad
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
    return {"traccion": traccion, "impacto_hispano": impacto, "mapa": mapa,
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


# ---------------------------------------------------------------- informe
def informe_html(fecha: str, filas: list[dict], emergentes: list, caidos: list, n_total: int,
                 n_feeds: int, avisos: list[str] = ()) -> str:
    e = html.escape
    color = {"VÍDEO LARGO": "#0b6e4f", "vertical reactivo": "#b26b00", "vigilar": "#666", "sin novedades": "#999"}

    def ratio(r):
        if r is None:
            return "—"
        flecha = "▲" if r >= 1.5 else ("▼" if r < 0.7 else "▬")
        return f"{flecha} {r:.2f}×"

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
    <td>Tracción<b>{p["traccion"]}</b></td><td>Impacto hispano<b>{p["impacto_hispano"]}</b></td>
    <td>Mapa<b>{p["mapa"]}</b></td><td>Durabilidad<b>{p["durabilidad"]}</b></td>
    <td>Seguridad anuncios<b>{p["seguridad_anuncios"]}</b></td></tr></table>
  <p class="meta">{p["menciones"]} noticias · {p["fuentes"]} fuentes · GDELT {ratio(p["gdelt_ratio"])}
     · Wikipedia ES {ratio(p["wikipedia_ratio"])}
     {"· ⚠️ lenguaje gráfico en titulares" if p["alertas_graficas"] >= 2 else ""}</p>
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
</style></head><body><main>
<h1>Radar geopolítico · {fecha}</h1>
<p class="sub">{n_total} noticias de {n_feeds} fuentes en las últimas horas. Ordenado por puntuación
(≥17 vídeo largo · 12–16 vertical reactivo). Las puntuaciones son una guía: verifica antes de guionizar.</p>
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

    with ThreadPoolExecutor(max_workers=8) as ex:
        resultados = list(ex.map(lambda f: leer_feed(f, ua), cfg["feeds"]))

    caidos = [(f["nombre"], err) for f, _, err in resultados if err]
    vistos, noticias = set(), []
    for _, items, _ in resultados:
        for x in items:
            clave = normalizar(x["titulo"])[:90]
            if clave in vistos or (x["fecha"] and x["fecha"] < limite):
                continue
            vistos.add(clave)
            noticias.append(x)

    excluir = cfg.get("excluir", [])
    descartadas = [x for x in noticias if coincide(x, excluir)]
    noticias = [x for x in noticias if not coincide(x, excluir)]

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
        filas.append({"id": c["id"], "nombre": c["nombre"],
                      "puntuacion": puntuar(c, cfg, por_conf[c["id"]], gd, wk, max_menc),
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

    fecha = ahora.astimezone().strftime("%Y-%m-%d")
    salida = Path(args.salida)
    salida.mkdir(parents=True, exist_ok=True)
    (salida / f"radar-{fecha}.html").write_text(
        informe_html(fecha, filas, emergentes, caidos, len(noticias), len(cfg["feeds"]) - len(caidos), AVISOS),
        encoding="utf-8")

    def ser(x):
        return {**x, "fecha": x["fecha"].isoformat() if x["fecha"] else None}
    datos = {"fecha": fecha, "generado": ahora.isoformat(), "noticias_totales": len(noticias),
             "fuentes_caidas": caidos, "avisos": AVISOS, "emergentes": emergentes,
             "conflictos": [{**f, "titulares": [ser(x) for x in f["titulares"][:12]]} for f in filas]}
    (salida / f"radar-{fecha}.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1),
                                                encoding="utf-8")

    print(f"Descartadas por la lista 'excluir': {len(descartadas)}")
    print(f"Noticias: {len(noticias)} · fuentes OK: {len(cfg['feeds']) - len(caidos)}/{len(cfg['feeds'])}")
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
