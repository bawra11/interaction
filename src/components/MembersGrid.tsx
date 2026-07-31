import Link from "next/link";
import type { CommunityMember, GalleryItem } from "@/lib/types";
import { Photo } from "@/components/Photo";
import { DistinctionTags } from "@/components/DistinctionTags";

export function MembersGrid({
  members,
  photosByMemberId = {},
}: {
  members: CommunityMember[];
  photosByMemberId?: Record<string, GalleryItem[]>;
}) {
  if (members.length === 0) {
    return <p className="text-center text-zinc-500 px-6">No members yet.</p>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-6 max-w-7xl mx-auto">
      {members.map((member) => {
        const photos = photosByMemberId[member.id] ?? [];
        const cover = member.avatar_url || photos[0]?.image_url;
        const tags = member.distinctions ?? [];
        return (
          <article key={member.id} className="min-w-0 h-full">
            <Link
              href={`/members/${member.username}`}
              className="relative h-full w-full rounded-2xl overflow-hidden group text-left bg-zinc-900 flex flex-col"
            >
              <div className="relative w-full aspect-[4/3] bg-zinc-950 overflow-hidden">
                {cover ? (
                  <Photo
                    src={cover}
                    alt={member.full_name}
                    fit="cover"
                    className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : null}
                {tags.length > 0 ? (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-end justify-end bg-gradient-to-tl from-black/65 via-black/25 to-transparent to-55% pb-1.5 pr-3 pl-10 pt-16">
                    <DistinctionTags
                      tags={tags}
                      className="pointer-events-auto justify-end gap-2 drop-shadow-md"
                      badgeClassName="h-8 w-8"
                      otherClassName="h-8 w-8"
                    />
                  </div>
                ) : null}
              </div>
              <div className="flex flex-1 flex-col px-6 pb-6 pt-5 border-t border-zinc-800/80">
                <h3 className="text-2xl md:text-3xl font-bold text-white">{member.full_name}</h3>
                {member.bio && (
                  <p className="text-zinc-400 text-sm mt-2 line-clamp-2">{member.bio}</p>
                )}
                <p className="text-zinc-500 text-xs mt-auto pt-3">
                  {photos.length} photograph{photos.length === 1 ? "" : "s"} · tap to view profile
                </p>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
