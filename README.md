# Lumina Blog

Blog oficial de [Lúmina W](https://luminaw.co) — studio de software en Medellín, Colombia. Blog técnico curado con comunidad: posts, comentarios, perfiles, follow y favoritos.

**URL:** [blog.luminaw.co](https://blog.luminaw.co)

## Stack

| Herramienta | Versión |
|---|---|
| [Next.js](https://nextjs.org) (App Router) | 15.x |
| [Tailwind CSS](https://tailwindcss.com) | 4.x |
| [React](https://react.dev) | 19.x |
| [Prisma](https://www.prisma.io) + PostgreSQL (Supabase) | 6.x |
| [NextAuth.js](https://next-auth.js.org) | 4.x |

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

| Comando | Acción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo en `localhost:3000` |
| `npm run build` | Build de producción |
| `npm run start` | Sirve el build de producción |
| `npx prisma migrate dev` | Aplica el schema a la base de datos |

## Estructura

```
src/
├── app/              # Rutas (App Router): páginas + API routes
├── components/       # Navbar, Footer, PostCard, AuthorCard, CommentThread, ComposeForm, InviteForm
├── lib/              # auth.ts, db.ts, supabase.ts, brevo.ts, utils.ts
├── styles/           # globals.css (tokens de diseño en @theme)
└── types/            # tipos compartidos

prisma/
└── schema.prisma     # User (con username), Post, Comment, Favorite, Follow, Notification,
                       # Invitation, Account, Session

public/
├── brand/            # Logo y favicon
├── icons/ui/         # SVG de redes sociales
└── images/           # Imágenes de posts y perfil (contenido histórico del sitio en Astro)
```

## Auth

NextAuth sin password: GitHub o Google, sobre una cuenta que ya existe. El alta es por
invitación — Valentina crea una fila en `Invitation`, la persona entra a
`/auth/invite/[token]`, elige `username` y nombre, y desde ahí ya queda logueada; un
login posterior por GitHub/Google con el mismo email se vincula a esa cuenta. Solo el
email en `ADMIN_EMAIL` puede acceder a `/admin/compose`.

## Despliegue

Pensado para [Vercel](https://vercel.com), con la base de datos en
[Supabase](https://supabase.com) (Postgres + Storage para imágenes) y correo
transaccional vía [Brevo](https://www.brevo.com).
