# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Blog oficial de Lúmina W (studio de software en Medellín), en `blog.luminaw.co`.
IA, diseño y desarrollo de producto, con comunidad: cuentas, likes, guardados,
comentarios threaded, perfiles y follow. Cualquier cuenta escribe posts, pero
solo se publican cuando la admin (`ADMIN_EMAIL`) los aprueba. La admin también
suspende o elimina cuentas y envía los posts por newsletter. Contenido
persistido en Postgres (Supabase) como Markdown; las imágenes, en Supabase
Storage.

**Stack actual.** Next.js 15 + Prisma + Supabase + NextAuth, desplegado en
Vercel. El sitio anterior era Astro + Decap CMS; de él quedan las imágenes de
`public/images/`, el video de `public/videos/`, `prisma/seed/posts/*.md` (los 3
posts originales) y los commits viejos del CMS. El diseño visual actual viene
del handoff de Claude Design (`blog/index.html` y sus archivos), no del sitio
anterior. Si encuentras otra referencia al stack anterior, o una inconsistencia
entre este archivo y el código, señálala en vez de asumir.

## Comandos

| Comando | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:3000` |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm test` | Tests unitarios (vitest) |
| `npx prisma generate` | Regenera el cliente de Prisma tras tocar `schema.prisma` |
| `npx prisma migrate dev` | Aplica el schema a la base de datos local |

`npm run build`, `npm run lint` y `npm test` son la verificación real: córrelas
siempre antes de dar por buena una tarea. Una tarea se considera terminada
cuando las tres pasan sin errores. Los tests viven junto al código
(`src/**/*.test.ts`); `src/lib/rate-limit.db.test.ts` prueba el limitador
contra Postgres y solo corre con `TEST_DATABASE_URL` definida (en CI se omite).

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
| `ci.yml` → `build`; `pr-title.yml`, `validate-pr-base.yml`; `commit-lint.yml`; `promote-dev-to-stg.yml`; `automerge-dev.yml`, `delete-merged-branches.yml`, `claude.yml`, `claude-code-review.yml` | |  |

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
  `npm ci`, `npm run lint`, `npm test` y `npm run build`. Son los mismos
  comandos que definen una tarea terminada (ver Comandos).
- Los commits `[ADDING] --slug` / `[UPDATING] --slug` del log viejo los
  generaba Decap CMS (`git-gateway`) en el sitio Astro. Ya no aplican desde la
  migración a Next.js; no es un patrón a imitar.

### Agentes

- **Claude Code** (esta herramienta): planea, decide y revisa, y pasa la
  construcción repetitiva a Codex (ver "Reparto con Codex"), siguiendo el flujo
  de ramas de arriba. Corre `build` y `lint` antes de cada commit, nunca
  commitea en rojo.
- **Claude Docs / otros conectores**: si se usan para documentación o
  reportes fuera del código, no tocan este repo directamente; cualquier
  contenido que deba vivir acá (este archivo, `README.md`, etc.) lo escribe
  Claude Code como cualquier otro cambio, vía PR.

### Proceso de PR

Todo PR contra `dev` (o contra `stg`/`main` en una promoción) debe tener,
antes de pedir merge:

- [ ] `npm run build` pasa sin errores
- [ ] `npm run lint` pasa sin errores ni warnings
- [ ] `npm test` pasa sin errores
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

**Migraciones y seed solo en producción.** `package.json` tiene un script
`vercel-build` que Vercel usa automático en vez de `build`, sin configurar nada
en el dashboard. Corre `prisma migrate deploy` contra `DIRECT_URL` y después
`node prisma/seed.mjs` solo cuando `VERCEL_ENV` es `production` (el deploy de
`main`), y luego `next build`, así que producción nunca queda con schema
desactualizado. El seed migra los posts de `prisma/seed/posts` únicamente si la
tabla `Post` está vacía, así que en la práctica corre una vez y no pisa
ediciones. Los previews (PRs, `dev`, `stg`) solo compilan: una migración de un
PR sin mergear no toca ninguna base, y el preview no necesita `DIRECT_URL` para
compilar. Sin `DATABASE_URL`/`DIRECT_URL`, el deploy de producción falla a
propósito. `npm run build` (el que corre CI) sigue sin tocar la base de datos, a
propósito: no tiene `DATABASE_URL`/`DIRECT_URL` configurados como secret y no
debería necesitarlos para verificar que el código compila (por eso el layout es
`force-dynamic`).

## Seguridad

