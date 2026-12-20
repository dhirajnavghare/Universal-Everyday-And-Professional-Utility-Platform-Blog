# Application Audit Report — Dhiraj.blog

**Date:** 2026-12-20  
**Scope:** Full-stack audit of Dhiraj.blog (`src/`, `drizzle/`, `data/`, `tests/`, `.github/`, `docs/`, build & runtime config).

## 1. Architecture Summary

- **Framework:** Next.js `16.5.3` (App Router, `next build --webpack`), React `19.3.1`, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind CSS v4.
- **Data Layer:** 22-table Drizzle ORM MySQL schema (`drizzle/0000_init.sql`) behind `BlogRepository`, with `MySqlBlogRepository` (`mysql2@3.27.0`) for production and `FileBlogRepository` (atomic JSON + `mtimeMs`-validated cache) for local dev/tests.
- **Verified Integration:** 85 active tools across 9 categories extracted from Dhiraj.app (`7544556`); remote sync uses official `GET /llms.txt` and `POST /api/mcp` endpoints (zero HTML scraping).
- **Content Corpus:** 23 starter records (22 `PUBLISHED` covering all 20 priority English topics, Simple Interest, and Marathi Digital Basics; 1 Hindi draft held in `EDITOR_REVIEW`).
- **Admin Studio:** 16 authenticated sections under `/admin` protected by `scrypt` auth, hashed `HttpOnly` sessions, Origin/`Sec-Fetch-Site`/CSRF checks, and `owner`/`editor`/`reviewer` RBAC.

## 2. Diagnostic Summary

| Area | Baseline Findings | Outcome |
| --- | --- | --- |
| Static quality & formatting | 0 `any`/`@ts-ignore`, 0 dead handlers; **78 files** failed Prettier; Vite 8 `__dirname` config warning | Formatted 100% of `src/`, `tests/`, configs; added `.prettierignore`; renamed `vitest.config.ts` → `vitest.config.mts` using `import.meta.dirname` |
| Content quality gate | **14/23** starter guides fell under the 300-word seed guardrail; Hindi danda (`।`) & table rows skewed sentence length | Fixed Devanagari/table readability parser; enriched all 14 guides with practical original examples & checklists; **22/22 published guides pass `passedGate=true`** |
| Functional & CRUD completeness | Missing manual draft form/filter/delete, topic row actions, asset delete, schedule cancel/publish-due, user role/active controls, Markdown preview, review issue visibility | Implemented end-to-end across API routes and Admin UI |
| Public UX & accuracy | `/tools` filtered pill showed `All (filtered)` instead of `All (85)`; `/guides` hid locale pills; `/search` didn't link to `/tools`; code blocks lacked Copy button; missing `loading.tsx`/`error.tsx` | All resolved |
| Performance | `FileBlogRepository` reparsed JSON from disk on every read; `MySqlBlogRepository.countArticles()` hydrated full article/tool/tag graphs | Added `mtimeMs`+`size` cache in file repo; added lightweight SQL select path in MySQL `countArticles()` |
| Security | 4 moderate dev transitive vulns (`esbuild@0.18.20`); 12 app-level findings (`S-01`–`S-12`); local Node `v26.13.0` flagged for CVE-2026-143945 | `npm audit` = **0 vulnerabilities**; all `S-01`–`S-12` fixed; `.nvmrc` pinned to `24.24.0` (see `SECURITY_AUDIT_REPORT.md`) |

## 3. Verification Boundaries

- No live MySQL server is installed locally; Drizzle migration syntax (`drizzle-kit check`) and full `MySqlBlogRepository` TypeScript types passed, while HTTP/E2E runs exercised `FileBlogRepository`.
- No live browser engine (Playwright/Chromium) was executed inside this session; responsive styling, SSR HTML, routes, auth cookies, and headers were verified via `next build` and live HTTP probes.
