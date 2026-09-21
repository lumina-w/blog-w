# Design System — Blog Lúmina W

Design tokens and component inventory for the blog. Inherited 1:1 from the
previous Astro site's visual identity; the goal of the Next.js migration was
structural, not a redesign.

## Brand Identity

### Colors

| Role | Token | Hex | Usage |
|---|---|---|---|
| Primary | `--color-brand` | `#407bff` | CTAs, links, accents, category chips |
| Dark | `--color-dark` | `#1b1f28` | Navy accents |
| Light | `--color-light` | `#dee9ff` | Borders, hover states, subtle backgrounds |
| Page background | `--color-page` | `#f0f4ff` | `<body>` background |
| Card background | `--color-card` | `#ffffff` | Post cards, forms, navbar, footer |
| Text primary | `--color-text-primary` | `#1a1a2e` | Body text, headings |
| Text muted | `--color-text-muted` | `#4b5563` | Secondary text, timestamps, metadata |
| Accent link | `--accent-link` | `#1e90ff` | Link color, primary buttons |
| Accent hover | `--accent-hover` | `#1a7fe0` | Hover state for links/buttons |

All tokens are defined in `src/styles/globals.css` inside the Tailwind 4
`@theme` block (and a small `:root` block for the two accent colors that
aren't part of `@theme`). There is no `tailwind.config.ts` palette — this file
is the single source of truth for color.

### Typography

- **Headings:** Poppins (500, 600, 700), loaded via `next/font/google` as
  `--font-heading` in `src/app/layout.tsx`.
- **Body:** Raleway (400, 500, 600), loaded the same way as `--font-body`.

No fixed type scale is enforced in code today; headings use Tailwind
utilities per-component (`text-3xl`, `text-4xl`, `text-5xl`, etc.). A
reference scale for consistency going forward:

| Level | Size / line-height | Where |
|---|---|---|
| H1 | `text-4xl`–`text-6xl` (2.25–3.75rem) / tight | Page titles, post titles |
| H2 | `text-2xl`–`text-3xl` | Section headers |
| H3 | `text-lg`–`text-xl` | Card titles, comment author names |
| Body | `text-sm`–`text-base` / relaxed | Paragraphs, descriptions |
| Small | `text-xs` | Timestamps, category labels, muted metadata |

### Spacing

No custom spacing scale — components use Tailwind's default scale directly
(`p-3`, `gap-4`, `px-6`, `py-24`, etc.). Section padding on pages is
consistently `px-4 sm:px-6` horizontal with generous vertical padding
(`pt-16 pb-24` on most top-level pages).

### Border radius & shadows

- Cards: `rounded-2xl`
- Inputs, buttons: `rounded-lg` / `rounded-md`
- Hover elevation on cards: `hover:shadow-lg hover:shadow-brand/10`

## Components

Reusable components live in `src/components/`:

| Component | Type | Purpose |
|---|---|---|
| `Navbar` | Client | Logo, home link, auth state (avatar/name or "Entrar") |
| `Footer` | Server | Brand logo, social links, copyright |
| `PostCard` | Server | Title, description, cover, category chip, author, date |
| `AuthorCard` | Client | Avatar, name, bio, follow/unfollow button |
| `CommentThread` | Client | Recursive nested comments + reply form |
| `ComposeForm` | Client | Post editor: title, description, cover, category, body, save draft/publish |
| `InviteForm` | Client | Accept-invitation form: name + username, via a server action |

Client components (`'use client'`) are the ones that need `useSession`,
local state, or event handlers; everything else is a server component that
queries Prisma directly.

### Shared CSS component classes

Defined in `globals.css` under `@layer components`, reused across the app
instead of repeating Tailwind chains:

- `.btn-primary` — filled accent button
- `.btn-ghost` — outlined accent button
- `.nav-link` — muted uppercase nav link, brand color on hover
- `.link` — inline text link with the hover-shift micro-interaction

## Tailwind Config

Palette and fonts are **not** in `tailwind.config.ts` — see
[`src/styles/globals.css`](src/styles/globals.css). `tailwind.config.ts`
only declares the `content` glob for editor tooling; Tailwind 4 reads the
theme from CSS.

## Accessibility

- Target: WCAG 2.1 AA.
- Text/background contrast: `--color-text-primary` on `--color-page` and
  `--color-card` both exceed 4.5:1.
- `:focus-visible` gets a visible brand-colored outline (defined globally in
  `globals.css`), not just the browser default.
- Semantic HTML: `<header>`, `<nav>`, `<footer>`, `<article>`, `<time>`,
  heading hierarchy per page.
- Images always carry `alt` text (author name, post title, or icon label).

## Visual Hierarchy

- **Posts list (`/`):** hero (eyebrow → H1 → description) → grid of `PostCard`
- **Post page (`/posts/[slug]`):** category → title → date/read time → cover →
  body → `AuthorCard` → `CommentThread`
- **Profile (`/profile/[username]`):** avatar → name → bio → stats
  (posts/followers/following) → post grid

## Brand Voice

Copy is in Spanish, direct and informal ("Sin filtro corporativo" is the
homepage tagline). Follow [luminaw.co](https://luminaw.co) for the broader
Lúmina W brand voice guidelines.
