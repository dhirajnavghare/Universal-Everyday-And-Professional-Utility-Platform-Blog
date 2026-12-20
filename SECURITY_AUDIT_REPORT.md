# Security Audit Report — Dhiraj.blog

**Audit Date:** 2026-12-20  
**Scope:** Complete repository (`src/`, `drizzle/`, `next.config.ts`, `package.json`, `package-lock.json`, runtime & deployment docs).  
**Stack:** Next.js `16.5.3` (App Router), React `19.3.1`, TypeScript `5.x`, Drizzle ORM `0.45.4`, MySQL (`mysql2@3.27.0`), Zod `4.6.7`, `react-markdown@10.1.0`, `drizzle-kit@0.31.11`, Hostinger Premium Node.js (`24.x`).

> **Important Scope Statement:** No automated or manual audit can guarantee an application is completely vulnerability-free. This report records verified findings, advisories checked, fixes applied, residual risks, and verification limits.

---

## 1. Runtime & Ecosystem Advisory Research

| Component | Baseline Version | Advisory / CVE / GHSA | Severity | Status After Audit |
| --- | --- | --- | --- | --- |
| **Local Node.js runtime** | `v26.13.0` | **CVE-2026-143945** (CVSS 9.8, V8 `JSON.parse()` memory corruption/RCE, fixed in `26.15.1`); **CVE-2026-143941** (HTTP/2 UAF); **CVE-2026-143942 / 143943** (TLS cert renegotiation); **CVE-2026-143948** (crypto DoS); **CVE-2026-123863 / 123864** | **Critical / High** | `.nvmrc` pinned to `24.24.0` (patched Maintenance LTS; **unaffected** by CVE-2026-143945), `engines.node` raised to `>=24.24.0`. **Action required on host:** upgrade local dev Node `26.13.0` → `26.15.1+` or switch to `24.24.0`. |
| **Next.js** | `16.5.3` | **GHSA-4f2j-f7g9-g3gf** (Server Action redirect credential leak) & **GHSA-rq6j-fh97-5944** (unsafe `distDir`), fixed in `16.5.2` | High | Already patched (`16.5.3`); default `.next` `distDir` used, no Server Actions exposing external redirect chains. |
| **drizzle-orm** | `0.45.4` | **CVE-2026-39356 / GHSA-gpj5-g38j-94v9** (SQL identifier escaping in `escapeName()`), fixed in `0.45.2` | High | Already patched (`0.45.4`); zero dynamic `sql.identifier()` / `sql.raw()` calls in codebase. |
| **mysql2** | `3.27.0` | **CVE-2026-139877 / GHSA-f763-mv98-7rv9** (placeholder escaping under `NO_BACKSLASH_ESCAPES`), fixed in `3.25.0` | High | Already patched (`3.27.0`); `multipleStatements: false` explicitly enabled. |
| **react-markdown** | `10.1.0` | **GHSA-fpw4-p57j-hqmq** (pattern advisory: overriding `urlTransform` to identity re-enables `javascript:` XSS) | High (if misused) | Safe: default `urlTransform` preserved and custom `<a>` renderer enforces strict protocol allowlist. |
| **esbuild** (via `drizzle-kit` → `@esbuild-kit/*`) | `0.18.20` (dev-only transitive) | **GHSA-67mh-4wv8-2f99** (dev server permissive CORS `Access-Control-Allow-Origin: *`), affects `<=0.24.2` | Moderate (4 flagged entries) | **Remediated** via targeted `overrides` pinning `@esbuild-kit/core-utils > esbuild` to `^0.25.12`. `npm audit` now reports **0 vulnerabilities** (full and prod). |
| **eslint** (dev-only) | `9.39.5` | Upstream EOL notice (`eslint@9` no longer supported; `10.17.0` available) | Low / Informational (dev-only) | Retained on `9.x` pending full `eslint-config-next` ecosystem v10 validation; never bundled in production. |

---

## 2. Application & OWASP Findings

