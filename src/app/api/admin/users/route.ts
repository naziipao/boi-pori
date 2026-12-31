import { NextRequest, NextResponse } from "next/server";
import { serviceClient, userClient } from "@/lib/serverDrive";

export const dynamic = "force-dynamic";

/**
 * Admin only: the list of registered readers (email, first/last name, phone, joined date).
 * The list lives in Supabase's private auth table, so only the server can read it,
 * and only after checking that the caller really is an admin.
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const supabase = userClient(authHeader);
  const service = serviceClient();
  if (!supabase || !service) {
    return NextResponse.json({ error: "SERVER_ENV_MISSING" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });

  // Which accounts are admins (to label them in the list)
  const { data: adminRows } = await service.from("admins").select("user_id");
  const adminIds = new Set((adminRows ?? []).map((r) => r.user_id as string));

  // Supabase hands users out in pages; collect them all (up to 10,000)
  const people: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    joined: string;
    verified: boolean;
    is_admin: boolean;
  }[] = [];
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return NextResponse.json({ error: "LIST_FAILED" }, { status: 500 });
    for (const u of data.users) {
      const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
      people.push({
        id: u.id,
        email: u.email ?? "",
        first_name: typeof meta.first_name === "string" ? meta.first_name : "",
        last_name: typeof meta.last_name === "string" ? meta.last_name : "",
        phone: typeof meta.phone === "string" ? meta.phone : "",
        joined: u.created_at,
        verified: Boolean(u.email_confirmed_at),
        is_admin: adminIds.has(u.id),
      });
    }
    if (data.users.length < 1000) break;
  }

  // Newest first
  people.sort((a, b) => new Date(b.joined).getTime() - new Date(a.joined).getTime());
  return NextResponse.json({ users: people });
}
