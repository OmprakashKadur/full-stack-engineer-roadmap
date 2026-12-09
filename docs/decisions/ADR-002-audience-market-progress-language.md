# ADR-002: Audience, market, progress storage, AI language

- **Status:** Accepted
- **Date:** 2026-12-09

## Decisions

1. **Audience: all levels, owner first.** Serve freshers/switchers, working devs (1–4 yrs) and seniors (5+ yrs). The first pass is tuned to the owner's own level; content then generalizes.
   - Every bank needs balanced coverage: ≥ 8 junior, ≥ 15 mid, ≥ 10 senior and ≥ 4 staff questions out of 40.
   - The strategy offers three entry paths: Foundation (36 wk), Standard (24 wk), Senior sprint (12 wk, design- and leadership-heavy).
2. **Market: generic core + per-market overlays.** Core content stays market-neutral. Market-specific material (company tiers, interview-loop patterns, compensation norms, notice periods, hiring channels) lives in `content/interview/markets/{india,us-remote,europe-uk}.md`. No hard-coded salary figures: point to live data sources and describe structure (e.g. India CTC/LPA, fixed vs variable, notice-period buyouts; US base + RSU + bonus; EU base-heavy with statutory benefits).
3. **Progress: browser-only first.** `localStorage` (`progress:v1`) with JSON export/import. No accounts or DB until Phase 3 shows a need.
4. **AI language: both.** Projects and primary examples in **TypeScript** (one stack with Next.js). Every GenAI project and coding answer gets a **Python** equivalent (FastAPI, provider SDKs, LangGraph) as a `pythonNotes`/lab appendix, because many AI roles screen in Python.

## Consequences

- Question schema gains optional `market` tags and code answers may carry `codePython`.
- More content to maintain, so the validator should report per-level and per-market coverage.
