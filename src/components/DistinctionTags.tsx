"use client";

import { useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { isCanonicalDistinctionTag, normalizeDistinctionTag } from "@/lib/types";

export function DistinctionTags({
  tags,
  className = "",
}: {
  tags: string[];
  className?: string;
}) {
  if (!tags.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((tag, index) => {
        const canonical = isCanonicalDistinctionTag(tag);
        return (
          <li
            key={`${tag}-${index}`}
            className={`text-[10px] uppercase tracking-widest px-2 py-1 rounded-md border border-zinc-700 text-zinc-300 bg-zinc-950/60 ${
              canonical ? "" : "opacity-80"
            }`}
          >
            {tag}
          </li>
        );
      })}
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
        {value.map((tag, index) => (
          <span
            key={`${tag}-${index}`}
            className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-widest px-2 py-1 rounded-md border border-zinc-700 text-zinc-200 ${
              isCanonicalDistinctionTag(tag) ? "" : "opacity-80"
            }`}
          >
            {tag}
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
              className="text-zinc-500 hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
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
            <li key={s} role="option">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addTag(s);
                }}
                className="w-full text-left px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900 hover:text-white"
              >
                {s}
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
