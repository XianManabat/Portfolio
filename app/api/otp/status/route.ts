// GET /api/otp/status
// lets the verify page check if a code is waiting for this browser.
// if not, the verify page sends you back to /adminlogin.
import { getPending } from "@/lib/auth";

export async function GET() {
  const pending = await getPending();
  return Response.json({ ok: pending !== null });
}
