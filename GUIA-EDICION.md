# Guía rápida para editar el regalito

Esta guía es para ubicar cada cosa y hacer cambios a mano sin tener que entender todo el código. La estructura busca que puedas cambiar contenido en el HTML y el aspecto en el CSS, por separado.

## Mapa del proyecto

```text
regalito-tuli/
├── AGENTS.md          # Reglas y contexto breve para agentes de IA
├── SPEC.md            # Objetivo, alcance y decisiones del proyecto
├── GUIA-EDICION.md    # Esta guía para editar el sitio a mano
├── README.md          # Presentación y enlaces a la documentación
├── index.html         # Contenido narrativo y estructura de la página
├── ubicacion-y-numeracion.js # Inventario, lugares P y asignaciones F/V del álbum
├── styles.css         # Colores, tamaños, grillas y diseño responsive
├── fuentes.css        # Fuentes disponibles y asignación por sección/texto
├── script.js          # Animaciones de entrada y confeti
└── assets/
    ├── Fotos y videos/ # Medios organizados por capítulo
    ├── Fondos/         # Medios que aparecen como fondo de pantalla
    └── musica/         # Canciones de fondo
```

Guardá las fotos y videos de cada capítulo bajo `assets/Fotos y videos/`, los medios de fondo bajo `assets/Fondos/` y las canciones en `assets/musica/`.

## ¿Qué archivo edito?

| Quiero cambiar… | Archivo |
| --- | --- |
| Una frase o título narrativo | `index.html` |
| Cambiar qué foto/video ocupa un lugar, el orden o los números de revisión | `ubicacion-y-numeracion.js` |
| Agregar o quitar un archivo del álbum | `ubicacion-y-numeracion.js` y la carpeta correspondiente en `assets/` |
| Colores, tamaños, collage, espacios o diseño móvil | `styles.css` |
| La fuente de cada tipo de texto o sección | `fuentes.css` |
| La pantalla de entrada, animaciones, confeti o el comportamiento del video de bienvenida | `index.html`, `styles.css` y `script.js` |
| El objetivo del proyecto para los agentes | `SPEC.md` y `AGENTS.md` |

## Editar textos

Abrí `index.html` y buscá el texto que querés cambiar. Los textos están junto a la sección donde aparecen:

- **Bienvenida:** dentro de `.hero__content`.
- **Introducción al recorrido:** dentro de `#historia`.
- **Títulos de galería:** dentro de `.gallery-heading`.
- **Epígrafes:** dentro de `<figcaption class="media-caption">`.
- **Pausa entre recuerdos:** dentro de `.memory-interlude`.
- **Felicitación final:** dentro de `.closing__content`.
- **Mensajes del reproductor:** dentro de `.music-player`.
- **Entrada:** dentro de `.entry-screen`, al principio de `index.html`.

Podés modificar o borrar un epígrafe sin tocar la foto. Conservá las etiquetas HTML que lo rodean (`<h1>`, `<p>`, `<figcaption>`, etc.) para mantener el formato y la accesibilidad.
Los títulos de bienvenida y cierre se ajustan solos al ancho disponible. Usá `<br>` solo donde quieras conservar un salto de línea intencional; el resto del texto se acomoda al espacio disponible.
Los mensajes que separan grupos de fotos del álbum también se editan en `index.html`, dentro de `<template data-album-interlude-before="...">`. El ID indica el lugar (`P###`) antes del cual aparece el mensaje; los lugares y sus fotos se consultan en `ubicacion-y-numeracion.js`.
La ubicación personalizada de F125 en escritorio está en `styles.css`, con el selector `[data-place-id="P149"]`; esa regla solo se aplica en pantallas de escritorio.

## Ubicación y numeración del álbum

El inventario y la composición se editan en un solo lugar: `ubicacion-y-numeracion.js`. No hace falta buscar tarjetas de medios dentro de `index.html`.

Hay dos listas relacionadas:

