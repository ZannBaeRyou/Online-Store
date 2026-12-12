import { NextResponse } from "next/server";
import { getUser, isAdminUser } from "@/lib/supabase/server";

export async function requireAdminApi(): Promise<
  { ok: true; userId: string } | { ok: false; response: NextResponse }
> {
  const user = await getUser();
  if (!user) {
    return { ok: false, response: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  }
  const admin = await isAdminUser(user.id);
  if (!admin) {
    return { ok: false, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { ok: true, userId: user.id };
}
