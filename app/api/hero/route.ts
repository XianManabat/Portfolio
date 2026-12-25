// /api/hero
// GET (public): the landing page reads the hero title and subtitle.
// POST (admin only): /nimda changes one or both. Stored in the site_message table (row id 2 and 3).
import { getDb, isLoggedIn } from "@/lib/auth";

const TITLE_ID = 2;
const SUBTITLE_ID = 3;

export async function GET() {
  const { data, error } = await getDb().from("site_message").select("id, text").in("id", [TITLE_ID, SUBTITLE_ID]);
  if (error) console.error("load hero failed:", error.message);

  const find = (id: number) => data?.find((row) => row.id === id)?.text ?? "";
  return Response.json({ title: find(TITLE_ID), subtitle: find(SUBTITLE_ID) });
}

export async function POST(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const { title, subtitle } = await request.json().catch(() => ({}));
  const rows: { id: number; text: string }[] = [];
  if (typeof title === "string") rows.push({ id: TITLE_ID, text: title.trim() });
  if (typeof subtitle === "string") rows.push({ id: SUBTITLE_ID, text: subtitle.trim() });
  if (rows.length === 0) return Response.json({ ok: false }, { status: 400 });

  const { error } = await getDb().from("site_message").upsert(rows);
  if (error) {
    console.error("save hero failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