- `contenidos`: cada archivo tiene un ID estable. `F###` identifica una foto y `V###` un video; ahí están también su ruta, texto alternativo y tratamiento visual.
- `lugares`: cada lugar fijo tiene un ID `P###`, una sección, un tamaño y el ID del contenido asignado.

Por ejemplo, `P030` puede tener `"contenido": "F007"`. Para intercambiar dos fotos, cambiá solamente los valores `contenido` de esos lugares: los IDs `P` siguen nombrando los lugares y los IDs `F/V` siguen nombrando los archivos. El orden de las entradas en `lugares` determina el orden al recorrer la página. Para mover una pieza a otro capítulo, cambiá también su campo `seccion`.

### Durante la revisión

`mostrarNumeracion: false` mantiene ocultos los indicadores `P` y `F/V` y su leyenda durante la experiencia; las asignaciones e IDs permanecen en el archivo. Para revisar la composición, podés cambiarlo temporalmente a `true`. Los títulos de los capítulos se conservan para accesibilidad, pero no se muestran; «en resumen:» sí queda visible antes de los memes.

Los tratamientos de `contenidos` son:

- `normal`: tarjeta del collage.
- `especial`: foto más grande, con marco destacado.
- `huevo`: imagen escondida hasta que se activa su botón flotante de huevito. Al revelarla, gana más espacio en la grilla y un marco destacado sin cambiar su lugar en el recorrido. En mobile ocupa una fila completa. El campo opcional `caption` muestra un texto al revelar la imagen.
- `meme`: imagen visible en el collage, con marco propio para agrupar los memes. Un `caption` opcional puede mostrarse arriba usando `"captionPosition": "above"`.

Los fondos de las secciones se asignan con `fondos` en cada entrada de `secciones` de `ubicacion-y-numeracion.js`. Se cargan cuando la sección se acerca al viewport, solo en escritorio. Las fotos se ajustan centradas con `contain` para evitar recortes; el espacio libre deja ver el fondo lila. La capa usa `position: sticky` para acompañar el scroll sin repintar un fondo fijo. El blur, la opacidad y el tinte lila se pueden afinar con `--section-background-blur`, `--section-background-opacity` y `--section-background-tint` al inicio de `styles.css`; el hospital recibe menos blur por el detalle de su imagen, y `cierre` tiene un fondo más claro. La foto final está en `.closing__photo` como sticker con marco y corazón, no como fondo.

| Sección | Fondo(s) |
| --- | --- |
| `hospi` | `Fondo EN EL HOSPI (muy difuminado) .jpg` |
| `pre-festejo` | `Fondo PRE FESTEJO - familia .jpg` |
| `festejo` | `Fondo EN FESTEJO .jpg`, seguido de `Fondo EN FESTEJO 2 .jpg` |
| `cerrando-festejo` | `Fondo CERRANDO FESTEJO.jpg` |
| `cierre` | `De fondo en el cierre.jpg` |

Los fondos de `festejo` se muestran consecutivamente: el primero en la primera mitad aproximada del capítulo y el segundo en la mitad final. La foto «Fondo CIERRE FINAL FINAL FINAL…» acompaña el mensaje y el botón como sticker destacado en `index.html`.

Los Easter eggs F025, F026, F100, F101, F102 y F122 usan el tratamiento `huevo`. F026 aparece después de las tres fotos iniciales del hospital. En festejo, F101 queda junto a F094, inmediatamente después en el recorrido. Antes del cierre final hay una sección «en resumen:» que contiene solamente F027 y F028, con las leyendas «las chicas antes» y «las chicas después» arriba de cada foto. En escritorio aparecen juntas y más grandes; en mobile van una debajo de la otra. El video V010 acompaña a F083; V013, V015, V024, V029 y V030 aparecen en `cerrando-festejo`.

En pre-festejo, F047 ocupa P031, F029 ocupa P036 y F034 ocupa P050; la foto especial «amor pre festejo» es F129 en P162, aproximadamente en el medio del capítulo. F050 está junto a F059 en festejo, y V022 ocupa P125, casi al final del capítulo. F054 ocupa el antiguo lugar de F057; V014, F057 y F126 se quitaron del álbum.

