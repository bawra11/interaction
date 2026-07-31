"use client";

import { useState } from "react";
import Link from "next/link";
import { MediaUploader } from "@/components/MediaUploader";
import { Photo } from "@/components/Photo";
import { useAuth } from "@/components/AuthProvider";
import { useCatalog } from "@/components/CatalogProvider";

type Props = {
  memberId: string;
  username: string;
  initialUrls?: string[];
};

export function PortfolioUploadSection({ memberId, username, initialUrls = [] }: Props) {
  const { user, profile } = useAuth();
  const { invalidate } = useCatalog();
  const [urls, setUrls] = useState(initialUrls);

  return (
    <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-950/50 p-5">
      <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Upload portfolio</p>
      <p className="text-sm text-zinc-300 mb-3">
        Images go to <span className="font-medium text-white">members/{username}/</span> (max 2 MB,
        images only, no video). Defaults to Profile + Gallery; admins can change placements.
      </p>
      {user ? (
        <MediaUploader
          scope="members"
          memberId={profile?.role === "admin" ? memberId : undefined}
          onUploaded={async (result) => {
            setUrls((prev) => [result.publicUrl, ...prev]);
            await invalidate();
          }}
        />
      ) : (
        <p className="text-sm text-zinc-500">
          <Link href="/auth/claim" className="underline text-white">
            Sign in
          </Link>{" "}
          to upload images, or use Profile after verifying your invite.
        </p>
      )}
      {urls.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {urls.map((url) => (
            <div
              key={url}
              className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-900 locked-overlay"
            >
              <Photo src={url} alt="" fit="cover" className="h-full w-full" />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
