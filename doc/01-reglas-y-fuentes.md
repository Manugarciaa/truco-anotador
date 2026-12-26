# Reglas y fuentes

Volver a [[00-indice]]. Decisiones derivadas: [[02-decisiones]].

## Fuentes consultadas

- Pagat, [Argentinean Truco](https://pagat.com/put/truco_ar.html): fuente principal. Leída completa.
- Ludoteka, [Truco](https://www.ludoteka.com/clasika/truco-en.html): contraste. Su texto es más impreciso en rechazos encadenados y en la falta envido.
- No se pudieron leer: el reglamento de Folklore y Tradiciones (error HTTP 500), el reglamento del Encuentro Nacional de Empleados de Rentas (PDF sin texto extraíble) y la página de WOPC (trata de un mazo, no de reglas).
- Las páginas de resumen de búsqueda (La Capital, La Nación, Wikipedia) se usaron solo para ubicar las fuentes. No se tomó ningún valor de ellas.

## Reglas implementadas

| Canto | Si quieren | Si no quieren |
|---|---|---|
| Envido | 2 | El que cantó suma 1 |
| Real envido | 3 (se suma a lo anterior) | Suma lo ya aceptado, o 1 si fue el primer canto |
| Falta envido | Lo que le falta al equipo que va ganando para llegar al tope | Suma lo ya aceptado, o 1 si fue el primer canto |
| Truco | 2 | El que cantó suma 1 |
| Retruco | 3 | El que cantó suma 2 |
| Vale cuatro | 4 | El que cantó suma 3 |
| Flor | 3 por cada flor anunciada | No aplica |
| Con flor me achico | Los rivales suman 3 por cada flor que tienen, más 1 | No aplica |
| Mano sin cantos | 1 | No aplica |

Cadena de envido admitida: envido, envido, real envido, falta envido. El real envido no se contesta con envido y la falta envido no se sube. Ejemplo de Pagat reproducido en las pruebas: envido, real envido, real envido y "no quiero" da 5 (2 + 3).

La falta envido vale lo mismo en malas que en buenas: el tope menos el puntaje del líder (mínimo 1). En partida a 15, el tope es 15.

## Variantes consultadas con el usuario

| Variante | Decisión |
|---|---|
| Falta envido en malas | Misma fórmula que en buenas (Pagat y Ludoteka). La variante "en malas gana la partida" solo aparece en resúmenes secundarios y no se implementó |
| Flor | Apagada por defecto, activable en el menú. Solo flor y "con flor me achico" |
| Contraflor y contraflor al resto | No incluidas. Pagat documenta tres variantes de contraflor al resto |
| Dos y tres reales envido | No incluidos |
| Falta envido en partida a 15 | Lo que le falta al líder para 15 |

## Puntos no verificados

- El conteo de las cartas del envido (20 más dos cartas del mismo palo) no se implementa. La aplicación solo suma lo que el usuario indica que ganó.
- El desempate del envido no se implementa. Lo resuelve la mesa al elegir el ganador.
- El texto de la guía "se canta en la primera baza" para el envido sale de Pagat (flor y envido se apuestan durante la primera baza).
- Ludoteka dice que no se puede contestar una falta envido, y Pagat que solo admite quiero o no quiero. Se tomó Pagat.
