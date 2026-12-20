# Hostinger Premium Deployment Guide — Dhiraj.blog

Dhiraj.blog is architected specifically for **Hostinger Premium Node.js Web App Hosting** with **MySQL** and **Hostinger Cron Jobs** — zero Docker, zero Redis, zero PostgreSQL, and zero permanent daemon workers.

## 1. Prerequisites

- GitHub repository pushed to branch `main`
- Hostinger Premium plan with Node.js **24.x** (matching `.nvmrc`)
- Hostinger MySQL database created in hPanel (**Databases → Management**)
- Optional: Google AI Studio / Gemini API key (`GEMINI_API_KEY`) — check current pricing, free-tier quotas, and data-handling terms at https://ai.google.dev/pricing before enabling in production

## 2. Configure Web App in Hostinger hPanel

1. Go to **hPanel → Websites → Add / Manage Web App**.
2. Connect this GitHub repository (`main` branch).
3. Set:
   - **Framework:** `Next.js`
   - **Node.js version:** `24.x`
   - **Package manager:** `npm`
   - **Build command:** `npm run build`
   - **Start command:** `npm run start`
4. Add environment variables (copy names from `.env.example`):
   - `NEXT_PUBLIC_SITE_URL=https://dhiraj.blog`
   - `NEXT_PUBLIC_APP_URL=https://dhiraj.app`
   - `NEXT_PUBLIC_CONTACT_EMAIL=<your-verified-email>`
   - `DB_MODE=mysql`
   - `MYSQL_HOST`, `MYSQL_PORT=3306`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_SSL=false`
   - `SESSION_SECRET=<output of openssl rand -hex 32>`
   - `CRON_SECRET=<output of openssl rand -hex 32>`
   - `GEMINI_API_KEY=<server-only key>` (optional until ready)
   - `GEMINI_MODEL=gemini-3.5-flash-lite`
   - `GEMINI_DAILY_TOKEN_BUDGET=100000`
   - `GEMINI_PAUSED=false`
5. Deploy and verify SSL/HTTPS is enabled for `dhiraj.blog` (redirect `www` → apex).

## 3. Apply MySQL Migrations, Seed Catalogue & Bootstrap Owner Account

Run once over SSH inside the Hostinger app directory (or locally pointing at the remote database):

```bash
npm run db:migrate      # Applies drizzle/0000_init.sql (all 22 MySQL tables)
npm run db:seed         # Seeds 6 categories, 85 verified Dhiraj.app tools, 22 starter guides, asset licences, initial topics
ADMIN_BOOTSTRAP_EMAIL=you@dhiraj.blog \
ADMIN_BOOTSTRAP_PASSWORD='UseAStrongUniquePassword16+' \
ADMIN_BOOTSTRAP_NAME='Dhiraj' \
npm run db:create-admin
```

Remove `ADMIN_BOOTSTRAP_PASSWORD` from environment variables afterward.

## 4. Configure Hostinger Cron Job (Finite Bounded Batches)

Instead of permanent background workers, schedule a finite Hostinger Cron job (e.g., every 15 or 30 minutes) calling either:

**Option A — Protected HTTP POST endpoint (recommended):**
```bash
curl -fsS -X POST "https://dhiraj.blog/api/cron/process?batch=3" \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

**Option B — Direct CLI inside Hostinger app directory:**
```bash
cd /path/to/app && npm run cron:run 3
```

Each run safely:
1. Publishes any `APPROVED` → `SCHEDULED` articles whose `publish_at` time has arrived.
2. Claims up to 3 pending AI/sync/quality jobs with database locking (`locked_by` / `locked_until`), retries with exponential backoff, and respects `ai_paused` + `daily_token_budget`.
3. Prunes expired anonymized analytics events past `analytics_retention_days` (default 180 days).

## 5. Reciprocal Dhiraj.app Integration Spec

Do **not** scrape Dhiraj.app HTML. Tool discovery uses Dhiraj.app's existing official endpoints:
- `GET https://dhiraj.app/llms.txt`
- `POST https://dhiraj.app/api/mcp` (`list_categories`)

For contextual links back from Dhiraj.app tool pages to Dhiraj.blog guides, Dhiraj.app can consume `https://dhiraj.blog/llms.txt` or maintain a simple optional slug map pointing verified tools to canonical guides (e.g. `/tools/json-formatter` → `https://dhiraj.blog/guides/what-is-json`).

## 6. Post-Deployment Verification Checklist

- [ ] `GET /api/health` returns `{"status":"ok","storageMode":"mysql","verifiedTools":85,...}`
- [ ] `/`, `/guides`, `/tools`, `/sitemap.xml`, `/robots.txt`, `/feed.xml`, `/llms.txt` return HTTP 200
- [ ] `/guides/how-emi-works`, `/guides/what-is-json`, `/technology/json-vs-xml`, `/marathi/digital-technology-basics` load cleanly
- [ ] `/admin` redirects unauthenticated users to `/admin/login`
- [ ] `/admin/tools` sync button succeeds via official `llms.txt` + MCP endpoints
- [ ] Verify AI drafts never publish without explicit human approval notes
- [ ] Review Gemini API free-tier privacy notice before sending any non-public notes
