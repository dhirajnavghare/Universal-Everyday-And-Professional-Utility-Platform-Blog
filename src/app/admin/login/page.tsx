import { redirect } from "next/navigation";
import { getCurrentAdminSession } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { LoginFormClient } from "@/components/admin/LoginFormClient";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getCurrentAdminSession();
  if (session) redirect("/admin");

  const repo = await getReadyRepository();
  const owners = await repo.countActiveOwners();

  return <LoginFormClient hasAnyAdmin={owners > 0} />;
}
