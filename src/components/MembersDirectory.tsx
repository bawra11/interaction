"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { CommunityMember, CommunityMemberKind, GalleryItem } from "@/lib/types";
import { MEMBER_KINDS } from "@/lib/types";
import { MemberKindFilter } from "@/components/MemberKindFilter";
import { MembersGrid } from "@/components/MembersGrid";

export function MembersDirectory({
  members,
  photosByMemberId = {},
  initialKind = null,
}: {
  members: CommunityMember[];
  photosByMemberId?: Record<string, GalleryItem[]>;
  initialKind?: CommunityMemberKind | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [filter, setFilter] = useState<CommunityMemberKind | null>(initialKind);

  const available = useMemo(
    () => MEMBER_KINDS.filter((kind) => members.some((m) => m.kind === kind)),
    [members],
  );

  const filtered = filter ? members.filter((m) => m.kind === filter) : members;

  function setKind(kind: CommunityMemberKind | null) {
    setFilter(kind);
    const href = kind ? `${pathname}?kind=${kind}` : pathname;
    router.replace(href, { scroll: false });
  }

  return (
    <div>
      <div className="px-6 max-w-7xl mx-auto">
        <MemberKindFilter
          available={available}
          filter={filter}
          onChange={setKind}
          label="Filter members by type"
        />
      </div>
      <MembersGrid members={filtered} photosByMemberId={photosByMemberId} />
    </div>
  );
}
