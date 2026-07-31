"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { MediaUploader } from "@/components/MediaUploader";
import { Photo } from "@/components/Photo";
import { SubmissionStatusPanel } from "@/components/SubmissionStatusPanel";
import { UsernameEditor } from "@/components/UsernameEditor";
import type { GalleryItem } from "@/lib/types";

export function DashboardProfilePanel() {
  const { profile } = useAuth();
  const { invalidate } = useCatalog();
  const [username, setUsername] = useState<string | null>(null);
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [folderPath, setFolderPath] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadMedia() {
    const res = await fetch("/api/members/me/media");
    if (!res.ok) {
      setUsername(null);
      setFolderPath(null);
      setPhotos([]);
      return;
    }
    const data = await res.json();
    setUsername(data.folder?.username ?? null);
    setFolderPath(data.folder?.path ?? null);
    setPhotos((data.photos ?? []) as GalleryItem[]);
  }

  useEffect(() => {
    setLoading(true);
    loadMedia().finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-zinc-500">Loading profile…</p>;
  }

  return (
    <div className="space-y-10">
      {username ? (
        <>
          <article className="relative group border border-zinc-800 rounded-2xl p-5 bg-zinc-950/40 hover:border-zinc-700 transition-colors">
            <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Public profile</p>
            <p className="text-lg font-bold text-white mb-1">{profile?.full_name}</p>
            <p className="text-sm text-zinc-400 mb-4">ivaf.in/members/{username}</p>
            <UsernameEditor username={username} />
            <Link
              href={`/members/${username}`}
              className="tap-area mt-6 inline-flex items-center text-sm font-bold uppercase tracking-widest text-white group-hover:underline"
            >
              Open /members/{username} <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </article>

          <div className="border border-zinc-800 rounded-2xl p-5 bg-zinc-950/40">
            <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Portfolio images</p>
            <p className="text-sm text-zinc-300 mb-3">
              Upload JPEG/PNG/WebP/GIF images (max 2 MB each, no video)
              {folderPath ? (
                <>
                  {" "}
                  to <span className="font-medium text-white">{folderPath}</span>
                </>
              ) : null}
              . Drafts appear for admin review until published.
            </p>
            <MediaUploader
              scope="members"
              onUploaded={async () => {
                await loadMedia();
                await invalidate();
              }}
            />
            {photos.length > 0 ? (
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative aspect-square overflow-hidden rounded-lg bg-zinc-900"
                  >
                    <Photo
                      src={photo.image_url}
                      alt={photo.title}
                      fit="cover"
                      className="h-full w-full"
                    />
                    <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-zinc-300">
                      {photo.published ? "Live" : "Draft"}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <p className="text-zinc-500">
          Your public member page appears after you apply for a distinction or register for a
          programme.
        </p>
      )}

      <SubmissionStatusPanel />
    </div>
  );
}
