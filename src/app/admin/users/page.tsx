"use client";

import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const ROLES = [
  { role: "admin", access: "Full CMS: applications, programs, galleries, users, site content" },
  { role: "member", access: "Apply, register, members gallery, own submissions dashboard" },
  { role: "certified", access: "Member access + certified badge / distinction visibility" },
];

export default function AdminUsersPage() {
  const { profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (profile && profile.role !== "admin") router.replace("/admin");
  }, [profile, router]);

  if (profile?.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase">Users & roles</h2>
        <p className="text-zinc-500 mt-2">
          Roles are enforced via Supabase RLS (`profiles.role`) and admin route guards. In demo mode, sign in as admin@ / member@ / certified@.
        </p>
      </div>
      <div className="space-y-3">
        {ROLES.map((r) => (
          <div key={r.role} className="border border-zinc-900 rounded-xl p-5">
            <h3 className="font-bold uppercase tracking-wider">{r.role}</h3>
            <p className="text-sm text-zinc-400 mt-2">{r.access}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
