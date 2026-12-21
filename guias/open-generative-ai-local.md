# Open Generative AI en modo local (RTX 3060, 12 GB)

Guía para usar la app **Open Generative AI** (github.com/Anil-matcha/Open-Generative-AI)
solo con modelos locales, gratis y sin clave de muapi, usando la tarjeta gráfica.

## ✅ Hecho (20/12/2026)

- [x] App de escritorio descargada e instalada en Windows (versión 2.1.0)
- [x] La app abre correctamente (se ve Video Studio)
- [x] Tarjeta gráfica identificada: **NVIDIA RTX 3060, 12 GB**
- [x] Decisión: usarla **solo en local**, sin muapi

## ⏭️ Siguiente sesión: empezar aquí

### 0. Actualizar el controlador de NVIDIA
Instalar **NVIDIA App** desde nvidia.com y pulsar *Buscar actualizaciones*.
Con un controlador antiguo la tarjeta puede no usarse y todo corre en el procesador.

### 1. Imágenes locales (motor sd.cpp, ya viene en la app)
1. **⚙️ Settings → Local Models** → instalar **sd.cpp** (un clic).
2. Descargar **Dreamshaper 8** (2,1 GB) para la primera prueba.
3. Pestaña **Image** → activar **⚡ Local** → elegir Dreamshaper 8.
4. Prompt de prueba (en inglés):
   > tarot card of The Emperor, majestic king on a stone throne with ram heads,
   > red robe, golden crown, scepter, mountains, ornate border, detailed illustration
5. **Generate**. Si tarda más de un par de minutos por imagen, puede que no use la tarjeta.
   Si el motor no arranca: Settings → Local Models → **Repair Engine**.

Modelos de imagen recomendados para la 3060:

| Modelo | Funciona | Uso |
|---|---|---|
| Dreamshaper 8 | ✅ rápido | Pruebas |
| SDXL Base 1.0 | ✅ | Más resolución |
| Z-Image Turbo | ✅ (~5 GB en total) | Mejor calidad, ideal para cartas y arquetipos |

### 2. Videos locales (motor Wan2GP, instalación aparte)
Necesita **Git** y **Python**. En PowerShell, un comando cada vez:

```
git clone https://github.com/deepbeepmeep/Wan2GP
cd Wan2GP
.\install.bat
```

En la app: **Settings → Local Models → Wan2GP** → elegir la carpeta Wan2GP → **Save** → **Check**.
Después, pestaña **Video** → **⚡ Local** → **Wan 2.1 1.3B** (~8 GB, 480p, cómodo en la 3060).
LTX-2 Distilled y Wan 2.2 14B son posibles, pero lentos.

Los videos son imagen en movimiento, **sin narración**. Para describir el arcano con voz
hace falta un guion aparte (pendiente).

## 📝 Notas
- No usar "Descargar ZIP" en GitHub: eso es el código, no el instalador.
- Los modelos se guardan en `%APPDATA%\open-generative-ai\local-ai`.
- La cuenta de Magnific no sirve para muapi (son servicios distintos).
  Magnific ya está conectado a Claude: plan gratis con imágenes diarias.
- Idea pendiente: guion de voz para el video del Emperador.
