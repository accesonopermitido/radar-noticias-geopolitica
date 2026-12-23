# Producción de Shorts de Tratado Cero

Cada Short tiene su carpeta `AAAA-MM-DD-tema/` con su escena 3D propia.

## Regla de variedad (decisión del canal)
**Cada vídeo tiene que ser distinto.** No hay plantilla fija: cambia el escenario, los objetos, los planos, el ritmo y la estructura según el tema (por ejemplo, un frente de batalla en maqueta, un puerto, una sala del tribunal, un barco, una línea del tiempo física, un globo terráqueo, una ciudad...). No repitas la fórmula «mesa + mapa + pantalla + papel» de los anteriores.

Lo único obligatorio:
1. **Animación 3D** (three.js, render realista).
2. **Subtítulos karaoke** con el mismo estilo: arriba, con banda oscura detrás, palabras en blanco (las que aún no se han dicho, atenuadas). La **palabra clave** va en blanco dentro de un recuadro azul marino (rgba(9,18,34,.92)) con borde azul #3D8BFF de 4 px y dos puntos azules con aro blanco en las esquinas superior izquierda e inferior derecha (como una selección de un editor). La puntuación queda fuera del recuadro. CSS de referencia en `2026-12-23-cuba-guantanamo/scene.html` (`#caps span.k`).

Las carpetas anteriores sirven como kit de piezas (render, subtítulos, mezcla, mapas), no como diseño a copiar.

## Pasos
1. **Tema**: el «Short de hoy» del radar (`../informes/radar-AAAA-MM-DD.json` → `short_del_dia`).
2. **Datos**: verificar cada cifra con 2 fuentes; buscar el «tratado cero» (el acuerdo, frontera o promesa del pasado que explica la noticia).
3. **Guion**: 60–70 s, gancho en segunda persona o con cifra fuerte en los 2 primeros segundos, cierre «Sígueme para ver cómo sigue».
4. **Voz**: ElevenLabs `eleven_v4`, voz Marcos `eEyWolF7iBpMA65GbtAm`, 1 toma (~500 créditos por minuto).
5. **Tiempos**: `ffmpeg -i voz.mp3 -af silencedetect=n=-35dB:d=0.25 -f null -` → segmentos → `caps.py` (subtítulos karaoke) y tiempos de la escena.
6. **Escena**: three.js (`npm i three@0.170.0` en la carpeta o enlace a `node_modules`), `window.renderAt(t)` determinista. Mapas: `marca/recortar-mapa.py` sobre Natural Earth 50m.
7. **Render**: `PORT=8781 node render.js 0 22 0.0333333 frames` (3 procesos en paralelo por tramos), con `NOWM=1` y marca de agua superpuesta al codificar.
8. **Audio**: `python3 ../marca/mezclar.py voz.mp3 sfx.json DURACION mezcla.wav`.
9. **Vídeo** (1 versión, marca @TRATADOCERO):
   `ffmpeg -framerate 30 -i frames/%05d.jpg -i ../marca/wm-ig.png -i mezcla.wav -filter_complex "[0][1]overlay=0:0:enable='lt(t,FIN-4)'[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5:LRA=11 -shortest salida.mp4`

Estilo: fondo #070A10, ámbar #F2B544 = el problema, cian #3BD5FF = datos y rutas, rojo #E4502E solo el punto crítico. Subtítulos arriba (y 140–300, palabra clave en recuadro azul con puntos), marca de agua abajo en el centro (y≈1494), nada importante por debajo de y 1560. Sin caras reales.

## Portada (cada Short)
Una portada 1080×1920 por vídeo: un fotograma limpio de la escena (`NOCAPS=1 NOWM=1 node render.js T T+0.02 1 cv`) + título de 2 líneas en Barlow Condensed 800, con la segunda línea en el recuadro azul con puntos. Plantilla en `marca/portada/` (`cover.html` + `cover.js`). El título queda entre y 300 y 700, dentro del recorte 3:4 de Instagram. Se guarda como `/home/user/tratadocero-reels/AAAA-MM-DD-tema-portada.jpg`.
