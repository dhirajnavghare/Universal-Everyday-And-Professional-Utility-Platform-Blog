import { NextResponse } from "next/server";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { nowIso } from "@/lib/utils";

export async function POST(req: Request) {
  const auth = await requireApiAdmin("manage_links");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const repo = await getReadyRepository();
  const [links, tools, articles] = await Promise.all([
    repo.listInternalLinks(),
    repo.listTools(),
    repo.listArticles(),
  ]);

  const activeToolSlugs = new Set(
    tools.filter((t) => t.availabilityStatus === "active").map((t) => t.slug)
  );
  const articleSlugs = new Set(articles.map((a) => a.slug));
  const ts = nowIso();
  let broken = 0;
  let valid = 0;

  for (const link of links) {
    let status: "valid" | "broken" | "unchecked" = "unchecked";
    if (link.targetType === "tool") {
      const slug = link.targetUrl.split("/tools/")[1]?.split(/[?#]/)[0];
      status = slug && activeToolSlugs.has(slug) ? "valid" : "broken";
    } else if (link.targetType === "article") {
      const parts = link.targetUrl.split(/[?#]/)[0]!.split("/").filter(Boolean);
      const slug = parts[parts.length - 1];
      status = slug && articleSlugs.has(slug) ? "valid" : "broken";
    } else if (link.targetType === "category") {
      status = "valid";
    }
    if (status === "broken") broken++;
    if (status === "valid") valid++;
    await repo.updateInternalLink(link.id, { status, lastCheckedAt: ts });
  }

  return NextResponse.json({ ok: true, checked: links.length, valid, broken });
}
