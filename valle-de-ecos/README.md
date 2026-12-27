# Valle de Ecos

Juego 3D original para navegador, con encuentros por turnos en los que no se vence a las criaturas: se aprende a leer lo que sienten.

- `js/story.js`: textos, preguntas y reglas de cada eco. Es el archivo que conviene tocar para cambiar la historia.
- `js/world.js`: terreno, cielo, lago, bosque, aldea y templo.
- `js/beings.js`: criaturas, personajes y pelaje.
- `js/game.js`: exploración, encuentros, cámara y guardado.
- `js/audio.js`: sonido generado en el momento.

Todo es procedural: no hay modelos, imágenes ni música externos. Usa three.js 0.187.0 desde jsDelivr.

Para abrirlo en local hace falta un servidor (los módulos no cargan con doble clic):

```bash
python3 -m http.server 8000 --directory valle-de-ecos
```
