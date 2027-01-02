# Producción de Shorts de Tratado Cero

Cada Short tiene su carpeta `AAAA-MM-DD-tema/` con su escena 3D propia.

## Regla de variedad (decisión del canal)
**Cada vídeo tiene que ser distinto.** No hay plantilla fija: cambia el escenario, los objetos, los planos, el ritmo y la estructura según el tema (por ejemplo, un frente de batalla en maqueta, un puerto, una sala del tribunal, un barco, una línea del tiempo física, un globo terráqueo, una ciudad...). No repitas la fórmula «mesa + mapa + pantalla + papel» de los anteriores.

Lo único obligatorio:
1. **Animación 3D** (three.js, render realista).
2. **Subtítulos karaoke** con el mismo estilo: arriba, con banda oscura detrás, palabras en blanco (las que aún no se han dicho, atenuadas). La **palabra clave** va en blanco dentro de un recuadro azul marino (rgba(9,18,34,.92)) con borde azul #3D8BFF de 4 px y dos puntos azules con aro blanco en las esquinas superior izquierda e inferior derecha (como una selección de un editor). La puntuación queda fuera del recuadro. CSS de referencia en `2026-12-23-cuba-guantanamo/scene.html` (`#caps span.k`).

Las carpetas anteriores sirven como kit de piezas (render, subtítulos, mezcla, mapas), no como diseño a copiar.

## Referencias de estilo (aprobadas por el usuario)
Base: el Short de Cuba rehecho (`2026-12-23-cuba-maniobras/`), que gustó. Inspiración: los 3 vídeos de referencia del inicio (@curiosfer, @paralisisaldormir, @lapreviapicks) y los 3 vídeos 3D enviados el 23 dic (autopista low-poly al atardecer, enchufes en un salón, chips y SSD en neón).

Qué copiar de ellos (sin copiar sus personajes ni escenas concretas):
- **Gancho en 0–3 s con la noticia**, no con la anécdota. El primer plano ya muestra el objeto de la noticia en movimiento (barcos, tanques, misiles, líderes en sala sin caras...).
- **La noticia primero**, el «tratado cero» después y rápido (10–15 s), como dato curioso.
- **3D con colores vivos y aspecto realista** (atardeceres, luz cálida, sombras largas). El estudio con degradado y rejilla de neón queda solo como recurso puntual (ver «Realismo de las escenas»).
- **Cámara siempre en movimiento**: travelling, órbitas, persecuciones; cortes en cada frase.
- **Un objeto protagonista por frase**, grande en pantalla: objetos cotidianos para explicar cifras (reloj de arena, calendario, cheque, montones, monedas).
- **Cifras como objetos 3D** o rótulos flotantes con recuadro azul y puntos (contadores que suben, porcentajes grandes); nada de pantallas llenas de texto.
- Rótulos anclados a la pantalla (zona media-alta, debajo de los subtítulos), nunca cortados por los bordes. Letra GRANDE y legible: el recuadro siempre envuelve el título y el subtítulo con margen (función `label()` de `2026-12-23-cuba-maniobras/scene.html`), y nunca tapa la marca de agua.
- **Audio: solo voz + efectos puntuales. Sin ruido ni música de fondo** (`marca/mezclar.py` ya no lo añade).

## Realismo de las escenas (obligatorio desde el 27 dic)
El usuario pidió escenas más realistas, porque en el Short de Hezbolá varias escenas eran «negro, gris y bloques sin sentido»: la pirámide de cubos, los bustos genéricos con aspas sobre pedestales, el edificio sobre un suelo vacío y las cajas en el vacío.

- **Lugares reales, no metáforas abstractas.** Cada frase ocurre en un sitio que existe o podría existir: una calle, un edificio con su entorno, un despacho, un búnker, un puerto, un paisaje o un vehículo. Si hace falta una idea abstracta (cargo, rearme, desarme, presión...), se cuenta con un objeto real en su contexto, por ejemplo:
  - Cargo militar: una sala de mando con mapas en la pared, pantallas, radios y una mesa con documentos.
  - «El tercero que matan»: un tablón de inteligencia con tres fotos-silueta enmarcadas, chinchetas, hilos rojos y una tachada.
  - Gobierno: el edificio real con su calle (coches, palmeras, farolas, banderas, gente en silueta), no un templo suelto.
  - «Sigue armado»: un depósito oculto o un túnel con cajas, focos colgados, cables y humedad.
