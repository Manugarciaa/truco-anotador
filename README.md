# Anotador de Truco

Anotador de truco argentino para el celular. Funciona igual en iPhone y Android, sin internet, sin cuentas y sin publicidad. Incluye un modo en inglés que explica cada canto.

## Uso rápido

```bash
npm install          # una sola vez: dependencias de prueba y ganchos de Git
npm run serve        # http://localhost:8080
npm test             # pruebas del cálculo de puntos
npm run test:e2e     # pruebas en Chromium y WebKit
```

## Estructura

```
src/                 Aplicación publicada (HTML, CSS, JS, íconos, service worker)
tests/unit/          Pruebas del cálculo de puntos
tests/e2e/           Pruebas de flujo completo en navegador
scripts/             Servidor local, respaldo y configuración de GitHub
.github/workflows/   Integración continua, despliegue y publicaciones
.githooks/           Controles locales de commits y pushes
doc/                 Notas de diseño, reglas y decisiones (formato Obsidian)
```

## Documentación

Empezar por [`doc/00-indice.md`](doc/00-indice.md). El flujo de ramas, commits, etiquetas y reversión está en [`doc/05-flujo-de-trabajo.md`](doc/05-flujo-de-trabajo.md) y la guía resumida en [`CONTRIBUTING.md`](CONTRIBUTING.md).
