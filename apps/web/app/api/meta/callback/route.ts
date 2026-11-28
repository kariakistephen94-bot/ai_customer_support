import { NextRequest, NextResponse } from "next/server";
import {
  exchangeCodeForLongLivedToken,
  fetchPages,
  metaConfig,
  readStore,
  subscribePage,
  writeStore,
  type ConnectedPage,
} from "@/lib/meta";

// OAuth redirect target: exchanges the code, stores each Page's token, subscribes webhooks.
export async function GET(req: NextRequest) {
  const { baseUrl } = metaConfig(req.nextUrl.origin);
  const back = (q: string) => {
    const res = NextResponse.redirect(`${baseUrl}/channels?${q}`);
    res.cookies.delete("meta_oauth_state");
    return res;
  };

  const sp = req.nextUrl.searchParams;
  if (sp.get("error")) return back("meta_error=denied");

  const code = sp.get("code");
  const state = sp.get("state");
  const cookieState = req.cookies.get("meta_oauth_state")?.value;
  if (!code || !state || !cookieState || state !== cookieState) return back("meta_error=bad_state");

  try {
    const userToken = await exchangeCodeForLongLivedToken(code);
    const pages = await fetchPages(userToken);
    if (pages.length === 0) return back("meta_error=no_pages");

    const store = await readStore();
    for (const p of pages) {
      await subscribePage(p.id, p.access_token);
      const entry: ConnectedPage = {
        pageId: p.id,
        pageName: p.name,
        pageToken: p.access_token,
        instagramId: p.instagram_business_account?.id,
        instagramUsername: p.instagram_business_account?.username,
        connectedAt: new Date().toISOString(),
      };
      const i = store.pages.findIndex((x) => x.pageId === p.id);
      if (i >= 0) store.pages[i] = entry;
      else store.pages.push(entry);
    }
    await writeStore(store);
    return back("meta_connected=1");
  } catch (e) {
    console.error("Meta connect failed:", e instanceof Error ? e.message : e);
    return back("meta_error=failed");
  }
}
