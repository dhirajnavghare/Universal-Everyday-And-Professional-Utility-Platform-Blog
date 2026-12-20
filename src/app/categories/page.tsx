import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getReadyRepository } from "@/lib/repository";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const dynamic = "force-dynamic";

export const metadata = buildSiteMetadata({
  title: "Topics & Categories | Dhiraj.blog",
  description:
    "Explore six evergreen knowledge categories: Everyday Productivity, Technology Explained, Money Mathematics, Digital Documents, Education and Learning, and Marathi & Hindi Digital Guides.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const repo = await getReadyRepository();
  const [categories, published] = await Promise.all([
    repo.listContentCategories(),
    repo.listArticles({ status: "PUBLISHED" }),
  ]);
  const counts = new Map<string, number>();
  for (const a of published) counts.set(a.categorySlug, (counts.get(a.categorySlug) ?? 0) + 1);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Topics" }]} />
      <header className="mb-10 border-b-2 border-[var(--fg)] pb-6">
        <p className="editorial-kicker">Directory</p>
        <h1 className="mt-1 font-editorial text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Six Knowledge Pillars
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--fg-muted)]">
          Structured learning areas built around genuine questions and verified Dhiraj.app tools.
        </p>
      </header>
      <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className="group flex flex-col justify-between border-t border-[var(--border-strong)] pt-5 hover:border-[var(--accent)] transition-colors"
          >
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-editorial text-2xl font-bold text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                  {cat.name}
                </h2>
                <span className="text-xs font-semibold tabular-nums text-[var(--fg-subtle)]">
                  {counts.get(cat.slug) ?? 0}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                {cat.description}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
              Explore topic
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
