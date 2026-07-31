"use client";

import { PendingButton } from "@/components/PendingButton";
import type { MemberTestimonial } from "@/lib/types";

export function TestimonialVisibilityList({
  testimonials,
  memberNames,
  savingId,
  disabled,
  onToggle,
}: {
  testimonials: MemberTestimonial[];
  memberNames: Record<string, string>;
  savingId?: string | null;
  disabled?: boolean;
  onToggle: (testimonial: MemberTestimonial, visible: boolean) => void;
}) {
  if (testimonials.length === 0) {
    return (
      <p className="text-sm text-zinc-600">
        No testimonials yet. Other members can leave one from this portfolio page.
        New quotes show by default; hide any you do not want public.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {testimonials.map((t) => {
        const visible = t.visible !== false;
        return (
          <li
            key={t.id}
            className={`rounded-lg border p-3 space-y-2 ${
              visible ? "border-zinc-700" : "border-zinc-900 opacity-70"
            }`}
          >
            <p className="text-sm text-zinc-300 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">
                {memberNames[t.from_member_id] ?? "Member"}
                {visible ? " · shown" : " · hidden"}
              </p>
              <PendingButton
                type="button"
                pending={savingId === t.id}
                disabled={disabled}
                onClick={() => onToggle(t, !visible)}
                className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white"
              >
                {visible ? "Hide on portfolio" : "Show on portfolio"}
              </PendingButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
