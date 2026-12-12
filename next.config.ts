import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev server only: let phones on the local network open it (e.g. http://192.168.1.57:3000).
  // Without this, Next blocks its dev scripts for any host other than localhost,
  // and the page loads without JavaScript (no menu, no holds, no goat).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
  experimental: {
    agentFeedback: true,
    // The root layout lives under app/[lang], so unmatched URLs use app/global-not-found.tsx
    globalNotFound: true,
  },
  images: {
    // AVIF first (about a third lighter than WebP), WebP for browsers without it
    formats: ["image/avif", "image/webp"],
    // Google Photos images (see lib/photos.ts) are fetched and resized by the server
    remotePatterns: [new URL("https://lh3.googleusercontent.com/**")],
  },
  turbopack: {
    rules: {
      // The sheet templates in content/ are imported as text, so they are part of the bundle
      // (hosts such as Cloudflare Workers have no project files to read at runtime)
      "*.csv": { type: "text" },
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
