import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">404</p>
      <h1 className="mt-2 font-editorial text-4xl font-bold text-[var(--fg)]">Page not found</h1>
      <p className="mt-3 text-[var(--fg-muted)]">
        This guide may have moved, or it may still be under editorial review.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="ed-btn-primary">
          Back Home
        </Link>
        <Link href="/guides" className="ed-btn-secondary">
          Browse Guides
        </Link>
      </div>
    </div>
  );
}
