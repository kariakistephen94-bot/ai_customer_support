// Runs once when the Next.js server starts: reconnect channels that were linked before.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const [{ resumeWhatsApp }, { resumeEmail }] = await Promise.all([import("./lib/whatsapp"), import("./lib/email")]);
  await Promise.allSettled([resumeWhatsApp(), resumeEmail()]);
}
