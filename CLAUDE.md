# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Blog oficial de Lúmina W (studio de software en Medellín), en `blog.luminaw.co`.
Blog técnico curado con comunidad: posts, comentarios threaded, perfiles, follow
y favoritos. Contenido persistido en Postgres (Supabase), no en Markdown.

**Stack actual.** Next.js 15 + Prisma + Supabase + NextAuth, desplegado en
Vercel. El sitio anterior era Astro + Decap CMS; quedan de él el tema visual,
las imágenes de `public/images/` y los commits viejos del CMS. Si encuentras
otra referencia al stack anterior, o una inconsistencia entre este archivo y el
código, señálala en vez de asumir.

## Comandos

| Comando | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:3000` |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npx prisma generate` | Regenera el cliente de Prisma tras tocar `schema.prisma` |
| `npx prisma migrate dev` | Aplica el schema a la base de datos local |

No hay suite de tests configurada. `npm run build` y `npm run lint` son la
verificación real: córrelas siempre antes de dar por buena una tarea. Una tarea
se considera terminada cuando ambas pasan sin errores.

Node 20+.

## Runner de CI: efímero `[self-hosted, build, lumina-w]`

Los jobs de CI y automatización corren en runners JIT efímeros de la org `lumina-w` sobre el
build VPS (VPS A). Un listener (`gha-listener-lumina-w.service`, usuario de sistema
`gha-runner`, Docker rootless) registra un runner de un solo uso por job dentro de un
contenedor `--rm` sin volúmenes, sin el socket de Docker del host, con `cap-drop ALL` y
`no-new-privileges`. Un job a la vez: los jobs de todos los repos de la org comparten una
fila. Los workflows compartidos de `lumina-w/agents` reciben el runner por su input
`runner-label: '["self-hosted", "build", "lumina-w"]'`.

| Migrado a `[self-hosted, build, lumina-w]` | Sigue en `ubuntu-latest` | Por qué |
|---|---|---|
| `ci.yml` → `build`; `pr-title.yml`, `validate-pr-base.yml`; `commit-lint.yml` | |  |
| | `promote-dev-to-stg.yml` | Usa el CLI `gh`, que la imagen del runner no trae |
| | `automerge-dev.yml`, `delete-merged-branches.yml`, `claude.yml`, `claude-code-review.yml` | Usa el CLI `gh`, que la imagen del runner todavía no trae |

Un job solo puede ir al runner efímero si no necesita daemon Docker (`services:`,
`container:`, actions que hacen `docker run`, builds de imagen) ni `sudo`/`apt-get`.

## Git

<!-- shared-git-flow:start -->

### Shared git flow

This section is identical in the eight Lúmina W repos: `terracore-back`, `terracore-front`, `terracore-page`, `okroot-back`, `okroot-front`, `okroot-page`, `luminaw-page` and `blog-w`. Change it in all eight in the same task, or not at all.

**Branches.** Flow `dev -> stg -> main`. Every task starts from an up-to-date `dev`, never from `stg` or `main`, on a branch named `<type>/<short-kebab-case-description>`. Types: `feature`, `fix`, `chore`, `refactor`, `docs`, `test`, `security`. Dependabot's `dependabot/` branches are exempt. Branch names are a convention: no CI check enforces them.

**Commits and PR titles.** Conventional Commits: `<type>(<scope>): <imperative summary>`, in English, lowercase after the colon, no trailing period, at most 72 characters, no em-dash (U+2014). The scope is mandatory.

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scopes: `api`, `ui`, `db`, `auth`, `ci`, `deploy`, `docs`, `config`, `tests`, `security`, `deps`, `core`, `seo`, `a11y`.

`.commitlintrc.json` enforces both lists, the mandatory scope and the length. `commit-lint.yml` checks every pushed commit and `pr-title.yml` checks the PR title, which is what lands on the base branch after the squash merge. No tool checks the em-dash rule: apply it by hand. Where a repo has a `.github/dependabot.yml`, its commit prefixes are `chore(deps)` for packages and images and `chore(ci)` for GitHub Actions, so its PRs pass the same checks.

