import { startWhatsApp, whatsappStatus } from "@/lib/whatsapp";

// Starts a linking session. The QR code appears in /api/whatsapp/status once WhatsApp issues it.
export async function POST() {
  await startWhatsApp();
  return Response.json(whatsappStatus());
}