| ID | Category (OWASP / CWE) | Severity | Affected Files | Finding & Remediation | Status |
| --- | --- | --- | --- | --- | --- |
| **S-01** | A02 / CWE-798 (Hardcoded fallback secret) | High | `src/lib/auth/crypto.ts` | `hashSessionToken()` fell back to a static literal string if `SESSION_SECRET` was unset. Now fails closed in `NODE_ENV=production` unless `SESSION_SECRET` is configured (`>=32` chars); dev/test uses ephemeral per-process CSPRNG bytes. | Fixed |
| **S-02** | A03 / CWE-79 (Stored XSS in JSON-LD) | High | `src/components/ArticleView.tsx`, `src/lib/security.ts` | Raw `JSON.stringify()` inside `<script type="application/ld+json">` did not escape `<`, `>`, `&`, `\u2028`, or `\u2029`. Replaced with `safeJsonLdStringify()`. | Fixed |
| **S-03** | A10 / CWE-918 (SSRF & Origin Prefix Confusion) | High | `src/lib/dhiraj-app/sync.ts`, `src/app/api/admin/settings/route.ts`, `src/lib/jobs/processor.ts` | Admin-configurable sync URLs lacked HTTPS/host/IP validation and `redirect: "error"`. `url.startsWith(base)` also allowed prefix spoofing (`https://dhiraj.app.evil.com`). Fixed with `validateSafeExternalUrl()`, `isSameOriginUrl()`, and 2 MB response size cap. | Fixed |
| **S-04** | A01 / CWE-352 (CSRF & Proxy Header Trust) | Medium-High | `src/lib/auth/csrf.ts` | Previously trusted `x-forwarded-host` for origin comparison and did not inspect `Sec-Fetch-Site`. Now rejects `Sec-Fetch-Site: cross-site`, validates `Origin` against `Host` / canonical `BRAND.siteUrl`, and requires constant-time `X-CSRF-Token`. | Fixed |
| **S-05** | A05 / CWE-693, CWE-525 (CSP & Sensitive Caching) | Medium | `next.config.ts` | Production CSP included `'unsafe-eval'`; admin/cron responses lacked `Cache-Control: no-store`; missing COOP/CORP headers. Tightened production CSP, added `no-store` + `Pragma: no-cache` on `/admin/*`, `/api/admin/*`, `/api/cron/*`, and added `COOP`/`CORP`. | Fixed |
| **S-06** | A03 / CWE-1333, CWE-611 (ReDoS & XML Entity Risk) | Medium-High | `src/lib/verification/code-validator.ts`, `src/lib/security.ts` | Unchecked regex compilation could trigger catastrophic backtracking; XML helper had no length or `DOCTYPE`/`ENTITY` check. Added `isSafeRegexPattern()`, flag allowlist, 200/500-char caps, and XML 50k-char + `DOCTYPE`/`ENTITY` rejection. | Fixed |
| **S-07** | A03 / CWE-79 (Unsafe URL Schemes) | Medium | `src/app/api/admin/assets/route.ts`, `src/components/MarkdownArticle.tsx` | Zod `.url()` allowed `javascript:`/`data:` URLs in asset register; Markdown link guard tightened to reject protocol-relative `//` and control/backslash characters. | Fixed |
| **S-08** | A01 / CWE-862 (Editorial Workflow Bypass / Temp File Safety) | Medium-High | `src/app/api/admin/articles/[id]/route.ts`, `src/lib/repository/file-repo.ts` | `PATCH /api/admin/articles/:id` allowed transitioning directly to `APPROVED`/`SCHEDULED`, bypassing `/review` and `/schedule` audit gates. Blocked direct transitions (`409`). Hardened JSON fallback temp file naming with `crypto.randomBytes()` and orphan cleanup. | Fixed |
| **S-09** | A04 / CWE-1321, CWE-400 (Prototype Pollution & Body Exhaustion) | Medium | `src/lib/security.ts`, all mutating API routes | Added `readBoundedJson()` enforcing explicit body-size caps (4 KB analytics/login, 8–16 KB admin controls, 256 KB articles) and rejecting `__proto__`, `constructor`, and `prototype` keys. | Fixed |
| **S-10** | A07 / CWE-307 (Rate-Limit Spoofing & Timing Enumeration) | Medium | `src/lib/auth/rate-limit.ts`, `src/app/api/admin/auth/login/route.ts`, `src/app/api/cron/process/route.ts`, sync/generate APIs | Added `checkCompositeRateLimit()` (client + global cap), per-email login throttling, dummy `scrypt` check for nonexistent accounts to flatten timing differences, and rate limits on cron/sync/generate routes. | Fixed |
| **S-11** | A09 / CWE-200, CWE-598 (Key-in-URL & Error/Info Disclosure) | Medium | `src/lib/ai/gemini.ts`, `src/app/api/health/route.ts`, `src/app/global-error.tsx`, `src/instrumentation.ts` | Moved Gemini API key from `?key=` query string to `x-goog-api-key` header, added 30s timeout and encoded-key redaction, stripped internal storage/error details from `/api/health`, added `global-error.tsx` and safe `unhandledRejection` logging. | Fixed |
| **S-12** | A01 / CWE-601 (Defense-in-Depth Redirect Validation) | Low | `src/app/guides/[slug]/page.tsx`, `src/app/[category]/[slug]/page.tsx` | Validated `routePrefix` membership in `ALLOWED_ROUTE_PREFIXES` and strict slug pattern before `permanentRedirect()`. | Fixed |

---

## 3. Infrastructure & Residual Risks / Limitations

- **Host Node.js upgrade required:** The local macOS machine ran `v26.13.0` (vulnerable to CVE-2026-143945). Upgrade locally to `26.15.1+` or `24.24.0+` LTS and ensure Hostinger Premium uses patched Node.js `24.24.0+`.
- **In-memory rate limiting:** Single-instance sliding-window rate limits work well on single-node Hostinger Premium hosting; multi-node horizontal scaling would require a shared store or CDN/WAF edge limiting.
- **CSP `'unsafe-inline'`:** Required for Next.js inline hydration/theme bootstrap scripts unless migrating to per-request nonce-based CSP middleware (evaluated as a future hardening phase).
- **Live MySQL & DAST not executed here:** No local MySQL server or OWASP ZAP / Gitleaks / CodeQL CLI binaries are installed in this workspace. GitHub Actions CI (`.github/workflows/ci-security.yml`) configures automated Gitleaks, CodeQL, and `npm audit` on push/PR/weekly schedule.
- **Docker:** Not used (Hostinger Premium native Node.js deployment); therefore no Dockerfile exists to scan.
- **File Uploads:** No public or admin file-upload endpoints exist in this application.
