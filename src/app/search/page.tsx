import Link from "next/link";
import { Search, Wrench } from "lucide-react";
import { getReadyRepository } from "@/lib/repository";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { ArticleCard } from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const dynamic = "force-dynamic";

export const metadata = buildSiteMetadata({
  title: "Search Guides | Dhiraj.blog",
  description:
    "Search educational guides, math explanations, developer tutorials, and companion tools on Dhiraj.blog.",
  path: "/search",
  noindex: true,
});

const SUGGESTED_TOPICS = [
  "EMI",
  "Compound Interest",
  "Percentage",
  "JSON",
  "Base64",
  "Regex",
  "PDF",
  "GPA",
  "Marathi",
];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim();
  const repo = await getReadyRepository();
  const [categories, results] = await Promise.all([
    repo.listContentCategories(),
    query ? repo.listArticles({ status: "PUBLISHED", query, limit: 30 }) : Promise.resolve([]),
  ]);
  const catNameMap = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      {query && <AnalyticsTracker eventType="search_query" searchQuery={query} />}

      <p className="editorial-kicker">Archive Search</p>
      <h1 className="mt-1 font-editorial text-4xl font-bold tracking-tight text-[var(--fg)]">
        Search the Knowledge Hub
      </h1>
      <form method="get" action="/search" className="mt-6 flex max-w-2xl gap-2">
        <input
          type="search"
          name="q"
          defaultValue={query}
          autoFocus={!query}
          placeholder="Search EMI, JSON, working days, PDF, GPA, Marathi..."
          aria-label="Search query"
          className="flex-1"
        />
        <button type="submit" className="ed-btn-primary">
          <Search className="h-4 w-4" />
          Search
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--fg-subtle)]">Popular topics:</span>
        {SUGGESTED_TOPICS.map((term) => (
          <Link
            key={term}
            href={`/search?q=${encodeURIComponent(term)}`}
            className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--fg-muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]"
          >
            {term}
          </Link>
        ))}
      </div>

      {query ? (
        <div className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--fg)] pb-2.5 text-sm">
            <p className="text-[var(--fg-muted)]">
              <strong className="text-[var(--fg)]">{results.length}</strong> result
              {results.length === 1 ? "" : "s"} for “{query}”
            </p>
            <Link
              href={`/tools?q=${encodeURIComponent(query)}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              <Wrench className="h-3.5 w-3.5" />
              Search Dhiraj.app tools for “{query}”
            </Link>
          </div>
          {results.length === 0 ? (
            <div className="py-10 text-center text-[var(--fg-muted)]">
              <p>
                No matching guides yet. Try a broader term like <em>interest</em>, <em>JSON</em>,{" "}
                <em>PDF</em>, or <em>percentage</em>.
              </p>
              <Link
                href={`/tools?q=${encodeURIComponent(query)}`}
                className="ed-btn-secondary mt-5 text-xs"
              >
                <Wrench className="h-3.5 w-3.5" />
                Check verified Dhiraj.app tools
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {results.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  categoryName={catNameMap[article.categorySlug]}
                  variant="horizontal"
                />
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
