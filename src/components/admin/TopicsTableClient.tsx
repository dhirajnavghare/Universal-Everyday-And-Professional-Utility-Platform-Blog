"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Sparkles, XCircle } from "lucide-react";
import { useState } from "react";
import type { TopicRecord } from "@/lib/types";
import { adminFetch } from "./admin-fetch";
import { StatusBadge } from "./StatusBadge";

export function TopicsTableClient({ topics }: { topics: TopicRecord[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [msg, setMsg] = useState<string | null>(null);

  const visible = topics.filter((t) => statusFilter === "ALL" || t.status === statusFilter);

  const updateStatus = async (id: string, status: "idea" | "dismissed") => {
    setBusyId(id);
    setMsg(null);
    const res = await adminFetch("/api/admin/topics", {
      method: "PATCH",
      body: JSON.stringify({ id, status }),
    });
    const data = (await res.json()) as { error?: string };
    setBusyId(null);
    if (!res.ok) setMsg(data.error || "Update failed.");
    else {
      setMsg(`Topic marked ${status}.`);
      router.refresh();
    }
  };

  const queueDraft = async (topicId: string) => {
    setBusyId(topicId);
    setMsg(null);
    const res = await adminFetch("/api/admin/generate", {
      method: "POST",
      body: JSON.stringify({ topicId }),
    });
    const data = (await res.json()) as { error?: string };
    setBusyId(null);
    if (!res.ok) setMsg(data.error || "Could not queue generation.");
    else {
      setMsg("Queued draft generation job (open section 5. AI Generation to run).");
      router.refresh();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {["ALL", "idea", "queued", "drafted", "dismissed"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
              statusFilter === st
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>
      {msg && (
        <p className="rounded-lg bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent)]">
          {msg}
        </p>
      )}
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Topic & Question</th>
              <th className="p-3 font-semibold">Category</th>
              <th className="p-3 font-semibold">Linked Tools</th>
              <th className="p-3 font-semibold">Priority</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-[var(--fg-subtle)]">
                  No topics match this filter.
                </td>
              </tr>
            ) : (
              visible.map((t) => (
                <tr key={t.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-3">
                    <p className="font-semibold text-[var(--fg)]">{t.title}</p>
                    <p className="text-[11px] text-[var(--fg-subtle)]">{t.targetQuestion}</p>
                  </td>
                  <td className="p-3">{t.categorySlug}</td>
                  <td className="p-3 font-mono text-[11px]">{t.toolSlugs.join(", ") || "—"}</td>
                  <td className="p-3">
                    {t.priority}
                    {t.isHighImpact ? " (High-impact)" : ""}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {t.status === "idea" && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === t.id}
                            onClick={() => queueDraft(t.id)}
                            className="inline-flex items-center gap-1 rounded border border-[var(--accent)] bg-[var(--accent-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)] cursor-pointer"
                          >
                            <Sparkles className="h-3 w-3" />
                            Queue
                          </button>
                          <button
                            type="button"
                            disabled={busyId === t.id}
                            onClick={() => updateStatus(t.id, "dismissed")}
                            className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] cursor-pointer"
                          >
                            <XCircle className="h-3 w-3" />
                            Dismiss
                          </button>
                        </>
                      )}
                      {t.status === "dismissed" && (
                        <button
                          type="button"
                          disabled={busyId === t.id}
                          onClick={() => updateStatus(t.id, "idea")}
                          className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] font-medium text-[var(--accent)] cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Restore
                        </button>
                      )}
                    </div>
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
