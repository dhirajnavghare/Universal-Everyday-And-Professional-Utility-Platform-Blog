"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";

export function LoginFormClient({ hasAnyAdmin }: { hasAnyAdmin: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <div className="ed-card p-7 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-editorial text-2xl font-bold text-[var(--fg)]">
              Dhiraj.blog Studio
            </h1>
            <p className="text-xs text-[var(--fg-subtle)]">Editorial dashboard sign-in</p>
          </div>
        </div>

        {!hasAnyAdmin && (
          <div className="mb-5 rounded-xl border border-[var(--warm)]/40 bg-[var(--warm-soft)] p-3.5 text-xs leading-relaxed text-[var(--fg)]">
            <strong>No admin user exists yet.</strong> Bootstrap your owner account safely via CLI:
            <pre className="mt-2 overflow-x-auto rounded bg-slate-900 p-2 text-[11px] text-slate-100">
              {`ADMIN_BOOTSTRAP_EMAIL=you@dhiraj.blog \\
ADMIN_BOOTSTRAP_PASSWORD='StrongPasswordHere!' \\
npm run db:create-admin`}
            </pre>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1 block text-xs font-semibold text-[var(--fg)]"
            >
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1 block text-xs font-semibold text-[var(--fg)]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full"
            />
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[var(--danger-soft)] px-3 py-2 text-xs font-medium text-[var(--danger)]"
            >
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="ed-btn-primary w-full">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
