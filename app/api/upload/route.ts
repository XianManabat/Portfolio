// /api/upload (admin only)
// POST { name }: gives a one-time link so the browser can send a file straight to Supabase Storage.
// The returned path is then saved through /api/projects, /api/certificates or /api/resume.
import { getDb, isLoggedIn } from "@/lib/auth";
import { BUCKET, CERTIFICATE_FILES, PROJECT_FILES, getExtension } from "@/lib/uploads";

export async function POST(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const body = await request.json().catch(() => null);
  const extension = typeof body?.name === "string" ? getExtension(body.name) : "";
  if (![...PROJECT_FILES, ...CERTIFICATE_FILES].includes(extension)) {
    return Response.json({ ok: false, error: "This file type is not allowed." }, { status: 400 });
  }

  // a new name every time, so browsers never show an old cached file
  const path = `${crypto.randomUUID()}.${extension}`;
  const { data, error } = await getDb().storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) {
    console.error("create upload link failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true, path, token: data.token });
}
