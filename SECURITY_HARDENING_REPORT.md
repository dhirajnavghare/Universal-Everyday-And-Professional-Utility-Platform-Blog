# Security Hardening Report

## 1. Dependency & Runtime Posture

- **`npm audit` & `npm audit --omit=dev`:** **`0` vulnerabilities** (patched `esbuild` transitive via `overrides` in `package.json`).
- **Node.js Runtime Advisory:** Local dev host runs `v26.13.0` (affected by `CVE-2026-143945`, fixed in `26.15.1`). `.nvmrc` and `package.json` `engines` pin **`>=24.24.0`** LTS (unaffected).
- **CI Security Automation (`.github/workflows/ci-security.yml`):** Automated `preflight`, `content:check`, `typecheck`, `lint`, `test`, `build`, `npm audit`, Gitleaks (`.gitleaks.toml`), and GitHub CodeQL (`javascript-typescript`). Dependabot enabled via `.github/dependabot.yml`.

## 2. Hardening Controls Implemented

| Layer | Controls Verified |
| --- | --- |
| Browser & HTTP Headers (`next.config.ts`) | CSP (no `'unsafe-eval'` in prod), HSTS `max-age=63072000; includeSubDomains; preload`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `COOP: same-origin`, `CORP: same-origin`, `Permissions-Policy`, `poweredByHeader: false`, **`productionBrowserSourceMaps: false`**, `no-store` + `noindex` on `/admin` |
| Auth, Sessions & RBAC | `scrypt` password hashing + dummy-hash timing equalization on missing email, SHA-256 hashed `HttpOnly` `SameSite=Lax` `Secure` session cookies, active-user re-check on every request, last-owner protection, `owner`/`editor`/`reviewer` RBAC |
| CSRF & Rate Limiting | Same-origin + CSRF token checks on state-changing admin routes; composite per-IP + global rate limits on login, cron, analytics, and manual job queue runs (`admin_jobs_run`) |
| Error Handling & Logging | Centralized `handleApiError` returns generic `500` + `requestId` + `no-store`; zero stack traces, SQL errors, or secret values returned or logged; login/user/cron audit events emitted cleanly |
| Injection & XSS | Drizzle parameterized queries (`multipleStatements: false`), React Markdown renderer (no raw HTML), `safeJsonLdStringify`, zero `eval()` / `new Function()`, XML `DOCTYPE`/`ENTITY` guard, safe-regex ReDoS checks |
| SSRF & Third-Party APIs | Host allowlist + `isSameOriginUrl` + `redirect: "error"` + 2 MB response cap on `dhiraj.app` sync; Gemini API key passed via `x-goog-api-key` header (not query string) with 30s timeout and key redaction |
| Backup & Restore (`backup-data.ts`) | `0o700`/`0o600` file modes, `crypto.timingSafeEqual` SHA-256 verification, exact `originalBytes` verification, `64 MiB` `gunzip` decompression cap |
| Readiness & Cron Fail-Closed | `/api/ready` returns `503` if prod env invalid or silently falling back to file mode; `/api/cron/process` returns `503` if `CRON_SECRET` unset, `401` on invalid bearer token |

## 3. Residual Risks & Operational Requirements

- MySQL least-privilege account & TLS (`MYSQL_SSL=true`) must be verified on Hostinger once provisioned.
- Rate limiting is in-memory per Node.js process (sufficient for single-instance Hostinger Premium; front with CDN/WAF rate rules if scaling horizontally).
- AI-generated drafts remain strictly gated behind human editorial approval (`auto_publish_enabled = false`).
