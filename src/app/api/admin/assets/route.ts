import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson } from "@/lib/security";
import { isValidHttpUrl, newId, nowIso } from "@/lib/utils";

const safeHttpUrl = z
  .string()
  .max(500)
  .refine((u) => isValidHttpUrl(u), "URL must use http:// or https://");

const assetSchema = z.object({
  assetName: z.string().min(2).max(180),
  assetType: z.enum(["image", "diagram", "illustration", "icon", "font", "code", "other"]),
  sourceType: z.enum(["self_created", "open_source", "licensed_third_party", "public_domain"]),
  sourceUrl: safeHttpUrl.nullable().optional().or(z.literal("")),
  authorOrVendor: z.string().min(2).max(160),
  licenceName: z.string().min(2).max(120),
  licenceUrl: safeHttpUrl.nullable().optional().or(z.literal("")),
  attributionRequired: z.boolean().default(false),
  attributionText: z.string().max(500).nullable().optional(),
  usedInPath: z.string().max(255).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
});

export async function GET() {
  const auth = await requireApiAdmin("view_dashboard");
  if ("error" in auth) return auth.error;
  const repo = await getReadyRepository();
  return NextResponse.json({ assets: await repo.listAssetLicences() });
}

export async function POST(req: Request) {
  const auth = await requireApiAdmin("manage_assets");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const bounded = await readBoundedJson(req, 16 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = assetSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid asset." },
      { status: 400 }
    );
  }

  const ts = nowIso();
  const repo = await getReadyRepository();
  const asset = await repo.createAssetLicence({
    id: newId("asset"),
    assetName: parsed.data.assetName,
    assetType: parsed.data.assetType,
    sourceType: parsed.data.sourceType,
    sourceUrl: parsed.data.sourceUrl || null,
    authorOrVendor: parsed.data.authorOrVendor,
    licenceName: parsed.data.licenceName,
    licenceUrl: parsed.data.licenceUrl || null,
    attributionRequired: parsed.data.attributionRequired,
    attributionText: parsed.data.attributionText || null,
    usedInPath: parsed.data.usedInPath || null,
    verifiedAt: ts,
    notes: parsed.data.notes || null,
    createdAt: ts,
  });

  return NextResponse.json({ ok: true, asset }, { status: 201 });
}

export async function DELETE(req: Request) {
  const auth = await requireApiAdmin("manage_assets");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const repo = await getReadyRepository();
  const deleted = await repo.deleteAssetLicence(id);
  return NextResponse.json({ ok: deleted });
}
