import { getReadyRepository } from "@/lib/repository";
import { DraftsManagerClient } from "@/components/admin/DraftsManagerClient";

export default async function AdminDraftsPage() {
  const repo = await getReadyRepository();
  const [articles, categories] = await Promise.all([
    repo.listArticles(),
    repo.listContentCategories(),
  ]);

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          6. Draft Management ({articles.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Create drafts, filter by status, edit content with live preview, compare revision diffs,
          or run verification checks.
        </p>
      </header>
      <DraftsManagerClient
        articles={articles}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </div>
  );
}
