"use client";

import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MEMBERS_GALLERY, BTS_GALLERY, PORTFOLIO_ITEMS } from "@/lib/data/seed";
import Link from "next/link";

export default function AdminGalleriesPage() {
  const { profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (profile && profile.role !== "admin") router.replace("/admin");
  }, [profile, router]);

  if (profile?.role !== "admin") return null;

  const sections = [
    { title: "Members gallery", count: MEMBERS_GALLERY.length, href: "/members-gallery" },
    { title: "Behind the scenes", count: BTS_GALLERY.length, href: "/behind-the-scenes" },
    { title: "Portfolio marquee", count: PORTFOLIO_ITEMS.length, href: "/#portfolio" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase">Galleries</h2>
        <p className="text-zinc-500 mt-2">
          Content is seeded from the existing IVAF imagery. Connect Supabase Storage + `gallery_items` for CMS uploads.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {sections.map((s) => (
          <Link key={s.title} href={s.href} className="border border-zinc-900 rounded-2xl p-6 hover:border-zinc-700">
            <p className="text-3xl font-bold">{s.count}</p>
            <p className="text-xs uppercase tracking-widest text-zinc-500 mt-2">{s.title}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
