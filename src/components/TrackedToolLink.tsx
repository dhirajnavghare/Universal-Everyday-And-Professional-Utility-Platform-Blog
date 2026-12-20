"use client";

import type { ReactNode } from "react";
import type { SupportedLocale } from "@/lib/types";

export function TrackedToolLink({
  href,
  toolSlug,
  articleSlug,
  categorySlug,
  locale = "en",
  className,
  children,
}: {
  href: string;
  toolSlug: string;
  articleSlug?: string;
  categorySlug?: string;
  locale?: SupportedLocale;
  className?: string;
  children: ReactNode;
}) {
  const handleClick = () => {
    try {
      const body = JSON.stringify({
        eventType: "tool_click",
        toolSlug,
        articleSlug: articleSlug ?? null,
        categorySlug: categorySlug ?? null,
        locale,
        consentGiven: true,
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          "/api/analytics/event",
          new Blob([body], { type: "application/json" })
        );
      } else {
        void fetch("/api/analytics/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        });
      }
    } catch {
      // Never block outbound navigation
    }
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={className}
    >
      {children}
    </a>
  );
}
