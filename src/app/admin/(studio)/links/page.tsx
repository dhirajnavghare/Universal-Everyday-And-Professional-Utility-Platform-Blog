import { getReadyRepository } from "@/lib/repository";
import { formatDate } from "@/lib/utils";
import { LinksClient } from "@/components/admin/LinksClient";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function AdminLinksPage() {
  const repo = await getReadyRepository();
  const [links, articles] = await Promise.all([repo.listInternalLinks(), repo.listArticles()]);
  const artMap = Object.fromEntries(articles.map((a) => [a.id, a.slug]));

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          12. Internal Link Management ({links.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Shared link graph connecting Dhiraj.blog guides and verified Dhiraj.app tools.
        </p>
      </header>
      <LinksClient />
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Source Guide</th>
              <th className="p-3 font-semibold">Anchor Text</th>
              <th className="p-3 font-semibold">Type</th>
              <th className="p-3 font-semibold">Target URL</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Checked</th>
            </tr>
          </thead>
          <tbody>
            {links.map((l) => (
              <tr key={l.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-3 font-mono text-[11px]">
                  {artMap[l.sourceArticleId] ?? l.sourceArticleId}
                </td>
                <td className="p-3">{l.anchorText}</td>
                <td className="p-3">{l.targetType}</td>
                <td className="p-3 font-mono text-[11px]">{l.targetUrl}</td>
                <td className="p-3">
                  <StatusBadge status={l.status} />
                </td>
                <td className="p-3 text-[var(--fg-subtle)]">{formatDate(l.lastCheckedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
