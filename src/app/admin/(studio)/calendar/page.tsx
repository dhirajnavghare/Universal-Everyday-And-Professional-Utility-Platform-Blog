import { getReadyRepository } from "@/lib/repository";
import { formatDateTime } from "@/lib/utils";
import { CalendarClient, CancelScheduleButton } from "@/components/admin/CalendarClient";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function AdminCalendarPage() {
  const repo = await getReadyRepository();
  const [schedules, approved, allArticles] = await Promise.all([
    repo.listPublicationSchedules(),
    repo.listArticles({ status: "APPROVED" }),
    repo.listArticles(),
  ]);
  const titleMap = Object.fromEntries(allArticles.map((a) => [a.id, a.title]));

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          8. Publication Calendar
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Schedule human-approved articles for automated publication via Hostinger Cron.
        </p>
      </header>
      <CalendarClient approvedArticles={approved.map((a) => ({ id: a.id, title: a.title }))} />
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Article</th>
              <th className="p-3 font-semibold">Publish At</th>
              <th className="p-3 font-semibold">Scheduled By</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {schedules.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-5 text-center text-[var(--fg-subtle)]">
                  No scheduled publications yet.
                </td>
              </tr>
            ) : (
              schedules.map((s) => (
                <tr key={s.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-3 font-semibold">{titleMap[s.articleId] ?? s.articleId}</td>
                  <td className="p-3">{formatDateTime(s.publishAt)}</td>
                  <td className="p-3">{s.scheduledByName}</td>
                  <td className="p-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="p-3">
                    {s.status === "scheduled" && (
                      <CancelScheduleButton articleId={s.articleId} scheduleId={s.id} />
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
