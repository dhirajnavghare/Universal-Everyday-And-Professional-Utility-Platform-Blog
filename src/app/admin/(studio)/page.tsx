import Link from "next/link";
import { getReadyRepository } from "@/lib/repository";
import { formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function AdminOverviewPage() {
  const repo = await getReadyRepository();
  const [articles, tools, topics, jobs, analytics, aiLogs, history] = await Promise.all([
    repo.listArticles(),
    repo.listTools(),
    repo.listTopics(),
    repo.listAiJobs({ limit: 10 }),
    repo.getAnalyticsSummary(),
    repo.listAiLogs(10),
    repo.listContentUpdateHistory(undefined, 10),
  ]);

  const countStatus = (s: string) => articles.filter((a) => a.status === s).length;
  const totalTokens = aiLogs.reduce((sum, l) => sum + l.totalTokens, 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          1. Editorial Overview
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Snapshot of your verified Dhiraj.app catalogue, review pipeline, AI budget, and reader
          engagement.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ed-card p-5">
          <p className="text-xs font-medium text-[var(--fg-subtle)]">Published Guides</p>
          <p className="mt-1 font-editorial text-3xl font-bold text-[var(--fg)]">
            {countStatus("PUBLISHED")}
          </p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs font-medium text-[var(--fg-subtle)]">Pending Review / Drafts</p>
          <p className="mt-1 font-editorial text-3xl font-bold text-[var(--accent)]">
            {countStatus("DRAFT") + countStatus("AI_REVIEW") + countStatus("EDITOR_REVIEW")}
          </p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs font-medium text-[var(--fg-subtle)]">Verified Dhiraj.app Tools</p>
          <p className="mt-1 font-editorial text-3xl font-bold text-[var(--success)]">
            {tools.filter((t) => t.availabilityStatus === "active").length}
          </p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs font-medium text-[var(--fg-subtle)]">Article → Tool Conversion</p>
          <p className="mt-1 font-editorial text-3xl font-bold text-[var(--fg)]">
            {analytics.conversionRatePercent}%
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ed-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--fg)]">Pipeline Summary</h2>
            <Link
              href="/admin/review"
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Open Review Queue
            </Link>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
              Topics discovered: <strong>{topics.length}</strong>
            </span>
            <span className="rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
              Approved: <strong>{countStatus("APPROVED")}</strong>
            </span>
            <span className="rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
              Scheduled: <strong>{countStatus("SCHEDULED")}</strong>
            </span>
            <span className="rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
              Needs update: <strong>{countStatus("NEEDS_UPDATE")}</strong>
            </span>
            <span className="rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
              Recent AI tokens: <strong>{totalTokens.toLocaleString()}</strong>
            </span>
          </div>
        </div>

        <div className="ed-card p-5">
          <h2 className="mb-3 text-sm font-semibold text-[var(--fg)]">Recent Job Queue Activity</h2>
          {jobs.length === 0 ? (
            <p className="text-xs text-[var(--fg-subtle)]">No jobs queued yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {jobs.slice(0, 5).map((j) => (
                <li
                  key={j.id}
                  className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2 last:border-0"
                >
                  <span className="truncate font-medium">{j.jobType}</span>
                  <StatusBadge status={j.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="ed-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-[var(--fg)]">Recent Editorial Audit Log</h2>
        {history.length === 0 ? (
          <p className="text-xs text-[var(--fg-subtle)]">No recorded edits yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {history.map((h) => (
              <li
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2 last:border-0"
              >
                <span>
                  <strong className="text-[var(--fg)]">{h.action}</strong> — {h.summary}
                </span>
                <span className="text-[var(--fg-subtle)]">
                  {h.actorName} · {formatDateTime(h.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
