# Checkpoint — Blog W

**Last updated:** 2026-09-29
**Branch:** `claude/migrate-next-auth-0l2x22` (follow-up PR into `dev`; #33 is merged)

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
- [x] Replaced the parallel Codex integration merged into `dev` on 2026-09-27
      (#28 and the historical-posts seed) with this UI (PR #33): its migration
      `20260927180000_platform_readiness` stays as history because it already
      reached `main`, and `20260929120000_accounts_likes_review` undoes it
      (deletes the comments that moderation had hidden, clears the banner
      covers its seed set, maps `bienvenida`/`saas` to `producto`). Verified on
      a copy of the `main` migration state with that seed's data
- [x] Then reintegrated the useful parts of that work on top of the new UI
      (migration `20260929180000_rate_limit_and_comment_moderation`):
      - Rate limiting (`RateLimit`, one atomic SQL statement) on sign-up,
        resend, password reset, credentials login (per IP), password change,
        newsletter, search, comments, likes, saves, follows and posts; limits
        table in the README
      - Comment moderation: blocked terms (whole word) or too many links hold
        the comment; only the author and the admin see it; queue in
        `/admin#comentarios`; in-blog notifications; replies to held comments
        are refused; counters only count published comments
      - `sitemap.xml`, `robots.txt` (the static `public/robots.txt`, which
        pointed at Astro's `sitemap-index.xml`, is gone) and `/feed.xml` (the
        URL already live in production; `/rss.xml` never shipped)
      - JSON-LD (`BlogPosting`, `Blog`), default OG image
        (`public/images/og-default.jpg`, the banner resized to 80 KB), Twitter
        card, feed auto-discovery link
      - Optional Vercel Web Analytics behind `NEXT_PUBLIC_VERCEL_ANALYTICS`
      - vitest suite, run in CI (`npm test`)
- [x] Docs: README, CLAUDE.md, DESIGN.md, ROADMAP.md, `.env.local.example`,
      LinkedIn setup steps in the README

## Verification

- ✅ `npm run lint`, `npx tsc --noEmit`, `npm test` (52 unit tests),
      `npm run build` (without any DB env)
- ✅ Rate limiter against a real Postgres (`TEST_DATABASE_URL`): 25 concurrent
      calls let exactly 5 through, windows expire, works with a non-UTC session
      timezone
- ✅ Migrations applied to a real local Postgres (fresh database, and a
      database at the post-#33 state with data); `prisma migrate diff` shows
      the schema in sync; seed run twice (second run is a no-op)
- ✅ Local end-to-end run with Playwright against that Postgres: register,
      unverified login blocked, verify, login, like, save, comment, reply,
      write, submit for review, anonymous cannot see the pending post, admin
      reset password, admin notification, approve, author notification, edit
      of a published post returns to review, invitation link and sign-up,
      lockout after failed logins, ⌘K search, RSS, Astro redirects
- ✅ Second Playwright run (44 checks): comment moderation end to end (held,
      author-only visibility, admin queue, approve, reject, notifications,
      counters), every rate limit answering 429 with `Retry-After` and a Spanish
      message, per-IP isolation, sitemap, robots, feed, JSON-LD (including a
      hostile post title), OG tags
- ⏳ Not exercised against real services: Brevo delivery, Google/GitHub/
      LinkedIn OAuth round trips, Fontshare fonts (blocked in the sandbox),
      Supabase, Vercel
- ⏳ No end-to-end suite is committed (the Playwright scripts ran locally)

## What's Pending ⏳

### Blocking for production (`blog.luminaw.co` on `main`) — Valentina's checklist
- [ ] Back up the database before merging `stg -> main`: the two new migrations
      delete rows (hidden comments) and drop and recreate `RateLimit`. They were
      tested on copies with simulated data, not on the real Supabase database
- [ ] Vercel env vars, exact names: `DATABASE_URL` (pooled, 6543, with
      `?pgbouncer=true`), `DIRECT_URL` (direct, 5432), `NEXTAUTH_SECRET`,
      `NEXTAUTH_URL` (`https://blog.luminaw.co`), `ADMIN_EMAIL`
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
- Covers and avatars are URLs; there is no upload yet (Supabase Storage ready
  in `src/lib/supabase.ts`, unused), so only the admin realistically adds
  images to posts
- No user management (suspend or delete accounts, delete own account, change
  email) and no way to report a comment
- The newsletter only collects addresses; nothing is sent when a post is
  published
- The home loads every published post (no pagination) and search scans post
  bodies with `contains`
- Changing or resetting a password does not end other open sessions (JWT)
- No privacy policy or terms page, and sign-up stores emails and password
  hashes
- Structured data and OG are basic: no per-category or per-profile OG image
- The migrated posts have no cover image (geometric art is used)
- Fonts come from the Fontshare CDN (no self-hosting)
- `package.json#prisma.seed` is deprecated in Prisma 7 (moves to
  `prisma.config.ts` on upgrade)

## Deployment Readiness

- [x] All env vars documented (`.env.local.example`)
- [x] Migrations and seed apply automatically on the production deploy
- [ ] Database backup procedure defined (depends on the Supabase plan chosen)
- [ ] Error monitoring (optional for MVP)
- [ ] Performance baseline (set `NEXT_PUBLIC_VERCEL_ANALYTICS=true` and enable Web Analytics in Vercel)
