import Link from "next/link";
import { ArrowRight, Clock, Wrench } from "lucide-react";
import type { ArticleRecord } from "@/lib/types";
import { LOCALE_LABELS } from "@/lib/constants";
import { formatDate, getArticleUrlPath } from "@/lib/utils";

export function ArticleCard({
  article,
  categoryName,
  variant = "standard",
  indexLabel,
}: {
  article: ArticleRecord;
  categoryName?: string;
  variant?: "featured" | "horizontal" | "compact" | "standard";
  indexLabel?: string;
}) {
  const href = getArticleUrlPath(article.routePrefix, article.slug);
  const catLabel = categoryName || article.categorySlug;

  if (variant === "featured") {
    return (
      <article className="group flex h-full flex-col justify-between border-t-2 border-[var(--fg)] pt-5">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="editorial-kicker">{catLabel}</span>
            {article.locale !== "en" && (
              <span className="text-[11px] font-semibold text-[var(--accent)]">
                {LOCALE_LABELS[article.locale]}
              </span>
            )}
          </div>
          <h2 className="font-editorial text-3xl font-bold leading-[1.16] tracking-tight text-[var(--fg)] sm:text-[2.45rem]">
            <Link href={href} className="hover:text-[var(--accent)] transition-colors">
              {article.title}
            </Link>
          </h2>
          <p className="mt-4 max-w-2xl text-[1.06rem] leading-relaxed text-[var(--fg-muted)]">
            {article.excerpt}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-4 text-xs text-[var(--fg-subtle)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              By <strong className="text-[var(--fg)]">{article.authorName}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.readingTimeMinutes} min read
            </span>
            <span>{formatDate(article.publishedAt ?? article.updatedAt)}</span>
          </div>
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 font-semibold text-[var(--fg)] hover:text-[var(--accent)] transition-colors"
          >
            Read feature guide
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group flex gap-4 border-b border-[var(--border)] py-4 last:border-0">
        {indexLabel && (
          <span
            aria-hidden="true"
            className="font-editorial text-2xl font-bold leading-none text-[var(--border-strong)] group-hover:text-[var(--warm)] transition-colors tabular-nums"
          >
            {indexLabel}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="editorial-kicker text-[10px]">{catLabel}</span>
            {article.locale !== "en" && (
              <span className="text-[10px] font-semibold text-[var(--accent)]">
                {LOCALE_LABELS[article.locale]}
              </span>
            )}
          </div>
          <h3 className="font-editorial text-[1.08rem] font-bold leading-snug text-[var(--fg)]">
            <Link href={href} className="hover:text-[var(--accent)] transition-colors">
              {article.title}
            </Link>
          </h3>
          <p className="mt-1.5 text-xs text-[var(--fg-subtle)]">
            {article.readingTimeMinutes} min read
            {article.primaryToolSlug ? " · Includes companion tool" : ""}
          </p>
        </div>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group grid gap-3 border-b border-[var(--border)] py-6 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6">
        <div className="space-y-1 text-xs text-[var(--fg-subtle)]">
          <p className="editorial-kicker">{catLabel}</p>
          <p>{formatDate(article.publishedAt ?? article.updatedAt)}</p>
          <p className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {article.readingTimeMinutes} min read
          </p>
        </div>
        <div>
          <h3 className="font-editorial text-xl font-bold leading-snug text-[var(--fg)] sm:text-[1.4rem]">
            <Link href={href} className="hover:text-[var(--accent)] transition-colors">
              {article.title}
            </Link>
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)]">
            {article.excerpt}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
            <Link
              href={href}
              className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
            >
              Read guide
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            {article.primaryToolSlug && (
              <span className="inline-flex items-center gap-1 text-[var(--fg-subtle)]">
                <Wrench className="h-3 w-3 text-[var(--warm)]" />
                Tool paired
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="ed-card-hover group flex h-full flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="editorial-kicker text-[10px]">{catLabel}</span>
        <span className="inline-flex items-center gap-1 text-[var(--fg-subtle)]">
          <Clock className="h-3 w-3" />
          {article.readingTimeMinutes}m
        </span>
      </div>

      <h3 className="font-editorial text-[1.22rem] font-bold leading-snug text-[var(--fg)]">
        <Link href={href} className="hover:text-[var(--accent)] transition-colors">
          {article.title}
        </Link>
      </h3>

      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--fg-muted)] line-clamp-3">
        {article.excerpt}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-xs">
        <span className="text-[var(--fg-subtle)]">
          {article.locale !== "en"
            ? LOCALE_LABELS[article.locale]
            : formatDate(article.publishedAt ?? article.updatedAt)}
        </span>
        <Link
          href={href}
          className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
        >
          Read
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
