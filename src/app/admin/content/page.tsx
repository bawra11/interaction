"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ContentModalsProvider, useContentModals } from "@/components/ContentModalsProvider";
import {
  SortableContentBoard,
  ViewModeToggle,
  type ContentViewMode,
} from "@/components/SortableContentBoard";
import type {
  AboutAccordionItem,
  DistinctionType,
  FaqItem,
  Program,
  SiteInfo,
} from "@/lib/types";
import { Photo } from "@/components/Photo";

type Tab = "programs" | "distinctionTypes" | "faqs" | "about" | "site";

const TABS: { id: Tab; label: string }[] = [
  { id: "programs", label: "Programs" },
  { id: "distinctionTypes", label: "Distinctions" },
  { id: "faqs", label: "FAQs" },
  { id: "about", label: "About" },
  { id: "site", label: "Site" },
];

function ContentAdminBody({
  tab,
  setTab,
  refreshKey,
}: {
  tab: Tab;
  setTab: (tab: Tab) => void;
  refreshKey: number;
}) {
  const { openProgram, openDistinctionType, openFaq, openAbout, openSite } = useContentModals();
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ContentViewMode>("list");
  const [programs, setPrograms] = useState<Program[]>([]);
  const [distinctionTypes, setDistinctionTypes] = useState<DistinctionType[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [about, setAbout] = useState<AboutAccordionItem[]>([]);
  const [site, setSite] = useState<SiteInfo | null>(null);

  const load = useCallback(async (collection: Tab) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/content?collection=${collection}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load");
      switch (collection) {
        case "programs":
          setPrograms(json.data);
          break;
        case "distinctionTypes":
          setDistinctionTypes(json.data);
          break;
        case "faqs":
          setFaqs(json.data);
          break;
        case "about":
          setAbout(json.data);
          break;
        case "site":
          setSite(json.data);
          break;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(tab);
  }, [tab, load, refreshKey]);

  async function persistReorder(
    collection: Exclude<Tab, "site">,
    orderedIds: string[],
    apply: (ids: string[]) => void,
  ) {
    setReordering(true);
    setError(null);
    apply(orderedIds);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reorder", collection, orderedIds }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Reorder failed");
      switch (collection) {
        case "programs":
          setPrograms(json.data);
          break;
        case "distinctionTypes":
          setDistinctionTypes(json.data);
          break;
        case "faqs":
          setFaqs(json.data);
          break;
        case "about":
          setAbout(json.data);
          break;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reorder failed");
      await load(collection);
    } finally {
      setReordering(false);
    }
  }

  function onAdd() {
    switch (tab) {
      case "programs":
        openProgram(undefined, "edit");
        break;
      case "distinctionTypes":
        openDistinctionType(undefined, "edit");
        break;
      case "faqs":
        openFaq(undefined, "edit");
        break;
      case "about":
        openAbout(undefined, "edit");
        break;
      case "site":
        if (site) openSite(site, "edit");
        break;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold uppercase">Content</h2>
          <p className="text-zinc-500 mt-2 max-w-2xl">
            Programs, distinction types, FAQs, About, and site settings. Community members and their
            photos are managed under Members; Behind the Scenes under Galleries.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {tab !== "site" ? <ViewModeToggle view={view} onChange={setView} /> : null}
          {tab !== "site" ? (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
            >
              <Plus className="w-3.5 h-3.5" /> Add {TABS.find((t) => t.id === tab)?.label}
            </button>
          ) : (
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-white hover:text-black"
            >
              Edit site
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border ${
              tab === t.id
                ? "bg-white text-black border-white"
                : "border-zinc-800 text-zinc-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {loading ? <p className="text-zinc-500 text-sm">Loading…</p> : null}

      {!loading && tab === "programs" ? (
        <SortableContentBoard
          items={programs}
          view={view}
          reordering={reordering}
          onEdit={(p) => openProgram(p, "edit")}
          onReorder={(ids) =>
            persistReorder("programs", ids, (orderedIds) => {
              const map = new Map(programs.map((p) => [p.id, p]));
              setPrograms(
                orderedIds
                  .map((id, i) => {
                    const p = map.get(id);
                    return p ? { ...p, sort_order: i + 1 } : null;
                  })
                  .filter(Boolean) as Program[],
              );
            })
          }
          renderList={(p) => (
            <button type="button" onClick={() => openProgram(p, "view")} className="w-full text-left">
              <p className="font-bold">{p.title}</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 mt-1">
                {p.kind} · ₹{p.price_inr.toLocaleString("en-IN")} · {p.active ? "Active" : "Inactive"}
              </p>
            </button>
          )}
          renderGrid={(p) => (
            <button
              type="button"
              onClick={() => openProgram(p, "view")}
              className="w-full text-left space-y-2"
            >
              <div className="aspect-[4/3] rounded-lg bg-zinc-950 overflow-hidden">
                <Photo src={p.image_url} alt="" fit="cover" className="h-full w-full" />
              </div>
              <p className="font-bold">{p.title}</p>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">{p.kind}</p>
            </button>
          )}
        />
      ) : null}

      {!loading && tab === "distinctionTypes" ? (
        <SortableContentBoard
          items={distinctionTypes}
          view={view}
          reordering={reordering}
          onEdit={(d) => openDistinctionType(d, "edit")}
          onReorder={(ids) =>
            persistReorder("distinctionTypes", ids, (orderedIds) => {
              const map = new Map(distinctionTypes.map((d) => [d.id, d]));
              setDistinctionTypes(
                orderedIds
                  .map((id, i) => {
                    const d = map.get(id);
                    return d ? { ...d, sort_order: i + 1 } : null;
                  })
                  .filter(Boolean) as DistinctionType[],
              );
            })
          }
          renderList={(d) => (
            <button
              type="button"
              onClick={() => openDistinctionType(d, "view")}
              className="w-full text-left"
            >
              <p className="font-bold">{d.name}</p>
              <p className="text-xs uppercase tracking-widest text-zinc-500 mt-1">
                ${d.fee_usd} USD
                {d.reapply_fee_usd > 0 ? ` · reapply $${d.reapply_fee_usd}` : ""} ·{" "}
                {d.active ? "Active" : "Inactive"}
              </p>
            </button>
          )}
          renderGrid={(d) => (
            <button
              type="button"
              onClick={() => openDistinctionType(d, "view")}
              className="w-full text-left space-y-2"
            >
              <div className="flex gap-2 items-center">
                {d.badge_url ? (
                  <div className="h-12 w-12 rounded bg-zinc-950 overflow-hidden flex items-center justify-center">
                    <Photo src={d.badge_url} alt="" natural className="h-12 w-auto" />
                  </div>
                ) : null}
                <div>
                  <p className="font-bold">{d.name}</p>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-500">${d.fee_usd}</p>
                </div>
              </div>
              {d.format ? <p className="text-sm text-zinc-500 line-clamp-2">{d.format}</p> : null}
            </button>
          )}
        />
      ) : null}

      {!loading && tab === "faqs" ? (
        <SortableContentBoard
          items={faqs}
          view={view}
          reordering={reordering}
          onEdit={(f) => openFaq(f, "edit")}
          onReorder={(ids) =>
            persistReorder("faqs", ids, (orderedIds) => {
              const map = new Map(faqs.map((f) => [f.id, f]));
              setFaqs(
                orderedIds
                  .map((id, i) => {
                    const f = map.get(id);
                    return f ? { ...f, sort_order: i + 1 } : null;
                  })
                  .filter(Boolean) as FaqItem[],
              );
            })
          }
          renderList={(f) => (
            <button type="button" onClick={() => openFaq(f, "view")} className="w-full text-left">
              <p className="font-bold text-sm">{f.question}</p>
            </button>
          )}
          renderGrid={(f) => (
            <button type="button" onClick={() => openFaq(f, "view")} className="w-full text-left">
              <p className="font-bold text-sm">{f.question}</p>
              <p className="text-sm text-zinc-500 mt-2 line-clamp-3">{f.answer}</p>
            </button>
          )}
        />
      ) : null}

      {!loading && tab === "about" ? (
        <SortableContentBoard
          items={about}
          view={view}
          reordering={reordering}
          onEdit={(a) => openAbout(a, "edit")}
          onReorder={(ids) =>
            persistReorder("about", ids, (orderedIds) => {
              const map = new Map(about.map((a) => [a.id, a]));
              setAbout(
                orderedIds
                  .map((id, i) => {
                    const a = map.get(id);
                    return a ? { ...a, sort_order: i + 1 } : null;
                  })
                  .filter(Boolean) as AboutAccordionItem[],
              );
            })
          }
          renderList={(a) => (
            <button type="button" onClick={() => openAbout(a, "view")} className="w-full text-left">
              <p className="font-bold">{a.title}</p>
              <p className="text-sm text-zinc-500 mt-1 line-clamp-2">{a.body}</p>
            </button>
          )}
          renderGrid={(a) => (
            <button type="button" onClick={() => openAbout(a, "view")} className="w-full text-left">
              <p className="font-bold">{a.title}</p>
              <p className="text-sm text-zinc-500 mt-2 line-clamp-4">{a.body}</p>
            </button>
          )}
        />
      ) : null}

      {!loading && tab === "site" && site ? (
        <button
          type="button"
          onClick={() => openSite(site, "view")}
          className="w-full text-left border border-zinc-900 rounded-xl p-4 hover:border-zinc-700"
        >
          <p className="font-bold">{site.name}</p>
          <p className="text-sm text-zinc-500 mt-1">
            {site.email} · {site.phone}
          </p>
          <p className="text-sm text-zinc-600 mt-1">{site.address}</p>
        </button>
      ) : null}
    </div>
  );
}

export default function AdminContentPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("programs");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (profile && profile.role !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  if (profile?.role !== "admin") return null;

  return (
    <ContentModalsProvider onChanged={() => setRefreshKey((k) => k + 1)}>
      <ContentAdminBody tab={tab} setTab={setTab} refreshKey={refreshKey} />
    </ContentModalsProvider>
  );
}
