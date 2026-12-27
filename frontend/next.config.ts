import type { NextConfig } from "next";
import widths from "./src/lib/photo-widths.json";

const api = process.env.API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Photos are ready-made AVIF files in public/photos (see scripts/photos.mjs). Bigger than 1920px costs a lot
  // of download for sharpness nobody notices in a photo.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/photo-loader.ts",
    imageSizes: widths.filter((w) => w < 640),
    deviceSizes: widths.filter((w) => w >= 640),
  },
  // The browser only talks to this site, so Django's session cookie stays first-party.
  // On Vercel, vercel.json does this instead.
  rewrites: async () => process.env.VERCEL ? [] : [{ source: "/api/:path*", destination: `${api}/api/:path*` }],
  headers: async () => [
    { source: "/photos/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "same-origin" },
      ],
    },
    // Nobody may put this site in a frame, except that the portfolio may show the homepage (see PreviewScroll).
    { source: "/:path+", headers: [{ key: "X-Frame-Options", value: "DENY" }] },
    { source: "/", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors https://alaminrobin.com" }] },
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
