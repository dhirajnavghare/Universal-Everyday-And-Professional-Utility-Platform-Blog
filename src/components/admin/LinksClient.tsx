"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { adminFetch } from "./admin-fetch";

export function LinksClient() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const checkAll = async () => {
    setBusy(true);
    setMsg(null);
    const res = await adminFetch("/api/admin/links", { method: "POST" });
    const data = (await res.json()) as {
      checked?: number;
      valid?: number;
      broken?: number;
      error?: string;
    };
    setBusy(false);
    if (!res.ok) setMsg(data.error || "Link verification failed.");
    else {
      setMsg(`Checked ${data.checked} links: ${data.valid} valid, ${data.broken} broken.`);
      router.refresh();
    }
  };

  return (
    <div className="ed-card mb-6 flex flex-wrap items-center justify-between gap-3 p-5">
      <div>
        <h2 className="text-sm font-semibold text-[var(--fg)]">
          Verify Tool & Internal Link Targets
        </h2>
        <p className="text-xs text-[var(--fg-subtle)]">
          Validates all article links against the verified active Dhiraj.app catalogue and published
          guide slugs.
        </p>
        {msg && <p className="mt-2 text-xs font-medium text-[var(--accent)]">{msg}</p>}
      </div>
      <button type="button" disabled={busy} onClick={checkAll} className="ed-btn-primary text-xs">
        <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
        Run Link Audit
      </button>
    </div>
  );
}
