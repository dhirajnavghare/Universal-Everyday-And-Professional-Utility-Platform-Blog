import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ALLOWED_ROUTE_PREFIXES } from "@/lib/constants";
import { getReadyRepository } from "@/lib/repository";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { getArticleUrlPath } from "@/lib/utils";
import { ArticleView } from "@/components/ArticleView";

export const dynamic = "force-dynamic";

const ALLOWED_PREFIX_SET = new Set<string>(ALLOWED_ROUTE_PREFIXES);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  if (!ALLOWED_PREFIX_SET.has(category)) {
    return buildSiteMetadata({ title: "Not Found | Dhiraj.blog", description: "", noindex: true });
  }
  const repo = await getReadyRepository();
  const article = await repo.findArticleBySlug(slug);
  if (!article || article.status !== "PUBLISHED") {
    return buildSiteMetadata({
      title: "Guide Not Found | Dhiraj.blog",
      description: "",
      noindex: true,
    });
  }
  return buildSiteMetadata({
    title: article.seoTitle,
    description: article.metaDescription,
    path: getArticleUrlPath(article.routePrefix, article.slug),
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
  });
}

export default async function PrefixedArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category: prefix, slug } = await params;
  if (!ALLOWED_PREFIX_SET.has(prefix)) {
    notFound();
  }

  const repo = await getReadyRepository();
  const article = await repo.findArticleBySlug(slug);
  if (!article || article.status !== "PUBLISHED") {
    notFound();
  }

  if (
    article.routePrefix !== prefix &&
    ALLOWED_PREFIX_SET.has(article.routePrefix) &&
    /^[a-z0-9-]+$/.test(article.slug)
  ) {
    permanentRedirect(getArticleUrlPath(article.routePrefix, article.slug));
  }

  const [categories, tools, published] = await Promise.all([
    repo.listContentCategories(),
    repo.listTools({ status: "active" }),
    repo.listArticles({ status: "PUBLISHED" }),
  ]);

  const category = categories.find((c) => c.slug === article.categorySlug) ?? null;
  const categoryNameMap = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const primaryTool = article.primaryToolSlug
    ? (tools.find((t) => t.slug === article.primaryToolSlug) ?? null)
    : null;
  const relatedTools = tools.filter((t) => article.toolSlugs.includes(t.slug));
  const furtherReading = published.filter(
    (p) =>
      p.slug !== article.slug &&
      (article.furtherReadingSlugs.includes(p.slug) || p.categorySlug === article.categorySlug)
  );

  const idx = published.findIndex((p) => p.slug === article.slug);
  const prevArticle = idx > 0 ? published[idx - 1]! : null;
  const nextArticle = idx >= 0 && idx < published.length - 1 ? published[idx + 1]! : null;

  return (
    <ArticleView
      article={article}
      category={category}
      primaryTool={primaryTool}
      relatedTools={relatedTools}
      furtherReading={furtherReading}
      prevArticle={prevArticle}
      nextArticle={nextArticle}
      categoryNameMap={categoryNameMap}
    />
  );
}
