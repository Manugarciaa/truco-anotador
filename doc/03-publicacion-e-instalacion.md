# Publicación e instalación

Volver a [[00-indice]]. Flujo de ramas y reversión: [[05-flujo-de-trabajo]]. Pruebas: [[04-pruebas]].

Una PWA necesita HTTPS para instalarse y registrar el service worker. GitHub Pages lo ofrece sin costo. El sitio se publica con GitHub Actions desde `main`, y solo se publica el contenido de `src/`.

## Configuración inicial (una vez)

Requisitos: cuenta de GitHub y la CLI `gh` autenticada (`gh auth login`).

```bash
cd ~/Documents/truco-anotador
sh scripts/github-setup.sh
```

El script:

1. Crea el repositorio público y sube `main`, `develop` y las etiquetas.
2. Configura Pages para publicar desde Actions.
3. Lanza el primer despliegue.
4. Protege `main` y `develop`: Pull Request obligatorio, job `test` en verde, sin force push ni borrado, también para administradores.

El sitio queda en `https://TU_USUARIO.github.io/truco-anotador/`.

Alternativas de alojamiento gratuitas con HTTPS: Cloudflare Pages y Netlify.

## Publicar cambios

Ver [[05-flujo-de-trabajo]]: Pull Request a `develop`, luego Pull Request `develop` a `main`. Al fusionar en `main`, el despliegue corre solo.

## Volver a una versión anterior

Actions, Deploy, Run workflow, e indicar una etiqueta (por ejemplo `v1.0.0`). Se republica en pocos minutos sin modificar el repositorio.

## Instalar en iPhone

1. Abrir la URL en Safari.
2. Compartir, "Agregar a inicio", "Agregar".
3. Abrir el ícono "Truco" desde la pantalla de inicio. Debe abrirse sin barra del navegador.

## Instalar en Android

1. Abrir la URL en Chrome.
2. Menú de tres puntos, "Instalar app".
3. Abrir el ícono "Truco".

## Datos guardados

La partida vive en el teléfono. Instalar la app en inicio es la forma más segura de que el navegador no la borre por falta de uso. No hay copia en ningún servidor.
