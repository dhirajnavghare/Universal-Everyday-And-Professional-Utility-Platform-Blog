import { NextResponse } from "next/server";
import { BRAND } from "@/lib/constants";
import { getReadyRepository } from "@/lib/repository";
import { getArticleUrlPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const repo = await getReadyRepository();
  const [articles, categories, tools] = await Promise.all([
    repo.listArticles({ status: "PUBLISHED" }),
    repo.listContentCategories(),
    repo.listTools({ status: "active" }),
  ]);

  const lines = [
    `# ${BRAND.fullTitle}`,
    "",
    `> ${BRAND.description}`,
    "",
    `- Companion Utility Platform: ${BRAND.appUrl}`,
    `- Verified Active Tools Tracked: ${tools.length}`,
    `- Published Guides: ${articles.length}`,
    "",
    "## Categories",
    "",
    ...categories.map(
      (c) => `- [${c.name}](${BRAND.siteUrl}/categories/${c.slug}): ${c.shortDescription}`
    ),
    "",
    "## Published Guides",
    "",
    ...articles.map(
      (a) =>
        `- [${a.title}](${BRAND.siteUrl}${getArticleUrlPath(a.routePrefix, a.slug)}): ${a.excerpt}`
    ),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}
