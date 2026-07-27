"use client";

import { useMemo, useState } from "react";
import type { CommunityMemberKind, GalleryItem } from "@/lib/types";
import { MEMBER_KINDS } from "@/lib/types";
import { GalleryGrid } from "@/components/GalleryGrid";
import { MemberKindFilter } from "@/components/MemberKindFilter";

export function FilteredGallery({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<CommunityMemberKind | null>(null);

  const available = useMemo(
    () => MEMBER_KINDS.filter((kind) => items.some((i) => i.member_kind === kind)),
    [items],
  );

  const filtered = filter ? items.filter((i) => i.member_kind === filter) : items;

  return (
    <div>
      <MemberKindFilter
        available={available}
        filter={filter}
        onChange={setFilter}
        label="Filter gallery by member type"
      />

      {filtered.length === 0 ? (
        <p className="text-center text-zinc-500">No photographs for this filter.</p>
      ) : (
        <GalleryGrid items={filtered} />
      )}
    </div>
  );
}
