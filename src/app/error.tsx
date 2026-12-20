"use client";

import Link from "next/link";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--danger)]">Error</p>
      <h1 className="mt-2 font-editorial text-3xl font-bold text-[var(--fg)]">
        Unable to load this page
      </h1>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">
        Something went wrong while rendering this view. Please try again or return home.
      </p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => reset()} className="ed-btn-primary">
          Try again
        </button>
        <Link href="/" className="ed-btn-secondary">
          Back Home
        </Link>
      </div>
    </div>
  );
}
