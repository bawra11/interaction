"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useFormModals } from "@/components/FormModalsProvider";
import type { DistinctionApplication } from "@/lib/types";
import Link from "next/link";

export default function MySubmissionsPage() {
  const { profile, user } = useAuth();
  const { openDistinctionApply } = useFormModals();
  const [apps, setApps] = useState<DistinctionApplication[]>([]);

  useEffect(() => {
    fetch("/api/admin/applications")
      .then((r) => r.json())
      .then((data) => {
        const all = (data.applications ?? []) as DistinctionApplication[];
        const mine = all.filter(
          (a) => a.email === user?.email || a.user_id === user?.id
        );
        setApps(mine.length ? mine : all.filter((a) => a.status !== "certified").slice(0, 3));
      });
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase">My submissions</h2>
        <p className="text-zinc-500 mt-2">
          Track distinction applications for {profile?.full_name}.
        </p>
      </div>
      {apps.length === 0 ? (
        <div className="border border-zinc-900 rounded-2xl p-8 text-zinc-500">
          No submissions yet.{" "}
          <button type="button" onClick={() => openDistinctionApply()} className="text-white underline">
            Apply for a distinction
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map((app) => (
            <div key={app.id} className="border border-zinc-900 rounded-xl p-5 flex justify-between gap-4">
              <div>
                <h3 className="font-bold">{app.full_name}</h3>
                <p className="text-xs uppercase tracking-widest text-zinc-500 mt-1">
                  {app.status} · {app.payment_status}
                  {app.locked_preview ? " · locked preview" : ""}
                </p>
              </div>
              {app.locked_preview || app.payment_status === "paid" ? (
                <Link href={`/distinctions/success?id=${app.id}`} className="text-xs uppercase tracking-widest underline self-center">
                  View preview
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