- **Nada de suelos negros o grises vacíos ni fondos en negro.** Siempre hay un fondo con sentido: cielo, horizonte, ciudad, paredes de la sala o un mapa. Cada plano tiene tres capas (primer término, objeto protagonista y fondo).
- **El estudio de degradado y neón** solo vale como transición breve (como mucho 1 frase por vídeo) y siempre bien vestido: mesa, pantallas y objetos con detalle. Nunca pedestales sueltos con figuras geométricas.
- **Materiales con textura y desgaste:** `PM()` con `noise`/`bump`, suciedad, metal rayado, asfalto, hormigón y madera. Luz de ambiente con `hq.setEnv`, sombras de contacto, niebla o atmósfera, y la hora del día coherente con la noticia.
- **Escala humana:** figuras de personas estilizadas (sin caras reconocibles), coches, farolas o puertas, para que se entienda el tamaño.
- **Detalle pequeño en cada plano:** carteles, cables, antenas, ventanas iluminadas, charcos, señales, papeles y luces.
- **Revisión de fotogramas:** si un plano es sobre todo negro o gris plano, o solo muestra primitivas sin contexto (cubos, esferas, aspas), se rehace antes del render final.

## Acabado: brillos, superposiciones, objetos flotando y sonido (obligatorio desde el 27 dic)
Revisión del usuario al Short de Hezbolá rehecho: «me gusta, hay que seguir mejorando: algunos brillos, cosas que se superponen, cosas que vuelan, quitar los sonidos del fondo».

- **Brillos:** nada quemado en blanco.
  - `glowM` solo para bombillas, pantallas y luces pequeñas, con intensidad ≤ 1,5. Nunca para chinchetas, textos o rutas de mapas: esos van en `PM()` mate con un `emissive` suave (`ei` ≤ 0,4).
  - Los colores claros no pasan de 0xe8 en ningún canal; el papel y los países blancos van en tono crema o gris claro.
  - Ninguna luz apunta de lleno a un papel o una superficie blanca cerca de cámara.
  - Antes del render final, pasa `python3 marca/revisar_quemados.py <carpeta_de_stills> 1.0`: tiene que decir OK.
- **Superposiciones:**
  - Ningún objeto atraviesa a otro (notas sobre fotos, cajas dentro de estanterías, figuras dentro de mesas).
  - Los planos coplanarios se separan al menos 0,02 unidades, para que no parpadeen (z-fighting).
  - Ningún elemento de primer término (postes, estantes, columnas) tapa al protagonista del plano: mueve la cámara o el objeto.
  - Los objetos 3D no se meten detrás de los rótulos.
- **Nada flota:** cada objeto apoya en algo (documentos y papeles sobre la mesa, cajas en el suelo o la estantería, calendarios colgados de un clavo).
  - En los decorados realistas no hay números 3D flotando: las cifras van en el rótulo, en una pantalla o en un cartel del propio decorado.
  - Lo único que vuela es lo que vuela de verdad: aviones, misiles, cascotes de una explosión o pájaros.
- **Bloom y NaN:** `hq.js` limpia los píxeles NaN/Inf antes del bloom (pase SANITIZE). Sin él, un solo píxel inválido salía como una mancha blanca enorme en fotogramas sueltos. Tras el render, compara cada fotograma con sus vecinos para cazar fotogramas sueltos con fallos.
- **Sonido:** solo voz y como mucho 6–8 efectos puntuales en los momentos clave (el impacto del gancho, la entrada del «tratado cero», un golpe o sello importante y el final).
  - Nada de swish en cada cambio de plano, ni ticks, taps o zips seguidos.
  - Volumen de los efectos ≤ 0,35, salvo el impacto del gancho (≤ 0,6).

