# Caja-de-pandora
Un lugar donde se guarda la magia

## Herramientas

| Herramienta | Carpeta | Página publicada |
| --- | --- | --- |
| Técnica del dragón | `tecnica-del-dragon/` | https://claude.ai/artifact/HUGmuRXri8mm4NMVgA67Nj |
| El espejo de la amistad | `espejo-de-la-amistad/` | https://claude.ai/artifact/Ti418xZrPHUgD5FdLxZ3Ln |
| Figura referente | `figura-referente/` | https://claude.ai/artifact/GXxF1ycb1cGqJsUtSLBPRP |

Cada herramienta es una conversación guiada en una sola página:

- **Con Claude:** la guía responde a lo que escribe cada persona, siguiendo las instrucciones de la herramienta (`fuentes/<herramienta>/instrucciones.md` o el `PROMPT` de `config.js`). Usa la cuenta de Claude de quien abre la página.
- **Sin conexión:** si Claude no está disponible, sigue un guion de preguntas preparadas.
- **Sonido y voz:** música ambiental generada en el navegador, campanas entre etapas, viento en las respiraciones y, opcionalmente, una voz que lee a la guía.
- **Seguridad:** botón de pausa con anclaje 5-4-3-2-1 y detección de frases de riesgo que muestra líneas de ayuda (Colombia: 123, Línea 106, Línea 192 opción 4).

## Cómo editar

Las páginas se arman a partir de `fuentes/`:

- `fuentes/_comun/`: motor de conversación, sonido y voz (`motor.js`), estilos y plantilla.
- `fuentes/<herramienta>/`: textos, guion, colores e ilustración de cada herramienta.

Después de editar, vuelve a armar las páginas:

```bash
python3 fuentes/construir.py
```
