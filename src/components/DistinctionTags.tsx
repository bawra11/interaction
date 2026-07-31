"use client";

import { useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { useOptionalCatalog } from "@/components/CatalogProvider";
import {
  CANONICAL_DISTINCTION_DESCRIPTIONS,
  CANONICAL_DISTINCTION_ICON_FILES,
  CANONICAL_DISTINCTION_LABELS,
  isCanonicalDistinctionTag,
  normalizeDistinctionTag,
  resolveCanonicalDistinctionId,
  type CanonicalDistinctionId,
} from "@/lib/types";

function distinctionIconUrl(id: CanonicalDistinctionId): string {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const file = CANONICAL_DISTINCTION_ICON_FILES[id];
  return `${base}/storage/v1/object/public/gallery/legacy/${file}.png`;
}

function useDistinctionTooltip(id: CanonicalDistinctionId): { label: string; description: string } {
  const catalog = useOptionalCatalog()?.catalog;
  const label = CANONICAL_DISTINCTION_LABELS[id];
  const fromCatalog = catalog?.distinctionTypes?.find((d) => d.id === id)?.description?.trim();
  const description = fromCatalog || CANONICAL_DISTINCTION_DESCRIPTIONS[id];
  return { label, description };
}

export function DistinctionBadgeIcon({
  tagOrId,
  className = "h-7 w-7",
  title,
}: {
  tagOrId: string;
  className?: string;
  /** Overrides the default label + description tooltip. */
  title?: string;
}) {
  const id = resolveCanonicalDistinctionId(tagOrId);
  if (!id) return null;
  return <DistinctionBadgeIconInner id={id} className={className} title={title} />;
}

function DistinctionBadgeIconInner({
  id,
  className,
  title,
}: {
  id: CanonicalDistinctionId;
  className: string;
  title?: string;
}) {
  const { label, description } = useDistinctionTooltip(id);
  const tooltip = title ?? `${label} — ${description}`;

  return (
    <span className="group/badge relative inline-flex shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={distinctionIconUrl(id)}
        alt={label}
        title={tooltip}
        aria-label={tooltip}
        className={`object-contain ${className}`}
        draggable={false}
      />
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-max max-w-[16rem] -translate-x-1/2 rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-left text-[11px] leading-snug text-zinc-200 opacity-0 shadow-lg transition-opacity duration-150 group-hover/badge:opacity-100"
      >
        <span className="block font-medium uppercase tracking-widest text-white">{label}</span>
        <span className="mt-0.5 block normal-case tracking-normal text-zinc-400">{description}</span>
      </span>
    </span>
  );
}

/** Count badge for free-text (non-IVAF) distinctions — hover lists labels. */
export function OtherDistinctionsBadge({
  labels,
  className = "h-[58px] w-[58px]",
}: {
  labels: string[];
  className?: string;
}) {
  const count = labels.length;
  if (count === 0) return null;
  const list = labels.join(", ");
  const aria = `${count} other distinction${count === 1 ? "" : "s"}: ${list}`;
  const compact = className.includes("h-8") || className.includes("h-7") || className.includes("h-6");

  return (
    <span className="group/other relative inline-flex shrink-0">
      <span
        className={`relative inline-flex items-center justify-center ${className}`}
        title={list}
        aria-label={aria}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/other-distinctions.png"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-contain opacity-80"
          draggable={false}
        />
        <span
          className={`relative z-10 font-bold leading-none text-white tabular-nums ${
            compact ? "text-[10px]" : "text-[16px]"
          }`}
        >
          {count > 99 ? "99+" : count}
        </span>
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 max-w-[18rem] -translate-x-1/2 rounded-[19px] border border-white/20 bg-black/90 px-8 py-6 text-center text-base leading-5 text-zinc-300 opacity-0 shadow-lg transition-opacity duration-150 group-hover/other:opacity-100"
      >
        {list}
      </span>
    </span>
  );
}

export function DistinctionTags({
  tags,
  className = "",
  badgeClassName = "h-8 w-8",
  otherClassName = "h-[58px] w-[58px]",
}: {
  tags: string[];
  className?: string;
  badgeClassName?: string;
  otherClassName?: string;
}) {
  if (!tags.length) return null;

  const canonical: string[] = [];
  const external: string[] = [];
  for (const tag of tags) {
    if (resolveCanonicalDistinctionId(tag)) canonical.push(tag);
    else external.push(tag);
  }

  return (
    <ul className={`flex flex-wrap items-center gap-4 ${className}`}>
      {canonical.map((tag, index) => (
        <li key={`${tag}-${index}`} className="list-none">
          <DistinctionBadgeIcon tagOrId={tag} className={badgeClassName} />
        </li>
      ))}
      {external.length > 0 ? (
        <li className="list-none">
          <OtherDistinctionsBadge labels={external} className={otherClassName} />
        </li>
      ) : null}
    </ul>
  );
}

function tagMatchesQuery(tag: string, query: string) {
  return tag.toLocaleLowerCase().includes(query.toLocaleLowerCase());
}

export function DistinctionTagsInput({
  value,
  suggestions,
  onChange,
  disabled,
  placeholder,
  hint,
}: {
  value: string[];
  /** Pool of tags from other members / IVAF catalog for autocomplete. */
  suggestions: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  hint?: string;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    const selected = new Set(value.map((v) => v.toLocaleLowerCase()));
    return suggestions
      .filter((s) => !selected.has(s.toLocaleLowerCase()))
      .filter((s) => tagMatchesQuery(s, q))
      .slice(0, 8);
  }, [query, suggestions, value]);

  function commitTags(next: string[]) {
    onChange(next);
  }

  function addTag(raw: string) {
    const tag = normalizeDistinctionTag(raw);
    if (!tag) return;
    if (value.some((v) => v.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
      setQuery("");
      return;
    }
    commitTags([...value, tag]);
    setQuery("");
    inputRef.current?.focus();
  }

  function removeAt(index: number) {
    commitTags(value.filter((_, i) => i !== index));
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      e.stopPropagation();
      if (matches[0]) addTag(matches[0]);
      else addTag(query);
    } else if (e.key === "Backspace" && !query && value.length) {
      e.preventDefault();
      removeAt(value.length - 1);
    } else if (e.key === "Escape") {
      setQuery("");
    }
  }

  if (disabled) {
    return value.length ? (
      <DistinctionTags tags={value} />
    ) : (
      <p className="text-sm text-zinc-600">None</p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/50 p-2 min-h-[42px]">
        {value.map((tag, index) => {
          const canonical = isCanonicalDistinctionTag(tag);
          return (
            <span
              key={`${tag}-${index}`}
              className={`inline-flex items-center gap-1 rounded-md border border-zinc-700 text-zinc-200 ${
                canonical ? "p-0.5" : "text-[10px] uppercase tracking-widest px-2 py-1 opacity-80"
              }`}
            >
              {canonical ? <DistinctionBadgeIcon tagOrId={tag} className="h-6 w-6" /> : tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeAt(index);
                }}
                className="text-zinc-500 hover:text-white pr-1"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          );
        })}
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={
            placeholder ?? (value.length ? "Add another…" : "Add distinction tag…")
          }
          className="flex-1 min-w-[10rem] bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none px-1 py-1"
          autoComplete="off"
        />
      </div>
      {matches.length > 0 ? (
        <ul
          role="listbox"
          className="rounded-md border border-zinc-800 bg-zinc-950 overflow-hidden"
        >
          {matches.map((s) => (
            <li key={s} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addTag(s);
                }}
                className="w-full text-left px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900 hover:text-white inline-flex items-center gap-2"
              >
                {isCanonicalDistinctionTag(s) ? (
                  <DistinctionBadgeIcon tagOrId={s} className="h-5 w-5" />
                ) : null}
                <span>{s}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="text-[10px] text-zinc-600">
        {hint ??
          "Free text - IVAF or any photographic forum. Enter to add. Suggestions match other members’ tags (case-insensitive)."}
      </p>
    </div>
  );
}
