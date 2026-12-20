import { loadGeminiConfig } from "@/lib/ai/gemini";
import { getReadyRepository } from "@/lib/repository";
import { formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/admin/StatusBadge";

export default async function AdminAiUsagePage() {
  const repo = await getReadyRepository();
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const [config, logs, usedToday] = await Promise.all([
    loadGeminiConfig(repo),
    repo.listAiLogs(50),
    repo.getAiTokensUsedSince(startOfDay.toISOString()),
  ]);

  const totalCost = logs.reduce((s, l) => s + l.estimatedCostUsd, 0);
  const budgetPct =
    config.dailyTokenBudget > 0
      ? Math.min(100, Math.round((usedToday / config.dailyTokenBudget) * 100))
      : 0;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          14. AI Usage & API Costs
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Configurable Gemini API token budget, rate-limit audit logs, and cost estimates.
        </p>
      </header>

      <div className="rounded-xl border border-[var(--warm)]/40 bg-[var(--warm-soft)] p-4 text-xs text-[var(--fg)]">
        <strong>Pricing & data-handling reminder:</strong> Verify current Gemini API pricing,
        free-tier quotas, and terms at <code>https://ai.google.dev/pricing</code>. Free-tier Google
        AI Studio prompts may be used by Google to improve models — never submit confidential data.
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">UTC Daily Token Budget</p>
          <p className="mt-1 font-editorial text-2xl font-bold">
            {usedToday.toLocaleString()} / {config.dailyTokenBudget.toLocaleString()}
          </p>
          <div className="mt-2 h-2 rounded-full bg-[var(--surface-muted)]">
            <div
              className="h-2 rounded-full bg-[var(--accent)]"
              style={{ width: `${budgetPct}%` }}
            />
          </div>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Estimated Spend (Recent 50 Logs)</p>
          <p className="mt-1 font-editorial text-2xl font-bold">${totalCost.toFixed(4)}</p>
        </div>
        <div className="ed-card p-5">
          <p className="text-xs text-[var(--fg-subtle)]">Active Model / Pause State</p>
          <p className="mt-1 font-mono text-sm font-bold">{config.model}</p>
          <p className="text-xs text-[var(--fg-subtle)]">Paused: {config.paused ? "YES" : "NO"}</p>
        </div>
      </div>

      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Purpose</th>
              <th className="p-3 font-semibold">Model</th>
              <th className="p-3 font-semibold">Tokens</th>
              <th className="p-3 font-semibold">Est. Cost</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">When</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-5 text-center text-[var(--fg-subtle)]">
                  No Gemini API calls logged yet.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="p-3">{l.purpose}</td>
                  <td className="p-3 font-mono">{l.model}</td>
                  <td className="p-3">{l.totalTokens.toLocaleString()}</td>
                  <td className="p-3">${l.estimatedCostUsd.toFixed(5)}</td>
                  <td className="p-3">
                    <StatusBadge status={l.status} />
                  </td>
                  <td className="p-3 text-[var(--fg-subtle)]">{formatDateTime(l.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
