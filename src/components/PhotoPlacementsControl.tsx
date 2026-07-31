"use client";

import {
  PHOTO_PLACEMENT_LABELS,
  placementsForSection,
  sanitizePlacementsForSection,
  withSyncedPublished,
  type GalleryItem,
  type GallerySection,
  type PhotoPlacement,
} from "@/lib/types";

export function placementStatusLabel(item: Pick<GalleryItem, "placements">): string {
  const placements = item.placements ?? [];
  if (placements.length === 0) return "Draft";
  return placements.map((p) => PHOTO_PLACEMENT_LABELS[p]).join(" · ");
}

export async function persistGalleryItem(item: GalleryItem): Promise<GalleryItem> {
  const synced = withSyncedPublished({
    ...item,
    placements: sanitizePlacementsForSection(item.section, item.placements),
  });
  const res = await fetch("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection: "gallery", item: synced }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not update placements");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ivaf:catalog-invalidate"));
  }
  return (data.data as GalleryItem) ?? synced;
}

export function PhotoPlacementsControl({
  section,
  placements,
  onChange,
  disabled,
  compact,
}: {
  section: GallerySection;
  placements: PhotoPlacement[];
  onChange: (next: PhotoPlacement[]) => void;
  disabled?: boolean;
  /** Smaller chips for photo frames */
  compact?: boolean;
}) {
  const options = placementsForSection(section);
  const selected = new Set(placements);

  function toggle(placement: PhotoPlacement) {
    if (disabled) return;
    const next = selected.has(placement)
      ? placements.filter((p) => p !== placement)
      : [...placements, placement];
    onChange(sanitizePlacementsForSection(section, next));
  }

  return (
    <div
      className={`flex flex-wrap gap-1.5 ${compact ? "" : "gap-2"}`}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {options.map((placement) => {
        const active = selected.has(placement);
        return (
          <button
            key={placement}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => toggle(placement)}
            className={`rounded-md border uppercase tracking-widest transition-colors disabled:opacity-50 ${
              compact ? "px-2 py-1 text-[10px]" : "px-3 py-1.5 text-xs"
            } ${
              active
                ? "border-zinc-300 bg-zinc-100 text-black"
                : "border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
            }`}
          >
            {PHOTO_PLACEMENT_LABELS[placement]}
          </button>
        );
      })}
    </div>
  );
}
