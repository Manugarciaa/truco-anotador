# Pruebas

Volver a [[00-indice]]. Publicación: [[03-publicacion-e-instalacion]].

## Automáticas

```bash
cd ~/Documents/truco-anotador
npm install       # una vez
npm test          # 20 pruebas del cálculo de puntos
npm run test:e2e  # flujo completo en Chromium y WebKit
npm run test:all  # ambas
```

Cobertura de `tests/unit/scoring.test.js`:

- Falta envido: partida a 30 y a 15, líder en cualquiera de los dos equipos, mínimo 1, ejemplo de Pagat (29 puntos, rival con 17, vale 1), reemplazo de la cadena y rechazos.
- Envido: todos los valores aceptados y rechazados, cadenas válidas e inválidas, quién suma en el "no quiero".
- Truco, retruco y vale cuatro: aceptado, rechazado y quién suma.
- Flor y "con flor me achico".
- Estado: tope, ganador, deshacer, eventos inválidos, fases malas y buenas.

## De extremo a extremo

`tests/e2e/e2e.mjs` prueba el flujo completo con Playwright en Chromium (perfil Pixel 7) y WebKit (perfil iPhone 14): envido encadenado, "no quiero", persistencia, deshacer, nombres, falta envido, modo inglés, aviso de ganador y recarga sin red. WebKit no es Safari de un iPhone real, así que no reemplaza la prueba en el teléfono.

## Manual en dispositivos reales

Publicar primero en HTTPS (el service worker no corre por HTTP en la red local). La integración continua ejecuta las pruebas automáticas en cada Pull Request, ver [[05-flujo-de-trabajo]].

iPhone:
- [ ] Se instala desde Safari y abre sin barra del navegador.
- [ ] La barra de estado y el borde inferior no tapan los botones.
- [ ] Al tocar el nombre del equipo no hay zoom.
- [ ] Modo avión: cerrar la app por completo, abrirla y ver que carga con el puntaje guardado.
- [ ] Cerrar la app a mitad de partida y reabrir.

Android:
- [ ] Chrome ofrece "Instalar app" y el ícono se ve bien.
- [ ] El botón Atrás no cierra la app sin querer.
- [ ] Modo avión con la app cerrada y reabierta.
- [ ] Probar con tamaño de fuente grande del sistema.

Ambos:
- [ ] Jugar una mano completa con una sola mano.
- [ ] Alternar ES y EN a mitad de una hoja.
- [ ] Partida a 15 y a 30, con y sin flor.
