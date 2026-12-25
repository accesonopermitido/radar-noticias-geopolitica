# Doblajes del vídeo largo (27-12-2026)

Pistas de audio adicionales para YouTube: inglés, portugués (Brasil), francés, alemán e italiano.

- `dub_XX.txt`: traducción completa, 8 capítulos separados por `===`.
- Voz: ElevenLabs eleven_v4, Marcos. Un clip por capítulo.
- `montar_pistas.py`: encaja cada capítulo en el hueco del español.
  - Si el clip es más largo que el hueco, lo acelera para que entre.
  - Si es más corto, lo ralentiza como máximo un 5 %.
  - Coloca cada capítulo en el mismo inicio que el español.
  - Mezcla con `sfx.json` y normaliza a −14 LUFS.
  - Cada pista dura exactamente 494,62 s.
- `subtitulos.py`: genera los .srt.
  - Español: tiempos reales de cada frase.
  - Doblajes: tiempos por proporción de caracteres, ajustados a las pausas de la voz.
