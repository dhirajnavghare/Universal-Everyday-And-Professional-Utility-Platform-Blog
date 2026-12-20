# Environment Configuration Reference

Template file: [.env.production.example](file:///Users/dhirajnavghare/Developer/Universal-Everyday-And-Professional-Utility-Platform-Blog/.env.production.example). Never commit `.env` or real credentials to Git.

## Mandatory Production Variables

| Variable | Validation Rule (`src/lib/env.ts`) | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `production` | Enables secure cookies, disables `'unsafe-eval'` CSP, enforces strict checks |
| `NEXT_PUBLIC_SITE_URL` | Valid HTTPS origin | Canonical URLs, sitemap, RSS, Open Graph (`https://dhiraj.blog`) |
| `NEXT_PUBLIC_APP_URL` | Valid HTTPS origin | Verified Dhiraj.app tool origin (`https://dhiraj.app`) |
| `DB_MODE` | `mysql` (recommended) | Selects MySQL vs file fallback (`ALLOW_FILE_REPO_IN_PROD=true` required for file mode in `/api/ready`) |
| `MYSQL_HOST`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` | Required when `DB_MODE=mysql` | Least-privilege MySQL connection (`MYSQL_PORT` default `3306`, `MYSQL_SSL=true` if TLS enforced) |
| `SESSION_SECRET` | `>= 32` chars (`openssl rand -hex 32`) | Server-side session/auth secret hygiene |
| `CRON_SECRET` | `>= 16` chars (`openssl rand -hex 32`) | Bearer token for `POST /api/cron/process` (`503` if unset) |

## Optional Variables

| Variable | Default | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | unset | Server-side only (`x-goog-api-key` header); dry-run mode when empty |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Configurable model ID |
| `GEMINI_DAILY_TOKEN_BUDGET` | `100000` | Daily UTC token ceiling |
| `GEMINI_MAX_ARTICLE_TOKENS` | `16000` | Per-article generation cap |
| `GEMINI_PAUSED` | `false` | Kill-switch pausing outbound AI calls |
| `DHIRAJ_APP_MCP_URL` / `DHIRAJ_APP_LLMS_URL` | official `dhiraj.app` URLs | Approved read-only sync endpoints |
| `NEXT_PUBLIC_CONTACT_EMAIL` | empty | Optional public address on `/contact` |
| `ALLOW_FILE_REPO_IN_PROD` | unset (`false`) | Explicit opt-in only for non-MySQL smoke testing; never enable for durable Hostinger prod |

## Secret Generation & Hygiene

- Generate `SESSION_SECRET` and `CRON_SECRET` independently via `openssl rand -hex 32`.
- Delete `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, and `ADMIN_BOOTSTRAP_NAME` immediately after running `npm run db:create-admin`.
- All timestamps use **UTC ISO-8601** (`timezone: "Z"` on MySQL pool).
