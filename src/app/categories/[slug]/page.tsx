import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReadyRepository } from "@/lib/repository";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { ArticleCard } from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const repo = await getReadyRepository();
  const cat = await repo.findContentCategoryBySlug(slug);
  if (!cat) {
    return buildSiteMetadata({
      title: "Category Not Found | Dhiraj.blog",
      description: "",
      noindex: true,
    });
  }
  return buildSiteMetadata({
    title: `${cat.name} | Dhiraj.blog`,
    description: cat.description,
    path: `/categories/${cat.slug}`,
  });
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const repo = await getReadyRepository();
  const cat = await repo.findContentCategoryBySlug(slug);
  if (!cat) notFound();

  const articles = await repo.listArticles({ status: "PUBLISHED", categorySlug: cat.slug });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <AnalyticsTracker eventType="category_view" categorySlug={cat.slug} locale={cat.locale} />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: cat.name },
        ]}
      />
      <header className="mb-8 border-b border-[var(--border)] pb-6">
        <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">{cat.name}</h1>
        <p className="mt-3 max-w-3xl text-lg text-[var(--fg-muted)]">{cat.description}</p>
        {cat.requiresExtraReview && (
          <p className="mt-3 inline-block rounded-lg border border-[var(--warm)]/30 bg-[var(--warm-soft)] px-3 py-1.5 text-xs font-medium text-[var(--warm)]">
            Extra editorial review applies to all articles in this category before publication.
          </p>
        )}
      </header>

      {articles.length === 0 ? (
        <div className="ed-card p-10 text-center text-[var(--fg-muted)]">
          Guides for this category are currently in editorial review.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} categoryName={cat.name} />
          ))}
        </div>
      )}
    </div>
  );
}
