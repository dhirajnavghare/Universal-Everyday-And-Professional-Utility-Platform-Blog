"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { adminFetch } from "./admin-fetch";

export function AssetsClient() {
  const router = useRouter();
  const [assetName, setAssetName] = useState("");
  const [assetType, setAssetType] = useState("diagram");
  const [sourceType, setSourceType] = useState("self_created");
  const [authorOrVendor, setAuthorOrVendor] = useState("Dhiraj Navghare");
  const [licenceName, setLicenceName] = useState("First-party owned");
  const [sourceUrl, setSourceUrl] = useState("");
  const [usedInPath, setUsedInPath] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const addAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch("/api/admin/assets", {
      method: "POST",
      body: JSON.stringify({
        assetName,
        assetType,
        sourceType,
        authorOrVendor,
        licenceName,
        sourceUrl: sourceUrl || null,
        usedInPath: usedInPath || null,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) setMsg(data.error || "Could not add asset.");
    else {
      setAssetName("");
      setSourceUrl("");
      setUsedInPath("");
      setMsg("Asset licence recorded.");
      router.refresh();
    }
  };

  return (
    <form onSubmit={addAsset} className="ed-card mb-6 space-y-3 p-5">
      <h2 className="text-sm font-semibold text-[var(--fg)]">Register New Asset Licence</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <input
          type="text"
          required
          placeholder="Asset name"
          value={assetName}
          onChange={(e) => setAssetName(e.target.value)}
          className="text-xs"
        />
        <select
          value={assetType}
          onChange={(e) => setAssetType(e.target.value)}
          className="text-xs"
        >
          {["image", "diagram", "illustration", "icon", "font", "code", "other"].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={sourceType}
          onChange={(e) => setSourceType(e.target.value)}
          className="text-xs"
        >
          {["self_created", "open_source", "licensed_third_party", "public_domain"].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          type="text"
          required
          placeholder="Author / Vendor"
          value={authorOrVendor}
          onChange={(e) => setAuthorOrVendor(e.target.value)}
          className="text-xs"
        />
        <input
          type="text"
          required
          placeholder="Licence (e.g. CC0, MIT, ISC)"
          value={licenceName}
          onChange={(e) => setLicenceName(e.target.value)}
          className="text-xs"
        />
        <input
          type="url"
          placeholder="Source URL (https://...)"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          className="text-xs"
        />
        <input
          type="text"
          placeholder="Used in path (optional)"
          value={usedInPath}
          onChange={(e) => setUsedInPath(e.target.value)}
          className="text-xs sm:col-span-2"
        />
        <button type="submit" className="ed-btn-primary text-xs">
          Add Licence Entry
        </button>
      </div>
      {msg && <p className="text-xs font-medium text-[var(--accent)]">{msg}</p>}
    </form>
  );
}

export function DeleteAssetButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    if (!window.confirm(`Remove asset licence record for "${name}"?`)) return;
    setBusy(true);
    await adminFetch(`/api/admin/assets?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={remove}
      aria-label={`Delete ${name}`}
      className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-[11px] font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
    >
      <Trash2 className="h-3 w-3" />
      Delete
    </button>
  );
}
