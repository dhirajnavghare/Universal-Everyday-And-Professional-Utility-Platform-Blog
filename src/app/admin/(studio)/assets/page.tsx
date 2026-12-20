import { getReadyRepository } from "@/lib/repository";
import { formatDate } from "@/lib/utils";
import { AssetsClient, DeleteAssetButton } from "@/components/admin/AssetsClient";

export default async function AdminAssetsPage() {
  const repo = await getReadyRepository();
  const assets = await repo.listAssetLicences();

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          13. Asset Licence Register ({assets.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Mandatory copyright compliance register for every image, diagram, icon, font, or media
          asset.
        </p>
      </header>
      <AssetsClient />
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Asset</th>
              <th className="p-3 font-semibold">Type / Source</th>
              <th className="p-3 font-semibold">Author / Vendor</th>
              <th className="p-3 font-semibold">Licence</th>
              <th className="p-3 font-semibold">Used In</th>
              <th className="p-3 font-semibold">Verified</th>
              <th className="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-3 font-semibold">{a.assetName}</td>
                <td className="p-3">
                  {a.assetType} · {a.sourceType}
                </td>
                <td className="p-3">{a.authorOrVendor}</td>
                <td className="p-3">{a.licenceName}</td>
                <td className="p-3 font-mono text-[11px]">{a.usedInPath ?? "—"}</td>
                <td className="p-3 text-[var(--fg-subtle)]">{formatDate(a.verifiedAt)}</td>
                <td className="p-3">
                  <DeleteAssetButton id={a.id} name={a.assetName} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
