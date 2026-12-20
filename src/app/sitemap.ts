import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/constants";
import { getReadyRepository } from "@/lib/repository";
import { getArticleUrlPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const repo = await getReadyRepository();
  const [articles, categories] = await Promise.all([
    repo.listArticles({ status: "PUBLISHED" }),
    repo.listContentCategories(),
  ]);

  const staticPages = [
    "",
    "/guides",
    "/categories",
    "/tools",
    "/about",
    "/editorial-policy",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/contact",
  ].map((p) => ({
    url: `${BRAND.siteUrl}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1.0 : 0.7,
  }));

  const categoryPages = categories.map((c) => ({
    url: `${BRAND.siteUrl}/categories/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const articlePages = articles.map((a) => ({
    url: `${BRAND.siteUrl}${getArticleUrlPath(a.routePrefix, a.slug)}`,
    lastModified: new Date(a.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [...staticPages, ...categoryPages, ...articlePages];
}
