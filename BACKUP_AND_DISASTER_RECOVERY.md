# Backup & Disaster Recovery Procedure

## 1. Targets (RPO & RTO)

- **RPO (Recovery Point Objective):** **24 hours** (daily automated MySQL backup + Hostinger automatic backups; trigger extra manual dump before any schema change or major release).
- **RTO (Recovery Time Objective):** **< 60 minutes** to restore a healthy `dhiraj.blog` instance on fresh Hostinger hosting from Git + encrypted off-server MySQL dump.

## 2. What to Back Up

1. **MySQL database** (all 22 tables, incl. `articles`, `article_revisions`, `editorial_reviews`, `asset_licences`, `system_settings`).
2. **Git repository** (source code, `drizzle/0000_init.sql`, `data/dhiraj-app-catalogue.snapshot.json`, `data/tool-guide-map.json`, `src/lib/seed-data/**`).
3. **Production environment secrets** stored securely inside an encrypted password manager / vault (never in plain Git or unencrypted email).

## 3. MySQL Backup & Restore Commands (Production)

```bash
# Daily compressed dump (store off-server encrypted, retain 30 daily + 12 monthly)
mysqldump --single-transaction --routines --triggers \
  -h "$MYSQL_HOST" -P "$MYSQL_PORT" -u "$MYSQL_USER" -p "$MYSQL_DATABASE" \
  | gzip -9 > "dhiraj-blog-$(date -u +%Y%m%dT%H%M%SZ).sql.gz"
sha256sum dhiraj-blog-*.sql.gz > dhiraj-blog-checksums.sha256

# Restore into a NON-PRODUCTION verification DB first
sha256sum -c dhiraj-blog-checksums.sha256
gunzip -c dhiraj-blog-<timestamp>.sql.gz | mysql -h "$TEST_HOST" -u "$TEST_USER" -p "$TEST_DB"
```

*(Hostinger also supports scheduled hPanel MySQL backups — download an off-server encrypted copy monthly.)*

## 4. Verified Local File-Mode Backup & Restore Drill (`2026-12-20`)

Hardened [src/scripts/backup-data.ts](file:///Users/dhirajnavghare/Developer/Universal-Everyday-And-Professional-Utility-Platform-Blog/src/scripts/backup-data.ts) with `crypto.timingSafeEqual` SHA-256 verification, exact `originalBytes` verification, and a `64 MiB` `gunzip` decompression guard.

Executed drill against the fresh 102-guide database (`.local-data/dhiraj-blog-db.json`):
- **Original bytes:** `1,514,812`
- **Compressed gzip bytes:** `337,137` (**`77.7%`** savings)
- **SHA-256 verified restore:** `11427a6952179163...`
- **Byte-for-byte `cmp -s` verification:** **`OK`**
- **Tampered checksum & size tests:** Both rejected in `tests/production-readiness.test.ts`.

*Pending condition:* Execute one live `mysqldump` → non-production MySQL restore test once Hostinger MySQL is provisioned.
