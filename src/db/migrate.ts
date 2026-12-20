import path from "node:path";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { getDrizzleDb, getMysqlPool, isMysqlConfigured } from "./mysql";

async function main() {
  if (!isMysqlConfigured()) {
    console.log(
      "MYSQL_* environment variables are not configured; skipping SQL migration (local file fallback mode active)."
    );
    return;
  }

  const db = getDrizzleDb();
  const migrationsFolder = path.resolve(process.cwd(), "drizzle");
  console.log(`Applying Drizzle MySQL migrations from ${migrationsFolder}...`);
  await migrate(db, { migrationsFolder });
  console.log("MySQL migrations applied successfully.");
  await getMysqlPool().end();
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