**Pull requests.** Base `dev`, not a draft, one branch and one PR per task. The body is in English with `## What`, `## Why`, `## Test plan` and `## Not verified`; only tick a test-plan item that was actually run, naming the command and its result. Promotion is PR-only and one stage at a time, `dev -> stg` then `stg -> main`, and `validate-pr-base.yml` rejects any other base and head pair. The one exception is a head whose tree is identical to `dev` or `stg` (`git diff --quiet`), the only way to resolve a promotion conflict while both branches are protected. That check reads the base from the event payload, so after retargeting a PR, edit its title or body to fire a fresh `edited` event instead of re-running the old job.

**Claude.** Claude may commit, push and open the PR without asking: this flow is the standing authorization, for the autonomous dev agent (`claude.yml`) and interactive runs alike. Four layers apply, each one only narrowing the one above it:

1. `~/.claude/CLAUDE.md` on the user's machine: cross-repo defaults.
2. Global hooks on the user's machine: what runs or is blocked before a tool call.
3. This repo's `CLAUDE.md`, which wins over layer 1 where they overlap.
4. The `claude_args` of `claude.yml` (its `--allowedTools` list, where it has one), the hard ceiling for the autonomous run its label triggers.

Claude never pushes directly to `dev`, `stg` or `main`, never merges a PR into `dev` by hand and never merges into `stg` or `main`.

**Merging into `dev` is automatic.** `automerge-dev.yml` arms squash auto-merge on every non-draft PR into `dev` from a branch of this repo, with no label and no human step. Branch protection holds the merge until the required checks are green and the branch is up to date; a red check leaves the PR open. Two kinds of PR are left out on purpose. Fork PRs, so an outside branch cannot merge itself. Dependabot PRs (author `dependabot[bot]`), which wait for the user to review and merge them. The job reads the PR author, not `github.actor`, which changes when someone reopens the PR, and it does not exclude every bot, since a PR opened by the `claude.yml` agent can have a bot author. Everything else merges with 0 approvals once CI is green, including a PR nobody read: that is the accepted trade-off.

Auto-merge is armed with the `PROMOTE_TOKEN` secret, not with the workflow's `GITHUB_TOKEN`. A merge armed with `GITHUB_TOKEN` is made by `github-actions[bot]`, and GitHub starts no workflow for what that token does: no `push` workflow ran on `dev` and the head branch was not deleted. With `PROMOTE_TOKEN` the merge is made by the token's owner, like a manual merge. If the secret is missing, the job fails with an explicit error and the PR stays open.

**Promotions.** `dev -> stg`: `promote-dev-to-stg.yml` opens the PR daily at 10:00 UTC (05:00 Colombia) and merges it once the required checks pass. It opens and merges with the same `PROMOTE_TOKEN`, but waits on the checks with the workflow's own `GITHUB_TOKEN` (`checks: read`, `statuses: read`, `actions: read`): a fine-grained token cannot be granted read access to checks, so `gh pr checks` fails with it and the PR stays open. GitHub may start the scheduled run hours late. Outside that scheduled job, only the user merges it. `stg -> main`: always merged by the user, by hand, with no exception; green checks are a precondition, never a trigger.

**Branch cleanup.** "Automatically delete head branches" is on. On top of it, `delete-merged-branches.yml` runs every 12 hours (04:30 and 16:30 UTC) and deletes the branches of PRs merged into `dev`, skipping `dev`, `stg`, `main`, the default branch, protected and fork branches, branches with an open PR and any branch whose tip moved past the merged PR's head. Run it by hand from Actions with `dry_run` to list what it would delete.

**Shared files.** `automerge-dev.yml`, `commit-lint.yml`, `pr-title.yml`, `validate-pr-base.yml`, `delete-merged-branches.yml`, `promote-dev-to-stg.yml` and `.commitlintrc.json` are byte-identical in the eight repos. What differs per repo is `ci.yml`, which runs that stack's gates on every PR (see this repo's done criteria), and the list of required checks in branch protection.

<!-- shared-git-flow:end -->

### Notas de este repo

- **`main` es producción.** Vercel hace deploy a producción en cada push a
  `main`, así que el PR `stg -> main` es el gate final y lo mergea solo
  Valentina.
- **CI en cada PR** (`.github/workflows/ci.yml`, job `Lint & build`):
  `npm ci`, `npm run lint` y `npm run build`. Son los mismos comandos que
  definen una tarea terminada (ver Comandos).
