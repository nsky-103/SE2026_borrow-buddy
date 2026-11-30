import type { NextConfig } from "next";

// Item photos are served from Supabase Storage (US-05, US-08, US-11).
const supabaseUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://example.supabase.co");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
        hostname: supabaseUrl.hostname,
        port: supabaseUrl.port,
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    // US-05: item photos up to 5 MB are sent through a Server Action (default limit is 1 MB).
    serverActions: { bodySizeLimit: "6mb" },
  },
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