## Calidad de los objetos (obligatorio desde el 25 dic)
El usuario pidió objetos con la calidad de las referencias. Todas las escenas usan `marca/hq.js` (cópialo junto a `scene.html`):
- Importmap con `"three/addons/": "./node_modules/three/examples/jsm/"` y `import { HQ, rbox, PM, glowM, noiseTex, Fire, Smoke, windowsTex } from './hq.js'`.
- `const hq = HQ(renderer, scene, cam, {env:0.55, bloom:0.55, threshold:1.25})` justo después de crear la cámara. En `renderAt`, usa `hq.render()` en vez de `renderer.render`. Los rótulos de `label()` van a `hq.overlay`, que se dibuja después del bloom para que queden nítidos y blancos.
- Materiales: `PM(color,{r,m,cc,noise,bump})` (físicos, con rugosidad procedural). Nada de `flatShading` en los objetos protagonistas; el low-poly solo en el paisaje del fondo.
- Geometría: `rbox()` (cajas con bordes redondeados), `LatheGeometry` para objetos de revolución (barriles, relojes de arena) y `ExtrudeGeometry` con bisel. Detalles pequeños que venden el objeto: tornillos, ventanas iluminadas (`windowsTex`), tuberías, etiquetas con texto.
- Luz: entorno RoomEnvironment (reflejos) y sombras suaves. En el plató, un foco con sombra y una luz de contorno de color.
- Lo que brilla (luces, neón, fuego) usa `glowM(color, k>1)`: solo eso hace bloom.
- Fuego y humo: `Fire()` y `Smoke()`, con sprites suaves y `update(t,on,k)`. Prohibido hacerlos con conos o icosaedros planos.
- Revisa los fotogramas buscando sobreexposición: si algo sale blanco quemado, baja la luz o `heat`. No subas el bloom.

## Objetos realistas y sin fallos (obligatorio desde el 28 dic)
El usuario quiere objetos al nivel de sus vídeos de referencia (SSD/chips, cargador/enchufes, autopista): con forma de producto real, limpios y sin fallos. La biblioteca está en `marca/modelos/models.js`. Cópiala junto a `scene.html` e impórtala con `import * as MD from './models.js'`.
- **Forma real, no cajas:** cascos y fuselajes por secciones (`loftGeo`, `hullSpec`/`hullMesh`). Incluye cubiertas, barandillas (`railing`), ventanas con marco (`windowBand`), biseles (`rb`) y detalles que venden el objeto: luces de navegación sobre su soporte, botes en sus calzos, ruedas, antenas y radares.
- **Modelos listos:** `blackHawk()`, `seaBase()` (buque base con helipuerto y 4 helicópteros con las ruedas sobre la cubierta), `cruiseShip()` y `phoneRig()`. Para un objeto nuevo, sigue el mismo método y añádelo a la biblioteca.
- **Cada pieza se apoya en la cota de la de abajo.** Calcula la `y` a partir de la superficie (p. ej. `deckTop - floor*escala`); nunca a ojo. Si algo tiene ruedas o patas, deben tocar el suelo.
- **Uniones mecánicas completas:** cada pieza se une a otra con su pieza de unión real; nunca un palo suelto que toca una rueda «de lado».
  - Las ruedas llevan eje, buje y horquilla o brazos a ambos lados.
  - Los amortiguadores son de dos tramos (funda oscura y vástago cromado) y nacen de un soporte o placa anclado al cuerpo.
  - Las luces van sobre su soporte; las antenas, sobre su base.
- **Coches:** llanta con radios que van del buje al aro, sin salirse al neumático. Disco y pinza detrás. El paso de rueda tiene forro oscuro (`wheelWell`). Ninguna moldura ni barra cruza por delante de la rueda.
- **Personas:** usa siempre `MD.human()`, nunca muñecos de cápsula sin cara.
  - Lleva cara (nariz, ojos, cejas, orejas), pelo o calva, cuello, chaqueta o camiseta, manos y zapatos.
  - Las articulaciones son esferas del mismo radio que el miembro.
  - Tiene las poses `stand`, `sit` (asiento a 0,5 m) y `walk`.
