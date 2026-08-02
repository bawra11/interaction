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
      // Goonj Gufa renames
      { source: "/programs", destination: "/trips", permanent: true },
      { source: "/programs/:path*", destination: "/trips", permanent: true },
      { source: "/learn", destination: "/trips", permanent: true },
      { source: "/learn/:path*", destination: "/trips", permanent: true },
      { source: "/events", destination: "/trips", permanent: true },
      { source: "/events/:path*", destination: "/trips", permanent: true },
      { source: "/members", destination: "/travelers", permanent: false },
      { source: "/members/:path*", destination: "/travelers/:path*", permanent: false },
      { source: "/members-gallery", destination: "/travelers", permanent: true },
      { source: "/gallery", destination: "/journal", permanent: true },
      { source: "/gallery/:path*", destination: "/journal", permanent: true },
      { source: "/behind-the-scenes", destination: "/moments", permanent: true },
      { source: "/behind-the-scenes/:path*", destination: "/moments", permanent: true },
      // Distinctions removed
      { source: "/distinctions", destination: "/", permanent: true },
      { source: "/distinctions/:path*", destination: "/", permanent: true },
      { source: "/distinguished", destination: "/travelers", permanent: true },
      { source: "/distinguished/:path*", destination: "/travelers", permanent: true },
      { source: "/admin/applications", destination: "/admin/registrations", permanent: true },
    ];
  },
};

export default nextConfig;
