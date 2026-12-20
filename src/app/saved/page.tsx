import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SavedReadingClient } from "@/components/SavedReadingClient";

export const metadata = buildSiteMetadata({
  title: "Saved Reading List | Dhiraj.blog",
  description:
    "Your locally saved bookmarks and reading history — private, stored only on your device, no sign-up required.",
  path: "/saved",
  noindex: true,
});

export default function SavedPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Saved" }]} />
      <header className="mb-10">
        <p className="editorial-kicker">Your Device · Zero Tracking</p>
        <h1 className="mt-2 font-editorial text-4xl font-bold tracking-tight text-[var(--fg)]">
          Saved Reading Shelf
        </h1>
        <p className="mt-2 text-[var(--fg-muted)]">
          Bookmarks and recently read guides are saved locally inside your browser storage and are
          never sent to a server.
        </p>
      </header>
      <SavedReadingClient />
    </div>
  );
}
