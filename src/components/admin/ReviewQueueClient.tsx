"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import type { ArticleRecord } from "@/lib/types";
import { adminFetch } from "./admin-fetch";
import { StatusBadge } from "./StatusBadge";

export function ReviewQueueClient({ articles }: { articles: ArticleRecord[] }) {
  const router = useRouter();
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const submitReview = async (
    articleId: string,
    decision: "approved" | "changes_requested" | "rejected",
    publishNow = false
  ) => {
    const notes = (notesById[articleId] || "").trim();
    if (notes.length < 5) {
      setMsg(
        "Please enter concise human review notes (at least 5 characters) before recording a decision."
      );
      return;
    }
    setBusyId(articleId);
    setMsg(null);
    const res = await adminFetch(`/api/admin/articles/${articleId}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, notes, publishNow }),
    });
    const data = (await res.json()) as { error?: string };
    setBusyId(null);
    if (!res.ok) setMsg(data.error || "Review failed.");
    else {
      setMsg(`Recorded ${decision}${publishNow ? " + published" : ""}.`);
      router.refresh();
    }
  };

  if (articles.length === 0) {
    return (
      <div className="ed-card p-8 text-center text-sm text-[var(--fg-muted)]">
        No articles currently waiting in AI_REVIEW, EDITOR_REVIEW, or DRAFT.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {msg && (
        <p className="rounded-lg bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent)]">
          {msg}
        </p>
      )}
      {articles.map((art) => {
        const rep = art.qualityReport;
        const issues = rep
          ? [
              ...rep.seoIssues,
              ...rep.linkIssues,
              ...rep.grammarIssues,
              ...rep.duplicateTopicWarnings,
              ...rep.mathChecks
                .filter((c) => !c.passed)
                .map((c) => `Math check failed: ${c.label}`),
              ...rep.codeChecks
                .filter((c) => !c.passed)
                .map((c) => `Code check failed: ${c.label}`),
              ...(!rep.disclaimerPresent
                ? ["Missing required educational non-advice disclaimer."]
                : []),
            ]
          : [];
        return (
          <div key={art.id} className="ed-card p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={art.status} />
                  {rep && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        rep.passedGate
                          ? "bg-[var(--success-soft)] text-[var(--success)]"
                          : "bg-[var(--warm-soft)] text-[var(--warm)]"
                      }`}
                    >
                      {rep.passedGate ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      Gate: {rep.passedGate ? "PASS" : "CHECK ISSUES"}
                    </span>
                  )}
                  <span className="text-xs text-[var(--fg-subtle)]">
                    {art.locale.toUpperCase()} · {art.wordCount} words · Quality:{" "}
                    {art.qualityScore ?? "—"}/100 · Originality: {art.originalityScore ?? "—"}%
                  </span>
                </div>
                <h2 className="mt-1.5 font-editorial text-xl font-bold text-[var(--fg)]">
                  <Link
                    href={`/admin/drafts/${art.id}`}
                    className="hover:text-[var(--accent)] hover:underline"
                  >
                    {art.title}
                  </Link>
                </h2>
                <p className="text-xs text-[var(--fg-muted)]">{art.excerpt}</p>
              </div>
              <Link href={`/admin/drafts/${art.id}`} className="ed-btn-secondary text-xs">
                Open Editor
              </Link>
            </div>

            {issues.length > 0 && (
              <div className="rounded-lg border border-[var(--warm)]/40 bg-[var(--warm-soft)] p-3 text-xs text-[var(--fg)]">
                <p className="font-semibold mb-1">
                  Automated Screening Findings ({issues.length}):
                </p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {issues.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            )}

            <textarea
              rows={2}
              placeholder="Mandatory human review notes (accuracy, originality, tool link, disclaimer verified)..."
              value={notesById[art.id] ?? ""}
              onChange={(e) => setNotesById((p) => ({ ...p, [art.id]: e.target.value }))}
              className="w-full text-xs"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busyId === art.id}
                onClick={() => submitReview(art.id, "approved", false)}
                className="ed-btn-secondary text-xs"
              >
                Approve
              </button>
              <button
                type="button"
                disabled={busyId === art.id}
                onClick={() => submitReview(art.id, "approved", true)}
                className="ed-btn-primary text-xs"
              >
                Approve & Publish
              </button>
              <button
                type="button"
                disabled={busyId === art.id}
                onClick={() => submitReview(art.id, "changes_requested", false)}
                className="ed-btn-secondary text-xs"
              >
                Request Changes
              </button>
              <button
                type="button"
                disabled={busyId === art.id}
                onClick={() => submitReview(art.id, "rejected", false)}
                className="ed-btn-secondary text-xs text-[var(--danger)]"
              >
                Reject & Archive
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
