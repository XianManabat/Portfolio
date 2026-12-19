// POST /api/otp/verify
// step 2: check the code. single-use, max 3 tries, then start a 2-hour session.
import { cookies } from "next/headers";
import { MAX_ATTEMPTS, SESSION_TTL, cookieOptions, getDb, getPending, hash, randomId } from "@/lib/auth";

export async function POST(request: Request) {
  const { code } = await request.json().catch(() => ({}));
  const cookieStore = await cookies();

  // the code saved for THIS browser's loginId cookie
  const pending = await getPending();
  if (!pending) {
    cookieStore.delete("loginId");
    return Response.json({ ok: false, restart: true, error: "Code expired. Log in again." }, { status: 401 });
  }
  const db = getDb();

  // count this try first. ".eq('attempts', ...)" makes it fail if another try
  // changed the count at the same moment, so nobody can sneak in extra guesses.
  const tries = pending.attempts + 1;
  const { data: counted } = await db
    .from("admin_login_codes")
    .update({ attempts: tries })
    .eq("id", pending.id)
    .eq("attempts", pending.attempts)
    .select("id");
  if (!counted || counted.length === 0) {
    return Response.json({ ok: false, error: "Try again." }, { status: 409 });
  }

  // wrong code
  if (typeof code !== "string" || hash(code.trim()) !== pending.code_hash) {
    if (tries >= MAX_ATTEMPTS) {
      await db.from("admin_login_codes").delete().eq("id", pending.id);
      cookieStore.delete("loginId");
      return Response.json({ ok: false, restart: true, error: "Too many wrong tries. Log in again." }, { status: 401 });
    }
    return Response.json({ ok: false, error: `Wrong code. ${MAX_ATTEMPTS - tries} tries left.` }, { status: 401 });
  }

  // correct: delete the code so it can't be used again (single-use).
  // if nothing was deleted, someone else used it first.
  const { data: used } = await db.from("admin_login_codes").delete().eq("id", pending.id).select("id");
  cookieStore.delete("loginId");
  if (!used || used.length === 0) {
    return Response.json({ ok: false, restart: true, error: "Code already used. Log in again." }, { status: 401 });
  }

  // start the session: random token in a cookie, its hash in the database
  const token = randomId();
  const { error } = await db.from("admin_sessions").insert({
    token_hash: hash(token),
    expires_at: new Date(Date.now() + SESSION_TTL * 1000).toISOString(),
  });
  if (error) {
    console.error("save session failed:", error.message);
    return Response.json({ ok: false, restart: true, error: "Could not log in. Try again." }, { status: 500 });
  }

  cookieStore.set("session", token, { ...cookieOptions, maxAge: SESSION_TTL });
  return Response.json({ ok: true });
}
