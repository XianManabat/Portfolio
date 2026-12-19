// POST /api/login
// step 1: check email + password, then save and email a 6-digit code.
// no email is sent without the right password (spam protection).
import { randomInt } from "crypto";
import { cookies } from "next/headers";
import { CODE_TTL, cookieOptions, getAuthClient, getDb, hash, randomId, sendCode } from "@/lib/auth";

export async function POST(request: Request) {
  // email and password are only used for the check below: never saved or logged
  const { email, password } = await request.json().catch(() => ({}));
  if (typeof email !== "string" || typeof password !== "string") {
    return Response.json({ ok: false, error: "Enter your email and password." }, { status: 400 });
  }

  // ask supabase if the password is right
  const supabase = getAuthClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return Response.json({ ok: false, error: "Wrong email or password." }, { status: 401 });
  await supabase.auth.signOut(); // don't keep the supabase session

  const db = getDb();
  const cookieStore = await cookies();

  // cancel any older code from this browser, and clear expired codes
  const oldId = cookieStore.get("loginId")?.value;
  if (oldId) await db.from("admin_login_codes").delete().eq("id", hash(oldId));
  await db.from("admin_login_codes").delete().lt("expires_at", new Date().toISOString());

  // loginId ties the code to THIS login attempt; the code is 000000-999999
  const loginId = randomId();
  const code = randomInt(0, 1000000).toString().padStart(6, "0");

  // save only hashes, so the database never holds the real code or cookie value
  const { error: saveError } = await db.from("admin_login_codes").insert({
    id: hash(loginId),
    code_hash: hash(code),
    expires_at: new Date(Date.now() + CODE_TTL * 1000).toISOString(),
    attempts: 0,
  });
  if (saveError) {
    console.error("save code failed:", saveError.message);
    return Response.json({ ok: false, error: "Could not start login. Try again." }, { status: 500 });
  }

  try {
    await sendCode(code);
  } catch (err) {
    console.error("send email failed:", err);
    await db.from("admin_login_codes").delete().eq("id", hash(loginId));
    return Response.json({ ok: false, error: "Could not send the code. Try again." }, { status: 500 });
  }

  // the browser only gets the loginId, in an httpOnly cookie that expires with the code
  cookieStore.set("loginId", loginId, { ...cookieOptions, maxAge: CODE_TTL });
  return Response.json({ ok: true }); // never put the code in here
}
