#!/bin/sh
# Configuración inicial de GitHub: repositorio, Pages por Actions y protección de ramas.
# Ejecutar UNA vez, con `gh` autenticado:  sh scripts/github-setup.sh [nombre-del-repo]
set -e
REPO="${1:-truco-anotador}"
OWNER=$(gh api user --jq .login)

gh repo create "$REPO" --public --source . --remote origin --description "Anotador de truco argentino (PWA)"
ALLOW_MAIN_PUSH=1 git push -u origin main develop
git push origin --tags

# Pages se publica desde GitHub Actions (no desde una rama).
gh api -X POST "repos/$OWNER/$REPO/pages" -f build_type=workflow >/dev/null 2>&1 || \
  gh api -X PUT "repos/$OWNER/$REPO/pages" -f build_type=workflow >/dev/null
gh workflow run deploy.yml -f ref=main || echo "Lanzá Deploy a mano desde la pestaña Actions."

protect() {
  gh api -X PUT "repos/$OWNER/$REPO/branches/$1/protection" --input - <<JSON
{
  "required_status_checks": { "strict": true, "contexts": ["test"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0, "dismiss_stale_reviews": true },
  "required_conversation_resolution": true,
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
}
protect main
protect develop

echo "Listo: https://$OWNER.github.io/$REPO/"
