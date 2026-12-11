import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // The root layout lives under app/[lang], so unmatched URLs use app/global-not-found.tsx
    globalNotFound: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Photos are stored as URLs. Local files live in /public/uploads.
    // Add any external host you use for photos here.
    remotePatterns: [
      // Placeholder photos used by db/seed.sql (picsum redirects to fastly.picsum.photos)
      new URL("https://picsum.photos/**"),
      new URL("https://fastly.picsum.photos/**"),
    ],
  },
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
