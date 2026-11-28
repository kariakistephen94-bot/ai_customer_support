import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow the dev server to be opened through the ngrok tunnel (needed for Meta OAuth/webhooks).
  // The tunnel host is taken from APP_BASE_URL in .env.local so it isn't committed.
  allowedDevOrigins: process.env.APP_BASE_URL ? [new URL(process.env.APP_BASE_URL).hostname] : [],
  // Native / long-lived server libraries must not be bundled.
  serverExternalPackages: ["@whiskeysockets/baileys", "imapflow", "nodemailer", "mailparser", "pino", "qrcode"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
