// /api/contact
// POST (public): saves a message from the contact form. Max 3 per hour from one connection.
// GET (admin only): the total and the newest 200 messages, for the messaging box in /nimda.
import { getDb, hash, isLoggedIn } from "@/lib/auth";

const MAX_PER_HOUR = 3;

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function GET() {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });

  const { data, count, error } = await getDb()
    .from("messages")
    .select("id, first_name, last_name, email, message, created_at", { count: "exact" })
    .order("id", { ascending: false })
    .limit(200);
  if (error) {
    console.error("load messages failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  const messages = data.map((row) => ({
    id: row.id,
    name: `${row.first_name} ${row.last_name}`,
    email: row.email,
    message: row.message,
    date: row.created_at,
  }));
  return Response.json({ total: count, messages });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) ?? {};
  // people can't see the "website" field, so only a bot fills it: say ok, save nothing
  if (clean(body.website)) return Response.json({ ok: true });

  const firstName = clean(body.firstName);
  const lastName = clean(body.lastName);
  const email = clean(body.email);
  const message = clean(body.message);
  const valid =
    firstName && lastName && message &&
    firstName.length <= 50 && lastName.length <= 50 && message.length <= 2000 &&
    email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!valid) return Response.json({ ok: false, error: "Please check the boxes and try again." }, { status: 400 });

  const db = getDb();
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  // Vercel puts the visitor's IP in x-real-ip. We store it scrambled with a secret, never the IP itself.
  const ip = request.headers.get("x-real-ip") ?? "unknown";
  const sender = hash(`${process.env.SUPABASE_SERVICE_ROLE_KEY}:${ip}`);

  // forget who sent the older messages: only the last hour is needed for the limit
  await db.from("messages").update({ sender_hash: null }).lt("created_at", hourAgo).not("sender_hash", "is", null);

  const { count, error: countError } = await db
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("sender_hash", sender)
    .gte("created_at", hourAgo);
  if (!countError && (count ?? 0) >= MAX_PER_HOUR) {
    return Response.json({ ok: false, error: "Too many messages. Please try again in an hour." }, { status: 429 });
  }

  const error =
    countError ??
    (await db.from("messages").insert({ first_name: firstName, last_name: lastName, email, message, sender_hash: sender })).error;
  if (error) {
    console.error("save message failed:", error.message);
    return Response.json({ ok: false, error: "Could not send. Please try again." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
