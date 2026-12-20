import { getMysqlPool, isMysqlConfigured } from "@/db/mysql";
import { processScheduledAndQueuedJobs } from "@/lib/jobs/processor";
import { getReadyRepository } from "@/lib/repository";

async function main() {
  const batchSize = Number(process.argv[2] || "3");
  const repo = await getReadyRepository();
  const summary = await processScheduledAndQueuedJobs(repo, { batchSize });
  console.log(JSON.stringify(summary, null, 2));
  if (isMysqlConfigured()) await getMysqlPool().end();
}

main().catch((err) => {
  console.error("Cron run failed:", err);
  process.exit(1);
});
