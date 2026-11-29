# Guía de la fórmula «Podcast cálido»

## 1. Grabación

- **Resolución:** graba en 4K vertical si puedes. El plano cerrado es un zoom digital
  del 135 %; en 1080p se notará pérdida de nitidez.
- **Encuadre:** plano medio (sillón, micrófono visible), con aire sobre la cabeza.
  El plano cerrado se genera en edición, no hace falta segunda cámara.
- **Fondo:** textura cálida (ladrillo, madera, estantería) y una lámpara de luz cálida
  encendida en cuadro. Sala acogedora, no estudio.
- **Luz:** suave y cálida sobre el rostro, desde un lado (ventana o softbox con difusor).
- **Vestuario:** azul. Contrasta con el ámbar del fondo y es el color de tu marca.
- **Voz:** grave y pausada. Deja una pausa intencional antes de la frase final.

## 2. Estructura del guion (25 a 40 segundos)

| Tramo | Duración | Qué ocurre | Plano |
|---|---|---|---|
| Gancho | 0–2 s | Advertencia directa: «Aléjate de…», «Si alguien…, cuidado» | Medio |
| Desarrollo | 2–20 s | Explicas el patrón y por qué daña | Alterna cada 3–6 s |
| Clímax | 3–5 s | La frase clave del mensaje | Cerrado (`clave: true`) |
| Pausa | ~1 s | Silencio con respiración | — |
| Cierre | 2–4 s | Frase corta y contundente | Medio (`conclusionDesde`) |

No pidas «sígueme» en el video. La llamada a la acción va en el texto de la publicación.

### Plantilla para escribir el guion

```
GANCHO (advertencia):   Aléjate de ____________________________.
PATRÓN (qué hace):      Porque ________________________________.
CONSECUENCIA (en ti):   Y eso te lleva a ______________________.
REENCUADRE (la verdad): Un/Una _____ no es _____: es __________.
CLÍMAX (frase clave):   Si ____________________________________…
CIERRE (contundente):   No hay ________, hay __________.
```

## 3. Edición previa (CapCut, Premiere o DaVinci)

1. Corta los silencios largos, pero conserva las respiraciones.
2. No añadas efectos de sonido (whoosh, pop, golpes).
3. Exporta el video limpio a `public/mi-video.mp4` y, si quieres, los subtítulos como `.srt`.

## 4. Audio

- Música de piano o ambiental lenta, sin percusión.
- Volumen entre -22 y -25 dB bajo la voz (`musicaDb` en `src/guion.ts`).
- Desvanecido de 3 segundos al final (`fundidoFinal`).
- Usa música libre de derechos o de la biblioteca de audio de Instagram.

## 5. Publicación

- Texto de la publicación: amplía la idea en 3–5 líneas y cierra con la llamada a la acción.
- Portada: un fotograma de plano cerrado con la frase gancho en dorado.
