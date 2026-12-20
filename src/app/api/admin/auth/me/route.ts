import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getCurrentAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }
  return NextResponse.json({ user: session.user, csrfToken: session.csrfToken });
}
