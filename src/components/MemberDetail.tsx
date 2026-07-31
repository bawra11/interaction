import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { CommunityMember, GalleryItem } from "@/lib/types";
import { MEMBER_KIND_LABELS } from "@/lib/types";
import { GalleryGrid } from "@/components/GalleryGrid";
import { DistinctionTags } from "@/components/DistinctionTags";
import { UsernameEditor } from "@/components/UsernameEditor";

export function MemberDetail({
  member,
  photos,
  memberNames = {},
  canEditUsername = false,
}: {
  member: CommunityMember;
  photos: GalleryItem[];
  memberNames?: Record<string, string>;
  canEditUsername?: boolean;
}) {
  const testimonials = member.testimonials ?? [];
  const tags = member.distinctions ?? [];

  return (
    <section className="pb-20 bg-black">
      <div className="container mx-auto px-6">
        <Link
          href="/members"
          className="inline-flex items-center text-xs uppercase tracking-widest text-zinc-500 hover:text-white mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-2" /> All members
        </Link>

        <div className="max-w-3xl mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3">
            {MEMBER_KIND_LABELS[member.kind]}
            {member.location ? ` · ${member.location}` : ""}
          </p>
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-wide text-white leading-tight">
            {member.full_name}
          </h1>
          {canEditUsername ? (
            <UsernameEditor username={member.username} />
          ) : (
            <p className="mt-2 text-sm text-zinc-500">@{member.username}</p>
          )}
          <DistinctionTags tags={tags} className="mt-5" />
          {member.bio && (
            <p className="text-zinc-400 mt-6 leading-relaxed">{member.bio}</p>
          )}
          {photos.length > 0 && (
            <p className="text-zinc-600 text-sm mt-4">
              {photos.length} photograph{photos.length === 1 ? "" : "s"} · tap to view fullscreen
            </p>
          )}
        </div>

        {testimonials.length > 0 ? (
          <div className="max-w-3xl mb-16 space-y-6">
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">From members</p>
            {testimonials.map((t) => (
              <blockquote key={t.id} className="border-l border-zinc-700 pl-5">
                <p className="text-zinc-300 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <cite className="block text-xs uppercase tracking-widest text-zinc-500 mt-3 not-italic">
                  {memberNames[t.from_member_id] ?? "Member"}
                </cite>
              </blockquote>
            ))}
          </div>
        ) : null}

        {photos.length === 0 ? (
          <p className="text-zinc-600">No photographs available.</p>
        ) : (
          <GalleryGrid
            items={photos.map((photo) => ({
              id: photo.id,
              image_url: photo.image_url,
              title: photo.caption || photo.title,
              author: member.full_name,
            }))}
            lightboxTitle={member.full_name}
            showOverlay={false}
          />
        )}
      </div>
    </section>
  );
}
