"use client";

import Link from "next/link";
import { Bookmark, Clock, Trash2 } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  clearBookmarks,
  clearReadingHistory,
  parseEntries,
  READER_STORE_EVENT,
  readBookmarksRaw,
  readHistoryRaw,
  toggleBookmark,
} from "@/lib/reader-store";
import { formatDate, getArticleUrlPath } from "@/lib/utils";

function subscribe(cb: () => void) {
  window.addEventListener(READER_STORE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(READER_STORE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function SavedReadingClient() {
  const bookmarks = parseEntries(useSyncExternalStore(subscribe, readBookmarksRaw, () => "[]"));
  const history = parseEntries(useSyncExternalStore(subscribe, readHistoryRaw, () => "[]"));

  return (
    <div className="space-y-12">
      <section>
        <div className="mb-4 flex items-center justify-between border-b-2 border-[var(--fg)] pb-2.5">
          <h2 className="inline-flex items-center gap-2 font-editorial text-2xl font-bold text-[var(--fg)]">
            <Bookmark className="h-5 w-5 text-[var(--warm)]" />
            Saved Guides ({bookmarks.length})
          </h2>
          {bookmarks.length > 0 && (
            <button
              type="button"
              onClick={clearBookmarks}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--fg-subtle)] hover:text-[var(--danger)] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear all
            </button>
          )}
        </div>

        {bookmarks.length === 0 ? (
          <div className="border-b border-[var(--border)] py-8 text-sm text-[var(--fg-muted)]">
            <p>
              No saved guides yet. Tap <strong>Save</strong> inside any article to keep it on your
              device — no account required.
            </p>
            <Link href="/guides" className="ed-btn-secondary mt-4">
              Browse Guides
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
            {bookmarks.map((item) => (
              <div
                key={item.slug}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="editorial-kicker text-[10px]">{item.categoryName}</p>
                  <Link
                    href={getArticleUrlPath(item.routePrefix, item.slug)}
                    className="font-editorial text-lg font-bold text-[var(--fg)] hover:text-[var(--accent)]"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 text-xs text-[var(--fg-subtle)]">
                    {item.readingTimeMinutes} min read · Saved {formatDate(item.savedAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(item)}
                  className="text-xs font-medium text-[var(--fg-subtle)] hover:text-[var(--danger)] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between border-b-2 border-[var(--fg)] pb-2.5">
          <h2 className="inline-flex items-center gap-2 font-editorial text-2xl font-bold text-[var(--fg)]">
            <Clock className="h-5 w-5 text-[var(--accent)]" />
            Recently Read ({history.length})
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={clearReadingHistory}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--fg-subtle)] hover:text-[var(--danger)] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear history
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="py-4 text-sm text-[var(--fg-subtle)]">
            Your recent reading history lives solely in this browser and will appear here as you
            read guides.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
            {history.map((item) => (
              <div
                key={item.slug}
                className="flex flex-wrap items-center justify-between gap-2 py-3.5"
              >
                <Link
                  href={getArticleUrlPath(item.routePrefix, item.slug)}
                  className="font-editorial text-base font-bold text-[var(--fg)] hover:text-[var(--accent)]"
                >
                  {item.title}
                </Link>
                <span className="text-xs text-[var(--fg-subtle)]">
                  {item.categoryName} · {formatDate(item.savedAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
