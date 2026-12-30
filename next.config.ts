import type { NextConfig } from "next";
import { redirects } from "./redirects";

const PRODUCTION_HOST = "www.homehavenct.com";
const APEX_HOST = "homehavenct.com";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Every address keeps the live site's style: no trailing slash.
  trailingSlash: false,
  images: {
    // Pictures come in ready-made sizes picked by lib/image-loader.ts, not through the host's image
    // service: a preview behind a login wall or an account over its image quota shows no pictures otherwise.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [480, 768, 1080, 1536],
    imageSizes: [160, 320],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  async headers() {
    const year = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/images/:path*", headers: year },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      // Only the real domain may be indexed. Staging (the vercel.app address) and previews get
      // noindex on every page; crawling stays allowed so search engines see the header.
      {
        source: "/:path*",
        missing: [{ type: "host", value: PRODUCTION_HOST }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return [
      // One host: the bare domain goes to www (the live site's canonical host), keeping the path.
      { source: "/:path*", has: [{ type: "host", value: APEX_HOST }], destination: `https://${PRODUCTION_HOST}/:path*`, permanent: true },
      ...redirects,
    ];
  },
};

export default nextConfig;