Los videos de `cerrando-festejo` (V013, V015, V024, V029 y V030) están intercalados entre grupos de fotos para repartirlos a lo largo de la sección.

El video `V001` de Tuli recibiendo la nota está asignado al lugar `P006`, inmediatamente después de las tres fotos “Las chicas antes”. Tiene una pantalla propia y controles, sin la decoración tipo cuaderno de la sección. Todos los videos del álbum empiezan mudos y en loop cuando entran en pantalla; siguen reproduciéndose al hacer scroll y se pueden pausar o escuchar con sus controles. Si el dispositivo tiene activado `prefers-reduced-motion`, no arrancan automáticamente.

### Agregar, quitar o mover medios

1. Copiá el archivo en la carpeta de su capítulo dentro de `assets/Fotos y videos/`.
2. Agregá una entrada en `contenidos` con un ID `F` o `V` nuevo, una ruta relativa desde la raíz del proyecto y un `alt` descriptivo para fotos.
3. Asignalo a un lugar `P` nuevo en `lugares`, con su sección y tamaño.
4. Para quitar una pieza del álbum, quitá su entrada de `lugares`. Si también borrás el archivo del proyecto, quitá su entrada de `contenidos`.

No reutilices IDs existentes ni cambies el ID de un lugar para mover una foto. Las copias byte por byte idénticas están anotadas en `duplicadosExactosOmitidos` y no se muestran dos veces.

La ubicación incluye los medios de los capítulos bajo `assets/Fotos y videos/`. Los seis videos que se incorporaron recientemente ya están asignados en sus capítulos; el archivo `assets/Fotos y videos/videos pesados (Ya reducidos) /(pesadisimo) .mp4` sigue fuera del álbum porque aún está en la carpeta de pendientes. Los medios de fondo no forman parte del álbum.

### Video de bienvenida

El video de fondo ya está conectado dentro de `.hero` en `index.html`. Para reemplazarlo, actualizá `data-mobile-source`, `data-desktop-source` y `data-fallback-source`, usando rutas bajo `assets/Fondos/`. Actualmente los tres usan el mismo MP4 H.264 compatible con celulares y navegadores de escritorio. Se carga recién después de tocar el play de entrada y se reproduce en loop y en silencio, sin controles visibles, porque funciona como fondo.

La intensidad visual se ajusta al principio de `styles.css`, dentro de `:root`:

- `--hero-video-opacity`: cuánto se ve el video (de `0` invisible a `1` totalmente visible).
- `--hero-shade-start` y `--hero-shade-end`: color y transparencia de la capa clara que ayuda a leer el mensaje. El último número de cada `rgba(...)` es la transparencia: `0` transparente, `1` opaco.

Para que el video se vea más, subí `--hero-video-opacity` o bajá la transparencia de las capas claras. Si el texto pierde legibilidad, aumentá un poco la transparencia de esas capas.

## Música de fondo

Guardá las canciones en `assets/musica/`. No se descargan todas al entrar: la principal se solicita cuando se toca el play de la pantalla de entrada y cada otra pista se carga recién cuando se reproduce. El botón «¿cual sigue 😁?» recorre las pistas en orden aleatorio sin repetir hasta que haya sonado cada una; al terminar una pista también avanza a la siguiente automáticamente. La barrita permite buscar hacia adelante o atrás y muestra el tiempo actual y la duración. «Le metemos llanto» reproduce directamente `brinde por vos 💜.m4a`, y después se puede pausar o seguir con la pista aleatoria.

La pantalla inicial muestra solo «vení, vamos ★» y el botón de play; no lanza confeti. Al tocarlo, la canción empieza desde ese gesto y, tras una espera breve, aparece la bienvenida con una celebración. La entrada y el regalo permanecen en el mismo documento para evitar que una navegación interrumpa la música.

