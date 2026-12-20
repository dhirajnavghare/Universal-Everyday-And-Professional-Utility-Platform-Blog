# Security Remediation Report — Dhiraj.blog

**Date:** 2026-12-20

## 1. Dependency & Runtime Updates

| Change | Details |
| --- | --- |
| `package.json` `overrides` | Added `"@esbuild-kit/core-utils": { "esbuild": "^0.25.12" }` to eliminate **GHSA-67mh-4wv8-2f99** (`esbuild@0.18.20`) without blindly running `npm audit fix --force` or downgrading `drizzle-kit`. |
| `package.json` `engines` | Tightened from `>=20.0.0` (EOL) to `node >=24.24.0`, `npm >=10.0.0`. |
| `package.json` scripts | Added `"test:audit": "npm audit --omit=dev --audit-level=high"`. |
| `.nvmrc` | Updated from `24` to `24.24.0` (December 2026 patched Maintenance LTS, unaffected by CVE-2026-143945). |
| `package-lock.json` | Regenerated cleanly via `npm install`. `npm audit` and `npm audit --omit=dev` both report **0 vulnerabilities**. |
| `.gitignore` | Broadened secret exclusion rules (`.env.*`, `!.env.example`, `*.pem`, `*.key`, `*.p12`, `*.pfx`). |

## 2. Code-Level Security Fixes

- **Shared Security Primitives ([src/lib/security.ts](src/lib/security.ts)):** Created `safeJsonLdStringify`, `isSameOriginUrl`, `isSafeRelativePath`, `validateSafeExternalUrl` (SSRF guard), `isSafeRegexPattern` (ReDoS guard), `hasPrototypePollutionKey`, `readBoundedJson` (413/400 enforcement), `stripControlChars`, and `redactSecret`.
- **Auth & Sessions ([src/lib/auth/crypto.ts](src/lib/auth/crypto.ts), [src/lib/auth/csrf.ts](src/lib/auth/csrf.ts), [src/lib/auth/rate-limit.ts](src/lib/auth/rate-limit.ts)):**
  - Removed static fallback session secret in production (`SESSION_SECRET` required, min 32 chars).
  - Added dummy `scrypt` verification (`getDummyPasswordHash`) to equalize login timing for unknown emails.
  - Enforced `Sec-Fetch-Site: cross-site` rejection and strict `Host`/canonical-site `Origin` matching.
  - Added `checkCompositeRateLimit` (client + global cap) and stronger password policy checks in `POST /api/admin/users`.
- **XSS & Redirect Protections ([src/components/ArticleView.tsx](src/components/ArticleView.tsx), [src/components/MarkdownArticle.tsx](src/components/MarkdownArticle.tsx), [src/app/guides/[slug]/page.tsx](src/app/guides/[slug]/page.tsx), [src/app/[category]/[slug]/page.tsx](src/app/[category]/[slug]/page.tsx)):**
  - Escaped all JSON-LD `<script>` tags with `safeJsonLdStringify`.
  - Tightened Markdown `<a>` protocol checks and preserved `react-markdown` default `urlTransform`.
  - Restricted canonical redirects to `ALLOWED_ROUTE_PREFIXES` and `[a-z0-9-]+` slugs.
- **SSRF, AI Key Protection & ReDoS ([src/lib/dhiraj-app/sync.ts](src/lib/dhiraj-app/sync.ts), [src/lib/ai/gemini.ts](src/lib/ai/gemini.ts), [src/lib/verification/code-validator.ts](src/lib/verification/code-validator.ts), [src/lib/jobs/processor.ts](src/lib/jobs/processor.ts)):**
  - Blocked non-HTTPS, IP literals, private/loopback/metadata hosts, embedded credentials, redirects (`redirect: "error"`), and responses >2 MB in Dhiraj.app sync.
  - Fixed origin prefix-spoofing bug (`startsWith` → `isSameOriginUrl`).
  - Moved Gemini API key from URL query string `?key=` to `x-goog-api-key` header, added 30s `AbortSignal.timeout`, validated model name format, and redacted raw/encoded keys and `AIza...` patterns from error messages.
  - Added ReDoS nested-quantifier/length/flag guards and XML `DOCTYPE`/`ENTITY` rejection.
- **API Route Hardening:**
  - Added bounded JSON body parsing (`readBoundedJson`) across login, analytics, articles, assets, settings, sync, generate, and users routes.
  - Blocked direct `APPROVED`/`SCHEDULED` status bypass via `PATCH /api/admin/articles/:id` (`409`).
  - Restricted asset licence URLs strictly to `http://` or `https://`.
  - Added per-key strict validation in `PATCH /api/admin/settings` (SSRF check on sync URLs, regex/range checks).
  - Stripped internal error messages, storage mode, and counts from public `/api/health`.
  - Added rate limiting to `/api/cron/process`, `/api/admin/tools/sync`, `/api/admin/generate`, and email-scoped throttling on login.
- **Database & Filesystem Hardening ([src/db/mysql.ts](src/db/mysql.ts), [src/lib/repository/file-repo.ts](src/lib/repository/file-repo.ts)):**
  - Configured `multipleStatements: false`, `connectTimeout: 10000`, and `enableKeepAlive: true` in MySQL pool.
  - Replaced `Math.random()` temp file suffix with `crypto.randomBytes(8)`, added temp-file unlink cleanup on failure, and added prototype-pollution checks on JSON reads.
- **Runtime & HTTP Headers ([next.config.ts](next.config.ts), [src/instrumentation.ts](src/instrumentation.ts), [src/app/global-error.tsx](src/app/global-error.tsx)):**
  - Removed `'unsafe-eval'` from production CSP.
  - Added `COOP: same-origin`, `CORP: same-origin`, and `Cache-Control: no-store, max-age=0` + `Pragma: no-cache` on `/admin/*`, `/api/admin/*`, and `/api/cron/*`.
  - Added safe `unhandledRejection` logging and non-leaking global error boundary.

## 3. Automated Security CI/CD Added

- [.github/workflows/ci-security.yml](.github/workflows/ci-security.yml): Node `24.24.0` build/typecheck/lint/test, `npm audit --omit=dev --audit-level=high`, `npm audit --audit-level=critical`, Gitleaks secret scanning, and CodeQL SAST (`javascript-typescript`, `security-and-quality`).
- [.github/dependabot.yml](.github/dependabot.yml): Weekly npm and GitHub Actions security updates.
- [.gitleaks.toml](.gitleaks.toml): Custom rules for Gemini API keys and hardcoded `SESSION_SECRET`/`CRON_SECRET`.
