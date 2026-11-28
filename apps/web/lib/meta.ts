// Facebook Messenger + Instagram DM integration (Meta Graph API). Server-only.
import { createHmac, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export const GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v21.0";
export const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;

// Override with META_SCOPES (comma-separated) to match the permissions enabled on your Meta app.
// Meta rejects the whole login with "Invalid Scopes" if any listed scope isn't available to the app.
export const META_SCOPES = (
  process.env.META_SCOPES ||
  "pages_show_list,pages_messaging,pages_manage_metadata,instagram_basic,instagram_manage_messages"
)
  .split(",")
  .map((x) => x.trim())
  .filter(Boolean);

export function metaConfig(origin?: string) {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN;
  const baseUrl = (process.env.APP_BASE_URL || origin || "http://localhost:3000").replace(/\/$/, "");
  return {
    appId,
    appSecret,
    verifyToken,
    redirectUri: process.env.META_REDIRECT_URI || `${baseUrl}/api/meta/callback`,
    baseUrl,
    configured: Boolean(appId && appSecret),
  };
}

/* ---------- Graph helpers ---------- */

export async function graph<T>(
  pathname: string,
  params: Record<string, string> = {},
  init?: { method?: "GET" | "POST" | "DELETE"; body?: unknown; token?: string },
): Promise<T> {
  const url = new URL(`${GRAPH}/${pathname.replace(/^\//, "")}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    method: init?.method ?? "GET",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      // Token in header so it never lands in logs or URLs.
      ...(init?.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(json.error?.message || `Graph API error ${res.status}`);
  return json;
}

export function oauthUrl(state: string) {
  const { appId, redirectUri } = metaConfig();
  const u = new URL(`https://www.facebook.com/${GRAPH_VERSION}/dialog/oauth`);
  u.searchParams.set("client_id", appId!);
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("state", state);
  u.searchParams.set("scope", META_SCOPES.join(","));
  u.searchParams.set("response_type", "code");
  return u.toString();
}

export async function exchangeCodeForLongLivedToken(code: string) {
  const { appId, appSecret, redirectUri } = metaConfig();
  const short = await graph<{ access_token: string }>("oauth/access_token", {
    client_id: appId!,
    client_secret: appSecret!,
    redirect_uri: redirectUri,
    code,
  });
  const long = await graph<{ access_token: string }>("oauth/access_token", {
    grant_type: "fb_exchange_token",
    client_id: appId!,
    client_secret: appSecret!,
    fb_exchange_token: short.access_token,
  });
  return long.access_token;
}

type GraphPage = {
  id: string;
  name: string;
  access_token: string;
  instagram_business_account?: { id: string; username?: string };
};

export async function fetchPages(userToken: string) {
  const res = await graph<{ data: GraphPage[] }>(
    "me/accounts",
    { fields: "id,name,access_token,instagram_business_account{id,username}", limit: "100" },
    { token: userToken },
  );
  return res.data;
}

export async function subscribePage(pageId: string, pageToken: string) {
  await graph(
    `${pageId}/subscribed_apps`,
    { subscribed_fields: "messages,messaging_postbacks,message_reads" },
    { method: "POST", token: pageToken },
  );
}

export async function unsubscribePage(pageId: string, pageToken: string) {
  await graph(`${pageId}/subscribed_apps`, {}, { method: "DELETE", token: pageToken });
}

/** Send a text reply. Works for Messenger PSIDs and Instagram-scoped IDs (both via the Page). */
export async function sendMessage(pageId: string, recipientId: string, text: string) {
  const store = await readStore();
  const page = store.pages.find((p) => p.pageId === pageId);
  if (!page) throw new Error("Page not connected");
  return graph<{ recipient_id: string; message_id: string }>(
    `${pageId}/messages`,
    {},
    {
      method: "POST",
      token: page.pageToken,
      body: { recipient: { id: recipientId }, messaging_type: "RESPONSE", message: { text } },
    },
  );
}

/* ---------- Webhook signature ---------- */

export function verifySignature(rawBody: string, header: string | null) {
  const { appSecret } = metaConfig();
  if (!appSecret || !header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", appSecret).update(rawBody).digest("hex");
  const given = header.slice("sha256=".length);
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/* ---------- Storage ----------
 * Simple JSON file so this works with no database. Swap for a real DB before production:
 * Page tokens are secrets and should be encrypted at rest. The file lives in .data/ (gitignored).
 */

export type ConnectedPage = {
  pageId: string;
  pageName: string;
  pageToken: string;
  instagramId?: string;
  instagramUsername?: string;
  connectedAt: string;
  /** True when supplied via META_PAGE_ID / META_PAGE_TOKEN (development mode); not persisted. */
  fromEnv?: boolean;
};

export type InboundMessage = {
  id: string;
  channel: "facebook" | "instagram";
  pageId: string;
  senderId: string;
  text: string;
  timestamp: number;
};

type Store = { pages: ConnectedPage[]; messages: InboundMessage[] };

const FILE = path.join(process.cwd(), ".data", "meta.json");

async function readFileStore(): Promise<Store> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    return { pages: [], messages: [] };
  }
}

/* Development mode: a Page ID + Page access token pasted into .env.local
 * (generated in the Meta dashboard under Messenger API Setup -> Generate access tokens).
 * Lets you test without the Facebook Login redirect flow. */
let envPageCache: ConnectedPage | null | undefined;

async function envPage(): Promise<ConnectedPage | null> {
  const pageId = process.env.META_PAGE_ID;
  const pageToken = process.env.META_PAGE_TOKEN;
  if (!pageId || !pageToken) return null;
  if (envPageCache) return envPageCache;
  let pageName = "Facebook Page";
  let instagramId: string | undefined;
  let instagramUsername: string | undefined;
  try {
    const info = await graph<{ name?: string; instagram_business_account?: { id: string; username?: string } }>(
      pageId,
      { fields: "name,instagram_business_account{id,username}" },
      { token: pageToken },
    );
    pageName = info.name ?? pageName;
    instagramId = info.instagram_business_account?.id;
    instagramUsername = info.instagram_business_account?.username;
    await subscribePage(pageId, pageToken).catch(() => {}); // best effort; may already be subscribed
  } catch (e) {
    console.error("META_PAGE_TOKEN check failed:", e instanceof Error ? e.message : e);
    return null; // don't cache failures, so fixing .env.local and retrying works
  }
  envPageCache = { pageId, pageName, pageToken, instagramId, instagramUsername, connectedAt: new Date().toISOString(), fromEnv: true };
  return envPageCache;
}

export async function readStore(): Promise<Store> {
  const store = await readFileStore();
  const ep = await envPage();
  if (ep) store.pages = [ep, ...store.pages.filter((p) => p.pageId !== ep.pageId)];
  return store;
}

export async function writeStore(store: Store) {
  // Never persist the env-supplied page token to disk.
  const toSave: Store = { ...store, pages: store.pages.filter((p) => !p.fromEnv) };
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(toSave, null, 2), { mode: 0o600 });
}
