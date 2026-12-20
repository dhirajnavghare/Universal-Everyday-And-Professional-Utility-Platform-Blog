import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getReadyRepository } from "@/lib/repository";
import { DraftEditorClient } from "@/components/admin/DraftEditorClient";

export default async function AdminDraftDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const repo = await getReadyRepository();
  const article = await repo.findArticleById(id);
  if (!article) notFound();
  const revisions = await repo.listArticleRevisions(id);

  return (
    <div className="space-y-4">
      <Link
        href="/admin/drafts"
        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Drafts
      </Link>
      <h1 className="font-editorial text-2xl font-bold text-[var(--fg)]">{article.title}</h1>
      <DraftEditorClient article={article} revisions={revisions} />
    </div>
  );
}
