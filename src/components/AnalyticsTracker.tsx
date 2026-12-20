"use client";

import { useEffect } from "react";
import type { SupportedLocale } from "@/lib/types";

export function AnalyticsTracker({
  eventType,
  articleSlug,
  categorySlug,
  searchQuery,
  locale = "en",
}: {
  eventType: "article_view" | "category_view" | "search_query";
  articleSlug?: string;
  categorySlug?: string;
  searchQuery?: string;
  locale?: SupportedLocale;
}) {
  useEffect(() => {
    // Respect Do Not Track / Global Privacy Control signals strictly
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.doNotTrack === "1" || nav.globalPrivacyControl === true) {
      return;
    }
    const payload = JSON.stringify({
      eventType,
      articleSlug: articleSlug ?? null,
      categorySlug: categorySlug ?? null,
      searchQuery: searchQuery ?? null,
      locale,
      referrerPath: document.referrer
        ? (() => {
            try {
              return new URL(document.referrer).pathname;
            } catch {
              return null;
            }
          })()
        : null,
      consentGiven: true,
    });
    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => undefined);
  }, [eventType, articleSlug, categorySlug, searchQuery, locale]);

  return null;
}