Los secrets (`DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_SECRET`, credenciales
OAuth de Google/GitHub/LinkedIn, `SUPABASE_SERVICE_ROLE_KEY`, `BREVO_API_KEY`,
`ADMIN_EMAIL`) viven en `.env.local` (no versionado) y en las env vars de Vercel
en producción. `.env.local.example` documenta las variables requeridas sin
valores reales; que siga así.

Reglas que no se rompen al tocar auth o contenido:

- Los permisos (admin, autoría) se leen de la base con `getCurrentUser()`
  (`src/lib/session.ts`), nunca del JWT. Esa función devuelve null para una
  cuenta suspendida y para un token cuya versión de sesión (`sv`) ya no coincide
  con `User.sessionVersion`; cambiar o restablecer la contraseña sube ese
  número. Quien agregue otra forma de leer la sesión debe pasar por ella.
- El cuerpo de un post es Markdown que pasa por `rehype-sanitize`
  (`MarkdownBody`). No agregues `dangerouslySetInnerHTML` ni amplíes el schema
  de sanitize sin motivo. Los comentarios no admiten HTML. La única excepción es
  `JsonLd` (datos estructurados), que escapa `<` porque incluye texto de usuarios.
- Los tokens de verificación, reset e invitación se guardan hasheados
  (SHA-256); el token plano solo viaja en el link.
- Un OAuth solo entra si el proveedor confirma el correo como verificado
  (`signIn` en `src/lib/auth.ts`); es lo que hace seguro
  `allowDangerousEmailAccountLinking`.
- Nunca incluyas `author: true` a secas en una consulta que llegue a un client
  component o a una respuesta HTTP: usa `publicAuthorSelect` (`src/lib/db.ts`),
  porque el `User` completo trae `email` y `passwordHash`.
- Toda acción que envíe correo, acepte credenciales o escriba contenido pasa por
  el limitador (`src/lib/rate-limit.ts`, tabla `RateLimit`; límites en `LIMITS`).
  Una ruta o server action nueva de ese tipo debe usarlo (`rateLimitedResponse`
  en API routes, `checkRateLimits` en server actions).
- Los comentarios pasan por `moderateComment` (`src/lib/moderation.ts`): un
  comentario retenido solo lo ven su autora y la admin, y no se responde a él.
- Toda subida de imagen pasa por `POST /api/upload`: exige sesión, limita
  frecuencia y verifica el tipo por los bytes (`detectImageType`,
  `src/lib/image-type.ts`), nunca por la extensión ni el `Content-Type`. Solo
  JPG, PNG, WebP y GIF: un SVG puede llevar scripts. La service role key solo se
  usa en `src/lib/storage.ts`, en el server.
- El HTML de un correo de newsletter escapa todo texto de usuario y solo pinta
  portadas `https` (`src/lib/newsletter.ts`); Brevo exige el link de baja
  (`{{ unsubscribe }}`).
- Las acciones de la admin (`src/app/admin/actions.ts`) llaman a
  `requireAdminAction()`. Nunca actúes sobre la cuenta de `ADMIN_EMAIL` desde el
  panel de usuarios.

Si conectás Supabase desde el marketplace nativo de Vercel, la integración
arma sus propias env vars (`POSTGRES_URL`, `POSTGRES_PRISMA_URL`, etc.) con
nombres que Prisma no lee. Hay que agregar `DATABASE_URL` (pooled, puerto
6543) y `DIRECT_URL` (directa, puerto 5432) a mano con esos mismos valores,
copiados del connection string real.

## Base de datos

PostgreSQL vía Supabase, con Prisma como ORM. El schema vive en
`prisma/schema.prisma`: `User` (con `username` único, `passwordHash` opcional, contadores de bloqueo,
`suspendedAt`/`suspendedReason` y `sessionVersion`), `Post` (Markdown, `status`: `draft`, `pending`,
`published`, `rejected`; `featured`, `tags`, `reviewNote`, `newsletterSentAt` y
`newsletterCampaignId`), `Comment` (threaded
vía `parentId`; `status`: `published`, `pending`, `rejected`, con
`moderationReason` y `moderatedAt`), `RateLimit` (contadores del limitador), `Like`, `Favorite` (el "Guardar"), `Follow`, `Notification`
(con `message` y `link` ya resueltos), `Invitation` (guarda el hash del token),
más `Account`/`Session`/`VerificationToken` para NextAuth (este último también
guarda los tokens de verificación y reset, con `identifier` `verify:<email>` o
`reset:<email>`). Tras tocar el schema corre `npx prisma generate` y
`npx prisma migrate dev --name <descripcion>`.

El datasource usa dos conexiones: `DATABASE_URL` (pooled vía pgbouncer, la
usa la app en runtime) y `DIRECT_URL` (directa, la usan `prisma migrate`, el
seed y `vercel-build`; pgbouncer en modo transacción no soporta los prepared
statements que necesitan las migraciones).

