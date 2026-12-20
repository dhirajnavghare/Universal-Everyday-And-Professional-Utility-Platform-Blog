import { getReadyRepository } from "@/lib/repository";
import { SettingsClient } from "@/components/admin/SettingsClient";
import { UsersTableClient } from "@/components/admin/UsersTableClient";

export default async function AdminSettingsPage() {
  const repo = await getReadyRepository();
  const [settings, users] = await Promise.all([repo.listSystemSettings(), repo.listAdminUsers()]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          16. Users & System Settings
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Manage Gemini quotas, kill-switch, strict approval defaults, multilingual toggles, and
          RBAC accounts.
        </p>
      </header>
      <SettingsClient settings={settings} />
      <UsersTableClient
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          active: u.active,
          lastLoginAt: u.lastLoginAt,
        }))}
      />
    </div>
  );
}
