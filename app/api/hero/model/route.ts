// /api/hero/model (admin only)
// POST: gives a one-time link so the browser can send the .glb straight to Supabase Storage
//       (Vercel refuses requests over about 4.5 MB, so the file can't pass through here).
// PUT:  after the upload, saves the file's name in the site_message table (row id 4).
// DELETE: takes the model off the landing page and deletes its file.
import { getDb, isLoggedIn } from "@/lib/auth";

const BUCKET = "hero-3d";
const MODEL_ID = 4;

export async function POST() {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  // a new name every time, so browsers never show an old cached model
  const path = `${crypto.randomUUID()}.glb`;
  const { data, error } = await getDb().storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) {
    console.error("create upload link failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true, path, token: data.token });
}

export async function PUT(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const { path } = await request.json().catch(() => ({}));
  if (typeof path !== "string" || !/^[0-9a-f-]{36}\.glb$/.test(path)) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const { error } = await getDb().from("site_message").upsert({ id: MODEL_ID, text: path });
  if (error) {
    console.error("save model failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}

export async function DELETE() {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const db = getDb();
  const { data: old, error: findError } = await db.from("site_message").select("text").eq("id", MODEL_ID).maybeSingle();
  // empty the name first, so the landing page never points to a deleted file
  const error = findError ?? (await db.from("site_message").upsert({ id: MODEL_ID, text: "" })).error;
  if (error) {
    console.error("remove model failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  if (old?.text) {
    const { error: fileError } = await db.storage.from(BUCKET).remove([old.text]);
    if (fileError) console.error("delete model file failed:", fileError.message); // already off the site, so only log it
  }
  return Response.json({ ok: true });
}
