# Production Operations Runbook

## 1. Routine Operations

| Task | Frequency | Command / Path |
| --- | --- | --- |
| Cron queue batch + scheduled publish + analytics prune | Every 15–30 min | `POST /api/cron/process?batch=3` (Bearer `$CRON_SECRET`) |
| Check Dhiraj.app tool sync | Weekly | `npm run tools:sync` or `/admin/tools` |
| Review new tool coverage & links | On tool changes | `npm run content:map && npm run content:check` |
| Off-server MySQL backup verification | Monthly | `mysqldump` + restore into staging DB |
| Dependency & security audit review | Weekly | GitHub Actions `CI & Security` + `npm audit --omit=dev` |

## 2. Common Incidents & Response

### `/api/ready` returns `503`
- Check structured JSON logs for `env_validation_failed` or `readiness_check` (`durableStorageOk: false`).
- Verify `MYSQL_HOST`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `DB_MODE=mysql`, and `SESSION_SECRET` (>= 32 chars) in Hostinger hPanel.
- Confirm MySQL service is running and accepts connections from the Node app host.

### `POST /api/cron/process` returns `503` or `401`
- `503`: `CRON_SECRET` is unset or shorter than 16 chars in hPanel.
- `401`: Hostinger Cron `Authorization: Bearer <token>` does not match `CRON_SECRET` (rotate if suspected leaked).

### Sudden AI Cost Spike or Unwanted Drafts
- Immediately set `ai_paused = true` in `/admin/settings` (or `GEMINI_PAUSED=true`).
- Review token spend in `/admin/ai-usage` and lower `daily_token_budget` if needed.
- Note: `auto_publish_enabled` defaults strictly to `false` so no AI draft ever publishes without human approval.

### Admin Locked Out / Rate-Limited
- Login allows 10 attempts/15 min per IP and 8/15 min per email; wait 15 minutes for automatic reset.
- Verify account `active = true` via owner account or direct MySQL query (never disable last active owner).
- Rotate `SESSION_SECRET` and restart Node to force-invalidate state if compromise is suspected.