En `script.js`, al principio del archivo, podés ajustar la espera (`ENTRANCE_REVEAL_DELAY_MS`, en milisegundos) y la cantidad de partículas (`ENTRANCE_CONFETTI_PARTICLE_COUNT` para el estallido principal y `ENTRANCE_CONFETTI_SIDE_COUNT` para cada lateral). Poné cualquiera de las cantidades en `0` para quitar ese estallido; `ENTRANCE_CONFETTI_SIDE_DELAY_MS` controla la pausa entre ambos.

La lista de canciones, sus nombres y sus duraciones reales (en segundos) está en el arreglo `tracks` de `script.js`. Para agregar o reemplazar una pista, actualizá `source` y `durationSeconds` con la duración del archivo, y mantené el archivo correspondiente en `assets/musica/`. La pista principal debe permanecer primera; el acceso directo a «brinde por vos» busca la ruta `assets/musica/brinde por vos 💜.m4a`.

## Cambiar colores, tipografías y estilo

En las primeras líneas de `styles.css`, dentro de `:root`, están las variables principales:

- `--color-background` y `--color-background-deep`: tonos de fondo.
- `--color-text` y `--color-text-muted`: textos.
- `--color-accent`, `--color-accent-deep` y `--color-festive`: acentos.

Las fuentes y su asignación están juntas en `fuentes.css`, separado del resto del diseño. Ahí podés cambiar cada uso sin buscar entre las reglas de `styles.css`:

| Variable de uso en `fuentes.css` | Texto/sección donde se aplica |
| --- | --- |
| `--font-page-titles` | Título de bienvenida, introducción, galerías y felicitación final |
| `--font-story-copy` | Mensajes principales de bienvenida, introducción y cierre |
| `--font-gallery-captions` | Epígrafes debajo de las fotos y videos |
| `--font-media-placeholders` | Textos de ejemplo dentro de las tarjetas sin foto |
| `--font-signatures` | Firmas de bienvenida y cierre |
| `--font-music-track` | Nombre de la canción en el reproductor |

Por ejemplo, para probar otra fuente en los epígrafes, cambiá `--font-gallery-captions: var(--font-handwritten);` por `--font-gallery-captions: var(--font-marker);`. Los nombres de familia disponibles (`--font-sensei`, `--font-handwritten`, `--font-marker` y `--font-tall`) están definidos unas líneas más arriba en ese mismo archivo.

La fuente llamada “Sensei” de la captura no está disponible en Google Fonts. Para un estilo manuscrito y delicado, los títulos, mensajes principales, epígrafes y firmas usan “Caveat”. “DM Sans” se conserva en botones y textos de interfaz para facilitar la lectura; también quedan listas “Bowlby One SC”, “Permanent Marker” y “Amatic SC” para probar. Las fuentes se cargan desde Google Fonts en el `<head>` de `index.html`; si agregás otra, incluí su familia en ese enlace y definí su variable en `fuentes.css`.

Los puntos donde se conectan esas variables a cada elemento están en `styles.css`, en las propiedades `font-family: var(--font-...)`. No hace falta cambiar esos selectores para probar otra familia: normalmente alcanza con editar `fuentes.css`.

Las proporciones de las tarjetas y el collage se definen en las reglas `.photo-grid`, `.gallery-item--portrait`, `.gallery-item--landscape` y `.gallery-item--wide` de `styles.css`. La regla `@media (max-width: 48rem)` adapta la composición a celular.

## JavaScript

`ubicacion-y-numeracion.js` contiene únicamente los datos editables del álbum. `script.js` los convierte en tarjetas accesibles, valida que las asignaciones sean coherentes y controla las entradas suaves al hacer scroll, la entrada, los videos, el reproductor de música y el confeti. Para cambiar la ubicación de una foto o video no hace falta modificar `script.js`.

## Ver los cambios

Guardá los archivos y recargá `index.html` en el navegador. Cuando edites la grilla, probala también en una ventana angosta para revisar cómo se ve en celular.
