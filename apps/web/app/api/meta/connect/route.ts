import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { metaConfig, oauthUrl } from "@/lib/meta";

// Starts the Facebook Login flow. Redirects the browser to Meta's consent screen.
export async function GET(req: Request) {
  const cfg = metaConfig(new URL(req.url).origin);
  if (!cfg.configured) {
    return NextResponse.redirect(`${cfg.baseUrl}/channels?meta_error=not_configured`);
  }
  const state = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(oauthUrl(state));
  res.cookies.set("meta_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: cfg.baseUrl.startsWith("https"),
    maxAge: 600,
    path: "/",
  });
  return res;
}
