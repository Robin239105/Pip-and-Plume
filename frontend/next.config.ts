import type { NextConfig } from "next";

const api = process.env.API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Photos live in public/photos. Each visitor gets AVIF, or WebP where that isn't supported.
  // Bigger than 1920px costs a lot of download for sharpness nobody notices in a photo.
  images: { formats: ["image/avif", "image/webp"], deviceSizes: [640, 828, 1080, 1440, 1920], minimumCacheTTL: 2678400 },
  // The browser only talks to this site, so Django's session cookie stays first-party.
  // On Vercel, vercel.json does this instead.
  rewrites: async () => process.env.VERCEL ? [] : [{ source: "/api/:path*", destination: `${api}/api/:path*` }],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    },
  ],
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
