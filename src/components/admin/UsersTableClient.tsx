"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminRole } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { adminFetch } from "./admin-fetch";

export function UsersTableClient({
  users,
}: {
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: AdminRole;
    active: boolean;
    lastLoginAt: string | null;
  }>;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const patchUser = async (id: string, patch: { role?: AdminRole; active?: boolean }) => {
    setBusyId(id);
    setMsg(null);
    const res = await adminFetch("/api/admin/users", {
      method: "PATCH",
      body: JSON.stringify({ id, ...patch }),
    });
    const data = (await res.json()) as { error?: string };
    setBusyId(null);
    if (!res.ok) setMsg(data.error || "Update failed.");
    else {
      setMsg("Updated user permissions.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-3">
      {msg && (
        <p className="rounded-lg bg-[var(--accent-soft)] px-3.5 py-2 text-xs font-medium text-[var(--accent)]">
          {msg}
        </p>
      )}
      <div className="ed-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
            <tr>
              <th className="p-3 font-semibold">Name</th>
              <th className="p-3 font-semibold">Email</th>
              <th className="p-3 font-semibold">Role</th>
              <th className="p-3 font-semibold">Active</th>
              <th className="p-3 font-semibold">Last Login</th>
              <th className="p-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-[var(--border)] last:border-0">
                <td className="p-3 font-semibold">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <select
                    aria-label={`Role for ${u.email}`}
                    disabled={busyId === u.id}
                    value={u.role}
                    onChange={(e) => patchUser(u.id, { role: e.target.value as AdminRole })}
                    className="min-h-[34px] py-1 text-xs uppercase font-semibold"
                  >
                    <option value="reviewer">reviewer</option>
                    <option value="editor">editor</option>
                    <option value="owner">owner</option>
                  </select>
                </td>
                <td className="p-3">{u.active ? "Yes" : "No"}</td>
                <td className="p-3 text-[var(--fg-subtle)]">{formatDateTime(u.lastLoginAt)}</td>
                <td className="p-3">
                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() => patchUser(u.id, { active: !u.active })}
                    className="rounded border border-[var(--border)] px-2 py-1 text-[11px] font-medium hover:border-[var(--accent)] cursor-pointer"
                  >
                    {u.active ? "Deactivate" : "Reactivate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
