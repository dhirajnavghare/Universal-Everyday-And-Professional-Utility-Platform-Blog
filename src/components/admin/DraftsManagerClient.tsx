"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { ArticleRecord } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { adminFetch } from "./admin-fetch";
import { StatusBadge } from "./StatusBadge";

const STATUS_OPTIONS = [
  "ALL",
  "DRAFT",
  "AI_REVIEW",
  "EDITOR_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
  "NEEDS_UPDATE",
  "ARCHIVED",
];

export function DraftsManagerClient({
  articles,
  categories,
}: {
  articles: ArticleRecord[];
  categories: Array<{ slug: string; name: string }>;
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? "everyday-productivity");
  const [locale, setLocale] = useState<"en" | "mr" | "hi">("en");
  const [primaryToolSlug, setPrimaryToolSlug] = useState("");
  const [body, setBody] = useState(
    "## Introduction\n\nWrite your original explanation here.\n\n## Worked Example\n\nAdd a clear step-by-step example.\n\n## Conclusion\n\nSummarize the key takeaway."
  );
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (!q) return true;
      return `${a.title} ${a.slug} ${a.categorySlug} ${a.primaryToolSlug ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [articles, statusFilter, query]);

  const createDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await adminFetch("/api/admin/articles", {
      method: "POST",
      body: JSON.stringify({
        title,
        excerpt,
        categorySlug,
        locale,
        primaryToolSlug: primaryToolSlug.trim() || null,
        toolSlugs: primaryToolSlug.trim() ? [primaryToolSlug.trim()] : [],
        contentMarkdown: body,
      }),
    });
    const data = (await res.json()) as { article?: { id: string }; error?: string };
    setBusy(false);
    if (!res.ok) {
      setMsg(data.error || "Could not create draft.");
      return;
    }
    setShowNew(false);
    setTitle("");
    setExcerpt("");
    setPrimaryToolSlug("");
    if (data.article?.id) {
      router.push(`/admin/drafts/${data.article.id}`);
    } else {
      router.refresh();
    }
  };

  const deleteDraft = async (id: string, artTitle: string) => {
    if (
      !window.confirm(
        `Delete draft "${artTitle}"? This removes its revisions and links permanently.`
      )
    ) {
      return;
    }
    setBusy(true);
    setMsg(null);
    const res = await adminFetch(`/api/admin/articles/${id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Could not delete article.");
    else {
      setMsg(`Deleted "${artTitle}".`);
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-subtle)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter drafts by title, slug, or tool..."
            aria-label="Filter drafts"
            className="w-full pl-8 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="ed-btn-primary text-xs"
        >
          {showNew ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {showNew ? "Close Form" : "New Manual Draft"}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STATUS_OPTIONS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
              statusFilter === st
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--accent)]"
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

      {showNew && (
        <form onSubmit={createDraft} className="ed-card space-y-3 p-5">
          <h2 className="text-sm font-semibold text-[var(--fg)]">Create New Manual Draft</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              minLength={6}
              placeholder="Headline (min 6 chars)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs"
            />
            <input
              type="text"
              placeholder="Verified Dhiraj.app tool slug (optional)"
              value={primaryToolSlug}
              onChange={(e) => setPrimaryToolSlug(e.target.value)}
              className="w-full text-xs"
            />
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full text-xs"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as "en" | "mr" | "hi")}
              className="w-full text-xs"
            >
              <option value="en">English (en)</option>
              <option value="mr">Marathi (mr)</option>
              <option value="hi">Hindi (hi)</option>
            </select>
          </div>
          <input
            type="text"
            required
            minLength={10}
            placeholder="2-sentence reader excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="w-full text-xs"
          />
          <textarea
            rows={8}
            required
            minLength={50}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full font-mono text-xs"
          />
          <button type="submit" disabled={busy} className="ed-btn-primary text-xs">
            Create & Open Editor
          </button>
        </form>
      )}

      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Title</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Locale</th>
              <th className="p-3 font-semibold">Words</th>
              <th className="p-3 font-semibold">Quality</th>
              <th className="p-3 font-semibold">Updated</th>
              <th className="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-[var(--fg-subtle)]">
                  No drafts match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((a) => (
                <tr key={a.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-3">
                    <Link
                      href={`/admin/drafts/${a.id}`}
                      className="font-semibold text-[var(--accent)] hover:underline"
                    >
                      {a.title}
                    </Link>
                    <p className="font-mono text-[10px] text-[var(--fg-subtle)]">
                      /{a.routePrefix}/{a.slug}
                    </p>
                  </td>
                  <td className="p-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="p-3 uppercase">{a.locale}</td>
                  <td className="p-3">{a.wordCount}</td>
                  <td className="p-3 font-semibold">{a.qualityScore ?? "—"}/100</td>
                  <td className="p-3 text-[var(--fg-subtle)]">{formatDate(a.updatedAt)}</td>
                  <td className="p-3">
                    {a.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteDraft(a.id, a.title)}
                        aria-label={`Delete ${a.title}`}
                        className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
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
