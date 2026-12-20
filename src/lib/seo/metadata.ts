import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";
import type { ArticleRecord } from "@/lib/types";
import { getArticleUrlPath } from "@/lib/utils";

export function buildSiteMetadata(opts: {
  title: string;
  description: string;
  path?: string;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  noindex?: boolean;
}): Metadata {
  const url = `${BRAND.siteUrl}${opts.path ?? "/"}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      siteName: BRAND.name,
      type: opts.type ?? "website",
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(opts.modifiedTime ? { modifiedTime: opts.modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description: opts.description,
    },
  };
}

export function buildArticleJsonLd(article: ArticleRecord, categoryName: string) {
  const url = `${BRAND.siteUrl}${getArticleUrlPath(article.routePrefix, article.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    inLanguage: article.locale,
    author: {
      "@type": "Person",
      name: article.authorName,
      url: "https://dhirajnavghare.com",
    },
    publisher: {
      "@type": "Organization",
      name: BRAND.name,
      url: BRAND.siteUrl,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    articleSection: categoryName,
    keywords: article.tags.join(", "),
    wordCount: article.wordCount,
    datePublished: article.publishedAt ?? article.createdAt,
    dateModified: article.updatedAt,
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${BRAND.siteUrl}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
}
