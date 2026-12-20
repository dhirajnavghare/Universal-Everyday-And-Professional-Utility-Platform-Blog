"use client";

import { useRouter } from "next/navigation";
import { Compass, Sparkles } from "lucide-react";
import { useState } from "react";
import { adminFetch } from "./admin-fetch";

export function TopicsClient({
  categories,
}: {
  categories: Array<{ slug: string; name: string }>;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [question, setQuestion] = useState("");
  const [catSlug, setCatSlug] = useState(categories[0]?.slug ?? "everyday-productivity");
  const [toolSlug, setToolSlug] = useState("");

  const discover = async () => {
    setBusy(true);
    setMessage(null);
    const res = await adminFetch("/api/admin/topics/discover", {
      method: "POST",
      body: JSON.stringify({ limit: 20 }),
    });
    const data = (await res.json()) as {
      result?: { topicsCreated: number; clustersCreated: number; duplicatesSkipped: number };
      error?: string;
    };
    setBusy(false);
    if (!res.ok) setMessage(data.error || "Discovery failed.");
    else {
      setMessage(
        `Discovered ${data.result?.topicsCreated ?? 0} new topics and ${data.result?.clustersCreated ?? 0} clusters (${data.result?.duplicatesSkipped ?? 0} duplicates skipped).`
      );
      router.refresh();
    }
  };

  const addTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await adminFetch("/api/admin/topics", {
      method: "POST",
      body: JSON.stringify({
        title,
        targetQuestion: question,
        categorySlug: catSlug,
        toolSlugs: toolSlug.trim() ? [toolSlug.trim()] : [],
      }),
    });
    const data = (await res.json()) as { error?: string };
    setBusy(false);
    if (!res.ok) setMessage(data.error || "Could not add topic.");
    else {
      setTitle("");
      setQuestion("");
      setToolSlug("");
      setMessage("Added topic idea.");
      router.refresh();
    }
  };

  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-2">
      <div className="ed-card p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
          <Compass className="h-4 w-4 text-[var(--accent)]" />
          Tool-to-Article Intelligence Engine
        </h2>
        <p className="mt-1 text-xs text-[var(--fg-subtle)]">
          Automatically proposes deduplicated evergreen questions derived strictly from verified
          active Dhiraj.app tools.
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={discover}
          className="ed-btn-primary mt-4 text-xs"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Discover New Topics (max 20)
        </button>
        {message && <p className="mt-3 text-xs font-medium text-[var(--accent)]">{message}</p>}
      </div>

      <form onSubmit={addTopic} className="ed-card space-y-3 p-5">
        <h2 className="text-sm font-semibold text-[var(--fg)]">Add Manual Topic Idea</h2>
        <input
          type="text"
          required
          placeholder="Topic title (e.g. How Cron Expressions Work)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-xs"
        />
        <input
          type="text"
          required
          placeholder="Target reader question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full text-xs"
        />
        <div className="grid grid-cols-2 gap-2">
          <select value={catSlug} onChange={(e) => setCatSlug(e.target.value)} className="text-xs">
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Tool slug (optional)"
            value={toolSlug}
            onChange={(e) => setToolSlug(e.target.value)}
            className="text-xs"
          />
        </div>
        <button type="submit" disabled={busy} className="ed-btn-secondary text-xs">
          Add Topic
        </button>
      </form>
    </div>
  );
}
