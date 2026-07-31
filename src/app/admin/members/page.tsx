"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { ContentModalsProvider, useContentModals } from "@/components/ContentModalsProvider";
import { PendingButton } from "@/components/PendingButton";
import { Photo } from "@/components/Photo";
import {
  CANONICAL_DISTINCTION_LABELS,
  isMemberOwnedSection,
  USER_ROLE_LABELS,
  type CanonicalDistinctionId,
  type CommunityMember,
  type GalleryItem,
  type UserRole,
} from "@/lib/types";

type AdminMember = {
  id: string;
  member_id: string;
  profile_id: string | null;
  email: string | null;
  full_name: string;
  role: UserRole;
  phone: string | null;
  created_at: string;
  username: string | null;
  active: boolean;
  has_account: boolean;
  /** Awards held via Applications (mapping source of truth). */
  distinction_type_ids: string[];
  /** Subset of held awards currently shown on public UI. */
  visible_distinction_type_ids: string[];
  distinctions: string[];
  media_folder: string | null;
};

const STATUS_FILTERS: { role: UserRole | null; label: string }[] = [
  { role: null, label: "All" },
  { role: "member", label: "Member" },
  { role: "distinguished", label: "Distinguished" },
  { role: "admin", label: "Admin" },
];

function MembersAdminBody({ refreshKey }: { refreshKey: number }) {
  const { profile } = useAuth();
  const router = useRouter();
  const { openMember, openMemberPhoto } = useContentModals();
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [membersById, setMembersById] = useState<Record<string, CommunityMember>>({});
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [roleFilter, setRoleFilter] = useState<UserRole | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingUsernameId, setEditingUsernameId] = useState<string | null>(null);
  const [usernameDraft, setUsernameDraft] = useState("");
  const [emailDrafts, setEmailDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (profile && profile.role !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  const loadMembers = useCallback(() => {
    fetch("/api/admin/members")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setMembers((data.members ?? []) as AdminMember[]);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const loadMemberContent = useCallback(() => {
    void Promise.all([
      fetch("/api/admin/content?collection=members").then((r) => r.json()),
      fetch("/api/admin/content?collection=gallery").then((r) => r.json()),
    ])
      .then(([membersRes, galleryRes]) => {
        if (membersRes.error) throw new Error(membersRes.error);
        if (galleryRes.error) throw new Error(galleryRes.error);
        const map: Record<string, CommunityMember> = {};
        for (const member of (membersRes.data ?? []) as CommunityMember[]) {
          map[member.id] = member;
        }
        setMembersById(map);
        setGallery((galleryRes.data ?? []) as GalleryItem[]);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    if (profile?.role === "admin") {
      loadMembers();
      loadMemberContent();
    }
  }, [profile, loadMembers, loadMemberContent, refreshKey]);

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: members.length, member: 0, distinguished: 0, admin: 0 };
    for (const m of members) {
      base[m.role] = (base[m.role] ?? 0) + 1;
    }
    return base;
  }, [members]);

  const photosByMember = useMemo(() => {
    const map: Record<string, GalleryItem[]> = {};
    for (const item of gallery) {
      if (!item.member_id || !isMemberOwnedSection(item.section)) continue;
      const list = map[item.member_id] ?? [];
      list.push(item);
      map[item.member_id] = list;
    }
    for (const id of Object.keys(map)) {
      map[id].sort((a, b) => a.sort_order - b.sort_order);
    }
    return map;
  }, [gallery]);

  const visible = roleFilter ? members.filter((m) => m.role === roleFilter) : members;

  async function updateMember(member: AdminMember, changes: Record<string, unknown>) {
    setSavingId(member.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile_id: member.profile_id,
          member_id: member.member_id,
          ...changes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update member");
      loadMembers();
      loadMemberContent();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update member");
      return false;
    } finally {
      setSavingId(null);
    }
  }

  async function saveUsername(member: AdminMember) {
    if (await updateMember(member, { username: usernameDraft })) {
      setEditingUsernameId(null);
    }
  }

  async function createAccount(member: AdminMember) {
    const email = emailDrafts[member.id]?.trim();
    if (!email) {
      setError("Enter an email address");
      return;
    }
    if (await updateMember(member, { email, role: "member" })) {
      setEmailDrafts((current) => ({ ...current, [member.id]: "" }));
    }
  }

  async function deleteMember(member: AdminMember) {
    const label = member.full_name || member.username || "this member";
    if (
      !window.confirm(
        `Delete ${label}? This permanently removes their profile, photos, awards, applications, and login account. This cannot be undone.`,
      )
    ) {
      return;
    }
    setSavingId(member.id);
    setError(null);
    try {
      const res = await fetch("/api/admin/members", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_id: member.member_id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not delete member");
      loadMembers();
      loadMemberContent();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete member");
    } finally {
      setSavingId(null);
    }
  }

  async function toggleAwardVisibility(member: AdminMember, awardId: CanonicalDistinctionId) {
    const visible = !(member.visible_distinction_type_ids ?? []).includes(awardId);
    await updateMember(member, {
      distinction_visibility: { distinction_type_id: awardId, visible },
    });
  }

  function editMemberDetails(row: AdminMember) {
    const member = membersById[row.member_id];
    if (!member) {
      setError("Member profile not loaded yet");
      return;
    }
    openMember(member, "edit", { awardsLocked: true });
  }

  if (profile?.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase">Members & roles</h2>
        <p className="text-zinc-500 mt-2">
          Source of truth for member profiles and member-owned photos. Hierarchy: member →
          distinguished → admin. Distinguished is derived from awards. Admin is assigned explicitly.
        </p>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-xs uppercase tracking-widest text-zinc-500">
            {roleFilter ? `${USER_ROLE_LABELS[roleFilter]} members` : "All members"}
          </h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by member status">
            {STATUS_FILTERS.map(({ role, label }) => {
              const active = roleFilter === role;
              const count = role ? (counts[role] ?? 0) : counts.all;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRoleFilter(role)}
                  className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border transition-colors ${
                    active
                      ? "bg-white text-black border-white"
                      : "border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-white"
                  }`}
                >
                  {label}
                  <span className="text-zinc-600"> · {count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="border border-zinc-900 rounded-xl p-6 text-zinc-500">No members found.</div>
        ) : (
          visible.map((row) => {
            const member = membersById[row.member_id];
            const photos = photosByMember[row.member_id] ?? [];
            const cardBusy = savingId === row.id;
            return (
              <div key={row.id} className="border border-zinc-900 rounded-xl p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold truncate">{row.full_name || "Unnamed"}</p>
                    {row.has_account ? (
                      <p className="text-sm text-zinc-500 truncate">{row.email}</p>
                    ) : (
                      <div className="mt-2 flex flex-col sm:flex-row gap-2 max-w-xl">
                        <input
                          type="email"
                          value={emailDrafts[row.id] ?? ""}
                          onChange={(event) =>
                            setEmailDrafts((current) => ({
                              ...current,
                              [row.id]: event.target.value,
                            }))
                          }
                          placeholder="Email address"
                          className="min-w-0 flex-1 bg-black border border-zinc-800 rounded-md px-3 py-2 text-sm"
                        />
                        <PendingButton
                          type="button"
                          pending={savingId === row.id}
                          pendingLabel="Inviting…"
                          disabled={cardBusy}
                          onClick={() => void createAccount(row)}
                          className="border border-zinc-700 rounded-md px-3 py-2 text-xs uppercase tracking-widest hover:border-white"
                        >
                          Add & invite
                        </PendingButton>
                      </div>
                    )}
                    {row.username && editingUsernameId === row.id ? (
                      <div className="mt-2 flex items-center gap-2 max-w-sm">
                        <input
                          value={usernameDraft}
                          onChange={(event) => setUsernameDraft(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") saveUsername(row);
                            if (event.key === "Escape") setEditingUsernameId(null);
                          }}
                          autoFocus
                          className="min-w-0 flex-1 bg-black border border-zinc-700 rounded-md px-3 py-2 text-sm"
                        />
                        <PendingButton
                          type="button"
                          pending={savingId === row.id}
                          pendingLabel="Saving…"
                          disabled={cardBusy}
                          onClick={() => void saveUsername(row)}
                          className="text-xs uppercase tracking-widest text-zinc-300 hover:text-white"
                        >
                          Save
                        </PendingButton>
                        <PendingButton
                          type="button"
                          disabled={cardBusy}
                          onClick={() => setEditingUsernameId(null)}
                          className="text-xs uppercase tracking-widest text-zinc-500 hover:text-white"
                        >
                          Cancel
                        </PendingButton>
                      </div>
                    ) : row.username ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUsernameId(row.id);
                          setUsernameDraft(row.username ?? "");
                        }}
                        className="mt-2 text-xs uppercase tracking-widest text-zinc-400 hover:text-white"
                      >
                        @{row.username} · Edit
                      </button>
                    ) : null}
                    {member?.bio ? (
                      <p className="text-sm text-zinc-500 mt-2 line-clamp-2">{member.bio}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <PendingButton
                      type="button"
                      disabled={cardBusy}
                      onClick={() => editMemberDetails(row)}
                      title="Edit details"
                      aria-label="Edit details"
                      className="border border-zinc-700 rounded-md p-2 text-zinc-300 hover:border-white hover:text-white"
                    >
                      <Pencil className="w-4 h-4" />
                    </PendingButton>
                    <PendingButton
                      type="button"
                      pending={savingId === row.id}
                      disabled={cardBusy}
                      onClick={() => void deleteMember(row)}
                      title="Delete member"
                      aria-label="Delete member"
                      className="border border-red-900/60 text-red-400 rounded-md p-2 hover:border-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </PendingButton>
                    <select
                      value={row.active ? "active" : "inactive"}
                      disabled={cardBusy}
                      onChange={(event) =>
                        updateMember(row, { active: event.target.value === "active" })
                      }
                      className="bg-black border border-zinc-800 rounded-md px-3 py-2 text-xs uppercase tracking-widest disabled:opacity-50"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    {row.has_account ? (
                      <select
                        value={row.role === "admin" ? "admin" : "member"}
                        disabled={cardBusy}
                        onChange={(event) =>
                          updateMember(row, { role: event.target.value as "admin" | "member" })
                        }
                        title="Admin is explicit. Distinguished is derived from awards."
                        className="bg-black border border-zinc-800 rounded-md px-3 py-2 text-xs uppercase tracking-widest disabled:opacity-50"
                      >
                        <option value="member">
                          {(row.distinction_type_ids ?? []).length > 0
                            ? "Distinguished"
                            : "Member"}
                        </option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className="border border-zinc-900 rounded-md px-3 py-2 text-xs uppercase tracking-widest text-zinc-600">
                        No login account ·{" "}
                        {(row.distinction_type_ids ?? []).length > 0
                          ? "Distinguished"
                          : "Member"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-widest text-zinc-500">
                    Awards · tap to show or hide · mapping from Applications
                  </p>
                  {(row.distinction_type_ids ?? []).length === 0 ? (
                    <p className="text-sm text-zinc-600">
                      No awarded applications yet. Award distinctions from Applications.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {(row.distinction_type_ids ?? []).map((rawId) => {
                        const awardId = rawId as CanonicalDistinctionId;
                        const label =
                          CANONICAL_DISTINCTION_LABELS[awardId] ??
                          row.distinctions[
                            (row.distinction_type_ids ?? []).indexOf(rawId)
                          ] ??
                          rawId;
                        const visible = (row.visible_distinction_type_ids ?? []).includes(
                          awardId,
                        );
                        return (
                          <PendingButton
                            key={awardId}
                            type="button"
                            pending={savingId === row.id}
                            disabled={cardBusy}
                            aria-pressed={visible}
                            title={
                              visible
                                ? `Hide ${label} on public UI`
                                : `Show ${label} on public UI`
                            }
                            onClick={() => void toggleAwardVisibility(row, awardId)}
                            className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border transition-colors ${
                              visible
                                ? "bg-white text-black border-white"
                                : "border-zinc-800 text-zinc-500 hover:border-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            {label}
                          </PendingButton>
                        );
                      })}
                    </div>
                  )}
                </div>

                {member ? (
                  <div className="space-y-3 border-t border-zinc-900 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs uppercase tracking-widest text-zinc-500">
                        Photos · {photos.length} · drafts &amp; published
                      </p>
                      <button
                        type="button"
                        onClick={() => openMemberPhoto(member, undefined, "edit")}
                        className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-zinc-300 hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add photo
                      </button>
                    </div>
                    {photos.length === 0 ? (
                      <p className="text-sm text-zinc-600">No photos yet for this member.</p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {photos.map((photo) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => openMemberPhoto(member, photo, "edit")}
                            className="text-left space-y-1 group"
                          >
                            <div className="aspect-[4/3] rounded-lg bg-zinc-950 overflow-hidden border border-zinc-900 group-hover:border-zinc-600">
                              <Photo
                                src={photo.image_url}
                                alt={photo.title}
                                fit="cover"
                                className="h-full w-full"
                              />
                            </div>
                            <p className="text-xs font-medium truncate">{photo.title || "Untitled"}</p>
                            <p className="text-[10px] uppercase tracking-widest text-zinc-500">
                              {photo.published ? "Published" : "Draft"}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function AdminMembersPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <ContentModalsProvider onChanged={() => setRefreshKey((k) => k + 1)}>
      <MembersAdminBody refreshKey={refreshKey} />
    </ContentModalsProvider>
  );
}
