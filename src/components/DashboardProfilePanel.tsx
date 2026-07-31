"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { ContentModalsProvider, useContentModals } from "@/components/ContentModalsProvider";
import { DistinctionBadgeIcon } from "@/components/DistinctionTags";
import { PendingButton } from "@/components/PendingButton";
import { Photo } from "@/components/Photo";
import {
  PhotoPlacementsControl,
  placementStatusLabel,
} from "@/components/PhotoPlacementsControl";
import { SubmissionStatusPanel } from "@/components/SubmissionStatusPanel";
import { TestimonialVisibilityList } from "@/components/TestimonialVisibilityList";
import { UsernameEditor } from "@/components/UsernameEditor";
import {
  CANONICAL_DISTINCTION_LABELS,
  MEMBER_KIND_LABELS,
  USER_ROLE_LABELS,
  withSyncedPublished,
  type CanonicalDistinctionId,
  type CommunityMember,
  type GalleryItem,
  type MemberTestimonial,
  type PhotoPlacement,
} from "@/lib/types";

async function persistOwnerPhoto(item: GalleryItem): Promise<GalleryItem> {
  const synced = withSyncedPublished(item);
  const res = await fetch("/api/members/me/photos", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...item, ...synced }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not update photo");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ivaf:catalog-invalidate"));
  }
  return (data.data as GalleryItem) ?? { ...item, ...synced };
}

