"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageTransition } from "@/components/PageTransition";
import type { SiteInfo } from "@/lib/types";

export function Shell({ children, site }: { children: React.ReactNode; site: SiteInfo }) {
  const pathname = usePathname();
  const isAppShell = pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  return (
    <>
      {!isAppShell && <Navbar />}
      <main className="relative z-0 min-h-screen overflow-x-hidden">
        <PageTransition>{children}</PageTransition>
      </main>
      {!isAppShell && <Footer site={site} />}
    </>
  );
}
