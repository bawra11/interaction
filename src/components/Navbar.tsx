"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useFormModals } from "@/components/FormModalsProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About Us" },
  { href: "/distinctions", label: "Services" },
  { href: "/#portfolio", label: "Gallery" },
  { href: "/courses", label: "Courses" },
  { href: "/events", label: "Events" },
  { href: "/members-gallery", label: "Members" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, profile, signOut } = useAuth();
  const { openLogin, openRegister } = useFormModals();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (isAdmin) return null;

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 pointer-events-none ${
        scrolled ? "py-3 bg-black/70 backdrop-blur-md border-b border-white/5" : "py-6"
      }`}
    >
      <div className="container mx-auto px-6 flex justify-between items-center pointer-events-auto">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/ivaf Logo.png" alt="IVAF Logo" className="h-10 w-auto object-contain" />
        </Link>

        <div className="hidden lg:flex apple-glass px-1.5 py-1.5 rounded-full items-center gap-1">
          {links.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href.split("#")[0]) && link.href !== "/";
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 text-xs rounded-full transition-all ${
                  active ? "nav-pill-active text-white" : "text-zinc-400 hover:text-white hover:bg-white/10"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              {(profile?.role === "admin" || profile?.role === "member" || profile?.role === "certified") && (
                <Link
                  href="/admin"
                  className="bg-zinc-800 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-zinc-700 border border-zinc-700"
                >
                  {profile?.role === "admin" ? "Admin" : "Dashboard"}
                </Link>
              )}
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
          <button
            type="button"
            onClick={() => openRegister()}
            className="bg-white text-black px-6 py-2 rounded-lg text-xs font-bold hover:bg-zinc-200 transition-colors"
          >
            Join Us
          </button>
        </div>

        <button className="md:hidden text-white" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden absolute top-full left-0 w-full bg-black border-t border-zinc-800 p-6 flex flex-col space-y-4 shadow-2xl pointer-events-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="text-sm font-bold uppercase tracking-widest text-zinc-400 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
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
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openRegister();
            }}
            className="text-left text-sm font-bold uppercase tracking-widest text-zinc-400 hover:text-white"
          >
            Join Us
          </button>
        </div>
      )}
    </nav>
  );
}