- **Vegetación:** usa `MD.palm()` (tronco anillado y curvo, hojas pinnadas, cocos) y `MD.tree()` (ramas con copa irregular). Nunca hojas hechas con cajas ni árboles de tres esferas.
- **Sillas y mesas:** usa `MD.chair()` y `MD.seated()`.
  - La persona se apoya en el asiento.
  - Las manos van sobre los muslos (`hands:'lap'`) o sobre la mesa (`hands:'table'`, tablero a 0,76 m).
  - Las rodillas van bajo el tablero: las mesas llevan tablero fino, patas y panel retranqueado, nunca un bloque macizo.
  - Nadie se sienta sin silla.
  - Micrófonos con `MD.deskMic()` y tarjetones con `MD.tentCard()`.
- **Escalerillas y puertas:** usa `MD.airstair()`, colocada con `userData.door` del avión: la plataforma toca la puerta a la altura del umbral.
- **Revisión de cerca (obligatoria, para TODOS los objetos, no solo los que señale el usuario):** antes del render final, revisa con `dbg.js` (cámara de revisión `window.DBG`) cada grupo de objetos en contacto, desde 1–3 m: personas con sillas o mesas, filas y grupos, vehículos con el suelo y los bordillos, escaleras con puertas, objetos sobre mesas.
  - Busca piezas que atraviesan otras, que flotan o que se hunden en aceras o mesas.
  - Busca personas solapadas (separación ≥0,6 m) y uniones sin pieza real.
  - Revisa también el modelo visto desde todos los ángulos de cámara del vídeo (p. ej. un avión visto de frente).
  - Si un objeto se ve tosco de cerca, mejóralo en `models.js` antes de usarlo.
- **Recorridos de vehículos:** si un coche cruza una acera, la acera lleva vado a ras de calzada. Ninguna rueda se hunde en un bordillo ni en el suelo.
  - Revisa siempre las uniones con un plano muy cercano en el banco de pruebas (ver `marca/modelos/uniones.jpg`).
- **Nada atraviesa nada:** ni objetos entre sí ni contra paredes, suelos o el agua. Los detalles pegados a una superficie (números, ventanas, ojos de buey) van a 6–12 mm de ella, con `polygonOffset` si hace falta.
- **Colores de pintura reales:** blanco ≤ `#dcdad4` y claridad del material ≤ 0,5. Así el blanco no se quema.
- **Banco de pruebas antes de montar el vídeo:** con `node sr.js trabajos.json` (`showroom.html`), renderiza cada modelo nuevo de cerca y de lejos y ejecuta `audit()`. `audit()` lista las piezas cuyas cajas se solapan más de un 25 %: revisa una a una que sean uniones a propósito (soporte + luz, mástil + plataforma). Luego pasa `revisar_quemados.py`.
- La prueba del 26 dic (olas Gerstner, reflejos, luz volumetrica, gradación) **no** es el estilo por defecto. Úsala solo si el usuario lo pide.

## Pasos
1. **Tema**: el «Short de hoy» del radar (`../informes/radar-AAAA-MM-DD.json` → `short_del_dia`).
2. **Datos**: verificar cada cifra con 2 fuentes; buscar el «tratado cero» (el acuerdo, frontera o promesa del pasado que explica la noticia).
3. **Guion**: 40–50 s, según «Qué funciona» (abajo): el hecho en los 3 primeros segundos y el tratado cero dentro de la noticia.
4. **Voz**: ElevenLabs `eleven_v4`, voz Marcos `eEyWolF7iBpMA65GbtAm`, 1 toma (~500 créditos por minuto).
5. **Tiempos**: `ffmpeg -i voz.mp3 -af silencedetect=n=-35dB:d=0.25 -f null -` → segmentos → `caps.py` (subtítulos karaoke) y tiempos de la escena.
6. **Escena**: three.js (`npm i three@0.170.0` en la carpeta o enlace a `node_modules`), `window.renderAt(t)` determinista. Mapas: `marca/recortar-mapa.py` sobre Natural Earth 50m.
7. **Render**: `PORT=8781 node render.js 0 22 0.0333333 frames` (3 procesos en paralelo por tramos), con `NOWM=1` y marca de agua superpuesta al codificar.
8. **Audio**: `python3 ../marca/mezclar.py voz.mp3 sfx.json DURACION mezcla.wav` (voz + efectos, sin fondo).
9. **Vídeo** (1 versión, marca @TRATADOCERO):
   `ffmpeg -framerate 30 -i frames/%05d.jpg -i ../marca/wm-ig.png -i mezcla.wav -filter_complex "[0][1]overlay=0:0:enable='lt(t,FIN-4)'[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5:LRA=11 -shortest salida.mp4`

