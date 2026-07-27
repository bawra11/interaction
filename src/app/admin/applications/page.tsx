"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import type { ApplicationStatus, DistinctionApplication } from "@/lib/types";
import { APPLICATION_STATUSES, APPLICATION_STATUS_LABELS } from "@/lib/types";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { Photo } from "@/components/Photo";

export default function AdminApplicationsPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [apps, setApps] = useState<DistinctionApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isAdmin = profile?.role === "admin";

  useEffect(() => {
    if (profile && !isAdmin) {
      router.replace("/admin");
    }
  }, [profile, isAdmin, router]);

  async function load() {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/applications");
    const data = await res.json();
    setApps(data.applications ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id: string, status: ApplicationStatus) {
    await fetch("/api/admin/applications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  }

  async function addDraft() {
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create draft");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create draft");
    } finally {
      setCreating(false);
    }
  }

  async function generateAwaitingMembers() {
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate_awaiting_members" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not generate members");
      setNotice(
        `Generated ${data.created_count} member${data.created_count === 1 ? "" : "s"} from ${data.awaiting_count} awaiting applicant${data.awaiting_count === 1 ? "" : "s"} (${data.skipped_count} skipped).`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate members");
    } finally {
      setGenerating(false);
    }
  }

  const awaitingCount = apps.filter(
    (a) => a.status === "applied" || a.status === "paid" || a.status === "certified",
  ).length;

  if (!isAdmin) {
    return (
      <div className="space-y-3">
        <h2 className="text-3xl font-bold uppercase">Distinction applications</h2>
        <p className="text-zinc-500">
          Admin only. Sign in with <span className="text-zinc-300">admin@ivaf.in</span> (any password)
          to view applications.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold uppercase">Distinction applications</h2>
          <p className="text-zinc-500 mt-2 max-w-2xl">
            Applicants are members-in-progress for a distinction type. Move them draft → applied →
            paid → certified, then generate Distinguished members for those awaiting in type.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => void generateAwaitingMembers()}
            disabled={generating || awaitingCount === 0}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-zinc-900 disabled:opacity-50"
            title="Admin only — create member profiles for applied/paid/certified applicants"
          >
            <Users className="w-3.5 h-3.5" />
            {generating ? "Generating…" : `Generate awaiting members${awaitingCount ? ` (${awaitingCount})` : ""}`}
          </button>
          <button
            type="button"
            onClick={() => void addDraft()}
            disabled={creating}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" /> {creating ? "Adding…" : "Add a draft"}
          </button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {notice ? <p className="text-sm text-zinc-300">{notice}</p> : null}

      {loading ? (
        <p className="text-zinc-500">Loading…</p>
      ) : (
        <div className="space-y-4">
          {apps.length === 0 ? (
            <p className="text-zinc-600 text-sm">No applications yet. Add a draft to get started.</p>
          ) : null}
          {apps.map((app) => {
            const dtype = DISTINCTION_TYPES.find((d) => d.id === app.distinction_type_id);
            return (
              <article key={app.id} className="border border-zinc-900 rounded-2xl p-6 bg-zinc-900/40">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex gap-4 min-w-0">
                    {dtype?.badge_url ? (
                      <div className="h-14 w-14 shrink-0 rounded-md bg-zinc-900 overflow-hidden flex items-center justify-center">
                        <Photo src={dtype.badge_url} alt="" natural className="h-14 w-auto" />
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-widest text-zinc-500">
                        {dtype?.name}
                        {dtype ? ` · $${dtype.fee_usd}` : ""}
                      </p>
                      <h3 className="text-xl font-bold">{app.full_name}</h3>
                      <p className="text-sm text-zinc-400">
                        {app.email} · {app.phone || "No phone"}
                      </p>
                      <p className="text-xs text-zinc-600 mt-2 uppercase tracking-widest">
                        {APPLICATION_STATUS_LABELS[app.status]} · payment {app.payment_status}
                        {app.locked_preview ? " · locked preview" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {APPLICATION_STATUSES.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatus(app.id, status)}
                        className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border ${
                          app.status === status
                            ? "bg-white text-black border-white"
                            : "border-zinc-700 hover:bg-zinc-900"
                        }`}
                      >
                        {APPLICATION_STATUS_LABELS[status]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar items-end">
                  {app.image_urls.slice(0, 6).map((url) => (
                    <div
                      key={url}
                      className="h-20 rounded-md shrink-0 bg-zinc-900 flex items-center justify-center overflow-hidden"
                    >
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
