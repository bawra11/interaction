"use client";

import { useAuth } from "@/components/AuthProvider";
import { useFormModals } from "@/components/FormModalsProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PROGRAMS } from "@/lib/data/seed";

export default function AdminProgramsPage() {
  const { profile } = useAuth();
  const { openProgramRegister } = useFormModals();
  const router = useRouter();

  useEffect(() => {
    if (profile && profile.role !== "admin") router.replace("/admin");
  }, [profile, router]);

  if (profile?.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase">Programs</h2>
        <p className="text-zinc-500 mt-2">
          Courses, Sessions, events, and tours. Prefer Content → Programs for CMS edits; this list is seed preview.
        </p>
      </div>
      <div className="space-y-3">
        {PROGRAMS.map((p) => (
          <div key={p.id} className="border border-zinc-900 rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-500">{p.kind}</p>
              <h3 className="font-bold text-lg">{p.title}</h3>
              <p className="text-sm text-zinc-400">
                {p.price_inr === 0 ? "Free" : `₹${p.price_inr.toLocaleString("en-IN")}`}
                {p.active ? " · Active" : " · Inactive"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openProgramRegister(p)}
              className="text-xs uppercase tracking-widest border border-zinc-700 px-3 py-2 rounded-md hover:bg-white hover:text-black self-start"
            >
              Open registration
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
