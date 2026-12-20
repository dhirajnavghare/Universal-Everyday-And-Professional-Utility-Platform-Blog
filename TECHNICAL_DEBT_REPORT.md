# Technical Debt Report — Dhiraj.blog

**Date:** 2026-12-20

## Resolved in This Audit
- Formatting drift across 78 files (resolved via Prettier + `.prettierignore`).
- Vite 8 `vitest.config.ts` CommonJS/`__dirname` deprecation warning (migrated to `vitest.config.mts` with `import.meta.dirname`).
- Duplicate/missing Admin CRUD controls across Drafts, Topics, Review, Calendar, Assets, and Users.
- Thin starter guides failing the 300-word seed gate and Devanagari/table readability miscalculations.
- Redundant disk reads in `FileBlogRepository` and full hydration in `MySqlBlogRepository.countArticles()`.
- Transitive vulnerable `esbuild@0.18.20` inside `drizzle-kit` (pinned via targeted `overrides`).

## Remaining Low-Priority Technical Debt

| Item | Impact | Suggested Timing |
| --- | --- | --- |
| `eslint@9.39.5` upstream EOL warning | Dev-only tooling; no production impact | Upgrade to ESLint 10 once `eslint-config-next` ecosystem plugins verify peer compatibility |
| `MySqlBlogRepository` size (~1,280 lines) | Maintainable today, large single module | Split into domain sub-repos (`articles`, `tools`, `admin`, `ai`) when adding new tables |
| In-memory sliding-window rate limiter | Fine for single-node Hostinger Premium | Move to MySQL/edge WAF rate limiting if scaling horizontally across multiple nodes |
| Per-request nonce CSP (`'unsafe-inline'` removal) | Extra defense-in-depth against XSS | Introduce Next.js nonce middleware if strict zero-`unsafe-inline` compliance is required |
| No Playwright E2E + axe-core visual suite yet | Visual/mobile regressions checked manually | Add Playwright smoke + axe checks against staging URL |
| Reciprocal Dhiraj.app → Dhiraj.blog guide links | Back-links documented in `docs/HOSTINGER_DEPLOYMENT.md` | Add optional curated slug map inside the Dhiraj.app repository when ready |
| Dedicated EMI Calculator missing on Dhiraj.app | Honesty note displayed on `/guides/how-emi-works` | Ship `/tools/emi-calculator` on Dhiraj.app, then run `/admin/tools` sync and link it |
