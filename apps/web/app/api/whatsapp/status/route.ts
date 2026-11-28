import { connection } from "next/server";
import { countMessages } from "@/lib/channels-store";
import { whatsappStatus } from "@/lib/whatsapp";

export async function GET() {
  await connection();
  return Response.json({ ...whatsappStatus(), messages: await countMessages("whatsapp") });
}
