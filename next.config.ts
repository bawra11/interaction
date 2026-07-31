import type { NextConfig } from "next";

const lanIp = process.env.LAN_IP;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ivaf.in" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "192.168.1.3",
    ...(lanIp && lanIp !== "192.168.1.3" ? [lanIp] : []),
  ],
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  // Keep fewer compiled pages in memory during local navigation
  onDemandEntries: {
    maxInactiveAge: 30 * 1000,
    pagesBufferLength: 3,
  },
  async redirects() {
    return [
      { source: "/about", destination: "/", permanent: true },
      { source: "/admin/users", destination: "/admin/members", permanent: true },
      { source: "/api/admin/users", destination: "/api/admin/members", permanent: false },
    ];
  },
};

export default nextConfig;
