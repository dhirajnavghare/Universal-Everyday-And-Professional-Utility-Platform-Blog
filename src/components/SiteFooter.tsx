"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/constants";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="no-print mt-20 border-t-2 border-[var(--fg)] bg-[var(--bg)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <p className="font-editorial text-lg font-bold text-[var(--fg)]">{BRAND.name}</p>
          <p className="text-sm font-medium text-[var(--accent)]">{BRAND.tagline}</p>
          <p className="text-sm text-[var(--fg-subtle)] leading-relaxed">
            Original educational explanations behind the free browser-first utilities on{" "}
            <a
              href={BRAND.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--accent)]"
            >
              Dhiraj.app
            </a>
            .
          </p>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Knowledge Hub
          </h2>
          <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
            <li>
              <Link href="/guides" className="hover:text-[var(--accent)]">
                All Guides
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-[var(--accent)]">
                Topics & Categories
              </Link>
            </li>
            <li>
              <Link href="/saved" className="hover:text-[var(--accent)]">
                Saved Reading Shelf
              </Link>
            </li>
            <li>
              <Link href="/tools" className="hover:text-[var(--accent)]">
                Dhiraj.app Tool Catalogue
              </Link>
            </li>
            <li>
              <Link
                href="/categories/marathi-hindi-digital-guides"
                className="hover:text-[var(--accent)]"
              >
                मराठी व हिन्दी Guides
              </Link>
            </li>
            <li>
              <Link href="/search" className="hover:text-[var(--accent)]">
                Search
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Standards & Legal
          </h2>
          <ul className="space-y-2 text-sm text-[var(--fg-muted)]">
            <li>
              <Link href="/about" className="hover:text-[var(--accent)]">
                About
              </Link>
            </li>
            <li>
              <Link href="/editorial-policy" className="hover:text-[var(--accent)]">
                Editorial & Copyright Policy
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[var(--accent)]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[var(--accent)]">
                Terms of Use
              </Link>
            </li>
            <li>
              <Link href="/disclaimer" className="hover:text-[var(--accent)]">
                Disclaimer
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[var(--accent)]">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--fg-subtle)]">
            Ecosystem
          </h2>
          <p className="mb-2 text-sm text-[var(--fg-muted)]">
            <strong>Dhiraj.app</strong> = Do Something.
            <br />
            <strong>Dhiraj.blog</strong> = Learn Something.
          </p>
          <a
            href={BRAND.appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Explore 85 verified tools
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--fg-subtle)]">
            <a href="/feed.xml" className="hover:text-[var(--accent)]">
              RSS
            </a>
            <a href="/sitemap.xml" className="hover:text-[var(--accent)]">
              Sitemap
            </a>
            <a href="/llms.txt" className="hover:text-[var(--accent)]">
              llms.txt
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--border)] py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--fg-subtle)] sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} {BRAND.name} · Created by {BRAND.authorName}
          </p>
          <p>Educational content only · Zero ad trackers or invasive cookies</p>
        </div>
      </div>
    </footer>
  );
}
