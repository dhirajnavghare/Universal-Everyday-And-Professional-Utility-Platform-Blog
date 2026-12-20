"use client";

import { Bookmark, Check, Link2, Printer, Share2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getReaderFontSize,
  parseEntries,
  READER_STORE_EVENT,
  readBookmarksRaw,
  recordReadingHistory,
  setReaderFontSize,
  toggleBookmark,
  type ReaderFontSize,
} from "@/lib/reader-store";

function subscribe(cb: () => void) {
  window.addEventListener(READER_STORE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(READER_STORE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function ArticleReaderBar({
  slug,
  routePrefix,
  title,
  categoryName,
  readingTimeMinutes,
}: {
  slug: string;
  routePrefix: string;
  title: string;
  categoryName: string;
  readingTimeMinutes: number;
}) {
  const [copied, setCopied] = useState(false);

  const bookmarksRaw = useSyncExternalStore(subscribe, readBookmarksRaw, () => "[]");
  const fontSize = useSyncExternalStore(subscribe, getReaderFontSize, () => "md" as ReaderFontSize);
  const isSaved = parseEntries(bookmarksRaw).some((b) => b.slug === slug);

  useEffect(() => {
    recordReadingHistory({ slug, routePrefix, title, categoryName, readingTimeMinutes });
  }, [slug, routePrefix, title, categoryName, readingTimeMinutes]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore restricted clipboard
    }
  };

  const handleShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url: window.location.href });
        return;
      } catch {
        // user cancelled or unavailable -> fallback copy
      }
    }
    await handleCopyLink();
  };

  return (
    <div className="no-print mb-8 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border)] py-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            toggleBookmark({ slug, routePrefix, title, categoryName, readingTimeMinutes })
          }
          aria-pressed={isSaved}
          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-medium cursor-pointer transition-colors ${
            isSaved
              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
              : "border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--fg)] hover:text-[var(--fg)]"
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
          {isSaved ? "Saved" : "Save"}
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 font-medium text-[var(--fg-muted)] hover:border-[var(--fg)] hover:text-[var(--fg)] cursor-pointer transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--success)]" />
              Copied
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" />
              Copy link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 font-medium text-[var(--fg-muted)] hover:border-[var(--fg)] hover:text-[var(--fg)] cursor-pointer transition-colors"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 font-medium text-[var(--fg-muted)] hover:border-[var(--fg)] hover:text-[var(--fg)] cursor-pointer transition-colors"
        >
          <Printer className="h-3.5 w-3.5" />
          Print
        </button>
      </div>

      <div
        className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] p-0.5"
        role="group"
        aria-label="Reading text size"
      >
        {(
          [
            { size: "sm", label: "A-", title: "Smaller text" },
            { size: "md", label: "A", title: "Default text" },
            { size: "lg", label: "A+", title: "Larger text" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.size}
            type="button"
            title={opt.title}
            aria-label={opt.title}
            aria-pressed={fontSize === opt.size}
            onClick={() => setReaderFontSize(opt.size)}
            className={`rounded px-2 py-1 text-xs font-semibold cursor-pointer transition-colors ${
              fontSize === opt.size
                ? "bg-[var(--surface-ink)] text-[var(--bg)]"
                : "text-[var(--fg-subtle)] hover:text-[var(--fg)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
