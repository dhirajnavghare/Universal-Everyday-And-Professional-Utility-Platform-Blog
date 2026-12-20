import { isMysqlConfigured } from "@/db/mysql";
import { FileBlogRepository } from "./file-repo";
import { MySqlBlogRepository } from "./mysql-repo";
import type { BlogRepository } from "./types";

let repoInstance: BlogRepository | null = null;
let bootstrapPromise: Promise<void> | null = null;

export function getRepository(): BlogRepository {
  if (!repoInstance) {
    repoInstance = isMysqlConfigured() ? new MySqlBlogRepository() : new FileBlogRepository();
  }
  return repoInstance;
}

/**
 * Ensures initial seed data (verified 85-tool Dhiraj.app catalogue, 6 content categories,
 * default settings, asset licences, and starter guides) is populated on first run when
 * operating in local file-fallback mode. In MySQL mode, operators run `npm run db:seed`.
 */
export async function getReadyRepository(): Promise<BlogRepository> {
  const repo = getRepository();
  if (repo.mode === "file") {
    if (!bootstrapPromise) {
      bootstrapPromise = (async () => {
        const categories = await repo.listContentCategories();
        const tools = await repo.listTools();
        if (categories.length === 0 || tools.length === 0) {
          const { runSeed } = await import("@/lib/seed-data/seed-runner");
          await runSeed(repo, { silent: true });
        }
      })().catch((err) => {
        bootstrapPromise = null;
        throw err;
      });
    }
    await bootstrapPromise;
  }
  return repo;
}

export function resetRepositoryForTests(custom?: BlogRepository | null): void {
  repoInstance = custom ?? null;
  bootstrapPromise = null;
}

export type { BlogRepository, ArticleFilter, AnalyticsSummary } from "./types";
