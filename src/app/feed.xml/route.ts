import { NextResponse } from "next/server";
import { BRAND } from "@/lib/constants";
import { getReadyRepository } from "@/lib/repository";
import { getArticleUrlPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

function escXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const repo = await getReadyRepository();
  const articles = await repo.listArticles({ status: "PUBLISHED", limit: 30 });

  const items = articles
    .map((a) => {
      const url = `${BRAND.siteUrl}${getArticleUrlPath(a.routePrefix, a.slug)}`;
      const pubDate = new Date(a.publishedAt ?? a.createdAt).toUTCString();
      return `    <item>
      <title>${escXml(a.title)}</title>
      <link>${escXml(url)}</link>
      <guid isPermaLink="true">${escXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escXml(a.excerpt)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escXml(BRAND.fullTitle)}</title>
    <link>${escXml(BRAND.siteUrl)}</link>
    <description>${escXml(BRAND.description)}</description>
    <language>en-IN</language>
${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}
