# FlopScore — Don't flop. A credit score for keeping your word.

FlopScore (logo: **flop●**) is a mobile-first web app that turns small commitments into a playful accountability score.
Built from scratch for **Supabase Builder Day (Toronto), December 10, 2026**.

- **Live app:** https://flopscore-builderday.vercel.app
- **Supabase project ref:** `xcpzdzdyrvqeiexpyhtf` (ca-central-1)

## What works (tested against the live Supabase project)

| Feature | Status |
| --- | --- |
| One-tap anonymous start (no email), session restored on reload | ✅ |
| Create commitments (1–100 chars, optional due time) | ✅ |
| Mark completed (+10) or missed (−15), exactly once | ✅ |
| Score derived from an append-only `score_events` ledger (start 700, shown clamped 300–850) | ✅ |
| History, activity feed, per-circle leaderboard | ✅ |
| Private shared circles with unguessable invite links (`/join/<token>`) | ✅ |
| Editable display names | ✅ |
| Realtime refresh on commitments and score events | ✅ |
| Optional photo proof in a private bucket, signed URLs for members only | ✅ |
| One-time peer verification by a different member (+10); no self-approval | ✅ |
| AI proof assessment | ❌ Not built: no runtime model key. A score never comes from AI. |
| Nudges, push notifications, cron, email recovery | ❌ Not built |

Deadlines are informational only. A promise is never marked missed automatically; the owner decides.
"Completed" is self-reported unless a peer verifies it, and the UI labels it that way.

## Architecture

- **Next.js App Router** (TypeScript) on Vercel: static landing plus a client dashboard.
- **Supabase Auth**: anonymous sign-ins (`authenticated` role, device-bound session).
- **Supabase Postgres + RLS**: `profiles`, `circles`, `circle_members`, `commitments`, `score_events`.
  - The browser only has `SELECT`, and RLS limits it to circles the caller belongs to.
  - Every write goes through `SECURITY DEFINER` RPCs with `search_path = ''`. Execute is granted to `authenticated` only and revoked from `anon`.
  - The RPCs are `bootstrap`, `create_circle`, `join_circle`, `create_commitment`, `resolve_commitment` (row lock, open → resolved once, ledger insert in the same transaction), `verify_commitment` and `set_display_name`.
  - `score_events` has `unique(commitment_id, kind)` plus a check that fixes each kind's delta, so points can't be duplicated or forged.
- **Supabase Storage**: private `proofs` bucket (5 MB, jpeg/png/webp). Paths follow `<circle>/<user>/<commitment>/<random>`.
  - Uploads are allowed only into the uploader's own folder, inside a circle they belong to. Reads are for circle members only. There is no update, delete or public access.
- **Supabase Realtime**: `postgres_changes` on `commitments` and `score_events`, filtered by circle.

The schema is in [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql). It was applied to the project through the Supabase MCP.

## Run locally

```bash
cp .env.example .env.local   # fill in your project URL + publishable key
npm install
npm run dev
```

Environment variables (both public; no service-role key is used anywhere):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Anonymous sign-ins must be enabled under Supabase → Authentication → Providers.

## Tests

End-to-end scripts that run against a real Supabase project, using fresh anonymous sessions:

```bash
set -a; source .env.local; set +a
node scripts/e2e-p0.mjs       # 710 after complete, 695 after miss, no duplicate points, RLS denials
node scripts/e2e-circles.mjs  # invites, membership isolation, outsider denial
node scripts/e2e-proof.mjs    # private storage, signed URLs, peer verify once, no self-verify
```

Browser tests drive the deployed app in headless Chrome. They need `npm i --no-save playwright-core` and a local Chrome install:

```bash
mkdir -p /tmp/flop-shots
node scripts/browser/flow.mjs /tmp/flop-shots    # start → 710 → reload → 695, invite, second browser joins, realtime
node scripts/browser/proof.mjs /tmp/flop-shots   # photo proof → 710, friend reviews signed URL, peer verify → 720
```

## Limits and honesty notes

- Anonymous sessions live on one device. Clearing browser data starts a new score, and there's no email recovery.
- Before opening to a wider audience, enable CAPTCHA on anonymous sign-ins. Supabase rate-limits them per IP by default.
- If a photo uploads but the database step fails, the file can be left behind. It stays private to circle members and is never linked to a score.
- The score is a game mechanic, not a measure of creditworthiness.
