"use client";

import { useRouter } from "next/navigation";
import { Save, UserPlus } from "lucide-react";
import { useState } from "react";
import type { SystemSettingRecord } from "@/lib/types";
import { adminFetch } from "./admin-fetch";

export function SettingsClient({ settings }: { settings: SystemSettingRecord[] }) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(settings.map((s) => [s.key, s.value]))
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userRole, setUserRole] = useState<"owner" | "editor" | "reviewer">("editor");

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const updates = Object.entries(values).map(([key, value]) => ({ key, value }));
    const res = await adminFetch("/api/admin/settings", {
      method: "PATCH",
      body: JSON.stringify({ updates }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) setMsg(data.error || "Could not save settings.");
    else {
      setMsg("System settings saved.");
      router.refresh();
    }
  };

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch("/api/admin/users", {
      method: "POST",
      body: JSON.stringify({
        email: userEmail,
        name: userName,
        password: userPassword,
        role: userRole,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) setMsg(data.error || "Could not create user.");
    else {
      setUserEmail("");
      setUserName("");
      setUserPassword("");
      setMsg("Added editorial team member.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {msg && (
        <p className="rounded-lg bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent)]">
          {msg}
        </p>
      )}

      <form onSubmit={saveSettings} className="ed-card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--fg)]">Platform & AI Policy Settings</h2>
          <button type="submit" className="ed-btn-primary text-xs">
            <Save className="h-3.5 w-3.5" />
            Save All Settings
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {settings.map((s) => (
            <div key={s.key} className="space-y-1">
              <label
                htmlFor={`set-${s.key}`}
                className="block font-mono text-xs font-semibold text-[var(--fg)]"
              >
                {s.key}
              </label>
              <input
                id={`set-${s.key}`}
                type="text"
                value={values[s.key] ?? ""}
                onChange={(e) => setValues((p) => ({ ...p, [s.key]: e.target.value }))}
                className="w-full text-xs"
              />
              <p className="text-[11px] text-[var(--fg-subtle)]">{s.description}</p>
            </div>
          ))}
        </div>
      </form>

      <form onSubmit={createUser} className="ed-card space-y-3 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
          <UserPlus className="h-4 w-4 text-[var(--accent)]" />
          Add Admin / Editor / Reviewer
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="email"
            required
            placeholder="Email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            className="text-xs"
          />
          <input
            type="text"
            required
            placeholder="Display name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="text-xs"
          />
          <input
            type="password"
            required
            minLength={12}
            placeholder="Password (min 12 chars)"
            value={userPassword}
            onChange={(e) => setUserPassword(e.target.value)}
            className="text-xs"
          />
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value as "owner" | "editor" | "reviewer")}
            className="text-xs"
          >
            <option value="reviewer">reviewer</option>
            <option value="editor">editor</option>
            <option value="owner">owner</option>
          </select>
        </div>
        <button type="submit" className="ed-btn-secondary text-xs">
          Create User
        </button>
      </form>
    </div>
  );
}
