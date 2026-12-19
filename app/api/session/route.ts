// GET /api/session
// lets /nimda check if you're logged in.
import { isLoggedIn } from "@/lib/auth";

export async function GET() {
  if (!(await isLoggedIn())) return Response.json({ ok: false }, { status: 401 });
  return Response.json({ ok: true });
}