## Comandos permitidos sin confirmación

Los de la tabla de arriba (`dev`, `build`, `lint`, `prisma generate`) y comandos
de solo lectura (`git status`, `git log`, `git diff`, `ls`, `find`, `grep`,
`cat`).

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 15 (App Router), TypeScript |
| Estilos | CSS del design system en `globals.css` + Tailwind CSS 4 (sin preflight) |
| Base de datos | PostgreSQL (Supabase) vía Prisma ORM |
| Auth | NextAuth.js: email y contraseña, Google, GitHub, LinkedIn |
| Contenido | Markdown (GFM) con `react-markdown`, `remark-gfm`, `rehype-raw`, `rehype-sanitize` |
| Storage | Supabase Storage: portadas, fotos de perfil e imágenes de los posts (`src/lib/storage.ts`) |
| Email | Brevo: verificación, reset, notificaciones y newsletter |
| Deploy | Vercel |

## Arquitectura

**App Router en `src/app/`.** `page.tsx` (home), `posts/[slug]` (artículo),
`category/[id]`, `profile/[username]` (autor, por `username` no por `id`),
`search`, `write` y `write/[id]` (editor), `me` (cuenta: mis posts, guardados,
perfil, contraseña), `notifications`, `admin` (aprobación de posts y comentarios,
destacado, newsletter, invitaciones, solo `ADMIN_EMAIL`), `admin/users`
(usuarios: buscar, suspender, eliminar), `privacy` y `terms`, `auth/*`
(signin, register, verify, forgot, reset, invite/[token]), `feed.xml`,
`sitemap.ts` y `robots.ts` (dinámicos; no hay `public/robots.txt`, chocaría con
`robots.ts`). Las API routes viven en `src/app/api/*/route.ts`: `posts`,
`posts/[id]`, `comments`, `comments/[id]`, `likes`, `favorites`,
`follow/[userId]`, `search`, `newsletter`, `upload` y `auth/[...nextauth]`.
Registro, verificación, perfil y panel admin usan server actions
(`src/app/**/actions.ts`). Cada ruta está documentada en `docs/API.md`: al
cambiar o agregar una, actualízalo.

**Auth.** `src/lib/auth.ts` configura NextAuth con `PrismaAdapter` (con
`createUser`, `getUserByEmail` y `linkAccount` sobrescritos porque el `User`
exige `username` y usa `avatar` en vez de `image`), sesión JWT y cuatro formas
de entrar: credenciales (bcrypt, bloqueo de 15 minutos tras 5 intentos; una
cuenta suspendida no entra) y los
providers Google, GitHub y LinkedIn (OpenID Connect), estos tres con
`allowDangerousEmailAccountLinking`. Solo se registran los providers con sus
variables definidas. El registro con contraseña crea la cuenta sin verificar y
manda un link por Brevo; se activa en `/auth/verify` con el link más la
contraseña. La invitación (`/admin` genera el link, `/auth/invite/[token]` lo
consume) solo precarga el correo y lo da por verificado; no da permisos extra.
El JWT guarda `sv` (la `sessionVersion` de la cuenta al iniciar sesión); cambiar
o restablecer la contraseña la sube y cierra todas las sesiones abiertas.
Detalle en el README, sección Auth.

**Publicación.** Cualquier cuenta escribe en `/write`. "Enviar a revisión" deja
el post en `pending` y notifica a la admin dentro del blog; la admin aprueba o
devuelve (con nota) desde `/admin` y el autor recibe una notificación. No hay
correos en ese flujo. Editar un post publicado lo devuelve a `pending`. La admin
publica directo. La lógica vive en `src/lib/post-write.ts` y la validación pura
en `src/lib/post-input.ts`. Los comentarios retenidos se aprueban o rechazan en
`/admin#comentarios` (`src/app/admin/actions.ts`); los avisos de un comentario
publicado salen de `src/lib/comments.ts`.

**Imágenes, usuarios y newsletter.** `POST /api/upload` sube a Supabase Storage
(`<idUsuario>/<cover|avatar|inline>/<uuid>.<ext>`, 4 MB o 2 MB en avatares);
JPG, PNG y WebP se corrigen por orientación, se limitan por dimensión y se
guardan como WebP; los GIF se conservan para mantener su animación.
`ImageUpload` es el botón que usan el editor y `/me`. `/admin/users` suspende,
reactiva y elimina cuentas (al eliminar se borran también sus archivos de
Storage). `/admin#newsletter` manda la prueba o crea y envía la campaña de Brevo
de un post publicado (`sendNewsletterAction`; el HTML sale de
`buildNewsletterHtml`). La newsletter puede tener su propio remitente
(`BREVO_NEWSLETTER_SENDER_EMAIL`/`_NAME`, resuelto en `src/lib/senders.ts`); el
resto de los correos usa `BREVO_SENDER_EMAIL`/`_NAME`. Home y categorías se paginan en la base
(`src/lib/pagination.ts`, `Pagination`): el filtro y el orden viajan en la URL
con `category` y `sort`.

