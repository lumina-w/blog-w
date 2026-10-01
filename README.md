# Blog W

Blog oficial de [Lúmina W](https://luminaw.co), studio de software en Medellín, Colombia. IA, diseño y desarrollo de producto: lo que construimos, lo que rompemos y lo que descubrimos. Con comunidad: cuentas, likes, guardados, comentarios threaded, perfiles y follow. Cualquier cuenta puede escribir posts, que se publican solo cuando la admin los aprueba. La admin también gestiona usuarios y envía los posts por newsletter.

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
| Imágenes | [Supabase Storage](https://supabase.com/storage): portadas, fotos de perfil e imágenes de los posts | — |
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
node prisma/import-posts.mjs       # importa los posts de content/posts (necesita ADMIN_EMAIL)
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
| `DIRECT_URL` | Conexión directa (puerto 5432), la usan las migraciones |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | Firma de sesión de NextAuth y URL base de los links en correos |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth de Google |
| `GITHUB_ID`, `GITHUB_SECRET` | OAuth de GitHub |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | OAuth de LinkedIn (ver [LinkedIn](#linkedin)) |
| `ADMIN_EMAIL` | La cuenta admin: aprueba posts y comentarios, genera invitaciones, autora de los posts migrados |
| `BREVO_API_KEY` | Correos transaccionales y newsletter |
| `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | Remitente de los correos del servicio: verificación, restablecer contraseña y avisos (dominio verificado en Brevo) |
| `BREVO_NEWSLETTER_SENDER_EMAIL`, `BREVO_NEWSLETTER_SENDER_NAME` | Opcional: remitente propio de la newsletter (la prueba y la campaña). Cada uno cae al remitente general si no se define |
| `BREVO_NEWSLETTER_LIST_ID`, `BREVO_NEWSLETTER_LIST_ID_EN` | Listas de Brevo por idioma (español e inglés): donde caen las suscripciones desde cada versión del sitio y a las que se envía la newsletter de un post según su idioma |
| `ANTHROPIC_API_KEY`, `TRANSLATION_MODEL` | Traducción automática de posts (español e inglés) con la API de Anthropic. Sin la clave se omite. El modelo es opcional (por defecto `claude-sonnet-5-5`) |
| `MODERATION_BLOCKED_TERMS`, `MODERATION_MAX_LINKS` | Reglas de la moderación automática de comentarios (por defecto `spam,scam,estafa`, que cubre inglés y español, y 2 enlaces) |
| `NEXT_PUBLIC_VERCEL_ANALYTICS` | `true` carga Vercel Web Analytics (sin cookies) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Id de medición de Google Analytics 4 (`G-...`). Solo se carga si la persona acepta las cookies; sin el id no hay GA4 ni aviso. Usa la misma propiedad que luminaw.co. Ver [Analítica](#analítica) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` | Storage de imágenes (ver [Imágenes](#imágenes)). Sin ellas la subida responde "no disponible" y el editor sigue aceptando URLs |

Un proveedor OAuth sin sus dos variables simplemente no aparece en el login.
La newsletter de un idioma sin su lista (`BREVO_NEWSLETTER_LIST_ID` en español, `BREVO_NEWSLETTER_LIST_ID_EN` en inglés) responde "todavía no está
disponible", y en `/admin` el panel de envío avisa que falta configurarla.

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

**Sesiones.** Son JWT, pero cada token guarda la versión de sesión de la cuenta
(`User.sessionVersion`, claim `sv`). Cambiar la contraseña desde `/me` o
restablecerla con el link del correo sube esa versión: todas las sesiones
abiertas dejan de valer y la persona vuelve a iniciar sesión. Crear una
contraseña por primera vez (cuentas que entran por OAuth) no cierra sesiones:
esa acción exige un código alfanumérico que llega al correo de la cuenta (`setpw`
en `VerificationToken`, hasheado y de 10 minutos). Al entrar con GitHub, su URL
se copia a los links del perfil si estaba vacía; LinkedIn (OIDC) no entrega la
URL del perfil, así que ese link se escribe a mano.

**Cuentas suspendidas.** La admin las suspende desde `/admin/users`. Una cuenta
suspendida no puede iniciar sesión (con contraseña ni con OAuth), sus sesiones
abiertas dejan de valer y la API la trata como sin sesión. Su contenido se
queda publicado.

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
  video embebido; los encabezados `##`/`###` arman la tabla de contenidos). El
  editor sube la portada y las imágenes del cuerpo directo a Storage.
- "Enviar a revisión" deja el post en `pending` y notifica a la admin dentro del
  blog (campana del nav). La admin aprueba o devuelve con una nota desde
  `/admin`, y el autor recibe la notificación. No hay correos en este flujo.
- Editar un post ya publicado lo saca del aire y lo devuelve a revisión.
- La admin publica sus propios posts directo y elige el post destacado del
  home.
- Estados: `draft`, `pending`, `published`, `rejected`.

### Imágenes

Portadas, fotos de perfil e imágenes dentro de los posts se suben a **Supabase
Storage** desde el editor (`/write`) y desde `/me`, a través de `POST
/api/upload` (`src/app/api/upload/route.ts`). La subida se hace desde el server
con la **service role key**, que nunca llega al navegador.

Configuración, una vez:

1. En Supabase: **Storage > New bucket**, nombre `blog-lumina` (o el de
   `SUPABASE_STORAGE_BUCKET`), marcado como **Public bucket** (las URLs se
   sirven sin firma).
2. En Vercel: `SUPABASE_URL` (la Project URL) y `SUPABASE_SERVICE_ROLE_KEY`.
   Ambas salen de Supabase > Project Settings > API / API Keys: la key es la
   `service_role` (pestaña *Legacy API keys*) o una *secret key* (`sb_secret_…`).
   Es un secreto de server: no la pongas en una variable `NEXT_PUBLIC_*`.

Reglas de la subida:

- Solo JPG, PNG, WebP y GIF. El tipo se verifica por los primeros bytes del
  archivo (`src/lib/image-type.ts`), no por la extensión ni el `Content-Type`:
  un SVG o un HTML con extensión de imagen se rechaza (415).
- Máximo 4 MB para portadas e imágenes del cuerpo y 2 MB para fotos de perfil.
  Vercel corta las requests de más de 4,5 MB, por eso el tope.
- JPG, PNG y WebP se corrigen según su orientación, se redimensionan sin
  agrandarse y se guardan como WebP. Las portadas llegan hasta 1920 px, las
  imágenes del cuerpo hasta 1600 px y los avatares hasta 512 px. Los GIF se
  conservan para mantener sus animaciones.
- 30 subidas por hora por cuenta. Los archivos quedan en
  `<idDelUsuario>/<cover|avatar|inline>/<uuid>.<ext>`; al eliminar una cuenta se
  borran todos.
- Se recomienda que la portada pese menos de 300 KB: también es la imagen de
  vista previa al compartir (WhatsApp descarta las pesadas). No se comprime nada
  en el server.

### Usuarios

`/admin/users` (solo la admin): lista de cuentas con búsqueda por nombre,
usuario o correo, 20 por página. Por cuenta muestra correo, verificación,
cantidad de posts y comentarios, y permite:

- **Suspender**, con un motivo opcional que solo ve la admin, y **reactivar**.
- **Eliminar**: borra la cuenta y todo lo suyo (posts, comentarios, likes,
  guardados, seguidores, notificaciones e imágenes). Exige escribir el usuario
  para confirmar y no se puede deshacer.

La cuenta de `ADMIN_EMAIL` no se puede suspender ni eliminar desde ahí.

### Newsletter

Cualquiera se suscribe con el formulario del sitio (queda en la lista
`BREVO_NEWSLETTER_LIST_ID`). La admin envía un post desde `/admin#newsletter`:

1. Elige un post publicado y, si quiere, escribe una nota de apertura.
2. **Enviarme una prueba** manda el correo solo a su cuenta.
3. **Enviar a la lista** pide una confirmación y crea la campaña en Brevo
   (asunto = título del post, con portada, resumen y botón de lectura) y la
   envía en el momento. El post queda marcado con la fecha y el id de la
   campaña; para reenviarlo hay que marcar "Enviar de nuevo".

Cada correo lleva el enlace de baja de Brevo (`{{ unsubscribe }}`), que exige la
plataforma. 5 envíos o pruebas por hora por la admin.

El remitente de la newsletter puede ser distinto al del resto de los correos:
define `BREVO_NEWSLETTER_SENDER_EMAIL` (por ejemplo `newsletter@luminaw.co`) y,
si quieres, `BREVO_NEWSLETTER_SENDER_NAME`. La prueba usa ese mismo remitente,
así que sirve para comprobar que Brevo lo acepta. El panel muestra desde qué
dirección sale.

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
| Subir imágenes | 30 por hora por cuenta |
| Newsletter (pruebas y envíos de la admin) | 5 por hora |
| Newsletter | 5 por hora por IP |
| Búsqueda | 120 por minuto por IP |
| Comentar | 10 por hora por cuenta |
| Like | 60 por hora por cuenta |
| Guardar, seguir | 30 por hora por cuenta |
| Crear o editar posts | 20 por hora por cuenta |

La IP sale de `x-forwarded-for`, que en Vercel pone la plataforma. Si la base
falla, el limitador deja pasar y registra el error.

## Contenido en archivos

Los posts pueden vivir como Markdown en `content/posts/<idioma>/*.md` (un
archivo por idioma, formato en `docs/CONTENT.md`). `prisma/import-posts.mjs` los
sincroniza con la base en el deploy de producción con la autora de `ADMIN_EMAIL`
(si esa cuenta no existe, la crea sin contraseña: entra por OAuth o con "Olvidé
mi contraseña"). El archivo manda: una edición hecha en el blog sobre un post
importado se sobrescribe en el siguiente deploy. Los 3 posts del sitio anterior
en Astro viven ahí y sus URLs viejas (`/welcome`, `/terracore`,
`/forgotten-portal-pentesting-dockerlabs`) redirigen a la versión en español.

## Idiomas

El blog va en español (rutas sin prefijo) y en inglés (`/en/...`), con las rutas
traducidas y un post por idioma enlazado a su traducción. Cómo funciona el
enrutado, los textos, el SEO y la traducción automática está en `docs/I18N.md`.

## Analítica

- **Vercel Web Analytics** (`NEXT_PUBLIC_VERCEL_ANALYTICS=true`): visitas básicas, sin cookies ni consentimiento.
- **Google Analytics 4** (`NEXT_PUBLIC_GA_MEASUREMENT_ID`): solo después de que la persona acepta el aviso de cookies
  (`CookieConsent`, decisión en `localStorage` con la clave `blog_cookies`; el enlace "Cookies" del footer la reabre).
  Mismo patrón que las landings. `src/lib/analytics.ts` carga `gtag.js`, y `CookieConsent` manda un `page_view` por
  ruta con el parámetro `content_language` (`es` o `en`).
- **Eventos:** `product_cta_click` (botones de `/productos`), `product_link_click` (footer), `newsletter_signup` y
  `language_switch`.
- **Atribución hacia los productos:** los enlaces a luminaw.co, TerraCore y OKroot llevan `utm_source=blog`,
  `utm_medium=referral`, `utm_campaign` (`blog_products`, `blog_footer`, `blog_nav`) y `utm_content` (el producto). Así
  las landings saben que la visita viene del blog, con o sin GA4 en el blog.
- **Entre dominios:** `linker.domains` cubre luminaw.co, terracoreapp.co y okroot.co. Esos sitios deben aceptar el
  parámetro `_gl` (misma propiedad y `linker` configurado) para unir la sesión. blog.luminaw.co y luminaw.co ya
  comparten la cookie `_ga` por ser el mismo dominio.

## Legal

`/privacy` (política de privacidad, bajo la Ley 1581 de 2012 de Colombia) y
`/terms` (términos y condiciones). Se enlazan desde el footer, el registro y
los botones de OAuth. El texto vive en `src/i18n/messages/{es,en}/legal.ts` (lo
muestran `src/app/privacy/page.tsx` y `src/app/terms/page.tsx`); la fecha de
"última actualización" (`updated`) hay que cambiarla en los dos idiomas cuando el
texto cambie.

## Paginación

El home y las categorías muestran 12 posts por página con links Anterior /
Siguiente (`?page=N`, sin JavaScript). En el home el filtro por categoría es
`?category=ai` y en las categorías el orden es `?sort=popular|long-read`
(`recent` por defecto); la paginación conserva ambos. El destacado encabeza
solo la primera página. Una página fuera de rango responde 404. `GET
/api/posts?page=N` usa la misma paginación y devuelve el total en la cabecera
`X-Total-Count`.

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
| `node prisma/import-posts.mjs` | Sincroniza `content/posts` con la base (necesita `DATABASE_URL` y `ADMIN_EMAIL`) |

Los tests del limitador contra Postgres solo corren con
`TEST_DATABASE_URL=postgresql://... npm test` (base con las migraciones
aplicadas); sin esa variable se omiten, y en CI también.

Vercel no usa `npm run build` para este proyecto: usa `vercel-build`. En
producción (`VERCEL_ENV=production`, el deploy de `main`) corre
`prisma migrate deploy`, el importador de posts y después `next build`; en los previews solo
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
│   ├── admin/, admin/users/     # aprobación, destacado, newsletter, invitaciones, usuarios
│   ├── auth/                    # signin, register, verify, forgot, reset, invite
│   ├── privacy/, terms/         # páginas legales
│   ├── feed.xml/                # feed RSS
│   ├── sitemap.ts, robots.ts    # sitemap.xml y robots.txt dinámicos
│   └── api/                     # API routes
├── i18n/                        # idiomas: rutas, middleware helpers, textos es/en
├── components/                  # Nav, Footer, PostCard, CoverArt, MarkdownBody, article/*, auth/*
├── lib/                         # auth, session, posts, categories, brevo, tokens, password...
└── styles/globals.css           # tokens y estilos del design system

prisma/
├── schema.prisma
├── migrations/                  # historial (no se editan a mano)
├── import-posts.mjs             # sincroniza content/posts con la base (deploy de producción)
└── post-file.mjs                # parseo y validación de esos archivos

content/posts/{es,en}/           # posts en Markdown, uno por idioma

public/
├── brand/                       # logo (logo-mark.png es el del design system), favicon
├── images/                      # imágenes de los posts migrados
└── videos/                      # video del post de TerraCore
```

## API routes

| Ruta | Métodos | Qué hace |
|---|---|---|
| `/api/auth/[...nextauth]` | GET, POST | NextAuth (credenciales, OAuth, sesión) |
| `/api/posts` | GET, POST | Lista posts publicados (12 por página, `?page=`) / crea un post |
| `/api/posts/[id]` | PATCH, DELETE | Edita (solo el autor) / borra (autor o admin) |
| `/api/comments` | POST | Crea un comentario o respuesta (201 publicado, 202 retenido) |
| `/api/comments/[id]` | DELETE | Borra un comentario (autor o admin) |
| `/api/likes` | POST, DELETE | Me gusta |
| `/api/favorites` | POST, DELETE | Guardar |
| `/api/follow/[userId]` | POST, DELETE | Seguir |
| `/api/search` | GET | Búsqueda por título, contenido, tags y autor |
| `/api/newsletter` | POST | Suscribe un correo a la lista de Brevo |
| `/api/upload` | POST | Sube una imagen a Storage (multipart) y devuelve su URL pública |

Todas las de escritura requieren sesión y tienen límite de frecuencia. Registro,
verificación, perfil y el panel admin (aprobaciones, usuarios, newsletter) usan
server actions (`src/app/**/actions.ts`). El detalle de cada ruta, con cuerpos y
respuestas, está en [`docs/API.md`](docs/API.md).

## SEO

- `sitemap.xml` (home, categorías, páginas legales, posts publicados y autores), `robots.txt`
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
- Antes de un PR: `npm run build`, `npm run lint` y `npm test` tienen que pasar limpio.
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
| "La subida de imágenes no está disponible todavía" | Faltan `SUPABASE_URL` o `SUPABASE_SERVICE_ROLE_KEY` |
| La subida falla con "No pudimos guardar la imagen" | El bucket no existe, no se llama como `SUPABASE_STORAGE_BUCKET` o la key no es la `service_role`; el detalle sale en el log del server |
| La imagen se sube pero no se ve | El bucket no es público |
| "Brevo no aceptó el envío" al mandar la newsletter | API key o lista incorrectas, el remitente de la newsletter (o el general) no está aceptado en Brevo, o la lista no tiene contactos; revisa el log del server |
| Alguien dice que no puede entrar y su cuenta existe | Puede estar suspendida (`/admin/users`); el login lo dice solo si la contraseña es correcta |
| `/admin` redirige a `/` | El correo de la sesión no coincide con `ADMIN_EMAIL` |
| Cambié `schema.prisma` y no se refleja | Falta `npx prisma generate` y `npx prisma migrate dev` |

## Licencia

Privado. Todos los derechos reservados por Lúmina W.

## Contacto

[luminaw.co](https://luminaw.co) · contact@luminaw.co · [WhatsApp](https://wa.me/573108283088)

Última revisión: 2026-09-29 (agents v4.3.0)
