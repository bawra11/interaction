"use client";

import { useState } from "react";
import Link from "next/link";
import type { DistinctionApplication, DistinctionType } from "@/lib/types";
import { IMAGES } from "@/lib/content";
import { Photo } from "@/components/Photo";
import { GalleryLightbox } from "@/components/GalleryLightbox";

const CERTIFICATE_SRC = IMAGES.award;
const ALL_FILTER = "all";

function typeLabel(dtype: { id: string; slug: string; name: string }) {
  if (dtype.id === "dt-ivaf-artist" || dtype.slug === "ivaf-artist") return "Members";
  return dtype.name.replace(/\s*Distinction$/i, "").trim();
}

export function DistinguishedGrid({
  applications,
  distinctionTypes,
}: {
  applications: DistinctionApplication[];
  distinctionTypes: DistinctionType[];
}) {
  const [filter, setFilter] = useState<string>(ALL_FILTER);
  const [lightbox, setLightbox] = useState<{ urls: string[]; index: number; name: string } | null>(
    null
  );

  const availableTypes = distinctionTypes.filter((d) =>
    applications.some((a) => a.distinction_type_id === d.id)
  );

  const filtered =
    filter === ALL_FILTER
      ? applications
      : applications.filter((a) => a.distinction_type_id === filter);

  const openGallery = (urls: string[], index: number, name: string) => {
    if (!urls.length) return;
    setLightbox({ urls, index, name });
  };

  return (
    <>
      {availableTypes.length > 1 && (
        <div
          className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 max-w-7xl mx-auto mb-10"
          role="tablist"
          aria-label="Filter by distinction type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === ALL_FILTER}
            onClick={() => setFilter(ALL_FILTER)}
            className={`text-xs uppercase tracking-[0.2em] pb-1 border-b transition-colors ${
              filter === ALL_FILTER
                ? "text-white border-white"
                : "text-zinc-500 border-transparent hover:text-zinc-300"
            }`}
          >
            All
          </button>
          {availableTypes.map((dtype) => (
            <button
              key={dtype.id}
              type="button"
              role="tab"
              aria-selected={filter === dtype.id}
              onClick={() => setFilter(dtype.id)}
              className={`text-xs uppercase tracking-[0.2em] pb-1 border-b transition-colors ${
                filter === dtype.id
                  ? "text-white border-white"
                  : "text-zinc-500 border-transparent hover:text-zinc-300"
              }`}
            >
              {typeLabel(dtype)}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-center text-zinc-500 px-6">No members for this distinction yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-6 max-w-7xl mx-auto">
          {filtered.map((app) => {
            const dtype = distinctionTypes.find((d) => d.id === app.distinction_type_id);
            const certificate = app.certificate_file_url || CERTIFICATE_SRC;
            const galleryPhotos = app.image_urls.filter(
              (url) => url !== certificate && url !== CERTIFICATE_SRC
            );
            return (
              <article key={app.id} className="min-w-0">
                <Link
                  href={`/distinguished/${app.id}`}
                  className="relative w-full rounded-2xl overflow-hidden group text-left bg-zinc-900 flex flex-col"
                >
                  <div className="flex items-center justify-center px-6 pt-8 pb-4 md:px-8 md:pt-10 md:pb-6">
                    <Photo
                      src={certificate}
                      alt={`${app.full_name} certificate`}
                      natural
                      fit="contain"
                      className="max-h-36 md:max-h-44 w-auto max-w-[55%] md:max-w-[50%] transition-transform duration-700 group-hover:scale-[1.03] drop-shadow-lg"
                    />
                  </div>
                  <div className="px-6 pb-6 md:px-8 md:pb-8 border-t border-zinc-800/80 pt-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-400 mb-2">
                      {dtype?.name ?? "Distinction"}
                    </p>
                    <h3 className="text-2xl md:text-3xl font-bold text-white">{app.full_name}</h3>
                    {app.bio && (
                      <p className="text-zinc-400 text-sm mt-2 line-clamp-2">{app.bio}</p>
                    )}
                    <p className="text-zinc-500 text-xs mt-3">
                      {galleryPhotos.length} photographs · tap to view profile
                    </p>
                  </div>
                </Link>
                {galleryPhotos.length > 0 && (
                  <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar items-end">
                    {galleryPhotos.map((url, i) => (
                      <button
                        key={url}
                        type="button"
                        className="relative h-20 rounded-lg overflow-hidden shrink-0 bg-zinc-900 flex items-center justify-center"
                        onClick={() => openGallery(galleryPhotos, i, app.full_name)}
                      >
                        <Photo src={url} alt="" natural className="h-20 w-auto" />
                      </button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {lightbox && (
        <GalleryLightbox
          title={lightbox.name}
          items={lightbox.urls.map((src) => ({ src, alt: lightbox.name }))}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onIndexChange={(i) => setLightbox((lb) => (lb ? { ...lb, index: i } : lb))}
        />
      )}
    </>
  );
}