**Componentes.** `Nav`, `PostCard`, `PostRow`, `Comments`, `PostEditor` y los
formularios son client components; las páginas son server components que
consultan Prisma directo (`src/lib/db.ts`, `src/lib/posts.ts`). El estado del
lector (qué posts guardó o dio like) llega desde el layout al `ViewerProvider`.
En el nav, "Lúmina W" lleva a `SITE.mainSite` (luminaw.co) y "Blog" al inicio del blog: son productos distintos.
El nav, el footer y el `ViewerProvider` salen de la base en cada request
(`export const dynamic = 'force-dynamic'` en `layout.tsx`).

**Alias `@/`** apunta a `src/` (`tsconfig.json`). Úsalo en imports en vez de
rutas relativas.

**Tema.** El diseño viene del handoff de Claude Design y se respeta al pixel.
`src/styles/globals.css` trae los tokens (`--brand-blue #407bff`,
`--brand-dark #1b1f28`, `--brand-light #dee9ff`, fondo `#fafafa`, radios 0/2/4,
cero sombras) y las clases del prototipo (`.nav`, `.post-card`, `.prose`...)
portadas tal cual; las pantallas que el diseño no cubre (auth, editor, cuenta,
admin) usan las mismas primitivas, al final del archivo. Tipografías: Cabinet
Grotesk (display) y Switzer (cuerpo) desde Fontshare, cargadas en el `<head>`
de `layout.tsx`. Tailwind se importa sin preflight a propósito. No hay
`tailwind.config.ts` con la paleta.

## Contenido

Los posts se crean y editan desde `/write`, no como archivos. Categorías
válidas (`src/lib/categories.ts`, `CATEGORIES`): `ia`, `producto`, `diseno`,
`desarrollo`, `seguridad`. Estado: `draft`, `pending`, `published` o `rejected`;
solo se listan los `published`, ordenados por `publishedAt` descendente. El slug
se genera automático desde el título (`slugify` en `src/lib/utils.ts`,
normaliza acentos) y se congela una vez publicado. El read time se calcula on
the fly desde el body (`calculateReadTime`, mínimo 3 min), no se persiste. Los
encabezados `##` y `###` arman la tabla de contenidos (`extractToc`).

Los tres posts que existían como Markdown en el sitio Astro (`welcome`,
`terracore`, `forgotten-portal-pentesting-dockerlabs`) viven en
`prisma/seed/posts/*.md` y `prisma/seed.mjs` los carga en el deploy de
producción. Sus URLs viejas (`/<slug>`) redirigen a `/posts/<slug>`
(`next.config.ts`).

Sin portada se dibuja el arte geométrico del diseño (`CoverArt`, `coverFor` en
`src/lib/cover.ts`); los tres posts migrados no tienen. El campo de portada
acepta una imagen subida, una URL `https://` o una ruta `/images/...`. Las
imágenes de marca (logo, iconos) viven en `public/`.

## Restricciones

- No metas la paleta ni las fuentes en `tailwind.config.ts`: el tema vive en
  `globals.css`.
- No cambies el diseño por tu cuenta: los estilos del prototipo se portan tal
  cual. Si algo del diseño no encaja, señálalo.
- El copy del sitio va en español.
- No hagas push ni merge directo a `main`, `stg` ni `dev` (ver sección Git):
  `main` dispara deploy a producción.
- No corras comandos destructivos (`rm -rf`, `git reset --hard`, `git push
  --force`) sin confirmación explícita.

## Reparto con Codex

Claude se queda con entender el problema, planear, decidir la arquitectura y revisar lo que vuelve.

La construcción repetitiva, los refactors grandes y los errores atorados pasan a Codex. Claude hace ese pase con el subagente `codex-rescue`, por su cuenta, sin esperar a que Valentina lo pida.

Nada de lo que vuelve de Codex se da por bueno sin la revisión de Claude. Claude le cuenta a Valentina qué le pidió a Codex y qué volvió.

Si Codex falla dos veces en la misma tarea, la tarea regresa a Claude. No se insiste una tercera vez.