Estilo: fondo #070A10, ámbar #F2B544 = el problema, cian #3BD5FF = datos y rutas, rojo #E4502E solo el punto crítico. Subtítulos arriba (y 140–300, palabra clave en recuadro azul con puntos), marca de agua abajo en el centro (y≈1494), nada importante por debajo de y 1560. Sin caras reales.

## Portada (cada Short)
Una portada 1080×1920 por vídeo: un fotograma limpio de la escena (`NOCAPS=1 NOWM=1 node render.js T T+0.02 1 cv`) + título de 2 líneas en Barlow Condensed 800, con la segunda línea en el recuadro azul con puntos. Plantilla en `marca/portada/` (`cover.html` + `cover.js`). El título queda entre y 300 y 700, dentro del recorte 3:4 de Instagram. Se guarda como `/home/user/tratadocero-reels/AAAA-MM-DD-tema-portada.jpg`.

## Duración y portadas (desde el 30 dic, petición del usuario)

- **Shorts de 40–50 s** (unas 105–125 palabras). Si la voz pasa de 50 s, se acorta la noticia (no el tratado ni la despedida, y no se acelera la voz).
- **Portada de referencia, aprobada por el usuario (30 dic)**: `marca/portada2/referencia-aprobada.jpg`. Repetir esta composición: protagonista en primer plano a la derecha del recuadro y sin tapar por el título, su bandera grande ondeando detrás, cielo y edificio de fondo, y en el recuadro el documento del tratado con su nombre y año. Se hace con una cámara propia (`dbg.js` con `cover:1`), no con un fotograma del vídeo.
- **Portada más llamativa**: plantilla `shorts/marca/portada2/` (`node cover.js fondo.jpg recuadro.jpg 'ÚLTIMA HORA' 'LÍNEA 1<br><span class="k">LÍNEA 2</span>' 'TRATADO · AÑO' zoom 'posX posY' salida.jpg [brillo]`).
  - Fondo: fotograma limpio (cstill.js) con la imagen más fuerte (fuego, personas en primer plano, el protagonista), recortado con zoom 110–150 % para que el sujeto quede en el centro-abajo, sin que lo tape el título ni el recuadro.
  - Etiqueta roja «ÚLTIMA HORA», título enorme de 2 líneas (máximo 2–3 palabras por línea, la 2.ª en recuadro azul de la marca), sin exagerar ni afirmar más de lo que dice el vídeo.
  - Recuadro tipo foto en sepia con la escena del tratado cero y su año, con flecha «→ ?» para crear curiosidad.

## Qué funciona (estadísticas del usuario, 23–30 dic; aprobado el 30 dic)

Los mejores fueron «EE. UU. ha atacado Cuba. Y rompe una promesa de 1962» (36.000 en TikTok, 13.535 en Facebook/Instagram, 2.106 en YouTube) y la tregua de Navidad entre Rusia y Ucrania (23.829 en Facebook/Instagram). Son pocos datos: pistas, no pruebas. Reglas:

1. **Hechos, no reuniones ni declaraciones**: ataques, rupturas, treguas, despliegues. Si el tema del radar es una cumbre, una firma o unas declaraciones, se coge la alternativa que sea un hecho, salvo que no haya otra.
2. **Rapidez**: si ha pasado esa noche o esa mañana, se publica en cuanto esté listo.
3. **Título: quién + verbo + qué** («EE. UU. ATACA CUBA»), 2–4 palabras en portada y unas 6 como mucho en YouTube.
4. **El tratado cero se explica de verdad (12–20 s; el usuario se quejó de que se quedaba corto, 30 dic)**: qué tratado es y de qué año, qué dice (la frase clave, resaltada en el documento), qué pasó con él y cómo conecta con hoy. Lleva su propia escena de época.
   **Despedida obligatoria**: la voz termina SIEMPRE con «Sígueme para ver cómo sigue», solo en la voz y en los subtítulos, SIN rótulo «SÍGUEME» en pantalla (el usuario lo quitó el 30 dic).
