import { getMysqlPool, isMysqlConfigured } from "@/db/mysql";
import { syncDhirajAppCatalogue } from "@/lib/dhiraj-app/sync";
import { getReadyRepository } from "@/lib/repository";

async function main() {
  const mode = process.argv[2] === "snapshot" ? "snapshot" : "remote";
  const repo = await getReadyRepository();
  const diff = await syncDhirajAppCatalogue(repo, { mode });
  console.log(JSON.stringify(diff, null, 2));
  if (isMysqlConfigured()) await getMysqlPool().end();
}

main().catch((err) => {
  console.error("Tool sync failed:", err);
  process.exit(1);
});
