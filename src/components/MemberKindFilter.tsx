"use client";

import { X } from "lucide-react";
import type { CommunityMemberKind } from "@/lib/types";
import { MEMBER_KIND_LABELS, MEMBER_KINDS } from "@/lib/types";

export function MemberKindFilter({
  available = MEMBER_KINDS,
  filter,
  onChange,
  label = "Filter by member type",
}: {
  available?: CommunityMemberKind[];
  filter: CommunityMemberKind | null;
  onChange: (kind: CommunityMemberKind | null) => void;
  label?: string;
}) {
  if (available.length === 0) return null;

  return (
    <div
      className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-10"
      role="tablist"
      aria-label={label}
    >
      {available.map((kind) => {
        const active = filter === kind;
        return (
          <div key={kind} className="inline-flex items-center gap-1.5">
            <button
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(kind)}
              className={`text-xs uppercase tracking-[0.2em] pb-1 border-b transition-colors ${
                active
                  ? "text-white border-white"
                  : "text-zinc-500 border-transparent hover:text-zinc-300"
              }`}
            >
              {MEMBER_KIND_LABELS[kind]}
            </button>
            {active && (
              <button
                type="button"
                onClick={() => onChange(null)}
                className="text-zinc-400 hover:text-white pb-1"
                aria-label={`Clear ${MEMBER_KIND_LABELS[kind]} filter`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
