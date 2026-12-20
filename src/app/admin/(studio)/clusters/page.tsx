import { getReadyRepository } from "@/lib/repository";

export default async function AdminClustersPage() {
  const repo = await getReadyRepository();
  const [clusters, topics, articles] = await Promise.all([
    repo.listTopicClusters(),
    repo.listTopics(),
    repo.listArticles(),
  ]);

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          4. Topic Clusters ({clusters.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Hub-and-spoke coverage tracking to prevent thin keyword variations and cannibalization.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clusters.map((c) => {
          const tCount = topics.filter((t) => t.clusterId === c.id).length;
          const aCount = articles.filter(
            (a) =>
              a.clusterId === c.id || (c.primaryToolSlug && a.primaryToolSlug === c.primaryToolSlug)
          ).length;
          return (
            <div key={c.id} className="ed-card p-5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                {c.categorySlug}
              </p>
              <h2 className="font-editorial text-lg font-bold text-[var(--fg)]">{c.title}</h2>
              <p className="text-xs text-[var(--fg-muted)]">{c.description}</p>
              <div className="flex gap-3 pt-2 text-xs text-[var(--fg-subtle)]">
                <span>
                  Topics: <strong>{tCount}</strong>
                </span>
                <span>
                  Guides: <strong>{aCount}</strong>
                </span>
              </div>
              {c.primaryToolSlug && (
                <p className="font-mono text-[11px] text-[var(--fg-subtle)]">
                  tool: {c.primaryToolSlug}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
