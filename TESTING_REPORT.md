# Testing Report — Dhiraj.blog

**Date:** 2026-12-20

## 1. Static & Build Verification

| Check | Command | Result |
| --- | --- | --- |
| TypeScript strict (`noUncheckedIndexedAccess`) | `npm run typecheck` | **PASS** (0 errors) |
| ESLint (Next.js flat config + React Hooks v7) | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Prettier formatting (`src/`, `tests/`, configs) | `npx prettier --check "src/**/*.{ts,tsx,css}" "tests/**/*.ts" next.config.ts tsconfig.json` | **PASS** |
| Drizzle schema integrity | `npx drizzle-kit check` | **PASS** (`Everything's fine`) |
| Production build | `npm run build` | **PASS** (compiled in `2.7s`; 23 static pages + dynamic routes) |
| Dependency audits | `npm audit` & `npm audit --omit=dev` | **PASS** (`0 vulnerabilities`) |

## 2. Automated Vitest Test Suite (`npm run test`)

- **Total:** **4 test files, 25/25 tests passed** in `1.13s` (zero warnings after migrating to `vitest.config.mts` with `import.meta.dirname`):
  1. `tests/catalogue-and-guides.test.ts` (4 tests): 85 verified tools / 9 categories, EMI non-live honesty check, zero fabricated `dhiraj.app` URLs, 100% programmatic math & code verification, official `llms.txt` parser.
  2. `tests/engines-and-security.test.ts` (7 tests): `scrypt` hashing, RBAC matrix, rate limits, topic deduplication, Gemini pause/budget enforcement, mocked Gemini draft routing (never auto-publishes), link & disclaimer flagging.
  3. `tests/security-regression.test.ts` (9 tests): `SESSION_SECRET` prod fail-closed, JSON-LD XSS escaping, SSRF/origin spoofing guards, CSRF & `Sec-Fetch-Site`, ReDoS & XML entity rejection, prototype pollution & `413` body caps, composite XFF-spoof rate limiting, Gemini header key + redaction, safe relative paths.
  4. `tests/integration-and-workflows.test.ts` (5 tests): 22/22 published starter guides pass automated quality gate (`linkIssues=0`, math/code/disclaimer verified), Devanagari `।` sentence readability fix, full draft → revision → approve → schedule → cron publish → analytics → prune → delete lifecycle, asset CRUD & owner count guard, edge cases (`slugify`, headings skipping code fences, weekend-holiday working days, invalid unit conversion).

## 3. Live End-to-End HTTP Verification (`next start`, `NODE_ENV=production`)

- All public routes (`/` in `5.1ms`, `/guides`, `/guides?locale=mr`, `/categories`, `/tools`, `/search`, `/guides/what-is-json`, etc.), SEO routes (`/sitemap.xml`, `/robots.txt`, `/feed.xml`, `/llms.txt`), and **all 16/16 authenticated `/admin/*` sections** returned HTTP `200`.
- Unauthenticated `/admin` returned `307` → `/admin/login`; unauthenticated `/api/admin/*` returned `401`.
- Authenticated CRUD probes verified: create draft (`201`) → open editor (`200`) → delete draft (`200`), last-owner deactivation blocked (`409`), workflow bypass blocked (`409`), SSRF settings blocked (`400`), `javascript:` asset URL blocked (`400`), copy-code button rendered, empty search linked to `/tools?q=...`.
- Server logs: clean startup (`Ready in 52ms`), zero runtime errors or unhandled warnings.

## 4. Known Test Gaps (Not Executed Locally)
- **Live MySQL integration tests** (no MySQL binary installed locally).
- **Automated Playwright browser/axe-core E2E suite** (no Playwright runner installed; add in follow-up once staging URL exists).
- **Live Gemini API call** (tested via mocked `fetch`).
