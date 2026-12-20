# Monitoring, Logging & Alerting Guide

## 1. Structured JSON Logging (`src/lib/logger.ts`)

All server lifecycle, readiness, cron, login, user-mutation, and error logs emit single-line JSON containing `timestamp`, `level`, `service: "dhiraj-blog"`, `event`, optional `requestId` (`X-Request-Id` header propagated safely), `durationMs`, and redacted `meta`. Sensitive keys (passwords, tokens, cookies, API keys) are redacted automatically.

## 2. Health & Readiness Endpoints

| Endpoint | Purpose | Expected Healthy Status | Cache-Control |
| --- | --- | --- | --- |
| `GET /api/health` | Lightweight liveness probe (`requestId` + `timestamp`, zero secrets) | `200 OK` | `no-store` |
| `GET /api/ready` | Full readiness: env validation + MySQL ping + durable-storage guard in prod | `200 OK` (`503` if degraded/misconfigured) | `no-store` |

## 3. Key Logged Operational Events

- `startup_validation_ok` / `env_validation_warning` / `env_validation_failed`
- `unhandled_rejection` / `uncaught_exception` / `graceful_shutdown_started` / `graceful_shutdown_pool_closed`
- `readiness_check` / `health_check_failed`
- `cron_batch_completed` / `cron_unauthorized` / `cron_batch_failed`
- `admin_login_succeeded` / `admin_login_failed` / `admin_login_rate_limited` / `admin_login_email_rate_limited`
- `admin_user_updated` / `admin_manual_job_run`

## 4. Recommended Alert Thresholds

| Signal | Threshold | Severity | Action |
| --- | --- | --- | --- |
| `/api/ready` or `/api/health` | Non-200 for 2 consecutive 1-min checks | **Critical** | Check Hostinger Node status, MySQL reachability, env vars |
| `5xx` error logs (`*_failed`) | `>= 5` events in 5 minutes | **High** | Correlate `requestId`, check DB pool & recent deploy |
| `cron_batch_completed` missing | No success event in `> 90` minutes | **Medium** | Verify Hostinger Cron job schedule & `CRON_SECRET` |
| `admin_login_failed` / `cron_unauthorized` | `>= 10` events in 15 minutes | **Medium** | Review IP rate limits & rotate compromised `CRON_SECRET` |
| Gemini daily budget / `ai_paused` | Daily usage `>= 85%` of budget | **Low** | Review `/admin/ai-usage` before queue auto-pauses |
| Disk / MySQL storage | `>= 80%` plan quota | **Medium** | Prune old analytics beyond `analytics_retention_days` (180d) |
