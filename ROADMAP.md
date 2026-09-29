# Roadmap — Blog Lúmina W

## Phase 1: MVP (Current) — Sept 2026

**Goal:** Community blog with accounts, curated publishing and the new design.

**Features:**
- ✅ Posts in Markdown (write, edit, delete) with admin approval
- ✅ Accounts: email + password (verified by Brevo), Google, GitHub, LinkedIn, invitations
- ✅ Likes, saves, share (WhatsApp, Facebook, X, LinkedIn, Instagram via native share)
- ✅ Comments (nested threads, reply)
- ✅ User profiles (public, follow, bio)
- ✅ In-blog notifications (replies, likes, saves, follows, approval status)
- ✅ Search (⌘K + /search), categories, RSS (`/feed.xml`), sitemap, robots, JSON-LD, newsletter signup (Brevo list)
- ✅ Comment moderation (automatic hold + queue in /admin) and rate limiting on every write and email-sending action
- ✅ Unit tests (vitest) running in CI
- ✅ Admin panel: approve/return posts, pick the featured post, generate invitations
- ✅ Posts of the old Astro site migrated to the database (seed)

**Target:** 50–100 early users, weekly posts.

---

## Phase 2: Engagement — Oct–Nov 2026

**Goal:** Discoverability + better UX.

| Feature | Priority | Effort | Owner |
|---|---|---|---|
| Post covers and avatars uploaded to Supabase Storage | High | Medium | Dev |
| Newsletter send flow (Brevo campaign on publish) | Medium | Medium | Dev + Brevo |
| Related posts by tags | Low | Medium | Dev |
| User management (suspend, delete account, change email) | Medium | Medium | Dev |
| Privacy policy and terms pages | High | Low | Valentina |
| Real covers for the migrated posts | Medium | Low | Valentina |

**Target:** Better content discoverability, reader engagement metrics.

---

## Phase 3: Automation — Dec 2026+

**Goal:** Reduce publishing friction.

| Feature | Tech | Timeline | Owner |
|---|---|---|---|
| Draft generation | Claude API + n8n | Q1 2027 | Dev + Valentina |
| Auto-scheduling | n8n workflow | Q1 2027 | Dev |
| Social sharing (X, LinkedIn) | n8n + Brevo | Q1 2027 | Dev |
| Analytics dashboard | Vercel Analytics + custom | Q1 2027 | Dev |
| Image optimization | `next/image` + Supabase | Q1 2027 | Dev |

**Target:** Valentina publishes 2x/week with minimal overhead.

---

## Phase 4: Monetization (Optional) — Q2 2027+

**Possible models:**
- Sponsor + paid tiers (premium posts, early access)
- Affiliate links in posts
- Consulting services offer
- Community perks (exclusive content for supporters)

**Decision:** Post-TerraCore customer traction.

---

## Backlog (Out of Scope for MVP)

- [ ] Dark mode
- [ ] Multi-language (ES/EN)
- [ ] User banning/moderation UI
- [ ] Comment voting (up/downvote)
- [ ] Hashtag system
- [ ] Trending/popular posts
- [ ] User @mentions in comments
- [ ] Post series/chapters
- [ ] Polls/surveys in posts
- [ ] Video embeds (YouTube, Loom)

---

## Risk + Contingency

| Risk | Impact | Mitigation |
|---|---|---|
| Low engagement post-launch | High | Seeding content, community outreach |
| Spam/toxicity in comments | Medium | Only signed-in accounts comment; automatic hold + admin queue; rate limits |
| Supabase capacity | Low | Monitor usage, scale plan if needed |
| Auth issues (OAuth token rotation) | Medium | Regular testing; OAuth only accepts provider-verified emails, which is what makes `allowDangerousEmailAccountLinking` safe |

---

## Key Metrics to Track

- Weekly active users
- Posts published / month
- Comments per post
- Newsletter signups (Phase 2)
- Email delivery rate (Brevo)
- Page speed (Vercel Analytics)
- User retention (30-day cohort)

---

## Timeline Summary

| Phase | Target | Status |
|---|---|---|
| MVP | Sept 2026 | In progress |
| Phase 2 | Oct–Nov 2026 | Planned |
| Phase 3 | Dec 2026+ | Planned (post-TerraCore) |
| Phase 4 | Q2 2027+ | Conditional |
