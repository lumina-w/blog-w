# Checkpoint — Blog Lúmina W MVP

**Last updated:** 2026-09-23
**Base commit:** `a0a4525` (`dev`, after PR #18 merged)

## What's Done ✅

- [x] Next.js 15 scaffold (App Router, TypeScript)
- [x] Prisma schema (`User` with `username`, `Post`, `Comment`, `Follow`,
      `Favorite`, `Notification`, `Invitation`, plus NextAuth's `Account`/
      `Session`/`VerificationToken`)
- [x] Supabase client for Storage (`src/lib/supabase.ts`) — not wired to a
      real project yet, see Pending
- [x] NextAuth.js: GitHub + Google OAuth, invite-token flow (no password)
- [x] Database migrations generated and applied against a local Postgres
      (`init` + `add_username_invitation`)
- [x] Components: `Navbar`, `Footer`, `PostCard`, `AuthorCard`,
      `CommentThread`, `ComposeForm`, `InviteForm`
- [x] Pages: home, `/posts/[slug]`, `/profile/[username]`, `/admin/compose`,
      `/auth/signin`, `/auth/invite/[token]`
- [x] API routes: `posts`, `posts/[id]`, `comments`, `favorites`,
      `follow/[userId]`, `auth/[...nextauth]`
- [x] Invite flow: `/auth/invite/[token]` (validate token → set name/username
      → server action creates the user, marks the invitation used, mints the
      session cookie directly)
- [x] Tailwind styling, colors and fonts (Poppins/Raleway) carried over 1:1
      from the previous Astro site's `global.css` — see `DESIGN.md`
- [x] `npx tsc --noEmit` passing
- [x] `npm run lint` passing (no errors or warnings)
- [x] `npm run build` passing
- [x] `vercel-build` script: the production deploy (`VERCEL_ENV=production`)
      runs `prisma migrate deploy` then `next build`; previews only build,
      so an unmerged PR never migrates a database. Migrations run against
      `DIRECT_URL` (`schema.prisma` now has a `directUrl`, separate from the
      pooled `DATABASE_URL` the app uses at runtime)
- [x] Shared git flow of the eight Lúmina W repos: CI `Lint & build` on every
      PR, commitlint on commits and PR titles, `dev -> stg -> main` base check,
      auto-merge into `dev` once required checks pass, daily `dev -> stg`
      promotion and merged-branch cleanup (see `CLAUDE.md` § Git)
- [x] README's "Última revisión" line now notes the shared agents workflows
      version (`agents v4.3.0`) alongside the date, so future version bumps
      of the shared workflows have a place to be reflected
- [x] Vitest unit tests for utilities and comment moderation
- [x] Persistent Prisma rate limiting for write endpoints
- [x] Automatic comment moderation with an admin review queue
- [x] Admin invitation generation UI and API
- [x] Sanitized Markdown/GFM rendering for posts
- [x] RSS feed, sitemap, search, category filters, reading progress and Vercel Analytics
- [x] Brevo newsletter subscription endpoint and footer form

## What's Pending ⏳

### Blocking for production (`blog.luminaw.co` on `main`) — Valentina's checklist
- [ ] In Vercel project settings, add `DATABASE_URL` (pooled, port 6543) and
      `DIRECT_URL` (direct, port 5432) with those **exact names**. If you
      connected Supabase via Vercel's native marketplace integration, it
      creates its own variables (`POSTGRES_URL`, `POSTGRES_PRISMA_URL`,
      etc.) — copy those same connection strings into `DATABASE_URL` /
      `DIRECT_URL`, Prisma doesn't read the other names.
- [ ] Add the rest of the env vars from `.env.local.example`: `NEXTAUTH_SECRET`
      (`openssl rand -base64 32`), `NEXTAUTH_URL` (`https://blog.luminaw.co`
      in production), `GITHUB_ID`/`GITHUB_SECRET`, `GOOGLE_CLIENT_ID`/
      `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL`, `SUPABASE_URL`/
      `SUPABASE_ANON_KEY`/`SUPABASE_STORAGE_BUCKET`, `BREVO_API_KEY`
- [ ] Register the OAuth apps (GitHub, Google) with the production callback
      URLs (`{NEXTAUTH_URL}/api/auth/callback/github` and `/google`)
- [ ] Verify a sender domain in Brevo so the notification emails actually
      send
- [ ] Redeploy once the env vars are set — `vercel-build` takes care of the
      migrations on the production deploy, nothing to run by hand. Until then
      the production deploy fails at `prisma migrate deploy` (no `DIRECT_URL`).
      Previews no longer need these vars to build
- [ ] Insert a real `Invitation` row from `/admin/invitations` and walk the
      invite-accept flow once in a browser
- [ ] Re-enter the 3 posts that existed as Markdown on the Astro site
      (`welcome`, `terracore`, `forgotten-portal-pentesting-dockerlabs`) via
      `/admin/compose`

### Known limitations
- No password reset (MVP: invite-only + OAuth, no password exists at all)
- No email verification step beyond the invite token itself
- Comment moderation: none (auto-publish)
- Post body now renders sanitized Markdown/GFM; raw HTML is not trusted
- The invite-acceptance form (`InviteForm` → server action) was verified by
  type-check and by seeding data directly in Postgres, but not through an
  actual browser submission — no Playwright in this project yet

## Testing Status

- ✅ Build: passing
- ✅ Type check (`tsc --noEmit`): passing
- ✅ Lint: passing
- ✅ Local DB migrations: passing, applied against a real Postgres instance
- ✅ Manual smoke test against seeded data: home, `/profile/[username]`,
     `/auth/invite/[token]` (valid, expired, nonexistent)
- ⏳ No automated test suite (unit or e2e) exists yet — not part of this MVP

## Next Steps

`main` is already deployed on Vercel (`blog-w-olive.vercel.app` /
`blog.luminaw.co`), but it 500s on every page that touches the database —
see "Blocking for production" above for the exact checklist to fix that.
Once those env vars are in and the deploy is green, redo the manual smoke
test (home, a post, a profile, the invite flow) against the real site.

## Deployment Readiness

- [x] All env vars documented (`.env.local.example`)
- [x] Migrations apply automatically on the production deploy (`vercel-build`)
- [ ] Database backup procedure defined (depends on the Supabase plan chosen)
- [ ] Error monitoring (optional for MVP)
- [ ] Performance baseline (Vercel Analytics)
