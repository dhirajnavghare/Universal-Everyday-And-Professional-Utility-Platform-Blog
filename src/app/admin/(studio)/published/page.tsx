import Link from "next/link";
import { getReadyRepository } from "@/lib/repository";
import { formatDate, getArticleUrlPath } from "@/lib/utils";

export default async function AdminPublishedPage() {
  const repo = await getReadyRepository();
  const [published, analytics] = await Promise.all([
    repo.listArticles({ status: "PUBLISHED" }),
    repo.getAnalyticsSummary(),
  ]);
  const statsMap = new Map(analytics.topArticles.map((s) => [s.slug, s]));

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          9. Published Articles ({published.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Live guides with verified URLs, human approver provenance, views, and companion tool
          clicks.
        </p>
      </header>
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Guide</th>
              <th className="p-3 font-semibold">Approved By</th>
              <th className="p-3 font-semibold">Published</th>
              <th className="p-3 font-semibold">Views</th>
              <th className="p-3 font-semibold">Tool Clicks</th>
              <th className="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {published.map((a) => {
              const st = statsMap.get(a.slug);
              return (
                <tr key={a.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-3">
                    <a
                      href={getArticleUrlPath(a.routePrefix, a.slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[var(--accent)] hover:underline"
                    >
                      {a.title}
                    </a>
                    <p className="font-mono text-[10px] text-[var(--fg-subtle)]">
                      {getArticleUrlPath(a.routePrefix, a.slug)}
                    </p>
                  </td>
                  <td className="p-3">{a.approvedByName ?? "—"}</td>
                  <td className="p-3">{formatDate(a.publishedAt)}</td>
                  <td className="p-3">{st?.views ?? 0}</td>
                  <td className="p-3">{st?.toolClicks ?? 0}</td>
                  <td className="p-3">
                    <Link
                      href={`/admin/drafts/${a.id}`}
                      className="font-semibold text-[var(--accent)] hover:underline"
                    >
                      Edit / Unpublish
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
