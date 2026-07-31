"use client";

import { useEffect, useState } from "react";
import {
  CANONICAL_DISTINCTION_IDS,
  CANONICAL_DISTINCTION_LABELS,
  coerceDistinctionTags,
  deriveMemberKindFromDistinctions,
  externalDistinctionLabels,
  DEFAULT_MEMBER_GALLERY_SECTION,
  isMemberOwnedSection,
  MEMBER_KIND_LABELS,
  MEMBER_KINDS,
  resolveCanonicalDistinctionId,
  sanitizePlacementsForSection,
  withSyncedPublished,
  type AboutAccordionItem,
  type CanonicalDistinctionId,
  type CommunityMember,
  type CommunityMemberKind,
  type DistinctionType,
  type FaqItem,
  type GalleryItem,
  type GallerySection,
  type MemberTestimonial,
  type Program,
  type SiteInfo,
} from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { MediaUploader } from "@/components/MediaUploader";
import { Photo } from "@/components/Photo";
import {
  EntityFormMode,
  EntityFormShell,
  Field,
  fieldClass,
} from "@/components/forms/EntityFormShell";
import { DistinctionBadgeIcon, DistinctionTagsInput } from "@/components/DistinctionTags";
import { PhotoPlacementsControl } from "@/components/PhotoPlacementsControl";

async function saveItem(collection: string, item: Record<string, unknown>, isNew: boolean) {
  const res = await fetch("/api/admin/content", {
    method: isNew ? "POST" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection, item }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Save failed");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ivaf:catalog-invalidate"));
  }
  return data.data;
}

async function saveOwnerGalleryItem(item: Record<string, unknown>) {
  const res = await fetch("/api/members/me/photos", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Save failed");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ivaf:catalog-invalidate"));
  }
  return data.data;
}

async function saveOwnerMemberProfile(item: {
  full_name: string;
  bio?: string;
  location?: string;
  avatar_url?: string;
}) {
  const res = await fetch("/api/members/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: item.full_name,
      bio: item.bio ?? "",
      location: item.location ?? "",
      avatar_url: item.avatar_url ?? "",
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Save failed");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ivaf:catalog-invalidate"));
  }
  return data.member;
}

async function deleteItem(collection: string, id: string) {
  const res = await fetch("/api/admin/content", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection, id }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Delete failed");
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ivaf:catalog-invalidate"));
  }
}

function entityResetKey(initial: unknown) {
  if (initial && typeof initial === "object" && "id" in initial) {
    return String((initial as { id: unknown }).id);
  }
  return "singleton";
}

/** Sync draft/mode only when entity id or requested mode changes - not when
 *  callers pass a fresh object literal each render (that wiped edits). */
function useEntityFormState<T>(initial: T, mode: EntityFormMode) {
  const [draft, setDraft] = useState(initial);
  const [currentMode, setCurrentMode] = useState(mode);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resetKey = entityResetKey(initial);

  useEffect(() => {
    setDraft(initial);
    setCurrentMode(mode);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: ignore new object refs
  }, [resetKey, mode]);

  return {
    draft,
    setDraft,
    currentMode,
    setCurrentMode,
    saving,
    setSaving,
    deleting,
    setDeleting,
    error,
    setError,
  };
}

type CommonProps = {
  mode?: EntityFormMode;
  isNew?: boolean;
  onSaved?: () => void;
  onDeleted?: () => void;
  onCancelEdit?: () => void;
  /** Owner Profile surface — uses /api/members/me* instead of admin content APIs. */
  ownerAudience?: boolean;
};

function ImageUrlField({
  value,
  onChange,
  disabled,
  placeholder = "https://…",
  uploadScope,
  memberId,
  mediaLocked = false,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  placeholder?: string;
  /** When set, only Storage upload is allowed (no paste URL). */
  uploadScope?: "members" | "bts";
  memberId?: string;
  /** Existing uploaded file cannot be replaced. */
  mediaLocked?: boolean;
}) {
  const uploadOnly = Boolean(uploadScope) || mediaLocked;

  return (
    <div className="space-y-2">
      {uploadScope && !disabled && !mediaLocked ? (
        <MediaUploader
          scope={uploadScope}
          memberId={memberId}
          multiple={false}
          registerMetadata={false}
          label="Upload image (2 MB max)"
          onUploaded={(result) => onChange(result.publicUrl)}
        />
      ) : null}
      {!uploadOnly ? (
        <>
          <input
            type="url"
            inputMode="url"
            className={fieldClass}
            value={value}
            disabled={disabled}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
          />
          <p className="text-[10px] text-zinc-600">
            Paste an HTTPS image URL. Images only · max 2 MB · no video.
          </p>
        </>
      ) : null}
      {value ? (
        <div className="h-20 w-fit max-w-full overflow-hidden rounded-md bg-zinc-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-20 w-auto max-w-full object-contain" />
        </div>
      ) : uploadOnly && (disabled || mediaLocked) ? (
        <p className="text-xs text-zinc-600">No image uploaded.</p>
      ) : null}
      {mediaLocked ? (
        <p className="text-[10px] text-zinc-600">
          Media file is locked after upload and cannot be replaced.
        </p>
      ) : null}
    </div>
  );
}

