# Decisiones técnicas

Volver a [[00-indice]]. Reglas: [[01-reglas-y-fuentes]].

## ADR-001: PWA sin framework ni paso de compilación

**Contexto.** Debe funcionar igual en iPhone y Android, instalarse desde Safari y Chrome, trabajar sin red y no requerir una Mac.

**Decisión.** HTML, CSS y JavaScript planos, sin dependencias ni bundler. Se publica la carpeta tal cual.

**Alternativas consideradas.** App nativa (Xcode exige Mac y cuenta de pago en iOS), Flutter o React Native (compilación y tienda), React con Vite (paso de compilación sin beneficio en una pantalla).

**Consecuencias.** Cero mantenimiento de dependencias y arranque instantáneo. El código de interfaz se escribe a mano con delegación de eventos.

## ADR-002: Núcleo de puntaje puro y separado

**Contexto.** Los errores de puntaje, sobre todo la falta envido, son el riesgo principal.

**Decisión.** `src/js/scoring.js` contiene funciones puras sin DOM, cargables en Node y en el navegador. Las reglas se prueban en `tests/unit/scoring.test.js` con el ejecutor integrado de Node.

**Consecuencias.** Las pruebas no necesitan navegador. La interfaz solo traduce toques a llamadas.

## ADR-003: Estado como lista de eventos

**Contexto.** Se requiere deshacer, historial y guardado.

**Decisión.** Se guarda una lista de eventos (equipo, puntos, etiqueta). Los puntajes y el ganador se derivan de ella.

**Alternativas.** Guardar puntajes y una pila de copias del estado.

**Consecuencias.** Deshacer es quitar el último evento. El historial sale gratis. Un puntaje inconsistente es imposible.

## ADR-004: Los cantos se resuelven en una hoja con cadena explícita

**Decisión.** Cada canto abre una hoja donde se elige quién cantó, se arma la cadena de subidas y se muestra lo que vale si quieren y si no. El usuario solo indica el resultado.

**Motivo.** Evita memorizar tablas y enseña el puntaje al jugador extranjero. Se necesita saber quién cantó primero para asignar los puntos del "no quiero".

## ADR-005: Tantos como cuadrados de cinco, en SVG

**Decisión.** Cada grupo de cinco es un cuadrado con diagonal, como en el papel. Se dibujan los trazos vacíos en tenue. En partida a 30 hay dos filas, malas y buenas.

**Consecuencias.** Escala a cualquier pantalla sin imágenes y deja ver cuánto falta.

## ADR-006: Idioma y ayuda

**Decisión.** Selector ES/EN fijo en la barra superior. Los nombres de los cantos se mantienen en español. En inglés las explicaciones se muestran por defecto en cada hoja, y en español se activan con el botón de información. El idioma inicial sale del teléfono.

## ADR-007: Persistencia en `localStorage` con validación

**Decisión.** Se guarda en cada cambio. Al cargar se valida la forma de los datos y, si están dañados, se empieza de cero. Se pide almacenamiento persistente cuando el navegador lo permite.

**Consecuencias.** Sin servidor ni cuentas. Los datos viven en ese teléfono.

## ADR-008: Service worker con caché primero

**Decisión.** `src/sw.js` precachea todos los archivos y responde desde la caché. El flujo de despliegue reemplaza el marcador `__BUILD__` del nombre de la caché por el hash del commit.

**Consecuencias.** Funciona sin red desde la segunda carga. Cada publicación invalida la caché anterior sin intervención manual, así que los teléfonos reciben la versión nueva.

## ADR-009: Diseño para una mano

**Decisión.** Botones de 56 px o más, los cantos en la parte baja de la pantalla, hojas inferiores en vez de menús, campos de texto de 16 px o más para que iOS no haga zoom, pantalla encendida con Wake Lock y respeto de las zonas seguras. Tema oscuro único.

## ADR-014: Pizarra de almacén con guiños argentinos

**Contexto.** La primera versión funciona pero tiene aspecto de prototipo. Se usa en mesas reales, con una mano, y se eligió la dirección de la pizarra entre cinco propuestas.

**Decisión.** Diseño propio, sin partir de código visual anterior: marco de madera, pizarra con grano, números y textos a tiza en Caveat, tantos con efecto de tiza y botones con doble línea. Los guiños argentinos son discretos: celeste y amarillo sol para los equipos, una guarda de filete porteño bajo la barra, los palos de la baraja española en los botones (oro para el envido, espada para el truco, flor para la flor) y el texto en voseo. La tipografía se incluye en la aplicación para que funcione sin conexión. Las explicaciones usan la tipografía del sistema para leerse bien.

**Alternativas.** Ornamentos en las cuatro esquinas (se solapaban con los controles y recargaban). Cargar la fuente desde internet (rompe el uso sin conexión). Librería de componentes (dependencias y compilación sin necesidad).

**Consecuencias.** El filtro de tiza se aplica al grupo completo de trazos: un trazo recto tiene alto o ancho cero y WebKit no lo dibuja si se filtra por separado. Con flor activada, los tres botones inferiores pasan a disposición vertical para no desbordar. La lógica de puntaje no cambia.
