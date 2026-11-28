// Returns what the browser needs to start an ElevenLabs Agent conversation.
// Private agents: set ELEVENLABS_API_KEY (server only) + ELEVENLABS_AGENT_ID and we mint a short-lived signed URL.
// Public agents: set NEXT_PUBLIC_ELEVENLABS_AGENT_ID only.
export async function POST() {
  const agentId = process.env.ELEVENLABS_AGENT_ID || process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!agentId) {
    return Response.json({ configured: false });
  }

  if (!apiKey) {
    return Response.json({ configured: true, agentId });
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
    { headers: { "xi-api-key": apiKey }, cache: "no-store" },
  );
  if (!res.ok) {
    return Response.json({ configured: true, error: "Could not create a signed URL for the agent." }, { status: 502 });
  }
  const { signed_url } = (await res.json()) as { signed_url: string };
  return Response.json({ configured: true, signedUrl: signed_url });
}
