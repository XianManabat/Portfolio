// POST /api/logout
// forget the session in the database and remove the cookie.
import { cookies } from "next/headers";
import { getDb, hash } from "@/lib/auth";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (token) await getDb().from("admin_sessions").delete().eq("token_hash", hash(token));
  cookieStore.delete("session");
  return Response.json({ ok: true });
}
