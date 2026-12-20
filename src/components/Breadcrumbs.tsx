import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--fg-subtle)]"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3 w-3 opacity-60" aria-hidden="true" />}
            {item.href && !isLast ? (
              <Link href={item.href} className="hover:text-[var(--accent)] hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "font-medium text-[var(--fg-muted)]" : undefined}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
