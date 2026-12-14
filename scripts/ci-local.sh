#!/usr/bin/env bash
# CI locale — remplace le workflow GitHub Actions (.github/workflows/ci.yml,
# désormais en déclenchement manuel uniquement). Mêmes étapes, mêmes commandes.
#
#   pnpm ci:local                 # tout (c'est ce que lance le hook pre-push)
#   pnpm ci:local lint test       # seulement les étapes citées
#
# S'arrête à la première étape en échec (code de sortie ≠ 0).
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

ALL_STAGES=(install security lint typecheck test build e2e)
DEV_PORT=3000

stage_install() {
  pnpm install --frozen-lockfile
  pnpm db:generate
}

stage_security() {
  # Plus de filet GitHub derrière : sans gitleaks, on bloque (CLAUDE.md §4.1).
  if ! command -v gitleaks >/dev/null 2>&1; then
    echo "gitleaks introuvable — installer via 'brew install gitleaks'." >&2
    return 1
  fi
  gitleaks git --config .gitleaks.toml --redact --no-banner .

  # Non bloquant, comme dans ci.yml (durcissement prévu Phase 12).
  pnpm audit --audit-level=high --prod || echo "⚠ pnpm audit : vulnérabilités high+ signalées (non bloquant)."
}

stage_lint() {
  pnpm lint
  pnpm format:check
}

stage_typecheck() {
  pnpm typecheck
}

stage_test() {
  pnpm test
}

stage_build() {
  # `next build` et `next dev` écrivent tous deux dans apps/web/.next : builder
  # pendant que le serveur de dev tourne le casse. On refuse plutôt que de
  # sauter l'étape en silence.
  if lsof -iTCP:"$DEV_PORT" -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Un serveur écoute sur :$DEV_PORT — arrêter 'pnpm dev' avant le build." >&2
    return 1
  fi

  # Placeholders de build (identiques à ci.yml) : le build ne dépend d'aucun
  # secret réel. Les vraies valeurs sont injectées par Vercel au déploiement.
  NEXT_PUBLIC_SUPABASE_URL='https://example.supabase.co' \
    NEXT_PUBLIC_SUPABASE_ANON_KEY='placeholder-anon-key-for-build-only' \
    NEXT_PUBLIC_APP_URL='http://localhost:3000' \
    DATABASE_URL='postgresql://placeholder@localhost:5432/placeholder' \
    DIRECT_URL='postgresql://placeholder@localhost:5432/placeholder' \
    SUPABASE_SERVICE_ROLE_KEY='placeholder-service-role-key-for-build-only-32chars' \
    SUPABASE_JWT_SECRET='placeholder-jwt-secret-for-build-only-32chars' \
    ENCRYPTION_KEY='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' \
    INVITATION_SECRET='placeholder-invitation-secret-for-build-only-32chars' \
    RESEND_API_KEY='placeholder-resend-key-for-build-only' \
    pnpm build
}

stage_e2e() {
  # Smoke uniquement (pages publiques, zéro DB), comme l'ancien job CI. La
  # suite complète exige une base seedée : `pnpm e2e`. Le serveur de dev est
  # démarré par Playwright et lit les NEXT_PUBLIC_* de apps/web/.env.local.
  pnpm --filter @nexushub/e2e exec playwright install chromium
  pnpm --filter @nexushub/e2e exec playwright test tests/smoke.spec.ts
}

if [ "$#" -gt 0 ]; then
  stages=("$@")
else
  stages=("${ALL_STAGES[@]}")
fi

for stage in "${stages[@]}"; do
  if ! declare -F "stage_$stage" >/dev/null; then
    echo "Étape inconnue : '$stage'. Étapes : ${ALL_STAGES[*]}" >&2
    exit 2
  fi
done

# La CI GitHub testait le commit ; ici c'est l'arbre de travail.
if [ -n "$(git status --porcelain)" ]; then
  echo "⚠ Modifications non committées : la CI locale teste l'arbre de travail, pas uniquement ce qui sera poussé."
fi

started=$SECONDS
for stage in "${stages[@]}"; do
  printf '\n━━━ CI locale › %s ━━━\n' "$stage"
  stage_started=$SECONDS
  # Sous-shell `set -e` lancé hors condition : sinon bash désactive errexit
  # dans la fonction et seule la dernière commande de l'étape compterait.
  set +e
  (
    set -e
    "stage_$stage"
  )
  status=$?
  set -e
  if [ "$status" -ne 0 ]; then
    printf '\n❌ CI locale : étape « %s » en échec (%ss).\n' "$stage" "$((SECONDS - stage_started))"
    exit 1
  fi
  printf '✓ %s (%ss)\n' "$stage" "$((SECONDS - stage_started))"
done

printf '\n✅ CI locale OK — %s (%ss)\n' "${stages[*]}" "$((SECONDS - started))"
