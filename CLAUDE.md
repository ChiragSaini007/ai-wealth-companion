# CLAUDE.md — Steady (AI Wealth Companion)

Read this first. Update the "Status" section at the end of every working session (what you did last, what is next).

## What this is
Chirag Saini is building **Steady**, an AI wealth companion for people in India, from `AI_Wealth_Companion_Blueprint.docx` (v4, the product spec: read it for principles, assets, guardrails, evals, phases). Users sign up, enter investments and loans, set targets (home, education, independence...), and track progress. It never holds or moves money.
Scope decision (Nov 2026): open to the public, full companion including a "one thing to do" action. The user states they hold a SEBI Investment Adviser registration (unverified by me). Registration number is shown on `/legal` from env `NEXT_PUBLIC_SEBI_REG_NO`.

## Non-negotiable product rules (from the blueprint)
- Numbers are computed by code, never written by the model. Show base/conservative/optimistic ranges, never promise returns.
- Valuation tags: Live, Statement, Estimated, User-entered. Digest driver labels: Reported, Coincident, Unknown. No causal claim without a source.
- Official sources only for data; if missing, ask the user to enter it. User holdings are never sent to news/data sources.
- Never recommend a single stock/fund as a buy. Advisory only, 24h cooling-off before sells.
- UI: plain language, headline-number-reason-action, "Why" then "Show working" layers, quiet by default.

## Layout
- `docs/brand-guidelines.md`, `assets/design-tokens.*`: brand (Deep Teal #0F4C45, Clay #C8793A, Paper #FAF8F4; Fraunces + Inter). Tokens live in `web/src/app/globals.css`.
- `engine/`: Python compute core (`steady/targets.py`, `networth.py`, `xirr.py`, `lrs.py`, `snapshot.py`). Tests reproduce the blueprint worked example (Rs 5.79 lakh/month).
- `web/`: Next.js 16 app (Tailwind 4, Clerk auth, Neon Postgres via `@neondatabase/serverless`).
  - `src/lib/engine.ts` is a TypeScript port of the Python engine. **Keep both in parity**; tests: `cd web && npm test`; Python: `cd engine && PYTHONPATH=. python -m pytest -q` (needs a venv with pytest).
  - `src/lib/db.ts` creates tables lazily (`ensureSchema`). `src/lib/user.ts` loads data and computes goal views and "one thing to do". `src/lib/digest.ts` collects the daily digest (RBI press releases + notifications, SEBI, USD/INR via Frankfurter/ECB). `src/app/actions.ts` holds all server actions (every query is scoped by `user_id`).
  - Pages: `/` (landing or dashboard), `/onboarding` (consent), `/holdings`, `/targets`, `/digest` (Refresh button, 60s cooldown), `/legal`, `/demo` (sample persona), `/api/health`.

## Gotchas
- Next.js 16 differs from older versions: read `web/node_modules/next/dist/docs/` before changing framework-level code. Auth gate is `src/proxy.ts` (not middleware). Do not enable `cacheComponents`.
- Clerk v7: use `<Show when="signed-in|signed-out">`. `ClerkProvider` is inside `<body>`.
- Marketplace secrets (`POSTGRES_URL`, Clerk keys) come back blank from `vercel env pull`. Test DB/Clerk through the deployed `/api/health`, not locally.
- Neon returns `date` columns as JS Dates: cast to text in SQL (`as_of::text`).
- macOS `sed -i` needs a backup suffix; prefer Python for edits.

## Deploy
- Live: https://web-seven-lemon-18.vercel.app . Vercel project `web` (team csaini222-gmailcoms-projects), Vercel project root directory = `web`.
- **Deploy by CLI from the repo root:** `vercel deploy --prod --yes` (the root is linked via `.vercel`, which is gitignored).
- GitHub repo: https://github.com/ChiragSaini007/ai-wealth-companion (private). Pushes do NOT auto-deploy yet: Vercel says "Deployment was blocked" until the user links GitHub in Vercel > Account Settings > Authentication. A duplicate project `web-nh1f` also watches the repo (leave it unless asked).
- Git commits must use author `csaini222@gmail.com` (a typo'd email once blocked a deploy). Commit message footer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Do not force-push or delete things without the user's say-so.

## Status (update each session)
**Last done (2026-11-17/18):**
- Built brand, Python engine (7 tests), TS engine port (4 tests), Next.js app, deployed to Vercel.
- Added Clerk sign-up, Neon storage, onboarding with consent, holdings (add, quick value update, full "Edit details", delete), loans, targets with scenarios and progress, net worth history, rule-based "one thing to do", daily digest with Refresh button, `/legal`, `/api/health`.
- Fixed holding update feedback ("Saved" message), exact rupee values, and the broken "as of" date.
- Verified in the user's signed-in browser: holdings update and edit save correctly.

**Next / open:**
1. User to link GitHub in Vercel account settings so pushes auto-deploy.
2. Clerk is still a **development instance**: create a production instance with a custom domain before real public users. Set `NEXT_PUBLIC_SEBI_REG_NO` and a grievance contact on `/legal`.
3. Not built yet: full edit for loans and targets; real statement ingestion (CAS/bank CSV); Gmail/Sheets; weekly brief page for users; live LLM "Ask" chat (the scripted demo version was removed); scheduled digest; evals harness (numeric-diff, golden set); risk profiling/suitability records that a registered adviser may need.
4. Unverified in production: Targets add/edit flow and the digest Refresh button as a signed-in user.
