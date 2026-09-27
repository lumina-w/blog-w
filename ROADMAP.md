# Roadmap — Blog Lúmina W

## Phase 1: MVP (Current) — Sept 2026

**Goal:** Curated community blog with posts, comments, profiles.

**Features:**
- ✅ Posts (publish, edit, delete)
- ✅ Comments (nested threads, reply)
- ✅ User profiles (public, follow, bio)
- ✅ Notifications (email on reply/follow/favorite)
- ✅ Invitations (token-based, Valentina controls access)

**Target:** 50–100 early users, weekly posts.

---

## Phase 2: Engagement — Oct–Nov 2026

**Goal:** Discoverability + better UX.

| Feature | Priority | Effort | Owner |
|---|---|---|---|
| Search (database query) | ✅ | Done | Dev |
| Category filters | ✅ | Done | Dev |
| Table of contents | Medium | Low | Dev |
| Newsletter (Brevo) | ✅ | Done, requires Brevo list ID | Dev + Brevo |
| RSS feed | ✅ | Done | Dev |
| Reading progress bar | ✅ | Done | Dev |
| Save for later (read list) | Medium | Low | Dev |
| Related posts | Low | Medium | Dev |
| Invite generation UI (Valentina self-serve) | ✅ | Done | Dev |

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
| Spam/toxicity in comments | Medium | Pre-moderation + auto-flag patterns |
| Supabase capacity | Low | Monitor usage, scale plan if needed |
| Auth issues (OAuth token rotation) | Medium | Regular testing, keep `allowDangerousEmailAccountLinking` scoped to invite-provisioned accounts only |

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
