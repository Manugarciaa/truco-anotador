# Flujo de trabajo

Detalle y justificación en [`doc/05-flujo-de-trabajo.md`](doc/05-flujo-de-trabajo.md).

## Reglas

1. `main` es lo publicado. Nunca se commitea ni se hace push directo: solo entra por Pull Request con CI en verde.
2. `develop` integra el trabajo. También se protege y recibe cambios por Pull Request.
3. Todo cambio vive en una rama corta: `feature/…`, `fix/…`, `docs/…`, `refactor/…`, `chore/…`. Las urgencias sobre producción salen de `main` como `hotfix/…`.
4. Commits convencionales: `tipo(ámbito): descripción`. Tipos: `feat fix docs style refactor perf test build ci chore revert`.
5. Cada versión publicada lleva una etiqueta anotada `vX.Y.Z` sobre `main`.

## Día a día

```bash
git switch develop && git pull
git switch -c feature/nombre-corto
# ...cambios...
npm run test:all
git commit -m "feat(ui): descripción breve"
git push -u origin feature/nombre-corto      # y abrir Pull Request hacia develop
```

## Publicar una versión

1. Actualizar `CHANGELOG.md` y `version` en `package.json` en una rama `chore/release-vX.Y.Z` hacia `develop`.
2. Pull Request `develop` → `main` con título `release: vX.Y.Z`. Debe pasar el job `test`.
3. Tras el merge, GitHub Pages se actualiza solo. Etiquetar:
   ```bash
   git switch main && git pull
   git tag -a vX.Y.Z -m "Versión X.Y.Z"
   git push origin vX.Y.Z
   ```

## Volver atrás

- Rápido, sin tocar el código: Actions → Deploy → Run workflow → ref `vX.Y.Z` anterior.
- Definitivo: `git revert` del commit o del merge defectuoso en una rama `fix/…` y Pull Request.
- Respaldo fuera de GitHub: `npm run backup`.
