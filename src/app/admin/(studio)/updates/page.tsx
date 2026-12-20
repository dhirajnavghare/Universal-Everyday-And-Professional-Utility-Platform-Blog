import Link from "next/link";
import { getReadyRepository } from "@/lib/repository";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/StatusBadge";

function isOlderThan180Days(iso: string, nowMs: number): boolean {
  return nowMs - new Date(iso).getTime() > 180 * 86_400_000;
}

export default async function AdminUpdatesPage() {
  const repo = await getReadyRepository();
  const [articles, tools] = await Promise.all([repo.listArticles(), repo.listTools()]);
  const toolMap = new Map(tools.map((t) => [t.slug, t]));
  const currentTimeMs = new Date().getTime();

  const needsAttention = articles.filter((a) => {
    if (a.status === "NEEDS_UPDATE") return true;
    const hasUnavailableTool = a.toolSlugs.some(
      (slug) => toolMap.get(slug)?.availabilityStatus !== "active"
    );
    if (hasUnavailableTool) return true;
    return isOlderThan180Days(a.lastVerifiedAt ?? a.updatedAt, currentTimeMs);
  });

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          10. Content Updates ({needsAttention.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Flags guides marked NEEDS_UPDATE, referencing unavailable Dhiraj.app tools, or unverified
          for 180+ days.
        </p>
      </header>
      <div className="ed-card p-5">
        {needsAttention.length === 0 ? (
          <p className="text-sm text-[var(--success)] font-medium">
            All guides reference active verified tools and are recently verified.
          </p>
        ) : (
          <ul className="space-y-3 text-xs">
            {needsAttention.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3 last:border-0"
              >
                <div>
                  <Link
                    href={`/admin/drafts/${a.id}`}
                    className="font-semibold text-[var(--accent)] hover:underline"
                  >
                    {a.title}
                  </Link>
                  <p className="text-[var(--fg-subtle)]">
                    Last verified: {formatDate(a.lastVerifiedAt ?? a.updatedAt)}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
