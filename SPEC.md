# Spec del proyecto: regalito para Tuli

## Propósito

Crear una página web-regalo para celebrar la recibida universitaria de Tuli y recorrer, con cariño, fotos, videos y algunos textos personales. La experiencia se descubre al hacer scroll: cada momento acompaña al siguiente y permite volver a recuerdos compartidos.

El proyecto también es una oportunidad para que quien lo crea aprenda programación, diseño y el uso de IA. Por eso, la estructura y los controles deben ser claros y editables a mano.

## Dirección de la experiencia

- **Personal antes que genérica:** el contenido debe reflejar a Tuli y a la pareja; no inventar recuerdos, anécdotas ni sentimientos.
- **Visual primero:** fotos y videos son el contenido principal. Los textos aparecen de vez en cuando para acompañar, no para competir con las imágenes.
- **Recorrido con principio y cierre:** bienvenida, galerías de momentos, pausas breves de texto y cierre de celebración. El orden se puede ajustar al recibir el contenido real.
- **Estética actual:** conservar el fondo lila con matices celestes claros y el carácter cálido/editorial existente. Las galerías se sienten como un collage/scrapbook de recuerdos: tamaños variados, composición asimétrica, pequeños giros y epígrafes opcionales. Mantenerlo cuidado y legible, no caótico ni radicalmente distinto.
- **Cómoda en cualquier pantalla:** mobile-first, sin desbordamientos horizontales y con una composición pensada para celular y escritorio.

## Alcance técnico

- Sitio estático hecho con HTML5, CSS3 y JavaScript vanilla.
- Sin backend, frameworks ni sistema de publicación requerido para editarlo.
- Se permiten las integraciones ya usadas: Google Fonts para tipografías y `canvas-confetti` por CDN para la celebración.
- Los textos narrativos se editan en el HTML. El inventario del álbum y la asignación de medios a lugares se mantienen centralizados en `ubicacion-y-numeracion.js`; `index.html` contiene el punto donde se renderiza.
- La paleta, tamaños, grillas y detalles visuales deben poder personalizarse en `styles.css`; las fuentes y su asignación por sección se configuran en `fuentes.css`.

## Estructura narrativa actual

1. **Entrada:** pantalla mínima con la frase «vení, vamos ★» y un estado accesible de preparación. El botón de play aparece solo después de descargar y preparar el video ambiental, la pista principal, las fuentes usadas en la entrada y el confeti. Al tocarlo, la música y el video (silenciado y detrás de la pantalla de entrada) empiezan dentro del gesto; 1,2 segundos después se revela la presentación y una celebración moderada. La pausa visual se omite si está activado `prefers-reduced-motion`. No se lanzan serpentinas al cargar la entrada.
2. **Bienvenida:** hero de pantalla completa, mensaje para Tuli y espacio opcional para un video propio de fondo. Si no hay video, el fondo lila/celeste debe seguir viéndose bien.
3. **Introducción breve:** presenta el recorrido sin alargar el texto.
4. **Álbum de recuerdos:** collage adaptable organizado por los capítulos de la historia y configurado en `ubicacion-y-numeracion.js`. Antes del cierre final, la sección «en resumen:» muestra juntas en escritorio las dos fotos meme F027 y F028, con sus leyendas encima; en mobile se apilan verticalmente. En «Cierre», F123–F125 aparecen bajo el mensaje «fue una cosa hermosa e increible» y F127–F128 bajo «es que vos sos hermosa e increible»; ambos mensajes se editan en `index.html`.
5. **Cierre:** felicitación afectuosa y botón para volver a lanzar confeti, acompañados por la foto final como sticker destacado al costado del texto en escritorio y debajo en mobile.

Cada contenido tiene un ID estable (`F###` para fotos, `V###` para videos); cada lugar tiene un ID `P###` y una asignación de contenido. El orden de los lugares define el recorrido. La numeración visual queda apagada para la experiencia y se puede activar temporalmente para revisar la composición, sin borrar los IDs. Los títulos de los capítulos acompañan la navegación accesible sin ocupar espacio visual; «en resumen:» permanece visible antes de los memes. El video de Tuli recibiendo la nota se presenta solo, entre las fotos previas y el resto del capítulo del hospital.

## Criterios para medios y movimiento

- Usar rutas locales dentro de `assets/Fotos y videos/`, `assets/Fondos/` y `assets/musica/`.
- Las imágenes del álbum deben tener `alt` descriptivo y comenzar con `loading="lazy"`. Después de la primera interacción de scroll, adelantar su descarga al acercarse a 1200 px en mobile y 2200 px en desktop.
- Los videos del álbum comienzan automáticamente, mudos y en loop al entrar en pantalla; los controles nativos permiten pausar o activar el audio. Al salir del encuadre siguen reproduciéndose hasta que la persona los pause.
- Si el sistema indica `prefers-reduced-motion`, los videos del álbum no deben iniciar automáticamente, además de respetar la preferencia en animaciones CSS.
- Los Easter eggs se descubren con un botón de huevito accesible; al activarlo, la foto aparece más grande, destacada y en su lugar del recorrido, con marco divertido. Las imágenes tipo meme se muestran como parte visible del collage.
- En escritorio, cada capítulo puede tener un fondo local difuminado y teñido de lila: la foto del fondo debe poder reconocerse, sin recortarla ni quitar protagonismo a las fotos y videos del álbum. Se centra y se ajusta completa; el espacio libre conserva el fondo lila. En mobile se conserva el fondo base sin cargar esos fondos. Los dos fondos de festejo aparecen consecutivamente al recorrer esa sección. La foto final no funciona como fondo: acompaña al texto de cierre en un marco especial con un corazón, manteniendo el texto legible.
- El video ambiental del hero, si se usa, debe ser mudo y precargarse al entrar a la landing para estar listo tras el clic de entrada. La reproducción empieza con ese clic y el video debe permitir seguir leyendo el texto; si está activado `prefers-reduced-motion`, no se precarga ni se reproduce.
- El video protagonista conserva su audio y ocupa una pantalla propia, sin otras tarjetas ni una decoración tipo cuaderno a su alrededor; se destaca con el marco propio del medio.
- La música de fondo usa archivos locales y ofrece controles accesibles para pausar, reanudar, buscar en la pista y avanzar en orden aleatorio sin repetir hasta completar cada vuelta; cada pista respeta su duración verificada y luego avanza automáticamente. La pista principal empieza desde el gesto del botón de entrada y hay un acceso directo a «brinde por vos».
- Preferir imágenes en su proporción adecuada y usar `object-fit: cover` cuando convenga recortar sin deformar.
- Las animaciones son sutiles, no deben ocultar contenido y deben respetar `prefers-reduced-motion`. La transición de bienvenida y las serpentinas de entrada ocurren después del gesto de play, nunca al cargar la pantalla inicial.
- La pista principal se descarga y prepara antes de habilitar la entrada; las demás pistas se cargan solo cuando se seleccionan. Si falla un recurso necesario para preparar la entrada, el botón de play permanece oculto y se informa que hay que revisar la conexión y recargar.

## Límites y decisiones abiertas

- No agregar contenido personal hasta que lo comparta quien crea el regalo.
- No convertir la página en una experiencia con backend, cuentas, analítica o herramientas innecesarias.
- No fijar el número definitivo de fotos, videos o capítulos antes de conocer el material disponible.
- La celebración de Navidad puede reflejarse en detalles visuales o textos cuando se definan; la recibida y la historia personal siguen siendo el centro.
