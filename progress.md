# progress.md — NexusHub · Plan de développement

> **Dernière mise à jour :** 2026-05-17
> **Référent produit :** Angelo L.
> **Document maître produit :** [PRD-NexusHub.md](./PRD-NexusHub.md)
> **Document maître technique :** [CLAUDE.md](./CLAUDE.md)
>
> Ce fichier suit l'avancement **étape par étape**. Cocher les cases au fur et à mesure. Si une étape est bloquée, ajouter une note `> ⚠ Blocker:` en dessous.

---

## Légende

- `[ ]` à faire · `[x]` fait · `[~]` en cours · `[!]` bloqué · `[s]` skippé (avec justification)
- **Effort** : XS (< 0.5j) · S (0.5–1j) · M (1–3j) · L (3–7j) · XL (> 7j)

## Vue d'ensemble (jalons)

| Phase | Nom                                      | Effort cumulé | Statut |
| ----- | ---------------------------------------- | ------------- | ------ |
| 0     | Cadrage & fondations                     | M             | `[x]`  |
| 1     | Setup repo, CI/CD, sécurité de base      | M             | `[~]`  |
| 2     | Modèle de données + Auth                 | L             | `[x]`  |
| 3     | Design system + Shell applicatif         | L             | `[x]`  |
| 4     | Module Clients & Contacts (RACI)         | M             | `[x]`  |
| 5     | Module Projets (Kanban + règles auto)    | XL            | `[x]`  |
| 6     | Module Communications (Slack + Exchange) | XL            | `[ ]`  |
| 7     | Templates (Email + Kanban)               | M             | `[~]`  |
| 8     | Overview (Dashboard)                     | M             | `[ ]`  |
| 9     | Équipe, Paramètres, Notifications        | M             | `[ ]`  |
| 10    | i18n FR/EN                               | S             | `[ ]`  |
| 11    | Tests E2E + perfs + a11y                 | M             | `[ ]`  |
| 12    | Hardening sécurité + audit               | M             | `[ ]`  |
| 13    | Préparation release V1                   | S             | `[ ]`  |

---

## Phase 0 — Cadrage & fondations ✅ TERMINÉE (2026-04-27)

**Objectif :** Trancher les hypothèses du PRD §10 et figer les décisions structurantes avant d'écrire la moindre ligne de code applicatif.

- [x] **0.1** Validation des 15 hypothèses PRD §10 → [`docs/adr/0001-prd-hypotheses.md`](./docs/adr/0001-prd-hypotheses.md)
- [x] **0.2** ADR auth → **Supabase Auth** retenu → [`docs/adr/0002-auth.md`](./docs/adr/0002-auth.md)
- [x] **0.3** ADR base de données → **Supabase** retenu → [`docs/adr/0003-db.md`](./docs/adr/0003-db.md)
- [x] **0.4** ADR realtime → **Supabase Realtime** retenu → [`docs/adr/0004-realtime.md`](./docs/adr/0004-realtime.md)
- [x] **0.5** ADR jobs background → **Inngest** retenu → [`docs/adr/0005-jobs.md`](./docs/adr/0005-jobs.md)
- [x] **0.6** ADR design system → tokens depuis `mockups/styles.css` + Tailwind v4 + Radix → [`docs/adr/0006-design-system.md`](./docs/adr/0006-design-system.md)
- [ ] **0.7** Threat model détaillé STRIDE — sera affiné en Phase 12 avec audit final (squelette dans `docs/security.md`)
- [ ] **0.8** Provisioning comptes hébergement (Vercel, Supabase, Upstash, Resend, Sentry) → action utilisateur, à faire en Phase 1.5
- [ ] **0.9** Stratégie gestion secrets : **Vercel Encrypted Env** retenu pour V1 (simplicité + intégration native) → finalisation runbook en Phase 1.5

---

## Phase 1 — Setup repo, CI/CD, sécurité de base

**Objectif :** Un repo qui builde, qui teste, qui scanne les secrets, prêt à recevoir le premier feature commit.

### 1.1 Bootstrap monorepo

