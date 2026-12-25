// /api/certificates
// GET (public): all certificates, newest first.
// POST (admin only): adds one. PUT: edits the fields it is given. DELETE: removes one and its file.
import { getDb, isLoggedIn } from "@/lib/auth";
import { CERTIFICATE_FILES, getFileUrl, isUploadedFile, removeFile } from "@/lib/uploads";

type Fields = { title?: string; file?: string };

// picks the allowed fields out of the request; returns a message if one is wrong
function readFields(body: Record<string, unknown>): Fields | string {
  const fields: Fields = {};
  if (typeof body.title === "string") fields.title = body.title.trim();
  if (fields.title === "") return "The title is empty.";
  if (body.file !== undefined) {
    if (!isUploadedFile(body.file, CERTIFICATE_FILES)) return "This file type is not allowed.";
    fields.file = body.file;
  }
  return fields;
}

export async function GET() {
  const { data, error } = await getDb().from("certificates").select("*").order("id", { ascending: false });
  if (error) {
    console.error("load certificates failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json(data.map((row) => ({ id: row.id, title: row.title, fileUrl: getFileUrl(row.file) })));
}

export async function POST(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const body = (await request.json().catch(() => null)) ?? {};
  const fields = readFields(body);
  if (typeof fields === "string") return Response.json({ ok: false, error: fields }, { status: 400 });
  if (!fields.title) return Response.json({ ok: false, error: "The title is empty." }, { status: 400 });

  const { data, error } = await getDb().from("certificates").insert(fields).select("id").single();
  if (error) {
    console.error("add certificate failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true, id: data.id });
}

export async function PUT(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const body = (await request.json().catch(() => null)) ?? {};
  const fields = readFields(body);
  if (typeof fields === "string") return Response.json({ ok: false, error: fields }, { status: 400 });
  if (!Number.isInteger(body.id) || Object.keys(fields).length === 0) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const db = getDb();
  // remember the old file, to delete it if a new one replaces it
  const { data: old, error: findError } = await db.from("certificates").select("file").eq("id", body.id).maybeSingle();
  if (!findError && !old) return Response.json({ ok: false }, { status: 404 });

  const error = findError ?? (await db.from("certificates").update(fields).eq("id", body.id)).error;
  if (error) {
    console.error("edit certificate failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  if (old && fields.file && old.file !== fields.file) await removeFile(old.file);
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const body = (await request.json().catch(() => null)) ?? {};
  if (!Number.isInteger(body.id)) return Response.json({ ok: false }, { status: 400 });

  // select after delete gives back the deleted row, so we know which file to remove
  const { data, error } = await getDb().from("certificates").delete().eq("id", body.id).select("file").maybeSingle();
  if (error) {
    console.error("delete certificate failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  if (!data) return Response.json({ ok: false }, { status: 404 });
  await removeFile(data.file);
  return Response.json({ ok: true });
}
