// /api/resume
// GET (public): the link to the resume PDF ("" = none yet).
// PUT (admin only) { file }: replaces it. The file name is stored in the site_message table (row id 5).
import { getDb, isLoggedIn } from "@/lib/auth";
import { RESUME_FILES, getFileUrl, isUploadedFile, removeFile } from "@/lib/uploads";

const RESUME_ID = 5;

export async function GET() {
  const { data, error } = await getDb().from("site_message").select("text").eq("id", RESUME_ID).maybeSingle();
  if (error) {
    console.error("load resume failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ url: getFileUrl(data?.text ?? "") });
}

export async function PUT(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const body = await request.json().catch(() => null);
  const file: unknown = body?.file;
  if (!isUploadedFile(file, RESUME_FILES)) {
    return Response.json({ ok: false, error: "The resume must be a PDF." }, { status: 400 });
  }

  const db = getDb();
  // remember the old PDF, to delete it once the new one is saved
  const { data: old } = await db.from("site_message").select("text").eq("id", RESUME_ID).maybeSingle();
  const { error } = await db.from("site_message").upsert({ id: RESUME_ID, text: file });
  if (error) {
    console.error("save resume failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  if (old && old.text !== file) await removeFile(old.text);
  return Response.json({ ok: true });
}
