# Flujo de trabajo

Volver a [[00-indice]]. Publicación: [[03-publicacion-e-instalacion]]. Pruebas: [[04-pruebas]].

## Modelo de ramas

```mermaid
flowchart LR
  F[feature/*, fix/*, docs/*] -->|PR + CI test| D[develop]
  D -->|PR release + CI test| M[main]
  H[hotfix/*] -->|PR + CI test| M
  M -->|deploy.yml| P[GitHub Pages]
  M -->|etiqueta vX.Y.Z| R[Release]
  H -.->|se reincorpora| D
```

| Rama | Función | Protección |
|---|---|---|
| `main` | Lo publicado en producción | PR obligatorio, job `test` en verde, sin force push ni borrado, también para administradores |
| `develop` | Integración de lo próximo a publicar | Igual que `main` |
| `feature/*`, `fix/*`, `docs/*`, `refactor/*`, `chore/*` | Un cambio acotado | Ninguna. Se borran al fusionar |
| `hotfix/*` | Corrección urgente que sale de `main` | Ninguna. Se fusiona a `main` y luego a `develop` |

## ADR-010: Ramas con integración previa a producción

**Contexto.** Ningún cambio puede llegar a `main` sin haberse probado, y siempre debe existir un punto anterior al cual volver.

**Decisión.** Modelo de dos ramas permanentes. Todo entra a `develop` por Pull Request y a `main` por un Pull Request de versión.

**Alternativas.** Desarrollo directo sobre `main` con ramas cortas (más simple, pero no deja un espacio de integración para probar en teléfonos antes de publicar). Git Flow completo con ramas `release/*` (excesivo para un solo desarrollador).

**Consecuencias.** Se prueba en `develop` y recién después se publica. Cada publicación es un único Pull Request revisable.

## ADR-011: Commits convencionales y ganchos locales

**Decisión.** Formato `tipo(ámbito): descripción`. Los ganchos de `.githooks/` rechazan localmente: commits directos en `main`, merges locales en `main`, pushes directos a `main`, mensajes con formato inválido, archivos de herramientas de asistencia y pruebas unitarias en rojo.

**Consecuencias.** El historial es legible y alimenta las notas de versión. Los ganchos son una ayuda local: la garantía real es la protección de ramas en GitHub.

## ADR-012: Etiquetas SemVer y reversión

**Decisión.** Cada versión publicada lleva una etiqueta anotada `vX.Y.Z` sobre `main`. Una etiqueta crea una publicación con notas generadas, solo si el commit ya está en `main`.

| Cambio | Incremento |
|---|---|
| Corrección sin cambio visible de reglas | patch (1.0.1) |
| Función nueva compatible | minor (1.1.0) |
| Cambio incompatible, por ejemplo formato de datos guardados | major (2.0.0) |

**Capas de respaldo**

| Capa | Qué protege | Cómo se usa |
|---|---|---|
| Historial de Git y ramas protegidas | Nada se sobrescribe ni se borra | `git log`, `git revert` |
| Etiquetas y Releases | Puntos de restauración nombrados | Republicar la etiqueta |
| Despliegue manual por referencia | Reversión en minutos sin tocar el código | Actions, Deploy, Run workflow, ref `vX.Y.Z` |
| `npm run backup` | Copia fuera de GitHub con todas las ramas y etiquetas | `git clone archivo.bundle` |

## ADR-013: Puerta de calidad en CI y en el despliegue

**Decisión.** El job `test` (pruebas unitarias y de extremo a extremo en Chromium y WebKit) es obligatorio para fusionar. El despliegue vuelve a correr las pruebas unitarias y estampa el hash del commit en el nombre de la caché del service worker.

**Consecuencias.** Un cambio que rompe el puntaje no se publica. Los teléfonos reciben cada versión nueva sin intervención manual.

## Procedimientos

**Cambio diario**: rama desde `develop`, `npm run test:all`, commit convencional, push, Pull Request a `develop`.

**Versión**: Pull Request `develop` a `main` titulado `release: vX.Y.Z`, merge, etiqueta anotada sobre `main`.

**Urgencia**: rama `hotfix/*` desde `main`, Pull Request a `main`, etiqueta de patch y Pull Request de reincorporación a `develop`.

**Reversión**: republicar la etiqueta anterior desde Actions; después corregir con `git revert` en una rama `fix/*`.
