import { connection } from "next/server";
import { countMessages } from "@/lib/channels-store";
import { emailStatus } from "@/lib/email";

export async function GET() {
  await connection();
  return Response.json({ ...(await emailStatus()), messages: await countMessages("email") });
}
