# Security Policy — Dhiraj.blog

## 1. Supported Versions & Runtime Standards

| Component | Supported Baseline |
| --- | --- |
| Node.js Runtime | Patched Node.js **24.x LTS** (`>=24.24.0`, pinned in `.nvmrc`) or patched **26.x** (`>=26.15.1`) |
| Package Manager | `npm >=10.0.0` with committed `package-lock.json` (`npm ci` in CI) |
| Framework | Active patched Next.js `16.5.x` LTS |

## 2. Reporting a Vulnerability

Do **not** open public GitHub issues for suspected security vulnerabilities.

Report privately via the operator contact configured in `NEXT_PUBLIC_CONTACT_EMAIL` or through [dhirajnavghare.com](https://dhirajnavghare.com) with:
- Affected route, package, or component
- Reproduction steps or proof of concept (non-destructive)
- Potential impact

Initial acknowledgement target: **72 hours**. Critical issues affecting authentication, secrets, or RCE are prioritized for immediate mitigation.

## 3. Dependency Update & Vulnerability Response Policy

- **Dependabot** checks `npm` and GitHub Actions weekly every Monday.
- **CI Security Gate** (`.github/workflows/ci-security.yml`) runs `npm audit --omit=dev --audit-level=high`, `npm audit --audit-level=critical`, Gitleaks secret scanning, and CodeQL SAST on every push/PR and weekly schedule.
- **SLA targets:**
  - Critical (CVSS 9.0+ / actively exploited): patch or mitigate within **48 hours**
  - High (CVSS 7.0–8.9): patch within **7 days**
  - Moderate: patch in next scheduled release cycle or targeted override after compatibility verification
  - Never run `npm audit fix --force` blindly or downgrade packages to silence warnings.

## 4. Secret Management & Rotation

- Store all secrets (`SESSION_SECRET`, `CRON_SECRET`, `MYSQL_PASSWORD`, `GEMINI_API_KEY`) strictly in server-side Hostinger environment variables or local `.env.local` (gitignored).
- Never prefix secrets with `NEXT_PUBLIC_`, log them, or include them in URL query strings (use `x-goog-api-key` for Gemini API).
- Rotate `SESSION_SECRET`, `CRON_SECRET`, and `GEMINI_API_KEY` immediately if exposure is suspected (`openssl rand -hex 32`), and revoke active `admin_sessions` rows in MySQL after rotating `SESSION_SECRET`.
- Remove `ADMIN_BOOTSTRAP_PASSWORD` from runtime environment variables after initial admin creation.

## 5. Secure Engineering Standards

- Authorization, CSRF, and input validation MUST live inside API route handlers and Server Components (never rely solely on middleware/proxy).
- AI-generated content MUST NEVER auto-publish without explicit human review notes and approval (`auto_publish_enabled=false` by default).
- All outbound HTTP fetches MUST use `validateSafeExternalUrl()`, HTTPS, `redirect: "error"`, timeouts, and response-size limits.
- Database access uses parameterized Drizzle ORM queries with `multipleStatements: false` and a least-privilege MySQL application user.