- Los commits `[ADDING] --slug` / `[UPDATING] --slug` del log viejo los
  generaba Decap CMS (`git-gateway`) en el sitio Astro. Ya no aplican desde la
  migración a Next.js; no es un patrón a imitar.

### Agentes

- **Claude Code** (esta herramienta): hace el trabajo de implementación —
  scaffolding, features, migraciones, fixes — siguiendo el flujo de ramas de
  arriba. Corre `build` y `lint` antes de cada commit, nunca commitea en rojo.
- **Claude Docs / otros conectores**: si se usan para documentación o
  reportes fuera del código, no tocan este repo directamente; cualquier
  contenido que deba vivir acá (este archivo, `README.md`, etc.) lo escribe
  Claude Code como cualquier otro cambio, vía PR.

### Proceso de PR

Todo PR contra `dev` (o contra `stg`/`main` en una promoción) debe tener,
antes de pedir merge:

- [ ] `npm run build` pasa sin errores
- [ ] `npm run lint` pasa sin errores ni warnings
- [ ] Si el PR toca `schema.prisma`, la migración correspondiente está
      generada y corrida (`npx prisma migrate dev --name <descripcion>`)
- [ ] Claude Code Review (u otro review automático configurado en CI) sin
      hallazgos bloqueantes

El merge a `dev` no pide aprobación manual: lo hace `automerge-dev.yml` cuando
los checks requeridos pasan (ver Shared git flow). `stg -> main` sí lo mergea
Valentina a mano.

### Deploy

| Rama | Destino |
|---|---|
| `main` | Producción en Vercel (`blog.luminaw.co`) |
| `stg` | Preview de staging en Vercel, si está configurado como entorno |
| `dev` | Preview de integración en Vercel por cada push, si está configurado |

Vercel genera un preview deploy automático por PR abierto; no hace falta
configurarlo a mano salvo que cambie la integración del repo.

**Migraciones solo en producción.** `package.json` tiene un script
`vercel-build` que Vercel usa automático en vez de `build`, sin configurar nada
en el dashboard. Corre `prisma migrate deploy` contra `DIRECT_URL` solo cuando
`VERCEL_ENV` es `production` (el deploy de `main`) y después `next build`, así
que producción nunca queda con schema desactualizado. Los previews (PRs, `dev`,
`stg`) solo compilan: una migración de un PR sin mergear no toca ninguna base, y
el preview no necesita `DIRECT_URL` para compilar. Sin `DATABASE_URL`/`DIRECT_URL`,
el deploy de producción falla a propósito. `npm run build` (el
que corre CI) sigue sin tocar la base de datos, a propósito: no tiene
`DATABASE_URL`/`DIRECT_URL` configurados como secret y no debería
necesitarlos para verificar que el código compila.

## Seguridad

