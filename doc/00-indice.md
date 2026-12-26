# Anotador de Truco: índice

Aplicación web instalable (PWA) para anotar partidas de truco argentino en iPhone y Android. Sin cuentas, sin publicidad, sin servidor propio y con funcionamiento sin conexión.

## Notas

1. [[01-reglas-y-fuentes]]: reglas implementadas, fuentes y puntos no verificados.
2. [[02-decisiones]]: decisiones técnicas y de producto en formato ADR.
3. [[03-publicacion-e-instalacion]]: publicación gratuita e instalación en iPhone y Android.
4. [[04-pruebas]]: pruebas automáticas y checklist manual en dispositivos.
5. [[05-flujo-de-trabajo]]: ramas, commits, etiquetas, integración continua y reversión.

## Estado (v1)

| Requisito | Estado |
|---|---|
| Dos equipos con nombre editable | Hecho |
| Partida a 30 (15 malas + 15 buenas) o a 15 | Hecho |
| Tantos con palitos en grupos de cinco | Hecho |
| Envido, real envido, falta envido, truco, retruco, vale cuatro, quiero, no quiero | Hecho |
| Flor (opcional, apagada por defecto) | Hecho |
| Deshacer, guardado automático, aviso de ganador | Hecho |
| Modo inglés con explicación de cada canto, selector ES/EN siempre visible | Hecho |
| Juego de cartas online | Fuera de alcance (v2) |

## Estructura del código

```mermaid
flowchart LR
  HTML[src/index.html] --> CSS[css/styles.css]
  HTML --> SC[js/scoring.js]
  HTML --> I18[js/i18n.js]
  HTML --> APP[js/app.js]
  APP -->|usa| SC
  APP -->|usa| I18
  APP -->|guarda| LS[(localStorage)]
  SW[src/sw.js] -->|cachea| HTML
  MAN[src/manifest.webmanifest] --> HTML
  TEST[tests/unit/scoring.test.js] -->|prueba| SC
  E2E[tests/e2e/e2e.mjs] -->|prueba| HTML
```