5. **Portada, títulos, textos y rótulos se verifican igual que el guion**: lo que es una acusación se escribe como acusación («supuestos misiles») y no se generaliza («el continente») si faltan países importantes.

## Banderas y uniformes (desde el 30 dic, petición del usuario)

- **Banderas**: siempre con `marca/modelos/flags.js` + `marca/modelos/flags/*.png` (diseño oficial, dominio público, paquete npm `svg-country-flags`; para otro país, copiar su PNG de 1000 px). `await loadFlags([...])` al empezar. `outdoorFlag(código, alto, ancho)` para exterior (tela que ondea, dobladillos, driza, anillas, base con tornillos) y `wave(bandera, t)` en cada fotograma. `indoorFlag(código,{h,L,dir,seed})` para salas: colgada RECTA y extendida de una varilla de latón, con la bandera entera a la vista, pliegues suaves, flecos dorados, cordón, borlas, lanza y base. **Nunca caída en diagonal ni «mirando para abajo»** (rechazado por el usuario el 30 dic): cada país se tiene que reconocer de un vistazo. Nunca láminas planas ni banderas dibujadas a mano. Se tienen que VER en el plano, y ser las de los países de la noticia y de la época.
- **Bandera saudí** (y cualquiera con texto): la tela vista por detrás sale en espejo. Con el mástil a la izquierda usa `outdoorFlag('sa',…)` sin girar; con el mástil a la derecha, `outdoorFlag('sam',…)` con `rotation.y=Math.PI` (el PNG ya está invertido). En salas, `sa34m` (diseño de 1934) con `dir:-1`. La cámara nunca debe ver la otra cara. También hay `ye` (Yemen) y `ye27` (Reino de Yemen, 1927).
- **Soldados**: `MD.soldier({col, legs, seed, skin, star})` (guerrera, cinturón, bolsillos, gorra y botas), no `human()` de un solo color.
- **Subtítulos**: el resultado de ElevenLabs trae los tiempos de cada palabra; `caps.py` del Short 2026-12-30-escudo-americas-cuba los usa directamente (`words.json`).

## Modelos y trucos añadidos el 31 dic (Riad)

- `MD.arabMan({thobe, bisht, head:'ghutra'|'turban', check, jambiya, jacket, pose})`, `MD.ballisticMissile`, `MD.samLauncher`, `MD.twistTower`, `MD.tugBoat` (remolcador para llenar el agua del primer término) y `MD.transom(spec, material)` (cierra la popa de cualquier `hullSpec`).
- **Línea de puntos en el horizonte**: sale cuando un suelo, calzada o acera de miles de metros es una sola pieza y pasa por detrás de la cámara. Subdivídelos en tramos de unos 20 m (`PlaneGeometry(14.5,3000,1,150)`, `BoxGeometry(9,0.18,3000,1,1,150)`).
- **Mar o suelo vacío en primer término**: pon un objeto real que pase por ahí (remolcadores con estela, vehículo guía, conos).
- Ciudad vista desde el aire: miles de casas bajas con `InstancedMesh` y torres solo junto a la avenida.

## Modelos y trucos añadidos el 1 ene (cascos azules)

