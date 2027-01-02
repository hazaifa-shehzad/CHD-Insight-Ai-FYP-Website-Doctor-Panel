import type { NextConfig } from "next";
import { resolveApiBaseUrl } from "./src/lib/api-base-url";

const nextConfig: NextConfig = {
  async headers() {
    // Browser XHR follows redirects automatically, including on uploads.
    // Restrict connections on every entry page, also during client navigation.
    const origin = resolveApiBaseUrl()?.origin;
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `form-action 'none'; connect-src 'self' blob:${origin ? " " + origin : ""}`,
          },
        ],
      },
    ];
  },
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
