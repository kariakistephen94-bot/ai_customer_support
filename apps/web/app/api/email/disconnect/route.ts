import { disconnectEmail } from "@/lib/email";

export async function POST() {
  await disconnectEmail();
  return Response.json({ ok: true });
}