Los secrets (`DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, credenciales
OAuth de GitHub/Google, keys de Supabase, `BREVO_API_KEY`, `ADMIN_EMAIL`)
viven en `.env.local` (no versionado) y en las env vars de Vercel en
producción. `.env.local.example` documenta las variables requeridas sin
valores reales; que siga así.

Si conectás Supabase desde el marketplace nativo de Vercel, la integración
arma sus propias env vars (`POSTGRES_URL`, `POSTGRES_PRISMA_URL`, etc.) con
nombres que Prisma no lee. Hay que agregar `DATABASE_URL` (pooled, puerto
6543) y `DIRECT_URL` (directa, puerto 5432) a mano con esos mismos valores,
copiados del connection string real.

## Base de datos

PostgreSQL vía Supabase, con Prisma como ORM. El schema vive en
`prisma/schema.prisma`: `User` (con `username` único), `Post`, `Comment`
(threaded vía `parentId`), `Favorite`, `Follow`, `Notification`, `Invitation`
(registro de invitaciones), más `Account`/`Session`/`VerificationToken` para
NextAuth. Tras tocar el schema corre `npx prisma generate` y
`npx prisma migrate dev --name <descripcion>`.

El datasource usa dos conexiones: `DATABASE_URL` (pooled vía pgbouncer, la
usa la app en runtime) y `DIRECT_URL` (directa, la usan `prisma migrate` y
`vercel-build`; pgbouncer en modo transacción no soporta los prepared
statements que necesitan las migraciones).

## Comandos permitidos sin confirmación

Los de la tabla de arriba (`dev`, `build`, `lint`, `prisma generate`) y comandos
de solo lectura (`git status`, `git log`, `git diff`, `ls`, `find`, `grep`,
`cat`).

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 15 (App Router), TypeScript |
| Estilos | Tailwind CSS 4 |
| Base de datos | PostgreSQL (Supabase) vía Prisma ORM |
| Auth | NextAuth.js: GitHub, Google (sin password; alta por invitación) |
| Storage | Supabase Storage (imágenes) |
| Email transaccional | Brevo |
| Deploy | Vercel |

## Arquitectura

**App Router en `src/app/`.** `page.tsx` (home), `posts/[slug]/page.tsx`
(artículo), `profile/[username]/page.tsx` (perfil, por `username` no por
`id`), `admin/compose/page.tsx` (editor, solo `ADMIN_EMAIL`),
`auth/signin/page.tsx` (login OAuth), `auth/invite/[token]/page.tsx`
(aceptar invitación). Las API routes viven en `src/app/api/*/route.ts`:
`posts`, `posts/[id]`, `comments`, `favorites`, `follow/[userId]`, y
`auth/[...nextauth]`.

**Auth.** No hay password. `src/lib/auth.ts` configura NextAuth con
`PrismaAdapter`, sesión JWT, y dos providers OAuth: GitHub y Google, con
`allowDangerousEmailAccountLinking` porque el `User` se crea antes del primer
login (ver invitación). Alta de cuentas: Valentina inserta una fila en
`Invitation` (generarla desde un panel admin es Phase 2, por ahora a mano);
la persona invitada entra a `/auth/invite/[token]`, define `name` y
`username`, y el server action en `actions.ts` de esa ruta crea el `User`,
marca la invitación usada, y mintea la cookie de sesión de NextAuth a mano
(`next-auth/jwt`'s `encode`) porque no hay provider de credenciales para
loguearla. Un login posterior por GitHub/Google con el mismo email se
vincula a esa cuenta ya creada. Solo el usuario cuyo email coincide con
`ADMIN_EMAIL` puede publicar posts desde `/admin/compose`.

**Componentes.** `Navbar` y `AuthorCard` son client components (usan
`useSession`); el resto de páginas son server components que consultan Prisma
directo (`src/lib/db.ts`).

**Alias `@/`** apunta a `src/` (`tsconfig.json`). Úsalo en imports en vez de
rutas relativas.

**Tema.** Los tokens de diseño (colores, tipografías) viven en el bloque
`@theme` de `src/styles/globals.css`, heredados 1:1 del sitio anterior en Astro:
azul `#407bff`, navy `#1b1f28`, light blue `#dee9ff`. Tipografías: Poppins
(headings), Raleway (body), cargadas con `next/font/google` en
`src/app/layout.tsx`. No hay `tailwind.config.ts` con la paleta: si necesitas un
color o una fuente, mira o añade en `globals.css`.

## Contenido

Los posts se crean y editan desde `/admin/compose`, no como archivos. Categorías
válidas (`src/types/index.ts`, `POST_CATEGORIES`): `desarrollo`, `saas`,
`seguridad`, `agroindustria`, `casos-estudio`, `opinion`. Estado: `draft` o
`published`; solo se listan los `published`, ordenados por `publishedAt`
descendente. El slug se genera automático desde el título (`slugify` en
`src/lib/utils.ts`, normaliza acentos). El read time se calcula on the fly desde
el body (`calculateReadTime`, mínimo 3 min), no se persiste.

Los tres posts que existían como Markdown en el sitio Astro (`welcome`,
`terracore`, `forgotten-portal-pentesting-dockerlabs`) no se migraron
automáticamente a la base de datos; hay que reingresarlos manualmente vía el
editor una vez haya un proyecto de Supabase conectado.

Las imágenes de posts se suben a Supabase Storage; las de marca (logo, iconos)
siguen en `public/`.

## Restricciones

- No metas la paleta ni las fuentes en `tailwind.config.ts`: el tema vive en
  `@theme` dentro de `globals.css`.
- El copy del sitio va en español.
- No hagas push ni merge directo a `main`, `stg` ni `dev` (ver sección Git):
  `main` dispara deploy a producción.
- No corras comandos destructivos (`rm -rf`, `git reset --hard`, `git push
  --force`) sin confirmación explícita.