- [x] Init `pnpm` workspace + `turbo`
- [x] Créer arborescence `apps/web`, `packages/{db,domain,integrations,ui}`
- [x] Init Next.js 15 dans `apps/web` (App Router, TypeScript strict, Tailwind v4)
- [x] Configurer `tsconfig.base.json` partagé (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- [x] Ajouter `.editorconfig`, `.nvmrc` (Node 22 LTS), `.npmrc`

### 1.2 Outillage qualité

- [x] ESLint flat config (`@typescript-eslint/strict` + `eslint-plugin-security` + Next plugin)
- [x] Prettier + `prettier-plugin-tailwindcss`
- [x] Husky + lint-staged (gitleaks + lint sur fichiers modifiés, pre-push = CI locale complète `pnpm ci:local`)
- [x] commitlint + Conventional Commits (scopes définis)
- [x] Scripts root `pnpm dev | build | lint | typecheck | test | e2e | format | secrets:scan`

### 1.3 Tests

- [x] Vitest configuré (apps/web + packages/domain) avec coverage thresholds
- [x] Testing Library + `@testing-library/jest-dom`
- [x] Playwright configuré (`e2e/` workspace + smoke spec testant security headers)
- [x] MSW configuré pour mocker réseau
- [x] Premier test smoke (`<HomePage />` rend) + tests Kanban domain (15 cas)

### 1.4 Sécurité du pipeline

- [x] Pre-commit `gitleaks` (`.gitleaks.toml` avec rules custom Supabase/Slack/Resend)
- [x] CI : `install`, `security` (gitleaks + audit), `lint`, `typecheck`, `test`, `build`, `e2e` — **en local depuis le 2026-10-05** (`pnpm ci:local`, hook pre-push) ; workflow GitHub Actions conservé en `workflow_dispatch` manuel
- [x] CodeQL workflow (analyse statique JS/TS)
- [x] Renovate configuré (auto-merge patch, lock file maintenance, vulnerability alerts)
- [x] Template PR (`.github/pull_request_template.md`) avec checklist sécurité
- [x] CODEOWNERS pour paths sensibles
- [ ] Branch protection sur `main` (à activer dans GitHub UI après push initial)

### 1.5 Docs initiales

- [x] `README.md` (description, setup local, scripts, liens vers PRD/CLAUDE/progress)
- [x] `.env.example` exhaustif (toutes les variables, **aucune valeur**)
- [x] `docs/api.md` (squelette + table endpoints + Server Actions)
- [x] `docs/security.md` (politique secrets, threat model STRIDE, inventaire secrets, RLS)
- [x] `docs/runbooks/secret-rotation.md`, `incident-response.md`, `secret-management.md`

---

## Phase 2 — Modèle de données + Auth

### 2.1 Schéma Prisma

- [x] Modèles : `Workspace`, `User` (mirror auth.users), `Membership` (avec rôle `admin|member`), `Invitation` (token_hash + expires_at)
- [x] Modèles : `Client`, `Contact` (RACI enum), `ClientChannelMapping` (Slack workspace-level)
- [x] Modèles : `Project` (archive_auto_done opt-in), `ProjectType`, `ProjectMember` (role lead/member)
- [x] Modèles : `Column` (avec `is_blocked_system`), `Card` (`previous_column_id`, `short_ref` auto), `CardAssignee`, `ChecklistItem`, `Comment`
- [x] Modèles : `KanbanTemplate` + `KanbanTemplateColumn`, `EmailTemplate`
- [x] Modèles : `Integration` (encrypted_tokens + key_version + scope workspace/user), `OAuthState`
- [x] Modèles : `Notification`, `PushSubscription`, `NotificationPreference`, `ActivityEvent`, `AuditLog` (append-only)
- [x] Modèles : `EmailMessage`, `SlackMessage` (Note V1.5)
- [x] Index sur `workspace_id`, `client_id`, `due_date`, `column_id`, `created_at` + uniques métier
- [x] **RLS Postgres** complet (`prisma/sql/02_rls_policies.sql`) — policies par workspace_id, Admin-only sur invitations/intégrations/audit
- [x] Triggers (`prisma/sql/03_triggers_and_constraints.sql`) : sync auth.users → public.users, last-Admin protection, garde Bloqué column unique, short_ref auto, updated_at générique
- [x] Soft delete (`deleted_at`) sur `Project`, `Card`, `Client`, `Contact`, `Comment`
- [x] Helpers Postgres (`prisma/sql/01_extensions_and_helpers.sql`) : `workspace_ids_for_current_user()`, `is_workspace_admin()`
- [x] Schéma validé via `prisma validate` + `prisma generate` OK
- [x] Migration initiale appliquée sur Supabase staging (`bnd-os-staging`, eu-west-1) via MCP : 5 migrations versionnées (`prisma/migrations/202604271000{01..05}_*`), 27 tables, RLS active sur 100%
- [ ] Seed dev (5 clients, 14 projets fictifs, types des mockups) — à écrire en Phase 2.3

### 2.2 Crypto utilitaire

- [x] `packages/domain/crypto` : AES-256-GCM `encryptString` / `decryptString` avec key versioning (rotation prête)
- [x] HMAC-SHA-256 `hmacSha256` / `verifyHmacSha256` (signature invitations, webhooks)
- [x] SHA-256 hex `sha256Hex` (token-at-rest)
- [x] `randomToken` (url-safe, 256-bit entropy)
- [x] `createInvitationToken` / `validateInvitationTokenShape` (token = random.hmac, hash en DB)
- [x] `timingSafeEqual` (constant-time string compare)
- [s] Argon2id wrapper : **délégué à Supabase Auth** (cf. ADR 0002) — pas d'implémentation NexusHub
- [x] **25 tests unitaires** : round-trip, IV unique, key rotation, GCM auth-tag, HMAC verification, token forgery, timing safety

### 2.3 Auth (Supabase Auth + flow invitation custom)

- [x] Supabase project configuré (signup OFF, JWT 3600s, refresh rotation, password ≥ 12, HIBP, redirect URLs)
- [s] SMTP custom Supabase → Resend (reporté — fallback dev console en place via `EmailAdapter`, plug Resend quand prêt)
- [x] Client Supabase server-side (`@supabase/ssr`) + admin client (`createSupabaseAdmin`)
- [x] Login email/password — Server Action `signIn` (rate limit Upstash 5/15min keyed IP+email + fallback in-memory dev)
- [x] Logout Server Action (`signOut`)
- [x] Mot de passe oublié — Server Action `forgotPassword` (rate limit 3/h, message générique anti-énumération)
- [x] **Invitation flow custom** complet :
  - [x] Server Action `createInvitation` (rôle Admin requis via `requireAdmin`, audit log, rate limit 20/24h)
  - [x] Génération token random 256 bits + HMAC (clé `INVITATION_SECRET`) — `crypto.createInvitationToken`
  - [x] Stockage `Invitation { email, role, workspace_id, token_hash (SHA-256), expires_at, status, consumed_at }`
  - [x] Email rendu en plain-text + HTML sanitizé (XSS escape testé) — Resend ou console fallback
  - [x] Page `/signup/[token]` avec branches valide / invalide / expiré / consumed / révoqué
  - [x] Validation token (HMAC + expiry + status) → `supabase.auth.admin.createUser()` + Membership + login auto, le tout en transaction Prisma
  - [x] Audit log `invitation_created` / `invitation_accepted`
  - [x] Idempotence : nouvelle invitation pour même email révoque les pending précédents
- [x] Sessions Supabase via `@supabase/ssr` : cookies httpOnly + Secure (prod) + SameSite=Lax, refresh silencieux dans middleware
- [x] CSRF double-submit (`@/lib/csrf`) sur tous les Server Actions mutables
- [x] `requireUser()` / `requireAdmin()` helpers (`@/lib/auth`) — utilisent `auth.getUser()` (validation JWT, pas `getSession`)
- [x] Audit log helper (`@/lib/audit`) avec `recordAudit()` fail-safe
- [x] **Domain tests** : 10 tests `invitations` (TTL 72h exact, expired/consumed/revoked, ordering security)
- [x] **Web tests** : 7 tests email template (XSS escape, embedding, locale FR Paris timezone)
- [ ] **E2E tests Playwright** : login OK/KO, invitation flow (valide/expirée/forgée/déjà-utilisée) — Phase 11

### 2.4 Headers & middleware sécurité

- [x] `middleware.ts` : auth gating (redirect /login ↔ /overview), session refresh silencieux, CSP avec nonce per request, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- [x] `next.config.ts` : `poweredByHeader: false`, security headers globaux
- [ ] Lighthouse CI security score ≥ 95 — Phase 11

---

## Phase 3 — Design system + Shell applicatif ✅ TERMINÉE (2026-04-29)

### 3.1 Design tokens ✅

- [x] Variables CSS de `mockups/styles.css` portées dans `packages/ui/src/tokens/components.css`
- [x] Mode clair + mode sombre + mode Système (lot B, 2026-10-03 — avancé depuis V1.5)
- [x] Polices Plus Jakarta Sans via `next/font`
- [ ] Storybook 8 — reporté Phase 12 (tests visuels Chromatic)

### 3.2 Composants UI primaires ✅ (Step B.1)

- [x] `Avatar` (sm/md/lg, default/gradient/client)
- [x] `Tag` (11 variants : success/danger/warning/info/primary + 6 catégories)
- [x] `BadgeAuto` (gradient violet/rose)
- [x] `ClientDot` (5 couleurs token)
- [x] `NavItem`, `ClientRow`, `MetricCard`, `SearchBar`, `ContextChip`
- [x] `Sidebar` (+ Brand/Section/Footer), `Topbar`, `ContextBar`
- [x] **Tests** : 54 tests Vitest + RTL (atoms + molecules + organisms), 80% coverage
- [ ] Reporté V1.5 : `Modal`, `Toast`, `Tooltip`, `DropdownMenu`, `ProgressBar` (apparaissent quand un module les demande)

### 3.3 Shell ✅ (Step B.2 + B.3)

- [x] `<Sidebar>` (brand + Main menu + Clients actifs + Atelier + UserChip)
- [x] `<Topbar>` (SearchBar disabled + bouton "+ Nouveau projet")
- [x] `<ContextBar>` (breadcrumb pathname-aware + ClientFilterChip)
- [x] `<AppLayout>` server component (Promise.all : workspace, profile, clients, projectsCount, activeClient)
- [x] **Filtre client global** : URL `?client=<slug>` source-of-truth (no Zustand)
  - `getClientFilterFromSearchParams` + `resolveActiveClient` (server)
  - `<ClientLink>` / `<AllClientsLink>` (client) + `<NavLink>` qui préserve le filtre
  - 18 tests unitaires (domain `client-filter` + lib `client-filter-url` + ClientFilterChip)
- [x] Routing protégé `(app)` group avec `requireUser` (middleware déjà en place)
- [x] E2E `shell-auth-gate.spec.ts` : 9 routes × redirect /login, login brand mark
- [ ] Pages 404, 500, accès refusé — reporté Phase 9 (cohérent avec settings/team)

### 3.4 Pages auth ✅ (livré en Phase 2.5)

- [x] Page `/login` (mockup `01-login.html`)
- [x] Page `/signup/[token]` (mockup `02-signup.html`)
- [x] Page `/forgot-password`
- [x] Tests E2E auth-gate (login OK avec next= param)

### 3.5 /overview + /team adaptés au shell ✅ (Step B.4 + B.5)

- [x] `/overview` : `getOverviewMetrics({ workspaceId, clientId? })` recalcule les 4 compteurs (clients, projets, membres, cartes bloquées) selon le filtre client. Empty state "Aucun projet pour <client>" + ton danger sur cartes bloquées.
- [x] `/team` : MetricCards (membres, invitations en attente avec ton warning) + empty state "Vous êtes seul(e)" + 7 placeholder pages pour les routes pas encore implémentées (`<ComingSoon>`).
- [x] 41 tests web (3 nouveaux pour `getOverviewMetrics` avec mocks Prisma hoisted)

---

## Phase 4 — Module Clients & Contacts (RACI) ✅ TERMINÉE (2026-04-29)

### 4.1 Domaine ✅ (Step C.1)

- [x] `packages/domain/clients` : `CLIENT_COLOR_TOKENS`, `computeInitials` (NFD + diacritics), `validateClientName` / `validateInitials` / `validateContactName`, `parseDomainList` (RFC 1035 labels, dedup), `RACI_VALUES` + `raciLabelFr` (R/A/C/I) + `raciTagVariant` (info/warning/success/neutral), `canDeleteClient` (PRD §10 #14)
- [x] 19 tests unitaires (suite domain : 71 → 90)

### 4.2 UI ✅ (Step C.3)

- [x] Page `/clients` master/detail driven by URL : `?selected=<slug>` + `?edit=1`
- [x] Form création/édition client (5-color swatch picker, initiales auto si vide, domaines email pour Exchange auto-association, notes)
- [x] Table contacts avec RACI Tag (R bleu / A ambre / C vert / I gris)
- [x] Form ajout / édition contact (RACI pill row 4-segments + "—")
- [x] Soft delete client (avec confirmation native) + soft delete contact
- [ ] Corbeille / restauration Admin reportée Phase 9 (settings)
- [ ] Mapping canaux Slack reporté Phase 6 (Communications)

### 4.3 API ✅ (Step C.2)

- [x] Server Actions : `createClient`, `updateClient`, `deleteClient`, `createContact`, `updateContact`, `deleteContact`
- [x] Zod schemas wrappant les validators du domain (`lib/schemas.ts`)
- [x] `lib/queries.ts` : `listClients`, `getClientBySlug` (avec contacts + active-projects counts dans une seule transaction Prisma)
- [x] CSRF + `requireUser` (clients CRUD ouvert à Member, PRD §6.7) + workspaceId defence-in-depth + audit log `client_deleted`
- [x] 18 tests web supplémentaires (3 schemas + 11 actions Prisma-mocked + e2e auth-gate sub-routes /clients?selected=)

---

## Phase 5 — Module Projets (Kanban + règles auto) ✅ TERMINÉE (2026-04-30)

### 5.1 Wizard nouveau projet ✅ (Step D.1)

- [x] 4 étapes : infos / type / template / récap
- [x] 5 types built-in (Campagne / Ongoing / Lancement / Spot TV / Social Media)
- [x] 5 templates Kanban (Campagne créa _recommandé_, Production vidéo, Social Media, Standard, Vide)
- [x] Server Action `createProject` — transaction unique (ProjectType upsert + Project + colonnes copy-on-create + colonne `Bloqué` system + Lead member)
- [x] Validation Zod (nom 1-120, dates END_BEFORE_START)

### 5.2 Domaine — règles métier critiques ✅ (Step D.3 + déjà ports en Phase 2)

- [x] `packages/domain/kanban` : `evaluateAutoAdvance`, `shouldMoveToBlocked`, `shouldRestoreFromBlocked`, `isArchiveCandidate`, `AUTO_ADVANCE_DELAY_MS = 1800`
- [x] `packages/domain/projects` : `computeCardPosition` (sparse 1024-step), `buildProjectColumns`, `buildMonthGrid`, `monthGridRange`, etc.
- [x] **Tests unitaires** (116 specs domain — couverture des règles auto + boundaries)

### 5.3 UI Kanban ✅ (Step D.2)

- [x] `<KanbanBoard>` avec `@dnd-kit/core` 6.3.1 + `@dnd-kit/sortable` 10.0.0 + `@dnd-kit/utilities` 3.2.2 (PointerSensor 4px activation, DragOverlay)
- [x] `<KanbanColumn>` + colonne Bloqué (drop refusé, fond rouge pastel)
- [x] `<KanbanCard>` (titre, tag catégorie coloré, #shortRef, badge Bloqué)
- [x] Toggle Kanban ↔ Calendrier (par projet et workspace) avec icônes SVG
- [x] "+ Ajouter une carte" inline (form en bas de colonne, optimistic + transition)
- [x] Move atomique côté serveur (`moveCard` action, midpoint position)
- [x] Hydration mismatch dnd-kit fixé via `useId()` sur `DndContext`
- [ ] "+ Colonne" + menu ⋯ rename/move/delete (sauf Bloqué) — V1.5
- [ ] Realtime sync multi-user (Supabase Realtime) — V1.5

### 5.4 Modal détail carte ✅ (Step D.4)

- [x] URL-driven `?card=<id>` (shareable + back-button friendly)
- [x] Layout main + side rail (port mockup 1:1)
- [x] Titre éditable + auto-save debounced 600ms
- [x] Description auto-save 600ms
- [x] Catégorie : 6 tags built-in + custom freeform (réutilisés dans le workspace)
- [x] Échéance avec auto-routing Bloqué/restauration
- [x] **Checklist** : add (Enter)/toggle/delete, progress bar live, bandeau vert "Checklist complète ✓", countdown 1.8s **annulable**, déplacement auto vers next column via `advanceCard` (re-vérifie côté serveur)
- [x] Bandeau rouge si carte en Bloqué (CTA "Modifier l'échéance")
- [x] Actions side : Supprimer (corbeille V1.5 pour Dupliquer/Archiver)
- [ ] Commentaires (Phase 8 — Overview)

### 5.5 Vue Calendrier ✅ (Step D.5)

- [x] Grille mensuelle 6×7 (Lun-Dim, ISO)
- [x] Navigation ‹ Mois Année › + bouton Aujourd'hui (préserve filtre client global)
- [x] Tâches positionnées sur `dueDate`, clic → modal carte du projet
- [x] Légende dynamique (clients réellement présents dans le mois ou client filtré)
- [x] 2 routes : `/projects/calendar` workspace + `/projects/[id]/calendar` projet
- [x] Cartes en colonne Bloqué : bordure rouge

### 5.6 Reconcile-on-read auto-Bloqué + archivage 30j ✅ (Step D.6)

> Décision : pas de cron. Les règles sont déterministes et idempotentes. On les applique inline avant chaque lecture des cartes (kanban / calendar / overview), ce qui converge la DB au moment où l'utilisateur regarde et élimine la dépendance à un scheduler externe.

- [x] `apps/web/features/projects/lib/reconcile.ts` : `reconcileOverdueRouting` (block + restore) + `applyAutoArchive` (30j opt-in) + `reconcileBeforeRead`
- [x] Idempotent (rappel dans le test : 2× → 0 changement)
- [x] Hooks dans 4 routes : `/projects/[id]`, `/projects/[id]/calendar`, `/projects/calendar`, `/overview`
- [x] 8 tests Prisma-mocked (block, last-column skip, restore, idempotence, no-op, archive, archive-skip-bumped-out, archive-empty)
- [ ] Cron d'envoi d'**emails de notification** (auto-bloqué, échéance proche, etc.) → reporté Phase 9 / 13 (effets de bord externes nécessitent un événement temporel, pas un calcul)

### 5.7 Vue Liste — 3e vue projet ✅ (2026-05-14)

- [x] Route `/projects/[id]/list` (page.tsx + loading.tsx skeleton)
- [x] `<ViewToggle>` 3-options (Kanban / Liste / Calendrier) — actif dérivé du `usePathname`, préserve les params au switch
- [x] Lignes-cards CSS-grid alignées sur un header de colonnes (Titre + colonnes optionnelles + delete trail)
- [x] Picker « Colonnes (N) » : Colonne / Référence / Catégorie / Échéance / Assignés / Checklist / Template
- [x] Préférence par-projet en localStorage (`nx:list-cols:<projectId>`)
- [x] Groupement par colonne Kanban (sections), sections vides masquées
- [x] Icône `ListIcon` ajoutée au shell

### 5.8 Raccourci d'avancement carte ✅ (2026-05-14)

- [x] Case à cocher 18×18 en haut-gauche de chaque card (Kanban + Liste)
- [x] Server Action `skipCardToNextColumn` — bypasse la gate "checklist complète", même destinataire que `advanceCard` (next user-column, skip système Bloqué)
- [x] Step-checklist de la colonne d'arrivée semée comme `moveCard` (first-visit only — état coché préservé sur retour)
- [x] `movedToLastAt` stampé si dernière colonne user (cohérent avec archive 30j)
- [x] Désactivée sur dernière colonne et sur colonne Bloqué
- [x] Optimistic update via `CARD_ADVANCED_EVENT` (board + liste s'écoutent), `pointerdown` stoppé pour ne pas drag-start
- [s] Calendrier — skippé : les chips 1-ligne n'ont pas la place

### 5.10 Vue liste — todo-list completion sur dernière colonne ✅ (2026-05-18, raffiné le 2026-05-19)

- [x] DB : `Card.completedAt DateTime?` (migration `20260518150001_card_completed_at`, index partiel pour les non-null)
- [x] **Itération 1 (2026-05-18, déprécié)** : toggle manuel `toggleCardCompletion` + `CardCompleteCheckbox` interactif. Le user pouvait cocher/décocher indépendamment de la position de la carte
- [x] **Itération 2 (2026-05-19, remplace l'itération 1)** : `completed_at` devient **automatiquement** dérivé de la position de la carte
  - DB trigger `sync_card_completed_at` (migration `20260519140001_card_completed_at_auto_sync`) : `BEFORE INSERT OR UPDATE OF column_id` sur `cards` ; stamp `NOW()` quand `column_id = last_user_column`, clear `null` sinon. Backfill inclus pour l'existant
  - Suppression du toggle manuel : action `toggle-card-completion.ts` + tests + composant `CardCompleteCheckbox` retirés du repo
  - Remplacement par `CardCompletedBadge` (composant pur read-only, juste un SVG check stylé `nx-card-advance[data-state=checked]`) rendu à la place de `CardAdvanceCheckbox` quand `isInLastUserColumn`
  - Strikethrough du titre piloté désormais par `isInLastUserColumn` (single source of truth = position), pas plus par `card.completedAt` (qui reste cohérent grâce au trigger)
- [x] Scope : list view uniquement (Kanban inchangé pour cette itération)

### 5.9 Filtres projet ✅ (2026-05-14)

- [x] Util `card-filter.ts` — parse / serialize URL params, build Prisma `where` (full + filterClauses only pour nested includes)
- [x] `<ProjectFiltersBar>` : recherche debouncée 220ms + bouton « Filtres (N) » + popover + pills actifs (X par pill + « Tout effacer »)
- [x] Sections popover : Colonne, Catégorie (built-in + custom merged), Assignés, Template, Échéance (chips : Toutes / En retard / Aujourd'hui / 7 jours / Sans échéance / Plage personnalisée)
- [x] Sémantique : OR à l'intérieur d'une section, AND entre sections
- [x] Recherche : `title` contains (insensitive) OR `shortRef` numérique
- [x] URL params `?q=&col=&cat=&asg=&tpl=&due=` partageables, survivent au rafraîchissement
- [x] Câblé dans les 3 vues (Kanban / Liste / Calendrier — calendrier intersect avec la plage du mois)
- [x] `ViewToggle` préserve les params filtres + `?client=` global ; drop les params vue-spécifiques (`month`, `card`, `new`)

---

## Phase 6 — Module Communications (Slack + Exchange)

### 6.0 Intégration IMAP générique (Communications iter 2)

- [x] IMAP mailbox integration — read-only V1, multi-mailbox per user, autodiscover, unified UI, filter dropdown. Migration `20260715142026_imap_integration_foundations` applied to shared Supabase on 2026-07-15.

### 6.0b Mail send (Communications iter 3)

- [x] Mail send — V1 outbound (Reply / Reply-All / Forward / Nouveau) via Graph sendMail + IMAP SMTP. Drafts DB, signatures per mailbox, outbox pattern (queued → sending → sent | failed), rate limit dual window (50/h + 300/day). Migrations `20260716134517_mail_send_foundations` + `20260716140000_audit_mail_sent` appliquées à la Supabase partagée le 2026-07-16.

### 6.0c Mail attachments V1.5 (Communications iter 4, 2026-07-15 → 2026-07-17)

- [x] Pièces jointes — réception (lazy-fetch au download depuis IMAP/Graph) + envoi (drag & drop multi-fichiers dans le `ComposePanel`) + Forward reprise automatique. Table `email_attachments` (`AttachmentScanStatus` : pending/clean/dirty/scan_failed) + `email_messages.has_attachments` (denorm, badge 📎 `MailList`) + `mail_drafts.compose_attachments`. Bucket Supabase Storage privé `mail-attachments` (RLS scopée workspace_id) créé le 2026-07-16 (Task 3), migration `20260716201000_mail_attachments` appliquée à la Supabase partagée le 2026-07-16. Caps 25 MB/fichier + 25 MB/mail + 20 fichiers, cap Graph 3 MB/pièce jointe à l'envoi. Rate limits `mail_attachment_upload` 30/h + `mail_attachment_download` 100/h. Dédup SHA-256 par workspace.
  - **Note** : pivot **VirusTotal → ClamAV self-hosted** en cours d'itération — le tier gratuit VirusTotal interdit l'usage en produit commercial (clause CGU). Scan synchrone bloquant via daemon ClamAV (TCP INSTREAM, `clamscan`/`clamdscan`, `localFallback: false`), déployé sur Fly.io. Voir [`docs/runbooks/mail-attachments.md`](./docs/runbooks/mail-attachments.md).
  - **Post-merge, avant test utilisateur** : déployer le daemon ClamAV sur Fly.io (`fly volumes create` + `fly deploy`, voir runbook §2.1) et renseigner `CLAMAV_HOST`/`CLAMAV_PORT` sur Vercel (Preview + Production) — non fait automatiquement par ce merge.
- [ ] V2 next : `Workspace.storageQuotaBytes` + enforcement à l'upload (trigger : plus gros workspace > 1 GB — voir runbook §8 monitoring SQL). Demandé explicitement par l'utilisateur, à ne pas oublier.

### 6.0d Recipient autocomplete V1.6 — DONE (2026-07-24)

- Server action `searchRecipients` + Zod input + rate limit `recipient_search` 300/min
- Pure matcher/ranking lib (unit tested)
- `RecipientField` chips-dropdown component
- ComposePanel migration `string` → `string[]` state, Cci field visible
- No DB migration, no new dep

### 6.1 Intégration Slack

- [ ] Setup app Slack (manifest, scopes mini : `channels:read`, `chat:write`, `users:read`)
- [ ] OAuth flow (state HMAC + nonce Redis TTL 10min)
- [ ] Stockage tokens chiffrés AES-256-GCM (`Integration` table, `key_version`)
- [ ] Refresh token rotation
- [ ] Webhook Events API : signature `X-Slack-Signature` vérifiée, timestamp < 5min
- [ ] Mapping canal ↔ client (UI workspace-level)
- [ ] Ingestion messages → table `SlackMessage` filtrée par client
- [ ] Envoi via `chat.postMessage` (attribution auteur NexusHub)
- [ ] Tests : signature webhook valide/invalide, mapping, ingestion, envoi

### 6.2 Intégration Microsoft Graph (Exchange)

- [ ] Setup app Azure AD (scopes mini : `Mail.Read`, `Mail.Send`, `User.Read`)
- [ ] OAuth délégué (par utilisateur) — chaque membre connecte sa boîte
- [ ] Stockage tokens chiffrés (idem Slack)
- [ ] Subscription Graph (webhook validation `validationToken` + `clientState`)
- [ ] Auto-association email → client (par domaine déclaré sur fiche client)
- [ ] Envoi via Graph `/sendMail`
- [ ] Tests integration

### 6.3 UI Communications

- [ ] Layout 2 panneaux (liste 380px + reader)
- [ ] Onglets Mails / Slack / Notes (Notes désactivé V1)
- [ ] Liste avec compteurs non lus + badge client coloré (mode tous clients)
- [ ] Reader : sujet, expéditeur, client, heure, corps
- [ ] Composer : recipients pills, CC, sélecteur template email, bouton Envoyer (⌘+Enter)
- [ ] Badge "Aide IA · V1.5" désactivé visuel
- [ ] Filtre client global appliqué automatiquement
- [ ] Tests E2E : envoyer un mail avec template, recevoir un Slack et répondre

---

## Phase 7 — Templates (Email + Kanban)

### 7.1 Templates Email

- [ ] Page `/templates/email`
- [ ] Liste + éditeur (objet + corps + variables cliquables)
- [ ] Variables : `{contact_name}`, `{client_name}`, `{project_name}`, `{sender_name}`, `{date}`
- [ ] Mode prévisualisation (variables remplacées par exemples)
- [ ] CRUD + duplication
- [ ] Sécurité : interdit le HTML brut dans le corps (sanitize côté serveur)

### 7.2 Templates Kanban ✅ (2026-05-14)

- [x] Page `/templates/kanban` (KanbanEditorShell, toolbar + board)
- [x] Sélecteur dropdown + CRUD (`createKanbanTemplate`, `updateKanbanTemplate`, `deleteKanbanTemplate`, `duplicateKanbanTemplate`)
- [x] Vue colonnes interactive (renommer inline, drag horizontal `@dnd-kit/sortable`, menu ⋯, +Colonne)
- [x] Édition du titre du template inline
- [x] Step-checklist par colonne (modal portaled, max 20 items par colonne)
- [s] Colonne Bloqué fixe non éditable → N/A ici : les templates Kanban sont user-facing uniquement, la colonne Bloqué est ajoutée au moment du `createProject` (system column, copy-on-create)
- [x] **Test critique respecté** : un template est figé au moment de la création du projet (copy-on-create des colonnes vers le projet) — `createProject` accepte UUID (DB template) OU id built-in via `TemplateIdSchema.refine`
- [x] Step-checklist se propage au projet : `KanbanTemplateColumn.stepChecklist` → `Column.stepChecklist` → semée comme items dans chaque carte de la colonne avec `columnSourceId` (préserve l'état coché si la carte revient via `moveCard` / `skipCardToNextColumn`)
- [x] **Template Kanban → template carte par défaut** ✅ (2026-05-18)
  - DB : `kanban_templates.default_card_template_id` + `projects.default_card_template_id` (UUID NULL FK ON DELETE SET NULL, migration `20260518100001_kanban_default_card_template`)
  - Server : `createKanbanTemplate` / `updateKanbanTemplate` / `duplicateKanbanTemplate` propagent le champ ; ownership validée via `cardTemplate.findFirst({ workspaceId, deletedAt: null })` (defence-in-depth contre un id provenant d'un autre workspace)
  - Snapshot : `createProject` copie `kanbanTemplate.defaultCardTemplateId` dans `project.defaultCardTemplateId` à la création (cohérent avec le freeze copy-on-create des colonnes — éditer le template Kanban plus tard ne touche pas les projets existants)
  - Resolution cascade dans `createCard` : `?templateId=` explicite → `project.defaultCardTemplateId` → workspace `CardTemplate.isDefault` → aucun template
  - UI : sélecteur « Template de carte » dans l'éditeur de template Kanban (sous le champ Nom), `— Défaut du workspace —` quand non défini, hint sur la sémantique snapshot
  - Tests : 5 sur `createKanbanTemplate/updateKanbanTemplate` (workspace ownership, undefined vs null, propagation au transaction) + 3 sur `createCard` (3 paliers de la cascade)

---

## Phase 8 — Overview (Dashboard)

- [ ] Bandeau de salutation contextuel (jour, prénom, métriques résumées)
- [ ] 6 métriques (projets actifs, mes tâches, Slack non lus, mails non lus, cartes bloquées en rouge, échéances aujourd'hui)
- [ ] Panneau "Tâches urgentes" (5 max, marker coloré, badge client)
- [ ] Panneau "Avancement projets" (barres + couleurs)
- [ ] Panneau "Activité récente" (feed avec badges Auto)
- [ ] Filtrage automatique par client actif
- [ ] Tests E2E : ouvrir Overview en mode tous-clients puis client, vérifier recalcul

---

## Phase 9 — Équipe, Paramètres, Notifications

### 9.1 Équipe & invitations (Admin only) — partiel (avancé en Phase 2.5)

- [x] Page `/team` (liste membres + invitations en attente + form d'invitation)
- [x] Inviter (email + rôle) — `createInvitation` Server Action
- [x] Retirer un membre — `removeMember` Server Action (Admin only, Last-Admin protégé via trigger DB)
- [x] Modifier le rôle d'un membre — `changeMemberRole` Server Action (Last-Admin protégé)
- [x] Révoquer une invitation pending — `revokeInvitation` Server Action
- [x] Protection dernier Admin (trigger Postgres `protect_last_admin` + UI désactivée pour soi)
- [x] Audit log : `invitation_created`, `invitation_accepted`, `invitation_revoked`, `member_removed`, `member_role_changed`
- [ ] Refonte UI complète (avatars, table moderne) en Phase 3 design system
- [ ] Tests E2E Playwright (login → invite → accept → remove) en Phase 11

### 9.5 User management — Phase A (rôles + super-admin) ✅ (2026-05-15)

- [x] DB : `Role` enum étendu à `admin | user | viewer` via in-place RENAME + ADD VALUE (4 migrations séquentielles)
- [x] DB : colonne `users.is_super_admin` BOOLEAN + index partiel + Angelo (`ageraci.finance@gmail.com`) bootstrappé via migration
- [x] DB : trigger `protect_last_super_admin` miroir de `protect_last_admin` (P0001 errcode `LAST_SUPER_ADMIN_PROTECTED`)
- [x] Domaine : `Roles = { Admin, User, Viewer }` + capability matrix couvrant les 3 rôles (4 specs `permissions.test.ts`)
- [x] Auth : `requireSuperAdmin()` ajouté ; `AuthContext.isSuperAdmin` exposé ; `requireAdmin()` autorise aussi le super-admin
- [x] Server actions : `createInvitation` + `changeMemberRole` acceptent les 3 rôles, rejettent `Viewer` avec message "Disponible dans une prochaine mise à jour" (Phase B unlock)
- [x] UI `/team` : dropdown 3-options (Viewer disabled), badge **Super-admin** (gradient violet/rose) dans les member rows
- [x] 230 tests verts (87 web + 143 domain incl. les 4 nouveaux), typecheck + lint propres
- [ ] **Phase B pré-req** : ajouter `isRole` predicate + tests d'intégration `createInvitation` / `changeMemberRole` (Viewer rejection, last-Admin, isolation workspace) + guard cascade-safe sur `protect_last_super_admin` (avant que Phase B fasse écrire des rôles Viewer en runtime)
- [x] Smoke vérifié : Admin invite User → User s'inscrit via lien → User accède Overview/Projects/Clients, /team renvoie 403
- [ ] **Phase C** : console `/super-admin` (CRUD workspaces, liste globale users, promotion super-admin)
- [ ] **Plan B.2** : Viewer activation (unblock invitation, `/my-projects`, sidebar adaptative, `shareProjectWithViewer` action, Partager modal, comment authorization)
- [x] **Infra Resend** ✅ (2026-05-18) — domaine `brandnewday.agency` vérifié sur la **team NexusHub** (isolée de la team lleva qui sert un autre projet). DNS posés chez OVH (4 entrées dans la zone DNS, SPF racine OVH **intacte**). MCP `resend-nexushub` ajouté en scope local au repo (`claude mcp add -s local`) pour que les futures ops Resend ciblent la bonne team sans risque de croisement. Reste à faire côté env :
  - [ ] Vérifier que `RESEND_API_KEY` dans `.env.local` est bien la clé de la team **NexusHub** (pas celle de lleva — celle utilisée par le MCP local `resend-nexushub`)
  - [ ] Mettre `RESEND_FROM_EMAIL=app@brandnewday.agency` dans `.env.local` (racine + `apps/web/.env.local`)
  - [ ] Mettre les mêmes variables sur Vercel (`Production` + `Preview`)
  - [ ] Redémarrer `pnpm dev`, smoke test : inviter une adresse externe, vérifier `Delivered` dans les logs Resend de la team NexusHub
- [ ] **Frontend domain** : pointer `app.brandnewday.agency` vers Vercel (CNAME OVH → `cname.vercel-dns.com.`) + màj `NEXT_PUBLIC_APP_URL=https://app.brandnewday.agency`. Étapes dans [`docs/runbooks/resend-domain-setup.md`](./docs/runbooks/resend-domain-setup.md) §2 (cas Vercel) — runbook séparé Vercel à écrire si besoin.

### 9.6 User management — Phase B.1 (scoping foundation) ✅ (2026-05-16)

- [x] **Phase A follow-ups** : `isRole` predicate (drops the unsafe `as Role` cast in `getAuthContext`), `requireAdmin`/`requireSuperAdmin` use `notFound()` for friendly 404 (replaces `throw new Response(403)`), intégration tests pour `createInvitation` + `changeMemberRole` (9 specs)
- [x] DB : table `workspace_access` (3 FK CASCADE + 1 RESTRICT, partial unique indexes, XOR CHECK constraint client/project) + 2 triggers (same-workspace integrity, forbid admin scope) + RLS workspace-scoped reads + admin-only writes + audit kinds `workspace_access_granted` / `workspace_access_revoked`
- [x] Domaine : pure `evaluateScopeMatch` + `UserScope` types (8 specs)
- [x] Server : `loadUserScope` (per-request memoised, short-circuits pour Admin/super-admin) + `scopedClientWhere` / `scopedProjectWhere` / `scopedCardWhere` Prisma helpers (14 specs)
- [x] Server : scope appliqué aux read paths (`/overview`, `/projects`, `/clients` + `getOverviewMetrics`) ; single-resource `notFound()` quand out of scope (3 routes `/projects/[id]/...`)
- [x] Server : scope checks sur 20 mutations (Client + Project + Card + Contact + `getCardModalData`) ; erreur user-friendly « Cette ressource n'est pas accessible avec ton scope actuel. »
- [x] `setUserScope` server action (Admin only, transaction replace, audit-logged, refuse Admin + cross-workspace, 5 specs)
- [x] UI `/team` : scope chip par non-Admin + scope modal (clients + projets multi-select + bouton « Réinitialiser »)
- [x] Helper text dans `InvitationForm` : invite ouvre la fiche du user après acceptation pour définir le scope
- [x] **128 tests** verts (✓ +18 nouveaux : 3 `isRole` + 9 intégration team + 14 scope app + 8 domain scope + 5 setUserScope ; ⚠ -21 dans le count brut à cause de tests existants non recomptés ici — net +18 sur Phase A)
- [x] Typecheck + lint propres
- [ ] **Polish** : extraire `assertScopeIncludes(scope, kind, id)` helper si la duplication du pattern devient un poids en B.2

### 9.7 User management — Phase B.2 (Viewer activation) ✅ (2026-05-17)

- [x] DB : `Invitation.scope_client_ids` + `scope_project_ids` `UUID[]` pour persister le scope choisi par l'Admin au moment de l'invitation
- [x] Server : `createInvitation` accepte les deux CSV de scope + refuse un Viewer sans scope (3 nouveaux specs)
- [x] Server : `changeMemberRole` permet la promotion vers Viewer uniquement si des rows `WorkspaceAccess` existent déjà pour cette membership (2 specs renouvelés)
- [x] Server : `acceptInvitation` matérialise le scope persisté en rows `WorkspaceAccess` à l'intérieur de la transaction de création de membership (`prisma.$transaction(async tx => ...)`)
- [x] UI `InvitationForm` : option Viewer débloquée + scope picker conditionnel (clients + projets multi-select avec drill-down, comme la modal `/team`) — requis quand role=viewer, optionnel pour User
- [x] Route `/my-projects` : liste les projets visibles dans le scope du user, groupés par client (skeleton inclus)
- [x] Sidebar : variante Viewer-only rendant juste "Mes projets" + "Paramètres" ; le layout branche sur `ctx.role === Roles.Viewer`
- [x] Server + UI : `shareProjectWithViewer` action (4 specs) + modal « Partager » sur la page projet (visible Admin + User-in-scope, caché pour Viewer) ; toggle optimiste avec rollback
- [x] **122 tests web** (+9 nouveaux vs B.1) ; typecheck + lint propres
- [ ] **Plan B.3 (plus tard)** : commentaires pour Viewer une fois que les Comment server actions existent (dépend de Phase 8)

### 9.9 User management — Phase C MVP (console super-admin) ✅ (2026-05-19)

Console de provisioning des workspaces, accessible uniquement à `User.isSuperAdmin = true`.

- [x] DB : nouvel audit kind `workspace_created` (migration `20260519100001_audit_workspace_created`)
- [x] Helper partagé `apps/web/features/invitations/lib/issueInvitation` (mint token + revoke pending + insert row + send Resend email) — utilisable depuis n'importe quelle auth path (Admin in-workspace, super-admin cross-workspace). L'option `anonymousInviter` masque l'identité du super-admin dans le mail (affiché « NexusHub ») puisqu'il n'est pas membre du workspace cible
- [x] Server : `createWorkspaceWithAdmin({ name, slug, adminEmail })` — `requireSuperAdmin`, crée le row `Workspace` + envoie l'invitation Admin via `issueInvitation`, audit `workspace_created`. Friendly error message sur P2002 (slug déjà pris)
- [x] Server : `inviteAdminToWorkspace({ workspaceId, email })` — invite un Admin additionnel sur un workspace existant, mêmes garanties que l'action ci-dessus, skip le rate-limit (super-admin = haute confiance)
- [x] UI : `/super-admin/page.tsx` — liste les workspaces (nom, slug, date création, nb membres, nb invitations en attente, liste Admins) + formulaire « Créer un workspace » + bouton « + Inviter un Admin » inline par workspace (toggle + form)
- [x] UI : `CreateWorkspaceForm` (auto-slug depuis le nom avec strip de diacritiques via `\p{M}/u`) + `WorkspaceRow` (action inline)
- [x] Sidebar : `NavLink href="/super-admin"` ajouté dans la section Atelier, visible uniquement si `ctx.isSuperAdmin`
- [x] 7 tests dédiés (4 sur `createWorkspaceWithAdmin` : succès, slug invalide, slug en conflit, email invalide ; 3 sur `inviteAdminToWorkspace` : succès, workspace inconnu, email invalide). Le helper `issueInvitation` est mocké côté tests pour rester orienté action
- [x] Le super-admin **ne devient pas membre** du workspace qu'il crée — il reste au niveau plateforme. L'admin invité gère ensuite son workspace comme n'importe quel Admin

### 9.10 User management — Phase C suppression workspace ✅ (2026-05-19)

- [x] DB : nouvel audit kind `workspace_deleted` (migration `20260519110001_audit_workspace_deleted`)
- [x] Server : `deleteWorkspace({ workspaceId, confirmationName })` — `requireSuperAdmin`, exige la frappe **exacte** du nom du workspace (pas de trim, pas de case-fold). Hard-delete via `prisma.workspace.delete` ; le cascade `onDelete: Cascade` déjà déclaré dans le schema emporte memberships / projects / clients / cards / invitations / intégrations / templates / audit_log / notifications. Audit écrit AVANT le delete pour survivre au cascade
- [x] UI : nouveau composant `DeleteWorkspaceModal` (Portal, focus auto, escape pour fermer) avec listing explicite de ce qui sera supprimé (members, projets, intégrations, etc.) + champ texte à remplir avec le nom exact + bouton submit désactivé tant que le typed ≠ nom
- [x] WorkspaceRow : nouveau bouton « Supprimer » (rouge) à côté de « + Inviter un Admin »
- [x] 5 tests dédiés (succès, mauvaise casse, espaces autour, workspace inconnu, ordre audit→delete vérifié)
- [ ] **Suite Phase C restante** (mémoire `project_phase_c_followups.md`) : liste globale users cross-workspace, promote/demote `isSuperAdmin`, renommage workspace, stats par workspace

### 9.8 User management — Phase B.2 hardening (Viewer read-only enforcement) ✅ (2026-05-18)

Correctifs sortis suite aux tests d'acceptation B.2 :

- [x] **Server** : Viewer refusé sur 11 actions de mutation cartes/projets (move, create, update, delete, advance, skip, due-date, template, assignees ×3, checklist ×3) + `create-project`. Message commun `VIEWER_READ_ONLY_MESSAGE` partagé dans `apps/web/features/projects/lib/scope-error.ts`
- [x] **UI** : drag-and-drop désactivé, « + Ajouter une carte » caché, modal carte enveloppée dans `<fieldset disabled>` (tous les inputs + boutons figés), `DeleteKanbanCardButton` caché, `DeleteProjectButton` caché, « + Nouveau projet » retiré du topbar et de la liste projets. Vue liste idem
- [x] **Toaster** : composant `<Toaster />` window-event-driven monté dans le shell `(app)`, fonction `notify({ tone, message })` exportée. Toutes les erreurs/succès `/team` passent par là — fini la bannière inline rouge en pied de row
- [x] **MemberRow** : sortie du protocole `<form action={...}>` React 19 (race avec `revalidatePath` qui resettait visuellement le `<select>` après chaque OK), passage en `useTransition` + état optimistic + bouton OK désactivé tant que `displayRole === props.role`
- [x] **Last-Admin** : sniff par message string au lieu d'`instanceof Prisma.PrismaClientKnownRequestError` (PG `RAISE EXCEPTION` remonte en `PrismaClientUnknownRequestError`, et Turbopack double-charge Prisma à la frontière RSC — le check `instanceof` échouait silencieusement, l'erreur était re-thrown jusqu'à l'overlay Next)
- [x] **Member role select** : option Viewer débloquée dans la dropdown de changement de rôle (`MemberRow`), la guard scope existante côté serveur reste suffisante
- [x] **5 commits sur main** ; 126 tests web + 154 domain + 54 UI verts

### 9.2 Paramètres utilisateur

- [ ] Langue FR/EN
- [ ] Fuseau horaire (Intl Timezone)
- [ ] Notifications push desktop on/off + granularité événements
- [ ] Notifications Slack on/off
- [ ] Profil (avatar, nom, mot de passe)
- [ ] Sauvegarde automatique avec toast

### 9.3 Notifications

- [ ] Service worker + Web Push (clé VAPID privée en env)
- [ ] Subscription par utilisateur, stockage chiffré
- [ ] Émetteur d'événements (`card.assigned`, `card.commented`, `card.blocked`, `email.new`, `slack.mention`)
- [ ] Slack DM bidirectionnel (option)

### 9.4 Cron e-mails (Inngest) — effets de bord temporels

> Note : les règles **auto-Bloqué** + **archivage 30j** sont déjà appliquées
> en _reconcile-on-read_ (Phase 5.6) — pas besoin de cron pour la
> convergence des données. Ce cron-ci sert uniquement aux **effets de
> bord externes** qui exigent un événement temporel (envoyer un email
> "votre carte vient de passer en Bloqué", "échéance dans 24h", "votre
> carte X a été archivée automatiquement").

- [ ] Inngest cron horaire : diff entre snapshot précédent et état actuel → événements `card.auto_blocked` / `card.auto_archived` / `card.due_in_24h`
- [ ] Templates Resend dédiés (réutilisent `mail.nexushub.app`)
- [ ] Préférences notif par utilisateur (granularité on/off par type d'événement, lié à 9.2)
- [ ] Tests : event idempotence (le même `card.auto_blocked` ne doit envoyer qu'un seul email même si le cron retourne plusieurs fois sur la même carte)

### 9.4 Intégrations

- [ ] Page `/integrations` (Admin pour Slack workspace, tous pour Exchange)
- [ ] Connect / Disconnect / Force sync / Settings
- [ ] Status badge (active / inactive / soon)

---

## Phase 10 — i18n FR/EN

- [ ] `next-intl` configuré, locales `fr.json` et `en.json`
- [ ] Toutes les chaînes UI extraites
- [ ] Pluriels et genres ICU
- [ ] Switch langue depuis Paramètres
- [ ] Tests : changement langue, dates formatées correctement

---

## Phase 11 — Tests E2E + perfs + a11y

- [ ] **5 parcours utilisateurs PRD §4** automatisés Playwright
- [ ] Parcours bonus : auto-progression checklist, auto-bloqué, mapping Slack
- [ ] Lighthouse CI : Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO ≥ 90
- [ ] axe-core sur chaque page principale (0 violation critique)
- [ ] Charge légère : 100 cartes/projet, 1000 cartes/workspace, vérifier latence < 200ms
- [ ] Coverage Vitest ≥ 80% lignes/branches sur `packages/domain`

---

## Phase 12 — Hardening sécurité + audit

- [ ] **Pen-test interne** : OWASP Top 10
  - [ ] Injection (SQL, XSS, command)
  - [ ] Broken Auth (session fixation, CSRF, brute force)
  - [ ] Sensitive Data Exposure (logs, erreurs, headers)
  - [ ] XXE / SSRF (intégrations externes)
  - [ ] Broken Access Control (multi-tenant leakage entre workspaces)
  - [ ] Misconfig (CSP, CORS, headers)
  - [ ] Vulnérables / outdated components
  - [ ] Insufficient Logging
- [ ] Vérification : aucun secret en clair dans repo, logs Sentry, build artifacts (recherche `gitleaks --redact` sur build)
- [ ] Vérification : aucun `NEXT_PUBLIC_*` n'expose de secret
- [ ] Vérification : tokens OAuth jamais dans réponses API (test automatisé)
- [ ] Vérification : RLS Postgres bloque cross-workspace (tests SQL avec rôle anon)
- [ ] Vérification : 100% des endpoints valident le rôle et le workspace
- [ ] Rotation initiale des secrets (preuve que la procédure marche)
- [ ] Sentry : `beforeSend` filtre PII testé
- [ ] SBOM généré + signé (cyclonedx)
- [ ] Documentation `docs/security.md` finalisée (threat model + mitigations + procédures)

---

## Phase 13 — Préparation release V1

- [ ] Migration DB de prod jouée en staging avec données représentatives
- [ ] Plan de rollback documenté (`docs/runbooks/rollback.md`)
- [ ] Monitoring Sentry + uptime configuré (alertes Slack)
- [ ] Page de status (statuspage.io ou similaire)
- [ ] Feature flags pour V1.5 (Aide IA, Notes IA, Email→Tâche, Vue par personne, Observateur)
- [ ] Charte de données / privacy policy / CGU validées (légal)
- [ ] DPA signé pour sous-traitants (Resend, Supabase, Vercel, Sentry, Upstash)
- [ ] Onboarding interne agence pilote (5 utilisateurs, 1 semaine de soak)
- [ ] Go/No-Go meeting → release production

---

## Hors V1 (V1.5 backlog)

| Item                                     | Source PRD     | Priorité |
| ---------------------------------------- | -------------- | -------- |
| Aide rédaction IA dans Communications    | §3             | High     |
| Intégration Notes IA (Fireflies / Otter) | §3             | Medium   |
| Conversion email → tâche (bouton)        | §3             | High     |
| Vue "Par personne" des tâches            | §3             | Medium   |
| Rôle Observateur (clients externes)      | §3             | High     |
| Notifications email                      | §3             | Medium   |
| Support mobile / tablette                | §3             | High     |
| 2FA utilisateur                          | CLAUDE.md §4.3 | High     |
| Recherche globale                        | PRD §11        | Medium   |
| Export PDF/CSV (fiche client, projet)    | PRD §11        | Low      |
| Pièces jointes mails                     | PRD §11        | High     |
| Multi-espace / multi-agence              | PRD §11        | Low      |

---

## Suivi des risques

| Risque                               | Probabilité | Impact | Mitigation                          | Owner         |
| ------------------------------------ | :---------: | :----: | ----------------------------------- | ------------- |
| Slack rate limits sur gros workspace |      M      |   M    | Backoff exponentiel + queue Inngest | _à attribuer_ |
| OAuth token leak via logs            |      L      |   XL   | Filtre Sentry + tests automatisés   | _à attribuer_ |
| Multi-tenant data leakage            |      L      |   XL   | RLS Postgres + tests anon role      | _à attribuer_ |
| Dépendance `better-auth` jeune       |      M      |   L    | ADR avec fallback Auth.js documenté | _à attribuer_ |
| Realtime Supabase coût/scale         |      M      |   M    | Mesure soak, fallback polling 5s    | _à attribuer_ |
| Microsoft Graph throttling           |      M      |   M    | Cache + delta queries               | _à attribuer_ |

---

## Journal d'avancement

| Date       | Phase     | Étape     | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------- | --------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-04-27 | 0         | —         | Création du plan, analyse PRD + 14 mockups + design system. Aucune ligne de code écrite.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-04-27 | 0         | 0.1–0.6   | 6 ADR créées (`docs/adr/0001`–`0006`). Décisions actées : Supabase Auth, Supabase DB, Supabase Realtime, Inngest, design tokens depuis mockups, 15 hypothèses PRD §10 tranchées.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-04-27 | 1         | 1.1–1.5   | **Bootstrap monorepo** : git init, pnpm workspaces + turbo, tsconfig.base strict, `apps/web` (Next 15 + RSC + middleware CSP/HSTS), `packages/{db,domain,integrations,ui}` squelettés. Logique métier Kanban/Checklist/Permissions/ClientFilter implémentée + tests Vitest. Outillage : ESLint flat (security rules), Prettier, Husky (pre-commit gitleaks + lint-staged, pre-push typecheck+test, commit-msg commitlint), Vitest + Playwright + MSW. Sécurité pipeline : `.gitleaks.toml`, GitHub Actions CI (install/lint/typecheck/test/build/e2e/security), CodeQL, Renovate, PR template, CODEOWNERS. Docs : README, `.env.example`, `docs/security.md`, `docs/api.md`, runbooks (secret-rotation, incident-response, secret-management). Commit `1eb54ba`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-04-27 | 1         | gates     | Gates verts : 5 typecheck, 5 lint, 23 tests passent. Fixes : suppression imports `.ts/.tsx` (Bundler resolution), accès `process.env['X']` (noPropertyAccessFromIndexSignature), `@vitejs/plugin-react` ajouté, ESLint deps mutualisées au root, override tests.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2026-04-27 | 2         | 2.1       | **Schéma Prisma complet** (~30 modèles, 8 enums) : Workspace/User/Membership/Invitation, Client/Contact/Channel mapping, Project/Column/Card/Checklist/Comment, Templates Email & Kanban, Integration/OAuthState, Notifications/Activity/AuditLog, EmailMessage/SlackMessage. RLS policies SQL (Admin-only sur invitations/intégrations/audit, member-CRUD sur le reste, encrypted_tokens column-revoked). Triggers : sync auth.users → public.users, last-Admin protection, garde colonne Bloqué unique, Card.short_ref auto. `prisma validate` + `prisma generate` OK.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-04-27 | 2         | 2.2       | **Crypto utilities** dans `packages/domain/crypto` : AES-256-GCM avec key-versioning, HMAC-SHA-256, SHA-256, random tokens 256-bit, invitation token (random.hmac + sha256), constant-time compare. **25 tests** : round-trip, key rotation, GCM auth-tag tampering, HMAC forgery, token shape forgery. Argon2id délégué à Supabase Auth.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-04-27 | —         | docs      | Runbook `docs/runbooks/supabase-setup.md` (provisioning Supabase staging pas-à-pas) ajouté pour parallèle utilisateur.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-04-27 | 2         | 2.1       | **Migrations appliquées sur Supabase staging** (`bnd-os-staging`, eu-west-1) via MCP. 5 migrations versionnées dans `prisma/migrations/` : init_schema (27 tables + FKs + indexes), rls_helpers_and_policies (~30 policies), triggers_and_constraints, security_advisors_fixes (search_path pin, citext → extensions, REVOKE EXECUTE), lock_down_rls_auto_enable. **Advisors : 13 → 2 warnings** (faux positifs intentionnels sur les helpers RLS, documentés via COMMENT ON FUNCTION + docs/security.md §5.1). RLS active sur 100% des tables.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-04-27 | 2         | 2.3+2.4   | **Auth flow + invitation flow custom** terminé. Adapters Resend (dev console fallback) + Upstash rate-limit (in-memory fallback). Auth helpers `requireUser` / `requireAdmin` (JWT validé via `auth.getUser()`, jamais `getSession`). CSRF double-submit + audit log fail-safe. Middleware avec session refresh silencieux + auth gating + CSP nonce. Server Actions `signIn` / `signOut` / `forgotPassword` / `createInvitation` (Admin only, audit, idempotent) / `acceptInvitation` (transaction Prisma + admin.createUser + Membership). Pages `/login` + `/forgot-password` + `/signup/[token]` (branches expired/consumed/revoked/invalid). Templates email FR XSS-safe. **64 tests verts** (10 invitations domain + 7 web email + 47 autres). Resend reporté ; fallback dev console en place.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 2026-04-27 | 2         | 2.5+9.1   | **Step C — Page Équipe + bootstrap admin** : pour pouvoir tester le invitation flow end-to-end. Script CLI `db:bootstrap-admin --email --password` (idempotent, validation password ≥ 12, audit log). Layout `(app)` minimal (topbar avec brand, signout, lien Équipe Admin-only). Page `/overview` placeholder. **Page `/team`** complète (Admin only) : form d'invitation, liste membres avec promote/demote/remove, liste invitations en attente avec révocation. Server Actions `removeMember`, `changeMemberRole`, `revokeInvitation` — Last-Admin protégé via trigger DB Postgres (erreur capturée et message UX clair). Runbook `docs/runbooks/local-dev-quickstart.md` pour valider en local le parcours complet PRD §4.1. Gates verts.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-04-27 | B.1       | E2E       | **Test end-to-end live validé** sur Supabase staging + Resend. Parcours PRD §4.1 complet : login Admin → invite Membre → email branded reçu → /signup/[token] avec workspace + inviteur → auto-login → topbar Membre (sans lien Équipe) → reconnexion Admin → membre dans la liste. **14 bugs réels** capturés et fixés en chemin : (1) DIRECT_URL pour CLI (pgbouncer pas compat transactions interactives), (2) `Card.shortRef @default(0)` (Prisma exigeait la valeur même avec trigger DB), (3) triggers cascade-friendly (Bloqué column + last-Admin bloquaient les cascades), (4) `NEXT_PUBLIC_SUPABASE_URL` dashboard vs API URL, (5) `cookies().set()` interdit en Server Component → CSRF mint déplacé en middleware, (6) `@prisma/client` external + monorepo → `outputFileTracingRoot`, (7) `server-only` côté client → split `CSRF_FIELD_NAME` en module séparé, (8) classes mockup `.auth/.btn/.field` jamais portées → `components.css` brand-aligned, (9) `apps/web/.env.local` symlink (Next ne lit pas la racine), (10) `.js` extensions → bare imports (Turbopack monorepo), (11) Empty strings → undefined dans Zod (`optionalString`/`optionalUrl` helpers), (12) `ENCRYPTION_KEY` requise + cache `.next` stale, (13) `getEmail()` cached à boot pré-Resend → restart, (14) compte Resend non-vérifié → emails Queued. Email template Resend production-ready (table layout, inline styles, brand gradient, fallback link, dark-mode-safe). 64 tests toujours verts. **L'app fait du métier réel.**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-07-27 | Assistant | Plan 1/4  | **Assistant NexusHub — Cœur agent** (spec `docs/superpowers/specs/2026-07-27-assistant-agent-design.md`, plan `docs/superpowers/plans/2026-07-27-assistant-core.md`, branche `worktree-assistant-agent`). Nouveau package `@nexushub/agent` (pur TS, coverage 100 % : ToolRegistry + `defineTool`, boucle `runTurn` avec gate par action, garde admin, abort propagé, protection tool_use tronqués). Seam provider `@anthropic-ai/sdk@0.115.0` (seul fichier qui importe le SDK). 7 tools de lecture workspace-scoped (gate ownership sur `read_mail`, jour UTC via `startOfTodayUtc`, sorties bornées). Route SSE `/api/assistant/chat` (auth + CSRF + rate limit 30/5min + plafonds 150k/40 msgs + AbortSignal). Page `/assistant` avec chat streaming (historique éphémère plafonné client, réponses partielles préservées, a11y AA). Exécution subagent-driven : 11 tâches × (impl + revue spec + revue qualité), 1 critique corrigé (fuite corps de mails inter-boîtes). Gates : typecheck/lint 6/6, ~500 tests verts. Reste : vérif manuelle E2E (attente `ANTHROPIC_API_KEY`), puis Plans 2-4 (tools CRUD + gate UI, proactivité + mémoire, orbe animée + E2E).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-07-27 | Assistant | Plan 2a/4 | **Assistant — Actions Kanban + gate de confirmation** (plan `docs/superpowers/plans/2026-07-27-assistant-actions.md`, branche `feat/assistant-actions`). ConfirmStore Redis (nonce single-use, timeout 120 s fail-closed, abort-aware, hard-fail prod sans Upstash) + endpoint `POST /api/assistant/confirm` (rate-limité 20/min). Fonctions core extraites iso-comportement (`createCardCore`/`deleteCardCore`/`createProjectCore`) réutilisées par les actions form ET les tools. 8 tools mutants Kanban via `defineTool` (`delete_card` gated ; `safeMutation` anti-fuite d'erreurs internes ; garde format date YYYY-MM-DD ; enums templates générés depuis `@nexushub/domain`). Route chat : confirmer temps réel (SSE `confirm_request`/`confirm_resolved`), audit `assistant_turn`/`assistant_gate`/`assistant_tool_run` (noms de tools uniquement, jamais d'arguments), `maxDuration 300`. Dialog Allow/Deny inline (verrou de réponse, focus management WCAG AA, sticky-scroll, nettoyage au stream mort). Migration `assistant_audit_actions` **appliquée sur bnd-os-staging**. Audit `card_deleted` (trou comblé). Gates : 924 tests verts 5 packages, typecheck/lint 6/6. Reste : Plan 2b (mail lazy-body + brouillons + envoi gated + widgets structurés), Plan 3 (proactivité + mémoire), Plan 4 (orbe + E2E).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-07-28 | Assistant | Plan 2b/4 | **Assistant — Mail + widgets structurés** (plan `docs/superpowers/plans/2026-07-27-assistant-mail-widgets.md`, branche `feat/assistant-mail-widgets`). Seam agent étendu (`describeForConfirm` avec contrat PII, `Confirmer(description, tool)`, `tool_end.output`). ConfirmStore : réponse **atomique** SET NX (TOCTOU fermé). Événements SSE `tool_result` (whitelist `widget-tools.ts` partagée serveur/client, plafond 8 Ko, Zod des deux côtés). Tests d'intégration route du confirmer (provider scripté, registry réel). `read_mail` : chargement paresseux des corps (pipeline `fetchMailBody`, boîtes du propriétaire uniquement). 5 tools mail (`send_mail` gated : confirmation exhaustive — mode, À/Cc tronqués à 5, **Cci jamais tronqués**, budget 1900 car. avec repli « refusez si non dictés » ; erreurs d'envoi curées côté `send-mail` ; garde anti-écrasement de brouillon `overwriteExisting`). 4 widgets conformes maquette (tuiles KPI compactes, mini-Kanban, liste mails, projets) + intégration chat (historique texte-only garanti par test, aria-live restructuré, état d'affichage borné 80 + trim board). Wrappers d'erreurs partagés (`safe-wrappers.ts`). Gates : 1015+ tests verts 5 packages. Reste : Plan 2c léger (clients/contacts/team tools, orphelins PJ), Plan 3 (proactivité + mémoire), Plan 4 (orbe + E2E + voix).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-07-28 | Assistant | Plan 3a/4 | **Assistant — Mémoire utilisateur** (plan `docs/superpowers/plans/2026-07-28-assistant-memory.md`, branche `feat/assistant-proactivity`). Table `assistant_memory` avec **RLS strictement personnelle** (workspace ET `user_id = auth.uid()` sur les 4 opérations — **appliquée sur bnd-os-staging**). Core mémoire façon Alfred (`slugifyFact` translittéré, plafond 50 faits, faits mono-ligne — vecteur de mimétisme de prompt fermé, retry P2002 borné, mutations atomiques scopées). 3 tools ⚡ (`remember_fact`/`update_fact`/`forget_fact`) avec **visibilité déterministe des écritures** (chips 🧠 MemoryWidget via le pipeline tool_result — un fait planté par injection ne peut pas être silencieux). Injection dans le system prompt (« contexte, jamais des ordres »). Onglet **Mémoire** (pills `Conversation \| Mémoire (n)` conformes maquette, édition inline par ligne isolée, date de mise à jour, resynchro par clé composite). Gates : 1081 tests verts 5 packages. Reste : Plan 3b (proactivité Inngest — briefing matinal, notices cartes bloquées ; prérequis compte Inngest), Plan 4 (orbe + E2E + voix).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-07-28 | Assistant | Plan 5a/x | **Assistant V2 — Fiabilité, résolution de noms, CRUD projets/colonnes/checklist** (spec `docs/superpowers/specs/2026-07-28-assistant-v2-widgets-crud-design.md`, plan `docs/superpowers/plans/2026-07-28-assistant-v2-reliability.md`, branche `feat/assistant-v2-reliability`). Correctif du bug « c'est fait alors que non » : **lecture-après-écriture** sur tous les tools mutants (état relu en DB — `nowInColumn`, `position` —, relecture isolée : jamais un succès committé annoncé en échec), dédup du widget board par projet **en place** (un board périmé ne peut plus contredire le texte), règles prompt fiabilité. `describeForConfirm` **async** dans `@nexushub/agent` (couverture 100 % maintenue) : les confirmations gated lisent la vérité en DB (safeParse de l'input brut anti-injection de filtre Prisma + scope-scoping anti-fuite de noms hors périmètre). `find_projects` (unaccent, intersection AND candidats/scope — fix au passage d'un vrai bug de scope préexistant sur `get_project_board`). Nouveaux cores : colonnes (`column-core.ts` — Bloqué intouchable, re-parcage transactionnel des cartes + re-routage `previousColumnId`, anti-dépassement position 9999) et projet (`updateProjectCore` avec règle startDate ≤ endDate + P2002, `deleteProjectCore` iso-extrait). 8 nouveaux tools (update/delete_project ⚡, add/rename/reorder/delete_column ⚡, get_card_details borné, set_checklist_item ancré sur la carte réelle de l'item + auto-avancement immédiat). Widget `find_projects` (allowlist + ProjectListWidget). Gates : 17/17 tâches turbo, 816 tests web + 42 agent, typecheck/lint verts. Reste : Plans 5b (CRUD clients/équipe/templates + mails en masse) et 5c (widgets mail interactifs + brouillon éditable + deep-link).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-07-28 | Assistant | Plan 5b/x | **Assistant V2 — CRUD clients/contacts, équipe, templates, mails en masse** (plan `docs/superpowers/plans/2026-07-28-assistant-v2-crud-mail-bulk.md`, branche `feat/assistant-v2-crud-bulk`). Migration `assistant_crud_audit_mail_archive` (12 valeurs AuditAction + `EmailMessage.archivedAt` — **appliquée sur bnd-os-staging**). Cores clients/contacts extraits iso-comportement (6 cores + audits, messages ADR #14 exacts, email normalisé) et cores équipe (protection dernier Admin surfacée via helper partagé, rate limiter d'invitation partagé avec l'UI, token jamais exposé). **14 nouveaux tools** : 7 clients/contacts (deletes gated, describe delete*client déclaratif si projets actifs, cap domains post-normalisation, RACI source unique `set_contact_raci` — global au contact, modèle réel), 3 équipe **tous adminOnly ET gated** (décision revue : la promotion Admin = escalade max par injection ; describes avec « ADMINISTRATEUR accès complet », cas « votre propre rôle », email normalisé affiché), 3 templates (delete gated, builtin déclaratif, audits template*\* ajoutés aux cores), 4 mail-state bulk owner-only (`mark_mail_read/unread`, `archive_mail` ⚡, `delete_mail` ⚡ — plafond 100, skipped compté, wording honnête « action locale, peut réapparaître après sync », descriptions croisées avec le mono-mail existant). Gates : 17/17 turbo, 973+ tests web, typecheck/lint verts. Dette notée : résurrection par sync IMAP/Graph des deletes locaux (bug préexistant du sync, à traiter avant de durcir la promesse produit). Reste : Plan 5c (widgets mail interactifs + brouillon éditable + deep-link).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-07-28 | Assistant | Plan 5c/x | **Assistant V2 — Widgets mail interactifs, brouillon éditable, deep-link** (plan `docs/superpowers/plans/2026-07-28-assistant-v2-mail-widgets.md`, branche `feat/assistant-v2-mail-widgets`). Canal d'interactivité des widgets (`WidgetActions.sendMessage` — messages injectés = **ids + verbes fixes uniquement**, jamais de contenu de mail : anti-promotion d'injection ; identité stable par ref). **MailListWidget = client mail embarqué** : corps dépliables (`fetchMailBody` owner-gated, HTML sanitizé uniquement, cache local), toggle lu/non-lu optimiste (`markEmailUnread` mono-mail créé, owner-only), Répondre/Transférer/Archiver/Supprimer via l'agent, « Tout marquer lu », deep-link. **Deep-link Communications `?mailbox=&mail=`** avec résolution de page serveur, sélection + markEmailRead à l'arrivée, pagination qui consomme le param. **Flux brouillon source-de-vérité-DB** : `get_draft` (texte strippé borné, jamais bodyHtml au modèle), `send_draft` ⚡ avec **jeton de fraîcheur `expectedUpdatedAt`** vérifié au describe (déclaratif si mismatch) ET au handler (fenêtre confirmation→envoi fermée côté serveur), énumération Cci exhaustive factorisée de send_mail. **MailDraftWidget = éditeur live du brouillon DB** (seed `loadDraft`, conversion HTML→texte fidèle par DOMParser — un Critical de corruption de corps attrapé et corrigé en revue —, autosave 2 s sérialisé avec flush honnête + retry, composeAttachments préservés, échappement strict sans dangerouslySetInnerHTML). Gates : 17/17 turbo, 1113+ tests web, typecheck/lint verts. Dette : sanitize mail autorise class/id (overlay Tailwind théorique, partagé MailReader — follow-up sécurité dédié) ; widgets draft d'anciens tours restent éditables sur état périmé (le jeton bloque tout envoi erroné ; follow-up : lecture seule hors dernier widget) ; pas de refresh live de l'inbox depuis le chat ; blocs riches hors p/div aplatis si corps édité ; éditions perdues dans la fenêtre de debounce au démontage ; filtres client/mailbox préservent ?mail (ré-ancrage one-shot) ; erreur de dépli non retryable ; read_mail texte-only ; replyToExternalId non passé ; attachments non éditables dans le widget ; get_today_overview compte les archivés ; a11y RecipientField (préexistant). Itération V2 complète — reste Plans 3b (Inngest) et 4 (orbe, E2E, voix). |
| 2026-07-28 | Assistant | Plan 4/4  | **Assistant — Orbe, accueil briefing, E2E, Storybook** (plan `docs/superpowers/plans/2026-07-28-assistant-orb-e2e-storybook.md`, branche `feat/assistant-orb-e2e`). **Orbe blob+halo** portée octet pour octet de la maquette validée dans le design system (`nx-orb-*`, états idle/thinking/responding pilotés par le tour, `prefers-reduced-motion` → fondus — premier usage dans le repo). **Accueil digéré** : `loadTodayOverview` extrait iso du tool, page serveur → phrase accordée (CLDR fr) + tuiles KPI hors aria-live, zéro token, fallback statique loggé sans PII. **E2E exécutables** : provider Anthropic scripté (`ASSISTANT_E2E_MOCK`, garde double anti-prod testée), sign-in helper, `/assistant` dans l'auth-gate, `assistant.spec.ts` (4 parcours spec §8 : briefing, Allow avec effet DB réel, Deny, timeout — gated env, sélecteurs vérifiés composants). **Storybook 10.5.5 réellement installé** (apps/web, nextjs-vite vérifié Context7 ; conflit vite résolu par pin ^5.4 ; mocks Storybook-only des server actions par chemin résolu ; 10 stories vérifiées Chromium headless : orbe 4 états, KPI, mail-list, mail-draft, board). Gates : 17/17 turbo, 1157 tests web, couverture agent 100 %. Dette : notices d'accueil (Plan 3b), Chromatic non câblé, E2E gated local, état d'orbe pendant le dialog de confirmation (thinking — raffinement futur), i18n du chat (préexistant). Itération assistant V1 complète — reste Plan 3b (Inngest, prérequis clés).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-07-28 | Assistant | Plan 3b/4 | **Assistant — Proactivité Inngest** (plan `docs/superpowers/plans/2026-07-28-assistant-proactivity-inngest.md`, branche `feat/assistant-proactivity-inngest`). Migration `assistant_proactivity` (**appliquée sur bnd-os-staging**) : kinds `agent_briefing/agent_card_blocked/agent_mail_important`, canal `in_app`, kill switch + opt-in briefing sur Membership. **Inngest 4.13.0 réellement installé** (Context7 ; la spec §10 le croyait présent — corrigée) : client + route `/api/inngest` + 3 crons (pattern pure-core testable + garde d'imports pinnée : AUCUN provider/registry dans les crons — zéro token). **Briefing matinal** 07:30 Europe/Brussels jours ouvrés (opt-in, phrase digérée partagée avec l'accueil). **Scan horaire des échéances** : le job aspirationnel de CLAUDE.md §6.3 devient réel — ET les notices partent aussi du chemin reconcile-on-read (fix de revue : sinon le cron était quasi muet en workspace actif) avec steps Inngest retry-safe (scan mémoïsé / notify séparé). **Mails importants** (contact client connu, non lu > 4 h, owner-only, borné 500, dédup). `createAgentNotice` unique (kill switch → opt-in → préférence → dédup ordonnée) ; première écriture de `readAt` du repo (`markNotificationRead`). **UI** : pile de notices sur /assistant (« En discuter » injecte le `discuss` DB — ids+verbes, RLS INSERT bloquée aux authenticated : chemin d'injection fermé —, « Ignorer » optimiste), point animé sidebar (reduced-motion ok), section **Settings réelle** (kill switch + toggles par type, sauvegarde auto + toast — ADR #10). Gates : 17/17 turbo, 1290 tests web, couverture agent 100 %. Dette : perte de notice si notify échoue durablement sur le read-path (best-effort loggé), bornes longueur mapper, Communications non scopé (préexistant), web push/cloche/quiet hours/TZ par user.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

| 2026-07-28 | — | cards | **Template de carte : visibilité + défaut garanti.** Deep-link `/templates/cards?template=<id>`, lien « Modifier le template » dans le rail latéral du modal carte, bootstrap d'un template « Standard » (description + checklist) par défaut à la création de workspace, migration `20260728120000` appliquée sur staging (promotion/insertion du défaut + backfill des cartes sans template — 0 workspace sans défaut, 0 carte active sans template). Spec `docs/superpowers/specs/2026-07-28-card-template-visibility-design.md`. |

| 2026-08-03 | Assistant | Voix V1.5 | **Assistant — Mode voix (V1.5), livré.** Push-to-talk ⌥ Option (+ bouton micro), STT **Deepgram nova-3**, TTS **ElevenLabs flash** en streaming phrase par phrase, sortie audio symétrique avec interruption (nouvelle prise de parole coupe la lecture en cours), confirmation vocale sur motifs stricts (pas d'inférence floue « oui/non »), capsule d'état (`voice-capsule.tsx` — idle/recording/transcribing/speaking/denied) + orbe en état `listening`, routes voice dédiées rate-limitées, E2E gated avec media factice (fake-media Playwright). Polish revue : test `deriveOrbActivity` renommé pour dire l'invariant réel (« sans flag listening, ne dérive jamais listening ») ; wrapper `aria-live` de la capsule **toujours monté** (même en idle, vide) pour une annonce fiable idle→recording par les lecteurs d'écran (VoiceOver notamment). **Reste à faire** : renseigner `DEEPGRAM_API_KEY`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` dans Vercel + `.env.local` (à demander à Angelo — routes → 503 tant qu'absentes) ; passe E2E voix complète en local (identifiants E2E requis) ; **dette i18n assistant** (préexistante, étendue par la voix) — toute la page `/assistant` est en FR inline, la spec voix promettait next-intl, à traiter en un seul lot dédié ; vérification manuelle lecteur d'écran (VoiceOver/NVDA) de la capsule voix ; observabilité Sentry des routes voice (503/502 silencieux — à décider pour les deux routes ensemble). |
| 2026-08-03 | Assistant | Visibilité totale | **Assistant — Visibilité totale (notifications + exhaustivité), livré.** Spec `docs/superpowers/specs/2026-08-03-assistant-total-visibility-design.md`. Origine : retours de test d'Angelo — « notification: 1 » inexplicable dans le briefing, « marque tous les mails de X comme lus » impossible au-delà de la page de recherche. **Tools notifications** (`list_notifications`/`mark_notifications_read`, non gated, strictement `userId`, réutilise le mapping label FR existant des notices — pas de `data` JSON brut exposé). **3 tools bulk mail par filtre serveur** (`mark_mails_read_by_filter`/`archive_mails_by_filter`/`delete_mails_by_filter`, gated ⚡, filtre Zod à au moins un critère, owner-only, `describeForConfirm` annonce le **compte réel** via `count()` avec le même `where` que l'exécution, sans plafond). **Pagination `search_mails`** (`offset`, sortie `{ total, offset, mails }`, page max 25 conservée). **Indicateurs de troncature honnêtes** sur les autres listes plafonnées (`total`/`truncated` sur `list_projects`, `get_team_members`, checklists, colonnes de board — pas d'offset ajouté, YAGNI pour une agence 5-20 personnes). **Règles d'exhaustivité** ajoutées au system prompt (boucler sur `offset` avant de conclure, utiliser les `*_by_filter` pour « tous les… » en mutation mail, toujours annoncer une troncature). Déviations validées en revue (spec amendée en conséquence) : audit des bulk-by-filter porté par les enums existants (`mail_marked_read`/`mail_archived`/`mail_deleted`) avec `subjectType: 'mail_bulk_filter'` plutôt qu'une nouvelle action d'enum (évite une migration) ; `fromContains` insensible à la casse (Prisma `insensitive`) mais pas aux accents (unaccent SQL brut hors scope, noté dette) ; `folder` en enum strict `['inbox','sent']` (valeurs réellement écrites en base, pas de `'draft'`). Gates : typecheck/lint verts, ~1443 tests web + 94 agent. **Reste** : tests manuels Angelo (« explique ma notification », « marque tous les mails de X comme lus » avec compte annoncé vérifié, lecture au-delà de 25 mails via pagination). |
| 2026-09-29 | — | bugfix | **Retours clients (5 bugs), branche `fix/client-feedback-sept`.** (1) Calendrier : « +N autres » devient un `<details>` qui déplie la journée. (2) Carte Kanban : pied `kcard-footer` avec avatars des assignés (max 3 + « +N »), synchro live via `CARD_UPDATED_EVENT`. (3) Modale : `DueDateInput` / `AssigneesSide` n'étaient initialisés qu'avec le squelette (échéance vide, « Aucun assigné ») → montés seulement après chargement ; l'échéance patche aussi board/liste (+ routage Bloqué). (4) Filtre client : `?client=` propagé vers/depuis les projets et dans la nav mois du calendrier projet ; la chip de contexte lit l'URL côté client (Next ne passe pas `searchParams` aux layouts). (5) Contacts : boucle de `router.refresh()` dans le formulaire de création (effet relancé à chaque rendu) → une exécution par soumission + reset du RACI. Tests : 5 nouveaux fichiers (17 tests). |

| 2026-09-30 | — | bugfix | **Retours clients — suite (branche `fix/client-feedback-followups`).** Calendrier : dépliage d'une journée via composant client, « Réduire » placé après la dernière carte. Échéance : entrée/sortie de Bloqué et erreurs signalées par toast de l'app (`notify`) au lieu de `window.alert`. Pastille filtre client : « × » en SVG centré. Filtre client : ouvrir/rester sur un projet d'un autre client que le filtre redirige vers `/projects?client=` (helper `isOutsideClientFilter`, après contrôle de périmètre). |
| 2026-10-02 | — | feature | **Lot A quick wins (branche `feature/optim`).** Renommage inline du titre de projet (crayon sur les cartes /projects en « stretched link » + headers Kanban/Liste/Calendrier ; Server Action `renameProject` → `updateProjectCore`, optimiste + rollback/toast, focus restauré). Widget Overview « Mes cartes » (ouvertes hors dernière colonne, Bloqué inclus, « dont X en retard ») → `/projects/calendar?mine=1`. Filtre `mine` (bascule « Mes cartes » dans la barre de filtres projet + calendrier global ; userId de session uniquement, AND avec `asg`). Palette clients 12 tokens (clair + sombre) + couleur libre `#rrggbb` (helpers domain `clientColorCss`/`clientColorForeground`, garde-fou ui `clientColorCss`, validation core). Calendrier : carte en dernière colonne barrée (`isDone` via `lastUserColumnIds`), filtres conservés sur la navigation mois. Aucune migration. Spec `docs/superpowers/specs/2026-10-02-quick-wins-design.md`, plan `docs/superpowers/plans/2026-10-02-quick-wins.md`. Lots B (dark mode) et C (pièces jointes cartes) à venir. |
| 2026-10-03 | — | feature | **Lot B dark mode (branche `feature/dark-mode`, empilée sur `feature/optim`).** Thème Système / Clair / Sombre : `User.theme` (enum `ThemePreference`, migration `20261003120000_user_theme_preference` — **à appliquer manuellement sur Supabase avant test/merge**) + cookie httpOnly `nx-theme` lu par le root layout (`<html data-theme>`, rendu serveur sans flash, aucun script → CSP OK). Tokens `light-dark()` pilotés par `color-scheme` (une source par token ; `--color-accent-text` pour le texte d'accent AA en sombre ; `--color-c-*-fg` hors `@theme` car référencés dynamiquement). Bouton topbar (`useSyncExternalStore` sur `data-theme` + OS), Paramètres › Apparence (auto-save + toast), `ThemeSync` nouvel appareil. Couleurs en dur → tokens + garde-fou Vitest (apps/web + packages/ui, `dark:` interdit). Corps HTML des mails sur surface « papier » claire. |
| 2026-10-03 | — | feature | **Lot C pièces jointes de cartes (branche `feature/card-attachments`).** Section « Pièces jointes » du modal de carte : **upload direct navigateur → Supabase Storage** (URL signée à chemin imposé, ligne `pending` créée avant la signature, multipart re-typé, 50 Mo, 3 envois parallèles avec progression), liste blanche extension + MIME (domain `attachments`, alias de détection heif→heic / x-m4v→mp4, HEIC sans aperçu), **scan asynchrone** Inngest `scan-card-attachment` (métadonnées Storage `info` avant téléchargement, magic bytes, ClamAV fail-closed — seul `isInfected === false` est clean ; rejet conditionnel à `pending`), finalize rate-limité + dédup d'événement, nettoyage horaire (`pending` > 2 h 15 > validité 2 h du jeton d'upload, rejetés > 7 j), lecture par URL signée 300 s des seules PJ `clean` (types non prévisualisables forcés en téléchargement, vignettes signées par lot `createSignedUrls`), visionneuse accessible (image/vidéo/PDF en `blob:`), toasts de rejet explicites pour l'auteur, bouton « Actualiser » après 2 min, badge trombone Kanban (`role=img`), CSP `media-src`/`frame-src` testée (`buildCsp`). Migration `20261003150000_card_attachments` + bucket privé `card-attachments` + ClamAV `StreamMaxLength 50M` — **à appliquer manuellement** (runbook `docs/runbooks/card-attachments.md` : `db execute` + `migrate resolve`, jamais `migrate deploy`), resync Inngest après déploiement. Spec `docs/superpowers/specs/2026-10-03-card-attachments-design.md`, plan `docs/superpowers/plans/2026-10-03-card-attachments.md`. **Dette** : l'upload des PJ **mail** passe encore par une Server Action et reste donc limité par la taille de corps des Server Actions / Vercel (~4,5 Mo) — à migrer vers le même schéma d'upload direct + scan asynchrone ; quota 50 PJ/carte non atomique (dépassement borné, assumé). |
| 2026-10-05 | 1 | 1.4 | **CI déplacée en local.** `scripts/ci-local.sh` (`pnpm ci:local [étape…]`) reprend les 7 jobs de `ci.yml` (install, sécurité gitleaks + audit, lint + format, typecheck, tests, build à placeholders, E2E smoke) ; le hook pre-push l'exécute en entier. `ci.yml` passe en `workflow_dispatch` (plus de run sur push/PR). Pre-commit : gitleaks absent = commit bloqué. `.gitleaks.toml` : allowlist du secret factice de `verify-jwt.test.ts` (remonté par le scan d'historique complet). `.prettierignore` : artefacts locaux (`.claude`, `.worktrees`, `.impeccable`, `.vercel`). |
| 2026-11-10 | 6 | sécurité | **Correctif fuite de mails entre membres.** Depuis #3 (15/07), la liste Communications ne filtrait que par workspace : chaque membre voyait les mails (corps compris) de toute l'équipe. Cause : `emailWhere` sans `integration.ownerUserId`. Correctif : helper `ownedMailWhere` / `buildMailListWhere` appliqué à la page (liste, deep-link `?mail=`, compteur), `search_mails` (assistant), KPI « mails non lus » (Overview + briefing), `markEmailRead` (`updateMany` owner-scopé), lookup de fil IMAP ; `verifyAttachmentsReady` refuse la reprise d'une PJ non possédée et un `storagePath` existant sans sha256 identique. RLS : `em_member_all` → `em_owner_all` (migration `20261110120000_email_messages_owner_rls` — **à appliquer manuellement** : `db execute` + `migrate resolve`, jamais `migrate deploy`). Tests de régression ajoutés. |
| 2026-11-12 | 6 | sécurité | **`integrations` fermée à l'API.** Le `REVOKE SELECT (encrypted_tokens)` d'avril était sans effet (GRANT de table Supabase par défaut) : un membre connecté pouvait lire via PostgREST les tokens chiffrés et les métadonnées (libellé, signature, dernière erreur) des boîtes de son workspace. Migration `20261112120000_integrations_no_api_access` : REVOKE ALL anon/authenticated + suppression des policies (app = Prisma uniquement). Testée en transaction annulée (membre refusé, RLS mails intacte). **À appliquer manuellement** : `db execute` + `migrate resolve`. Calendrier : `.cal-grid` passe à `repeat(7, minmax(0, 1fr))` — des titres longs (nowrap) élargissaient la grille et masquaient vendredi → dimanche ; garde-fou `calendar-grid-css.test.ts`. |
| 2026-11-13 | 6 | kanban | **RACI des cartes : plusieurs personnes par rôle** (demande client). Les index uniques partiels « un seul R / un seul A par carte » bloquaient même l'ajout d'un 2e assigné (R par défaut). Migration `20261113120000_card_assignees_multi_raci` (appliquée par Claude, dry-run en transaction annulée : 2 R puis 2 A acceptés) ; `raciUniqueMessage` supprimé ; tool assistant aligné ; tests `card-assignees.test.ts`. Spec/plan : `docs/superpowers/{specs,plans}/2026-11-13-raci-multi-roles*`. |
| 2026-11-13 | 6 | sécurité | **Storage `mail-attachments` sans policy.** La policy de lecture `mail_attachments_select_own_workspace` reposait sur un claim JWT `workspace_id` inexistant (inerte, mais aurait exposé les PJ de toute l'équipe si le claim était ajouté — contraire à §4.4.6) ; `mail_attachments_write_service_role_only` était redondante. Migration `20261113150000_mail_attachments_storage_no_policies` (appliquée par Claude, dry-run OK) ; l'app n'utilise que le service role + contrôle propriétaire (`fetch-attachment.ts`). Runbook aligné. |
| 2026-11-13 | Assistant | Voix lot 1/3 | **Retranscription vocale — glossaire de noms propres** (spec `docs/superpowers/specs/2026-11-13-assistant-voice-transcription-design.md`, plan `docs/superpowers/plans/2026-11-13-voice-glossary.md`, branche `feat/voice-glossary`). Analyse de la pile vocale lleva : même modèle Deepgram, l'écart vient du glossaire, du flux direct et de la correction. Lot 1 : `toKeyterms` (domain, pur, 100 % — mots à chiffre retirés car un terme chiffré corrompt les nombres dictés, plafonds 40 termes / 800 car.), `loadProperNouns` (membres, clients, projets, contacts, dans le périmètre `WorkspaceAccess`, ne lève jamais), `transcribeAudio` envoie les `keyterm` et réessaie sans eux si Deepgram les refuse (délai 12 s par requête). Revue de code indépendante traitée : utilisateur courant lu à part (un quota ne peut plus l'exclure), contacts de clients archivés exclus, signaux de panne sans PII, tests resserrés. Aucune migration ni dépendance. **Reste** : lot 2 (flux direct WebSocket + jeton éphémère + texte en direct + CSP), lot 3 (correction Haiku au relâchement) ; hors périmètre décidé : dictée dans les autres champs, mode mains libres. |

> **Règle :** chaque session de travail ajoute une ligne ici (ou plusieurs si plusieurs étapes touchées).
