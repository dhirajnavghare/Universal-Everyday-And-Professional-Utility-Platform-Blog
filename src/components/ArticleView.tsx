import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from "lucide-react";
import type { ArticleRecord, ContentCategoryRecord, ToolRecord } from "@/lib/types";
import { FINANCIAL_DISCLAIMER_TEXT, LOCALE_LABELS } from "@/lib/constants";
import { buildArticleJsonLd, buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/metadata";
import { safeJsonLdStringify } from "@/lib/security";
import { extractMarkdownHeadings, formatDate, getArticleUrlPath } from "@/lib/utils";
import { AnalyticsTracker } from "./AnalyticsTracker";
import { ArticleCard } from "./ArticleCard";
import { ArticleProseClient } from "./ArticleProseClient";
import { ArticleReaderBar } from "./ArticleReaderBar";
import { BackToTop } from "./BackToTop";
import { Breadcrumbs } from "./Breadcrumbs";
import { FaqAccordion } from "./FaqAccordion";
import { MarkdownArticle } from "./MarkdownArticle";
import { ReadingProgressBar } from "./ReadingProgressBar";
import { TableOfContents } from "./TableOfContents";
import { ToolCtaCard } from "./ToolCtaCard";
import { TrackedToolLink } from "./TrackedToolLink";

export function ArticleView({
  article,
  category,
  primaryTool,
  relatedTools,
  furtherReading,
  prevArticle,
  nextArticle,
  categoryNameMap,
}: {
  article: ArticleRecord;
  category: ContentCategoryRecord | null;
  primaryTool: ToolRecord | null;
  relatedTools: ToolRecord[];
  furtherReading: ArticleRecord[];
  prevArticle?: ArticleRecord | null;
  nextArticle?: ArticleRecord | null;
  categoryNameMap: Record<string, string>;
}) {
  const headings = extractMarkdownHeadings(article.contentMarkdown);
  const articlePath = getArticleUrlPath(article.routePrefix, article.slug);
  const catName = category?.name ?? article.categorySlug;

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: catName, href: `/categories/${article.categorySlug}` },
    { label: article.title },
  ];

  const jsonLdArticle = buildArticleJsonLd(article, catName);
  const jsonLdBreadcrumbs = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: catName, path: `/categories/${article.categorySlug}` },
    { name: article.title, path: articlePath },
  ]);
  const jsonLdFaq = article.faqs.length > 0 ? buildFaqJsonLd(article.faqs) : null;

  const mathPassed = article.qualityReport?.mathChecks.filter((c) => c.passed).length ?? 0;
  const codePassed = article.qualityReport?.codeChecks.filter((c) => c.passed).length ?? 0;

  return (
    <>
      <ReadingProgressBar />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <AnalyticsTracker
          eventType="article_view"
          articleSlug={article.slug}
          categorySlug={article.categorySlug}
          locale={article.locale}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLdArticle) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLdBreadcrumbs) }}
        />
        {jsonLdFaq && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLdFaq) }}
          />
        )}

        <Breadcrumbs items={breadcrumbItems} />

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_250px]">
          <article className="min-w-0">
            <header className="mb-6">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <Link
                  href={`/categories/${article.categorySlug}`}
                  className="editorial-kicker hover:underline underline-offset-4"
                >
                  {catName}
                </Link>
                {article.locale !== "en" && (
                  <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                    {LOCALE_LABELS[article.locale]}
                  </span>
                )}
                {(mathPassed > 0 || codePassed > 0) && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--success)]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {mathPassed + codePassed} example{mathPassed + codePassed === 1 ? "" : "s"}{" "}
                    verified
                  </span>
                )}
              </div>

              <h1 className="font-editorial text-3xl font-bold leading-[1.12] tracking-[-0.02em] text-[var(--fg)] sm:text-[2.75rem]">
                {article.title}
              </h1>

              <p className="mt-4 max-w-[62ch] font-editorial text-xl leading-relaxed text-[var(--fg-muted)]">
                {article.excerpt}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--fg-subtle)]">
                <span>
                  By <strong className="text-[var(--fg)]">{article.authorName}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {article.readingTimeMinutes} min read · {article.wordCount} words
                </span>
                <span>Published {formatDate(article.publishedAt ?? article.createdAt)}</span>
                {article.lastVerifiedAt && (
                  <span>Verified {formatDate(article.lastVerifiedAt)}</span>
                )}
              </div>
            </header>

            <ArticleReaderBar
              slug={article.slug}
              routePrefix={article.routePrefix}
              title={article.title}
              categoryName={catName}
              readingTimeMinutes={article.readingTimeMinutes}
            />

            {article.isHighImpact && (
              <div className="mb-8 flex gap-3 rounded-md border border-[var(--warm)]/30 bg-[var(--warm-soft)] p-4 text-sm text-[var(--fg)]">
                <ShieldAlert className="h-5 w-5 shrink-0 text-[var(--warm)]" />
                <p className="leading-relaxed">{FINANCIAL_DISCLAIMER_TEXT}</p>
              </div>
            )}

            {primaryTool && (
              <ToolCtaCard
                tool={primaryTool}
                articleSlug={article.slug}
                categorySlug={article.categorySlug}
                locale={article.locale}
              />
            )}

            <ArticleProseClient>
              <MarkdownArticle content={article.contentMarkdown} bare />
            </ArticleProseClient>

            <div className="max-w-[68ch]">
              <FaqAccordion faqs={article.faqs} />
            </div>

            {relatedTools.length > 0 && (
              <section className="no-print mt-14 max-w-[68ch] border-t-2 border-[var(--fg)] pt-6">
                <p className="editorial-kicker mb-1">Companion Utilities</p>
                <h2 className="font-editorial text-2xl font-bold text-[var(--fg)]">
                  Verified Tools on Dhiraj.app
                </h2>
                <div className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)]">
                  {relatedTools.map((tool) => (
                    <TrackedToolLink
                      key={tool.slug}
                      href={tool.url}
                      toolSlug={tool.slug}
                      articleSlug={article.slug}
                      categorySlug={article.categorySlug}
                      locale={article.locale}
                      className="group flex items-center justify-between gap-4 py-3.5 hover:text-[var(--accent)] transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-[var(--fg)] group-hover:text-[var(--accent)]">
                          {tool.name}
                        </p>
                        <p className="text-xs text-[var(--fg-subtle)]">{tool.description}</p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    </TrackedToolLink>
                  ))}
                </div>
              </section>
            )}

            {/* Provenance footer */}
            <div className="mt-8 max-w-[68ch] border-l-2 border-[var(--border-strong)] pl-4 text-xs text-[var(--fg-subtle)]">
              <strong className="text-[var(--fg-muted)]">Editorial provenance:</strong>{" "}
              {article.provenanceType === "original_first_party"
                ? "Original first-party guide authored for Dhiraj.blog."
                : article.provenanceType === "ai_assisted_human_reviewed"
                  ? `AI-assisted draft (${article.generationModel ?? "Gemini"}) reviewed and approved by a human editor.`
                  : "Editorial review record attached."}{" "}
              Read our{" "}
              <Link href="/editorial-policy" className="underline hover:text-[var(--accent)]">
                Editorial & Copyright Policy
              </Link>
              .
            </div>

            {/* Previous / Next Navigation */}
            {(prevArticle || nextArticle) && (
              <nav
                aria-label="Adjacent guides"
                className="no-print mt-12 grid max-w-[68ch] gap-6 border-y border-[var(--border)] py-6 sm:grid-cols-2"
              >
                <div>
                  {prevArticle && (
                    <Link
                      href={getArticleUrlPath(prevArticle.routePrefix, prevArticle.slug)}
                      className="group block"
                    >
                      <span className="inline-flex items-center gap-1 editorial-kicker text-[10px]">
                        <ArrowLeft className="h-3 w-3" /> Previous Guide
                      </span>
                      <p className="mt-1 font-editorial text-lg font-bold leading-snug text-[var(--fg)] group-hover:text-[var(--accent)]">
                        {prevArticle.title}
                      </p>
                    </Link>
                  )}
                </div>
                <div className="sm:text-right">
                  {nextArticle && (
                    <Link
                      href={getArticleUrlPath(nextArticle.routePrefix, nextArticle.slug)}
                      className="group block"
                    >
                      <span className="inline-flex items-center gap-1 editorial-kicker text-[10px] sm:justify-end">
                        Next Guide <ArrowRight className="h-3 w-3" />
                      </span>
                      <p className="mt-1 font-editorial text-lg font-bold leading-snug text-[var(--fg)] group-hover:text-[var(--accent)]">
                        {nextArticle.title}
                      </p>
                    </Link>
                  )}
                </div>
              </nav>
            )}

            {furtherReading.length > 0 && (
              <section className="no-print mt-14">
                <p className="editorial-kicker mb-1">Keep Reading</p>
                <h2 className="mb-6 font-editorial text-2xl font-bold text-[var(--fg)]">
                  Related Guides
                </h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  {furtherReading.slice(0, 4).map((item) => (
                    <ArticleCard
                      key={item.id}
                      article={item}
                      categoryName={categoryNameMap[item.categorySlug]}
                      variant="standard"
                    />
                  ))}
                </div>
              </section>
            )}
          </article>

          <aside className="hidden space-y-8 lg:sticky lg:top-24 lg:block lg:self-start">
            <TableOfContents headings={headings} />
            {article.tags.length > 0 && (
              <div className="border-t border-[var(--border)] pt-4">
                <h2 className="editorial-kicker mb-3">Filed Under</h2>
                <div className="flex flex-wrap gap-1.5">
                  {article.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/search?q=${encodeURIComponent(tag)}`}
                      className="rounded border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
      <BackToTop />
    </>
  );
}
