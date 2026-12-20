import { getReadyRepository } from "@/lib/repository";
import { ReviewQueueClient } from "@/components/admin/ReviewQueueClient";

export default async function AdminReviewPage() {
  const repo = await getReadyRepository();
  const pending = await repo.listArticles({ status: ["AI_REVIEW", "EDITOR_REVIEW", "DRAFT"] });

  return (
    <div>
      <header className="mb-5">
        <h1 className="font-editorial text-3xl font-bold text-[var(--fg)]">
          7. Editorial Review Queue ({pending.length})
        </h1>
        <p className="text-sm text-[var(--fg-subtle)]">
          AI-generated drafts can never be published without explicit human review notes and
          approval.
        </p>
      </header>
      <ReviewQueueClient articles={pending} />
    </div>
  );
}
