"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import type { CommunityMember, GalleryItem } from "@/lib/types";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { AddMemberTestimonial } from "@/components/AddMemberTestimonial";
import { DistinctionTags } from "@/components/DistinctionTags";
import { Photo } from "@/components/Photo";

function BackLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/members"
      className={`inline-flex items-center gap-2 text-xs uppercase tracking-[0.7px] text-zinc-400 hover:text-white ${className}`}
    >
      <ArrowLeft className="h-4 w-4" /> All members
    </Link>
  );
}

function ProfileGallery({
  photos,
  memberName,
}: {
  photos: GalleryItem[];
  memberName: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  if (photos.length === 0) {
    return <p className="text-zinc-600">No photographs available.</p>;
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:grid-rows-2 md:auto-rows-fr">
        {photos.map((photo, index) => {
          const tall = index === 1 && photos.length >= 2;
          const label = photo.caption || photo.title || "";
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`group relative aspect-[4/3] overflow-hidden rounded-lg bg-zinc-900 text-left md:aspect-auto ${
                tall
                  ? "md:row-span-2 md:min-h-[28rem] lg:min-h-[39rem]"
                  : "md:min-h-[13.75rem]"
              } ${index === 0 && photos.length === 1 ? "md:col-span-3 md:min-h-[20rem]" : ""}`}
            >
              <Photo
                src={photo.image_url}
                alt={label || memberName}
                fit="cover"
                className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.02]"
              />
            </button>
          );
        })}
      </div>

      {activeIndex !== null ? (
        <GalleryLightbox
          title={memberName}
          items={photos.map((photo) => ({
            src: photo.image_url,
            alt: photo.caption || photo.title || "",
            caption: photo.caption || photo.title,
            subcaption: memberName,
          }))}
          index={activeIndex}
          onClose={() => setActiveIndex(null)}
          onIndexChange={setActiveIndex}
        />
      ) : null}
    </>
  );
}

export function MemberDetail({
  member,
  photos,
  memberNames = {},
}: {
  member: CommunityMember;
  photos: GalleryItem[];
  memberNames?: Record<string, string>;
}) {
  const testimonials = member.testimonials ?? [];
  const tags = member.distinctions ?? [];

  return (
    <section className="bg-black pb-16 md:pb-20">
      <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6 lg:px-10">
        <div className="mx-auto max-w-[1008px]">
          <div className="mb-8 flex items-center justify-between gap-4 md:mb-11">
            <BackLink />
            {member.location ? (
              <p className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[1.2px] text-white">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden />
                {member.location}
              </p>
            ) : null}
          </div>

          <div className="mb-6 flex flex-col gap-6 md:mb-8 md:flex-row md:items-start md:justify-between md:gap-8">
            <div className="min-w-0 max-w-xl flex-1">
              <h1 className="text-3xl font-bold uppercase tracking-wide text-white md:text-4xl md:leading-10">
                {member.full_name}
              </h1>
              {member.bio ? (
                <p className="mt-2 text-sm leading-5 text-zinc-400 md:mt-3 md:text-base">
                  {member.bio}
                </p>
              ) : null}
            </div>
            {tags.length > 0 ? (
              <DistinctionTags
                tags={tags}
                className="shrink-0 justify-start md:justify-end"
                badgeClassName="h-[58px] w-[58px]"
                otherClassName="h-[58px] w-[58px]"
              />
            ) : null}
          </div>

          {photos.length > 0 ? (
            <div className="mb-4 flex items-center justify-between gap-4 text-xs uppercase tracking-widest text-zinc-500">
              <p>Tap to view fullscreen</p>
              <p>
                {photos.length} photograph{photos.length === 1 ? "" : "s"}
              </p>
            </div>
          ) : null}
        </div>

        <div className="mb-12 md:mb-16">
          <ProfileGallery photos={photos} memberName={member.full_name} />
        </div>

        <div className="mx-auto max-w-[1008px] space-y-6">
          <AddMemberTestimonial memberId={member.id} memberName={member.full_name} />
          {testimonials.length > 0 ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[1.2px] text-zinc-500">
                From members
              </p>
              <div className="-mx-4 flex gap-6 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
                {testimonials.map((t) => (
                  <blockquote
                    key={t.id}
                    className="flex h-[151px] w-[286px] shrink-0 flex-col justify-between rounded-2xl bg-white/5 p-4"
                  >
                    <p className="text-base italic leading-6 text-zinc-300">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <cite className="block text-xs font-medium uppercase tracking-[0.6px] text-zinc-500 not-italic">
                      {memberNames[t.from_member_id] ?? "Member"}
                    </cite>
                  </blockquote>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
