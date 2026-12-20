import { redirect } from "next/navigation";
import { getCurrentAdminSession } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminStudioLayout({ children }: { children: React.ReactNode }) {
  const session = await getCurrentAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  const repo = await getReadyRepository();
  return (
    <AdminShell user={session.user} storageMode={repo.mode}>
      {children}
    </AdminShell>
  );
}
