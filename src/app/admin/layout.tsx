"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const adminLinks = [
  { href: "/admin/registrations", label: "Registrations" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/galleries", label: "Moments" },
  { href: "/admin/members", label: "Travelers" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, configured } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!loading && !configured) {
      router.replace(`/login?error=supabase_not_configured`);
      return;
    }
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!loading && profile && profile.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [loading, user, profile, configured, router, pathname]);

  if (loading || !user || !profile || profile.role !== "admin") {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center text-zinc-500">
        Checking access…
      </div>
    );
  }

  function navClass(href: string, active: boolean) {
    const pending = pendingHref === href;
    if (active || pending) return "bg-white text-black border-white";
    return "border-zinc-800 text-zinc-400 hover:text-white";
  }

  const navLocked = pendingHref !== null;

  function onNavClick(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (navLocked) {
      event.preventDefault();
      return;
    }
    if (href !== pathname) setPendingHref(href);
  }

  return (
    <div className="min-h-screen bg-page">
      <div className="sticky top-0 z-40 border-b border-theme bg-[color-mix(in_srgb,var(--panel)_92%,transparent)] backdrop-blur-md">
        <div className="container mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-500">Admin panel</p>
            <h1 className="text-xl font-bold">
              {profile.full_name}{" "}
              <span className="text-zinc-500 text-sm font-normal">· {profile.role}</span>
            </h1>
          </div>
          <nav className="flex flex-wrap gap-2" aria-busy={navLocked}>
            {adminLinks.map((link) => {
              const active = pathname === link.href;
              const pending = pendingHref === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-busy={pending}
                  aria-disabled={navLocked}
                  tabIndex={navLocked ? -1 : undefined}
                  onClick={(event) => onNavClick(event, link.href)}
                  className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-3 py-2 rounded-md border ${navClass(link.href, active)} ${
                    navLocked ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden /> : null}
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/"
              aria-busy={pendingHref === "/"}
              aria-disabled={navLocked}
              tabIndex={navLocked ? -1 : undefined}
              onClick={(event) => onNavClick(event, "/")}
              className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-3 py-2 rounded-md ${
                pendingHref === "/"
                  ? "bg-white text-black border border-white"
                  : "text-zinc-500 hover:text-white"
              } ${navLocked ? "pointer-events-none opacity-60" : ""}`}
            >
              {pendingHref === "/" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden />
              ) : null}
              Home
            </Link>
          </nav>
        </div>
      </div>
      <div className="container mx-auto px-6 py-10">{children}</div>
    </div>
  );
}