function OwnMemberCard({ refreshKey }: { refreshKey: number }) {
  const { profile, refreshLinkedMember } = useAuth();
  const { invalidate } = useCatalog();
  const { openMember, openMemberPhoto } = useContentModals();
  const [member, setMember] = useState<CommunityMember | null>(null);
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [placementSavingId, setPlacementSavingId] = useState<string | null>(null);
  const [coverSaving, setCoverSaving] = useState(false);
  const [testimonialSavingId, setTestimonialSavingId] = useState<string | null>(null);
  const [memberNames, setMemberNames] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const res = await fetch("/api/members/me");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not load profile");
    setMember((data.member as CommunityMember | null) ?? null);
    setPhotos((data.photos as GalleryItem[]) ?? []);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    load()
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [load, refreshKey]);

  useEffect(() => {
    fetch("/api/catalog")
      .then((res) => res.json())
      .then((data) => {
        const names: Record<string, string> = {};
        for (const m of (data.members ?? []) as CommunityMember[]) {
          names[m.id] = m.full_name;
        }
        setMemberNames(names);
      })
      .catch(() => undefined);
  }, [refreshKey]);

  async function toggleTestimonialVisibility(testimonial: MemberTestimonial, visible: boolean) {
    if (!member) return;
    setTestimonialSavingId(testimonial.id);
    setError(null);
    const previous = member.testimonials ?? [];
    setMember({
      ...member,
      testimonials: previous.map((t) =>
        t.id === testimonial.id ? { ...t, visible } : t,
      ),
    });
    try {
      const res = await fetch("/api/members/testimonials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testimonial_id: testimonial.id, visible }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update testimonial");
      await invalidate();
    } catch (err) {
      setMember({ ...member, testimonials: previous });
      setError(err instanceof Error ? err.message : "Could not update testimonial");
    } finally {
      setTestimonialSavingId(null);
    }
  }

  async function savePhotoPlacements(photo: GalleryItem, placements: PhotoPlacement[]) {
    setPlacementSavingId(photo.id);
    setError(null);
    const previous = photos;
    const synced = withSyncedPublished({ ...photo, placements });
    setPhotos((current) => current.map((item) => (item.id === photo.id ? { ...item, ...synced } : item)));
    try {
      const saved = await persistOwnerPhoto({ ...photo, ...synced });
      setPhotos((current) => current.map((item) => (item.id === photo.id ? { ...item, ...saved } : item)));
      await invalidate();
    } catch (err) {
      setPhotos(previous);
      setError(err instanceof Error ? err.message : "Could not update placements");
    } finally {
      setPlacementSavingId(null);
    }
  }

  async function setCoverPhoto(imageUrl: string) {
    if (!member) return;
    const nextUrl = imageUrl || undefined;
    if ((member.avatar_url || undefined) === nextUrl) return;

    setCoverSaving(true);
    setError(null);
    const previous = member.avatar_url;
    setMember({ ...member, avatar_url: nextUrl });
    try {
      const res = await fetch("/api/members/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar_url: imageUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update cover photo");
      if (data.member?.avatar_url !== undefined) {
        setMember((current) =>
          current
            ? { ...current, avatar_url: data.member.avatar_url || undefined }
            : current,
        );
      }
      await invalidate();
    } catch (err) {
      setMember((current) => (current ? { ...current, avatar_url: previous } : current));
      setError(err instanceof Error ? err.message : "Could not update cover photo");
    } finally {
      setCoverSaving(false);
    }
  }

  if (loading) {
    return <p className="text-zinc-500">Loading profile…</p>;
  }

  if (!member) {
    return (
      <div className="border border-zinc-900 rounded-xl p-5 space-y-4">
        <p className="font-bold">{profile?.full_name || "Your profile"}</p>
        <p className="text-sm text-zinc-400">
          Choose a username to create your member profile. You do not need to apply for a distinction
          or register for a programme first.
        </p>
        <UsernameEditor
          username={null}
          onSaved={async () => {
            await refreshLinkedMember();
            await load();
            await invalidate();
          }}
        />
      </div>
    );
  }

  const awardIds = member.distinction_type_ids ?? [];
  const coverUrl = member.avatar_url;

  return (
    <div className="border border-zinc-900 rounded-xl p-5 space-y-4">
      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-bold truncate">{member.full_name || "Unnamed"}</p>
          {profile?.email ? <p className="text-sm text-zinc-500 truncate">{profile.email}</p> : null}
          <div className="mt-2">
            <UsernameEditor
              username={member.username}
              onSaved={async () => {
                await load();
                await invalidate();
              }}
            />
          </div>
          {member.bio ? <p className="text-sm text-zinc-500 mt-2 line-clamp-2">{member.bio}</p> : null}
          {member.location ? (
            <p className="text-xs uppercase tracking-widest text-zinc-600 mt-2">{member.location}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PendingButton
            type="button"
            onClick={() =>
              openMember(member, "edit", { awardsLocked: true, ownerAudience: true })
            }
            title="Edit details"
            aria-label="Edit details"
            className="border border-zinc-700 rounded-md p-2 text-zinc-300 hover:border-white hover:text-white"
          >
            <Pencil className="w-4 h-4" />
          </PendingButton>
          <span className="border border-zinc-800 rounded-md px-3 py-2 text-xs uppercase tracking-widest text-zinc-400">
            {member.active ? "Active" : "Inactive"}
          </span>
          <span className="border border-zinc-800 rounded-md px-3 py-2 text-xs uppercase tracking-widest text-zinc-400">
            {MEMBER_KIND_LABELS[member.kind]}
            {profile?.role ? ` · ${USER_ROLE_LABELS[profile.role]}` : ""}
          </span>
          {member.active ? (
            <Link
              href={`/members/${member.username}`}
              className="border border-zinc-700 rounded-md px-3 py-2 text-xs uppercase tracking-widest text-zinc-300 hover:border-white hover:text-white"
            >
              Open public page
            </Link>
          ) : (
            <span className="text-xs text-zinc-600 max-w-[14rem]">
              Public page appears after an admin activates your membership.
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          Awards · managed from Applications
        </p>
        {awardIds.length === 0 ? (
          <p className="text-sm text-zinc-600">No awarded distinctions yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {awardIds.map((rawId) => {
              const awardId = rawId as CanonicalDistinctionId;
              return (
                <div
                  key={awardId}
                  title={CANONICAL_DISTINCTION_LABELS[awardId] ?? rawId}
                  className="rounded-md border border-white bg-zinc-100 p-1"
                >
                  <DistinctionBadgeIcon tagOrId={awardId} className="h-9 w-9" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-zinc-900 pt-4">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          Testimonials · tap to show or hide on portfolio
        </p>
        <TestimonialVisibilityList
          testimonials={member.testimonials ?? []}
          memberNames={memberNames}
          savingId={testimonialSavingId}
          disabled={Boolean(testimonialSavingId)}
          onToggle={(t, visible) => void toggleTestimonialVisibility(t, visible)}
        />
      </div>

      <div className="space-y-3 border-t border-zinc-900 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-widest text-zinc-500">
            Photos · {photos.length} · placements control public surfaces
          </p>
          <button
            type="button"
            onClick={() => openMemberPhoto(member, undefined, "edit", { ownerAudience: true })}
            className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-zinc-300 hover:text-white"
          >
            <Plus className="w-3.5 h-3.5" /> Add photo
          </button>
        </div>
        {coverUrl ? (
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-14 w-14 overflow-hidden rounded-md border border-zinc-700 bg-zinc-950">
              <Photo src={coverUrl} alt="" fit="cover" className="h-full w-full" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">Directory cover</p>
              <PendingButton
                type="button"
                pending={coverSaving}
                disabled={coverSaving}
                onClick={() => void setCoverPhoto("")}
                className="mt-1 text-xs uppercase tracking-widest text-zinc-400 hover:text-white"
              >
                Clear cover
              </PendingButton>
            </div>
          </div>
        ) : null}
        {photos.length === 0 ? (
          <p className="text-sm text-zinc-600">
            No photos yet. Upload photos here to choose a directory cover. Photos cannot be deleted
            after upload.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {photos.map((photo) => {
              const isCover = coverUrl === photo.image_url;
              return (
                <div key={photo.id} className="space-y-2">
                  <button
                    type="button"
                    onClick={() => openMemberPhoto(member, photo, "edit", { ownerAudience: true })}
                    className="w-full text-left space-y-1 group"
                  >
                    <div
                      className={`relative aspect-[4/3] rounded-lg bg-zinc-950 overflow-hidden border group-hover:border-zinc-600 ${
                        isCover ? "border-zinc-200 ring-1 ring-zinc-200" : "border-zinc-900"
                      }`}
                    >
                      <Photo
                        src={photo.image_url}
                        alt={photo.caption || photo.title}
                        fit="cover"
                        className="h-full w-full"
                      />
                      {isCover ? (
                        <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-white">
                          Cover
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs font-medium truncate">
                      {photo.caption || photo.title || "Untitled"}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-zinc-500">
                      {placementStatusLabel(photo)}
                    </p>
                  </button>
                  <PendingButton
                    type="button"
                    pending={coverSaving}
                    disabled={coverSaving || isCover}
                    onClick={() => void setCoverPhoto(photo.image_url)}
                    className={`w-full text-[10px] uppercase tracking-widest border rounded-md px-2 py-1.5 transition-colors ${
                      isCover
                        ? "border-zinc-600 text-zinc-300"
                        : "border-zinc-800 text-zinc-500 hover:border-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {isCover ? "Cover photo" : "Set as cover"}
                  </PendingButton>
                  <PhotoPlacementsControl
                    compact
                    section={photo.section}
                    placements={photo.placements ?? []}
                    disabled={placementSavingId === photo.id}
                    onChange={(placements) => void savePhotoPlacements(photo, placements)}
                  />
                </div>
              );
            })}
          </div>
        )}
        <p className="text-[10px] text-zinc-600">
          Uploaded photos cannot be deleted. Contact an IVAF admin if a photo must be removed.
        </p>
      </div>
    </div>
  );
}

function DashboardProfileBody({ refreshKey }: { refreshKey: number }) {
  return (
    <div className="space-y-10">
      <OwnMemberCard refreshKey={refreshKey} />
      <SubmissionStatusPanel />
    </div>
  );
}

export function DashboardProfilePanel() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <ContentModalsProvider onChanged={() => setRefreshKey((k) => k + 1)}>
      <DashboardProfileBody refreshKey={refreshKey} />
    </ContentModalsProvider>
  );
}
