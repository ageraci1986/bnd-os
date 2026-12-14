# Security — NexusHub

> Document maître de sécurité. Référencé par [CLAUDE.md §4](../CLAUDE.md). Mis à jour à chaque ADR ou incident.
>
> **Owner :** Angelo L.
> **Dernière mise à jour :** 2026-04-27

---

## 1. Périmètre

NexusHub manipule :

- **PII** : noms, emails, contacts clients
- **Contenu professionnel** : projets, tâches, mails, messages Slack
- **Tokens externes** : Slack OAuth, Microsoft Graph OAuth
- **Secrets serveur** : Supabase service-role, JWT secret, Inngest signing, Resend API key

Le risque principal est la **fuite cross-workspace** (multi-tenant), suivi de la **fuite de tokens externes** et du **détournement de session**.

---

## 2. Threat model (STRIDE — version courte)

| Threat                     | Vecteur                          | Mitigation                                                                                  |
| -------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------- |
| **S**poofing               | Session volée, JWT forgé         | Cookies httpOnly + Secure + SameSite=Lax, Supabase JWT vérifié serveur, CSRF double-submit  |
| **T**ampering              | Webhook Slack falsifié           | Signature HMAC `X-Slack-Signature` + timestamp < 5 min                                      |
| **R**epudiation            | Action contestée                 | Audit log immuable (table `audit_log`, append-only, hash chain en V1.5)                     |
| **I**nformation disclosure | Fuite cross-workspace            | RLS Postgres systématique + tests anon role en CI + lint custom Prisma                      |
| **D**enial of service      | Brute force login, flood webhook | Rate limit Upstash (login, invitation, reset, signup) + Vercel/Supabase rate limiting natif |
| **E**levation of privilege | Membre se promeut Admin          | Vérif rôle serveur + UI cachée + RLS, contrainte "dernier-Admin" via trigger Postgres       |

Threat model détaillé à finaliser en Phase 12 (audit).

---

## 3. Gestion des secrets

### Sources autorisées

| Environnement | Backend secret                                 | Frontend public |
| ------------- | ---------------------------------------------- | --------------- |
| Local dev     | `.env.local` (gitignored)                      | idem            |
| CI (build)    | Placeholders en dur dans `scripts/ci-local.sh` | idem            |
| Staging       | Vercel Encrypted Env (env Preview)             | idem            |
| Production    | Vercel Encrypted Env (env Production)          | idem            |

**Aucune autre source autorisée.** Pas de `.env` commité, pas de Notion/Drive, pas de DM Slack.

### Inventaire (Phase 1.5)

À chaque secret, un owner et une date de rotation. Voir [`runbooks/secret-rotation.md`](./runbooks/secret-rotation.md).

| Secret                      | Sensibilité |      Rotation cible       | Owner     |
| --------------------------- | :---------: | :-----------------------: | --------- |
| `SUPABASE_SERVICE_ROLE_KEY` | 🔴 critique |       trimestrielle       | Angelo L. |
| `SUPABASE_JWT_SECRET`       | 🔴 critique |       trimestrielle       | Angelo L. |
| `ENCRYPTION_KEY`            | 🔴 critique | annuelle (avec migration) | Angelo L. |
| `INVITATION_SECRET`         |  🟠 élevé   |       semestrielle        | Angelo L. |
| `RESEND_API_KEY`            |  🟠 élevé   |       semestrielle        | Angelo L. |
| `SLACK_SIGNING_SECRET`      |  🟠 élevé   | annuelle (rotation Slack) | Angelo L. |
| `GRAPH_CLIENT_SECRET`       |  🟠 élevé   |   semestrielle (Azure)    | Angelo L. |
| `INNGEST_SIGNING_KEY`       |  🟡 moyen   |       semestrielle        | Angelo L. |
| `UPSTASH_REDIS_REST_TOKEN`  |  🟡 moyen   |         annuelle          | Angelo L. |
| `SENTRY_AUTH_TOKEN`         |  🟡 moyen   |         annuelle          | Angelo L. |
| `DEEPGRAM_API_KEY`          |  🟠 élevé   |       semestrielle        | Angelo L. |
| `ELEVENLABS_API_KEY`        |  🟠 élevé   |       semestrielle        | Angelo L. |

### Détection automatique

- **Pre-commit** : `gitleaks` avec rules custom pour `xox[abprs]-`, `re_`, `eyJ...service_role`, etc.
- **CI locale** (`pnpm ci:local`, hook pre-push) : `gitleaks git` sur tout l'historique
- **CodeQL** : analyse statique JS/TS
- **Semgrep** : `p/owasp-top-ten` + `p/secrets`
- **Sentry `beforeSend`** : filtre les clés `password|token|key|secret|authorization` avant envoi

---

## 4. Tokens OAuth (Slack, Graph)

1. Stockage **chiffré AES-256-GCM** dans `Integration.encrypted_tokens` avec colonne `key_version`.
2. **Refresh rotation** : à chaque refresh, l'ancien token est révoqué et le nouveau remplace en transaction.
3. **State OAuth** : nonce 32 bytes + signature HMAC, stocké en Redis (Upstash) TTL 10 min, single-use.
4. **Webhook Slack** : vérification `v0=` + timestamp < 5 min.
5. **Webhook Graph** : `validationToken` au handshake + `clientState` à chaque notification.
6. **Logs** : aucun token n'apparaît dans les logs (filtre Sentry + lint).

### 4.1 Assistant voix (V1.5) — Deepgram (STT) / ElevenLabs (TTS)

