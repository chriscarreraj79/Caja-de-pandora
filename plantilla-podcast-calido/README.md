# Plantilla «Podcast cálido» (Remotion)

Plantilla de edición para reels verticales (1080×1920) con fórmula de podcast íntimo:
dos planos alternados, subtítulos serif dorados en el tercio inferior,
gradación ámbar/madera y música de piano muy baja con desvanecido final.

La guía de grabación, guion y publicación está en [GUIA.md](GUIA.md).

## Uso

```bash
npm install
```

```bash
npm start
```

Abre Remotion Studio con vista previa en vivo.

```bash
npm run render
```

Exporta el reel a `out/reel.mp4`.

## Para cada video nuevo

1. Copia tu grabación (ya cortada, sin silencios largos) a `public/mi-video.mp4`.
2. Copia tu pista de piano a `public/piano.mp3`, o deja `musica: ''` en `src/guion.ts`.
3. Edita `src/guion.ts`: duración, posición de tu cara (`focoX`, `focoY`) y subtítulos.
4. Opcional: genera los subtítulos desde un `.srt` exportado de CapCut o Premiere.
   Escribe `[clave]` al inicio de la frase clímax para que el plano se cierre ahí.

```bash
npm run srt -- mis-subtitulos.srt
```

Para volver a usar los subtítulos de `guion.ts`, deja `src/subtitulos.json` como `[]`.

## Archivos

| Archivo | Qué controla |
|---|---|
| `src/guion.ts` | Video, música, duración, cortes de plano y subtítulos |
| `src/estilo.ts` | Colores de marca, gradación, tamaño y posición de subtítulos |
| `src/PodcastCalido.tsx` | La composición (solo si quieres cambiar el diseño) |

`public/mi-video.mp4` y `public/piano.mp3` son marcadores de prueba: reemplázalos por los tuyos.
