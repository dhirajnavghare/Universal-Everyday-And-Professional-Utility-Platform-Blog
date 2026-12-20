"use client";

import { useRouter } from "next/navigation";
import { diffLines } from "diff";
import {
  ExternalLink,
  Eye,
  PenLine,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import type { ArticleRecord, ArticleRevisionRecord } from "@/lib/types";
import { extractMarkdownHeadings, formatDateTime, getArticleUrlPath } from "@/lib/utils";
import { MarkdownArticle } from "../MarkdownArticle";
import { adminFetch } from "./admin-fetch";
import { StatusBadge } from "./StatusBadge";

export function DraftEditorClient({
  article,
  revisions,
}: {
  article: ArticleRecord;
  revisions: ArticleRevisionRecord[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(article.title);
  const [seoTitle, setSeoTitle] = useState(article.seoTitle);
  const [metaDescription, setMetaDescription] = useState(article.metaDescription);
  const [excerpt, setExcerpt] = useState(article.excerpt);
  const [primaryToolSlug, setPrimaryToolSlug] = useState(article.primaryToolSlug ?? "");
  const [tagsText, setTagsText] = useState(article.tags.join(", "));
  const [contentMarkdown, setContentMarkdown] = useState(article.contentMarkdown);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [changeSummary, setChangeSummary] = useState("");
  const [status, setStatus] = useState(article.status);
  const [regenHeading, setRegenHeading] = useState(
    extractMarkdownHeadings(article.contentMarkdown).find((h) => h.level === 2)?.text ?? ""
  );
  const [regenNote, setRegenNote] = useState("");
  const [compareRevId, setCompareRevId] = useState<string>(
    revisions[1]?.id ?? revisions[0]?.id ?? ""
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const headings = extractMarkdownHeadings(contentMarkdown).filter((h) => h.level === 2);
  const selectedRev = revisions.find((r) => r.id === compareRevId);
  const diffParts = selectedRev ? diffLines(selectedRev.contentMarkdown, contentMarkdown) : [];

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const toolSlug = primaryToolSlug.trim() || null;
    const mergedTools = toolSlug
      ? Array.from(new Set([toolSlug, ...article.toolSlugs]))
      : article.toolSlugs;
    const res = await adminFetch(`/api/admin/articles/${article.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title,
        seoTitle,
        metaDescription,
        excerpt,
        primaryToolSlug: toolSlug,
        toolSlugs: mergedTools,
        tags,
        contentMarkdown,
        status,
        changeSummary: changeSummary || "Manual editorial edit.",
      }),
    });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Failed to save.");
    else {
      setChangeSummary("");
      setMsg("Saved new revision.");
      router.refresh();
    }
  };

  const runQuality = async () => {
    setBusy(true);
    setMsg(null);
    const res = await adminFetch(`/api/admin/articles/${article.id}/quality`, { method: "POST" });
    const data = (await res.json()) as {
      report?: { overallScore: number; originalityScore: number; passedGate: boolean };
      error?: string;
    };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Quality check failed.");
    else {
      setMsg(
        `Quality updated: ${data.report?.overallScore}/100 · originality ${data.report?.originalityScore}% · gate=${data.report?.passedGate ? "PASS" : "REVIEW"}.`
      );
      router.refresh();
    }
  };

  const queueRegen = async () => {
    if (!regenHeading) return;
    setBusy(true);
    setMsg(null);
    const res = await adminFetch(`/api/admin/articles/${article.id}/regenerate-section`, {
      method: "POST",
      body: JSON.stringify({ sectionHeading: regenHeading, instructions: regenNote }),
    });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Failed to queue section regeneration.");
    else {
      setMsg(`Queued regeneration for "## ${regenHeading}". Run the job queue batch to process.`);
      setRegenNote("");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Permanently delete "${article.title}" and all its revisions?`)) return;
    setBusy(true);
    const res = await adminFetch(`/api/admin/articles/${article.id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Delete failed.");
    else router.push("/admin/drafts");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge status={article.status} />
          <span className="text-xs text-[var(--fg-subtle)]">
            v{article.currentVersion} · {article.wordCount} words · Quality:{" "}
            {article.qualityScore ?? "—"}/100
          </span>
          {article.status === "PUBLISHED" && (
            <a
              href={getArticleUrlPath(article.routePrefix, article.slug)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              View Live
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={runQuality}
            className="ed-btn-secondary text-xs"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Run Quality Checks
          </button>
          {article.status !== "PUBLISHED" && (
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="ed-btn-secondary text-xs text-[var(--danger)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
          <button type="button" disabled={busy} onClick={save} className="ed-btn-primary text-xs">
            <Save className="h-3.5 w-3.5" />
            Save Revision
          </button>
        </div>
      </div>

      {msg && (
        <p className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent)]">
          {msg}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="ed-card space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold">Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                SEO Title ({seoTitle.length}/65)
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleRecord["status"])}
                className="w-full text-xs"
              >
                {[
                  "IDEA",
                  "DRAFT",
                  "AI_REVIEW",
                  "EDITOR_REVIEW",
                  "APPROVED",
                  "SCHEDULED",
                  "PUBLISHED",
                  "NEEDS_UPDATE",
                  "ARCHIVED",
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Primary Dhiraj.app Tool Slug
              </label>
              <input
                type="text"
                placeholder="e.g. json-formatter"
                value={primaryToolSlug}
                onChange={(e) => setPrimaryToolSlug(e.target.value)}
                className="w-full font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="JSON, Web APIs, Basics"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full text-xs"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Meta Description ({metaDescription.length}/160)
            </label>
            <input
              type="text"
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className="w-full text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Excerpt</label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="w-full text-xs"
            />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold">Markdown Content</label>
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setEditorMode("write")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    editorMode === "write"
                      ? "bg-[var(--surface)] text-[var(--fg)] shadow-xs"
                      : "text-[var(--fg-subtle)]"
                  }`}
                >
                  <PenLine className="h-3 w-3" /> Write
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("preview")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    editorMode === "preview"
                      ? "bg-[var(--surface)] text-[var(--fg)] shadow-xs"
                      : "text-[var(--fg-subtle)]"
                  }`}
                >
                  <Eye className="h-3 w-3" /> Preview
                </button>
              </div>
            </div>
            {editorMode === "write" ? (
              <textarea
                rows={22}
                value={contentMarkdown}
                onChange={(e) => setContentMarkdown(e.target.value)}
                className="w-full font-mono text-xs leading-relaxed"
              />
            ) : (
              <div className="max-h-[560px] overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-5">
                <MarkdownArticle content={contentMarkdown} />
              </div>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Change Summary (for revision history)
            </label>
            <input
              type="text"
              placeholder="e.g. Verified EMI formula and clarified flat-rate warning"
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              className="w-full text-xs"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="ed-card space-y-2.5 p-4">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              Regenerate Section (Queued)
            </h2>
            <select
              value={regenHeading}
              onChange={(e) => setRegenHeading(e.target.value)}
              className="w-full text-xs"
            >
              {headings.map((h) => (
                <option key={h.id} value={h.text}>
                  ## {h.text}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              placeholder="Optional instructions for regenerating this section..."
              value={regenNote}
              onChange={(e) => setRegenNote(e.target.value)}
              className="w-full text-xs"
            />
            <button
              type="button"
              disabled={busy || !regenHeading}
              onClick={queueRegen}
              className="ed-btn-secondary w-full text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Queue Section Regeneration
            </button>
          </div>

          {article.qualityReport && (
            <div className="ed-card space-y-2 p-4 text-xs">
              <h2 className="font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
                Latest Quality Report
              </h2>
              <p>
                Score: <strong>{article.qualityReport.overallScore}/100</strong>
              </p>
              <p>
                Originality screening: <strong>{article.qualityReport.originalityScore}%</strong>
              </p>
              <p>
                Avg sentence length:{" "}
                <strong>{article.qualityReport.avgSentenceLength} words</strong>
              </p>
              <p>
                Math checks:{" "}
                <strong>
                  {article.qualityReport.mathChecks.filter((c) => c.passed).length}/
                  {article.qualityReport.mathChecks.length} passed
                </strong>
              </p>
              <p>
                Code checks:{" "}
                <strong>
                  {article.qualityReport.codeChecks.filter((c) => c.passed).length}/
                  {article.qualityReport.codeChecks.length} passed
                </strong>
              </p>
              <p className="text-[11px] text-[var(--fg-subtle)]">{article.qualityReport.notice}</p>
            </div>
          )}

          <div className="ed-card space-y-2 p-4 text-xs">
            <h2 className="font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
              Revision History ({revisions.length})
            </h2>
            <select
              value={compareRevId}
              onChange={(e) => setCompareRevId(e.target.value)}
              className="w-full text-xs"
            >
              {revisions.map((r) => (
                <option key={r.id} value={r.id}>
                  v{r.version} — {r.editedByName} ({formatDateTime(r.createdAt)})
                </option>
              ))}
            </select>
            {selectedRev && (
              <div className="max-h-72 overflow-auto rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2 font-mono text-[10px] leading-snug">
                {diffParts.map((part, idx) => (
                  <pre
                    key={idx}
                    className={`whitespace-pre-wrap ${
                      part.added
                        ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
                        : part.removed
                          ? "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200"
                          : "opacity-75"
                    }`}
                  >
                    {part.added ? "+ " : part.removed ? "- " : "  "}
                    {part.value}
                  </pre>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
