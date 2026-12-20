# Security Test Report — Dhiraj.blog

**Date:** 2026-12-20

## 1. Automated Scans Executed

| Scan / Check | Command / Method | Result |
| --- | --- | --- |
| Full dependency audit (prod + dev) | `npm audit` | **PASS — `found 0 vulnerabilities`** (518 installed packages; baseline had 4 moderate via `esbuild@0.18.20` / `GHSA-67mh-4wv8-2f99`) |
| Production dependency audit | `npm audit --omit=dev` | **PASS — `found 0 vulnerabilities`** (138 prod packages) |
| Drizzle schema integrity | `npx drizzle-kit check` | **PASS** (`Everything's fine`) |
| Static sink grep + git history secret scan | `grep` + `git log --all -p` | **PASS** (no unsafe `eval`, `execSync`, `sql.raw`, `rejectUnauthorized: false`, or committed secrets) |
| TypeScript strict check | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Unit + Security Regression Tests | `npm run test` (Vitest 5.1.2) | **PASS — 3 test files, 20/20 tests passing** |
| Production Build | `npm run build` (`next build --webpack`) | **PASS** (all routes compiled cleanly) |

## 2. Security Regression Tests (`tests/security-regression.test.ts`)

| Test Case | Result |
| --- | --- |
| S-01: `SESSION_SECRET` fails closed in `NODE_ENV=production` when missing or `<32` chars | PASS |
| S-02: `safeJsonLdStringify` escapes `</script>`, `<`, `>`, `&`, `\u2028` | PASS |
| S-03: `validateSafeExternalUrl` blocks `http://`, loopback, `169.254.169.254`, RFC1918, prefix-spoofed domains, embedded credentials; `parseLlmsTxtCatalogue` rejects spoofed origins | PASS |
| S-04: `verifySameOriginAndCsrf` rejects `Sec-Fetch-Site: cross-site`, bad `Origin`, wrong `X-CSRF-Token` | PASS |
| S-06: `isSafeRegexPattern` & `runCodeChecks` block nested quantifiers `(a+)+$`, oversized regex, duplicate flags, and XML `DOCTYPE`/`ENTITY` | PASS |
| S-09: `hasPrototypePollutionKey` & `readBoundedJson` reject `__proto__`/`constructor` (`400`) and oversized payloads (`413`) | PASS |
| S-10: `checkCompositeRateLimit` blocks spoofed `X-Forwarded-For` storms via global cap | PASS |
| S-11: `generateWithGemini` passes key via `x-goog-api-key` header (not URL query) and redacts leaked/URL-encoded keys | PASS |
| Relative-path guard rejects `//evil.example`, CRLF, and external URLs | PASS |

## 3. Live Production Server HTTP Verification (`next start`, `NODE_ENV=production`)

| Probe | Expected | Actual | Result |
| --- | --- | --- | --- |
| `GET /api/health` | Minimal status, no DB/driver/count disclosure | `{"status":"ok","service":"dhiraj-blog","timestamp":"..."}` | PASS |
| `HEAD /` CSP header | No `'unsafe-eval'` in prod CSP; strict directives | `default-src 'self'; script-src 'self' 'unsafe-inline'; ... object-src 'none'; frame-ancestors 'none'` | PASS |
| `HEAD /` hardening headers | HSTS, XFO, XCTO, COOP, CORP, Referrer, Permissions | All present | PASS |
| `HEAD /admin/login` | `noindex, nofollow`, `Cache-Control: no-store, max-age=0`, `Pragma: no-cache` | All present | PASS |
| `POST /api/admin/auth/login` with `Origin: https://evil.example` | `403` | `403` | PASS |
| `POST /api/admin/auth/login` with `Sec-Fetch-Site: cross-site` | `403` | `403` | PASS |
| `POST /api/analytics/event` with `__proto__` payload | `400` | `400` | PASS |
| `POST /api/analytics/event` with >4 KB JSON body | `413` | `413` | PASS |
| Cookie flags on login | `secure=TRUE` on both cookies | `dhiraj_blog_csrf secure=TRUE`, `dhiraj_blog_session secure=TRUE` | PASS |
| `PATCH /api/admin/settings` missing `X-CSRF-Token` | `403` | `403` | PASS |
| `PATCH /api/admin/settings` SSRF `http://169.254.169.254/latest/meta-data/` | `400` | `400` | PASS |
| `PATCH /api/admin/articles/:id` direct `status: "APPROVED"` bypass | `409` | `409` | PASS |
| `PATCH /api/admin/articles/:id` direct `status: "PUBLISHED"` bypass | `409` | `409` | PASS |
| `POST /api/admin/assets` with `javascript:alert(1)` URL | `400` | `400` | PASS |

## 4. Not Executed Locally / Remaining Items

- **Local Node.js runtime upgrade:** Host currently runs `v26.13.0` (upgrade to `26.15.1+` or `24.24.0+` LTS before running untrusted workloads).
- **Live MySQL security verification:** Not run locally (no MySQL binary installed); verify least-privilege DB user grants and `MYSQL_SSL` (if remote host requires TLS) on Hostinger.
- **External CLI scanners:** `gitleaks`, `osv-scanner`, `semgrep`, and OWASP ZAP are not installed locally; Gitleaks and CodeQL are configured to run in GitHub Actions (`.github/workflows/ci-security.yml`).
- **`eslint@9.39.5`:** Upstream EOL warning (dev-only tooling; retained until `eslint-config-next` v10 compatibility is verified).
