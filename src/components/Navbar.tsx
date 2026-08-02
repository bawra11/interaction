"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { hasMinimumRole } from "@/lib/types";
import { useFormModals } from "@/components/FormModalsProvider";
import { NAV_LINKS, isNavActive } from "@/lib/nav";
import { IMAGES, PAGE_COPY } from "@/lib/content";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, hasLinkedMember, signOut } = useAuth();
  const { openLogin } = useFormModals();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const isAppShell = pathname.startsWith("/admin") || pathname.startsWith("/dashboard");
  const isAdminRole = profile?.role === "admin";
  // Maintenance admins without a linked community_members row only get Admin.
  // Members/distinguished always get Profile (to claim username if needed).
  const showProfile =
    hasMinimumRole(profile?.role, "member") &&
    (profile?.role !== "admin" || hasLinkedMember);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    for (const link of NAV_LINKS) {
      router.prefetch(link.href);
    }
    router.prefetch("/moments");
  }, [router]);

  if (isAppShell) return null;

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 pointer-events-none ${
        scrolled
          ? "py-3 bg-[color-mix(in_srgb,var(--background-deep)_72%,transparent)] backdrop-blur-md border-b border-theme"
          : "py-6"
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center pointer-events-auto">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGES.logo} alt={PAGE_COPY.footer.logoAlt} className="h-10 w-auto object-contain" />
        </Link>

        <div className="hidden lg:flex apple-glass px-1.5 py-1.5 rounded-full items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active = isNavActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch
                className={`px-4 py-2 text-xs rounded-full transition-all ${
                  active ? "nav-pill-active text-white" : "text-zinc-400 hover:text-white hover:bg-white/10"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              {showProfile ? (
                <Link
                  href="/dashboard"
                  className="bg-zinc-800 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-zinc-700 border border-zinc-700"
                >
                  Profile
                </Link>
              ) : null}
              {isAdminRole ? (
                <Link
                  href="/admin/registrations"
                  className="bg-zinc-800 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-zinc-700 border border-zinc-700"
                >
                  Admin
                </Link>
              ) : null}
              <button
                onClick={() => signOut()}
                className="text-xs text-zinc-400 hover:text-white uppercase tracking-wider"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openLogin()}
              className="bg-zinc-800 text-white px-6 py-2 rounded-lg text-xs font-bold hover:bg-zinc-700 transition-colors border border-zinc-700"
            >
              Sign in
            </button>
          )}
        </div>

        <button className="lg:hidden text-white" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-panel border-t border-theme p-6 flex flex-col space-y-4 shadow-2xl pointer-events-auto">
          {NAV_LINKS.map((link) => {
            const active = isNavActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`text-sm font-bold uppercase tracking-widest ${
                  active ? "text-white" : "text-zinc-400 hover:text-white"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
          {/* Auth for <md; at md–lg header controls remain visible */}
          <div className="md:hidden flex flex-col space-y-4 pt-2 border-t border-zinc-800">
            {user ? (
              <>
                {showProfile ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="text-sm font-bold uppercase tracking-widest text-white"
                  >
                    Profile
                  </Link>
                ) : null}
                {isAdminRole ? (
                  <Link
                    href="/admin/registrations"
                    onClick={() => setOpen(false)}
                    className="text-sm font-bold uppercase tracking-widest text-white"
                  >
                    Admin
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                  className="text-left text-sm font-bold uppercase tracking-widest text-zinc-400"
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openLogin();
                }}
                className="text-left text-sm font-bold uppercase tracking-widest text-white"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
