# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Blog oficial de Lúmina W (studio de software en Medellín), en `blog.luminaw.co`.
Blog técnico curado con comunidad: posts, comentarios threaded, perfiles, follow
y favoritos. Contenido persistido en Postgres (Supabase), no en Markdown.

**Migración en curso.** Este repo se está migrando de Astro + Decap CMS +
Netlify a Next.js 15 + Prisma + Supabase + NextAuth + Vercel. Mientras dure la
migración puede haber referencias sueltas al stack anterior; si encuentras una
inconsistencia entre este archivo y el código, señálala en vez de asumir.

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

## Git

**Branches:** `<type>/<short-kebab-description>`. Allowed types: `feature`,
`fix`, `chore`, `refactor`, `docs`, `test`, `security`, e.g.
`docs/add-claude-md`. Los commits `[ADDING] --slug` / `[UPDATING] --slug` que
aparecen en el log viejo los generaba Decap CMS (`git-gateway`) en el sitio
Astro; ya no aplica desde la migración a Next.js, no es un patrón a imitar.

**Commits:** Conventional Commits in English for code changes,
`<type>(<scope>): <imperative summary>`, with a mandatory scope, lowercase after
the colon, no trailing period, under ~72 characters, no em-dash (U+2014).
Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`,
`ci`, `chore`, `revert`. Scopes: `api`, `ui`, `db`, `auth`, `ci`, `deploy`,
`docs`, `config`, `tests`, `security`, `deps`, `core`. El contenido del blog lo
commitea el CMS automáticamente.

**Nunca hagas push directo a `main`.** Vercel hace deploy a producción en cada
push a esa rama. Todo cambio de código pasa por PR.

**Claude workflow.** Este repo tiene tres ramas de larga vida: `dev` (integración),
`stg` (staging / pre-producción) y `main` (producción). Claude nunca trabaja
directo sobre ninguna de las tres: siempre desde una rama de tarea, con un
branch y un PR por tarea:

1. `git fetch`, luego crea la rama de tarea desde `dev` actualizado, con nombre
   `<type>/<short-kebab-description>` (types: `feature`, `fix`, `chore`,
   `refactor`, `docs`, `test`, `security`).
2. Commit con Conventional Commits en inglés,
   `<type>(<scope>): <imperative summary>`, siempre con scope. Corre el build
   primero; nunca commitees en rojo.
3. Push solo de la rama de tarea, y abre el PR con base `dev`.
4. Una vez el trabajo en `dev` está validado, promuévelo a `stg` (PR
   `dev` → `stg`) y de ahí a `main` (PR `stg` → `main`). Vercel deploya a
   producción en cada push a `main`, así que ese último PR es el gate final.
5. Nunca push ni merge directo a `dev`, `stg` o `main`, y nunca mergees un PR
   salvo que el usuario lo pida explícitamente.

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
- [ ] Aprobación manual de Valentina antes de mergear — Claude nunca mergea
      sin que ella lo pida explícitamente para ese PR

### Deploy

| Rama | Destino |
|---|---|
| `main` | Producción en Vercel (`blog.luminaw.co`) |
| `stg` | Preview de staging en Vercel, si está configurado como entorno |
| `dev` | Preview de integración en Vercel por cada push, si está configurado |

Vercel genera un preview deploy automático por PR abierto; no hace falta
configurarlo a mano salvo que cambie la integración del repo.

**Migraciones en cada deploy.** `package.json` tiene un script
`vercel-build` (`prisma migrate deploy && next build`) que Vercel usa
automático en vez de `build` — no hay que configurar nada en el dashboard.
Esto corre las migraciones pendientes contra `DIRECT_URL` antes de buildear,
así que un deploy nunca queda con schema desactualizado. `npm run build` (el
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
