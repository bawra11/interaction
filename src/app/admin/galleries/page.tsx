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
import { Photo } from "@/components/Photo";
import {
  PhotoPlacementsControl,
  persistGalleryItem,
  placementStatusLabel,
} from "@/components/PhotoPlacementsControl";
import type { GalleryItem, PhotoPlacement } from "@/lib/types";
import { withSyncedPublished } from "@/lib/types";

function GalleriesAdminBody({ refreshKey }: { refreshKey: number }) {
  const { profile } = useAuth();
  const router = useRouter();
  const { openBtsGalleryItem } = useContentModals();
  const [loading, setLoading] = useState(true);
  const [reordering, setReordering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ContentViewMode>("grid");
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [placementSavingId, setPlacementSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (profile && profile.role !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/content?collection=gallery");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load");
      const bts = ((json.data ?? []) as GalleryItem[])
        .filter((item) => item.section === "behind_the_scenes")
        .sort((a, b) => a.sort_order - b.sort_order);
      setItems(bts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile?.role === "admin") void load();
  }, [profile, load, refreshKey]);

  async function persistReorder(orderedIds: string[]) {
    setReordering(true);
    setError(null);
    const map = new Map(items.map((item) => [item.id, item]));
    setItems(
      orderedIds
        .map((id, i) => {
          const item = map.get(id);
          return item ? { ...item, sort_order: i + 1 } : null;
        })
        .filter(Boolean) as GalleryItem[],
    );
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reorder", collection: "gallery", orderedIds }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Reorder failed");
      const bts = ((json.data ?? []) as GalleryItem[])
        .filter((item) => item.section === "behind_the_scenes")
        .sort((a, b) => a.sort_order - b.sort_order);
      setItems(bts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reorder failed");
      await load();
    } finally {
      setReordering(false);
    }
  }

  async function savePhotoPlacements(photo: GalleryItem, placements: PhotoPlacement[]) {
    setPlacementSavingId(photo.id);
    setError(null);
    const previous = items;
    const synced = withSyncedPublished({ ...photo, placements });
    setItems((current) => current.map((item) => (item.id === photo.id ? { ...item, ...synced } : item)));
    try {
      const saved = await persistGalleryItem({ ...photo, ...synced });
      setItems((current) => current.map((item) => (item.id === photo.id ? { ...item, ...saved } : item)));
    } catch (err) {
      setItems(previous);
      setError(err instanceof Error ? err.message : "Could not update placements");
    } finally {
      setPlacementSavingId(null);
    }
  }

  if (profile?.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold uppercase">Behind The Scenes</h2>
          <p className="text-zinc-500 mt-2 max-w-2xl">
            Behind the Scenes photos. Use placement chips on each frame to show them on the public
            BTS page and/or home hero. Member-owned photos are managed under Members.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ViewModeToggle view={view} onChange={setView} />
          <button
            type="button"
            onClick={() => openBtsGalleryItem(undefined, "edit")}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
          >
            <Plus className="w-3.5 h-3.5" /> Add BTS photo
          </button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {loading ? <p className="text-zinc-500 text-sm">Loading…</p> : null}

      {!loading ? (
        items.length === 0 ? (
          <div className="border border-zinc-900 rounded-xl p-6 text-zinc-500">
            No Behind the Scenes photos yet.
          </div>
        ) : (
          <SortableContentBoard
            items={items}
            view={view}
            reordering={reordering}
            onEdit={(item) => openBtsGalleryItem(item, "edit")}
            onReorder={persistReorder}
            renderList={(item) => (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => openBtsGalleryItem(item, "view")}
                  className="w-full text-left"
                >
                  <p className="font-bold">{item.title || "Untitled"}</p>
                  <p className="text-xs uppercase tracking-widest text-zinc-500 mt-1">
                    {item.author || "IVAF Team"} · {placementStatusLabel(item)}
                  </p>
                </button>
                <PhotoPlacementsControl
                  compact
                  section={item.section}
                  placements={item.placements ?? []}
                  disabled={placementSavingId === item.id || reordering}
                  onChange={(placements) => void savePhotoPlacements(item, placements)}
                />
              </div>
            )}
            renderGrid={(item) => (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => openBtsGalleryItem(item, "view")}
                  className="w-full text-left space-y-2"
                >
                  <div className="aspect-[4/3] rounded-lg bg-zinc-950 overflow-hidden">
                    <Photo src={item.image_url} alt="" fit="cover" className="h-full w-full" />
                  </div>
                  <p className="font-bold text-sm">{item.title || "Untitled"}</p>
                  <p className="text-[10px] uppercase tracking-widest text-zinc-500">
                    {placementStatusLabel(item)}
                  </p>
                </button>
                <PhotoPlacementsControl
                  compact
                  section={item.section}
                  placements={item.placements ?? []}
                  disabled={placementSavingId === item.id || reordering}
                  onChange={(placements) => void savePhotoPlacements(item, placements)}
                />
              </div>
            )}
          />
        )
      ) : null}
    </div>
  );
}

export default function AdminGalleriesPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <ContentModalsProvider onChanged={() => setRefreshKey((k) => k + 1)}>
      <GalleriesAdminBody refreshKey={refreshKey} />
    </ContentModalsProvider>
  );
}
