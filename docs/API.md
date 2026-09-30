# API de Blog W

Referencia de las rutas de `src/app/api/*/route.ts` y de las server actions.
Si agregas o cambias una ruta, actualiza este archivo (lo pide `CLAUDE.md`).

## Convenciones

- **Base:** `https://blog.luminaw.co` (en local, `http://localhost:3000`).
- **Formato:** JSON en el cuerpo y en la respuesta, salvo `POST /api/upload`
  (multipart) y `GET /feed.xml` (XML).
- **Sesión:** cookie de NextAuth (JWT). Las rutas marcadas *sesión* responden
  `401 {"error":"Inicia sesión para continuar."}` sin ella. Una cuenta suspendida
  o con una sesión revocada cuenta como sin sesión.
- **Errores:** `{"error": "<mensaje en español>"}` con el código HTTP que
  corresponda (400 datos no válidos, 401 sin sesión, 403 sin permiso, 404 no
  existe, 413 archivo muy pesado, 415 tipo no permitido, 429 límite de
  frecuencia, 502/503 servicio externo).
- **Límite de frecuencia:** al pasarse responde `429` con la cabecera
  `Retry-After` (segundos) y `{"error":"Demasiados intentos. Vuelve a intentarlo
  en N minutos."}`. La tabla completa está en el [README](../README.md#límites-de-frecuencia).
- **Permisos** se leen de la base en cada request (`getCurrentUser()`), no del
  token. La admin es la cuenta con el correo de `ADMIN_EMAIL`.

## Posts

### `GET /api/posts`

Posts publicados, del más reciente al más antiguo, 12 por página. Público.

| Query | Descripción |
|---|---|
| `page` | Número de página (entero >= 1; un valor no válido cae a 1, uno mayor que la última devuelve la última) |

**200** `PostSummary[]`: `id`, `slug`, `title`, `excerpt`, `category`,
`categoryName`, `tags`, `cover`, `date` (ISO), `readMinutes`, `likes`,
`comments` (solo publicados), `featured` y `author` (`id`, `username`, `name`,
`avatar`, `headline`, `initials`). Cabecera `X-Total-Count`: total de posts
publicados.

### `POST /api/posts`

*Sesión.* Crea un post. Límite: 20 por hora por cuenta (compartido con `PATCH`).

```json
{
  "action": "draft | submit | publish",
  "title": "3 a 160 caracteres",
  "description": "10 a 300 caracteres",
  "body": "Markdown, hasta 100 000 caracteres",
  "category": "ia | producto | diseno | desarrollo | seguridad",
  "tags": ["hasta 8", "30 caracteres cada uno"],
  "cover": "https://... o /ruta (opcional)"
}
```

- `draft` guarda sin enviar. `submit` lo envía a revisión (`pending`) y notifica
  a la admin. `publish` solo lo puede usar la admin; para el resto es `400`.
- **201** `{ "id", "slug", "status" }`. El slug sale del título y se congela al
  publicarse.

### `PATCH /api/posts/{id}`

*Sesión, solo el autor.* Mismo cuerpo que `POST`. Editar un post publicado lo
devuelve a revisión (la admin puede seguir publicando directo). **200**
`{ "id", "slug", "status" }`. `403` si no es el autor, `404` si no existe.

### `DELETE /api/posts/{id}`

*Sesión, autor o admin.* Borra el post con sus comentarios, likes y guardados.
**200** `{ "ok": true }`.

## Comentarios

### `POST /api/comments`

*Sesión.* Límite: 10 por hora por cuenta.

```json
{ "postId": "…", "parentId": "… (opcional, para responder)", "body": "hasta 2000 caracteres, Markdown ligero" }
```

- Solo se comenta un post publicado y solo se responde a un comentario
  publicado del mismo post.
- La moderación automática retiene el comentario si tiene un término bloqueado
  (palabra completa) o más de 2 enlaces (`MODERATION_BLOCKED_TERMS`,
  `MODERATION_MAX_LINKS`). Los de la admin nunca se retienen.
- **201** comentario publicado, **202** retenido (`pending: true`). Cuerpo:
  `id`, `body`, `createdAt`, `parentId`, `pending`, `author`, `replies: []`.

### `DELETE /api/comments/{id}`

*Sesión, autor o admin.* Borra el comentario y sus respuestas. **200**
`{ "ok": true }`.

## Reacciones y seguimiento

Todas *sesión*. Son idempotentes: repetir un `POST` responde `200 {"ok":true}`
sin duplicar, y un `DELETE` de algo que no existe también.

| Ruta | Cuerpo | Límite | Respuesta |
|---|---|---|---|
| `POST /api/likes` | `{ "postId" }` | 60 por hora | 201 al crear, 200 si ya existía; 404 si el post no está publicado |
| `DELETE /api/likes` | `{ "postId" }` | — | 200 |
| `POST /api/favorites` | `{ "postId" }` | 30 por hora | ídem. Es el "Guardar". Notifica a la autora dentro del blog y por correo |
| `DELETE /api/favorites` | `{ "postId" }` | — | 200 |
| `POST /api/follow/{userId}` | — | 30 por hora | 201/200; 400 si es la propia cuenta; 404 si no existe |
| `DELETE /api/follow/{userId}` | — | — | 200 |

## Búsqueda

### `GET /api/search`

Público. 120 por minuto por IP.

| Query | Descripción |
|---|---|
| `q` | Texto (máx. 100 caracteres) contra título, descripción, contenido, tags y autor. Vacío devuelve los 6 más recientes |
| `limit` | Máximo de resultados (por defecto 8, tope 20) |

**200** `[{ "slug", "title", "categoryName" }]`.

## Newsletter

### `POST /api/newsletter`

Público. 5 por hora por IP. Cuerpo `{ "email" }`. Agrega el contacto a la lista
`BREVO_NEWSLETTER_LIST_ID`. **200** `{ "ok": true }`; **400** correo no válido;
**503** si la newsletter no está configurada; **502** si Brevo falla.

El envío de posts a la lista lo hace la admin desde `/admin#newsletter` (server
action, ver abajo).

## Imágenes

### `POST /api/upload`

*Sesión.* `multipart/form-data`. Límite: 30 por hora por cuenta.

| Campo | Descripción |
|---|---|
| `kind` | `cover` (portada), `inline` (imagen dentro de un post) o `avatar` (foto de perfil) |
| `file` | La imagen |

- Solo JPG, PNG, WebP y GIF; el tipo se comprueba por los primeros bytes.
- Máximo 4 MB (`cover`, `inline`) o 2 MB (`avatar`).
- JPG, PNG y WebP se corrigen por orientación, se limitan a 1920 px (`cover`),
  1600 px (`inline`) o 512 px (`avatar`) y se guardan como WebP. Los GIF se
  conservan para mantener su animación.
- **201** `{ "url": "https://<proyecto>.supabase.co/storage/v1/object/public/<bucket>/<idUsuario>/<kind>/<uuid>.<ext>", "contentType" }`.
- **400** falta el archivo o `kind` no válido; **413** muy pesada; **415** no es
  una imagen permitida; **503** Storage sin configurar; **502** Storage falló.

La URL devuelta se pone en el campo `cover` de un post, en el `avatar` del perfil
o en el Markdown del cuerpo (`![texto](url)`).

## Autenticación

### `/api/auth/[...nextauth]`

NextAuth v4: `GET/POST /api/auth/session`, `/csrf`, `/providers`, `/signin/*`,
`/callback/{credentials,google,github,linkedin}`, `/signout`. Los proveedores
OAuth solo aparecen si tienen sus variables. Un inicio de sesión rechazado
devuelve el código de error en `?error=` de `/auth/signin`:

| Código | Significa |
|---|---|
| `CredentialsSignin` | Correo o contraseña incorrectos |
| `LOCKED` | 5 fallos seguidos: bloqueada 15 minutos |
| `RATE_LIMITED` | Más de 30 intentos en 15 minutos desde la misma IP |
| `EMAIL_NOT_VERIFIED` | Falta verificar el correo (solo se dice con la contraseña correcta) |
| `SUSPENDED` | Cuenta suspendida (solo con la contraseña correcta, o al entrar por OAuth) |
| `AccessDenied` | El proveedor OAuth no tiene el correo verificado |

## Server actions

No son rutas HTTP públicas: las invoca la UI (`src/app/**/actions.ts`). Se
listan por qué hacen y quién puede.

| Acción | Quién | Qué hace |
|---|---|---|
| `registerAction` | Público | Crea la cuenta (sin verificar, con correo por Brevo; con invitación, ya verificada) |
| `verifyEmailAction` | Público | Activa la cuenta con el token del correo más la contraseña |
| `resendVerificationAction`, `forgotPasswordAction` | Público | Reenvían la verificación / mandan el link de restablecimiento; siempre responden lo mismo |
| `resetPasswordAction` | Token del correo | Cambia la contraseña y **cierra todas las sesiones abiertas** |
| `updateProfileAction` | Sesión | Nombre, usuario, rol, bio, foto y links. La foto solo puede ser una imagen que la cuenta subió por `/api/upload` (`kind=avatar`), la que ya tenía o ninguna; cualquier otra URL se rechaza |
| `sendPasswordCodeAction` | Sesión | Solo cuentas sin contraseña (OAuth): manda al correo de la cuenta un código de 8 caracteres alfanuméricos, válido 10 minutos. 3 por hora |
| `changePasswordAction` | Sesión | Con contraseña: pide la actual, cambia y cierra todas las sesiones, incluida esta. Sin contraseña: pide el código del correo y crea la primera contraseña, sin cerrar sesiones |
| `approvePost`, `rejectPost`, `toggleFeatured` | Admin | Aprobar, devolver con nota y destacar posts |
| `approveComment`, `rejectComment` | Admin | Resolver comentarios retenidos |
| `createInvitationAction`, `revokeInvitation` | Admin | Invitaciones de 7 días (el link se muestra una vez) |
| `suspendUser`, `reactivateUser` | Admin | Suspender (con motivo interno) o reactivar una cuenta; nunca la de `ADMIN_EMAIL` |
| `deleteUser` | Admin | Elimina la cuenta, su contenido y sus archivos de Storage; exige escribir el usuario |
| `sendNewsletterAction` | Admin | `intent=test`: prueba al correo de la admin. `intent=send`: campaña de Brevo a la lista; un post ya enviado pide `resend=on`. Ambos salen con el remitente de la newsletter (`BREVO_NEWSLETTER_SENDER_*`, o el general). 5 por hora |

## Rutas de contenido

| Ruta | Descripción |
|---|---|
| `GET /feed.xml` | RSS con los 30 posts más recientes |
| `GET /sitemap.xml` | Home, categorías, páginas legales, posts y autores |
| `GET /robots.txt` | Bloquea `/api/`, `/admin`, `/me`, `/write`, `/notifications`, `/auth/`, `/search` |
| `GET /?page=N&category=SLUG` | Home paginado y filtrado; 404 si `page` no existe |
| `GET /category/{slug}?page=N&sort=recent\|popular\|long-read` | Categoría paginada y ordenada; 404 si `page` no existe |
