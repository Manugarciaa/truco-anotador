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

## ADR-014: Interfaz con poco texto y objetivos táctiles grandes

**Contexto.** La primera versión funciona pero tiene aspecto de prototipo: mucho texto, controles pequeños y poca jerarquía. Se usa en mesas reales, con una mano.

**Decisión.** Fondo de paño verde con relieve y botones con sombra de "presión". Tantos con efecto tiza mediante un filtro SVG aplicado al grupo completo de trazos. Cada canto se muestra como ficha con su valor en grande. El resultado se elige con dos botones del color de cada equipo que ya muestran los puntos. Las explicaciones quedan tras el botón de información, abiertas por defecto en inglés. Los botones principales miden 64 px o más.

**Alternativas.** Librería de componentes (agrega dependencias y compilación sin necesidad). Ilustraciones de cartas (peso y mantenimiento sin beneficio para anotar).

**Consecuencias.** El filtro no puede aplicarse a cada trazo por separado: un trazo horizontal o vertical tiene alto o ancho cero y WebKit no lo dibuja. Se aplica al grupo. La lógica de puntaje no cambia.
