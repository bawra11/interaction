"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, hasLinkedMember, loading, configured } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !configured) {
      router.replace(`/login?error=supabase_not_configured`);
      return;
    }
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    // Maintenance admins without a community member profile stay in Admin CMS.
    if (!loading && profile?.role === "admin" && !hasLinkedMember) {
      router.replace("/admin/applications");
    }
  }, [loading, user, profile, hasLinkedMember, configured, router, pathname]);

  if (loading || !user || !profile || (profile.role === "admin" && !hasLinkedMember)) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center text-zinc-500">
        Checking access…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page">
      <div className="sticky top-0 z-40 border-b border-theme bg-[color-mix(in_srgb,var(--panel)_92%,transparent)] backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-500">My Profile</p>
            <h1 className="text-xl font-bold">
              {profile.full_name}{" "}
              <span className="text-zinc-500 text-sm font-normal">· {profile.role}</span>
            </h1>
          </div>
          <Link
            href="/"
            className="text-xs uppercase tracking-widest px-3 py-2 text-zinc-500 hover:text-white self-start md:self-center"
          >
            Home
          </Link>
        </div>
      </div>
      <div className="container mx-auto px-6 py-10">{children}</div>
    </div>
  );
}
