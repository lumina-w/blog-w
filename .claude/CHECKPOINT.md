# Checkpoint — Blog W

**Last updated:** 2026-09-29
**Branch:** `claude/migrate-next-auth-0l2x22` (PR into `dev`)

## What's Done ✅

- [x] Next.js 15 scaffold (App Router, TypeScript), Prisma + Supabase, Brevo
- [x] New UI from the Claude Design handoff (`blog/index.html`): nav, footer,
      home (hero, featured, filter, feed, archive), article (TOC, progress,
      likes, save, share, threaded comments), category, author profile,
      search overlay (⌘K) and `/search`, newsletter band, 404, RSS
- [x] Accounts: email + password (bcrypt, lockout, Brevo verification and
      password reset), Google, GitHub, LinkedIn (OIDC), invitations that only
      preload the email
- [x] Publishing: anyone writes in Markdown (`/write`), admin approves or
      returns from `/admin`, in-blog notifications both ways, edits to a
      published post go back to review
- [x] Likes and saves (`Favorite`) gated behind login; follow; comments with
      light Markdown; delete own comment (admin can delete any)
- [x] `/me`: my posts with status, saved posts, profile, password
- [x] Admin panel: pending queue, featured post, invitations (link shown once,
      only the hash is stored)
- [x] Posts of the old Astro site (`welcome`, `terracore`,
      `forgotten-portal-pentesting-dockerlabs`) in `prisma/seed/posts`, loaded
      by `prisma/seed.mjs` (runs in the production deploy, only on an empty
      `Post` table); old URLs redirect to `/posts/<slug>`
- [x] Migration `20260929120000_accounts_likes_review` (password, headline,
      `Like`, review fields, tags, notification message/link, category remap,
      invitation tokens hashed)
- [x] Replaces the parallel Codex integration merged into `dev` on 2026-09-27
      (#28 and the historical-posts seed): its code is removed; its migration
      `20260927180000_platform_readiness` stays as history because it already
      reached `main`, and the new migration undoes it (drops comment
      moderation columns and `RateLimit`, deletes the comments that moderation
      had hidden, clears the banner covers its seed set, maps the
      `bienvenida`/`saas` categories to `producto`). Verified on a copy of the
      `main` migration state with that seed's data and on a fresh database
- [x] Docs: README, CLAUDE.md, DESIGN.md, ROADMAP.md, `.env.local.example`,
      LinkedIn setup steps in the README

## Verification

- ✅ `npm run lint`, `npx tsc --noEmit`, `npm run build` (without any DB env)
- ✅ Migrations applied to a real local Postgres; `prisma migrate diff` shows
      the schema in sync; seed run twice (second run is a no-op)
- ✅ Local end-to-end run with Playwright against that Postgres: register,
      unverified login blocked, verify, login, like, save, comment, reply,
      write, submit for review, anonymous cannot see the pending post, admin
      reset password, admin notification, approve, author notification, edit
      of a published post returns to review, invitation link and sign-up,
      lockout after failed logins, ⌘K search, RSS, Astro redirects
- ⏳ Not exercised against real services: Brevo delivery, Google/GitHub/
      LinkedIn OAuth round trips, Fontshare fonts (blocked in the sandbox),
      Supabase, Vercel
- ⏳ No automated test suite (unit or e2e) is committed

## What's Pending ⏳

### Blocking for production (`blog.luminaw.co` on `main`) — Valentina's checklist
- [ ] Vercel env vars, exact names: `DATABASE_URL` (pooled, 6543),
      `DIRECT_URL` (direct, 5432), `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
      (`https://blog.luminaw.co`), `ADMIN_EMAIL`
- [ ] Register the OAuth apps with the callback
      `https://blog.luminaw.co/api/auth/callback/{google,github,linkedin}`;
      LinkedIn steps are in the README. A provider without its two variables
      just doesn't show up
- [ ] Brevo: `BREVO_API_KEY`, verified sender domain (`BREVO_SENDER_EMAIL`,
      `BREVO_SENDER_NAME`) and, for the newsletter, a contact list
      (`BREVO_NEWSLETTER_LIST_ID`). Without the API key, sign-up with password
      fails in production on purpose
- [ ] If the previous seed (`prisma/seed.ts`, removed here) already ran in
      production, the posts exist and the new seed skips them; the author
      account may be named "Lúmina W" / `luminaw`: edit it in `/me`
- [ ] Get into the admin account: the production seed creates it (no
      password, verified) for `ADMIN_EMAIL`, so log in with Google/GitHub/
      LinkedIn using that email or use "Olvidé mi contraseña". Signing up with
      that address will not send anything, because the account already exists
- [ ] Redeploy: `vercel-build` runs the migration and the seed on the
      production deploy
- [ ] Walk the flows once in the real site: sign-up + verification email,
      Google/GitHub/LinkedIn login, write → approve → publish

### Known limitations
- No rate limiting on sign-up, password reset, comments or the newsletter
  (the Codex `RateLimit` table was removed with the rest of that integration)
- Covers and avatars are URLs; there is no upload yet (Supabase Storage ready
  in `src/lib/supabase.ts`, unused)
- Comment moderation is only "delete" (author or admin)
- The migrated posts have no cover image (geometric art is used)
- Fonts come from the Fontshare CDN (no self-hosting)
- `package.json#prisma.seed` is deprecated in Prisma 7 (moves to
  `prisma.config.ts` on upgrade)

## Deployment Readiness

- [x] All env vars documented (`.env.local.example`)
- [x] Migrations and seed apply automatically on the production deploy
- [ ] Database backup procedure defined (depends on the Supabase plan chosen)
- [ ] Error monitoring (optional for MVP)
- [ ] Performance baseline (Vercel Analytics)
