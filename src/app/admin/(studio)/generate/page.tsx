import { getReadyRepository } from "@/lib/repository";
import { loadGeminiConfig } from "@/lib/ai/gemini";
import { formatDateTime } from "@/lib/utils";
import { GenerateClient } from "@/components/admin/GenerateClient";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function AdminGeneratePage() {
  const repo = await getReadyRepository();
  const [topics, jobs, geminiCfg] = await Promise.all([
    repo.listTopics(),
    repo.listAiJobs({ limit: 30 }),
    loadGeminiConfig(repo),
  ]);

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          5. AI Content Generation
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Model: <code>{geminiCfg.model}</code> · API Key:{" "}
          <strong>{geminiCfg.apiKey ? "Configured" : "Not set (dry-run safe)"}</strong> · Paused:{" "}
          <strong>{geminiCfg.paused ? "YES" : "NO"}</strong>
        </p>
      </header>
      <GenerateClient
        topics={topics
          .filter((t) => t.status !== "dismissed")
          .map((t) => ({
            id: t.id,
            title: t.title,
            categorySlug: t.categorySlug,
            status: t.status,
          }))}
      />
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Job Type</th>
              <th className="p-3 font-semibold">Attempts</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Summary / Error</th>
              <th className="p-3 font-semibold">Updated</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-5 text-center text-[var(--fg-subtle)]">
                  No AI generation jobs queued yet.
                </td>
              </tr>
            ) : (
              jobs.map((j) => (
                <tr key={j.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-3 font-mono">{j.jobType}</td>
                  <td className="p-3">
                    {j.attempts}/{j.maxAttempts}
                  </td>
                  <td className="p-3">
                    <StatusBadge status={j.status} />
                  </td>
                  <td className="p-3 text-[var(--fg-muted)]">
                    {j.resultSummary || j.lastError || "—"}
                  </td>
                  <td className="p-3 text-[var(--fg-subtle)]">{formatDateTime(j.updatedAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
