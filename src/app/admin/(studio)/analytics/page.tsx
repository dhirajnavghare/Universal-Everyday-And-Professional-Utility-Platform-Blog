import { getReadyRepository } from "@/lib/repository";

export default async function AdminAnalyticsPage() {
  const repo = await getReadyRepository();
  const summary = await repo.getAnalyticsSummary();
  const maxViews = Math.max(1, ...summary.topArticles.map((a) => a.views));

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          15. Privacy-First Analytics
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Cookie-free, IP-free aggregate engagement tracking respecting browser DNT & Global Privacy
          Control.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Total Article Views</p>
          <p className="mt-1 font-editorial text-3xl font-bold">{summary.totalViews}</p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Dhiraj.app Tool Clicks</p>
          <p className="mt-1 font-editorial text-3xl font-bold text-[var(--accent)]">
            {summary.totalToolClicks}
          </p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Article → Tool Conversion</p>
          <p className="mt-1 font-editorial text-3xl font-bold text-[var(--success)]">
            {summary.conversionRatePercent}%
          </p>
        </div>
      </div>

      {summary.topArticles.length > 0 && (
        <div className="ed-card p-5">
          <h2 className="mb-3 text-sm font-semibold">Views vs Companion Tool Clicks</h2>
          <div
            className="space-y-2.5"
            role="img"
            aria-label="Bar chart comparing guide views and Dhiraj.app tool clicks"
          >
            {summary.topArticles.slice(0, 8).map((a) => (
              <div key={a.slug} className="space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="truncate font-mono">{a.slug}</span>
                  <span className="shrink-0 text-[var(--fg-subtle)]">
                    {a.views} views · {a.toolClicks} clicks
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <div
                    className="bg-[var(--accent)]"
                    style={{ width: `${Math.round((a.views / maxViews) * 100)}%` }}
                  />
                  {a.toolClicks > 0 && (
                    <div
                      className="bg-[var(--success)]"
                      style={{
                        width: `${Math.min(100, Math.round((a.toolClicks / maxViews) * 100))}%`,
                      }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="ed-card p-5">
          <h2 className="mb-3 text-sm font-semibold">Top Guides</h2>
          {summary.topArticles.length === 0 ? (
            <p className="text-xs text-[var(--fg-subtle)]">No views recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {summary.topArticles.map((a) => (
                <li
                  key={a.slug}
                  className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-0"
                >
                  <span className="font-mono">{a.slug}</span>
                  <span>
                    {a.views} views · {a.toolClicks} clicks
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ed-card p-5">
          <h2 className="mb-3 text-sm font-semibold">Top Search Queries</h2>
          {summary.topSearchQueries.length === 0 ? (
            <p className="text-xs text-[var(--fg-subtle)]">No searches recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {summary.topSearchQueries.map((q) => (
                <li
                  key={q.query}
                  className="flex items-center justify-between border-b border-[var(--border)] pb-2 last:border-0"
                >
                  <span>{q.query}</span>
                  <strong>{q.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
