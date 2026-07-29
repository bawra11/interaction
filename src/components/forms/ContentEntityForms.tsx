"use client";

import { useEffect, useMemo, useState } from "react";
import {
  coerceDistinctionTags,
  collectDistinctionTagSuggestions,
  deriveMemberKindFromDistinctions,
  distinctionTypeToTag,
  isMemberOwnedSection,
  MEMBER_KIND_LABELS,
  MEMBER_KINDS,
  type AboutAccordionItem,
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
import { IMAGES } from "@/lib/content";
import {
  EntityFormMode,
  EntityFormShell,
  Field,
  fieldClass,
} from "@/components/forms/EntityFormShell";
import { DistinctionTagsInput } from "@/components/DistinctionTags";

const IMAGE_OPTIONS = Object.entries(IMAGES).map(([key, value]) => ({ key, value }));

async function saveItem(collection: string, item: Record<string, unknown>, isNew: boolean) {
  const res = await fetch("/api/admin/content", {
    method: isNew ? "POST" : "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection, item }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Save failed");
  return data.data;
}

async function deleteItem(collection: string, id: string) {
  const res = await fetch("/api/admin/content", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection, id }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Delete failed");
}

function entityResetKey(initial: unknown) {
  if (initial && typeof initial === "object" && "id" in initial) {
    return String((initial as { id: unknown }).id);
  }
  return "singleton";
}

/** Sync draft/mode only when entity id or requested mode changes — not when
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
};

function ImageSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select className={fieldClass} value={value} onChange={(e) => onChange(e.target.value)}>
      {IMAGE_OPTIONS.map((opt) => (
        <option key={opt.key} value={opt.value}>
          {opt.key} — {opt.value.replace("/images/", "")}
        </option>
      ))}
      {!IMAGE_OPTIONS.some((o) => o.value === value) && value ? (
        <option value={value}>{value}</option>
      ) : null}
    </select>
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
  onSaved,
  onDeleted,
}: CommonProps & { item: CommunityMember }) {
  const initialTags = coerceDistinctionTags(item);
  const state = useEntityFormState(
    {
      ...item,
      active: item.active ?? true,
      testimonials: item.testimonials ?? [],
      distinctions: initialTags,
      kind: deriveMemberKindFromDistinctions(item.kind, initialTags),
    },
    isNew ? "edit" : mode,
  );
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [catalogTags, setCatalogTags] = useState<string[]>([]);
  const tags = state.draft.distinctions ?? [];

  useEffect(() => {
    void Promise.all([
      fetchCollection<CommunityMember>("members"),
      fetchCollection<DistinctionType>("distinctionTypes"),
    ])
      .then(([m, d]) => {
        setMembers(m);
        setCatalogTags(d.filter((t) => t.active).map(distinctionTypeToTag));
      })
      .catch(() => undefined);
  }, [item.id]);

  const otherMembers = members.filter((m) => m.id !== state.draft.id);

  const tagSuggestions = useMemo(
    () =>
      collectDistinctionTagSuggestions(otherMembers, {
        excludeMemberId: state.draft.id,
        extra: catalogTags,
      }),
    [otherMembers, catalogTags, state.draft.id],
  );

  function setDistinctions(next: string[]) {
    state.setDraft((prev) => ({
      ...prev,
      distinctions: next,
      kind: deriveMemberKindFromDistinctions(prev.kind, next),
    }));
  }

  function setKind(kind: CommunityMemberKind) {
    if (kind === "distinguished") {
      state.setDraft({ ...state.draft, kind });
      return;
    }
    state.setDraft({
      ...state.draft,
      kind,
      distinctions: [],
    });
  }

  function addTestimonial() {
    const first = otherMembers[0];
    if (!first) return;
    const next: MemberTestimonial = {
      id: `t-${crypto.randomUUID().slice(0, 8)}`,
      from_member_id: first.id,
      quote: "",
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
      const distinctions = coerceDistinctionTags(state.draft);
      if (state.draft.kind === "distinguished" && distinctions.length === 0) {
        throw new Error("Add at least one distinction tag, or switch kind to Member");
      }
      const kind = deriveMemberKindFromDistinctions(state.draft.kind, distinctions);
      const payload: CommunityMember = {
        ...state.draft,
        kind,
        active: state.draft.active ?? true,
        testimonials: state.draft.testimonials ?? [],
        distinctions,
      };
      await saveItem("members", payload as unknown as Record<string, unknown>, isNew);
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
    if (!confirm("Delete this member?")) return;
    state.setDeleting(true);
    state.setError(null);
    try {
      await deleteItem("members", state.draft.id);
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
      <Field label="Full name">
        <input
          className={fieldClass}
          value={state.draft.full_name}
          onChange={(e) => state.setDraft({ ...state.draft, full_name: e.target.value })}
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
          onChange={(e) => setKind(e.target.value as CommunityMemberKind)}
        >
          {MEMBER_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {MEMBER_KIND_LABELS[kind]}
            </option>
          ))}
        </select>
        <p className="text-[10px] text-zinc-600">
          Any distinction tag sets kind to Distinguished. Clearing all tags sets kind to Member.
        </p>
      </Field>
      <Field label="Distinctions" asDiv>
        <DistinctionTagsInput
          value={tags}
          suggestions={tagSuggestions}
          onChange={setDistinctions}
          disabled={state.currentMode !== "edit"}
        />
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
      <Field label="Avatar">
        <ImageSelect
          value={state.draft.avatar_url ?? IMAGES.logo}
          onChange={(avatar_url) => state.setDraft({ ...state.draft, avatar_url })}
        />
      </Field>
      {state.currentMode === "edit" ? (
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
        </p>
      )}

      <div className="space-y-3 pt-2 border-t border-zinc-800">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Testimonials</p>
          <button
            type="button"
            onClick={addTestimonial}
            disabled={otherMembers.length === 0}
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

export function GalleryItemEntityForm({
  item,
  mode = "view",
  isNew = false,
  onSaved,
  onDeleted,
}: CommonProps & { item: GalleryItem }) {
  const state = useEntityFormState(item, isNew ? "edit" : mode);
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [kindFilter, setKindFilter] = useState<CommunityMemberKind | "all">(
    item.member_kind ?? "all",
  );
  const memberOwned = isMemberOwnedSection(state.draft.section);

  useEffect(() => {
    void fetchCollection<CommunityMember>("members")
      .then(setMembers)
      .catch(() => undefined);
  }, []);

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
      if (isMemberOwnedSection(state.draft.section) && !state.draft.member_id) {
        throw new Error("Select a member for portfolio / members images");
      }
      const linked = members.find((m) => m.id === state.draft.member_id);
      const payload: GalleryItem = isMemberOwnedSection(state.draft.section)
        ? (() => {
            const votes = state.draft.votes ?? [];
            const counts = {
              upvotes: votes.filter((v) => v.value === "up").length,
              downvotes: votes.filter((v) => v.value === "down").length,
            };
            return {
              ...state.draft,
              author: linked?.full_name ?? state.draft.author,
              member_kind: linked?.kind,
              caption: state.draft.caption ?? state.draft.title,
              votes,
              ...counts,
            };
          })()
        : {
            ...state.draft,
            member_id: undefined,
            member_kind: undefined,
            votes: undefined,
            upvotes: undefined,
            downvotes: undefined,
          };
      await saveItem("gallery", payload as unknown as Record<string, unknown>, isNew);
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
      {memberOwned ? (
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
          <Field label="Caption">
            <input
              className={fieldClass}
              value={state.draft.caption ?? ""}
              onChange={(e) => state.setDraft({ ...state.draft, caption: e.target.value })}
              placeholder={state.draft.title}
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
        <ImageSelect
          value={state.draft.image_url}
          onChange={(image_url) => state.setDraft({ ...state.draft, image_url })}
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
      <label className="flex items-center gap-2 text-sm text-zinc-300">
        <input
          type="checkbox"
          checked={state.draft.published}
          onChange={(e) => state.setDraft({ ...state.draft, published: e.target.checked })}
        />
        Published
      </label>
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
      <Field label="Image">
        <ImageSelect
          value={state.draft.image_url}
          onChange={(image_url) => state.setDraft({ ...state.draft, image_url })}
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
      certificate_url: item.certificate_url ?? IMAGES.award,
      badge_url: item.badge_url ?? IMAGES.logo,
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
        certificate_url: state.draft.certificate_url ?? IMAGES.award,
        badge_url: state.draft.badge_url ?? IMAGES.logo,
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
      <Field label="Certificate">
        <ImageSelect
          value={state.draft.certificate_url ?? IMAGES.award}
          onChange={(certificate_url) => state.setDraft({ ...state.draft, certificate_url })}
        />
      </Field>
      <Field label="Badge">
        <ImageSelect
          value={state.draft.badge_url ?? IMAGES.logo}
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
        Applicant lifecycle (draft → applied → paid → certified) lives on each application, not on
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
