# Blog W

Blog oficial de [Lúmina W](https://luminaw.co), studio de software en Medellín, Colombia. IA, diseño y desarrollo de producto: lo que construimos, lo que rompemos y lo que descubrimos. Con comunidad: cuentas, likes, guardados, comentarios threaded, perfiles y follow. Cualquier cuenta puede escribir posts, que se publican solo cuando la admin los aprueba.

**URL:** [blog.luminaw.co](https://blog.luminaw.co)

## Stack

| Capa | Herramienta | Versión |
|---|---|---|
| Framework | [Next.js](https://nextjs.org) (App Router), TypeScript | 15.x |
| Estilos | CSS del design system (handoff de Claude Design) + [Tailwind CSS](https://tailwindcss.com) sin preflight | 4.x |
| UI | [React](https://react.dev) | 19.x |
| Base de datos | [Prisma](https://www.prisma.io) + PostgreSQL ([Supabase](https://supabase.com)) | 6.x |
| Auth | [NextAuth.js](https://next-auth.js.org): email y contraseña, Google, GitHub, LinkedIn | 4.x |
| Contenido | Markdown (GFM) en la base, renderizado con `react-markdown` y sanitizado | — |
| Email | [Brevo](https://www.brevo.com): verificación, restablecer contraseña, notificaciones, newsletter | — |
| Deploy | [Vercel](https://vercel.com) | — |

## Requisitos

- Node.js 20+
- npm
- Una base de datos PostgreSQL (Supabase) para `DATABASE_URL`

## Primeros pasos

```bash
cp .env.local.example .env.local   # completar con las credenciales reales
npm install
npx prisma migrate dev             # aplica el schema a tu base local
npx prisma db seed                 # migra los 3 posts del sitio anterior (necesita ADMIN_EMAIL)
npm run dev
npm test                           # tests unitarios (vitest)
```

Abre `localhost:3000`. Todas las páginas consultan la base (nav, footer), así
que sin `DATABASE_URL` válida el sitio responde 500.

Sin `BREVO_API_KEY`, en desarrollo los correos no se envían: el link de
verificación o de restablecimiento aparece en la consola del server
(`[brevo:dev]`). En producción, sin la key, el registro falla a propósito.

## Variables de entorno

Ver `.env.local.example` para la lista completa con instrucciones de dónde
sacar cada valor. Resumen:

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Conexión pooled a Postgres (Supabase, puerto 6543), la usa la app |
| `DIRECT_URL` | Conexión directa (puerto 5432), la usan las migraciones y el seed |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | Firma de sesión de NextAuth y URL base de los links en correos |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth de Google |
| `GITHUB_ID`, `GITHUB_SECRET` | OAuth de GitHub |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | OAuth de LinkedIn (ver [LinkedIn](#linkedin)) |
| `ADMIN_EMAIL` | La cuenta admin: aprueba posts y comentarios, genera invitaciones, autora de los posts migrados |
| `BREVO_API_KEY` | Correos transaccionales y newsletter |
| `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | Remitente de los correos (dominio verificado en Brevo) |
| `BREVO_NEWSLETTER_LIST_ID` | Lista de Brevo donde caen las suscripciones a la newsletter |
| `MODERATION_BLOCKED_TERMS`, `MODERATION_MAX_LINKS` | Reglas de la moderación automática de comentarios (por defecto `spam,scam` y 2 enlaces) |
| `NEXT_PUBLIC_VERCEL_ANALYTICS` | `true` carga Vercel Web Analytics |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_STORAGE_BUCKET` | Storage de imágenes (sin uso en la UI todavía) |

Un proveedor OAuth sin sus dos variables simplemente no aparece en el login.
La newsletter sin `BREVO_NEWSLETTER_LIST_ID` responde "todavía no está
disponible".

**Si conectás Supabase vía el marketplace nativo de Vercel**, esa integración
arma sus propias variables (`POSTGRES_URL`, `POSTGRES_PRISMA_URL`, etc.), no
`DATABASE_URL`/`DIRECT_URL`. Hay que agregar esas dos a mano en Vercel con los
mismos valores (la pooled en `DATABASE_URL`, la directa en `DIRECT_URL`).

`DATABASE_URL` va con `?pgbouncer=true`: el pooler de Supabase (puerto 6543)
trabaja en modo transacción y Prisma necesita esa bandera para no fallar con
prepared statements. La conexión directa (`DIRECT_URL`, puerto 5432) no la lleva.

## Auth

Cuatro formas de entrar, todas sobre la misma cuenta si el correo coincide:

- **Email y contraseña** (`/auth/register`, `/auth/signin`). El registro crea
  la cuenta sin verificar y envía un link por Brevo. La cuenta se activa en
  `/auth/verify` con el link más la contraseña: quien abra el link sin conocer
  la contraseña no puede activar una cuenta ajena. Contraseña mínima de 10
  caracteres, hash bcrypt, bloqueo de 15 minutos tras 5 intentos fallidos.
  "Olvidé mi contraseña" en `/auth/forgot` (link de 1 hora).
- **Google, GitHub, LinkedIn.** Solo se aceptan correos que el proveedor tenga
  verificados. Si ya existe una cuenta con ese correo, se vincula
  (`allowDangerousEmailAccountLinking`); si esa cuenta nunca verificó su
  correo, se verifica y se descarta su contraseña, para que nadie pueda
  pre-registrar el correo de otra persona.
- **Invitación.** La admin genera el link en `/admin`. El link solo precarga el
  correo en el registro y lo da por verificado; los posts de una cuenta
  invitada pasan por aprobación como cualquier otra.

Callbacks OAuth: `{NEXTAUTH_URL}/api/auth/callback/google`, `/github` y
`/linkedin`.

### LinkedIn

1. En [LinkedIn Developers](https://www.linkedin.com/developers/apps) crea una
   app ("Create app"). Pide una página de LinkedIn de empresa: usa la de
   Lúmina W.
2. En la pestaña **Products**, agrega **Sign In with LinkedIn using OpenID
   Connect**. Se aprueba al instante y habilita los scopes `openid`,
   `profile` y `email`.
3. En la pestaña **Auth**, en *Authorized redirect URLs for your app*, agrega
   `https://blog.luminaw.co/api/auth/callback/linkedin` (y
   `http://localhost:3000/api/auth/callback/linkedin` para desarrollo).
4. Copia **Client ID** y **Primary Client Secret** a `LINKEDIN_CLIENT_ID` y
   `LINKEDIN_CLIENT_SECRET` (en `.env.local` y en las env vars de Vercel).
5. Redeploy. El botón de LinkedIn aparece solo cuando las dos variables
   existen.

La configuración vive en `src/lib/auth.ts`: usa OpenID Connect
(`wellKnown` de LinkedIn e `idToken`), porque el provider por defecto de
NextAuth v4 llama a la API v2 anterior, que LinkedIn ya no habilita para apps
nuevas.

## Publicación y aprobación

- Cualquier cuenta escribe en `/write` (Markdown con tablas, código, imágenes y
  video embebido; los encabezados `##`/`###` arman la tabla de contenidos).
- "Enviar a revisión" deja el post en `pending` y notifica a la admin dentro del
  blog (campana del nav). La admin aprueba o devuelve con una nota desde
  `/admin`, y el autor recibe la notificación. No hay correos en este flujo.
- Editar un post ya publicado lo saca del aire y lo devuelve a revisión.
- La admin publica sus propios posts directo y elige el post destacado del
  home.
- Estados: `draft`, `pending`, `published`, `rejected`.

### Comentarios

- Requieren cuenta. Máximo 2000 caracteres, Markdown ligero, sin HTML.
- Moderación automática (`src/lib/moderation.ts`): un comentario con un término
  bloqueado (palabra completa) o con más de 2 enlaces queda **retenido**
  (`pending`). Solo lo ven su autora, con la etiqueta "En revisión", y la admin.
  Los comentarios de la admin no se retienen.
- La admin los aprueba o rechaza en `/admin#comentarios`. Al retener, aprobar o
  rechazar hay notificación dentro del blog; al aprobar, además, sale el aviso
  de respuesta (notificación y correo) que se había pospuesto.
- No se puede responder a un comentario retenido.
- Rechazar conserva el registro (`rejected`) pero no lo muestra a nadie.

### Límites de frecuencia

Contadores en la tabla `RateLimit` (`src/lib/rate-limit.ts`), una sentencia SQL
atómica por llamada. Al pasarse, la API responde 429 con `Retry-After` y las
pantallas muestran "Demasiados intentos. Vuelve a intentarlo en N minutos."

| Acción | Límite |
|---|---|
| Registro | 15 por hora por IP, 3 por hora por correo (con invitación no aplica el de correo) |
| Reenviar verificación, olvidé mi contraseña | 10 por hora por IP, 3 por hora por correo |
| Iniciar sesión con contraseña | 30 por 15 minutos por IP (además del bloqueo de 15 minutos por cuenta tras 5 fallos) |
| Cambiar contraseña | 10 por hora por cuenta |
| Newsletter | 5 por hora por IP |
| Búsqueda | 120 por minuto por IP |
| Comentar | 10 por hora por cuenta |
| Like | 60 por hora por cuenta |
| Guardar, seguir | 30 por hora por cuenta |
| Crear o editar posts | 20 por hora por cuenta |

La IP sale de `x-forwarded-for`, que en Vercel pone la plataforma. Si la base
falla, el limitador deja pasar y registra el error.

## Contenido migrado

Los 3 posts del sitio anterior en Astro viven en `prisma/seed/posts/*.md` y
`prisma/seed.mjs` los carga en la base con la autora de `ADMIN_EMAIL` (si esa
cuenta no existe, la crea sin contraseña: entra por OAuth o con "Olvidé mi
contraseña"). El seed solo actúa con la tabla `Post` vacía, así que en la
práctica corre una vez y nunca pisa ediciones. Las URLs viejas (`/welcome`,
`/terracore`, `/forgotten-portal-pentesting-dockerlabs`) redirigen a
`/posts/<slug>`.

Los posts no tienen portada por ahora: se muestra el arte geométrico del
diseño. El campo "Portada" del editor acepta una URL `https://` o una ruta
`/images/...`.

## Scripts

| Comando | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo en `localhost:3000` |
| `npm run build` | Build de producción (no toca la base) |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm test` | Tests unitarios (vitest) |
| `npx prisma generate` | Regenera el cliente de Prisma tras tocar `schema.prisma` |
| `npx prisma migrate dev --name <descripcion>` | Crea y aplica una migración en dev |
| `npx prisma migrate deploy` | Aplica migraciones existentes sin crear una nueva |
| `npx prisma db seed` | Migra los posts de `prisma/seed/posts` si la tabla está vacía |

Los tests del limitador contra Postgres solo corren con
`TEST_DATABASE_URL=postgresql://... npm test` (base con las migraciones
aplicadas); sin esa variable se omiten, y en CI también.

Vercel no usa `npm run build` para este proyecto: usa `vercel-build`. En
producción (`VERCEL_ENV=production`, el deploy de `main`) corre
`prisma migrate deploy`, el seed y después `next build`; en los previews solo
compila, sin tocar ninguna base.

## Estructura

```
src/
├── app/
│   ├── page.tsx                 # home
│   ├── posts/[slug]/            # artículo (TOC, progreso, likes, compartir, comentarios)
│   ├── category/[id]/           # categoría
│   ├── profile/[username]/      # autor
│   ├── search/                  # búsqueda (también ⌘K desde el nav)
│   ├── write/, write/[id]/      # editor
│   ├── me/                      # cuenta: mis posts, guardados, perfil, contraseña
│   ├── notifications/           # notificaciones
│   ├── admin/                   # aprobación, destacado, invitaciones
│   ├── auth/                    # signin, register, verify, forgot, reset, invite
│   ├── feed.xml/                # feed RSS
│   ├── sitemap.ts, robots.ts    # sitemap.xml y robots.txt dinámicos
│   └── api/                     # API routes
├── components/                  # Nav, Footer, PostCard, CoverArt, MarkdownBody, article/*, auth/*
├── lib/                         # auth, session, posts, categories, brevo, tokens, password...
└── styles/globals.css           # tokens y estilos del design system

prisma/
├── schema.prisma
├── migrations/                  # historial (no se editan a mano)
├── seed.mjs                     # migración de los posts de Astro
└── seed/posts/                  # los 3 posts en Markdown

public/
├── brand/                       # logo (logo-mark.png es el del design system), favicon
├── images/                      # imágenes de los posts migrados
└── videos/                      # video del post de TerraCore
```

## API routes

| Ruta | Métodos | Qué hace |
|---|---|---|
| `/api/auth/[...nextauth]` | GET, POST | NextAuth (credenciales, OAuth, sesión) |
| `/api/posts` | GET, POST | Lista posts publicados (paginado) / crea un post |
| `/api/posts/[id]` | PATCH, DELETE | Edita (solo el autor) / borra (autor o admin) |
| `/api/comments` | POST | Crea un comentario o respuesta (201 publicado, 202 retenido) |
| `/api/comments/[id]` | DELETE | Borra un comentario (autor o admin) |
| `/api/likes` | POST, DELETE | Me gusta |
| `/api/favorites` | POST, DELETE | Guardar |
| `/api/follow/[userId]` | POST, DELETE | Seguir |
| `/api/search` | GET | Búsqueda por título, contenido, tags y autor |
| `/api/newsletter` | POST | Suscribe un correo a la lista de Brevo |

Todas las de escritura requieren sesión y tienen límite de frecuencia. Registro,
verificación, perfil y el panel admin usan server actions
(`src/app/**/actions.ts`).

## SEO

- `sitemap.xml` (home, categorías, posts publicados y autores), `robots.txt`
  (bloquea API, cuenta, editor, panel y auth) y `feed.xml`, todos dinámicos.
- Cada post lleva JSON-LD `BlogPosting`; el home, `Blog`. El JSON-LD escapa `<`
  porque incluye texto de usuarios.
- OG y Twitter card: la portada del post, o `public/images/og-default.jpg` (el
  banner de `public/images/banners/banner-blog-w.png` reducido a 1200x675 y
  ~80 KB, porque WhatsApp descarta previews de imágenes pesadas).

## Guía de desarrollo

- Alias `@/` para imports, no rutas relativas.
- El diseño viene del handoff de Claude Design (`blog/index.html` y sus
  archivos). Sus clases (`.nav`, `.post-card`, `.prose`...) están portadas tal
  cual en `globals.css`; las pantallas que no estaban en el diseño usan las
  mismas primitivas. Ver `DESIGN.md`.
- Permisos siempre desde la base (`getCurrentUser()` en `src/lib/session.ts`),
  nunca desde el JWT.
- Antes de un PR: `npm run build` y `npm run lint` tienen que pasar limpio.
  Reglas completas del flujo de ramas y commits en [`CLAUDE.md`](CLAUDE.md).

## Despliegue

[Vercel](https://vercel.com), con la base en [Supabase](https://supabase.com) y
correo vía [Brevo](https://www.brevo.com). `main` es producción: cada push ahí
dispara un deploy. Flujo `dev → stg → main` en [`CLAUDE.md`](CLAUDE.md#git).

## Contribuir

Todo cambio de código pasa por PR contra `dev` (nunca push directo a `dev`,
`stg` ni `main`). El PR a `dev` se mergea solo cuando los checks requeridos
pasan (`automerge-dev.yml`); `stg -> main` se mergea a mano. Convención de
ramas, commits y el checklist de PR están en [`CLAUDE.md`](CLAUDE.md#git).

## Troubleshooting

| Problema | Causa probable |
|---|---|
| `npm run dev` levanta pero todo da 500 | No hay `DATABASE_URL` válida en `.env.local`, o la base no es alcanzable |
| En Vercel, "Application error" al abrir el sitio | Faltan `DATABASE_URL`/`DIRECT_URL` con esos nombres exactos, o no corrieron las migraciones: revisar el log del deploy |
| El registro dice "No pudimos enviar el correo de verificación" | Falta `BREVO_API_KEY` o el remitente no está verificado en Brevo |
| "Tu cuenta de ese proveedor no tiene el correo verificado" | El proveedor OAuth devolvió un correo sin verificar; se rechaza a propósito |
| No aparece el botón de un proveedor | Faltan sus dos variables de entorno |
| "Demasiados intentos" | Se alcanzó un límite de frecuencia (tabla de arriba). Para limpiarlo en desarrollo: `DELETE FROM "RateLimit";` |
| Un comentario no aparece | Quedó retenido por la moderación: está en `/admin#comentarios` |
| `/admin` redirige a `/` | El correo de la sesión no coincide con `ADMIN_EMAIL` |
| Cambié `schema.prisma` y no se refleja | Falta `npx prisma generate` y `npx prisma migrate dev` |

## Licencia

Privado. Todos los derechos reservados por Lúmina W.

## Contacto

[luminaw.co](https://luminaw.co) · contact@luminaw.co · [WhatsApp](https://wa.me/573108283088)

Última revisión: 2026-09-29 (agents v4.3.0)
