import { getMysqlPool, isMysqlConfigured } from "@/db/mysql";
import { hashPassword } from "@/lib/auth/crypto";
import { getReadyRepository } from "@/lib/repository";
import type { AdminRole } from "@/lib/types";
import { newId, nowIso } from "@/lib/utils";

async function main() {
  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || process.argv[2] || "").trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || process.argv[3] || "";
  const name = (process.env.ADMIN_BOOTSTRAP_NAME || process.argv[4] || "Dhiraj").trim();
  const roleArg = (process.argv[5] || "owner") as AdminRole;
  const role: AdminRole = ["owner", "editor", "reviewer"].includes(roleArg) ? roleArg : "owner";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error(
      "Usage: ADMIN_BOOTSTRAP_EMAIL=... ADMIN_BOOTSTRAP_PASSWORD=... npm run db:create-admin"
    );
    process.exit(1);
  }
  if (password.length < 12) {
    console.error("Password must be at least 12 characters long.");
    process.exit(1);
  }

  const repo = await getReadyRepository();
  const existing = await repo.findAdminByEmail(email);
  const ts = nowIso();

  if (existing) {
    await repo.updateAdminUser(existing.id, {
      name,
      role,
      active: true,
      passwordHash: hashPassword(password),
      updatedAt: ts,
    });
    console.log(`Updated existing admin user ${email} (${role}).`);
  } else {
    await repo.createAdminUser({
      id: newId("adm"),
      email,
      name,
      passwordHash: hashPassword(password),
      role,
      active: true,
      lastLoginAt: null,
      createdAt: ts,
      updatedAt: ts,
    });
    console.log(`Created admin user ${email} (${role}) in ${repo.mode} storage.`);
  }

  if (isMysqlConfigured()) await getMysqlPool().end();
}

main().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
