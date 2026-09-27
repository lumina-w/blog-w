# Lumina Blog

Blog oficial de [Lúmina W](https://luminaw.co) — studio de software en Medellín, Colombia. Blog técnico curado con comunidad: posts, comentarios threaded, perfiles, follow y favoritos. Publica sobre desarrollo de software, SaaS, seguridad y casos de estudio.

**URL:** [blog.luminaw.co](https://blog.luminaw.co)

## Stack

| Capa | Herramienta | Versión |
|---|---|---|
| Framework | [Next.js](https://nextjs.org) (App Router), TypeScript | 15.x |
| Estilos | [Tailwind CSS](https://tailwindcss.com) | 4.x |
| UI | [React](https://react.dev) | 19.x |
| Base de datos | [Prisma](https://www.prisma.io) + PostgreSQL ([Supabase](https://supabase.com)) | 6.x |
| Auth | [NextAuth.js](https://next-auth.js.org) (GitHub + Google, sin password) | 4.x |
| Storage | Supabase Storage (covers, avatares) | — |
| Email transaccional | [Brevo](https://www.brevo.com) | — |
| Deploy | [Vercel](https://vercel.com) | — |

## Requisitos

- Node.js 20+
- npm
- Una base de datos PostgreSQL (Supabase) para `DATABASE_URL`

## Primeros pasos

```bash
cp .env.local.example .env.local   # completar con las credenciales reales
npm install
npx prisma generate
npm run dev
```

Abre `localhost:3000`. Sin `DATABASE_URL` apuntando a una base real, las
páginas que consultan Prisma (`/`, `/posts/[slug]`, `/profile/[username]`)
van a tirar error; `/auth/signin` sí funciona sin DB.

## Variables de entorno

Ver `.env.local.example` para la lista completa con instrucciones de dónde
sacar cada valor, agrupadas por servicio (base de datos, auth, storage,
email). Resumen rápido:

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Conexión pooled a Postgres (Supabase, puerto 6543) — la usa la app |
| `DIRECT_URL` | Conexión directa (puerto 5432) — la usan las migraciones, no la app |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | Firma de sesión de NextAuth |
| `GITHUB_ID`, `GITHUB_SECRET` | OAuth app de GitHub |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth app de Google |
| `ADMIN_EMAIL` | Único email con acceso a `/admin/compose` |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET` | Storage de imágenes |
| `BREVO_API_KEY` | Envío de notificaciones (reply, follow, favorite) |
| `BREVO_SENDER_NAME`, `BREVO_SENDER_EMAIL` | Remitente de Brevo |
| `BREVO_NEWSLETTER_LIST_ID` | Lista de contactos para newsletter |
| `MODERATION_BLOCKED_TERMS`, `MODERATION_MAX_LINKS` | Reglas automáticas de moderación |
| `NEXT_PUBLIC_VERCEL_ANALYTICS` | Activa Vercel Web Analytics |

Para las OAuth apps: la callback URL en GitHub/Google es
`{NEXTAUTH_URL}/api/auth/callback/github` y `/google` respectivamente (NextAuth
la expone automático, no hace falta crear una página aparte).

**Si conectás Supabase vía el marketplace nativo de Vercel**, esa integración
arma sus propias variables (`POSTGRES_URL`, `POSTGRES_PRISMA_URL`, etc.), no
`DATABASE_URL`/`DIRECT_URL`. Hay que agregar esas dos a mano en Vercel con los
mismos valores (la pooled en `DATABASE_URL`, la directa en `DIRECT_URL`).

## Scripts

| Comando | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:3000` |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm test` | Tests unitarios con Vitest |
| `npm run test:watch` | Tests en modo watch |
| `npx prisma generate` | Regenera el cliente de Prisma tras tocar `schema.prisma` |
| `npx prisma migrate dev --name <descripcion>` | Crea y aplica una migración en dev |
| `npx prisma migrate deploy` | Aplica migraciones existentes sin crear una nueva (CI/prod) |
| `npm run db:seed` | Restaura los tres posts históricos y su autor mediante upsert |

Vercel no usa `npm run build` para este proyecto: usa `vercel-build`. En
producción (`VERCEL_ENV=production`, el deploy de `main`) corre
`prisma migrate deploy` y después `next build`, así que aplica las migraciones
pendientes solo; en los previews solo compila, sin tocar ninguna base. No hace
falta correr nada a mano en Vercel.

## Estructura

```
src/
├── app/              # Rutas (App Router): páginas + API routes
├── components/       # UI, moderación, invitaciones, Markdown y newsletter
├── lib/              # auth, db, rate limiting, moderación, Brevo y utils
├── styles/           # globals.css (tokens de diseño en @theme)
└── types/            # tipos compartidos

prisma/
├── schema.prisma     # User (con username), Post, Comment, Favorite, Follow, Notification,
│                     # Invitation, Account, Session
└── migrations/       # historial de migraciones (no se editan a mano)

public/
├── brand/            # Logo y favicon
├── icons/ui/         # SVG de redes sociales
└── images/           # Imágenes de posts y perfil (contenido histórico del sitio en Astro)
```

## Base de datos

Schema completo en [`prisma/schema.prisma`](prisma/schema.prisma). Modelos:
`User` (con `username` único, sin password), `Post`, `Comment` (threaded vía
`parentId`), `Favorite`, `Follow`, `Notification`, `Invitation`, más
`Account`/`Session`/`VerificationToken` para NextAuth. Detalle de cada uno en
[`CLAUDE.md`](CLAUDE.md#base-de-datos) y en el propio `DESIGN.md` para lo
visual.

## API routes

| Ruta | Métodos | Qué hace |
|---|---|---|
| `/api/auth/[...nextauth]` | GET, POST | NextAuth (OAuth callbacks, sesión) |
| `/api/posts` | GET, POST | Lista posts publicados (paginado) / crea un post |
| `/api/posts/[id]` | GET, PATCH | Detalle de un post / edita (solo el autor) |
| `/api/comments` | POST | Crea un comentario (raíz o reply), notifica por email |
| `/api/favorites` | POST, DELETE | Marca/desmarca favorito, notifica al autor |
| `/api/follow/[userId]` | POST, DELETE | Sigue/deja de seguir, notifica al usuario seguido |
| `/api/admin/comments` | GET, PATCH | Cola y decisiones de moderación (admin) |
| `/api/admin/invitations` | GET, POST | Lista y crea invitaciones (admin) |
| `/api/newsletter` | POST | Suscribe un email a Brevo |
| `/feed.xml` | GET | Feed RSS de publicaciones |
| `/sitemap.xml` | GET | Sitemap dinámico |

Todas las mutaciones de contenido requieren sesión activa; las rutas de administración requieren además `ADMIN_EMAIL`. Los comentarios pasan por moderación automática y los endpoints de escritura aplican rate limiting persistente en Prisma.

## Auth

NextAuth sin password: GitHub o Google, sobre una cuenta que ya existe. El alta es por
invitación — Valentina crea una fila en `Invitation`, la persona entra a
`/auth/invite/[token]`, elige `username` y nombre, y desde ahí ya queda logueada; un
login posterior por GitHub/Google con el mismo email se vincula a esa cuenta. Solo el
email en `ADMIN_EMAIL` puede acceder a `/admin/compose`.

## Guía de desarrollo

- Usa el alias `@/` para imports (`@/lib/db`, `@/components/Navbar`), no rutas
  relativas.
- El cuerpo de los posts acepta Markdown sanitizado con GFM. Los tres posts históricos se cargan en la base de datos con `npm run db:seed` usando `SEED_AUTHOR_EMAIL` o `ADMIN_EMAIL`. Componentes que necesitan `useSession` u otro hook de cliente van con
  `'use client'` arriba (`Navbar`, `AuthorCard`, `ComposeForm`,
  `CommentThread`, `InviteForm`); el resto son server components que
  consultan Prisma directo.
- Los tokens de diseño (colores, tipografías) viven en `src/styles/globals.css`
  dentro de `@theme`, no en `tailwind.config.ts`. Ver `DESIGN.md`.
- Antes de un PR: `npm run build` y `npm run lint` tienen que pasar limpio.
  Reglas completas del flujo de ramas y commits en [`CLAUDE.md`](CLAUDE.md).

## Despliegue

Pensado para [Vercel](https://vercel.com), con la base de datos en
[Supabase](https://supabase.com) (Postgres + Storage para imágenes) y correo
transaccional vía [Brevo](https://www.brevo.com). `main` es la rama de
producción: cada push ahí dispara un deploy. Detalle del flujo `dev → stg →
main` en [`CLAUDE.md`](CLAUDE.md#git).

## Contribuir

Todo cambio de código pasa por PR contra `dev` (nunca push directo a `dev`,
`stg` ni `main`). El PR a `dev` se mergea solo cuando los checks requeridos
pasan (`automerge-dev.yml`); `stg -> main` se mergea a mano. Convención de
ramas, commits y el checklist de PR están en [`CLAUDE.md`](CLAUDE.md#git).

## Troubleshooting

| Problema | Causa probable |
|---|---|
| `npm run dev` levanta pero `/` tira 500 | No hay `DATABASE_URL` válida en `.env.local`, o la DB no es alcanzable |
| En Vercel, "Application error" al abrir el sitio | Faltan `DATABASE_URL`/`DIRECT_URL` con esos nombres exactos en las env vars del proyecto (la integración nativa de Supabase usa otros nombres, ver más arriba), o no corrieron las migraciones — revisar el log del deploy |
| `OAuthAccountNotLinked` al loguear | No debería pasar: los providers tienen `allowDangerousEmailAccountLinking`. Si aparece, revisar que el email del OAuth coincida exactamente con el de la `Invitation` |
| Cambié `schema.prisma` y no se refleja | Falta correr `npx prisma generate` (cliente) y `npx prisma migrate dev` (base de datos) |
| `/admin/compose` redirige a `/` | El email logueado no coincide con `ADMIN_EMAIL` |

## Licencia

Privado — todos los derechos reservados por Lúmina W.

## Contacto

[luminaw.co](https://luminaw.co) · [@luminaw.co](https://instagram.com/luminaw.co) en Instagram

Última revisión: 2026-09-23 (agents v4.3.0)