- **Modelos nuevos en `models.js`:** `peacekeeper({camo,gait,gun,helmet,beret,plain})` (soldado con casco azul, chaleco, radio y fusil en bandolera), `apc6()` (blindado 6×6 de la ONU), `merkava()`, `watchTower({H})`, `sandbags(n,filas)`, `blueBarrel()`, `jeep49({col,un})` y `oliveTree({H,seed,far})`. `human()` admite `gait` (fase del paso) y `boot`.
- **Árboles:** `oliveTree` (tronco retorcido y miles de hojas sueltas) sustituye a los árboles de bolas facetadas. Cerca de la cámara, la versión normal; al fondo, `far:true`.
- **Rayas en asfalto o tierra:** escalar las UV al tamaño real del suelo y usar `rep:1`.
- **Matas y piedras:** excluir siempre las zonas de sacos, torres, postes, cajas y cadenas, para que nada los atraviese.
- **Portada con una palabra larga:** añadir `style="font-size:148px;white-space:nowrap"` al `<span class="k">`, para que el título quede en dos líneas y no tape la cabeza.
- **Letras blancas pequeñas** (como «UN» en el casco): gris claro `#b4babc`; con blanco puro brillan.

## Modelos y trucos añadidos el 2 ene (Irán)

- **Modelos nuevos en `models.js`:** `fighterJet({col,stores})` (caza furtivo, morro +x), `telLauncher()` (lanzador 8×8; el misil se apoya en `userData.pad`), `ambulance()` (con `userData.blink(t)`), `azadiTower()`, `miladTower()`, `roofCooler()`, `satDish()` y `foil()` (alas y derivas con perfil). `human()` admite `raise:1|2` (uno o dos brazos en alto) y su pelo ya no brilla como un casco.
- **Banderas nuevas:** `ir` (actual, solo desde julio de 1980), `ir33` (Irán imperial, para 1955) y `us48` (EE. UU. con 48 estrellas, hasta 1959). En escenas de 1979 no usar la bandera iraní actual.
- **Cifras de víctimas en una noticia de la noche:** suben durante el montaje. Volver a leer las fuentes antes del render y preferir «decenas» a un número que caduca en una hora.
- **Cambiar una sola frase de la voz:** grabarla con la frase anterior y la siguiente, cortar en los silencios y meterla en el mismo hueco; así no se mueve ningún otro tiempo.
- **Lanzamientos y focos:** el brillo en el suelo se quema en el primer medio segundo; empezar con la luz al 30 % y subirla cuando el misil despega.
- **Llama de cohete:** dos conos aditivos, uno dentro de otro, con `alphaMap` en degradado (claro en la tobera, transparente en la punta). Un solo cono liso o se quema o parece de papel.
- **Estanques y fuentes:** nada de chorros hechos con conos ni de agua vacía en primer término: agua con ondas que se mueven, franja de azulejo, nenúfares y macetas en el borde (`body_b.js` de este Short).
- **Rótulo y banderas:** el rótulo ocupa entre el 23 % y el 37 % de la altura; bajar el mástil para que la tela quede por debajo.

## Normas completas de imagen y revisión (las usa la tarea diaria)

