# Checkpoint — Blog Lúmina W MVP

**Last updated:** 2026-09-21
**Base commit:** `06fe09b` (`dev`, after PR #6 and PR #7 merged)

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

## What's Pending ⏳

### Blocking for MVP deploy
- [ ] Supabase project creation + config (live `DATABASE_URL`)
- [ ] OAuth apps live (GitHub + Google), with production callback URLs
- [ ] Brevo API key + verified sender domain
- [ ] Vercel project + env vars
- [ ] Invite generation UI/endpoint for Valentina (Phase 2 per the roadmap —
      right now `Invitation` rows are inserted by hand)
- [ ] Manual re-import of the 3 posts that existed as Markdown on the Astro
      site (`welcome`, `terracore`, `forgotten-portal-pentesting-dockerlabs`)

### Known limitations
- No password reset (MVP: invite-only + OAuth, no password exists at all)
- No email verification step beyond the invite token itself
- Comment moderation: none (auto-publish)
- No rate limiting on API routes
- No analytics
- Post body renders as plain text (no Markdown/HTML parser yet)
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

## Next Steps (ordered)

1. Create the Supabase project, copy `DATABASE_URL`, run
   `npx prisma migrate deploy` against it
2. Register OAuth apps (GitHub, Google) with production + preview callback
   URLs
3. Deploy to Vercel, wire up env vars
4. Insert a real `Invitation` row, walk the full accept-invite flow in a
   browser
5. Re-enter the 3 existing posts via `/admin/compose`
6. Set up Brevo sender/domain, confirm the three notification emails
   (reply, follow, favorite) actually deliver
7. Production deploy on `main`

## Deployment Readiness

- [x] All env vars documented (`.env.local.example`)
- [ ] Database backup procedure defined (depends on the Supabase plan chosen)
- [ ] Error monitoring (optional for MVP)
- [ ] Performance baseline (Vercel Analytics)
