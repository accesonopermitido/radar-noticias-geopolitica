# Radar geopolítico

Detecta cada día qué conflictos están ganando tracción, mide cuánto interesan en cada mercado al que quieres llegar con el vídeo traducido (España, México/LatAm, EE. UU., Reino Unido, Francia, Italia, Portugal y Alemania) y **recomienda el tema del vídeo largo** a partir de los últimos 7 días.

## Qué hace

1. Lee ~17 fuentes RSS: prensa internacional (BBC, Guardian, Al Jazeera, El País, France 24, DW), agregadores de Google News (ES, MX, EN con Reuters/AP), fuentes oficiales (ONU, ReliefWeb) y think tanks (Crisis Group, Elcano, War on the Rocks, Foreign Policy, InSight Crime, El Orden Mundial).
2. Asigna cada noticia a un **dossier de conflicto** (17 configurados en `config.json`).
3. Mide la tracción con tres señales:
   - número de noticias y número de fuentes distintas;
   - **GDELT**: volumen mundial de noticias de los 2 últimos días frente a los 12 anteriores;
   - **Wikipedia en español**: visitas de los 3 últimos días frente a los 14 anteriores, que reflejan la demanda del público hispano.
4. Mide el **interés por mercado**: qué parte de la sección Internacional de Google News de cada país habla de cada conflicto (8 ediciones nacionales).
5. Puntúa cada conflicto de 1 a 5 en cinco criterios: **Tracción · Audiencia internacional · Mapa · Durabilidad · Seguridad de anuncios**.
   - *Audiencia internacional* = 30 % afinidad hispana (tu valor editorial `impacto_hispano`) + 70 % interés medido en los mercados, ponderado por el `peso` de cada mercado en `config.json`.
   - **≥17/25** → tema del VÍDEO LARGO de la semana.
   - **12–16** → vertical reactivo (24–48 h).
   - **<12** → vigilar.
6. **Ranking de 7 días**: combina el informe de hoy con los de los 6 días anteriores (puntuación media, constancia, días en carril de vídeo largo y tendencia) y recomienda **el tema del vídeo largo** y **3 candidatos a Shorts**. Aparece arriba del todo en el informe y en `informes/ranking-semanal.json`.
7. Detecta **temas emergentes**: países que aparecen en noticias que no encajan en ningún dossier. Sirve para saber cuándo abrir un dossier nuevo.
8. Avisa si los titulares usan lenguaje gráfico. Esos temas tienen riesgo de anuncios limitados, así que convienen mapas y análisis, no imágenes.

## Uso

```bash
python3 radar.py
```

Genera `informes/radar-AAAA-MM-DD.html` (el informe) y `.json` (los datos, para que Claude proponga ángulos y títulos). Solo necesita Python 3.9 o superior, sin instalar nada.

- `--sin-senales` → solo RSS, más rápido (sin GDELT ni Wikipedia).
- `--salida carpeta` → cambia dónde se guardan los informes.

## Personalizar

Todo está en `config.json`:
- **feeds**: añade o quita fuentes. Si una cae, el radar sigue funcionando y la lista en el informe.
- **mercados**: los países a los que traduces el vídeo y su `peso` (1 = máxima prioridad). Para añadir uno, copia una línea y cambia `hl`, `gl` y `ceid` (los parámetros de idioma y país de Google News).
- **conflictos**: palabras clave en español, inglés, francés, italiano, portugués y alemán, sin tildes y en minúsculas. Cada clave es una **palabra completa** (admite plural): `mali` no salta con «Somalia» ni `niger` con «Nigeria». Termínala en `*` para aceptar cualquier palabra que empiece así: `ucrania*` encuentra «ucraniano», «ucranianas»…; consulta GDELT, artículos de Wikipedia y tus **valores base editoriales** (impacto hispano, mapa, durabilidad, seguridad de anuncios). Ajústalos con tus métricas: si los vídeos sobre Sudán retienen bien, sube su impacto.

## Flujo recomendado

Radar diario → Claude lee el `.json` y propone ángulos (gancho, título y miniatura) → **tú verificas** con la lista de comprobación del final del informe → guion.

## Robustez

- Si una fuente cae, el radar sigue y la lista en el informe.
- Si GDELT no responde en dos conflictos seguidos, se salta el resto del día (lo avisa) para no tardar media hora.
- Wikimedia limita las ráfagas: el radar espaciará las consultas y reintenta si recibe un 429.
- `excluir` en `config.json` descarta boletines de meteorología, catástrofes naturales y salud que nombran países pero no son geopolítica.
- Un tema solo sale como **VÍDEO LARGO** si además de ≥17 puntos tiene tracción ≥4 y al menos 4 fuentes distintas; como **vertical** si tiene ≥12 y tracción ≥2. Así los valores editoriales no inflan temas sin noticias.

Tarda unos 3–6 minutos (sobre todo por las pausas que piden GDELT y Wikipedia).

## Red (si lo ejecutas en una sesión en la nube de Claude Code)

El entorno tiene que permitir estos dominios (Configuración del entorno → Network access → Allowed domains, dejando marcado «Allow package managers»). Están en `dominios-permitidos.txt`, uno por línea, para copiar y pegar.

En tu ordenador no hace falta nada: basta con `python3 radar.py`.

Si un artículo de Wikipedia de `config.json` no existe, el informe lo avisa en «Fuentes que fallaron hoy y avisos».

## Ejecución diaria en la nube (con el PC apagado)

`.github/workflows/radar.yml` hace que GitHub Actions ejecute el radar cada día a las 06:37 UTC y guarde el informe en `informes/`. Basta con subir esta carpeta a un repositorio de GitHub (puede ser privado). En la pestaña **Actions** puedes lanzarlo a mano con «Run workflow». Para cambiar la hora, edita la línea `cron` (va en hora UTC).

## Límites conocidos

- La edición de EE. UU. de Google News clasifica parte de su política exterior en la sección «U.S.», no en «World». Por eso el interés estadounidense por Cuba, Venezuela o el narco sale más bajo de lo real.
- El ranking semanal necesita varios días de informes para ser fiable: los primeros días lo avisa.
- El radar mide **demanda y cobertura**, no **saturación**: un tema que cubre todo el mundo (p. ej. Ucrania) puntúa alto aunque para un canal nuevo sea más difícil destacar en él. Esa decisión sigue siendo editorial.
