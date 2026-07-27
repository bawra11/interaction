import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { DistinctionApplication } from "@/lib/types";
import { IMAGES } from "@/lib/content";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { GalleryGrid } from "@/components/GalleryGrid";

export function DistinguishedMemberDetail({ application }: { application: DistinctionApplication }) {
  const dtype = DISTINCTION_TYPES.find((d) => d.id === application.distinction_type_id);
  const certificate =
    application.certificate_file_url || dtype?.certificate_url || IMAGES.award;
  const images = (application.image_urls ?? []).filter(
    (url) => url !== certificate && url !== dtype?.certificate_url && url !== IMAGES.award,
  );

  return (
    <section className="pb-20 bg-black">
      <div className="container mx-auto px-6">
        <Link
          href="/distinguished"
          className="inline-flex items-center text-xs uppercase tracking-widest text-zinc-500 hover:text-white mb-10"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-2" /> All distinguished members
        </Link>

        <div className="max-w-3xl mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3">
            {dtype?.name ?? "Distinction"}
            {dtype?.badge_url ? " · Certified" : ""}
          </p>
          <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-wide text-white leading-tight">
            {application.full_name}
          </h1>
          {application.bio && (
            <p className="text-zinc-400 mt-6 leading-relaxed">{application.bio}</p>
          )}
          {dtype?.format ? (
            <p className="text-zinc-600 text-sm mt-4 leading-relaxed">{dtype.format}</p>
          ) : null}
          {images.length > 0 && (
            <p className="text-zinc-600 text-sm mt-4">
              {images.length} photograph{images.length === 1 ? "" : "s"} · tap to view fullscreen
            </p>
          )}
        </div>

        {images.length === 0 ? (
          <p className="text-zinc-600">No photographs available.</p>
        ) : (
          <GalleryGrid
            items={images.map((url, i) => ({
              id: `${application.id}-${i}`,
              image_url: url,
              title: application.full_name,
              author: dtype?.name,
            }))}
            lightboxTitle={application.full_name}
            showOverlay={false}
          />
        )}
      </div>
    </section>
  );
}