1. Clés **serveur uniquement** : `DEEPGRAM_API_KEY`, `ELEVENLABS_API_KEY` (`ELEVENLABS_VOICE_ID` en config, non sensible). Jamais exposées côté client, jamais en `NEXT_PUBLIC_*`.
2. **Audio jamais stocké ni loggé** — ni l'entrée micro (STT) ni la sortie synthétisée (TTS), en dev comme en prod.
3. **Pas de rétention provider activée** côté Deepgram/ElevenLabs (options de conservation désactivées à la configuration du compte).
4. **Erreurs génériques** renvoyées au client : aucun détail provider (message d'erreur brut, code interne, quota) ne fuite dans la réponse HTTP, un log applicatif ou Sentry.
5. **Rate limiting** Upstash par utilisateur : 30 req/min sur la route STT, 60 req/min sur la route TTS.
6. **Glossaire de noms propres** (2026-11-13) : **chaque** requête STT envoie à Deepgram, en paramètres `keyterm`, jusqu'à 40 noms du workspace (membres, clients, projets, contacts, nom du workspace) pour fiabiliser leur transcription — **qu'ils soient prononcés ou non** : une prise de deux mots divulgue quand même cette liste au fournisseur. Garde-fous : récolte filtrée par `workspace_id` ; clients, projets et contacts filtrés en plus par le périmètre d'accès de l'utilisateur (`loadUserScope`) — les noms des membres et du workspace sont visibles de tout membre, comme ailleurs dans l'app ; clients et projets supprimés ou archivés exclus ; mots contenant un chiffre retirés ; aucun terme dans les logs ni dans les messages d'erreur (seuls un nom d'erreur et un nombre de termes sont loggés) ; si Deepgram refuse les termes, réessai sans eux. **À faire au câblage de Sentry** : l'instrumentation `fetch` enregistre les URL sortantes avec leur query string — retirer la query string des requêtes vers `api.deepgram.com` dans `beforeBreadcrumb` et dans le traitement des spans. **À vérifier côté compte** : la conservation des paramètres de requête dans les journaux Deepgram, indépendante du réglage de rétention audio du point 3.

---

## 5. Multi-tenant — RLS Postgres

Politique générique (mise en place en Phase 2.1) :

```sql
-- Activée sur chaque table métier
ALTER TABLE public.<table> ENABLE ROW LEVEL SECURITY;

-- Policy SELECT
CREATE POLICY "Members can read"
  ON public.<table> FOR SELECT
  USING (
    workspace_id IN (
      SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
    )
  );

-- Idem INSERT / UPDATE / DELETE avec WITH CHECK
```

**Tests automatisés en CI :**

- Connexion en tant que rôle `anon` → `SELECT * FROM cards` doit retourner 0 ligne
- Connexion en tant qu'`authenticated` user du workspace A → impossible de lire les cards du workspace B
- Tests sur 100 % des tables applicatives

### 5.1 Avertissements linter Supabase acceptés

Le linter Supabase (`get_advisors`) remonte 2 warnings sur les helpers RLS, **acceptés et documentés** :

| Lint | Function                                  | Pourquoi acceptable                                                                                                                                                        |
| ---- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0029 | `public.workspace_ids_for_current_user()` | Appelée par 100% des policies RLS. Sans `EXECUTE` pour `authenticated`, toutes les policies casseraient. Retourne uniquement les workspace_ids du caller — zéro info-leak. |
| 0029 | `public.is_workspace_admin(uuid)`         | Idem. Retourne un booléen scopé au caller.                                                                                                                                 |

Alternative possible (V1.5 ou Phase 12) : déplacer ces 2 fonctions dans un schéma `private` non exposé par PostgREST + DROP/RECREATE des ~30 policies. Pas prioritaire — `COMMENT ON FUNCTION` documente l'intention en base.

**Tous les autres warnings du linter doivent rester corrigés** (search_path mutable, extension in public, function exposed). Tracker via `mcp__supabase__get_advisors` ou Supabase Dashboard → Security Advisor.

---

## 6. Réponse à incident

Voir [`runbooks/incident-response.md`](./runbooks/incident-response.md).

Procédure synthétique :

1. **Détection** (Sentry alerte, monitoring Vercel, signalement utilisateur)
2. **Confinement** (rotation immédiate des secrets concernés, désactivation de la fonctionnalité incriminée)
3. **Éradication** (correctif + test de non-régression sécurité)
4. **Restauration** (déploiement hotfix, vérification fonctionnelle)
5. **Postmortem** (sous 5 jours ouvrés, partage interne, mise à jour ce document)

---

## 7. Audit & conformité

- **WCAG 2.1 AA** côté accessibilité (contrôlé en Phase 11 par axe-core + Lighthouse).
- **RGPD** : DPA signés avec Supabase, Vercel, Resend, Sentry, Upstash, Inngest. Données hébergées en UE.
- **SBOM** : généré à chaque release (`cyclonedx`), archivé dans GitHub Releases.
- **Pen-test interne** : Phase 12.

---

## 8. Journal des modifications de ce document

| Date       | Modification                                                                                                                                                                                | Auteur             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 2026-04-27 | Version initiale (squelette à compléter en Phase 12)                                                                                                                                        | Claude (Opus 4.7)  |
| 2026-08-03 | §3/§4.1 — Assistant voix V1.5 : `DEEPGRAM_API_KEY`/`ELEVENLABS_API_KEY` (inventaire secrets), pas de stockage/log audio, pas de rétention provider, erreurs génériques, rate limits STT/TTS | Angelo L. + Claude |
| 2026-11-13 | §4.1.6 — Assistant voix : glossaire de noms propres envoyé à Deepgram (`keyterm`), scopé workspace + périmètre d'accès, jamais loggé                                                        | Angelo L. + Claude |
