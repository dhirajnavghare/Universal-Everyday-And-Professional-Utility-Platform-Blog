import type { ArticleStatus } from "@/lib/types";

const STYLES: Record<string, string> = {
  IDEA: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  DRAFT:
    "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800",
  AI_REVIEW:
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800",
  EDITOR_REVIEW:
    "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800",
  APPROVED:
    "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-800",
  SCHEDULED:
    "bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-800",
  PUBLISHED:
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800",
  NEEDS_UPDATE:
    "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-200 dark:border-orange-800",
  ARCHIVED:
    "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800",
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  valid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  unavailable: "bg-rose-50 text-rose-800 border-rose-200",
  broken: "bg-rose-50 text-rose-800 border-rose-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  failed: "bg-rose-50 text-rose-800 border-rose-200",
  paused: "bg-orange-50 text-orange-800 border-orange-200",
};

export function StatusBadge({ status }: { status: ArticleStatus | string }) {
  const cls = STYLES[status] ?? STYLES.IDEA;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}
    >
      {status}
    </span>
  );
}
