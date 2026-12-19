// /api/message
// GET (public): the landing page reads the welcome message.
// POST (admin only): /nimda changes it. Stored in the site_message table (row id 1).
import { getDb, isLoggedIn } from "@/lib/auth";

export async function GET() {
  const { data } = await getDb().from("site_message").select("text").eq("id", 1).maybeSingle();
  return Response.json({ text: data?.text ?? "" });
}

export async function POST(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const { text } = await request.json().catch(() => ({}));
  if (typeof text !== "string") return Response.json({ ok: false }, { status: 400 });

  const { error } = await getDb().from("site_message").upsert({ id: 1, text });
  if (error) {
    console.error("save message failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
