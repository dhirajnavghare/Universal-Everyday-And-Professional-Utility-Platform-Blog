"use client";

import { useEffect, useState } from "react";

export function TableOfContents({
  headings,
}: {
  headings: Array<{ level: 2 | 3; text: string; id: string }>;
}) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0 || typeof IntersectionObserver === "undefined") return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0.1 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="On this page" className="border-t-2 border-[var(--fg)] pt-4">
      <h2 className="editorial-kicker mb-3">On This Page</h2>
      <ul className="space-y-2 border-l border-[var(--border)] text-[0.84rem] leading-snug">
        {headings.map((h) => {
          const active = activeId === h.id;
          return (
            <li key={h.id} className={h.level === 3 ? "pl-5" : "pl-3"}>
              <a
                href={`#${h.id}`}
                onClick={() => setActiveId(h.id)}
                className={`block -ml-[13px] border-l-2 py-0.5 pl-3 transition-colors ${
                  active
                    ? "border-[var(--accent)] font-semibold text-[var(--accent)]"
                    : "border-transparent text-[var(--fg-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
