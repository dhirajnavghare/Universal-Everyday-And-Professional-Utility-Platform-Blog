import { ArrowUpRight, ShieldCheck, Wrench } from "lucide-react";
import type { SupportedLocale, ToolRecord } from "@/lib/types";
import { TrackedToolLink } from "./TrackedToolLink";

export function ToolCtaCard({
  tool,
  articleSlug,
  categorySlug,
  locale = "en",
}: {
  tool: ToolRecord;
  articleSlug: string;
  categorySlug: string;
  locale?: SupportedLocale;
}) {
  return (
    <aside className="no-print my-8 max-w-[68ch] rounded-md border-l-4 border-l-[var(--accent)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 editorial-kicker text-[10px]">
            <Wrench className="h-3 w-3" />
            Companion Tool · Dhiraj.app
          </p>
          <h3 className="font-editorial text-xl font-bold text-[var(--fg)]">{tool.name}</h3>
          <p className="max-w-lg text-sm text-[var(--fg-muted)]">{tool.description}</p>
          <p className="inline-flex items-center gap-1.5 pt-1 text-xs text-[var(--fg-subtle)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" />
            Free · Verified active · Browser-first
          </p>
        </div>
        <TrackedToolLink
          href={tool.url}
          toolSlug={tool.slug}
          articleSlug={articleSlug}
          categorySlug={categorySlug}
          locale={locale}
          className="ed-btn-primary shrink-0"
        >
          Open Tool
          <ArrowUpRight className="h-4 w-4" />
        </TrackedToolLink>
      </div>
    </aside>
  );
}
