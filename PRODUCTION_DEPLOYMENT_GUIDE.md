# Production Deployment Guide — Hostinger Premium (Node.js + MySQL)

Dhiraj.blog is intentionally architected for **Hostinger Premium native Node.js hosting** with **MySQL** and **Hostinger Cron** — requiring zero Docker containers, Redis, PostgreSQL, or permanent worker daemons.

## 1. Pre-Deployment Checklist

1. Select **Node.js `24.24.0` LTS** (or `26.15.1+`) in Hostinger hPanel (matching `.nvmrc`).
2. Create a dedicated **least-privilege MySQL database user** (no `SUPER`, `FILE`, or cross-database grants).
3. Configure all mandatory environment variables from `.env.production.example` in hPanel (`NODE_ENV=production`, `DB_MODE=mysql`, `MYSQL_*`, `SESSION_SECRET`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL=https://dhiraj.blog`, `NEXT_PUBLIC_APP_URL=https://dhiraj.app`).
4. Ensure HTTPS/TLS certificate is issued and forced redirect HTTP → HTTPS is enabled on `dhiraj.blog`.

## 2. Build & Database Initialization

```bash
npm ci
npm run preflight -- --strict-prod
npm run content:check
npm run verify
```

Run database schema migration and idempotent seed (creates 6 content categories, 85 verified tools, 102 guides [101 `PUBLISHED`, 1 `EDITOR_REVIEW`], 25 topic ideas, and starter asset licences):

```bash
npm run db:migrate
npm run db:seed
```

Create the initial owner account (then immediately remove `ADMIN_BOOTSTRAP_*` from hPanel):

```bash
ADMIN_BOOTSTRAP_EMAIL="owner@example.com" \
ADMIN_BOOTSTRAP_PASSWORD="<strong-unique-16+-char-password>" \
ADMIN_BOOTSTRAP_NAME="Dhiraj Navghare" \
npm run db:create-admin
```

## 3. Hostinger Cron Setup (Finite Bounded Batch)

Configure a Hostinger Cron job (e.g., every 15 or 30 minutes) issuing an authenticated `POST`:

```bash
curl -fsS -X POST "https://dhiraj.blog/api/cron/process?batch=3" \
  -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Length: 0"
```

## 4. Post-Deployment Smoke Test

```bash
npm run smoke -- https://dhiraj.blog
```

Confirm all **23/23** assertions pass, including `200 /api/health`, `200 /api/ready`, CSP excluding `'unsafe-eval'`, HSTS header, `307 /admin`, `404` on unknown guide slug, `401` on `/api/admin/topics`, and `401` on unauthenticated `POST /api/cron/process`.

## 5. Reciprocal `dhiraj.app` Integration

After `dhiraj.blog` is live, copy `data/tool-guide-map.json` (85 verified tool → guide mappings) into `dhiraj.app` to render contextual *"Learn how this tool works"* links on tool pages.
