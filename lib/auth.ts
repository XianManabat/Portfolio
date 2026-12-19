// SERVER ONLY: used by the route handlers in app/api. Never import this in a "use client" page.
import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

// login rules (in seconds, because cookie maxAge uses seconds)
export const CODE_TTL = 5 * 60;          // code expires after 5 minutes
export const SESSION_TTL = 2 * 60 * 60;  // login lasts 2 hours
export const MAX_ATTEMPTS = 3;           // wrong codes allowed

// httpOnly: page JavaScript can't read it; secure: https only on Vercel
export const cookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

// database client with the service role key: can read the locked tables.
// created inside a function so a missing key can't break the build.
export function getDb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL_ADMIN!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

// client with the normal anon key, used only to check the password
export function getAuthClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL_ADMIN!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

// random 64-character ID that can't be guessed
export function randomId() {
  return randomBytes(32).toString("hex");
}

// one-way scramble: the database only stores hashes, never the real code or cookie value
export function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

// emails the code to your own Gmail (fixed in env, so nobody can redirect it)
export async function sendCode(code: string) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: process.env.GMAIL_USER,
    subject: "Your admin login code",
    text: `Your code is ${code}`,
  });
}

// finds the pending login for this browser's loginId cookie, or null if missing/expired
export async function getPending() {
  const loginId = (await cookies()).get("loginId")?.value;
  if (!loginId) return null;

  const db = getDb();
  const { data } = await db
    .from("admin_login_codes")
    .select("id, code_hash, expires_at, attempts")
    .eq("id", hash(loginId))
    .maybeSingle();
  if (!data) return null;

  if (new Date(data.expires_at).getTime() < Date.now()) {
    await db.from("admin_login_codes").delete().eq("id", data.id);
    return null;
  }
  return data as { id: string; code_hash: string; expires_at: string; attempts: number };
}

// true if this browser's session cookie matches a live session in the database
export async function isLoggedIn() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return false;

  const db = getDb();
  const { data } = await db
    .from("admin_sessions")
    .select("token_hash, expires_at")
    .eq("token_hash", hash(token))
    .maybeSingle();
  if (!data) return false;

  if (new Date(data.expires_at).getTime() < Date.now()) {
    await db.from("admin_sessions").delete().eq("token_hash", data.token_hash);
    return false;
  }
  return true;
}
