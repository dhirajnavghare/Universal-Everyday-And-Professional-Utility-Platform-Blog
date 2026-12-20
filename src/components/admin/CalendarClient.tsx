"use client";

import { useRouter } from "next/navigation";
import { Play, XCircle } from "lucide-react";
import { useState } from "react";
import { adminFetch } from "./admin-fetch";

export function CalendarClient({
  approvedArticles,
}: {
  approvedArticles: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [articleId, setArticleId] = useState(approvedArticles[0]?.id ?? "");
  const [publishAt, setPublishAt] = useState(() => {
    const dt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return dt.toISOString().slice(0, 16);
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const schedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleId) return;
    setBusy(true);
    const res = await adminFetch(`/api/admin/articles/${articleId}/schedule`, {
      method: "POST",
      body: JSON.stringify({ publishAt: new Date(publishAt).toISOString() }),
    });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Could not schedule.");
    else {
      setMsg("Article scheduled for approved publication.");
      router.refresh();
    }
  };

  const publishDue = async () => {
    setBusy(true);
    const res = await adminFetch("/api/admin/jobs/run", { method: "POST" });
    const data = (await res.json()) as { summary?: { publishedScheduled: number }; error?: string };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Could not run scheduler.");
    else {
      setMsg(`Published ${data.summary?.publishedScheduled ?? 0} due scheduled article(s).`);
      router.refresh();
    }
  };

  return (
    <form
      onSubmit={schedule}
      className="ed-card mb-6 grid gap-3 p-5 sm:grid-cols-[1fr_220px_auto_auto] sm:items-end"
    >
      <div>
        <label className="mb-1 block text-xs font-semibold">Approved Article</label>
        <select
          value={articleId}
          onChange={(e) => setArticleId(e.target.value)}
          className="w-full text-xs"
        >
          {approvedArticles.length === 0 ? (
            <option value="">No APPROVED articles waiting to schedule</option>
          ) : (
            approvedArticles.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))
          )}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold">Publish Date/Time</label>
        <input
          type="datetime-local"
          value={publishAt}
          onChange={(e) => setPublishAt(e.target.value)}
          className="w-full text-xs"
        />
      </div>
      <button type="submit" disabled={busy || !articleId} className="ed-btn-primary text-xs">
        Schedule
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={publishDue}
        className="ed-btn-secondary text-xs"
      >
        <Play className="h-3.5 w-3.5" />
        Publish Due
      </button>
      {msg && <p className="text-xs font-medium text-[var(--accent)] sm:col-span-4">{msg}</p>}
    </form>
  );
}

export function CancelScheduleButton({
  articleId,
  scheduleId,
}: {
  articleId: string;
  scheduleId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    if (!window.confirm("Cancel this scheduled publication and return the article to APPROVED?"))
      return;
    setBusy(true);
    await adminFetch(
      `/api/admin/articles/${articleId}/schedule?scheduleId=${encodeURIComponent(scheduleId)}`,
      { method: "DELETE" }
    );
    setBusy(false);
    router.refresh();
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={cancel}
      className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
    >
      <XCircle className="h-3 w-3" />
      Cancel
    </button>
  );
}
