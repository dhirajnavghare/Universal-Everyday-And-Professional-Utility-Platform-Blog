# Deployment Readiness Checklist — Dhiraj.blog

**Date:** 2026-12-20  
**Overall Verdict:** **Ready for Hostinger Premium Staging / Production** once the pre-flight environment items below are completed.

## Passed Readiness Gates
- [x] `npm run typecheck` — 0 errors
- [x] `npm run lint` — 0 errors, 0 warnings
- [x] `npm run test` — 4/4 test files, 25/25 tests passing (0 warnings)
- [x] `npm run build` (`next build --webpack`) — clean production bundle
- [x] `npm audit` & `npm audit --omit=dev` — 0 vulnerabilities
- [x] `npx drizzle-kit check` — MySQL schema & migration (`drizzle/0000_init.sql`, 22 tables) valid
- [x] All 16 `/admin` dashboard sections, public pages, SEO endpoints, auth/CSRF/SSRF/workflow gates verified live against `next start` (`NODE_ENV=production`)
- [x] GitHub Actions CI/Security, Dependabot, and Gitleaks configured (`.github/workflows/ci-security.yml`, `.github/dependabot.yml`, `.gitleaks.toml`)

## Required Pre-Launch Operator Actions
- [ ] **Node.js Runtime:** Confirm Hostinger Premium is set to patched **Node.js `24.24.0+`** (and upgrade local dev machine from `v26.13.0` → `26.15.1+` or `24.24.0+`).
- [ ] **Environment Variables:** Set in Hostinger hPanel (never commit):
  - `NEXT_PUBLIC_SITE_URL=https://dhiraj.blog`
  - `NEXT_PUBLIC_APP_URL=https://dhiraj.app`
  - `NEXT_PUBLIC_CONTACT_EMAIL=<verified-email>`
  - `DB_MODE=mysql` + `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_SSL`
  - `SESSION_SECRET` (`openssl rand -hex 32` — **required >=32 chars in production**)
  - `CRON_SECRET` (`openssl rand -hex 32`)
  - Optional: `GEMINI_API_KEY` (review current pricing, quotas, and free-tier data terms at `https://ai.google.dev/pricing` first)
- [ ] **Database Bootstrap (once over SSH):**
  - `npm run db:migrate`
  - `npm run db:seed`
  - `ADMIN_BOOTSTRAP_EMAIL=... ADMIN_BOOTSTRAP_PASSWORD=... npm run db:create-admin` (then remove `ADMIN_BOOTSTRAP_PASSWORD` from env)
- [ ] **Hostinger Cron Job:** Schedule `POST https://dhiraj.blog/api/cron/process?batch=3` with `Authorization: Bearer <CRON_SECRET>` (every 15–30 min) or `npm run cron:run 3`.
- [ ] **SSL/HTTPS & Canonical Redirect:** Verify HTTPS and `www` → apex redirect on `dhiraj.blog`.
- [ ] **Post-Deploy Checks:** Hit `/api/health`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/admin/login`, and test remote sync via `/admin/tools`.
- [ ] **Legal Review:** Review `/privacy`, `/terms`, `/disclaimer`, and `/editorial-policy` before commercial monetization.

See [docs/HOSTINGER_DEPLOYMENT.md](docs/HOSTINGER_DEPLOYMENT.md) for step-by-step Hostinger hPanel instructions.
