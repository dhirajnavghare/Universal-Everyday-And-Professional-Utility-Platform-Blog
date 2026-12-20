import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Globe2, Search, Wrench } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { getReadyRepository } from "@/lib/repository";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { ArticleCard } from "@/components/ArticleCard";

export const dynamic = "force-dynamic";

export const metadata = buildSiteMetadata({
  title: BRAND.fullTitle,
  description: BRAND.description,
  path: "/",
});

export default async function HomePage() {
  const repo = await getReadyRepository();
  const [categories, publishedArticles, tools, clusters] = await Promise.all([
    repo.listContentCategories(),
    repo.listArticles({ status: "PUBLISHED" }),
    repo.listTools({ status: "active" }),
    repo.listTopicClusters(),
  ]);

  const catNameMap: Record<string, string> = Object.fromEntries(
    categories.map((c) => [c.slug, c.name])
  );
  const countByCat = new Map<string, number>();
  for (const a of publishedArticles) {
    countByCat.set(a.categorySlug, (countByCat.get(a.categorySlug) ?? 0) + 1);
  }

  const leadArticle =
    publishedArticles.find((a) => a.slug === "how-emi-works") ?? publishedArticles[0];
  const rest = publishedArticles.filter((a) => a.id !== leadArticle?.id);
  const editorsPicks = rest.slice(0, 4);
  const deepDives = rest.slice(4, 10);
  const marathiGuides = publishedArticles.filter((a) => a.locale !== "en");
  const gridExplore = rest.slice(10, 16);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Masthead / Issue Ribbon */}
      <div className="editorial-double-rule mt-6 flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs text-[var(--fg-subtle)]">
        <span className="font-medium tracking-wide">
          <strong className="text-[var(--fg)]">Dhiraj.blog</strong> · Simple Digital Life
        </span>
        <span className="hidden sm:inline font-editorial italic text-[var(--fg-muted)]">
          Learn. Understand. Get Things Done.
        </span>
        <span>
          {publishedArticles.length} Published Guides · {tools.length} Verified Tools
        </span>
      </div>

      {/* Hero Lead + Editor's Picks Rail */}
      <section className="py-10 sm:py-14">
        <div className="mb-10 max-w-3xl">
          <h1 className="font-editorial text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-[var(--fg)] sm:text-6xl">
            Clear explanations behind everyday digital tools.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--fg-muted)]">
            Original tutorials on money mathematics, developer formats, documents, productivity, and
            digital skills — paired with the free browser-first utilities on{" "}
            <a
              href={BRAND.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--accent)] underline underline-offset-4"
            >
              Dhiraj.app
            </a>
            .
          </p>
        </div>

        {/* Topic Quick Discovery Strip */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border)] py-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
            <span className="editorial-kicker text-[10px]">Topics</span>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="text-[var(--fg-muted)] hover:text-[var(--accent)] hover:underline underline-offset-4"
              >
                {cat.name}
              </Link>
            ))}
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fg)] hover:text-[var(--accent)]"
          >
            <Search className="h-3.5 w-3.5" />
            Search archive
          </Link>
        </div>

        {/* Asymmetric Editorial Split */}
        {leadArticle && (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
            <ArticleCard
              article={leadArticle}
              categoryName={catNameMap[leadArticle.categorySlug]}
              variant="featured"
            />
            <div className="border-t-2 border-[var(--warm)] pt-5">
              <p className="editorial-kicker mb-2">Essential Reading</p>
              <div>
                {editorsPicks.map((article, idx) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    categoryName={catNameMap[article.categorySlug]}
                    variant="compact"
                    indexLabel={String(idx + 1).padStart(2, "0")}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Latest & Foundational (Horizontal Magazine Rows) */}
      {deepDives.length > 0 && (
        <section className="editorial-rule py-12 sm:py-14">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="editorial-kicker">Foundational Archive</p>
              <h2 className="mt-1 font-editorial text-3xl font-bold tracking-tight text-[var(--fg)]">
                Practical Guides & Worked Examples
              </h2>
            </div>
            <Link
              href="/guides"
              className="hidden items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline sm:inline-flex"
            >
              Browse all {publishedArticles.length}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="border-t-2 border-[var(--fg)]">
            {deepDives.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                categoryName={catNameMap[article.categorySlug]}
                variant="horizontal"
              />
            ))}
          </div>
        </section>
      )}

      {/* Six Knowledge Pillars Directory (Clean Rule Grid) */}
      <section className="editorial-rule py-12 sm:py-14">
        <div className="mb-8">
          <p className="editorial-kicker">Six Knowledge Pillars</p>
          <h2 className="mt-1 font-editorial text-3xl font-bold tracking-tight text-[var(--fg)]">
            Explore by Subject
          </h2>
        </div>

        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="group block border-t border-[var(--border-strong)] pt-4 hover:border-[var(--accent)] transition-colors"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-editorial text-xl font-bold text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                  {cat.name}
                </h3>
                <span className="text-xs font-semibold tabular-nums text-[var(--fg-subtle)]">
                  {countByCat.get(cat.slug) ?? 0}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
                {cat.shortDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Grid Showcase + Multilingual Spotlight */}
      {gridExplore.length > 0 && (
        <section className="editorial-rule py-12 sm:py-14">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="editorial-kicker">Continue Learning</p>
              <h2 className="mt-1 font-editorial text-3xl font-bold tracking-tight text-[var(--fg)]">
                More from the Desk
              </h2>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gridExplore.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                categoryName={catNameMap[article.categorySlug]}
                variant="standard"
              />
            ))}
          </div>
        </section>
      )}

      {marathiGuides.length > 0 && (
        <section className="my-6 rounded-lg border border-[var(--border)] bg-[var(--warm-soft)] p-6 sm:p-8">
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 editorial-kicker">
                <Globe2 className="h-3.5 w-3.5" />
                Multilingual Digital Literacy
              </p>
              <h2 className="mt-2 font-editorial text-2xl font-bold text-[var(--fg)]">
                मराठी व हिन्दी मार्गदर्शक
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)]">
                Making digital skills, everyday math, and online safety accessible in simple Marathi
                and Hindi — expanding steadily alongside our English archive.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/guides?locale=mr" className="ed-btn-primary">
                मराठी लेख वाचा
              </Link>
              <Link href="/categories/marathi-hindi-digital-guides" className="ed-btn-secondary">
                Explore Hub
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Companion Ecosystem Band */}
      <section className="editorial-rule mt-12 py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="editorial-kicker">One Connected Ecosystem</p>
            <h2 className="mt-2 font-editorial text-3xl font-bold tracking-tight text-[var(--fg)]">
              Dhiraj.app = Do Something.
              <br />
              Dhiraj.blog = Learn Something.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--fg-muted)]">
              Every guide stays linked strictly to active, verified browser-first tools across{" "}
              {clusters.length} knowledge clusters — zero invented URLs, zero ad trackers, and
              programmatically checked math and code examples.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--fg-subtle)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                Verified calculations & code
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5 text-[var(--accent)]" />
                {tools.length} active tools synced
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/tools" className="ed-btn-secondary">
              Browse Tool Catalogue
            </Link>
            <a
              href={BRAND.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ed-btn-primary"
            >
              Open Dhiraj.app
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
