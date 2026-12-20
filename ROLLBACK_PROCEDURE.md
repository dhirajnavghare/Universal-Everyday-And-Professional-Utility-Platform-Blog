# Rollback Procedure

## 1. Application Code Rollback (Zero Data Loss)

1. Identify the last known-good Git commit or release tag.
2. In Hostinger hPanel (or Git deployment branch), roll back / redeploy the previous release commit.
3. Rebuild & restart cleanly:
   ```bash
   npm ci
   npm run build
   ```
4. Verify recovery immediately:
   ```bash
   npm run smoke -- https://dhiraj.blog
   curl -fsS https://dhiraj.blog/api/ready
   ```

## 2. Database Rollback Safeguards

- Prefer **additive, backward-compatible migrations** so rolling back app code works against the newer schema cleanly.
- Always capture a fresh `mysqldump` + SHA-256 checksum **before** running any schema migration.
- Never run destructive `DROP TABLE` / `DROP COLUMN` migrations during a standard code deploy.
- If a migration corrupted data, pause Hostinger Cron, switch app to maintenance, verify checksum of the pre-deploy `mysqldump`, restore cleanly into MySQL, re-verify `/api/ready`, and resume Cron.

## 3. Content / Editorial Rollback

- Every article edit stores a full snapshot inside `article_revisions`.
- Admins can compare revisions and revert any published guide directly in `/admin/drafts/[id]`, or unpublish immediately back to draft status without redeploying code.
- If an AI generation run misbehaves, flip `ai_paused = true` in `/admin/settings` (or `GEMINI_PAUSED=true` in hPanel) to halt all outbound Gemini calls immediately without taking down the public blog.