- ESTILO (aprobado por el usuario): toma como base shorts/2026-12-27-hezbola-jefe-militar/ (versión realista: sets.js) y sigue en shorts/README.md «Referencias de estilo», «Realismo de las escenas» y «Acabado»: escenas REALISTAS en lugares reales con contexto (calles, edificios con su entorno, salas de mando, puertos, paisajes, vehículos), con tres capas (primer término, protagonista, fondo), materiales con textura y desgaste, personas para la escala y detalle pequeño (carteles, cables, luces, papeles). PROHIBIDO: suelos negros o grises vacíos (tampoco medio plano de suelo o de mantel vacío), fondos en negro, pedestales con bustos genéricos, pirámides de cubos, aspas flotantes u otras metáforas con primitivas sin contexto. El estudio de degradado y neón solo como transición breve (como mucho 1 frase por vídeo) y bien vestido. ACABADO: nada quemado en blanco (glowM solo en bombillas/pantallas pequeñas, intensidad ≤1,5; chinchetas, textos y rutas de mapas en PM mate con emissive suave; colores claros ≤0xe8; ninguna luz de lleno sobre papel o blanco cerca de cámara; en escenas en sepia baja el brillo); nada se superpone (ningún objeto atraviesa a otro, planos coplanarios separados ≥0,02, ningún poste/estante tapa al protagonista, objetos 3D nunca detrás de rótulos); nada flota (documentos sobre mesas, cajas en suelo/estantes, sin números 3D flotando en decorados realistas; solo vuela lo que vuela de verdad). Cámara siempre en movimiento, un objeto protagonista grande por frase, cifras en rótulos flotantes anclados a pantalla o en carteles/pantallas del decorado, nada de pantallas llenas de texto. Rótulos flotantes GRANDES y legibles: usa la función label() (el recuadro envuelve título y subtítulo con margen; el texto nunca toca el borde) y no tapes la marca de agua. Cada vídeo DIFERENTE (escenario, objetos, planos según el tema), no copies la escena anterior. Siempre: animación 3D y el estilo de subtítulos (arriba, banda oscura; PALABRA CLAVE en blanco dentro de recuadro azul marino con borde #3D8BFF y dos puntos azules con aro blanco arriba-izquierda y abajo-derecha, puntuación fuera, palabras clave seguidas en un solo recuadro; NO ámbar). Copia CSS y drawCaps de ese scene.html.
- BANDERAS (petición del usuario): SIEMPRE con shorts/marca/modelos/flags.js y sus PNG oficiales (README, «Banderas y uniformes»): outdoorFlag + wave en exterior, indoorFlag en salas. Nunca láminas planas ni banderas dibujadas a mano. Que se vean en el plano.
- CALIDAD DE LOS OBJETOS (el usuario lo exige, como en los vídeos de referencia): usa SIEMPRE shorts/marca/hq.js tal como explica shorts/README.md («Calidad de los objetos»): HQ() con entorno, MSAA y bloom; hq.render(); los rótulos en hq.overlay; materiales físicos PM() con rugosidad, noise y bump; rbox/Lathe/Extrude con bisel; nada de flatShading en los objetos protagonistas; detalles pequeños (tornillos, ventanas iluminadas, etiquetas, tuberías); Fire()/Smoke() para fuego y humo, nunca conos.
- OBJETOS REALISTAS Y SIN FALLOS (obligatorio; README, «Objetos realistas y sin fallos»): objetos con forma de producto real, al nivel de los vídeos de referencia del usuario (SSD/chips, cargador/enchufes, autopista). Usa la biblioteca shorts/marca/modelos/models.js (human, soldier, seated, chair, deskMic, tentCard, palm, tree, suv, classicCar, carWheel, wheelWell, airliner, airstair, truck, lectern, blackHawk, seaBase, cruiseShip, phoneRig, loftGeo, hullSpec, railing, windowBand, rb). Nunca muñecos de cápsula, árboles de esferas, palmeras de cajas ni gente sentada sin silla. Para objetos nuevos, sigue el mismo método (secciones/loft, biseles, detalles montados sobre su soporte) y añádelos a la biblioteca. Cada pieza se apoya en la cota calculada de la de abajo (ruedas y patas tocan el suelo; gente sobre aceras a la cota de la acera). Ningún objeto se bugea ni atraviesa otro ni paredes, suelos, bordillos o agua. Blancos ≤#dcdad4. Antes del vídeo, pasa cada modelo nuevo por el banco de pruebas (showroom.html + sr.js, audit()) y revisa los solapes uno a uno. El usuario exige que mejores CADA objeto que hagas por tu cuenta, no solo los que él señale. Las olas Gerstner, los reflejos y la gradación de la prueba del 26 dic NO son el estilo por defecto.
- REVISIÓN antes del render final: stills de cada frase; mira gancho, rótulos, superposiciones, objetos flotando y que ningún plano sea negro/gris vacío o solo primitivas. Después, REVISIÓN DE CERCA obligatoria (README, «Revisión de cerca»): con shorts/marca/modelos/dbg.js y la cámara window.DBG, mira desde 1–3 m cada grupo de objetos en contacto (personas con sillas/mesas, filas y grupos, vehículos con suelo y bordillos, escaleras con puertas, objetos sobre mesas, banderas) y cada modelo desde los ángulos de cámara del vídeo; corrige todo lo que atraviese, flote, se hunda, se solape o se vea tosco. Pasa python3 shorts/marca/revisar_quemados.py <carpeta_de_stills> 1.0 (debe dar OK) y, tras el render, pásalo también sobre frames/; si algo falla, corrígelo y repite.
