import Link from "next/link";
import { getReadyRepository } from "@/lib/repository";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { ArticleCard } from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const dynamic = "force-dynamic";

export const metadata = buildSiteMetadata({
  title: "All Educational Guides | Dhiraj.blog",
  description:
    "Browse evergreen, practical guides on everyday productivity, technology, money mathematics, digital documents, education, and Marathi/Hindi digital skills.",
  path: "/guides",
});

const PAGE_SIZE = 12;

export default async function GuidesIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string; locale?: string }>;
}) {
  const sp = await searchParams;
  const repo = await getReadyRepository();
  const categories = await repo.listContentCategories();
  const catNameMap = Object.fromEntries(categories.map((c) => [c.slug, c.name]));

  const page = Math.max(1, Number(sp.page || "1") || 1);
  const locale: "en" | "mr" | "hi" | undefined =
    sp.locale === "mr" || sp.locale === "hi" || sp.locale === "en" ? sp.locale : undefined;
  const filter = {
    status: "PUBLISHED" as const,
    categorySlug: sp.category || undefined,
    locale,
  };

  const [total, articles] = await Promise.all([
    repo.countArticles(filter),
    repo.listArticles({ ...filter, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />

      <header className="mb-8 border-b-2 border-[var(--fg)] pb-6">
        <p className="editorial-kicker">Complete Archive</p>
        <h1 className="mt-1 font-editorial text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Educational Guides
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--fg-muted)]">
          Evergreen tutorials, formulas, and practical walkthroughs connected to verified Dhiraj.app
          utilities. Showing {articles.length} of {total} published guides.
        </p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        <Link
          href="/guides"
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            !sp.category && !locale
              ? "border-[var(--surface-ink)] bg-[var(--surface-ink)] text-[var(--bg)]"
              : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--fg)]"
          }`}
        >
          All Topics
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/guides?category=${encodeURIComponent(cat.slug)}${locale ? `&locale=${locale}` : ""}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              sp.category === cat.slug
                ? "border-[var(--surface-ink)] bg-[var(--surface-ink)] text-[var(--bg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--fg)]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-[var(--fg-subtle)]">Language:</span>
        {[
          { code: undefined, label: "All" },
          { code: "en", label: "English" },
          { code: "mr", label: "मराठी" },
          { code: "hi", label: "हिन्दी" },
        ].map((lang) => {
          const active = locale === lang.code;
          const qs = new URLSearchParams();
          if (sp.category) qs.set("category", sp.category);
          if (lang.code) qs.set("locale", lang.code);
          const qStr = qs.toString();
          return (
            <Link
              key={lang.label}
              href={`/guides${qStr ? `?${qStr}` : ""}`}
              className={`rounded border px-2.5 py-1 font-medium ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--fg)]"
              }`}
            >
              {lang.label}
            </Link>
          );
        })}
      </div>

      {articles.length === 0 ? (
        <div className="border-y border-[var(--border)] py-12 text-center text-[var(--fg-muted)]">
          No published guides match that filter yet.
        </div>
      ) : (
        <div className="border-t border-[var(--border)]">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              categoryName={catNameMap[article.categorySlug]}
              variant="horizontal"
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          {page > 1 && (
            <Link
              href={(() => {
                const qs = new URLSearchParams();
                if (sp.category) qs.set("category", sp.category);
                if (locale) qs.set("locale", locale);
                if (page - 1 > 1) qs.set("page", String(page - 1));
                const s = qs.toString();
                return `/guides${s ? `?${s}` : ""}`;
              })()}
              className="inline-flex h-10 items-center justify-center rounded border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold text-[var(--fg-muted)] hover:border-[var(--fg)]"
            >
              Prev
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => {
            const qs = new URLSearchParams();
            if (sp.category) qs.set("category", sp.category);
            if (locale) qs.set("locale", locale);
            if (p > 1) qs.set("page", String(p));
            const qStr = qs.toString();
            return (
              <Link
                key={p}
                href={`/guides${qStr ? `?${qStr}` : ""}`}
                aria-current={p === page ? "page" : undefined}
                className={`inline-flex h-10 w-10 items-center justify-center rounded border text-sm font-semibold ${
                  p === page
                    ? "border-[var(--surface-ink)] bg-[var(--surface-ink)] text-[var(--bg)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--fg)]"
                }`}
              >
                {p}
              </Link>
            );
          })}
          {page < totalPages && (
            <Link
              href={(() => {
                const qs = new URLSearchParams();
                if (sp.category) qs.set("category", sp.category);
                if (locale) qs.set("locale", locale);
                qs.set("page", String(page + 1));
                return `/guides?${qs.toString()}`;
              })()}
              className="inline-flex h-10 items-center justify-center rounded border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold text-[var(--fg-muted)] hover:border-[var(--fg)]"
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
