# Contexto de Arquitectura, Despliegue y Límites de Activos

## 1. Objetivo y Naturaleza del Proyecto
- Aplicación web estática de tipo *scrollytelling* (HTML5, CSS3, JavaScript Vanilla, sin backend ni bundlers).
- Diseñada con enfoque *mobile-first* (se accederá principalmente escaneando un código QR desde un celular con datos móviles 4G/5G).

## 2. Infraestructura de Despliegue: GitHub Pages
- **Plataforma:** GitHub Pages (rama `main`, carpeta raíz `/`, repositorio público).
- **Restricciones estrictas de almacenamiento y Git:**
  - **Prohibido** subir archivos individuales mayores a **100 MB** (bloqueo duro de GitHub) y evitar estrictamente superar los **50 MB** (advertencia de Git).
  - **Meta por archivo:** Fotos ≤ 5 MB (ideal < 1 MB en WebP/JPG optimizado), Videos ≤ 15–20 MB (MP4 H.264), Audios ≤ 4 MB (MP3/AAC 128 kbps).
  - **Peso total del repositorio:** Mantenerse cómodamente por debajo de **1 GB** (límite recomendado de sitio en GitHub Pages).
- **Estructura obligatoria:** `index.html` debe permanecer siempre en la raíz del proyecto con rutas relativas limpias (`./assets/...`), nunca rutas absolutas del sistema (`/Users/...` o `C:\...`).

## 3. Reglas de Optimización Multimedia (Para ejecutar o sugerir)
Si detectás archivos multimedia pesados en `/assets` o necesitás generar scripts de optimización, aplicá estos parámetros estándar con **FFmpeg**:
- **Para videos ambientales (sin sonido en la web):**
  `ffmpeg -i input.mp4 -vcodec libx264 -crf 25 -preset faster -vf "scale='min(1280,iw)':-2" -pix_fmt yuv420p -movflags +faststart -an output.mp4`
- **Para videos con sonido necesario:**
  `ffmpeg -i input.mp4 -vcodec libx264 -crf 25 -preset faster -vf "scale='min(1280,iw)':-2" -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k output.mp4`

## 4. Directivas de Código para el Agente
1. **Validación preventiva:** Antes de referenciar un nuevo archivo en `index.html`, verificá que exista en `/assets` con el nombre exacto (respetando mayúsculas/minúsculas, ya que los servidores Linux de GitHub Pages son *case-sensitive*).
2. **Carga progresiva:** Implementá siempre carga diferida (`loading="lazy"` en imágenes y carga bajo demanda vía `IntersectionObserver` en videos y audios) para no saturar la memoria ni los datos móviles del teléfono.
3. **Compatibilidad móvil:** Todo `<video>` decorativo debe llevar `autoplay muted loop playsinline` para garantizar reproducción automática en iOS Safari y Android Chrome.


## OPCIONAL Y REVISIÓN. Rendimiento, Carga Diferida (Lazy Loading) y Optimización de Red
- **Imágenes (`<img>`):** Todas las imágenes por debajo del primer pantallazo (Hero) deben incluir obligatoriamente el atributo `loading="lazy"` y `decoding="async"`, además de atributos explícitos `width` y `height` (o `aspect-ratio` en CSS) para evitar saltos visuales (CLS) mientras cargan.
- **Videos (`<video>`):** Ningún video fuera de pantalla debe descargarse al inicio. Configurar todas las etiquetas `<video>` con `preload="none"` (o `preload="metadata"` únicamente en los primeros) y usar `IntersectionObserver` en `script.js` para inyectar el `src` (desde `data-src`) y disparar `.play()` recién cuando el contenedor esté cerca de entrar al viewport (`rootMargin: "200px"`), pausándolo cuando salga de cuadro.
- **Audio (`<audio>`):** Configurar las pistas de sonido con `preload="none"` para que solo descarguen bytes cuando el usuario interactúe o llegue a la sección correspondiente.
- **Presupuesto de peso (GitHub Pages):** Mantener cada archivo multimedia por debajo de los 25–30 MB (nunca superar los 50 MB por archivo) para garantizar tiempos de carga rápidos en redes móviles 4G/5G y cumplir con los límites de Git.