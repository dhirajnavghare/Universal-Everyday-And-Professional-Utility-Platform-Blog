import Link from "next/link";
import { getReadyRepository } from "@/lib/repository";

export default async function AdminSeoPage() {
  const repo = await getReadyRepository();
  const [articles, minWordsRaw] = await Promise.all([
    repo.listArticles(),
    repo.getSystemSetting("min_word_count"),
  ]);
  const minWords = Number(minWordsRaw || "650");
  const published = articles.filter((a) => a.status === "PUBLISHED");
  const issues = published.filter(
    (a) =>
      a.seoTitle.length > 68 ||
      a.metaDescription.length < 100 ||
      a.metaDescription.length > 170 ||
      a.wordCount < Math.min(minWords, 300) ||
      a.faqs.length === 0
  );

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">11. SEO Monitoring</h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Metadata health, thin-content checks, canonical sitemap coverage, and structured-data
          readiness.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Indexable Published URLs</p>
          <p className="mt-1 font-editorial text-3xl font-bold">{published.length}</p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Metadata / Length Warnings</p>
          <p className="mt-1 font-editorial text-3xl font-bold text-[var(--warm)]">
            {issues.length}
          </p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Discovery Endpoints</p>
          <p className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-[var(--accent)]">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">
              sitemap.xml
            </a>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer">
              robots.txt
            </a>
            <a href="/feed.xml" target="_blank" rel="noopener noreferrer">
              feed.xml
            </a>
            <a href="/llms.txt" target="_blank" rel="noopener noreferrer">
              llms.txt
            </a>
          </p>
        </div>
      </div>

      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Guide</th>
              <th className="p-3 font-semibold">SEO Title Len</th>
              <th className="p-3 font-semibold">Meta Desc Len</th>
              <th className="p-3 font-semibold">Words</th>
              <th className="p-3 font-semibold">FAQs</th>
            </tr>
          </thead>
          <tbody>
            {published.map((a) => (
              <tr key={a.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-3">
                  <Link
                    href={`/admin/drafts/${a.id}`}
                    className="font-semibold text-[var(--accent)] hover:underline"
                  >
                    {a.title}
                  </Link>
                </td>
                <td
                  className={`p-3 ${a.seoTitle.length > 68 ? "text-[var(--warm)] font-semibold" : ""}`}
                >
                  {a.seoTitle.length}
                </td>
                <td
                  className={`p-3 ${a.metaDescription.length < 100 || a.metaDescription.length > 170 ? "text-[var(--warm)] font-semibold" : ""}`}
                >
                  {a.metaDescription.length}
                </td>
                <td className="p-3">{a.wordCount}</td>
                <td className="p-3">{a.faqs.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
