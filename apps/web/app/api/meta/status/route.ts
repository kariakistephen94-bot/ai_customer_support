import { connection } from "next/server";
import { metaConfig, readStore, unsubscribePage, writeStore } from "@/lib/meta";

// Connection status for the Channels page. Never returns tokens.
export async function GET() {
  await connection();
  const cfg = metaConfig();
  const configured = cfg.configured || Boolean(process.env.META_PAGE_ID && process.env.META_PAGE_TOKEN);
  const store = await readStore();
  const count = (ch: string, id?: string) =>
    store.messages.filter((m) => m.channel === ch && (!id || m.pageId === id)).length;
  return Response.json({
    configured,
    pages: store.pages.map((p) => ({
      pageId: p.pageId,
      pageName: p.pageName,
      instagramUsername: p.instagramUsername ?? null,
      hasInstagram: Boolean(p.instagramId),
      fromEnv: Boolean(p.fromEnv),
      connectedAt: p.connectedAt,
      facebookMessages: count("facebook", p.pageId),
      instagramMessages: count("instagram", p.pageId),
    })),
  });
}

// Disconnect a Page: { pageId }
export async function DELETE(req: Request) {
  const { pageId } = (await req.json().catch(() => ({}))) as { pageId?: string };
  if (!pageId) return Response.json({ error: "pageId required" }, { status: 400 });
  const store = await readStore();
  const page = store.pages.find((p) => p.pageId === pageId);
  if (!page) return Response.json({ ok: true });
  if (page.fromEnv) {
    return Response.json({ error: "This Page comes from META_PAGE_ID in .env.local. Remove it there." }, { status: 400 });
  }
  try {
    await unsubscribePage(page.pageId, page.pageToken);
  } catch {
    // Token may already be revoked; still remove locally.
  }
  store.pages = store.pages.filter((p) => p.pageId !== pageId);
  await writeStore(store);
  return Response.json({ ok: true });
}
