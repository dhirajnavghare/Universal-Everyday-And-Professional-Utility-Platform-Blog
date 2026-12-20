import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-error";
import { hashPassword } from "@/lib/auth/crypto";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson } from "@/lib/security";
import { newId, nowIso } from "@/lib/utils";

const createUserSchema = z.object({
  email: z.string().email().max(191),
  name: z.string().min(2).max(120),
  password: z
    .string()
    .min(12, "Password must be at least 12 characters.")
    .max(200)
    .refine(
      (p) => p.trim() === p && !/(.)\1{5,}/.test(p),
      "Choose a stronger password without long repeated characters."
    ),
  role: z.enum(["owner", "editor", "reviewer"]),
});

export async function GET() {
  const auth = await requireApiAdmin("manage_users");
  if ("error" in auth) return auth.error;
  const repo = await getReadyRepository();
  const users = (await repo.listAdminUsers()).map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    active: u.active,
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
  }));
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const auth = await requireApiAdmin("manage_users");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const bounded = await readBoundedJson(req, 8 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = createUserSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid user." },
      { status: 400 }
    );
  }

  const repo = await getReadyRepository();
  const ts = nowIso();
  try {
    const user = await repo.createAdminUser({
      id: newId("adm"),
      email: parsed.data.email.toLowerCase(),
      name: parsed.data.name,
      passwordHash: hashPassword(parsed.data.password),
      role: parsed.data.role,
      active: true,
      lastLoginAt: null,
      createdAt: ts,
      updatedAt: ts,
    });
    return NextResponse.json(
      {
        ok: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          active: user.active,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if ((err as Error).message === "EMAIL_EXISTS") {
      return NextResponse.json({ error: "User email already exists." }, { status: 409 });
    }
    return handleApiError(req, "admin_user_create_failed", err, "Unable to create user.");
  }
}

const patchUserSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["owner", "editor", "reviewer"]).optional(),
  active: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const auth = await requireApiAdmin("manage_users");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const bounded = await readBoundedJson(req, 4 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = patchUserSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user update." }, { status: 400 });
  }

  try {
    const repo = await getReadyRepository();
    const target = await repo.findAdminById(parsed.data.id);
    if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

    const willLoseOwner =
      target.role === "owner" &&
      target.active &&
      (parsed.data.active === false || (parsed.data.role && parsed.data.role !== "owner"));
    if (willLoseOwner && (await repo.countActiveOwners()) <= 1) {
      return NextResponse.json(
        { error: "Cannot deactivate or demote the last active owner account." },
        { status: 409 }
      );
    }

    const updated = await repo.updateAdminUser(target.id, {
      ...(parsed.data.role ? { role: parsed.data.role } : {}),
      ...(parsed.data.active !== undefined ? { active: parsed.data.active } : {}),
      updatedAt: nowIso(),
    });
    logEvent("info", "admin_user_updated", {
      requestId: getOrCreateRequestId(req),
      meta: {
        actorId: auth.session.user.id,
        targetUserId: target.id,
        newRole: updated?.role,
        active: updated?.active,
      },
    });
    return NextResponse.json({
      ok: true,
      user: updated
        ? {
            id: updated.id,
            email: updated.email,
            name: updated.name,
            role: updated.role,
            active: updated.active,
          }
        : null,
    });
  } catch (err) {
    return handleApiError(req, "admin_user_update_failed", err, "Unable to update user.");
  }
}
