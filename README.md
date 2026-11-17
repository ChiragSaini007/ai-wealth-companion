# Steady — AI Wealth Companion

Built from `AI_Wealth_Companion_Blueprint.docx` (v4). Rule: the model explains, code calculates.

- `docs/brand-guidelines.md`, `assets/design-tokens.*` — brand and tokens (ui-ux-pro-max brand skill)
- `engine/` — Python compute core (target math, dual net worth, XIRR, LRS/TCS) with tests that reproduce the blueprint's worked example (Rs 5.79 lakh/month)
- `web/` — Next.js app with Clerk sign-up, Neon Postgres storage, holdings, targets, daily digest with Refresh. `/demo` shows a sample persona.

## Run
```
cd engine && python3 -m venv .venv && .venv/bin/pip install pytest
PYTHONPATH=. .venv/bin/python -m pytest -q
PYTHONPATH=. .venv/bin/python -m steady.snapshot ../web/src/data/snapshot.json
cd ../web && npm run dev
```

## Status
Phase 0 and the front half of Phase 1 on illustrative data. Not yet built: real statement ingestion, Gmail/Sheets, live feeds, scheduled brief, LLM chat, evals harness, auth. Personal use only; see blueprint section 13 before sharing.

## Deploy setup
Needs env vars (set by the Vercel Marketplace integrations for Neon and Clerk): `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`. Optional: `NEXT_PUBLIC_SEBI_REG_NO` shown on the Disclosures page. Tables are created automatically on first use. Tests: `cd web && npm test`.

## Notes
Commits must use the GitHub account email, otherwise Vercel blocks the auto-deploy on the Hobby plan.
