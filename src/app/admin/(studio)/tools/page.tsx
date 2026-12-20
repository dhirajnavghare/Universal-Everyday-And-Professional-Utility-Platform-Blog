import { getReadyRepository } from "@/lib/repository";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ToolsSyncClient } from "@/components/admin/ToolsSyncClient";

export default async function AdminToolsPage() {
  const repo = await getReadyRepository();
  const [tools, articles] = await Promise.all([repo.listTools(), repo.listArticles()]);

  const articleCountByTool = new Map<string, number>();
  for (const a of articles) {
    for (const s of new Set([...(a.primaryToolSlug ? [a.primaryToolSlug] : []), ...a.toolSlugs])) {
      articleCountByTool.set(s, (articleCountByTool.get(s) ?? 0) + 1);
    }
  }

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          2. Tool Catalogue ({tools.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Verified catalogue of Dhiraj.app utilities, availability status, and linked guide counts.
        </p>
      </header>
      <ToolsSyncClient />
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Tool</th>
              <th className="p-3 font-semibold">Category</th>
              <th className="p-3 font-semibold">Source</th>
              <th className="p-3 font-semibold">Guides</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Last Verified</th>
            </tr>
          </thead>
          <tbody>
            {tools.map((t) => (
              <tr key={t.slug} className="border-b border-[var(--border)] last:border-0">
                <td className="p-3">
                  <a
                    href={t.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--accent)] hover:underline"
                  >
                    {t.name}
                  </a>
                  <p className="text-[11px] text-[var(--fg-subtle)]">{t.slug}</p>
                </td>
                <td className="p-3">{t.categorySlug}</td>
                <td className="p-3">{t.sourceMethod}</td>
                <td className="p-3 font-semibold">{articleCountByTool.get(t.slug) ?? 0}</td>
                <td className="p-3">
                  <StatusBadge status={t.availabilityStatus} />
                </td>
                <td className="p-3 text-[var(--fg-subtle)]">{formatDate(t.lastVerifiedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
