import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Search } from "lucide-react";
import { getReadyRepository } from "@/lib/repository";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { formatDate, getArticleUrlPath } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TrackedToolLink } from "@/components/TrackedToolLink";

export const dynamic = "force-dynamic";

export const metadata = buildSiteMetadata({
  title: "Verified Dhiraj.app Tool Catalogue | Dhiraj.blog",
  description:
    "Browse the verified catalogue of free, browser-first tools on Dhiraj.app paired with their companion educational guides on Dhiraj.blog.",
  path: "/tools",
});

export default async function ToolsCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const repo = await getReadyRepository();
  const [toolCategories, allActiveTools, publishedArticles] = await Promise.all([
    repo.listToolCategories(),
    repo.listTools({ status: "active" }),
    repo.listArticles({ status: "PUBLISHED" }),
  ]);

  const countByCat = new Map<string, number>();
  for (const t of allActiveTools) {
    countByCat.set(t.categorySlug, (countByCat.get(t.categorySlug) ?? 0) + 1);
    for (const sc of t.secondaryCategories) {
      countByCat.set(sc, (countByCat.get(sc) ?? 0) + 1);
    }
  }

  const qLower = (sp.q ?? "").trim().toLowerCase();
  const tools = allActiveTools.filter((t) => {
    if (
      sp.category &&
      t.categorySlug !== sp.category &&
      !t.secondaryCategories.includes(sp.category)
    ) {
      return false;
    }
    if (!qLower) return true;
    return `${t.name} ${t.slug} ${t.description} ${t.keywords.join(" ")}`
      .toLowerCase()
      .includes(qLower);
  });

  const catMap = Object.fromEntries(toolCategories.map((c) => [c.slug, c.name]));
  const guideBySlug = new Map(publishedArticles.map((a) => [a.slug, a]));
  const { loadToolGuideMap } = await import("@/lib/content/tool-guide-map");
  const curatedMap = loadToolGuideMap();
  const guidesByTool = new Map<string, typeof publishedArticles>();
  for (const a of publishedArticles) {
    for (const slug of new Set([
      ...(a.primaryToolSlug ? [a.primaryToolSlug] : []),
      ...a.toolSlugs,
    ])) {
      const list = guidesByTool.get(slug) ?? [];
      list.push(a);
      guidesByTool.set(slug, list);
    }
  }
  for (const [toolSlug, list] of guidesByTool.entries()) {
    const mapped = curatedMap.get(toolSlug);
    list.sort((a, b) => {
      const aScore =
        mapped?.guideSlug === a.slug
          ? 0
          : a.primaryToolSlug === toolSlug
            ? 1
            : mapped?.categoryGuideSlug === a.slug
              ? 2
              : 3;
      const bScore =
        mapped?.guideSlug === b.slug
          ? 0
          : b.primaryToolSlug === toolSlug
            ? 1
            : mapped?.categoryGuideSlug === b.slug
              ? 2
              : 3;
      return aScore - bScore;
    });
  }
  // Ensure dedicated + category guide always show even if a newly synced map entry wasn't in toolSlugs
  for (const [toolSlug, entry] of curatedMap.entries()) {
    const list = guidesByTool.get(toolSlug) ?? [];
    const dedicated = guideBySlug.get(entry.guideSlug);
    if (dedicated && !list.some((g) => g.slug === dedicated.slug)) list.unshift(dedicated);
    const catGuide = entry.categoryGuideSlug ? guideBySlug.get(entry.categoryGuideSlug) : undefined;
    if (catGuide && !list.some((g) => g.slug === catGuide.slug)) list.push(catGuide);
    guidesByTool.set(toolSlug, list);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Dhiraj.app Tool Catalogue" }]} />

      <header className="mb-8">
        <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">
          Verified Dhiraj.app Tool Catalogue
        </h1>
        <p className="mt-2 max-w-3xl text-[var(--fg-muted)]">
          Every link below maps strictly to an active, verified utility on{" "}
          <strong>dhiraj.app</strong> (synchronised via official machine-readable endpoints — never
          invented or scraped).
        </p>

        <form method="get" action="/tools" className="mt-5 flex max-w-lg gap-2">
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Search tools (e.g. JSON, PDF, percentage, GPA)..."
            aria-label="Search tools"
            className="flex-1"
          />
          {sp.category && <input type="hidden" name="category" value={sp.category} />}
          <button type="submit" className="ed-btn-primary">
            <Search className="h-4 w-4" />
            Filter
          </button>
        </form>
      </header>

      <div className="mb-7 flex flex-wrap gap-2">
        <Link
          href="/tools"
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
            !sp.category
              ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--accent)]"
          }`}
        >
          All ({allActiveTools.length})
        </Link>
        {toolCategories.map((c) => (
          <Link
            key={c.slug}
            href={`/tools?category=${encodeURIComponent(c.slug)}`}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              sp.category === c.slug
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--accent)]"
            }`}
          >
            {c.shortName} ({countByCat.get(c.slug) ?? 0})
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => {
          const guides = guidesByTool.get(tool.slug) ?? [];
          return (
            <div key={tool.slug} className="ed-card flex flex-col p-5">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="rounded-md bg-[var(--surface-muted)] px-2 py-0.5 font-medium text-[var(--fg-muted)]">
                  {catMap[tool.categorySlug] ?? tool.categorySlug}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--success)] font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </span>
              </div>

              <h2 className="font-editorial text-lg font-bold text-[var(--fg)]">{tool.name}</h2>
              <p className="mt-1.5 flex-1 text-sm text-[var(--fg-muted)]">{tool.description}</p>

              {guides.length > 0 && (
                <div className="mt-3 border-t border-[var(--border)] pt-3">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
                    Companion Guides
                  </p>
                  <ul className="space-y-1">
                    {guides.slice(0, 2).map((g) => (
                      <li key={g.id}>
                        <Link
                          href={getArticleUrlPath(g.routePrefix, g.slug)}
                          className="text-xs font-medium text-[var(--accent)] hover:underline"
                        >
                          {g.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                <span className="text-[var(--fg-subtle)]">
                  Checked {formatDate(tool.lastVerifiedAt)}
                </span>
                <TrackedToolLink
                  href={tool.url}
                  toolSlug={tool.slug}
                  categorySlug={tool.categorySlug}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                >
                  Open tool
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </TrackedToolLink>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
