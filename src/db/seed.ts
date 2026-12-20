import { getMysqlPool, isMysqlConfigured } from "./mysql";
import { getRepository } from "@/lib/repository";
import { runSeed } from "@/lib/seed-data/seed-runner";

async function main() {
  const repo = getRepository();
  console.log(`Seeding Dhiraj.blog using storage mode: ${repo.mode}`);
  await runSeed(repo);
  if (isMysqlConfigured()) {
    await getMysqlPool().end();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
