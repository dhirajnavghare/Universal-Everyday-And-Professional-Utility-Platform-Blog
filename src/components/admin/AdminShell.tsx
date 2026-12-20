"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookCheck,
  Calendar,
  CheckSquare,
  Compass,
  Coins,
  FileEdit,
  FileWarning,
  Globe,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  SearchCheck,
  Settings,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { PublicAdminUser } from "@/lib/types";
import { ThemeToggle } from "../ThemeToggle";
import { adminFetch } from "./admin-fetch";

const ADMIN_NAV = [
  { href: "/admin", label: "1. Overview", icon: LayoutDashboard },
  { href: "/admin/tools", label: "2. Tool Catalogue", icon: Wrench },
  { href: "/admin/topics", label: "3. Topic Discovery", icon: Compass },
  { href: "/admin/clusters", label: "4. Topic Clusters", icon: Layers },
  { href: "/admin/generate", label: "5. AI Generation", icon: Sparkles },
  { href: "/admin/drafts", label: "6. Draft Management", icon: FileEdit },
  { href: "/admin/review", label: "7. Editorial Review", icon: CheckSquare },
  { href: "/admin/calendar", label: "8. Publication Calendar", icon: Calendar },
  { href: "/admin/published", label: "9. Published Articles", icon: BookCheck },
  { href: "/admin/updates", label: "10. Content Updates", icon: FileWarning },
  { href: "/admin/seo", label: "11. SEO Monitoring", icon: SearchCheck },
  { href: "/admin/links", label: "12. Internal Links", icon: Link2 },
  { href: "/admin/assets", label: "13. Asset Licences", icon: ShieldCheck },
  { href: "/admin/ai-usage", label: "14. AI Usage & Costs", icon: Coins },
  { href: "/admin/analytics", label: "15. Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "16. Users & Settings", icon: Settings },
];

export function AdminShell({
  user,
  storageMode,
  children,
}: {
  user: PublicAdminUser;
  storageMode: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await adminFetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] cursor-pointer"
          aria-label="Toggle admin navigation"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
        <span className="font-editorial text-base font-bold">Dhiraj.blog Studio</span>
        <ThemeToggle />
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "fixed inset-y-0 left-0 z-40 block w-64 shadow-xl" : "hidden"
        } border-r border-[var(--border)] bg-[var(--surface)] lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-4">
          <Link href="/admin" className="font-editorial text-lg font-bold text-[var(--fg)]">
            Dhiraj.blog Studio
          </Link>
          <span className="rounded-md bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--fg-subtle)]">
            {storageMode}
          </span>
        </div>

        <nav aria-label="Editorial Dashboard" className="space-y-0.5 p-2.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold"
                    : "text-[var(--fg-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-[var(--border)] p-3 text-xs">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-semibold text-[var(--fg)]">{user.name}</p>
              <p className="truncate text-[var(--fg-subtle)]">
                {user.role.toUpperCase()} · {user.email}
              </p>
            </div>
            <ThemeToggle />
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border)] py-1.5 font-medium text-[var(--fg-muted)] hover:border-[var(--accent)]"
            >
              <Globe className="h-3.5 w-3.5" />
              Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--border)] py-1.5 font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 hidden items-center justify-end gap-2 text-xs text-[var(--fg-subtle)] lg:flex">
            <Activity className="h-3.5 w-3.5 text-[var(--success)]" />
            <span>Storage mode: {storageMode.toUpperCase()}</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