/** Pick a cover image from existing Behind the Scenes gallery items (no upload). */
function BtsImagePicker({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    void fetchCollection<GalleryItem>("gallery")
      .then((all) => {
        if (cancelled) return;
        setItems(
          all
            .filter((i) => i.section === "behind_the_scenes")
            .sort((a, b) => a.sort_order - b.sort_order),
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : "Could not load BTS photos");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = items.find((i) => i.image_url === value);

  return (
    <div className="space-y-3">
      {value ? (
        <div className="flex items-center gap-3">
          <div className="h-20 w-28 overflow-hidden rounded-md bg-zinc-950">
            <Photo src={value} alt="" fit="cover" className="h-full w-full" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-zinc-300">{selected?.title || "Selected image"}</p>
            {!disabled ? (
              <button
                type="button"
                className="mt-1 text-xs uppercase tracking-widest text-zinc-500 hover:text-zinc-300"
                onClick={() => onChange("")}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {loading ? <p className="text-xs text-zinc-500">Loading BTS photos…</p> : null}
      {loadError ? <p className="text-xs text-red-400">{loadError}</p> : null}

      {!loading && !loadError && items.length === 0 ? (
        <p className="text-xs text-zinc-500">
          No Behind the Scenes photos yet. Add some under Admin → BTS, then select one here.
        </p>
      ) : null}

      {!loading && items.length > 0 ? (
        <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
          {items.map((item) => {
            const active = item.image_url === value;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                title={item.title}
                onClick={() => onChange(item.image_url)}
                className={`relative aspect-square overflow-hidden rounded-md border bg-zinc-950 transition-colors disabled:opacity-50 ${
                  active
                    ? "border-zinc-200 ring-1 ring-zinc-200"
                    : "border-zinc-800 hover:border-zinc-600"
                }`}
              >
                <Photo src={item.image_url} alt={item.title} fit="cover" className="h-full w-full" />
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="text-[10px] text-zinc-600">
        Programme covers must be selected from Behind the Scenes photos. Upload new ones under Admin
        → BTS.
      </p>
    </div>
  );
}

/** Pick directory cover from this member's uploaded photos (admin only; no free URL). */
function MemberCoverPicker({
  memberId,
  value,
  onChange,
  disabled,
}: {
  memberId: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    void fetchCollection<GalleryItem>("gallery")
      .then((all) => {
        if (cancelled) return;
        setItems(
          all
            .filter((i) => i.member_id === memberId && isMemberOwnedSection(i.section))
            .sort((a, b) => a.sort_order - b.sort_order),
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : "Could not load member photos");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [memberId]);

  const selected = items.find((i) => i.image_url === value);
  const orphanCover = Boolean(value) && !selected;

  return (
    <div className="space-y-3">
      {value ? (
        <div className="flex items-center gap-3">
          <div className="h-20 w-20 overflow-hidden rounded-md bg-zinc-950">
            <Photo src={value} alt="" fit="cover" className="h-full w-full" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-zinc-300">
              {selected?.title || (orphanCover ? "Current cover (not in uploads)" : "Selected cover")}
            </p>
            {!disabled ? (
              <button
                type="button"
                className="mt-1 text-xs uppercase tracking-widest text-zinc-500 hover:text-zinc-300"
                onClick={() => onChange("")}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {loading ? <p className="text-xs text-zinc-500">Loading member photos…</p> : null}
      {loadError ? <p className="text-xs text-red-400">{loadError}</p> : null}

      {!loading && !loadError && items.length === 0 ? (
        <p className="text-xs text-zinc-500">
          No uploaded photos yet. Add photos on the Members card, then select a cover here.
        </p>
      ) : null}

      {!loading && items.length > 0 ? (
        <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
          {items.map((item) => {
            const active = item.image_url === value;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                aria-pressed={active}
                title={item.title}
                onClick={() => onChange(item.image_url)}
                className={`relative aspect-square overflow-hidden rounded-md border bg-zinc-950 transition-colors disabled:opacity-50 ${
                  active
                    ? "border-zinc-200 ring-1 ring-zinc-200"
                    : "border-zinc-800 hover:border-zinc-600"
                }`}
              >
                <Photo src={item.image_url} alt={item.title} fit="cover" className="h-full w-full" />
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="text-[10px] text-zinc-600">
        Directory cover is selected from this member&apos;s uploaded photos (admin only).
      </p>
    </div>
  );
}

function linesToList(text: string) {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function fetchCollection<T>(collection: string): Promise<T[]> {
  const res = await fetch(`/api/admin/content?collection=${collection}`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to load");
  return json.data as T[];
}

export function MemberEntityForm({
  item,
  mode = "view",
  isNew = false,
  /** When true, canonical awards stay on Admin → Members chips; form keeps profile fields only. */
  awardsLocked = false,
  ownerAudience = false,
  onSaved,
  onDeleted,
}: CommonProps & { item: CommunityMember; awardsLocked?: boolean }) {
  const initialTags = coerceDistinctionTags(item);
  const initialTypeIds =
    item.distinction_type_ids?.length
      ? item.distinction_type_ids
      : initialTags
          .map((tag) => resolveCanonicalDistinctionId(tag))
          .filter((id): id is CanonicalDistinctionId => Boolean(id));
  const initialExternal =
    item.external_distinctions?.length
      ? item.external_distinctions
      : externalDistinctionLabels(initialTags);
  const initialCanonicalLabels = initialTypeIds.map(
    (id) => CANONICAL_DISTINCTION_LABELS[id as CanonicalDistinctionId] ?? id,
  );
  const state = useEntityFormState(
    {
      ...item,
      active: item.active ?? true,
      testimonials: item.testimonials ?? [],
      distinctions: [...initialCanonicalLabels, ...initialExternal],
      distinction_type_ids: initialTypeIds,
      external_distinctions: initialExternal,
      kind: deriveMemberKindFromDistinctions(item.kind, initialCanonicalLabels),
    },
    isNew ? "edit" : mode,
  );
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const selectedAwards = new Set(state.draft.distinction_type_ids ?? []);
  const externalTags = state.draft.external_distinctions ?? [];

  useEffect(() => {
    void fetchCollection<CommunityMember>("members")
      .then(setMembers)
      .catch(() => undefined);
  }, [item.id]);

  const otherMembers = members.filter((m) => m.id !== state.draft.id);
  const externalSuggestions = Array.from(
    new Set(
      members.flatMap((m) =>
        externalDistinctionLabels([
          ...(m.external_distinctions ?? []),
          ...(m.distinctions ?? []),
        ]),
      ),
    ),
  );

  function syncDistinctionLists(typeIds: string[], external: string[]) {
    const labels = [
      ...typeIds.map(
        (id) => CANONICAL_DISTINCTION_LABELS[id as CanonicalDistinctionId] ?? id,
      ),
      ...external,
    ];
    state.setDraft((prev) => ({
      ...prev,
      distinction_type_ids: typeIds,
      external_distinctions: external,
      distinctions: labels,
      kind: deriveMemberKindFromDistinctions(prev.kind, labels),
    }));
  }

  function setAwards(nextIds: string[]) {
    syncDistinctionLists(nextIds, externalTags);
  }

  function toggleAward(awardId: CanonicalDistinctionId) {
    const next = new Set(selectedAwards);
    if (next.has(awardId)) next.delete(awardId);
    else next.add(awardId);
    setAwards(Array.from(next));
  }

  function setExternal(next: string[]) {
    syncDistinctionLists(Array.from(selectedAwards), externalDistinctionLabels(next));
  }

  function setKind(kind: CommunityMemberKind) {
    if (kind === "distinguished") {
      state.setDraft({ ...state.draft, kind });
      return;
    }
    state.setDraft({
      ...state.draft,
      kind,
      distinctions: [...externalTags],
      distinction_type_ids: [],
      external_distinctions: externalTags,
    });
  }

  function addTestimonial() {
    const first = otherMembers[0];
    if (!first) return;
    const next: MemberTestimonial = {
      id: `t-${crypto.randomUUID().slice(0, 8)}`,
      from_member_id: first.id,
      quote: "",
      visible: true,
    };
    state.setDraft({
      ...state.draft,
      testimonials: [...(state.draft.testimonials ?? []), next],
    });
  }

  function updateTestimonial(id: string, patch: Partial<MemberTestimonial>) {
    state.setDraft({
      ...state.draft,
      testimonials: (state.draft.testimonials ?? []).map((t) =>
        t.id === id ? { ...t, ...patch } : t,
      ),
    });
  }

  function removeTestimonial(id: string) {
    state.setDraft({
      ...state.draft,
      testimonials: (state.draft.testimonials ?? []).filter((t) => t.id !== id),
    });
  }

  async function onSave() {
    state.setSaving(true);
    state.setError(null);
    try {
      const typeIds = awardsLocked
        ? (item.distinction_type_ids ?? initialTypeIds)
        : (state.draft.distinction_type_ids ?? []);
      const external = externalDistinctionLabels(state.draft.external_distinctions ?? []);
      const distinctions = [
        ...typeIds.map(
          (id) => CANONICAL_DISTINCTION_LABELS[id as CanonicalDistinctionId] ?? id,
        ),
        ...external,
      ];
      if (!awardsLocked && state.draft.kind === "distinguished" && typeIds.length === 0) {
        throw new Error("Add at least one IVAF award, or switch kind to Member");
      }
      const kind = deriveMemberKindFromDistinctions(state.draft.kind, distinctions);
      const payload: CommunityMember = {
        ...state.draft,
        kind,
        active: state.draft.active ?? true,
        testimonials: state.draft.testimonials ?? [],
        distinctions,
        distinction_type_ids: typeIds,
        external_distinctions: external,
      };
      if (ownerAudience) {
        if (isNew) throw new Error("Claim a username first to create your profile");
        await saveOwnerMemberProfile({
          full_name: payload.full_name,
          bio: payload.bio,
          location: payload.location,
          avatar_url: payload.avatar_url ?? "",
        });
      } else {
        await saveItem("members", payload as unknown as Record<string, unknown>, isNew);
      }
      state.setDraft({
        ...payload,
        distinction_type_ids: typeIds,
        external_distinctions: external,
        testimonials: payload.testimonials ?? [],
        distinctions,
        active: payload.active ?? true,
      });
      state.setCurrentMode("view");
      onSaved?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      state.setSaving(false);
    }
  }

  async function onDelete() {
    if (
      !confirm(
        `Delete ${state.draft.full_name || "this member"}? This permanently removes their profile, photos, awards, applications, and login account. This cannot be undone.`,
      )
    ) {
      return;
    }
    state.setDeleting(true);
    state.setError(null);
    try {
      const res = await fetch("/api/admin/members", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_id: state.draft.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      onDeleted?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      state.setDeleting(false);
    }
  }

  return (
    <EntityFormShell
      mode={state.currentMode}
      onModeChange={state.setCurrentMode}
      onSave={onSave}
      onDelete={isNew || ownerAudience ? undefined : onDelete}
      allowDelete={!isNew && !ownerAudience}
      saving={state.saving}
      deleting={state.deleting}
      error={state.error}
    >
      <Field label="Full name">
        <input
          className={fieldClass}
          value={state.draft.full_name}
          onChange={(e) => state.setDraft({ ...state.draft, full_name: e.target.value })}
        />
      </Field>
      {awardsLocked ? (
        <p className="text-xs text-zinc-500">
          Kind: {MEMBER_KIND_LABELS[state.draft.kind]} · IVAF awards are managed from Applications
          {ownerAudience ? "" : " / Admin → Members"}.
        </p>
      ) : (
        <Field label="Kind">
          <select
            className={fieldClass}
            value={state.draft.kind}
            onChange={(e) => setKind(e.target.value as CommunityMemberKind)}
          >
            {MEMBER_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {MEMBER_KIND_LABELS[kind]}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-zinc-600">
            IVAF awards set kind to Distinguished. External tags do not. Clearing IVAF awards sets kind
            to Member.
          </p>
        </Field>
      )}
      <Field label={awardsLocked ? "External distinctions" : "Awards"} asDiv>
        <div className="space-y-3">
          {awardsLocked ? null : (
            <div className="flex flex-wrap gap-2">
              {CANONICAL_DISTINCTION_IDS.map((awardId) => {
                const selected = selectedAwards.has(awardId);
                return (
                  <button
                    key={awardId}
                    type="button"
                    disabled={state.currentMode !== "edit"}
                    aria-pressed={selected}
                    aria-label={CANONICAL_DISTINCTION_LABELS[awardId]}
                    title={CANONICAL_DISTINCTION_LABELS[awardId]}
                    onClick={() => toggleAward(awardId)}
                    className={`rounded-md border p-1 disabled:opacity-50 ${
                      selected
                        ? "bg-zinc-100 border-white"
                        : "border-zinc-800 opacity-40 hover:opacity-80"
                    }`}
                  >
                    <DistinctionBadgeIcon tagOrId={awardId} className="h-9 w-9" />
                  </button>
                );
              })}
            </div>
          )}
          <div className="space-y-2">
            {awardsLocked ? null : (
              <p className="text-[10px] uppercase tracking-widest text-zinc-500">
                External distinctions
              </p>
            )}
            <DistinctionTagsInput
              value={externalTags}
              suggestions={externalSuggestions}
              onChange={setExternal}
              disabled={state.currentMode !== "edit"}
              placeholder="Add AFIAP, EFIAP, or other forum tags…"
              hint="Free-text only - not linked to IVAF awards or Applications. Shown at reduced opacity on public badges."
            />
          </div>
        </div>
      </Field>
      <Field label="Location">
        <input
          className={fieldClass}
          value={state.draft.location ?? ""}
          onChange={(e) => state.setDraft({ ...state.draft, location: e.target.value })}
        />
      </Field>
      <Field label="Bio">
        <textarea
          className={`${fieldClass} min-h-24`}
          value={state.draft.bio ?? ""}
          onChange={(e) => state.setDraft({ ...state.draft, bio: e.target.value })}
        />
      </Field>
      <Field label="Directory cover" asDiv>
        <MemberCoverPicker
          memberId={state.draft.id}
          value={state.draft.avatar_url ?? ""}
          disabled={(!isAdmin && !ownerAudience) || state.currentMode !== "edit"}
          onChange={(avatar_url) => {
            if (!isAdmin && !ownerAudience) return;
            state.setDraft({ ...state.draft, avatar_url: avatar_url || undefined });
          }}
        />
      </Field>
      {state.currentMode === "edit" && !ownerAudience ? (
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={state.draft.active ?? true}
            onChange={(e) => state.setDraft({ ...state.draft, active: e.target.checked })}
          />
          Active (visible on public members directory)
        </label>
      ) : (
        <p className="text-sm text-zinc-400">
          Visibility:{" "}
          <span className={state.draft.active ? "text-emerald-400" : "text-amber-400"}>
            {state.draft.active ? "Active (public)" : "Inactive (hidden on /members)"}
          </span>
          {ownerAudience ? " · managed by IVAF admin" : null}
        </p>
      )}

      <div className="space-y-3 pt-2 border-t border-zinc-800">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Testimonials</p>
          <button
            type="button"
            onClick={addTestimonial}
            disabled={otherMembers.length === 0 || ownerAudience}
            className="text-xs uppercase tracking-widest text-zinc-300 hover:text-white disabled:opacity-40"
          >
            Add
          </button>
        </div>
        {(state.draft.testimonials ?? []).length === 0 ? (
          <p className="text-sm text-zinc-600">No testimonials yet. Pick another member + quote.</p>
        ) : (
          (state.draft.testimonials ?? []).map((t) => (
            <div key={t.id} className="space-y-2 rounded-lg border border-zinc-800 p-3">
              <Field label="From member">
                <select
                  className={fieldClass}
                  value={t.from_member_id}
                  onChange={(e) => updateTestimonial(t.id, { from_member_id: e.target.value })}
                >
                  {otherMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} ({MEMBER_KIND_LABELS[m.kind]})
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Quote">
                <textarea
                  className={`${fieldClass} min-h-20`}
                  value={t.quote}
                  onChange={(e) => updateTestimonial(t.id, { quote: e.target.value })}
                />
              </Field>
              <button
                type="button"
                onClick={() => removeTestimonial(t.id)}
                className="text-xs uppercase tracking-widest text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </EntityFormShell>
  );
}

export type GalleryFormScope = "full" | "member" | "bts";

export function GalleryItemEntityForm({
  item,
  mode = "view",
  isNew = false,
  /** member = locked to linked member photo; bts = Behind the Scenes only. */
  scope = "full",
  ownerAudience = false,
  onSaved,
  onDeleted,
}: CommonProps & { item: GalleryItem; scope?: GalleryFormScope }) {
  const lockedSection: GallerySection | null =
    scope === "bts"
      ? "behind_the_scenes"
      : scope === "member"
        ? isMemberOwnedSection(item.section)
          ? item.section
          : DEFAULT_MEMBER_GALLERY_SECTION
        : null;
  const state = useEntityFormState(
    lockedSection ? { ...item, section: lockedSection } : item,
    isNew ? "edit" : mode,
  );
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [kindFilter, setKindFilter] = useState<CommunityMemberKind | "all">(
    item.member_kind ?? "all",
  );
  const memberOwned = isMemberOwnedSection(state.draft.section);
  const sectionLocked = scope !== "full";
  const memberLocked = scope === "member";

  useEffect(() => {
    if (scope === "bts") return;
    void fetchCollection<CommunityMember>("members")
      .then(setMembers)
      .catch(() => undefined);
  }, [scope]);

  useEffect(() => {
    if (item.member_kind) setKindFilter(item.member_kind);
  }, [item.id, item.member_kind]);

  const filteredMembers = members.filter((m) =>
    kindFilter === "all" ? true : m.kind === kindFilter,
  );

  function setSection(section: GallerySection) {
    if (isMemberOwnedSection(section)) {
      // Members section defaults to regular-member type filter
      const nextFilter: CommunityMemberKind | "all" =
        section === "members" ? "member" : kindFilter === "all" ? "all" : kindFilter;
      if (section === "members") setKindFilter("member");

      const linked = members.find((m) => m.id === state.draft.member_id);
      const stillValid =
        linked && (nextFilter === "all" || linked.kind === nextFilter) ? linked : undefined;

      state.setDraft({
        ...state.draft,
        section,
        upvotes: state.draft.upvotes ?? 0,
        downvotes: state.draft.downvotes ?? 0,
        member_id: stillValid?.id,
        author: stillValid?.full_name ?? (stillValid ? state.draft.author : ""),
        member_kind: stillValid?.kind,
      });
      return;
    }
    setKindFilter("all");
    state.setDraft({
      ...state.draft,
      section,
      member_id: undefined,
      member_kind: undefined,
      upvotes: undefined,
      downvotes: undefined,
      author: state.draft.author || "IVAF Team",
    });
  }

  function setKindFilterAndMaybeClear(next: CommunityMemberKind | "all") {
    setKindFilter(next);
    const linked = members.find((m) => m.id === state.draft.member_id);
    if (linked && next !== "all" && linked.kind !== next) {
      state.setDraft({
        ...state.draft,
        member_id: undefined,
        member_kind: undefined,
        author: "",
      });
    }
  }

  function setMember(memberId: string) {
    const linked = members.find((m) => m.id === memberId);
    if (!linked) return;
    setKindFilter(linked.kind);
    state.setDraft({
      ...state.draft,
      member_id: linked.id,
      member_kind: linked.kind,
      author: linked.full_name,
    });
  }

  async function onSave() {
    state.setSaving(true);
    state.setError(null);
    try {
      const section = lockedSection ?? state.draft.section;
      if (isMemberOwnedSection(section) && !state.draft.member_id) {
        throw new Error("Select a member for portfolio / members images");
      }
      const linked = members.find((m) => m.id === state.draft.member_id);
      const placements = sanitizePlacementsForSection(section, state.draft.placements);
      const synced = withSyncedPublished({ placements });
      const payload: GalleryItem = isMemberOwnedSection(section)
        ? (() => {
            const votes = state.draft.votes ?? [];
            const counts = {
              upvotes: votes.filter((v) => v.value === "up").length,
              downvotes: votes.filter((v) => v.value === "down").length,
            };
            const caption = (state.draft.caption ?? "").trim();
            return {
              ...state.draft,
              section,
              author: linked?.full_name ?? state.draft.author,
              member_kind: linked?.kind,
              caption: caption || undefined,
              // Keep required title in sync with caption (single editable field in UI).
              title: caption || state.draft.title || "Untitled",
              votes,
              ...counts,
              ...synced,
            };
          })()
        : {
            ...state.draft,
            section,
            member_id: undefined,
            member_kind: undefined,
            votes: undefined,
            upvotes: undefined,
            downvotes: undefined,
            ...synced,
          };
      if (ownerAudience) {
        await saveOwnerGalleryItem(payload as unknown as Record<string, unknown>);
      } else {
        await saveItem("gallery", payload as unknown as Record<string, unknown>, isNew);
      }
      state.setDraft(payload);
      state.setCurrentMode("view");
      onSaved?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      state.setSaving(false);
    }
  }

  async function onDelete() {
    if (ownerAudience) {
      state.setError("Photos cannot be deleted after upload. Contact an IVAF admin if needed.");
      return;
    }
    if (!confirm("Delete this gallery item?")) return;
    state.setDeleting(true);
    try {
      await deleteItem("gallery", state.draft.id);
      onDeleted?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      state.setDeleting(false);
    }
  }

  return (
    <EntityFormShell
      mode={state.currentMode}
      onModeChange={state.setCurrentMode}
      onSave={onSave}
      onDelete={isNew || ownerAudience ? undefined : onDelete}
      allowDelete={!isNew && !ownerAudience}
      saving={state.saving}
      deleting={state.deleting}
      error={state.error}
    >
      {memberOwned ? null : (
        <Field label="Title">
          <input
            className={fieldClass}
            value={state.draft.title}
            onChange={(e) => state.setDraft({ ...state.draft, title: e.target.value })}
          />
        </Field>
      )}
      {sectionLocked ? (
        <p className="text-xs text-zinc-500">
          Section:{" "}
          {scope === "bts"
            ? "Behind the scenes"
            : "Member photo (linked to this member)"}
        </p>
      ) : (
        <Field label="Section">
          <select
            className={fieldClass}
            value={state.draft.section}
            onChange={(e) => setSection(e.target.value as GallerySection)}
          >
            <option value="portfolio">Portfolio (member-owned)</option>
            <option value="members">Members (member-owned)</option>
            <option value="behind_the_scenes">Behind the scenes (org)</option>
            <option value="hero">Hero (org)</option>
          </select>
        </Field>
      )}
      {memberOwned ? (
        <>
          {memberLocked ? (
            <p className="text-xs text-zinc-500">
              Photographer: {state.draft.author || "Linked member"}
              {state.draft.member_kind
                ? ` · ${MEMBER_KIND_LABELS[state.draft.member_kind]}`
                : ""}
            </p>
          ) : (
            <>
              <Field label="Member type">
                <select
                  className={fieldClass}
                  value={kindFilter}
                  onChange={(e) =>
                    setKindFilterAndMaybeClear(
                      e.target.value === "all"
                        ? "all"
                        : (e.target.value as CommunityMemberKind),
                    )
                  }
                >
                  {state.draft.section !== "members" ? (
                    <option value="all">All types</option>
                  ) : null}
                  {MEMBER_KINDS.filter((kind) =>
                    state.draft.section === "members" ? kind === "member" : true,
                  ).map((kind) => (
                    <option key={kind} value={kind}>
                      {MEMBER_KIND_LABELS[kind]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Member">
                <select
                  className={fieldClass}
                  value={state.draft.member_id ?? ""}
                  onChange={(e) => setMember(e.target.value)}
                >
                  <option value="">Select member…</option>
                  {filteredMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} · {MEMBER_KIND_LABELS[m.kind]}
                      {!m.active ? " (inactive)" : ""}
                    </option>
                  ))}
                </select>
              </Field>
              <p className="text-xs text-zinc-500 -mt-2">
                Member list is filtered by member type
                {state.draft.section === "members" ? " (Members section → Members kind)" : ""}.
                Author and type are inherited from the linked member.
                {state.draft.member_kind
                  ? ` Current type: ${MEMBER_KIND_LABELS[state.draft.member_kind]}.`
                  : ""}
                {filteredMembers.length === 0 ? " No members match this type." : ""}
              </p>
            </>
          )}
          <Field label="Caption">
            <input
              className={fieldClass}
              value={state.draft.caption ?? ""}
              onChange={(e) => state.setDraft({ ...state.draft, caption: e.target.value })}
              placeholder="Optional caption"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Upvotes">
              <input
                type="number"
                className={fieldClass}
                value={state.draft.upvotes ?? 0}
                readOnly
                tabIndex={-1}
                aria-readonly="true"
              />
            </Field>
            <Field label="Downvotes">
              <input
                type="number"
                className={fieldClass}
                value={state.draft.downvotes ?? 0}
                readOnly
                tabIndex={-1}
                aria-readonly="true"
              />
            </Field>
          </div>
          <p className="text-xs text-zinc-600">
            Vote totals are not editable. Each active member may cast one upvote or one downvote per
            photo (not both). Counts update from those votes.
          </p>
        </>
      ) : (
        <Field label="Author (org credit)">
          <input
            className={fieldClass}
            value={state.draft.author}
            onChange={(e) => state.setDraft({ ...state.draft, author: e.target.value })}
          />
        </Field>
      )}
      <Field label="Type">
        <select
          className={fieldClass}
          value={state.draft.type}
          onChange={(e) =>
            state.setDraft({ ...state.draft, type: e.target.value as GalleryItem["type"] })
          }
        >
          <option value="wide">Wide</option>
          <option value="portrait">Portrait</option>
          <option value="square">Square</option>
        </select>
      </Field>
      <Field label="Image">
        <ImageUrlField
          value={state.draft.image_url}
          onChange={(image_url) => state.setDraft({ ...state.draft, image_url })}
          uploadScope={
            scope === "bts" ||
            state.draft.section === "behind_the_scenes" ||
            state.draft.section === "hero"
              ? "bts"
              : "members"
          }
          memberId={state.draft.member_id}
          disabled={state.currentMode !== "edit"}
          mediaLocked={ownerAudience && !isNew && Boolean(state.draft.image_url)}
        />
      </Field>
      <Field label="Sort order">
        <input
          type="number"
          className={fieldClass}
          value={state.draft.sort_order}
          onChange={(e) => state.setDraft({ ...state.draft, sort_order: Number(e.target.value) })}
        />
      </Field>
      <Field label="Show on website">
        <PhotoPlacementsControl
          section={lockedSection ?? state.draft.section}
          placements={state.draft.placements ?? []}
          disabled={state.currentMode !== "edit"}
          onChange={(placements) =>
            state.setDraft({
              ...state.draft,
              ...withSyncedPublished({ placements }),
            })
          }
        />
        <p className="text-xs text-zinc-600 mt-2">
          Leave all unchecked to keep this photo admin-only (draft). Member uploads default to
          Profile + Gallery; BTS uploads default to draft.
        </p>
      </Field>
    </EntityFormShell>
  );
}

export function ProgramEntityForm({
  item,
  mode = "view",
  isNew = false,
  onSaved,
  onDeleted,
}: CommonProps & { item: Program }) {
  const state = useEntityFormState(item, isNew ? "edit" : mode);
  const [featuresText, setFeaturesText] = useState(item.features.join("\n"));

  useEffect(() => {
    setFeaturesText(item.features.join("\n"));
  }, [item]);

  async function onSave() {
    state.setSaving(true);
    state.setError(null);
    try {
      const payload = { ...state.draft, features: linesToList(featuresText) };
      await saveItem("programs", payload as unknown as Record<string, unknown>, isNew);
      state.setDraft(payload);
      state.setCurrentMode("view");
      onSaved?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      state.setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirm("Delete this program?")) return;
    state.setDeleting(true);
    try {
      await deleteItem("programs", state.draft.id);
      onDeleted?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      state.setDeleting(false);
    }
  }

  return (
    <EntityFormShell
      mode={state.currentMode}
      onModeChange={state.setCurrentMode}
      onSave={onSave}
      onDelete={isNew ? undefined : onDelete}
      allowDelete={!isNew}
      saving={state.saving}
      deleting={state.deleting}
      error={state.error}
    >
      <Field label="Title">
        <input
          className={fieldClass}
          value={state.draft.title}
          onChange={(e) => state.setDraft({ ...state.draft, title: e.target.value })}
        />
      </Field>
      <Field label="Slug">
        <input
          className={fieldClass}
          value={state.draft.slug}
          onChange={(e) => state.setDraft({ ...state.draft, slug: e.target.value })}
        />
      </Field>
      <Field label="Kind">
        <select
          className={fieldClass}
          value={state.draft.kind}
          onChange={(e) =>
            state.setDraft({
              ...state.draft,
              kind: e.target.value as Program["kind"],
              event_category:
                e.target.value === "event"
                  ? state.draft.event_category ?? "other"
                  : undefined,
            })
          }
        >
          <option value="course">Course</option>
          <option value="session">Session</option>
          <option value="event">Event</option>
          <option value="camp">Tour / camp</option>
        </select>
      </Field>
      {state.draft.kind === "event" ? (
        <Field label="Event category">
          <select
            className={fieldClass}
            value={state.draft.event_category ?? "other"}
            onChange={(e) =>
              state.setDraft({
                ...state.draft,
                event_category: e.target.value as Program["event_category"],
              })
            }
          >
            <option value="exhibition">Exhibition</option>
            <option value="other">Other</option>
          </select>
        </Field>
      ) : null}
      <Field label="Description">
        <textarea
          className={`${fieldClass} min-h-24`}
          value={state.draft.description}
          onChange={(e) => state.setDraft({ ...state.draft, description: e.target.value })}
        />
      </Field>
      <Field label="Location">
        <input
          className={fieldClass}
          value={state.draft.location ?? ""}
          onChange={(e) => state.setDraft({ ...state.draft, location: e.target.value })}
        />
      </Field>
      <Field label="Level">
        <input
          className={fieldClass}
          value={state.draft.level ?? ""}
          onChange={(e) => state.setDraft({ ...state.draft, level: e.target.value })}
        />
      </Field>
      <Field label="Price (INR)">
        <input
          type="number"
          className={fieldClass}
          value={state.draft.price_inr}
          onChange={(e) => state.setDraft({ ...state.draft, price_inr: Number(e.target.value) })}
        />
      </Field>
      <Field label="Cover image (from BTS)">
        <BtsImagePicker
          value={state.draft.image_url}
          onChange={(image_url) => state.setDraft({ ...state.draft, image_url })}
          disabled={state.currentMode === "view"}
        />
      </Field>
      <Field label="Features (one per line)">
        <textarea
          className={`${fieldClass} min-h-24`}
          value={featuresText}
          onChange={(e) => setFeaturesText(e.target.value)}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={state.draft.active}
          onChange={(e) => state.setDraft({ ...state.draft, active: e.target.checked })}
        />
        Active
      </label>
    </EntityFormShell>
  );
}

export function DistinctionTypeEntityForm({
  item,
  mode = "view",
  isNew = false,
  onSaved,
  onDeleted,
}: CommonProps & { item: DistinctionType }) {
  const state = useEntityFormState(
    {
      ...item,
      format: item.format ?? "",
      certificate_url: item.certificate_url ?? "",
      badge_url: item.badge_url ?? "",
    },
    isNew ? "edit" : mode,
  );
  const [criteriaText, setCriteriaText] = useState(item.criteria.join("\n"));
  const [rewardsText, setRewardsText] = useState(item.rewards.join("\n"));

  useEffect(() => {
    setCriteriaText(item.criteria.join("\n"));
    setRewardsText(item.rewards.join("\n"));
  }, [item]);

  async function onSave() {
    state.setSaving(true);
    state.setError(null);
    try {
      const payload: DistinctionType = {
        ...state.draft,
        format: state.draft.format ?? "",
        certificate_url: state.draft.certificate_url ?? "",
        badge_url: state.draft.badge_url ?? "",
        criteria: linesToList(criteriaText),
        rewards: linesToList(rewardsText),
      };
      await saveItem("distinctionTypes", payload as unknown as Record<string, unknown>, isNew);
      state.setDraft(payload);
      state.setCurrentMode("view");
      onSaved?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      state.setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirm("Delete this distinction type?")) return;
    state.setDeleting(true);
    try {
      await deleteItem("distinctionTypes", state.draft.id);
      onDeleted?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      state.setDeleting(false);
    }
  }

  return (
    <EntityFormShell
      mode={state.currentMode}
      onModeChange={state.setCurrentMode}
      onSave={onSave}
      onDelete={isNew ? undefined : onDelete}
      allowDelete={!isNew}
      saving={state.saving}
      deleting={state.deleting}
      error={state.error}
    >
      <Field label="Name">
        <input
          className={fieldClass}
          value={state.draft.name}
          onChange={(e) => state.setDraft({ ...state.draft, name: e.target.value })}
        />
      </Field>
      <Field label="Slug">
        <input
          className={fieldClass}
          value={state.draft.slug}
          onChange={(e) => state.setDraft({ ...state.draft, slug: e.target.value })}
        />
      </Field>
      <Field label="Description">
        <textarea
          className={`${fieldClass} min-h-24`}
          value={state.draft.description}
          onChange={(e) => state.setDraft({ ...state.draft, description: e.target.value })}
        />
      </Field>
      <Field label="Basic format">
        <textarea
          className={`${fieldClass} min-h-20`}
          value={state.draft.format ?? ""}
          onChange={(e) => state.setDraft({ ...state.draft, format: e.target.value })}
          placeholder="Portfolio size, naming, certificate layout…"
        />
      </Field>
      <Field label="Price (USD)">
        <input
          type="number"
          min={0}
          className={fieldClass}
          value={state.draft.fee_usd}
          onChange={(e) => state.setDraft({ ...state.draft, fee_usd: Number(e.target.value) })}
        />
      </Field>
      <Field label="Reapply fee (USD)">
        <input
          type="number"
          min={0}
          step="0.01"
          className={fieldClass}
          value={state.draft.reapply_fee_usd ?? 0}
          onChange={(e) =>
            state.setDraft({ ...state.draft, reapply_fee_usd: Number(e.target.value) })
          }
        />
      </Field>
      <Field label="Certificate URL">
        <ImageUrlField
          value={state.draft.certificate_url ?? ""}
          onChange={(certificate_url) => state.setDraft({ ...state.draft, certificate_url })}
        />
      </Field>
      <Field label="Badge URL">
        <ImageUrlField
          value={state.draft.badge_url ?? ""}
          onChange={(badge_url) => state.setDraft({ ...state.draft, badge_url })}
        />
      </Field>
      <Field label="Criteria (one per line)">
        <textarea
          className={`${fieldClass} min-h-24`}
          value={criteriaText}
          onChange={(e) => setCriteriaText(e.target.value)}
        />
      </Field>
      <Field label="Rewards (one per line)">
        <textarea
          className={`${fieldClass} min-h-24`}
          value={rewardsText}
          onChange={(e) => setRewardsText(e.target.value)}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={state.draft.active}
          onChange={(e) => state.setDraft({ ...state.draft, active: e.target.checked })}
        />
        Active (open for applications)
      </label>
      <p className="text-xs text-zinc-600">
        Applicant lifecycle (draft → applied → paid → awarded) lives on each application, not on
        this type.
      </p>
    </EntityFormShell>
  );
}

export function FaqEntityForm({
  item,
  mode = "view",
  isNew = false,
  onSaved,
  onDeleted,
}: CommonProps & { item: FaqItem }) {
  const state = useEntityFormState(item, isNew ? "edit" : mode);

  async function onSave() {
    state.setSaving(true);
    state.setError(null);
    try {
      await saveItem("faqs", state.draft as unknown as Record<string, unknown>, isNew);
      state.setCurrentMode("view");
      onSaved?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      state.setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirm("Delete this FAQ?")) return;
    state.setDeleting(true);
    try {
      await deleteItem("faqs", state.draft.id);
      onDeleted?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      state.setDeleting(false);
    }
  }

  return (
    <EntityFormShell
      mode={state.currentMode}
      onModeChange={state.setCurrentMode}
      onSave={onSave}
      onDelete={isNew ? undefined : onDelete}
      allowDelete={!isNew}
      saving={state.saving}
      deleting={state.deleting}
      error={state.error}
    >
      <Field label="Question">
        <input
          className={fieldClass}
          value={state.draft.question}
          onChange={(e) => state.setDraft({ ...state.draft, question: e.target.value })}
        />
      </Field>
      <Field label="Answer">
        <textarea
          className={`${fieldClass} min-h-28`}
          value={state.draft.answer}
          onChange={(e) => state.setDraft({ ...state.draft, answer: e.target.value })}
        />
      </Field>
    </EntityFormShell>
  );
}

export function AboutEntityForm({
  item,
  mode = "view",
  isNew = false,
  onSaved,
  onDeleted,
}: CommonProps & { item: AboutAccordionItem }) {
  const state = useEntityFormState(item, isNew ? "edit" : mode);

  async function onSave() {
    state.setSaving(true);
    state.setError(null);
    try {
      await saveItem("about", state.draft as unknown as Record<string, unknown>, isNew);
      state.setCurrentMode("view");
      onSaved?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      state.setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirm("Delete this about section?")) return;
    state.setDeleting(true);
    try {
      await deleteItem("about", state.draft.id);
      onDeleted?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      state.setDeleting(false);
    }
  }

  return (
    <EntityFormShell
      mode={state.currentMode}
      onModeChange={state.setCurrentMode}
      onSave={onSave}
      onDelete={isNew ? undefined : onDelete}
      allowDelete={!isNew}
      saving={state.saving}
      deleting={state.deleting}
      error={state.error}
    >
      <Field label="Title">
        <input
          className={fieldClass}
          value={state.draft.title}
          onChange={(e) => state.setDraft({ ...state.draft, title: e.target.value })}
        />
      </Field>
      <Field label="Body">
        <textarea
          className={`${fieldClass} min-h-28`}
          value={state.draft.body}
          onChange={(e) => state.setDraft({ ...state.draft, body: e.target.value })}
        />
      </Field>
    </EntityFormShell>
  );
}

export function SiteEntityForm({
  item,
  mode = "view",
  onSaved,
}: CommonProps & { item: SiteInfo }) {
  const state = useEntityFormState(item, mode);

  async function onSave() {
    state.setSaving(true);
    state.setError(null);
    try {
      await saveItem("site", state.draft as unknown as Record<string, unknown>, false);
      state.setCurrentMode("view");
      onSaved?.();
    } catch (err) {
      state.setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      state.setSaving(false);
    }
  }

  return (
    <EntityFormShell
      mode={state.currentMode}
      onModeChange={state.setCurrentMode}
      onSave={onSave}
      allowDelete={false}
      saving={state.saving}
      error={state.error}
    >
      <Field label="Name">
        <input
          className={fieldClass}
          value={state.draft.name}
          onChange={(e) => state.setDraft({ ...state.draft, name: e.target.value })}
        />
      </Field>
      <Field label="Short name">
        <input
          className={fieldClass}
          value={state.draft.shortName}
          onChange={(e) => state.setDraft({ ...state.draft, shortName: e.target.value })}
        />
      </Field>
      <Field label="Email">
        <input
          className={fieldClass}
          value={state.draft.email}
          onChange={(e) => state.setDraft({ ...state.draft, email: e.target.value })}
        />
      </Field>
      <Field label="Phone">
        <input
          className={fieldClass}
          value={state.draft.phone}
          onChange={(e) => state.setDraft({ ...state.draft, phone: e.target.value })}
        />
      </Field>
      <Field label="Address">
        <textarea
          className={`${fieldClass} min-h-20`}
          value={state.draft.address}
          onChange={(e) => state.setDraft({ ...state.draft, address: e.target.value })}
        />
      </Field>
      <Field label="Instagram URL">
        <input
          className={fieldClass}
          value={state.draft.instagram}
          onChange={(e) => state.setDraft({ ...state.draft, instagram: e.target.value })}
        />
      </Field>
      <Field label="Facebook URL">
        <input
          className={fieldClass}
          value={state.draft.facebook}
          onChange={(e) => state.setDraft({ ...state.draft, facebook: e.target.value })}
        />
      </Field>
    </EntityFormShell>
  );
}
