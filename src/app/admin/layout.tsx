"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";

const adminLinks = [
  { href: "/admin", label: "Overview", roles: ["admin", "member", "certified"] },
  { href: "/admin/content", label: "Content", roles: ["admin"] },
  { href: "/admin/applications", label: "Applications", roles: ["admin"] },
  { href: "/admin/programs", label: "Programs", roles: ["admin"] },
  { href: "/admin/galleries", label: "Galleries", roles: ["admin"] },
  { href: "/admin/users", label: "Users", roles: ["admin"] },
  { href: "/admin/my-submissions", label: "My submissions", roles: ["member", "certified", "admin"] },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, demoMode } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user || !profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500 pt-24">
        Checking access…
      </div>
    );
  }

  const links = adminLinks.filter((l) => l.roles.includes(profile.role));

  return (
    <div className="min-h-screen bg-black pt-8">
      <div className="border-b border-zinc-900 bg-zinc-950/80">
        <div className="container mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-500">Admin panel</p>
            <h1 className="text-xl font-bold">
              {profile.full_name}{" "}
              <span className="text-zinc-500 text-sm font-normal">· {profile.role}</span>
            </h1>
            {demoMode && (
              <p className="text-amber-500/80 text-xs mt-1">Demo auth — configure Supabase for production</p>
            )}
          </div>
          <nav className="flex flex-wrap gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border ${
                  pathname === link.href
                    ? "bg-white text-black border-white"
                    : "border-zinc-800 text-zinc-400 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/" className="text-xs uppercase tracking-widest px-3 py-2 text-zinc-500 hover:text-white">
              Site
            </Link>
          </nav>
        </div>
      </div>
      <div className="container mx-auto px-6 py-10">{children}</div>
    </div>
  );
}
