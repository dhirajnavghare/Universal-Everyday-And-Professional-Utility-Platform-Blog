"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Bookmark, Menu, Search, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { BRAND } from "@/lib/constants";
import { parseEntries, READER_STORE_EVENT, readBookmarksRaw } from "@/lib/reader-store";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS = [
  { href: "/guides", label: "Guides" },
  { href: "/categories", label: "Topics" },
  { href: "/tools", label: "Tools" },
  { href: "/about", label: "About" },
];

function subscribe(cb: () => void) {
  window.addEventListener(READER_STORE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(READER_STORE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const savedRaw = useSyncExternalStore(subscribe, readBookmarksRaw, () => "[]");
  const savedCount = parseEntries(savedRaw).length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/search");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="6" fill="var(--surface-ink)" />
            <path
              d="M9 9.5h7.2c4 0 6.8 2.6 6.8 6.5s-2.8 6.5-6.8 6.5H9V9.5Zm3.4 3v7h3.6c2.2 0 3.6-1.4 3.6-3.5s-1.4-3.5-3.6-3.5h-3.6Z"
              fill="var(--bg)"
            />
            <circle cx="24" cy="22.5" r="2.2" fill="#ebb85e" />
          </svg>
          <span className="flex flex-col leading-none">
            <span className="font-editorial text-[1.18rem] font-bold tracking-tight text-[var(--fg)]">
              {BRAND.name}
            </span>
            <span className="mt-0.5 hidden text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--fg-subtle)] sm:block">
              Simple Digital Life
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-[var(--fg)] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[var(--accent)]"
                    : "text-[var(--fg-subtle)] hover:text-[var(--fg)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search guides (Cmd+K)"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--fg-subtle)] hover:border-[var(--fg)] hover:text-[var(--fg)] transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden rounded border border-[var(--border)] bg-[var(--surface-muted)] px-1 text-[10px] font-sans lg:inline">
              ⌘K
            </kbd>
          </Link>
          <Link
            href="/saved"
            aria-label={`Saved reading list (${savedCount} saved)`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--fg)] hover:text-[var(--fg)] transition-colors"
          >
            <Bookmark className="h-3.5 w-3.5" />
            {savedCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[9px] font-bold text-[var(--accent-fg)]">
                {savedCount}
              </span>
            )}
          </Link>
          <ThemeToggle />
          <a
            href={BRAND.appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 rounded-md bg-[var(--surface-ink)] px-3 py-2 text-xs font-semibold text-[var(--bg)] hover:opacity-90 sm:inline-flex"
          >
            Dhiraj.app
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 md:hidden">
          <nav className="flex flex-col divide-y divide-[var(--border)]">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-sm font-medium text-[var(--fg)] hover:text-[var(--accent)]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/saved"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-sm font-medium text-[var(--fg)] hover:text-[var(--accent)]"
            >
              Saved Reading List ({savedCount})
            </Link>
          </nav>
          <a
            href={BRAND.appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-[var(--surface-ink)] px-4 py-2.5 text-sm font-semibold text-[var(--bg)]"
          >
            Open Dhiraj.app (Free Tools)
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      )}
    </header>
  );
}
