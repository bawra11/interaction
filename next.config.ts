import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ivaf.in" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // Keep fewer compiled pages in memory during local navigation
  onDemandEntries: {
    maxInactiveAge: 30 * 1000,
    pagesBufferLength: 3,
  },
};

export default nextConfig;
