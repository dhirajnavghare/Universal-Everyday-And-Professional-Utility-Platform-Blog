"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import type { SyncDiffSummary } from "@/lib/types";
import { adminFetch } from "./admin-fetch";

export function ToolsSyncClient() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [diff, setDiff] = useState<SyncDiffSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runSync = async (mode: "remote" | "snapshot") => {
    setBusy(true);
    setError(null);
    try {
      const res = await adminFetch("/api/admin/tools/sync", {
        method: "POST",
        body: JSON.stringify({ mode }),
      });
      const data = (await res.json()) as { diff?: SyncDiffSummary; error?: string };
      if (!res.ok) {
        setError(data.error || "Sync failed.");
        return;
      }
      setDiff(data.diff ?? null);
      router.refresh();
    } catch {
      setError("Network error while syncing tools.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ed-card mb-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--fg)]">
            Official Catalogue Synchronisation
          </h2>
          <p className="text-xs text-[var(--fg-subtle)]">
            Fetches official MCP / <code>llms.txt</code> directory from Dhiraj.app (never scrapes
            HTML).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => runSync("remote")}
            className="ed-btn-primary text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            Sync Live from Dhiraj.app
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => runSync("snapshot")}
            className="ed-btn-secondary text-xs"
          >
            Reload Verified Snapshot
          </button>
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-[var(--danger)]">{error}</p>}

      {diff && (
        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs">
          <p className="font-semibold text-[var(--fg)]">
            Sync complete ({diff.source}): {diff.totalFetched} tools checked · +
            {diff.addedSlugs.length} added · ~{diff.updatedSlugs.length} updated · -
            {diff.unavailableSlugs.length} unavailable.
          </p>
          {diff.warnings.length > 0 && (
            <ul className="mt-1.5 list-disc pl-4 text-[var(--warm)]">
              {diff.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
