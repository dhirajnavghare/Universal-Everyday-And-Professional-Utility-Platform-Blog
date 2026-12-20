import { getReadyRepository } from "@/lib/repository";
import { TopicsClient } from "@/components/admin/TopicsClient";
import { TopicsTableClient } from "@/components/admin/TopicsTableClient";

export default async function AdminTopicsPage() {
  const repo = await getReadyRepository();
  const [topics, categories] = await Promise.all([repo.listTopics(), repo.listContentCategories()]);

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          3. Topic Discovery ({topics.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          Deduplicated evergreen guide opportunities derived from verified Dhiraj.app tools.
        </p>
      </header>
      <TopicsClient categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      <TopicsTableClient topics={topics} />
    </div>
  );
}
