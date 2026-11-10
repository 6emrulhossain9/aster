import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    // Cloudflare Workers Free has no image-transformation entitlement. Serving
    // the already-compressed source images keeps the deployment fully free.
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "*.supabase.in" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // Dynamic routes (every signed-in page) are dynamic by definition, so by
    // default nothing is reused client-side after a navigation. Keeping recent
    // page segments for a short window makes tab switching instant instead of
    // re-rendering the page on the Worker every time.
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
  },
};

export default nextConfig;
