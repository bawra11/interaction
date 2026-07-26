"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import type { DistinctionApplication } from "@/lib/types";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { Photo } from "@/components/Photo";

export default function AdminApplicationsPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [apps, setApps] = useState<DistinctionApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile && profile.role !== "admin") {
      router.replace("/admin");
    }
  }, [profile, router]);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/applications");
    const data = await res.json();
    setApps(data.applications ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id: string, status: DistinctionApplication["status"]) {
    await fetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  }

  if (profile?.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase">Distinction applications</h2>
        <p className="text-zinc-500 mt-2">Verify paid submissions to publish them on the Distinguished carousel.</p>
      </div>

      {loading ? (
        <p className="text-zinc-500">Loading…</p>
      ) : (
        <div className="space-y-4">
          {apps.map((app) => {
            const dtype = DISTINCTION_TYPES.find((d) => d.id === app.distinction_type_id);
            return (
              <article key={app.id} className="border border-zinc-900 rounded-2xl p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-zinc-500">{dtype?.name}</p>
                    <h3 className="text-xl font-bold">{app.full_name}</h3>
                    <p className="text-sm text-zinc-400">{app.email} · {app.phone}</p>
                    <p className="text-xs text-zinc-600 mt-2 uppercase tracking-widest">
                      {app.status} · payment {app.payment_status}
                      {app.locked_preview ? " · locked preview" : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setStatus(app.id, "under_review")}
                      className="text-xs uppercase tracking-widest border border-zinc-700 px-3 py-2 rounded-md hover:bg-zinc-900"
                    >
                      Under review
                    </button>
                    <button
                      onClick={() => setStatus(app.id, "verified")}
                      className="text-xs uppercase tracking-widest bg-white text-black px-3 py-2 rounded-md"
                    >
                      Verify & publish
                    </button>
                    <button
                      onClick={() => setStatus(app.id, "rejected")}
                      className="text-xs uppercase tracking-widest border border-red-900 text-red-300 px-3 py-2 rounded-md"
                    >
                      Reject
                    </button>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar items-end">
                  {app.image_urls.slice(0, 6).map((url) => (
                    <div key={url} className="h-20 rounded-md shrink-0 bg-zinc-900 flex items-center justify-center overflow-hidden">
                      <Photo src={url} alt="" natural className="h-20 w-auto" />
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
