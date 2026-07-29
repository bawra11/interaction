"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useFormModals } from "@/components/FormModalsProvider";
import { DISTINCTION_TYPES, PROGRAMS, MEMBERS_GALLERY, BTS_GALLERY } from "@/lib/data/seed";

export default function AdminHomePage() {
  const { profile } = useAuth();
  const { openDistinctionApply } = useFormModals();
  const isAdmin = profile?.role === "admin";

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold uppercase tracking-wide">Dashboard</h2>
        <p className="text-zinc-500 mt-2">
          {isAdmin
            ? "Full access to content, applications, programs, galleries, and users."
            : "Restricted member access — view your submissions and registration status."}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Distinction types", value: DISTINCTION_TYPES.length, href: "/distinctions" },
          { label: "Programs", value: PROGRAMS.length, href: "/admin/programs" },
          { label: "Members", value: MEMBERS_GALLERY.length, href: "/members" },
          { label: "Behind the scenes", value: BTS_GALLERY.length, href: "/behind-the-scenes" },
        ].map((card) => (
          <Link
            key={card.label}
            href={isAdmin || card.href.startsWith("/") ? card.href : "#"}
            className="border border-zinc-900 rounded-2xl p-6 hover:border-zinc-700 transition-colors"
          >
            <p className="text-3xl font-bold">{card.value}</p>
            <p className="text-xs uppercase tracking-widest text-zinc-500 mt-2">{card.label}</p>
          </Link>
        ))}
      </div>

      {isAdmin ? (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="border border-zinc-900 rounded-2xl p-6">
            <h3 className="font-bold uppercase tracking-wider mb-3">Quick actions</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link href="/admin/content" className="hover:text-white">Edit content models</Link></li>
              <li><Link href="/admin/applications" className="hover:text-white">Review distinction applications</Link></li>
              <li><Link href="/admin/programs" className="hover:text-white">Update courses, Sessions, events & tours</Link></li>
              <li><Link href="/admin/galleries" className="hover:text-white">Manage gallery content</Link></li>
              <li><Link href="/admin/users" className="hover:text-white">Manage user roles</Link></li>
            </ul>
          </div>
          <div className="border border-zinc-900 rounded-2xl p-6">
            <h3 className="font-bold uppercase tracking-wider mb-3">Payments</h3>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>Distinctions → Stripe (international)</li>
              <li>Courses / Events / Camps → Razorpay (INR)</li>
              <li>Free programs skip checkout automatically</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="border border-zinc-900 rounded-2xl p-6">
          <h3 className="font-bold uppercase tracking-wider mb-3">Member shortcuts</h3>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => openDistinctionApply()} className="text-xs uppercase tracking-widest border border-zinc-800 px-4 py-2 rounded-md hover:bg-white hover:text-black">Apply for distinction</button>
            <Link href="/programs#sessions" className="text-xs uppercase tracking-widest border border-zinc-800 px-4 py-2 rounded-md hover:bg-white hover:text-black">Browse Sessions</Link>
            <Link href="/programs#courses" className="text-xs uppercase tracking-widest border border-zinc-800 px-4 py-2 rounded-md hover:bg-white hover:text-black">Browse courses</Link>
            <Link href="/admin/my-submissions" className="text-xs uppercase tracking-widest border border-zinc-800 px-4 py-2 rounded-md hover:bg-white hover:text-black">My submissions</Link>
          </div>
        </div>
      )}
    </div>
  );
}
