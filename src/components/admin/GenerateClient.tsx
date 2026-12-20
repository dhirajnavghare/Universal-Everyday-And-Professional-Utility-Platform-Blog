"use client";

import { useRouter } from "next/navigation";
import { Play, Sparkles } from "lucide-react";
import { useState } from "react";
import { adminFetch } from "./admin-fetch";

export function GenerateClient({
  topics,
}: {
  topics: Array<{ id: string; title: string; categorySlug: string; status: string }>;
}) {
  const router = useRouter();
  const [topicId, setTopicId] = useState(topics[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const enqueue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicId) return;
    setBusy(true);
    setMsg(null);
    const res = await adminFetch("/api/admin/generate", {
      method: "POST",
      body: JSON.stringify({ topicId, adminNotes: notes }),
    });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Could not queue job.");
    else {
      setNotes("");
      setMsg("Draft generation job queued. It will never auto-publish without human review.");
      router.refresh();
    }
  };

  const runBatch = async () => {
    setBusy(true);
    setMsg(null);
    const res = await adminFetch("/api/admin/jobs/run", { method: "POST" });
    const data = (await res.json()) as {
      summary?: {
        claimedJobs: number;
        completedJobs: number;
        pausedJobs: number;
        failedJobs: number;
        publishedScheduled: number;
      };
      error?: string;
    };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Batch run failed.");
    else {
      const s = data.summary!;
      setMsg(
        `Processed batch: claimed=${s.claimedJobs}, completed=${s.completedJobs}, paused=${s.pausedJobs}, failed=${s.failedJobs}, publishedScheduled=${s.publishedScheduled}.`
      );
      router.refresh();
    }
  };

  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-2">
      <form onSubmit={enqueue} className="ed-card space-y-3 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
          <Sparkles className="h-4 w-4 text-[var(--accent)]" />
          Queue New AI Draft (Gemini API)
        </h2>
        <select
          value={topicId}
          onChange={(e) => setTopicId(e.target.value)}
          className="w-full text-xs"
        >
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              [{t.status}] {t.title}
            </option>
          ))}
        </select>
        <textarea
          rows={3}
          placeholder="Optional first-party administrator notes, formulas, or examples to emphasize..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full text-xs"
        />
        <button type="submit" disabled={busy || !topicId} className="ed-btn-primary text-xs">
          Queue Draft Generation Job
        </button>
      </form>

      <div className="ed-card flex flex-col justify-between p-5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--fg)]">Run Bounded Job Queue Batch</h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-subtle)]">
            Executes up to 3 pending jobs with database locking, retries, token budget enforcement,
            and scheduled publication checks — the exact same finite handler invoked by Hostinger
            Cron.
          </p>
        </div>
        <div className="mt-4 space-y-2">
          <button
            type="button"
            disabled={busy}
            onClick={runBatch}
            className="ed-btn-secondary text-xs"
          >
            <Play className="h-3.5 w-3.5" />
            Run Queue Batch Now
          </button>
          {msg && <p className="text-xs font-medium text-[var(--accent)]">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
